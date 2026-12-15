"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const academicSource = fs.readFileSync(path.join(ROOT, "backend/academic-service/Code.gs"), "utf8");
const sharedSource = fs.readFileSync(path.join(ROOT, "backend/shared/DepartmentCatalogContract.gs"), "utf8");
const OWNERSHIP_HEADERS = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"];
const AUDIT_HEADERS = ["AuditEventID","CheckedAt","ActorUserID","MembershipID","RoleID","InstitutionID","RequestingDepartmentID","OwnerDepartmentID","ResourceType","ResourceID","Operation","Decision","ReasonCode","GrantID","AuthorizedBy","RequestedFieldsJSON","RequestedDocumentIDsJSON"];

function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeSheet(rows) {
  const data = rows.map(row => row.slice());
  return {
    getLastRow: () => data.length,
    getLastColumn: () => data[0] ? data[0].length : 0,
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    appendRow: row => data.push(row.slice()),
    getRange: (row, col, rowCount, columnCount) => ({
      getValues: () => Array.from({ length: rowCount }, (_, i) =>
        Array.from({ length: columnCount }, (_, j) => (data[row - 1 + i] || [])[col - 1 + j])),
      setValues: values => values.forEach((value, i) => {
        if (!data[row - 1 + i]) data[row - 1 + i] = [];
        value.forEach((cell, j) => { data[row - 1 + i][col - 1 + j] = cell; });
      })
    }),
    rows: () => data.map(row => row.slice())
  };
}
function makeHarness(actor, scope, options = {}) {
  const requests = options.requests || [
    ["ADM-A","2026-11-01","2026","7","Ana","Uno","","2015-01-01","","","ana@example.test","Enviada","Web","",""],
    ["ADM-B","2026-11-02","2026","8","Beto","Dos","","2014-01-01","","","beto@example.test","Enviada","Web","",""]
  ];
  const ownership = options.ownership || [
    OWNERSHIP_HEADERS,
    ["OWN-A","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-B","INST-1","SOLICITUD_ADMISION","ADM-B","DEP-B","ACTIVE","SYS","2026-01-01",""]
  ];
  const sheets = {
    SolicitudesAdmision: makeSheet([["SolicitudID","FechaSolicitud","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID"], ...requests]),
    ResourceOwnership: makeSheet(ownership),
    AuditoriaAccesoDepartamental: makeSheet([AUDIT_HEADERS])
  };
  const ss = {
    getSheetByName: name => sheets[name] || null,
    insertSheet: name => (sheets[name] = makeSheet([]))
  };
  const state = { permissionCalls: [], identityCalls: 0, scopeCalls: 0, opens: 0, lockWaits: 0, lockReleases: 0 };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    RESOURCE_OWNERSHIP_REQUEST_CACHE_: new WeakMap(),
    apiResponseCorrelationId_: () => "corr-academic-e2e",
    textResponse: value => value,
    clearRequestAuthorizationContext_: payload => {
      ["_verifiedUserId","_verifiedRole","_imaVerifiedAcademicIdentity","_imaVerifiedDepartmentScope","_imaVerifiedSessionClaims","_imaAuthorizationCache"]
        .forEach(key => { if (payload) delete payload[key]; });
    },
    validateRolePermission: (action, payload) => {
      state.permissionCalls.push({ action, payload: Object.assign({}, payload) });
      return { authorized: true, role: actor.role };
    },
    getVerifiedAcademicIdentity_: payload => {
      state.identityCalls++;
      payload._verifiedUserId = actor.userId;
      payload._verifiedRole = actor.role;
      return { authorized: true, userId: actor.userId, role: actor.role, institutionId: "INST-1" };
    },
    getVerifiedAcademicDepartmentScope_: () => {
      state.scopeCalls++;
      return Object.assign({ authorized: true, institutionId: "INST-1", userId: actor.userId, role: actor.role,
        membershipId: "MEM-" + actor.userId }, scope);
    },
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); state.opens++; return ss; } },
    LockService: { getScriptLock: () => ({
      waitLock: () => { state.lockWaits++; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    Utilities: { getUuid: () => "AUD-" + (state.lockWaits + 1) },
    normalizeString: value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(),
    logStructuredEvent: () => {},
    state,
    ss,
    sheets
  };
  vm.runInNewContext([
    extract(academicSource, "doPost"),
    extract(academicSource, "getAdmissionRequests"),
    extract(academicSource, "persistAcademicDepartmentScopeAudit_"),
    extract(academicSource, "filterAcademicAdmissionRequestsByDepartment_"),
    extract(academicSource, "assertAcademicAdmissionRequestScopeAccess_"),
    extract(academicSource, "assertResourceOwnershipForScope_"),
    extract(sharedSource, "evaluateDepartmentReferenceAccess_"),
    extract(sharedSource, "filterDepartmentScopedRecords_")
  ].join("\n"), context, { timeout: 3000 });
  return { context, state, sheets };
}
function call(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getAdmissionRequests",
    payload: Object.assign({
      sessionToken: "SESSION-VALID",
      _verifiedUserId: "VICTIM",
      _verifiedRole: "Administrador",
      _verifiedInstitutionId: "INST-2",
      departmentId: "DEP-B"
    }, payload)
  }) } });
}

