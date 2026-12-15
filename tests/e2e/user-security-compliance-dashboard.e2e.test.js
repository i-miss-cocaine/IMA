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
function harness(options = {}) {
  const state = { opens: 0, permissions: [], signedCalls: 0, logs: 0 };
  const sheets = {
    BitacoraEventos: {
      getDataRange: () => ({ getValues: () => [
        ["EventID", "Timestamp", "EventType", "UserID", "Role", "Module", "Action", "Result", "Details", "CorrelationID"],
        ["EV-1", "2026-12-14T10:00:00Z", "LOGIN_FAILED", "U-1", "Profesor", "USER", "login", "ERROR", "failed", "C-1"],
        ["EV-2", "2026-12-14T11:00:00Z", "LOGIN_SUCCESS", "U-2", "Profesor", "USER", "login", "OK", "success", "C-2"],
        ["EV-3", "2026-12-14T12:00:00Z", "SESSION_REVOKED", "U-1", "Profesor", "USER", "revoke", "OK", "revoked", "C-3"]
      ] })
    },
    DelegacionesSeguridad: {
      getDataRange: () => ({ getValues: () => [
        ["DelegacionID", "DeleganteUserID", "DelegadoUserID", "AccionesAutorizadas", "Ambito", "FechaInicio", "FechaFin", "Estado", "Motivo", "CreadoPor", "FechaCreacion"],
        ["D-1", "U-1", "U-2", "read", "INST-1", "2026-12-01T00:00:00Z", "2099-12-01T00:00:00Z", "Activa", "válida", "ADMIN-1", "2026-12-01T00:00:00Z"],
        ["D-2", "U-3", "U-4", "read", "INST-1", "INVALID_DATE", "INVALID_DATE", "Activa", "legacy", "ADMIN-1", "INVALID_DATE"]
      ] })
    },
    BitacoraTrazabilidad: {
      getDataRange: () => ({ getValues: () => [
        ["TraceID", "OriginService", "TargetService", "Action", "Status", "DurationMs", "ErrorDetails", "Timestamp"],
        ["T-1", "USER", "TASK", "create", "SUCCESS", 25, "", "2026-12-14T10:00:00Z"],
        ["T-2", "USER", "ACADEMIC", "read", "ERROR", 50, "quota limit", "2026-12-14T11:00:00Z"]
      ] })
    }
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    getSignedUserRequestContext_: () => { state.signedCalls++; throw new Error("No debe revalidar identidad desde dashboard"); },
    getInstitutionalDepartmentScope_: () => options.scope === false
      ? { status: "success", institutionWide: false, departmentIds: ["DEP-A"] }
      : { status: "success", institutionWide: true, departmentIds: [] },
    getDynamicPermissionsForRole: () => true,
    validateRolePermission: (action, payload) => {
      state.permissions.push(action);
      if (action === "getSecurityAndComplianceDashboardData") {
        payload.__identityVerified = true;
        payload._verifiedUserId = "ADMIN-1";
        payload._verifiedRole = "Administrador";
        payload._verifiedInstitutionId = "INST-1";
      }
      return { authorized: options.denyDelegations !== true || action !== "getSecurityDelegations", role: "Administrador" };
    },
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    logStructuredEvent: () => { state.logs++; },
    textResponse: value => value, sanitizePayloadForLog: () => "safe",
    checkAndRegisterIdempotencyKey: () => null
  };
  vm.runInNewContext([extract("doPost"), extract("getSecurityAndComplianceDashboardData"),
    extract("getSecurityDelegations"), extract("getOperationalCapacityMetrics"),
    extract("getVerifiedUserActionContext_")].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, overrides = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getSecurityAndComplianceDashboardData",
    payload: Object.assign({ startDate: "2026-12-14", endDate: "2026-12-15" }, overrides)
  }) } });
}

test("dashboard integra eventos, delegaciones y salud reutilizando identidad de doPost", () => {
  const h = harness();
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.completeness, "complete");
  assert.equal(result.metrics.failedLoginsCount, 1);
  assert.equal(result.metrics.successfulLoginsCount, 1);
  assert.equal(result.metrics.revokedSessionsCount, 1);
  assert.equal(result.metrics.activeDelegationsCount, 2);
  assert.equal(result.healthReport.status, "success");
  assert.equal(h.state.signedCalls, 0);
  assert.deepEqual(h.state.permissions.sort(), [
    "getOperationalCapacityMetrics", "getSecurityAndComplianceDashboardData", "getSecurityDelegations"
  ]);
  assert.equal(h.state.logs, 1);
});

test("fechas corruptas en delegaciones no rompen el dashboard", () => {
  const h = harness();
  const result = invoke(h);
  const invalid = result.activeDelegations.find(item => item.delegacionId === "D-2");
  assert.ok(invalid);
  assert.equal(invalid.fechaInicio, "");
  assert.equal(invalid.fechaFin, "");
  assert.equal(invalid.fechaCreacion, "");
});

test("denegación de permiso interno produce dashboard parcial sin filtrar eventos", () => {
  const h = harness({ denyDelegations: true });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.completeness, "partial");
  assert.equal(result.components.delegations.status, "unavailable");
  assert.equal(result.components.health.status, "success");
  assert.equal(result.metrics.activeDelegationsCount, null);
});

test("scope departamental bloquea la consulta institucional antes de abrir hojas", () => {
  const h = harness({ scope: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});
