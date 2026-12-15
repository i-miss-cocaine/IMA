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
  const state = { opens: 0, reads: 0, creates: 0, appends: 0 };
  const rows = options.rows || [
    ["categoria", "diasRetencion", "accion", "preservacionLegal", "descripcion", "ultimaActualizacion"],
    ["AUDIT_LOGS", 180, "PURGE", false, "Política ajustada", "2026-12-14T10:00:00Z"]
  ];
  const sheet = {
    getLastRow: () => options.empty ? 0 : rows.length,
    getDataRange: () => ({ getValues: () => { state.reads++; return rows.map(row => row.slice()); } }),
    appendRow: () => { state.appends++; }
  };
  const ss = {
    getSheetByName: name => options.missing ? null : (name === "PoliticasRetencionDatos" ? sheet : null),
    insertSheet: () => { state.creates++; return sheet; }
  };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    getOrCreateSheet: () => { state.creates++; return sheet; },
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "SCOPE_UNAVAILABLE" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getRetentionPolicies", role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getRetentionPolicies"),
    extract("getRetentionPoliciesData_"), extract("getVerifiedUserActionContext_"),
    extract("getInstitutionalDepartmentScope_")].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getRetentionPolicies", payload: { _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}

test("Administrador institucional consulta políticas existentes sin mutación", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].diasRetencion, 180);
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 1);
  assert.equal(h.state.creates, 0);
  assert.equal(h.state.appends, 0);
});

test("sin permiso explícito no abre la hoja", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
});

test("scope departamental no puede consultar políticas institucionales", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("hoja ausente devuelve políticas predeterminadas sin crearla", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { missing: true });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 5);
  assert.equal(result.data[0].categoria, "AUDIT_LOGS");
  assert.equal(h.state.creates, 0);
  assert.equal(h.state.appends, 0);
});

test("hoja vacía devuelve políticas predeterminadas sin insertar encabezados", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { empty: true, rows: [] });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 5);
  assert.equal(h.state.appends, 0);
});
