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
function harness(actor, scope, allowed, options = {}) {
  const state = { opens: 0, reads: 0 };
  const rows = options.rows || [
    ["CambioID", "EntityType", "EntityID", "Accion", "ValoresAnteriores", "ValoresNuevos", "EjecutadoPor", "FechaCambio", "CorrelationID"],
    ["CHG-1", "Usuario", "USER-1", "UPDATE", "{}", "{\"x\":1}", "USER-1", "2026-12-14T10:00:00Z", "C-1"],
    ["CHG-2", "Usuario", "USER-2", "UPDATE", "{}", "{\"x\":2}", "ADMIN-1", "2026-12-14T11:00:00Z", "C-2"]
  ];
  const sheet = {
    getLastRow: () => rows.length,
    getDataRange: () => ({ getValues: () => { state.reads++; return rows.map(row => row.slice()); } })
  };
  const ss = { getSheetByName: name => name === "HistorialCambiosEntidad" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "DEPARTMENT_SCOPE_NOT_ASSIGNED" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getEntityAuditHistory", role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getEntityAuditHistory"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, entityId, limit) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getEntityAuditHistory", payload: { entityId, limit }
  }) } });
}

test("Director con scope institucional consulta historial de otra entidad", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { institutionWide: true }, true);
  const result = invoke(h, "USER-2", 10);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].entityId, "USER-2");
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 1);
});

test("Director con scope departamental no consulta historial de otra entidad", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h, "USER-2", 10);
  assert.equal(result.status, "error");
  assert.equal(result.message, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});

test("Secretaría con scope no verificable deniega antes de leer historial ajeno", () => {
  const h = harness({ userId: "SECRETARIA-1", role: "Secretaría" }, { departmentIds: [] }, true,
    { scopeError: true });
  const result = invoke(h, "USER-2", 10);
  assert.equal(result.status, "error");
  assert.equal(result.message, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("cualquier actor autorizado conserva consulta de su propio historial sin scope global", () => {
  const h = harness({ userId: "USER-1", role: "Profesor" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h, "USER-1", 10);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].entityId, "USER-1");
  assert.equal(h.state.opens, 1);
});

test("actor no administrativo no puede consultar historial de otra entidad", () => {
  const h = harness({ userId: "USER-1", role: "Profesor" }, { institutionWide: true }, true);
  const result = invoke(h, "USER-2", 10);
  assert.equal(result.status, "error");
  assert.match(result.message, /Acceso denegado/);
  assert.equal(h.state.opens, 0);
});

test("el límite se acota a 500 registros", () => {
  const rows = [["CambioID", "EntityType", "EntityID", "Accion", "ValoresAnteriores", "ValoresNuevos", "EjecutadoPor", "FechaCambio", "CorrelationID"]];
  for (let i = 1; i <= 600; i++) rows.push(["CHG-" + i, "Usuario", "USER-2", "UPDATE", "{}", "{}", "ADMIN-1", "2026-12-14T10:00:00Z", "C-" + i]);
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, { rows });
  const result = invoke(h, "USER-2", 900);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 500);
  assert.equal(result.data[0].cambioId, "CHG-600");
});
