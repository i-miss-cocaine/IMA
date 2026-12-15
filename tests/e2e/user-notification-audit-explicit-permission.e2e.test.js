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
function sheet(rows, onRead) {
  const data = rows.map(row => row.slice());
  return { getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => { onRead && onRead(); return data.map(row => row.slice()); } }) };
}
function harness(actor, scope, permissions, notifications) {
  const state = { notificationReads: 0, matrixReads: 0 };
  const sheets = {
    MatrizPermisosRoles: sheet([["Rol", "Modulo", "Accion", "Permitido", "Ambito"], ...permissions],
      () => { state.matrixReads++; }),
    BandejaNotificaciones: sheet(notifications, () => { state.notificationReads++; })
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const cache = { get: () => null, put: () => {} };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    PERMISSION_MATRIX_MODULES_: ["USER", "ACADEMIC", "ACCOUNTING", "TASK", "EXAM"],
    getSecurityVersion_: () => 7, getIdentityInstitutionId_: () => "INST-1",
    CacheService: { getScriptCache: () => cache },
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); return ss; } },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    _getUserContextScope_: () => ({ status: "success", authorized: true, userId: actor.userId,
      institutionId: "INST-1", departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true }),
    getUserVerifiedRole: payload => payload && payload._verifiedRole || actor.role,
    getSignedUserRequestContext_: payload => ({ authorized: true,
      request: Object.assign({}, payload || {}, { _verifiedUserId: actor.userId, _verifiedRole: actor.role,
        _verifiedInstitutionId: "INST-1" }), userId: actor.userId, role: actor.role }),
    validateRolePermission: action => ({ authorized: permissions.some(row =>
      row[0] === actor.role && row[1] === "USER" && row[2] === action && row[3] === true && row[4] === "INST-1"),
      role: actor.role }),
    textResponse: value => value, logStructuredEvent: () => {}, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("getNotificationAuditLogs"),
    extract("getVerifiedUserActionContext_"), extract("getInstitutionalDepartmentScope_"),
    extract("getDynamicPermissionsForRole")].join("\n"), context, { timeout: 3000 });
  return { context, state };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getNotificationAuditLogs", payload: { _verifiedUserId: "FORGED", _verifiedRole: "Desarrollador" }
  }) } });
}
const notifications = [
  ["NotifID", "DestinatarioUserID", "Titulo", "Mensaje", "Canal", "Metadata", "Leido", "LeidoAt", "FechaRegistro"],
  ["N-1", "USER-1", "Aviso 1", "Mensaje institucional 1", "Portal", "", false, "", "2026-12-14"],
  ["N-2", "USER-2", "Aviso 2", "Mensaje institucional 2", "Email", "", true, "2026-12-14", "2026-12-14"]
];

test("Administrador con permiso explícito y scope institucional consulta la auditoría de notificaciones", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true },
    [["Administrador", "USER", "getNotificationAuditLogs", true, "INST-1"]], notifications);
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.logs.length, 2);
  assert.equal(result.logs[0].notifId, "N-2");
  assert.equal(h.state.notificationReads, 1);
});

test("permiso explícito sin scope institucional no permite leer la auditoría completa", () => {
  const h = harness({ userId: "TEACH-1", role: "Profesor" }, { departmentIds: ["DEP-A"] },
    [["Profesor", "USER", "getNotificationAuditLogs", true, "INST-1"]], notifications);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.state.notificationReads, 0);
});

test("ausencia de permiso explícito deniega antes de abrir la hoja de notificaciones", () => {
  const h = harness({ userId: "ADMIN-1", role: "Administrador" }, { institutionWide: true }, [], notifications);
  const result = invoke(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.notificationReads, 0);
});
