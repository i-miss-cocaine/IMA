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
const studentSheets = ["ExpedientesEstudiantes", "DocumentosEstudiante", "MovimientosEstudiante", "HistorialAcademico", "Matriculas"];
function executorHarness(backupCounts) {
  const state = { deleted: 0, locks: 0, releases: 0, opens: 0 };
  const logRows = [
    ["LogID", "Timestamp", "Service", "FunctionName", "Severity", "ErrorCode", "Message", "Payload", "UserRole"],
    ["OLD-LOG", "2020-01-01T00:00:00Z", "USER", "f", "INFO", "", "old", "{}", "Profesor"]
  ];
  const logSheet = {
    getDataRange: () => ({ getValues: () => logRows.map(row => row.slice()) }),
    deleteRow: row => { state.deleted++; logRows.splice(row - 1, 1); }
  };
  const sheets = {};
  studentSheets.forEach(name => {
    sheets[name] = { getLastRow: () => 3 };
  });
  const ss = { getSheetByName: name => name === "BitacoraEventos" ? logSheet : (sheets[name] || null) };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    getVerifiedUserActionContext_: () => ({ authorized: true, request: {
      confirmed: true, confirmationCode: "RUN_RETENTION_MAINTENANCE", preMaintenanceBackupFileId: "BACKUP-1"
    }, userId: "ADMIN-1", role: "Administrador" }),
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: true }),
    validatePreMaintenanceBackup_: () => ({ fileId: "BACKUP-1", fileName: "backup.zip",
      checksum: "sha256", sheetRowCounts: backupCounts }),
    getRetentionPoliciesData_: () => [
      { categoria: "AUDIT_LOGS", diasRetencion: 1, accion: "PURGE", preservacionLegal: false },
      { categoria: "STUDENT_EXPEDIENTS", diasRetencion: 3650, accion: "ARCHIVE", preservacionLegal: true }
    ],
    SpreadsheetApp: { openById: () => { state.opens++; return ss; } },
    LockService: { getScriptLock: () => ({ tryLock: () => { state.locks++; return true; },
      releaseLock: () => { state.releases++; } }) },
    logStructuredEvent: () => {}, textResponse: value => value, sanitizePayloadForLog: () => "safe",
    validateRolePermission: () => ({ authorized: true, role: "Administrador" }),
    checkAndRegisterIdempotencyKey: () => null
  };
  vm.runInNewContext([extract("doPost"), extract("executeDataRetentionPolicyCheck")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function runExecutor(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "executeDataRetentionPolicyCheck", payload: { confirmed: true,
      confirmationCode: "RUN_RETENTION_MAINTENANCE", preMaintenanceBackupFileId: "BACKUP-1" }
  }) } });
}

test("backup incompleto bloquea toda modificación antes de purgar o archivar", () => {
  const counts = { ExpedientesEstudiantes: 2, DocumentosEstudiante: 2,
    MovimientosEstudiante: 2, HistorialAcademico: 2 };
  const h = executorHarness(counts);
  const result = runExecutor(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_BACKUP_COVERAGE_INCOMPLETE");
  assert.equal(JSON.stringify(result.missingSheets), JSON.stringify(["Matriculas"]));
  assert.equal(h.state.deleted, 0);
  assert.equal(h.state.releases, 1);
});

test("backup con menos filas que el origen bloquea la operación", () => {
  const counts = { ExpedientesEstudiantes: 1, DocumentosEstudiante: 2,
    MovimientosEstudiante: 2, HistorialAcademico: 2, Matriculas: 2 };
  const h = executorHarness(counts);
  const result = runExecutor(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RETENTION_BACKUP_COVERAGE_MISMATCH");
  assert.equal(JSON.stringify(result.insufficientSheets), JSON.stringify(["ExpedientesEstudiantes"]));
  assert.equal(h.state.deleted, 0);
});

test("backup que cubre todas las filas permite ejecutar y reportar el conteo archivado", () => {
  const counts = { ExpedientesEstudiantes: 2, DocumentosEstudiante: 2,
    MovimientosEstudiante: 2, HistorialAcademico: 2, Matriculas: 2 };
  const h = executorHarness(counts);
  const result = runExecutor(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsPreservedInBackup, 10);
  assert.equal(h.state.deleted, 1);
  assert.equal(h.state.releases, 1);
});

function validatorHarness(sheets) {
  const backup = { metadata: { spreadsheetId: "SS-1", checksumAlgorithm: "SHA-256",
    backupType: "PRE_MAINTENANCE", serviceScope: "CENTRAL", createdById: "ADMIN-1",
    createdByRole: "Administrador", timestamp: "2026-12-15T00:00:00Z", checksum: "HASH-OK" },
    sheets: sheets };
  const context = {
    SPREADSHEET_ID: "SS-1",
    DriveApp: { getFileById: () => ({ isTrashed: () => false,
      getName: () => "NGCA_Backup_20261215.json",
      getBlob: () => ({ getDataAsString: () => JSON.stringify(backup) }) }) },
    computePreMaintenanceBackupHash_: () => "HASH-OK"
  };
  vm.runInNewContext(extract("validatePreMaintenanceBackup_"), context, { timeout: 3000 });
  return context;
}

test("validador acepta backup con hojas en formato matricial y cuenta filas", () => {
  const ctx = validatorHarness({ Usuarios: [["h"], ["r1"], ["r2"]] });
  const result = ctx.validatePreMaintenanceBackup_("BACKUP-1");
  assert.equal(result.sheetRowCounts.Usuarios, 2);
});

test("validador rechaza hojas que no son matrices", () => {
  const ctx = validatorHarness({ Usuarios: { row: "invalid" } });
  assert.throws(() => ctx.validatePreMaintenanceBackup_("BACKUP-1"),
    /RETENTION_PRE_BACKUP_SHEET_INVALID:Usuarios/);
});
