"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows, options = {}) {
  const data = rows.map(row => row.slice());
  const sheet = {
    rows: data,
    writes: 0,
    getLastRow: () => data.length,
    getLastColumn: () => data.reduce((max, row) => Math.max(max, row.length), 0),
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    getRange(row, column, numRows, numColumns) {
      return {
        setValue(value) {
          sheet.writes++;
          if (options.failWrites) throw new Error("SHEET_WRITE_FAILED");
          if (!data[row - 1]) data[row - 1] = [];
          data[row - 1][column - 1] = value;
        },
        setValues(values) {
          sheet.writes++;
          if (options.failWrites) throw new Error("SHEET_WRITE_FAILED");
          for (let r = 0; r < values.length; r++) data[row - 1 + r] = values[r].slice();
        },
        getValues() {
          const result = [];
          for (let r = 0; r < (numRows || 1); r++) {
            result.push((data[row - 1 + r] || []).slice(column - 1, column - 1 + (numColumns || 1)));
          }
          return result;
        }
      };
    },
    appendRow(row) {
      sheet.writes++;
      if (options.failWrites) throw new Error("SHEET_WRITE_FAILED");
      data.push(row.slice());
    }
  };
  return sheet;
}

function fixture(options = {}) {
  const state = { lockCalls: 0, releases: 0, opened: 0, versionCalls: [], cacheRemovals: [], flushes: 0 };
  const usersRows = options.usersRows || [
    ["UserID", "Nombre", "EstadoCuenta"],
    ["USER-1", "Uno", "Activa"],
    ["USER-2", "Dos", "Activa"]
  ];
  const sheets = {
    Usuarios: options.usersMissing ? null : makeSheet(usersRows),
    DelegacionesSeguridad: makeSheet([
      ["delegacionId", "deleganteUserId", "delegadoUserId", "accionesAutorizadas", "ambito", "fechaInicio", "fechaFin", "estado", "motivo", "creadoPor", "fechaCreacion"],
      ["DEL-1", "MISSING", "USER-1", "read", "General", new Date("2026-01-01"), new Date("2027-01-01"), "Activa", "", "DIR-1", new Date()]
    ]),
    HistorialAdscripciones: makeSheet([
      ["adscripcionId", "userId", "deptId", "cargoId", "fechaInicio", "fechaFin", "estado", "motivo", "autorizadoPor", "fechaRegistro"],
      ["ADS-1", "MISSING", "DEP-1", "CRG-1", new Date("2026-01-01"), "", "Activa", "", "", new Date()]
    ], { failWrites: options.failAffiliationWrites }),
    CatalogoDepartamentos: makeSheet([
      ["deptId", "nombre", "jefaturaUserId", "estado", "fechaCreacion"],
      ["DEP-1", "Departamento", "USER-1", options.departmentState || "Activo", new Date()]
    ]),
    CatalogoCargos: makeSheet([
      ["cargoId", "deptId", "nombreCargo", "estado"],
      ["CRG-1", "DEP-1", "Cargo", options.cargoState || "Activo"]
    ]),
    VersionesSeguridad: makeSheet([["Clave", "Version", "ActualizadoEn", "ActualizadoPor"]])
  };
  const ss = {
    getSheetByName: name => sheets[name] || null,
    insertSheet(name) {
      const created = makeSheet([]);
      sheets[name] = created;
      return created;
    }
  };
  let scopeCall = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getUserVerifiedRole: () => "Director",
    getInstitutionalDepartmentScope_: () => {
      scopeCall++;
      if (options.scopeSequence) return options.scopeSequence[Math.min(scopeCall - 1, options.scopeSequence.length - 1)];
      return options.scope || { status: "success", institutionWide: true };
    },
    SpreadsheetApp: {
      openById: () => { state.opened++; return ss; },
      flush: () => { state.flushes++; }
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => { state.lockCalls++; if (options.lockError) throw new Error("LOCK_TIMEOUT"); },
        releaseLock: () => { state.releases++; }
      })
    },
    CacheService: { getScriptCache: () => ({ remove: key => state.cacheRemovals.push(key) }) },
    Utilities: { getUuid: (() => { let id = 0; return () => "UUID-" + (++id); })() },
    incrementSecurityVersionLocked_: (key, actor) => { state.versionCalls.push({ key, actor }); return 1; },
    auditIdentityMappingConsistency_: () => [],
    logStructuredEvent: () => {},
    state,
    sheets
  };
  const helpers = [
    extract("getVerifiedInstitutionWideAuditContext_"),
    extract("revokeSecurityDelegationRecordLocked_"),
    extract("auditAndReconcileIdentityInconsistencies")
  ].join("\n");
  vm.runInNewContext(helpers, context);
  return context;
}

const actorRequest = { autoFix: true, _verifiedUserId: "DIR-1" };

test("fails closed when Usuarios is absent or header-only", () => {
  for (const options of [{ usersMissing: true }, { usersRows: [["UserID", "Nombre", "EstadoCuenta"]] }]) {
    const c = fixture(options);
    const result = c.auditAndReconcileIdentityInconsistencies(actorRequest);
    assert.equal(result.status, "error");
    assert.ok(["IDENTITY_MASTER_UNAVAILABLE", "IDENTITY_MASTER_EMPTY"].includes(result.code));
    assert.equal(c.sheets.DelegacionesSeguridad.writes, 0);
    assert.equal(c.sheets.HistorialAdscripciones.writes, 0);
    assert.equal(c.state.releases, 1);
  }
});

