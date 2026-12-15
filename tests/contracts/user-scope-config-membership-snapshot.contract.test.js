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
test("getUserScopeConfig reutiliza hasAnyRecords para proteger el fallback legacy cross-tenant", () => {
  const body = extractFunction("getUserScopeConfig");
  assert.match(body, /getUserRoleMembershipState_\(targetUserId,institutionId\)/);
  assert.match(body, /membershipState\.hasAnyRecords === true/);
  assert.match(body, /ROLE_MEMBERSHIP_INSTITUTION_MISMATCH/);
  assert.doesNotMatch(body, /getSheetByName\("MembresiasRolesRBAC"\)/);
  assert.doesNotMatch(body, /membershipSheet\.getDataRange\(\)/);
});
test("la selección de membresía local sigue precediendo al fallback legacy", () => {
  const body = extractFunction("getUserScopeConfig");
  assert.match(body, /if\(membershipState&&membershipState\.hasRecords\)/);
  assert.match(body, /ROLE_MEMBERSHIP_SELECTION_REQUIRED/);
  assert.match(body, /_getInternalRoleAssignmentsData_\(/);
});
