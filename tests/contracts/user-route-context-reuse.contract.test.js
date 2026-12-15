"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function helper(context) {
  vm.runInNewContext(extract("getVerifiedUserActionContext_"), context, { timeout: 3000 });
  return context.getVerifiedUserActionContext_;
}

test("acción de ruta reutiliza identidad y permiso ya verificados sin volver a validar", () => {
  let signedCalls = 0, permissionCalls = 0;
  const request = { __identityVerified: true, __imaRouteAuthorizedAction: "getRetentionPolicies",
    _verifiedUserId: "ADMIN-1", _verifiedRole: "Administrador", _verifiedInstitutionId: "INST-1" };
  const fn = helper({
    getSignedUserRequestContext_: () => { signedCalls++; throw new Error("No debe revalidar sesión"); },
    validateRolePermission: () => { permissionCalls++; throw new Error("No debe repetir permiso"); }
  });
  const first = fn(request, "getRetentionPolicies");
  const second = fn(request, "getRetentionPolicies");
  assert.equal(first.authorized, true);
  assert.equal(second.authorized, true);
  assert.equal(first.request, request);
  assert.equal(first.userId, "ADMIN-1");
  assert.equal(first.role, "Administrador");
  assert.equal(first.permission.authorized, true);
  assert.equal(first.reusedRouteContext, true);
  assert.equal(signedCalls, 0);
  assert.equal(permissionCalls, 0);
});

test("acción interna distinta verifica su permiso con la identidad existente, sin revalidar token", () => {
  let signedCalls = 0, permissionCalls = 0, checkedAction = "";
  const request = { __identityVerified: true, __imaRouteAuthorizedAction: "submitRequestEvidenceCorrection",
    _verifiedUserId: "ADMIN-1", _verifiedRole: "Administrador" };
  const fn = helper({
    getSignedUserRequestContext_: () => { signedCalls++; throw new Error("No debe revalidar sesión"); },
    validateRolePermission: action => { permissionCalls++; checkedAction = action; return { authorized: true, scope: "INST-1" }; }
  });
  const result = fn(request, "submitStudentAbsenceJustification");
  assert.equal(result.authorized, true);
  assert.equal(result.request, request);
  assert.equal(result.permission.scope, "INST-1");
  assert.equal(checkedAction, "submitStudentAbsenceJustification");
  assert.equal(permissionCalls, 1);
  assert.equal(signedCalls, 0);
});

test("permiso de una acción interna distinta puede denegarse sin revalidar identidad", () => {
  let signedCalls = 0;
  const request = { __identityVerified: true, __imaRouteAuthorizedAction: "routeAction",
    _verifiedUserId: "U-1", _verifiedRole: "Profesor" };
  const fn = helper({
    getSignedUserRequestContext_: () => { signedCalls++; throw new Error("No debe revalidar"); },
    validateRolePermission: () => ({ authorized: false })
  });
  const result = fn(request, "differentAction");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(signedCalls, 0);
});

test("invocación directa heredada sin contexto de doPost conserva validación firmada", () => {
  let signedCalls = 0, permissionCalls = 0;
  const signedRequest = { __identityVerified: true, _verifiedUserId: "U-2", _verifiedRole: "Director" };
  const fn = helper({
    getSignedUserRequestContext_: () => {
      signedCalls++;
      return { authorized: true, request: signedRequest, userId: "U-2", role: "Director" };
    },
    validateRolePermission: action => { permissionCalls++; return { authorized: action === "legacyAction" }; }
  });
  const result = fn({ sessionToken: "signed" }, "legacyAction");
  assert.equal(result.authorized, true);
  assert.equal(result.request, signedRequest);
  assert.equal(signedCalls, 1);
  assert.equal(permissionCalls, 1);
});
