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
  const state = { opens: 0, rangeCalls: [], releases: 0, lockAttempts: 0 };
  const totalRows = options.totalRows === undefined ? 1000 : options.totalRows;
  const rows = Array.from({ length: totalRows }, (_, index) => {
    const id = index + 1;
    return ["SEC-" + id, "SESSION_REVOKED", "USER-" + id, "Profesor", "S-" + id,
      "Activa", "details", id % 2 ? "PENDING" : "FAILED", id, "created-" + id, "updated-" + id, ""];
  });
  const sheet = {
    getLastRow: () => totalRows + 1,
    getRange: (firstRow, column, count, width) => {
      state.rangeCalls.push({ firstRow, column, count, width });
      if (options.readThrows) throw new Error("SHEET_READ_FAILED");
      return { getValues: () => rows.slice(firstRow - 2, firstRow - 2 + count).map(row => row.slice()) };
    }
  };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    SpreadsheetApp: { openById: id => { state.opens++; assert.equal(id, "SS-1"); return {}; } },
    ensureSecurityEventQueueSheet_: () => sheet,
    SECURITY_EVENT_QUEUE_HEADERS_: Array(12).fill("header"),
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return options.lockAvailable !== false; },
      releaseLock: () => { state.releases++; }
    }) },
    _getUserContextScope_: () => ({ status: "success", userId: actor.userId,
      institutionId: "INST-1", departmentIds: scope.departmentIds || [],
      institutionWide: scope.institutionWide === true }),
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: allowed && action === "getSecurityEventsQueue", role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getSecurityEventsQueue"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_")].join("\n"),
    context, { timeout: 3000 });
  return { context, state };
}
function invoke(h, limit) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getSecurityEventsQueue",
    payload: { limit, _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}

test("la cola devuelve solo las últimas N filas y conserva el total institucional", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, 3);
  assert.equal(result.status, "success");
  assert.equal(result.total, 1000);
  assert.equal(result.events.length, 3);
  assert.equal(JSON.stringify(result.events.map(row => row.eventId)), JSON.stringify(["SEC-1000", "SEC-999", "SEC-998"]));
  assert.deepEqual(h.state.rangeCalls, [{ firstRow: 999, column: 1, count: 3, width: 12 }]);
  assert.equal(h.state.releases, 1);
});

test("el límite solicitado se restringe a 200 registros", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true);
  const result = invoke(h, 900);
  assert.equal(result.events.length, 200);
  assert.equal(h.state.rangeCalls[0].count, 200);
  assert.equal(h.state.rangeCalls[0].firstRow, 802);
});

test("sin permiso explícito no se abre la hoja ni se adquiere lock", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, false);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
  assert.equal(h.state.lockAttempts, 0);
  assert.equal(h.state.rangeCalls.length, 0);
});

test("rol no administrativo es denegado antes de abrir la hoja", () => {
  const h = harness({ userId: "USER-1", role: "Profesor" }, { institutionWide: true }, true);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "SECURITY_ADMIN_ROLE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("scope departamental insuficiente deniega antes de abrir la hoja", () => {
  const h = harness({ userId: "DIRECTOR-1", role: "Director" }, { departmentIds: ["DEP-A"] }, true);
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.opens, 0);
});

test("el lock se libera si falla la lectura del rango", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, true,
    { readThrows: true });
  const result = invoke(h, 10);
  assert.equal(result.status, "error");
  assert.equal(h.state.releases, 1);
});
