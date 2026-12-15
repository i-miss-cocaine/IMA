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
test("verifySessionToken reutiliza el snapshot en la validación de sesiones legacy", () => {
  const body = extractFunction("verifySessionToken");
  assert.match(body, /var membershipStateForLegacy = getUserRoleMembershipState_\(claims\.userId, institutionIdForLegacy\)/);
  assert.match(body, /legacyRoleMemberships = \(membershipStateForLegacy\.memberships \|\| \[\]\)\.filter/);
  assert.match(body, /return item\.roleId === claims\.role\.trim\(\)/);
  assert.match(body, /legacyRoleMemberships\.length !== 1/);
  assert.doesNotMatch(body, /resolveUserRoleMembership_\(claims\.userId, claims\.role\.trim\(\), institutionIdForLegacy\)/);
});
test("verifySessionToken conserva la validación de membresía para claims modernos", () => {
  const body = extractFunction("verifySessionToken");
  assert.match(body, /resolveUserRoleMembership_\(claims\.userId, claims\.role, claims\.institutionId, claims\.membershipId\)/);
  assert.match(body, /membershipSheetForLegacy/);
  assert.match(body, /currentRole !== claims\.role\.trim\(\)/);
});
