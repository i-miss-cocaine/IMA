"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const backend = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(name) {
  const start = backend.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(backend);
  return backend.slice(start, match ? match.index : backend.length);
}

test("las asignaciones de rol legacy indexan Usuarios una sola vez por consulta", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  assert.match(body, /var legacyUserIndex = null/);
  assert.match(body, /if \(legacyUserIndex === null\)/);
  assert.match(body, /legacyUserSheet\.getDataRange\(\)\.getValues\(\)/);
  assert.match(body, /legacyUserEntry\.count !== 1/);
  assert.match(body, /legacyUserEntry\.count === 1 \? "LEGACY_ROLE" : "LEGACY_USER_MISSING"/);
  assert.equal((body.match(/legacyUserSheet\.getDataRange\(\)/g) || []).length, 1);
  assert.doesNotMatch(body, /legacyUserRows/);
});

test("el índice legacy conserva detección de UserID duplicados y no introduce lecturas de usuarios para esquemas no aplicables", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  assert.match(body, /schema === "current" && !membershipId/);
  assert.match(body, /legacyUserIndex\["\$" \+ userId\]/);
  assert.match(body, /legacyUserIndex\[legacyUserKey\]\.count\+\+/);
});

test("las responsabilidades internas se resuelven una vez por ID y modo de vigencia", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  assert.match(body, /responsibilityCache = Object\.create\(null\)/);
  assert.match(body, /responsibilityCacheKey = "\$" \+ responsibilityId/);
  assert.match(body, /Object\.prototype\.hasOwnProperty\.call\(responsibilityCache, responsibilityCacheKey\)/);
  assert.match(body, /responsibilityCache\[responsibilityCacheKey\] = resolveActiveInternalResponsibility_\(/);
  assert.match(body, /responsibility = responsibilityCache\[responsibilityCacheKey\]/);
});