test("fails closed for invalid user master schema and duplicate identities", () => {
  const malformed = fixture({ usersRows: [["Identifier", "Status"], ["USER-1", "Activa"]] });
  assert.equal(malformed.auditAndReconcileIdentityInconsistencies(actorRequest).code, "IDENTITY_MASTER_SCHEMA_INVALID");
  const duplicate = fixture({ usersRows: [["UserID", "Nombre", "EstadoCuenta"], ["USER-1", "Uno", "Activa"], ["USER-1", "Duplicado", "Activa"]] });
  assert.equal(duplicate.auditAndReconcileIdentityInconsistencies(actorRequest).code, "IDENTITY_MASTER_DUPLICATE_USER_IDS");
});

test("diagnostic mode is the default and string values never activate autoFix", () => {
  for (const autoFix of [undefined, false, "false", "true", 1]) {
    const c = fixture();
    const result = c.auditAndReconcileIdentityInconsistencies({ autoFix, _verifiedUserId: "DIR-1" });
    assert.equal(result.status, "success");
    assert.equal(result.resumen.modoAutoCorreccion, false);
    assert.equal(result.resumen.inconsistenciasCorregidas, 0);
    assert.equal(c.state.lockCalls, 0);
    assert.equal(c.sheets.DelegacionesSeguridad.rows[1][7], "Activa");
    assert.equal(c.sheets.HistorialAdscripciones.rows[1][6], "Activa");
  }
});

test("strict autoFix reconciles orphan records, invalidates delegation cache and persists row evidence", () => {
  const c = fixture();
  const result = c.auditAndReconcileIdentityInconsistencies(actorRequest);
  assert.equal(result.status, "success");
  assert.equal(result.resumen.inconsistenciasCorregidas, 2);
  assert.equal(c.sheets.DelegacionesSeguridad.rows[1][7], "Revocada");
  assert.equal(c.sheets.HistorialAdscripciones.rows[1][6], "Inactiva");
  assert.equal(c.sheets.HistorialAdscripciones.rows[1][7], "Auto-reconciliación: USER_MISSING_OR_INACTIVE");
  assert.equal(c.sheets.HistorialAdscripciones.rows[1][8], "DIR-1");
  assert.ok(c.sheets.HistorialAdscripciones.rows[1][5] instanceof Date);
  const audit = c.sheets.AuditoriaReconciliacionIdentidades.rows;
  assert.equal(audit.length, 3);
  assert.equal(audit[1][10], "APPLIED");
  assert.equal(audit[2][10], "APPLIED");
  assert.equal(c.state.versionCalls.length, 1);
  assert.equal(c.state.cacheRemovals[0], "active_delegations_USER-1");
  assert.equal(c.state.lockCalls, 1);
  assert.equal(c.state.releases, 1);
  assert.equal(c.state.flushes, 2);
});

test("inactive department or cargo is treated as an invalid affiliation reference", () => {
  const c = fixture({ departmentState: "Inactivo" });
  const result = c.auditAndReconcileIdentityInconsistencies({ autoFix: false, _verifiedUserId: "DIR-1" });
  assert.equal(result.status, "success");
  assert.match(result.inconsistencias[1].description, /DEPARTMENT_MISSING_OR_INACTIVE/);
});

test("a lock timeout prevents reads and mutations", () => {
  const c = fixture({ lockError: true });
  const result = c.auditAndReconcileIdentityInconsistencies(actorRequest);
  assert.equal(result.code, "IDENTITY_RECONCILIATION_LOCK_TIMEOUT");
  assert.equal(c.state.opened, 0);
  assert.equal(c.sheets.DelegacionesSeguridad.writes, 0);
  assert.equal(c.state.releases, 0);
});

test("partial batch failure is reported and successful prior changes remain auditable", () => {
  const c = fixture({ failAffiliationWrites: true });
  const result = c.auditAndReconcileIdentityInconsistencies(actorRequest);
  assert.equal(result.status, "partial");
  assert.equal(result.resumen.inconsistenciasCorregidas, 1);
  assert.equal(c.sheets.DelegacionesSeguridad.rows[1][7], "Revocada");
  assert.equal(c.sheets.HistorialAdscripciones.rows[1][6], "Activa");
  assert.equal(c.sheets.AuditoriaReconciliacionIdentidades.rows[1][10], "APPLIED");
  assert.equal(c.sheets.AuditoriaReconciliacionIdentidades.rows[2][10], "ERROR");
});

test("autoFix requires a verified actor and revalidates institutional scope after locking", () => {
  const missingActor = fixture();
  assert.equal(missingActor.auditAndReconcileIdentityInconsistencies({ autoFix: true }).code, "VERIFIED_ACTOR_REQUIRED");
  const scopeLoss = fixture({ scopeSequence: [{ status: "success", institutionWide: true }, { status: "success", institutionWide: false }] });
  const result = scopeLoss.auditAndReconcileIdentityInconsistencies(actorRequest);
  assert.equal(result.code, "INSTITUTION_SCOPE_REQUIRED");
  assert.equal(scopeLoss.state.releases, 1);
  assert.equal(scopeLoss.state.opened, 0);
});
