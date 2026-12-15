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
function harness(options = {}) {
  const state = { opens: 0, signed: 0 };
  const rows = [
    ["CambioID", "EntityType", "EntityID", "Accion", "ValoresAnteriores", "ValoresNuevos", "EjecutadoPor", "FechaCambio", "CorrelationID"],
    ["C-1", "USER", "U-1", "UPDATE", "{\"name\":\"old\"}", "{\"name\":\"new\"}", "ADMIN-1", "2026-12-14T10:00:00Z", "COR-1"],
    ["C-2", "USER", "U-1", "UPDATE", "{invalid", "{invalid", "ADMIN-2", "INVALID_DATE", "COR-2"]
  ];
  const sheet = { getLastRow: () => rows.length, getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) };
  const ss = { getSheetByName: name => name === "HistorialCambiosEntidad" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    getSignedUserRequestContext_: () => { state.signed++; throw new Error("No debe revalidar desde doPost"); },
    getInstitutionalDepartmentScope_: () => options.scope === false
      ? { status: "success", institutionWide: false, departmentIds: ["DEP-A"] }
      : { status: "success", institutionWide: true },
    validateRolePermission: (action, payload) => {
      if (action === "getEntityAuditHistory") {
        payload.__identityVerified = true;
        payload._verifiedUserId = options.actorId || "ADMIN-1";
        payload._verifiedRole = options.role || "Administrador";
        payload._verifiedInstitutionId = "INST-1";
      }
      return { authorized: true, role: options.role || "Administrador" };
    },
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getEntityAuditHistory"),
    extract("getVerifiedUserActionContext_")].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getEntityAuditHistory", payload: Object.assign({ entityType: "USER", entityId: "U-1", limit: 100 }, payload)
  }) } });
}

test("historial de entidad devuelve fecha vacía para registros corruptos sin fallar", () => {
  const h = harness();
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 2);
  assert.equal(result.data[0].fechaCambio, "");
  assert.deepEqual(result.data[0].valoresAnteriores, {});
  assert.deepEqual(result.data[0].valoresNuevos, {});
  assert.equal(result.data[1].fechaCambio, "2026-12-14T10:00:00.000Z");
  assert.equal(h.state.signed, 0);
  assert.equal(h.state.opens, 1);
});

test("consulta de otra entidad sin scope institucional deniega antes de abrir Sheets", () => {
  const h = harness({ scope: false });
  const result = invoke(h, { entityId: "U-OTHER" });
  assert.equal(result.status, "error");
  assert.equal(h.state.opens, 0);
});

test("la consulta de entidad propia no exige scope institucional global", () => {
  const h = harness({ scope: false, actorId: "U-1", role: "Profesor" });
  const result = invoke(h, { entityId: "U-1" });
  assert.equal(result.status, "success");
  assert.equal(h.state.opens, 1);
});
