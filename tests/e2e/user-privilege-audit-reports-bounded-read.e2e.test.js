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
  ReportId: 0, PeriodKey: 2, PeriodStart: 3, PeriodEnd: 4, GeneratedAt: 5,
  PolicyVersion: 6, OwnerUserId: 7, Status: 9, MetricsJSON: 10, DetailsJSON: 11,
  DeliveryStatus: 12, DeliveredAt: 13, ReceivedAt: 14, ReceivedBy: 15,
  ReviewedAt: 16, ReviewedBy: 17, Decision: 18, CorrectiveActions: 19,
  LastError: 20, AttemptCount: 21
};
function makeRows(count) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1, row = Array(22).fill("");
    row[0] = "PRIV-" + id;
    row[2] = "2026-" + String(id).padStart(2, "0");
    row[5] = "2026-12-" + String(id % 28 + 1).padStart(2, "0");
    row[7] = "OWNER-1"; row[9] = "COMPLETE";
    row[10] = JSON.stringify({ accounts: id });
    row[11] = JSON.stringify({ report: id });
    row[12] = "SENT"; row[21] = 0;
    return row;
  });
}
function harness(allowed, scopeAllowed, options = {}) {
  const state = { opens: 0, lockAttempts: 0, releases: 0, rangeCalls: [], fullReads: 0 };
  const rows = makeRows(options.total === undefined ? 120 : options.total);
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange: (firstRow, column, count, width) => {
      state.rangeCalls.push({ firstRow, column, count, width });
      if (options.readThrows) throw new Error("REPORT_RANGE_READ_FAILED");
      return { getValues: () => rows.slice(firstRow - 2, firstRow - 2 + count).map(row => row.slice()) };
    },
    getDataRange: () => { state.fullReads++; return { getValues: () => rows.map(row => row.slice()) }; }
  };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return {}; } },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return options.lockAvailable !== false; },
      releaseLock: () => { state.releases++; }
    }) },
    getPrivilegeAuditReportSheet_: () => options.noSheet ? null : sheet,
    getPrivilegeAuditReportColumns_: () => columns,
    getPrivilegeAuditReportHeaders_: () => Array(22).fill("header"),
    getVerifiedUserActionContext_: payload => allowed
      ? { authorized: true, request: payload || {}, userId: "ADMIN-1", role: "Administrador" }
      : { authorized: false, code: "AUTH_PERMISSION_DENIED" },
    getVerifiedInstitutionWideAuditContext_: () => scopeAllowed
      ? { authorized: true, userId: "ADMIN-1", institutionId: "INST-1" }
      : { authorized: false, code: "INSTITUTION_SCOPE_REQUIRED" },
    validateRolePermission: action => ({ authorized: allowed && action === "getPrivilegeAuditReports", role: "Administrador" }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getPrivilegeAuditReports")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, limit) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getPrivilegeAuditReports", payload: { limit: limit }
  }) } });
}

test("consulta solo los últimos N informes y conserva el total", () => {
  const h = harness(true, true);
  const result = invoke(h, 3);
  assert.equal(result.status, "success");
  assert.equal(result.total, 120);
  assert.equal(result.data.length, 3);
  assert.equal(JSON.stringify(result.data.map(item => item.reportId)), JSON.stringify(["PRIV-120", "PRIV-119", "PRIV-118"]));
  assert.deepEqual(h.state.rangeCalls, [{ firstRow: 119, column: 1, count: 3, width: 22 }]);
  assert.equal(h.state.fullReads, 0);
  assert.equal(h.state.releases, 1);
});

test("el límite solicitado nunca supera 50 informes", () => {
  const h = harness(true, true);
  const result = invoke(h, 500);
  assert.equal(result.data.length, 50);
  assert.equal(h.state.rangeCalls[0].count, 50);
  assert.equal(h.state.rangeCalls[0].firstRow, 72);
});

test("sin permiso explícito no abre Sheets ni adquiere el lock", () => {
  const h = harness(false, true);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.lockAttempts, 0);
});

test("sin scope institucional no abre Sheets ni adquiere el lock", () => {
  const h = harness(true, false);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.lockAttempts, 0);
});

test("la contención del lock es retryable y no lee informes", () => {
  const h = harness(true, true, { lockAvailable: false });
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "PRIVILEGE_AUDIT_REPORT_LOCK_TIMEOUT");
  assert.equal(result.retryable, true);
  assert.equal(h.state.rangeCalls.length, 0);
  assert.equal(h.state.releases, 0);
});

test("el lock se libera cuando falla la lectura acotada", () => {
  const h = harness(true, true, { readThrows: true });
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "REPORT_RANGE_READ_FAILED");
  assert.equal(h.state.releases, 1);
});

test("una hoja vacía consultada no recibe encabezados", () => {
  let appended = 0;
  const sheet = {
    getLastRow: () => 0,
    appendRow: () => { appended++; },
    getLastColumn: () => 22,
    getRange: () => ({ getValues: () => [Array(22).fill("header")] })
  };
  const context = { getPrivilegeAuditReportHeaders_: () => Array(22).fill("header") };
  vm.runInNewContext(extract("getPrivilegeAuditReportSheet_"), context, { timeout: 3000 });
  const result = context.getPrivilegeAuditReportSheet_({ getSheetByName: () => sheet }, false);
  assert.equal(result, sheet);
  assert.equal(appended, 0);
});

test("la operación de escritura sí inicializa encabezados cuando se solicita", () => {
  let lastRow = 0, appended = 0;
  const headers = Array(22).fill("header");
  const sheet = {
    getLastRow: () => lastRow,
    appendRow: row => { appended++; lastRow = 1; assert.equal(JSON.stringify(row), JSON.stringify(headers)); },
    getLastColumn: () => 22,
    getRange: () => ({ getValues: () => [headers] })
  };
  const context = { getPrivilegeAuditReportHeaders_: () => headers };
  vm.runInNewContext(extract("getPrivilegeAuditReportSheet_"), context, { timeout: 3000 });
  const result = context.getPrivilegeAuditReportSheet_({ getSheetByName: () => sheet }, true);
  assert.equal(result, sheet);
  assert.equal(appended, 1);
});