test("ACADEMIC doPost lista solo admisiones del departamento del actor y audita las excluidas", () => {
  const h = makeHarness({ userId: "STAFF-A", role: "Secretaría" }, {
    departmentIds: ["DEP-A"], activeDepartmentId: "DEP-A", institutionWide: false
  });
  const result = call(h);
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.requests, row => row.solicitudId), ["ADM-A"]);
  assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows().length, 3);
  assert.deepEqual(h.sheets.AuditoriaAccesoDepartamental.rows().slice(1).map(row => row[11]), ["ALLOW","DENY"]);
  assert.equal(h.state.permissionCalls.length, 2);
  assert.equal(h.state.permissionCalls[0].payload._verifiedUserId, undefined);
  assert.equal(h.state.identityCalls, 1);
  assert.equal(h.state.scopeCalls, 1);
});

test("ACADEMIC doPost no revela una solicitud ajena aunque se envíe su ID exacto", () => {
  const h = makeHarness({ userId: "STAFF-A", role: "Secretaría" }, {
    departmentIds: ["DEP-A"], activeDepartmentId: "DEP-A", institutionWide: false
  });
  const result = call(h, { solicitudId: "ADM-B" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(JSON.stringify(result).includes("beto@example.test"), false);
});

test("ACADEMIC doPost permite listado institucional solo con scope institucional verificado", () => {
  const h = makeHarness({ userId: "DIR-1", role: "Director" }, {
    departmentIds: [], activeDepartmentId: "", institutionWide: true
  });
  const result = call(h);
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.requests, row => row.solicitudId), ["ADM-A","ADM-B"]);
});

test("ACADEMIC doPost falla cerrado ante ownership duplicado o de otro tenant", () => {
  const duplicate = makeHarness({ userId: "STAFF-A", role: "Secretaría" }, {
    departmentIds: ["DEP-A"], activeDepartmentId: "DEP-A", institutionWide: false
  }, { ownership: [
    OWNERSHIP_HEADERS,
    ["OWN-A1","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-A2","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-B","ACTIVE","SYS","2026-01-02",""]
  ] });
  const deniedDuplicate = call(duplicate);
  assert.equal(deniedDuplicate.status, "error");
  assert.equal(deniedDuplicate.code, "RESOURCE_SCOPE_DENIED");
  const foreign = makeHarness({ userId: "STAFF-A", role: "Secretaría" }, {
    departmentIds: ["DEP-A"], activeDepartmentId: "DEP-A", institutionWide: false
  }, { ownership: [
    OWNERSHIP_HEADERS,
    ["OWN-X","INST-2","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE","SYS","2026-01-01",""]
  ] });
  const deniedForeign = call(foreign);
  assert.equal(deniedForeign.status, "error");
  assert.equal(deniedForeign.code, "RESOURCE_SCOPE_DENIED");
});

test("ACADEMIC doPost excluye IDs de solicitud duplicados sin escoger una fila arbitraria", () => {
  const duplicateRequest = ["ADM-A","2026-11-03","2026","9","Otra","Persona","","2013-01-01","","","otra@example.test","Enviada","Web","",""];
  const h = makeHarness({ userId: "STAFF-A", role: "Secretaría" }, {
    departmentIds: ["DEP-A"], activeDepartmentId: "DEP-A", institutionWide: false
  }, { requests: [
    ["ADM-A","2026-11-01","2026","7","Ana","Uno","","2015-01-01","","","ana@example.test","Enviada","Web","",""],
    duplicateRequest
  ] });
  const result = call(h);
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.requests), []);
  assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows().length, 2);
  assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows()[1][12], "ADMISSION_REQUEST_ID_AMBIGUOUS");
});
