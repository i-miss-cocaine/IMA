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
test("getUserRoleMembershipState_ expone si el usuario tiene registros en cualquier institución", () => {
  const body = extractFunction("getUserRoleMembershipState_");
  assert.match(body, /hasAnyRecords: false/);
  assert.match(body, /hasAnyRecords: userRows\.length > 0/);
  assert.match(body, /hasRecords: userRows\.some/);
});
test("assertAdvancedSignatureSignerScope_ reutiliza la lectura RBAC para detectar membresías de otro tenant", () => {
  const body = extractFunction("assertAdvancedSignatureSignerScope_");
  assert.match(body, /getUserRoleMembershipState_\(signerId, institutionId\)/);
  assert.match(body, /membershipState\.hasAnyRecords === true/);
  assert.doesNotMatch(body, /getSheetByName\("MembresiasRolesRBAC"\)/);
  assert.doesNotMatch(body, /membershipSheet\.getDataRange\(\)/);
  assert.match(body, /else if \(hasAnyMembershipRecord\)/);
  assert.match(body, /SIGNATURE_SIGNER_MEMBERSHIP_INSTITUTION_MISMATCH/);
});
