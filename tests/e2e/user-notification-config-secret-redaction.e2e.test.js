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
  const state = { opens: 0, reads: 0, creates: 0 };
  const config = {
    apiKey: "SECRET_API_KEY", accessToken: "SECRET_ACCESS_TOKEN",
    clientSecret: "SECRET_CLIENT", smtpPassword: "SECRET_SMTP",
    endpoint: "https://provider.example.test", clientId: "public-client",
    nested: { refresh_token: "SECRET_REFRESH", secretRotationEnabled: true },
    channels: [{ bearerToken: "SECRET_BEARER", label: "primary" }]
  };
  const rows = [
    ["CanalID", "Nombre", "Proveedor", "Habilitado", "ConfiguracionJSON", "HashConfig", "UltimaPrueba", "ActualizadoPor"],
    ["EMAIL", "Correo", "SMTP", true, JSON.stringify(config), "HASH_CONFIG_PROTECTED", "2026-12-14T10:00:00Z", "ADMIN-1"]
  ];
  const sheet = { getDataRange: () => ({ getValues: () => { state.reads++; return rows.map(row => row.slice()); } }) };
  const ss = { getSheetByName: name => options.missingSheet ? null : (name === "CanalesProveedoresConfig" ? sheet : null) };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    getOrCreateSheet: () => { state.creates++; throw new Error("READ_MUST_NOT_CREATE"); },
    _getUserContextScope_: () => ({ status: "success", userId: actor.userId, institutionId: "INST-1",
      departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true }),
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getNotificationChannelConfigs", role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getNotificationChannelConfigs"),
    extract("sanitizeNotificationProviderConfig_"), extract("getVerifiedUserActionContext_"),
    extract("getInstitutionalDepartmentScope_")].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getNotificationChannelConfigs", payload: { _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}

test("Administrador institucional consulta canales sin recibir secretos de proveedor", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  const cfg = result.data[0].configuracion;
  assert.equal(cfg.apiKey, "[REDACTED]");
  assert.equal(cfg.accessToken, "[REDACTED]");
  assert.equal(cfg.clientSecret, "[REDACTED]");
  assert.equal(cfg.smtpPassword, "[REDACTED]");
  assert.equal(cfg.nested.refresh_token, "[REDACTED]");
  assert.equal(cfg.channels[0].bearerToken, "[REDACTED]");
  assert.equal(cfg.endpoint, "https://provider.example.test");
  assert.equal(cfg.clientId, "public-client");
  assert.equal(cfg.nested.secretRotationEnabled, "[REDACTED]");
  assert.equal(JSON.stringify(result).includes("SECRET_"), false);
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 1);
  assert.equal(h.state.creates, 0);
});

test("permiso explícito sin scope institucional no abre configuración", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.reads, 0);
});

test("ausencia de permiso explícito deniega antes de abrir Sheets", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
});

test("scope no verificable deniega de forma cerrada", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: [] }, true);
  h.context._getUserContextScope_ = () => ({ status: "error", code: "SCOPE_UNAVAILABLE" });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("hoja ausente devuelve defaults sin crear configuración", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { missingSheet: true });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 4);
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.reads, 0);
  assert.equal(h.state.creates, 0);
});
