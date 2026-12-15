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
function harness() {
  const state = { deleted: [], releases: 0 };
  const now = Date.now(), day = 86400000;
  const rows = [
    ["SessionID", "UserID", "RevokedAt", "ExpiresAt"],
    ["S-OLD-1", "U-1", new Date(now - 201 * day), new Date(now - 200 * day)],
    ["S-RECENT", "U-2", new Date(now - 31 * day), new Date(now - 30 * day)],
    ["S-OLD-2", "U-3", new Date(now - 106 * day), new Date(now - 105 * day)],
    ["S-INVALID", "U-4", new Date(now - 200 * day), "INVALID_DATE"],
    ["S-MISSING", "U-5", new Date(now - 200 * day), ""],
    ["S-FUTURE", "U-6", new Date(now), new Date(now + 10 * day)]
  ];
  const sheet = {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    deleteRow: rowNumber => { state.deleted.push(rowNumber); rows.splice(rowNumber - 1, 1); }
  };
  const ss = { getSheetByName: name => name === "SesionesRevocadas" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SESSION_REVOCATION_HEADERS_: ["SessionID", "UserID", "RevokedAt", "ExpiresAt"],
    getVerifiedUserActionContext_: () => ({ authorized: true,
      request: { confirmed: true, confirmationCode: "RUN_RETENTION_MAINTENANCE", preMaintenanceBackupFileId: "BACKUP-1" },
      userId: "ADMIN-1", role: "Administrador" }),
    validateRolePermission: () => ({ authorized: true, role: "Administrador" }),
    checkAndRegisterIdempotencyKey: () => null,
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: true }),
    validatePreMaintenanceBackup_: () => ({ status: "success", fileId: "BACKUP-1", fileName: "backup.zip",
      checksum: "sha256", sheetRowCounts: {} }),
    getRetentionPoliciesData_: () => [{ categoria: "USER_SESSIONS", diasRetencion: 90, accion: "PURGE", preservacionLegal: false }],
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => { state.releases++; } }) },
    logStructuredEvent: () => {}, textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("executeDataRetentionPolicyCheck")].join("\n"), context, { timeout: 3000 });
  return { context, state, rows };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "executeDataRetentionPolicyCheck", payload: { confirmed: true,
      confirmationCode: "RUN_RETENTION_MAINTENANCE", preMaintenanceBackupFileId: "BACKUP-1" }
  }) } });
}
test("la retención de sesiones aplica días posteriores a ExpiresAt", () => {
  const h = harness(), result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsPurged, 2);
  assert.equal(JSON.stringify(h.state.deleted), JSON.stringify([4, 2]));
  assert.equal(JSON.stringify(h.rows.slice(1).map(row => row[0])),
    JSON.stringify(["S-RECENT", "S-INVALID", "S-MISSING", "S-FUTURE"]));
  assert.equal(h.state.releases, 1);
});
