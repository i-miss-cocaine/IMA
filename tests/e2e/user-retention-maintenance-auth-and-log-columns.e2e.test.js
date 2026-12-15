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
  const state = { auth: 0, scope: 0, backup: 0, opens: 0, locks: 0, releases: 0, deleted: [], audit: 0 };
  const rows = [
    ["LogID", "Timestamp", "Service", "FunctionName", "Severity", "ErrorCode", "Message", "Payload", "UserRole"],
    ["LOG-1", "2020-01-01T00:00:00Z", "USER", "f1", "INFO", "", "old info", "{}", "Profesor"],
    ["LOG-2", "2020-01-02T00:00:00Z", "USER", "f2", "ERROR", "", "old error", "{}", "Profesor"],
    ["LOG-3", "2020-01-03T00:00:00Z", "USER", "f3", "WARN", "", "old warn", "{}", "Profesor"],
    ["LOG-4", "2020-01-04T00:00:00Z", "USER", "f4", "WARNING", "", "old warning", "{}", "Profesor"],
    ["LOG-5", "2020-01-05T00:00:00Z", "USER", "f5", "CRITICAL", "", "old critical", "{}", "Administrador"],
    ["LOG-6", "2099-01-01T00:00:00Z", "USER", "f6", "INFO", "", "recent info", "{}", "Profesor"]
  ];
  const sheet = {
    getLastRow: () => rows.length,
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    deleteRow: rowNumber => { state.deleted.push(rowNumber); rows.splice(rowNumber - 1, 1); }
  };
  const ss = { getSheetByName: name => name === "BitacoraEventos" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    getVerifiedUserActionContext_: () => {
      state.auth++;
      return options.authorized === false
        ? { authorized: false, code: "AUTH_PERMISSION_DENIED" }
        : { authorized: true, request: { confirmed: options.confirmed !== false,
            confirmationCode: options.confirmationCode || "RUN_RETENTION_MAINTENANCE",
            preMaintenanceBackupFileId: "BACKUP-1" }, userId: "ADMIN-1", role: options.role || "Administrador" };
    },
    validateRolePermission: () => ({ authorized: true, role: "Administrador" }),
    checkAndRegisterIdempotencyKey: () => null,
    getInstitutionalDepartmentScope_: () => {
      state.scope++;
      return options.scope === false
        ? { status: "success", institutionWide: false }
        : { status: "success", institutionWide: true };
    },
    validatePreMaintenanceBackup_: () => {
      state.backup++;
      if (options.backupFails) throw new Error("BACKUP_INVALID");
      return { status: "success", fileId: "BACKUP-1", fileName: "backup.zip",
        checksum: "sha256", sheetRowCounts: {} };
    },
    getRetentionPoliciesData_: () => [options.policy || { categoria: "AUDIT_LOGS", diasRetencion: 1,
      accion: "PURGE", preservacionLegal: false }],
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.locks++; return options.lockAvailable !== false; },
      releaseLock: () => { state.releases++; }
    }) },
    logStructuredEvent: () => { state.audit++; },
    textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("executeDataRetentionPolicyCheck")].join("\n"),
    context, { timeout: 3000 });
  return { context, state, rows };
}
function invoke(h, overrides = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "executeDataRetentionPolicyCheck",
    payload: Object.assign({ confirmed: true, confirmationCode: "RUN_RETENTION_MAINTENANCE",
      preMaintenanceBackupFileId: "BACKUP-1", _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }, overrides)
  }) } });
}

test("solo elimina logs vencidos ordinarios usando columnas Timestamp y Severity reales", () => {
  const h = harness();
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsPurged, 2);
  assert.equal(h.state.deleted.length, 2);
  assert.equal(JSON.stringify(h.state.deleted), JSON.stringify([3, 2]));
  assert.deepEqual(h.rows.slice(1).map(row => row[0]), ["LOG-3", "LOG-4", "LOG-5", "LOG-6"]);
  assert.equal(h.state.releases, 1);
  assert.equal(h.state.audit, 1);
});

test("sin permiso explícito no valida backup, no adquiere lock ni abre Sheets", () => {
  const h = harness({ authorized: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.backup, 0);
  assert.equal(h.state.locks, 0);
  assert.equal(h.state.opens, 0);
});

test("sin scope institucional no ejecuta mantenimiento", () => {
  const h = harness({ scope: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.backup, 0);
  assert.equal(h.state.locks, 0);
  assert.equal(h.state.opens, 0);
});

test("un rol distinto de Administrador no puede ejecutar mantenimiento", () => {
  const h = harness({ role: "Director" });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_ADMIN_REQUIRED");
  assert.equal(h.state.backup, 0);
  assert.equal(h.state.locks, 0);
});

test("sin confirmación explícita no valida backup ni adquiere lock", () => {
  const h = harness({ confirmed: false });
  const result = invoke(h, { confirmed: false });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_CONFIRMATION_REQUIRED");
  assert.equal(h.state.backup, 0);
  assert.equal(h.state.locks, 0);
});

test("backup inválido bloquea mantenimiento antes de adquirir lock", () => {
  const h = harness({ backupFails: true });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_PRE_BACKUP_INVALID");
  assert.equal(h.state.backup, 1);
  assert.equal(h.state.locks, 0);
  assert.equal(h.state.opens, 0);
});

test("timeout del lock no abre Sheets ni elimina registros", () => {
  const h = harness({ lockAvailable: false });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_MAINTENANCE_BUSY");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.deleted.length, 0);
});

test("PRESERVE_LEGAL conserva registros en sitio y no los purga", () => {
  const h = harness({ policy: { categoria: "AUDIT_LOGS", diasRetencion: 1,
    accion: "PRESERVE_LEGAL", preservacionLegal: true } });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsPreservedInPlace, 6);
  assert.equal(result.metrics.itemsPurged, 0);
  assert.equal(h.state.deleted.length, 0);
  assert.equal(result.unsupportedPolicies.length, 0);
});
