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
const columns = {
  ReportId: 0, PeriodKey: 2, PeriodStart: 3, PeriodEnd: 4, OwnerEmail: 8,
  Status: 9, MetricsJSON: 10, DeliveryStatus: 12, DeliveredAt: 13,
  LastError: 20, AttemptCount: 21
};
function harness(lastError, options = {}) {
  const state = { opens: 0, locks: 0, releases: 0, quotaChecks: 0, sends: 0 };
  const row = Array(22).fill("");
  row[0] = "PRIV-2026-11"; row[2] = "2026-11"; row[3] = "2026-11-01"; row[4] = "2026-11-30";
  row[7] = "OWNER-1"; row[8] = "owner@example.test"; row[9] = "COMPLETE";
  row[10] = JSON.stringify({ totalCuentasRegistradas: 4, cuentasActivas: 4,
    cuentasPrivilegiadasElevadas: 1, cuentasInactivasOEstancadas: 0, delegacionesSeguridadVigentes: 1 });
  row[12] = "FAILED"; row[20] = lastError; row[21] = 1;
  const headers = Array(22).fill("header");
  const sheet = {
    getLastRow: () => 2,
    getDataRange: () => ({ getValues: () => [headers.slice(), row.slice()] }),
    getRange: (r, c) => ({ setValue: value => { row[c - 1] = value; } })
  };
  const ss = { getSheetByName: () => sheet };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; }, flush: () => {} },
    getPrivilegeAuditReportSheet_: () => sheet,
    getPrivilegeAuditReportColumns_: () => columns,
    getVerifiedUserActionContext_: payload => options.authorized === false
      ? { authorized: false, code: "AUTH_PERMISSION_DENIED" }
      : { authorized: true, request: payload || {}, userId: "ADMIN-1", role: "Administrador" },
    getVerifiedInstitutionWideAuditContext_: () => options.scope === false
      ? { authorized: false, code: "INSTITUTION_SCOPE_REQUIRED" }
      : { authorized: true, userId: "ADMIN-1", institutionId: "INST-1" },
    validateRolePermission: action => ({ authorized: options.authorized !== false &&
      action === "retryPrivilegeAuditReportDelivery", role: "Administrador" }),
    checkAndRegisterIdempotencyKey: () => null,
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.locks++; return options.lockAvailable !== false; },
      releaseLock: () => { state.releases++; }
    }) },
    MailApp: {
      getRemainingDailyQuota: () => { state.quotaChecks++; return options.quota === undefined ? 1 : options.quota; },
      sendEmail: () => { state.sends++; if (options.sendThrows) throw new Error("SEND_FAILED"); }
    },
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("retryPrivilegeAuditReportDelivery"),
    extract("dispatchPrivilegeAuditReportEmail_")].join("\n"), context, { timeout: 3000 });
  return { context, state, row };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "retryPrivilegeAuditReportDelivery", payload: { reportId: "PRIV-2026-11" }
  }) } });
}

test("EMAIL_QUOTA_CHECK_FAILED se puede reintentar porque el envío previo no se inició", () => {
  const h = harness("EMAIL_QUOTA_CHECK_FAILED");
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.attempts, 2);
  assert.equal(h.state.quotaChecks, 1);
  assert.equal(h.state.sends, 1);
  assert.equal(h.row[columns.DeliveryStatus], "SENT");
  assert.equal(h.row[columns.LastError], "");
  assert.equal(h.row[columns.AttemptCount], 2);
  assert.ok(h.row[columns.DeliveredAt]);
  assert.equal(h.state.releases, 2);
});

test("EMAIL_QUOTA_EXHAUSTED conserva el reintento seguro existente", () => {
  const h = harness("EMAIL_QUOTA_EXHAUSTED");
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(h.state.sends, 1);
  assert.equal(h.row[columns.DeliveryStatus], "SENT");
});

test("errores ajenos a la comprobación de cuota no permiten reenvío", () => {
  const h = harness("MAIL_SEND_RESULT_UNKNOWN");
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "PRIVILEGE_AUDIT_DELIVERY_RETRY_NOT_SAFE");
  assert.equal(h.state.quotaChecks, 0);
  assert.equal(h.state.sends, 0);
  assert.equal(h.row[columns.DeliveryStatus], "FAILED");
});

test("la ausencia de permiso deniega antes de abrir el reporte", () => {
  const h = harness("EMAIL_QUOTA_CHECK_FAILED", { authorized: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.sends, 0);
});

test("el estado SENDING no se reintenta para evitar un correo duplicado", () => {
  const h = harness("EMAIL_QUOTA_CHECK_FAILED");
  h.row[columns.DeliveryStatus] = "SENDING";
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "PRIVILEGE_AUDIT_DELIVERY_RETRY_NOT_SAFE");
  assert.equal(h.state.sends, 0);
});
