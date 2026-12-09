const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (relative) => fs.readFileSync(path.join(__dirname, '..', '..', relative), 'utf8');
const api = read('js/api.js');
const developer = read('js/developer.js');
const dashboard = read('developer-dashboard.html');
const config = read('js/config.js');
const academic = read('backend/academic-service/Code.gs');
const user = read('backend/user-service/Code.gs');

function extractFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'missing function ' + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test('backup creation and listing route to the ACADEMIC owner service directly', () => {
  assert.match(api, /fetchApi\('ACADEMIC', 'createSystemBackup'/);
  assert.match(api, /fetchApi\('ACADEMIC', 'listSystemBackups'/);
  assert.match(api, /skipCentralRouting:\s*true/);
  assert.match(config, /ACADEMIC:\s*["']https:\/\/script\.google\.com/);
  assert.match(config, /USER:\s*["']https:\/\/script\.google\.com/);
});

test('backup listing normalizes real Drive metadata and never invents sample rows', () => {
  assert.match(api, /fileId/);
  assert.match(api, /restoreEligible/);
  assert.match(developer, /No se pudo consultar la lista real de respaldos/);
  assert.doesNotMatch(developer, /BK-001|NGCA-2025-01|respaldo de muestra|mockBackup/i);
});

test('backup table uses text nodes and validates download URLs', () => {
  const render = extractFunction(developer, 'renderBackupsTable');
  assert.match(render, /textContent/);
  assert.match(developer, /drive\\\.google\\\.com/);
  assert.doesNotMatch(render, /innerHTML/);
});

test('restore preview is dispatched and bound to the selected file', () => {
  assert.match(academic, /case "previewBackupRestoreImpact": result = previewBackupRestoreImpact\(payload\); break;/);
  assert.match(api, /fetchApi\('ACADEMIC', 'previewBackupRestoreImpact'/);
  assert.match(api, /preview\.fileId !== backupId/);
  assert.match(developer, /activeRestorePreview\.fileId !== activeRestoreBackupId/);
  assert.match(dashboard, /id="restore-impact-summary"/);
});

test('restore requires a valid preview and the explicit confirmation code', () => {
  const wrapperStart = api.indexOf('window.restoreBackup = function');
  const wrapperEnd = api.indexOf('window.runMaintenance = function', wrapperStart);
  const wrapper = api.slice(wrapperStart, wrapperEnd);
  assert.match(wrapper, /CONFIRMAR_RESTAURACION_INSTITUCIONAL/);
  assert.match(wrapper, /preview\.simulationId/);
  assert.match(wrapper, /preview\.simulationHash/);
  assert.match(wrapper, /confirmCode:\s*'RESTORE-CONFIRMED'/);
  assert.match(extractFunction(academic, 'executeSelectiveRestoreWithIntegrity'), /input\.confirmed !== true/);
});

test('backup actions require a verified administrator or developer session', () => {
  assert.match(extractFunction(academic, 'getBackupAdminContext_'), /getVerifiedRequestSessionClaims_/);
  assert.match(extractFunction(academic, 'getBackupAdminContext_'), /Administrador.*Desarrollador/);
  assert.match(extractFunction(academic, 'validateRolePermission'), /backupAdminActions/);
  for (const name of ['createSystemBackup', 'listSystemBackups', 'verifyBackupIntegrity',
    'previewBackupRestoreImpact', 'executeSelectiveRestoreWithIntegrity', 'reconcileRestoredDataIntegrity']) {
    const body = extractFunction(academic, name);
    assert.match(body, /getBackupAdminContext_/);
    assert.doesNotMatch(body, /input\.(userId|authRole)|payload\.(userId|authRole)/);
  }
});

test('backup creation is locked, flushed and records the verified actor', () => {
  const body = extractFunction(academic, 'createSystemBackup');
  assert.match(body, /LockService\.getScriptLock\(\)/);
  assert.match(body, /SpreadsheetApp\.flush\(\)/);
  assert.match(body, /createdById:\s*actor\.userId/);
  assert.match(body, /createdByRole:\s*actor\.role/);
  assert.match(body, /serviceScope:\s*"CENTRAL"/);
  assert.match(body, /PRE_MAINTENANCE/);
  assert.match(body, /finally/);
});

test('backup listing validates checksums and marks legacy backups non-restorable', () => {
  const body = extractFunction(academic, 'listSystemBackups');
  assert.match(body, /backupValidateContent_/);
  assert.match(body, /restoreEligible:\s*validation\.restoreEligible/);
  assert.match(body, /isValid:\s*validation\.isValid/);
});

test('maintenance creates a verified pre-backup before invoking the USER retention handler', () => {
  const start = api.indexOf('window.runMaintenance = function');
  const wrapper = api.slice(start);
  assert.ok(wrapper.indexOf("window.createBackup('CENTRAL', 'PRE_MAINTENANCE')") <
    wrapper.indexOf("fetchApi('USER', 'executeDataRetentionPolicyCheck'"));
  assert.match(wrapper, /RUN_RETENTION_MAINTENANCE/);
  assert.match(wrapper, /preMaintenanceBackupFileId/);
});

test('retention maintenance requires verified role, confirmation, backup checksum and a lock', () => {
  const body = extractFunction(user, 'executeDataRetentionPolicyCheck');
  const backup = extractFunction(user, 'validatePreMaintenanceBackup_');
  assert.match(extractFunction(user, 'validateRolePermission'), /executeDataRetentionPolicyCheck/);
  assert.match(body, /RETENTION_ADMIN_REQUIRED/);
  assert.match(body, /RETENTION_CONFIRMATION_REQUIRED/);
  assert.match(body, /validatePreMaintenanceBackup_/);
  assert.match(body, /LockService\.getScriptLock\(\)/);
  assert.match(backup, /checksumAlgorithm/);
  assert.match(backup, /PRE_MAINTENANCE/);
  assert.match(backup, /SPREADSHEET_ID/);
  assert.match(backup, /computePreMaintenanceBackupHash_/);
});

test('retention maintenance applies real supported policies and reports unsupported ones', () => {
  const body = extractFunction(user, 'executeDataRetentionPolicyCheck');
  assert.match(body, /SesionesRevocadas/);
  assert.match(body, /bitacoraSheet\.getRange/);
  assert.match(body, /anonymizedRow/);
  assert.match(body, /itemsPreservedInBackup/);
  assert.match(body, /unsupportedPolicies/);
  assert.match(body, /status: unsupportedPolicies\.length \? "partial" : "success"/);
});

test('maintenance reports legal preservation as backup rows, not a fabricated archive count', () => {
  assert.match(api, /metrics\.itemsPreservedInBackup/);
  assert.match(developer, /filas incluidas en respaldo de preservación legal/);
  assert.doesNotMatch(api, /metrics\.itemsArchived\) \|\| 0/);
});

test('unsupported school-year ZIP export has no active wrapper or button', () => {
  assert.doesNotMatch(api, /window\.exportSchoolYearArchive/);
  assert.doesNotMatch(developer, /exportSchoolYearArchive/);
  assert.doesNotMatch(dashboard, /btn-export-zip/);
  assert.match(dashboard, /school-year-archive-unavailable/);
  assert.match(dashboard, /No se generará un enlace de descarga simulado/);
});

test('TASK-687 routes active developer operations to owning dispatchers and retires stale aliases', () => {
  assert.match(developer, /window\.getBackupsList\(/);
  assert.match(developer, /window\.previewBackupRestoreImpact\(/);
  assert.match(developer, /window\.restoreBackup\(/);
  assert.match(developer, /window\.runMaintenance\(/);
  assert.match(developer, /window\.createBackup\(/);
  assert.match(developer, /window\.checkAllMicroservicesHealth\(/);
  assert.doesNotMatch(developer, /restauración simulada/i);
  assert.match(api, /window\.getBackupsList[\s\S]*?fetchApi\('ACADEMIC', 'listSystemBackups'/);
  assert.match(academic, /case "listSystemBackups": result = listSystemBackups\(payload\); break;/);
  assert.match(academic, /function listSystemBackups\(payload\)[\s\S]*?getBackupAdminContext_/);

  assert.match(api, /window\.restoreBackup[\s\S]*?fetchApi\('ACADEMIC', 'restoreSystemBackup'/);
  assert.match(academic, /case "restoreSystemBackup": result = restoreSystemBackup\(payload\); break;/);
  assert.doesNotMatch(api, /window\.restoreSpreadsheetBackup\s*=/);

  assert.match(api, /window\.runMaintenance[\s\S]*?fetchApi\('USER', 'executeDataRetentionPolicyCheck'/);
  assert.match(user, /case "executeDataRetentionPolicyCheck": result = executeDataRetentionPolicyCheck\(payload\); break;/);
  assert.doesNotMatch(api, /window\.runSystemMaintenance\s*=/);

  assert.doesNotMatch(api, /window\.exportSchoolYearArchive\s*=/);
  assert.match(dashboard, /school-year-archive-unavailable/);
});
