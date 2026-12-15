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
  const state = { opens: 0, reads: 0, sheetLookups: 0 };
  const rows = options.rows || [
    ["CorrelationID", "OriginService", "TargetService", "Action", "Status", "DurationMs", "ErrorDetails", "Timestamp"],
    ["C-1", "USER", "TASK", "createTask", "SUCCESS", 10, "", "2026-12-14T10:00:00Z"],
    ["C-2", "USER", "ACADEMIC", "getStudents", "ERROR", 20, "Failure", "2026-12-14T11:00:00Z"],
    ["C-3", "TASK", "EXAM", "submitTask", "SUCCESS", 30, "", "2026-12-14T12:00:00Z"]
  ];
  const sheet = { getDataRange: () => ({ getValues: () => { state.reads++; return rows.map(row => row.slice()); } }) };
  const ss = { getSheetByName: name => { state.sheetLookups++; return options.missingSheet ? null : (name === "BitacoraTrazabilidad" ? sheet : null); } };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "DEPARTMENT_SCOPE_NOT_ASSIGNED" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getTraceabilityCorrelationLogs", role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getTraceabilityCorrelationLogs"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, limit) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getTraceabilityCorrelationLogs",
    payload: { service: "USER", limit: limit, _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}

test("Administrador con permiso y scope institucional consulta trazabilidad filtrada", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, 10);
  assert.equal(result.status, "success");
  assert.equal(result.totalEncontrados, 2);
  assert.equal(result.registros.length, 2);
  assert.equal(result.registros[0].correlationId, "C-2");
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 1);
});

test("permiso explícito sin scope institucional deniega antes de abrir trazabilidad", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});

test("fallo al resolver scope deniega de forma cerrada", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: [] }, true,
    { scopeError: true });
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("ausencia de permiso explícito deniega antes de abrir Sheets", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
});

test("el límite negativo se normaliza a uno y el límite excesivo se restringe a 200", () => {
  const rows = [["CorrelationID", "OriginService", "TargetService", "Action", "Status", "DurationMs", "ErrorDetails", "Timestamp"]];
  for (let i = 1; i <= 250; i++) rows.push(["C-" + i, "USER", "TASK", "action", "SUCCESS", i, "", "2026-12-14T10:00:00Z"]);
  const small = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, { rows });
  const one = invoke(small, -10);
  assert.equal(one.totalEncontrados, 250);
  assert.equal(one.registros.length, 1);
  const large = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, { rows });
  const twoHundred = invoke(large, 900);
  assert.equal(twoHundred.totalEncontrados, 250);
  assert.equal(twoHundred.registros.length, 200);
  assert.equal(twoHundred.registros[0].correlationId, "C-250");
});

test("si la hoja no existe la consulta devuelve vacío sin crearla", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { missingSheet: true });
  const result = invoke(h, 10);
  assert.equal(result.status, "success");
  assert.equal(result.totalEncontrados, 0);
  assert.equal(result.registros.length, 0);
  assert.equal(h.state.sheetLookups, 1);
  assert.equal(h.state.reads, 0);
});
