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
  const state = { opens: 0, locks: 0, releases: 0, writes: 0, appends: 0, flushes: 0, audits: 0 };
  const rows = options.rows || [
    ["CanalID", "NombreCanal", "Proveedor", "EstadoHabilitado", "ConfiguracionJSON", "CredencialesEncriptadasHash", "UltimaPrueba", "ActualizadoPor"],
    ["EMAIL", "Correo", "SMTP", true, "{}", "HASH_CONFIG_PROTECTED", "2026-12-14T10:00:00Z", "ADMIN-OLD"]
  ];
  const sheet = {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getRange: (row, col, count, width) => ({ setValues: values => {
      state.writes++;
      for (let r = 0; r < count; r++) rows[row - 1 + r] = values[r].slice();
    } }),
    appendRow: row => { state.appends++; rows.push(row.slice()); }
  };
  const ss = { getSheetByName: name => name === "CanalesProveedoresConfig" ? sheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return ss; }, flush: () => { state.flushes++; } },
    getOrCreateSheet: () => sheet,
    _getUserContextScope_: () => options.scopeError
      ? { status: "error", code: "SCOPE_UNAVAILABLE" }
      : { status: "success", userId: actor.userId, institutionId: "INST-1",
          departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true },
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "configureNotificationChannel", role: actor.role }),
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.locks++; return true; },
      releaseLock: () => { state.releases++; }
    }) },
    checkAndRegisterIdempotencyKey: () => null,
    logStructuredEvent: () => { state.audits++; },
    textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("configureNotificationChannel"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state, rows };
}
function invoke(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "configureNotificationChannel",
    payload: Object.assign({ canalId: "SMS", nombreCanal: "SMS Gateway", proveedor: "Gateway",
      estadoHabilitado: true, configuracionJSON: { apiKey: "secret" }, actualizadoPor: "FORGED" }, payload)
  }) } });
}

test("Administrador institucional configura canal y registra el actor autenticado, no el enviado", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.canalId, "SMS");
  assert.equal(h.state.opens, 1);
  assert.equal(h.state.locks, 1);
  assert.equal(h.state.releases, 1);
  assert.equal(h.state.appends, 1);
  assert.equal(h.state.audits, 1);
  assert.equal(h.rows[2][7], "ADMIN-1");
  assert.equal(h.rows[2][0], "SMS");
});

test("permiso ausente deniega antes de abrir Sheets o adquirir lock", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.locks, 0);
});

test("scope departamental no puede modificar configuración institucional", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.writes + h.state.appends, 0);
});

test("configuración JSON inválida se rechaza antes de abrir Sheets", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, { configuracionJSON: "{invalid" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_CHANNEL_CONFIG_INVALID");
  assert.equal(h.state.opens, 0);
});

test("IDs duplicados se rechazan sin sobrescribir una fila arbitraria", () => {
  const rows = [
    ["CanalID", "NombreCanal", "Proveedor", "EstadoHabilitado", "ConfiguracionJSON", "Hash", "Prueba", "Actor"],
    ["SMS", "SMS A", "A", true, "{}", "", "", "ADMIN-1"],
    ["SMS", "SMS B", "B", true, "{}", "", "", "ADMIN-1"]
  ];
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true, { rows });
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_CHANNEL_ID_AMBIGUOUS");
  assert.equal(h.state.writes, 0);
  assert.equal(h.state.appends, 0);
  assert.equal(h.state.releases, 1);
});

test("timeout de lock es retryable y no abre Sheets", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  h.context.LockService = { getScriptLock: () => ({ tryLock: () => false, releaseLock: () => { h.state.releases++; } }) };
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_CHANNEL_CONFIG_LOCK_TIMEOUT");
  assert.equal(result.retryable, true);
  assert.equal(h.state.opens, 0);
});
