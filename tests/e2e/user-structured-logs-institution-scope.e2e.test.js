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
function harness(actor, scope, allowed, rows, scopeError) {
  const state = { opens: 0, reads: 0, authChecks: 0 };
  const sheet = { getDataRange: () => ({ getValues: () => { state.reads++; return rows.map(row => row.slice()); } }) };
  const ss = { getSheetByName: name => name === "LogsSistema" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    _getUserContextScope_: () => scopeError
      ? { status: "error", code: "DEPARTMENT_SCOPE_NOT_ASSIGNED" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => {
      state.authChecks++;
      return { authorized: allowed && action === "getStructuredLogs", role: actor.role };
    },
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getStructuredLogs"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getStructuredLogs",
    payload: { severity: "ERROR", _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}
const logs = [
  ["LogID", "Timestamp", "Service", "Function", "Severity", "ErrorCode", "Message", "Payload", "UserRole"],
  ["LOG-1", "2026-12-14T10:00:00Z", "USER", "loginUser", "ERROR", "AUTH_FAILED", "Fallo de autenticación", "{}", "Profesor"],
  ["LOG-2", "2026-12-14T11:00:00Z", "TASK", "createTask", "INFO", "", "Tarea creada", "{}", "Profesor"]
];

test("Administrador con permiso explícito y scope institucional consulta logs estructurados", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, logs);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.logs.length, 1);
  assert.equal(result.logs[0].id, "LOG-1");
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 1);
  assert.equal(h.state.authChecks, 2);
});

test("permiso explícito sin scope institucional deniega antes de abrir LogsSistema", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true, logs);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(result.logs.length, 0);
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});

test("fallo al resolver el scope deniega de forma cerrada antes de abrir LogsSistema", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: [] }, true, logs, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});

test("ausencia de permiso explícito deniega antes de abrir LogsSistema", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false, logs);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});
