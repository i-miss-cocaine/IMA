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
function makeSheet(rows, onRead) {
  const data = rows.map(row => row.slice());
  return {
    getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => { onRead && onRead(); return data.map(row => row.slice()); } })
  };
}
function harness(actor, scope, permissionRows, delegations) {
  const state = { delegationReads: 0, matrixReads: 0, authChecks: 0 };
  const sheets = {
    MatrizPermisosRoles: makeSheet([
      ["Rol", "Modulo", "Accion", "Permitido", "Ambito"],
      ...permissionRows
    ], () => { state.matrixReads++; }),
    DelegacionesSeguridad: makeSheet([
      ["delegacionId", "deleganteUserId", "delegadoUserId", "accionesAutorizadas", "ambito",
        "fechaInicio", "fechaFin", "estado", "motivo", "creadoPor", "fechaCreacion"],
      ...delegations
    ], () => { state.delegationReads++; })
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const cache = { get: () => null, put: () => {} };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    ROLE_PERMISSIONS: {},
    PERMISSION_MATRIX_MODULES_: ["USER", "ACADEMIC", "ACCOUNTING", "TASK", "EXAM"],
    getSecurityVersion_: () => 7,
    getIdentityInstitutionId_: () => "INST-1",
    CacheService: { getScriptCache: () => cache },
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); return ss; }, flush: () => {} },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    _getUserContextScope_: () => ({
      status: "success", authorized: true, userId: actor.userId, institutionId: "INST-1",
      departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true
    }),
    getUserVerifiedRole: payload => payload && payload._verifiedRole || actor.role,
    getSignedUserRequestContext_: payload => ({
      authorized: true,
      request: Object.assign({}, payload || {}, {
        _verifiedUserId: actor.userId, _verifiedRole: actor.role, _verifiedInstitutionId: "INST-1"
      }),
      userId: actor.userId, role: actor.role
    }),
    validateRolePermission: (action, payload) => {
      state.authChecks++;
      const allowed = permissionRows.some(row =>
        row[0] === actor.role && row[1] === "USER" && row[2] === action &&
        row[3] === true && row[4] === "INST-1"
      );
      return { authorized: allowed, role: actor.role };
    },
    textResponse: value => value,
    logStructuredEvent: () => {},
    sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([
    extract("doPost"),
    extract("getSecurityDelegations"),
    extract("getVerifiedUserActionContext_"),
    extract("getInstitutionalDepartmentScope_"),
    extract("getDynamicPermissionsForRole")
  ].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, payload = {}) {
  return h.context.doPost({
    postData: { contents: JSON.stringify({
      action: "getSecurityDelegations",
      payload: Object.assign({ _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }, payload)
    }) }
  });
}
const records = [
  ["DEL-A", "ADMIN-1", "USER-A", "getStudents", "General", "2026-01-01", "2099-01-01", "Activa", "", "ADMIN-1", "2026-01-01"],
  ["DEL-B", "ADMIN-2", "USER-B", "getStudents", "General", "2026-01-01", "2099-01-01", "Activa", "", "ADMIN-2", "2026-01-01"]
];

test("Administrador con permiso explícito y scope institucional consulta las delegaciones de la institución", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true },
    [["Administrador", "USER", "getSecurityDelegations", true, "INST-1"]], records);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 2);
  assert.equal(result.data[0].delegacionId, "DEL-A");
  assert.equal(h.state.delegationReads, 1);
});

test("usuario con permiso de acción pero sin scope institucional solo consulta delegaciones propias", () => {
  const h = harness({ userId: "USER-A", role: "Profesor" }, { departmentIds: ["DEP-A"] },
    [["Profesor", "USER", "getSecurityDelegations", true, "INST-1"]], records);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(row => row.delegacionId), ["DEL-A"]);
});

test("ausencia de permiso explícito deniega antes de leer DelegacionesSeguridad", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, [], records);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.delegationReads, 0);
});

test("claims falsificados en payload no sustituyen al actor autenticado", () => {
  const h = harness({ userId: "USER-A", role: "Profesor" }, { departmentIds: ["DEP-A"] },
    [["Profesor", "USER", "getSecurityDelegations", true, "INST-1"]], records);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(row => row.deleganteUserId + ":" + row.delegadoUserId), ["ADMIN-1:USER-A"]);
});
