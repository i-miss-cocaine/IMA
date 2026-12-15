"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function harness(actor, scope, allowed, options = {}) {
  const state = { opens: 0, locks: 0, releases: 0, writes: 0, appends: 0, audits: 0, flushes: 0 };
  const rows = options.rows || [
    ["categoria", "diasRetencion", "accion", "preservacionLegal", "descripcion", "ultimaActualizacion"],
    ["AUDIT_LOGS", 365, "PURGE", false, "Default", "2026-12-14T10:00:00Z"]
  ];
  const sheet = {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    appendRow: row => { state.appends++; rows.push(row.slice()); },
    getRange: (row, col, count, width) => ({ setValues: values => {
      state.writes++;
      for (let i = 0; i < count; i++) rows[row - 1 + i] = values[i].slice();
    } })
  };
  const ss = { getSheetByName: () => sheet };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; }, flush: () => { state.flushes++; } },
    getOrCreateSheet: () => sheet,
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.locks++; return options.lockAvailable !== false; },
      releaseLock: () => { state.releases++; }
    }) },
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "SCOPE_UNAVAILABLE" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "saveRetentionPolicy", role: actor.role }),
    checkAndRegisterIdempotencyKey: () => null,
    logStructuredEvent: (service, action, severity, code, message, details, role) => {
      state.audits++; assert.equal(details.actorUserId, actor.userId); assert.equal(role, actor.role);
    },
    textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("saveRetentionPolicy"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state, rows };
}
function invoke(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "saveRetentionPolicy", payload: Object.assign({
      categoria: "AUDIT_LOGS", diasRetencion: 180, accion: "PURGE",
      preservacionLegal: false, descripcion: "Actualizada", actualizadoPor: "FORGED"
    }, payload)
  }) } });
}

test("Administrador institucional actualiza política bajo lock y registra actor verificado", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(h.rows[1][1], 180);
  assert.ok(h.rows[1][5]);
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.locks, 1);
  assert.equal(h.state.releases, 1);
  assert.equal(h.state.writes, 1);
  assert.equal(h.state.audits, 1);
});

test("sin permiso no abre Sheets ni adquiere lock", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.locks, 0);
});

test("scope departamental no modifica políticas institucionales", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.writes + h.state.appends, 0);
});

test("retención negativa, cero, fraccionaria o excesiva se rechaza antes de abrir", () => {
  for (const days of [-1, 0, 1.5, 36501]) {
    const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
    const result = invoke(h, { diasRetencion: days });
    assert.equal(result.status, "error");
    assert.equal(result.code, "RETENTION_POLICY_FIELDS_INVALID");
    assert.equal(h.state.opens, 0);
  }
});

test("categoría duplicada se rechaza sin sobrescritura parcial", () => {
  const rows = [
    ["categoria", "diasRetencion", "accion", "preservacionLegal", "descripcion", "ultimaActualizacion"],
    ["AUDIT_LOGS", 365, "PURGE", false, "A", ""],
    ["AUDIT_LOGS", 180, "PURGE", false, "B", ""]
  ];
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, { rows });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_POLICY_CATEGORY_AMBIGUOUS");
  assert.equal(h.state.writes, 0);
  assert.equal(h.state.appends, 0);
  assert.equal(h.state.releases, 1);
});

test("timeout de lock es retryable y no abre Sheets", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { lockAvailable: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_POLICY_LOCK_TIMEOUT");
  assert.equal(result.retryable, true);
  assert.equal(h.state.opens, 0);
});

test("PRESERVE_LEGAL requiere preservacionLegal=true", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, { accion: "PRESERVE_LEGAL", preservacionLegal: false });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_POLICY_LEGAL_FLAG_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.locks, 0);
});
