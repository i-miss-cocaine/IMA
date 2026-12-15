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
function sheet(rows, onRead) {
  const data = rows.map(row => row.slice());
  return { getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => { onRead && onRead(); return data.map(row => row.slice()); } }) };
}
function harness(actor, scope, permissions, eventRows, traceRows) {
  const state = { eventReads: 0, traceReads: 0 };
  const sheets = {
    MatrizPermisosRoles: sheet([["Rol", "Modulo", "Accion", "Permitido", "Ambito"], ...permissions]),
    BitacoraEventos: sheet(eventRows, () => { state.eventReads++; }),
    BitacoraTraceability: sheet(traceRows, () => { state.traceReads++; })
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const cache = { get: () => null, put: () => {} };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    PERMISSION_MATRIX_MODULES_: ["USER", "ACADEMIC", "ACCOUNTING", "TASK", "EXAM"],
    getSecurityVersion_: () => 7, getIdentityInstitutionId_: () => "INST-1",
    CacheService: { getScriptCache: () => cache },
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); return ss; } },
    _getUserContextScope_: () => ({ status: "success", authorized: true, userId: actor.userId,
      institutionId: "INST-1", departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true }),
    getUserVerifiedRole: payload => payload && payload._verifiedRole || actor.role,
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}, { _verifiedUserId: actor.userId, _verifiedRole: actor.role,
        _verifiedInstitutionId: "INST-1" }), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: permissions.some(row =>
      row[0] === actor.role && row[1] === "USER" && row[2] === action && row[3] === true && row[4] === "INST-1"),
      role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getPaginatedAuditLogReport"),
    extract("getVerifiedUserActionContext_"), extract("getVerifiedInstitutionWideAuditContext_"),
    extract("getInstitutionalDepartmentScope_"), extract("getDynamicPermissionsForRole")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getPaginatedAuditLogReport",
    payload: { logType: "ALL", page: 1, pageSize: 25, _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}
const events = [
  ["EventID", "Timestamp", "EventType", "UserID", "Role", "Module", "Action", "Result", "Details", "CorrelationID"],
  ["EV-1", "2026-12-14T10:00:00Z", "LOGIN_SUCCESS", "U-1", "Profesor", "USER", "login", "OK", "Inicio", "C-1"]
];
const trace = [
  ["CorrelationID", "OriginService", "TargetService", "Action", "Status", "DurationMs", "ErrorDetails", "Timestamp"],
  ["C-2", "USER", "TASK", "createTask", "SUCCESS", 35, "", "2026-12-14T11:00:00Z"]
];

test("Administrador con permiso explícito y scope institucional obtiene logs paginados", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true },
    [["Administrador", "USER", "getPaginatedAuditLogReport", true, "INST-1"]], events, trace);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.pagination.totalItems, 2);
  assert.equal(result.items.length, 2);
  assert.equal(h.state.eventReads, 1);
  assert.equal(h.state.traceReads, 1);
});

test("permiso explícito sin scope institucional deniega antes de leer bitácoras", () => {
  const h = harness({ userId: "TEACH-1", role: "Profesor" }, { departmentIds: ["DEP-A"] },
    [["Profesor", "USER", "getPaginatedAuditLogReport", true, "INST-1"]], events, trace);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_SCOPE_REQUIRED");
  assert.equal(h.state.eventReads, 0);
  assert.equal(h.state.traceReads, 0);
});

test("ausencia de permiso explícito deniega antes de abrir las bitácoras", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, [], events, trace);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.eventReads, 0);
  assert.equal(h.state.traceReads, 0);
});
