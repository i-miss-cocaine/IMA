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

test("getUserRoleMembershipState_ indexa el catálogo dinámico de roles una sola vez por consulta", () => {
  const body = extractFunction("getUserRoleMembershipState_");
  assert.match(body, /permissionMatrixRoleSet = null/);
  assert.match(body, /if \(permissionMatrixRoleSet === null\)/);
  assert.match(body, /roleMatrixSheet\.getDataRange\(\)\.getValues\(\)/);
  assert.match(body, /permissionMatrixRoleSet\["\$" \+ configuredRoleId\] = true/);
  assert.match(body, /configuredRoleCache\[roleCacheKey\] !== true/);
  assert.equal((body.match(/roleMatrixSheet\.getDataRange\(\)/g) || []).length, 1);
  assert.doesNotMatch(body, /isConfiguredRbacRole_\(ss, roleId\)/);
});

test("la matriz de roles conserva prioridad de ROLE_PERMISSIONS y evita colisiones de claves", () => {
  const body = extractFunction("getUserRoleMembershipState_");
  assert.match(body, /Object\.prototype\.hasOwnProperty\.call\(ROLE_PERMISSIONS, roleId\)/);
  assert.match(body, /var roleCacheKey = "\$" \+ roleId/);
  assert.match(body, /Object\.create\(null\)/);
});
