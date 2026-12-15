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
function makeSheet(rows, onRead) {
  const data = rows.map(row => row.slice());
  return { getDataRange: () => ({ getValues: () => { onRead && onRead(); return data.map(row => row.slice()); } }) };
}
function harness(actor, scope, allowed, eventRows, options = {}) {
  const state = { eventReads: 0, opens: 0, delegationCalls: 0, healthCalls: 0 };
  const sheets = options.missingEvents ? {} : {
    BitacoraEventos: makeSheet(eventRows, () => { state.eventReads++; })
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    _getUserContextScope_: () => ({ status: "success", userId: actor.userId,
      institutionId: "INST-1", departmentIds: scope.departmentIds || [],
      institutionWide: scope.institutionWide === true }),
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getSecurityAndComplianceDashboardData", role: actor.role }),
    getSecurityDelegations: () => {
      state.delegationCalls++;
      return options.delegations || { status: "error", code: "AUTH_PERMISSION_DENIED", data: [] };
    },
    getOperationalCapacityMetrics: () => {
      state.healthCalls++;
      return options.health || { status: "error", code: "AUTH_PERMISSION_DENIED" };
    },
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getSecurityAndComplianceDashboardData"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getSecurityAndComplianceDashboardData",
    payload: { _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}
const events = [
  ["EventID", "Timestamp", "EventType", "UserID", "Role", "Module", "Action", "Result", "Details", "CorrelationID"],
  ["EV-1", "2026-12-14T10:00:00Z", "LOGIN_FAILED", "USER-1", "Profesor", "USER", "login", "ERROR", "Fallido", "C-1"],
  ["EV-2", "2026-12-14T11:00:00Z", "SESSION_REVOKED", "USER-2", "Profesor", "USER", "logout", "OK", "Revocada", "C-2"]
];

test("scope institucional consulta eventos y declara componentes secundarios no disponibles sin falsear métricas", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, events);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.completeness, "partial");
  assert.equal(result.components.events.status, "success");
  assert.equal(result.components.delegations.status, "unavailable");
  assert.equal(result.components.delegations.code, "AUTH_PERMISSION_DENIED");
  assert.equal(result.components.health.status, "unavailable");
  assert.equal(result.metrics.failedLoginsCount, 1);
  assert.equal(result.metrics.revokedSessionsCount, 1);
  assert.equal(result.metrics.activeDelegationsCount, null);
  assert.equal(result.metrics.totalEventsAudited, 2);
  assert.equal(h.state.eventReads, 1);
});

test("ausencia de permiso explícito deniega antes de abrir la hoja de eventos", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false, events);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.eventReads, 0);
});

test("permiso explícito sin scope institucional deniega antes de abrir la hoja", () => {
  const h = harness({ userId: "TEACH-1", role: "Profesor" }, { departmentIds: ["DEP-A"] }, true, events);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.eventReads, 0);
});

test("fuente de eventos ausente se distingue de una auditoría vacía", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, events,
    { missingEvents: true, delegations: { status: "success", data: [] },
      health: { status: "success", resumenGeneral: {} } });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.completeness, "partial");
  assert.equal(result.components.events.status, "unavailable");
  assert.equal(result.components.events.code, "SECURITY_EVENT_LOG_SOURCE_UNAVAILABLE");
  assert.equal(result.metrics.failedLoginsCount, null);
  assert.equal(result.metrics.totalEventsAudited, null);
});
