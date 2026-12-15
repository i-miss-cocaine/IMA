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
test("el modo histórico indexa membresías una sola vez por consulta", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  assert.match(body, /historicalMembershipIndex = null/);
  assert.match(body, /if \(historicalMembershipIndex === null\)/);
  assert.match(body, /historicalMembershipSheet\.getDataRange\(\)\.getValues\(\)/);
  assert.match(body, /JSON\.stringify\(\[\s*String\(historyRow\[0\]/);
  assert.match(body, /historicalMembershipIndex\[historyKey\]\.count\+\+/);
  assert.match(body, /historicalMembership\.count === 1/);
  assert.doesNotMatch(body, /membershipRows\.length === 1/);
});
test("el índice histórico conserva la clave compuesta completa y los duplicados", () => {
  const body = extractFunction("_getInternalRoleAssignmentsData_");
  assert.match(body, /String\(historyRow\[1\] \|\| ""\)\.trim\(\)/);
  assert.match(body, /String\(historyRow\[2\] \|\| ""\)\.trim\(\)/);
  assert.match(body, /String\(historyRow\[3\] \|\| ""\)\.trim\(\)/);
  assert.match(body, /historicalMembership\.count === 1 \? historicalMembership\.status : "AMBIGUOUS"/);
  assert.match(body, /: "MISSING"/);
});
