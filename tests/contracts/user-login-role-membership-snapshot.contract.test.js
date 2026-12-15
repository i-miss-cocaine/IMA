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
test("loginUser selecciona el rol desde el snapshot de membresías ya leído", () => {
  const body = extractFunction("loginUser");
  assert.match(body, /var membershipState = getUserRoleMembershipState_\(String\(row\[0\]\), membershipInstitutionId\)/);
  assert.match(body, /var availableMemberships = \[\]/);
  assert.match(body, /selectedMembershipMatches = \(availableMemberships \|\| \[\]\)\.filter/);
  assert.match(body, /return item\.roleId === selectedRoleId/);
  assert.match(body, /selectedMembershipMatches\.length !== 1/);
  assert.doesNotMatch(body, /resolveUserRoleMembership_\(String\(row\[0\]\), selectedRoleId, membershipInstitutionId\)/);
});
test("loginUser mantiene la selección obligatoria y la denegación cuando no hay roles activos", () => {
  const body = extractFunction("loginUser");
  assert.match(body, /ACTIVE_ROLE_SELECTION_REQUIRED/);
  assert.match(body, /NO_ACTIVE_ROLE_MEMBERSHIPS/);
  assert.match(body, /ROLE_MEMBERSHIP_NOT_ACTIVE/);
});
