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
  const state = { opens: 0, appends: 0, audits: 0, uuidCalls: 0 };
  const rows = [["EnvioID", "NotificacionID", "CanalID", "DestinatarioContacto", "EstadoEnvio",
    "RespuestaProveedorJSON", "Intentos", "FechaEnvio"]];
  const sheet = { appendRow: row => { state.appends++; rows.push(row.slice()); } };
  const ss = { getSheetByName: () => null, insertSheet: () => sheet };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; } },
    getOrCreateSheet: () => sheet,
    Utilities: { getUuid: () => { state.uuidCalls++; return "UUID-TEST-1"; } },
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "SCOPE_UNAVAILABLE" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "sendChannelNotificationTest", role: actor.role }),
    checkAndRegisterIdempotencyKey: () => null,
    logStructuredEvent: (service, action, severity, code, message, details, role) => {
      state.audits++; assert.equal(details.actorUserId, actor.userId); assert.equal(role, actor.role);
    },
    textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("sendChannelNotificationTest"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state, rows };
}
function invoke(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "sendChannelNotificationTest",
    payload: Object.assign({ canalId: "EMAIL", destinatarioPrueba: "qa@example.test", mensajePrueba: "test",
      _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }, payload)
  }) } });
}

test("prueba simulada requiere permiso/scope y registra ID único con actor autenticado", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.simulated, true);
  assert.equal(result.envioId, "ENV-TEST-UUID-TEST-1");
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.appends, 1);
  assert.equal(h.state.uuidCalls, 1);
  assert.equal(h.state.audits, 1);
  assert.equal(h.rows[1][3], "qa@example.test");
});

test("sin permiso no abre Sheets ni registra una prueba", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.appends, 0);
});

test("scope departamental no permite pruebas de canales institucionales", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("scope no verificable deniega de forma cerrada", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: [] }, true, { scopeError: true });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("destinatario con saltos de línea o exceso de longitud se rechaza antes de escribir", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, { destinatarioPrueba: "qa@example.test\r\nBcc:evil@example.test" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_TEST_RECIPIENT_INVALID");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.appends, 0);
});
