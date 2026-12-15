"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("la expiración solo escribe bajo ScriptLock y relee el registro vigente", () => {
  const body = extractFunction("getSecurityDelegations");
  const candidate = body.indexOf("const hasVisibleExpiredDelegation");
  const acquire = body.indexOf("LockService.getScriptLock()", candidate);
  const tryLock = body.indexOf("lock.tryLock(10000)", acquire);
  const reread = body.indexOf("data = sheet.getDataRange().getValues()", tryLock);
  const stateCheck = body.indexOf('String(row[7] || "") !== "Activa"', reread);
  const write = body.indexOf('setValue("Expirada")', stateCheck);
  const flush = body.indexOf("SpreadsheetApp.flush()", write);
  const release = body.indexOf("lock.releaseLock()", flush);
  assert.ok(candidate >= 0 && acquire > candidate && tryLock > acquire);
  assert.ok(reread > tryLock && stateCheck > reread && write > stateCheck);
  assert.ok(flush > write && release > flush);
  assert.ok(body.indexOf("return { status: \"error\", code: \"DELEGATION_EXPIRY_LOCK_TIMEOUT\"") > tryLock);
});

test("la revocación comparte ScriptLock y no puede ser reemplazada por una escritura obsoleta", () => {
  const body = extractFunction("revokeSecurityDelegation");
  assert.ok(body.indexOf("LockService.getScriptLock()") >= 0);
  assert.ok(body.indexOf("lock.waitLock(10000)") > body.indexOf("LockService.getScriptLock()"));
  assert.ok(body.indexOf("revokeSecurityDelegationRecordLocked_") > body.indexOf("lock.waitLock(10000)"));
  const expiry = extractFunction("getSecurityDelegations");
  assert.equal(expiry.includes('sheet.getRange(i + 1, 8).setValue("Expirada")'), true);
  assert.ok(expiry.indexOf("lock.tryLock(10000)") < expiry.indexOf('setValue("Expirada")'));
});

test("la lectura personal conserva el filtro de delegante/delegado y la matriz institucional", () => {
  const body = extractFunction("getSecurityDelegations");
  assert.ok(body.includes('getDynamicPermissionsForRole(callerRole, "getSecurityDelegations") === true'));
  assert.ok(body.includes("scope.institutionWide === true"));
  assert.ok(body.includes("delegante !== callerId && delegado !== callerId"));
  assert.ok(body.includes("deleganteUserId"));
  assert.ok(body.includes("delegadoUserId"));
});
