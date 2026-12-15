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
test("getUserRoleMembershipState_ distingue registros de otros tenants en el mismo snapshot", () => {
  const body = extractFunction("getUserRoleMembershipState_");
  assert.match(body, /hasOtherTenantRecords: false/);
  assert.match(body, /hasOtherTenantRecords: userRows\.some\(function\(row\) \{ return String\(row\[3\] \|\| ""\)\.trim\(\) !== institutionKey; \}\)/);
});
test("el lector legacy de asignaciones reutiliza el snapshot para detectar tenants ajenos", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  const start = body.indexOf('if (schema === "legacy") {');
  const end = body.indexOf("var now = new Date()", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const legacyBlock = body.slice(start, end);
  assert.match(legacyBlock, /getUserRoleMembershipState_\(legacyTargetUserId, institutionId\)/);
  assert.match(legacyBlock, /legacyMembershipState\.hasOtherTenantRecords === true/);
  assert.match(legacyBlock, /LEGACY_ROLE_SCOPE_TENANT_UNVERIFIED/);
  assert.doesNotMatch(legacyBlock, /getSheetByName\("MembresiasRolesRBAC"\)/);
  assert.doesNotMatch(legacyBlock, /getDataRange\(\)\.getValues\(\)/);
});
