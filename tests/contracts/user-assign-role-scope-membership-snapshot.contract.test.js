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
test("assignRoleScope reutiliza el snapshot validado de membresías del usuario objetivo", () => {
  const body = extractFunction("assignRoleScope");
  assert.match(body, /var membershipState = getUserRoleMembershipState_\(userId, institutionId\), targetMembership = null/);
  assert.match(body, /if \(membershipState\.hasRecords\)/);
  assert.match(body, /var targetMembershipMatches = \(membershipState\.memberships \|\| \[\]\)\.filter/);
  assert.match(body, /return item\.roleId === roleId/);
  assert.match(body, /targetMembershipMatches\.length !== 1/);
  assert.match(body, /targetMembership = targetMembershipMatches\[0\]/);
  assert.doesNotMatch(body, /resolveUserRoleMembership_\(userId, roleId, institutionId\)/);
});
test("la validación legacy y la comprobación separada del suplente permanecen intactas", () => {
  const body = extractFunction("assignRoleScope");
  assert.match(body, /else if \(String\(targetUser\[6\] \|\| ""\)\.trim\(\) !== roleId\)/);
  assert.match(body, /getUserRoleMembershipState_\(substituteFor, institutionId\)/);
  assert.match(body, /substituteMemberships\.length !== 1/);
});
