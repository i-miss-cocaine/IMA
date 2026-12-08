const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (relative) => fs.readFileSync(path.join(__dirname, '..', '..', relative), 'utf8');
const userService = read('backend/user-service/Code.gs');
const resetPage = read('reset-password.html');

function section(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, 'missing source marker: ' + startMarker);
  assert.notEqual(end, -1, 'missing end marker: ' + endMarker);
  return source.slice(start, end);
}

const secretHelper = section(userService, 'function getPasswordResetSecret_() {', 'function ensurePasswordResetTokenSchema_');
const recovery = section(userService, 'function requestPasswordRecovery(payload) {', 'function resetPassword(payload) {');
const reset = section(userService, 'function resetPassword(payload) {', '// [TAREA-F4-P0-02]');

test('password recovery requires an external Script Property and fails closed when absent', () => {
  assert.match(secretHelper, /PropertiesService\.getScriptProperties\(\)\.getProperty\("PASSWORD_RESET_HMAC_SECRET"\)/);
  assert.match(secretHelper, /secret\.length < 64/);
  assert.match(secretHelper, /throw new Error\("PASSWORD_RESET_SECRET_NOT_CONFIGURED"\)/);
  assert.doesNotMatch(userService, /IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE/);
  assert.ok(recovery.indexOf('getPasswordResetSecret_()') < recovery.indexOf('CacheService.getScriptCache()'));
  assert.ok(recovery.indexOf('getPasswordResetSecret_()') < recovery.indexOf('SpreadsheetApp.openById'));
  assert.match(recovery, /PASSWORD_RECOVERY_SECRET_NOT_CONFIGURED/);
  assert.match(recovery, /return genericResponse/);
  assert.ok(reset.indexOf('getPasswordResetSecret_()') < reset.indexOf('Utilities.base64Decode'));
  assert.match(reset, /code:"RESET_TOKEN_INVALID"/);
});

test('password reset tokens are signed, expiring, revocable and single-use under a lock', () => {
  assert.match(userService, /HMAC_SHA_256/);
  assert.match(userService, /function passwordResetSignatureMatches_/);
  assert.match(userService, /difference \|= provided\.charCodeAt\(i\) \^ expected\.charCodeAt\(i\)/);
  assert.match(userService, /function revokeIssuedPasswordResetTokensLocked_/);
  assert.match(recovery, /jti:String\(Utilities\.getUuid\(\)\)/);
  assert.match(recovery, /exp:now\.getTime\(\) \+ 3600000/);
  assert.match(recovery, /revokeIssuedPasswordResetTokensLocked_\(tokenSheet, userId, nowISO\)/);
  assert.match(recovery, /tokenSheet\.appendRow\(\[p\.jti, userId, p\.exp, "ISSUED"/);
  assert.match(reset, /LockService\.getScriptLock\(\)/);
  assert.match(reset, /String\(tokenRow\[3\] \|\| ""\) !== "ISSUED"/);
  assert.match(reset, /\["USED", tokenRow\[4\], usedAt\]/);
  assert.match(reset, /incrementSecurityVersionLocked_/);
});

test('the reset frontend does not receive or embed the server-side secret', () => {
  assert.doesNotMatch(resetPage, /PASSWORD_RESET_HMAC_SECRET|IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE/);
});
