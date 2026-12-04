"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}

function makeSheet(rows) {
  const values = rows.map(row => row.slice());
  return {
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) }),
    getLastRow: () => values.length,
    appendRow: row => values.push(row.slice()),
    getRange: (row, col) => ({ setValue: value => { values[row - 1][col - 1] = value; } }),
    snapshot: () => values.map(row => row.slice())
  };
}

function makeHarness(settings = {}) {
  const notifications = makeSheet([
    ["NotificacionID","UserId","Titulo","Mensaje","Tipo","Categoria","Leido","EnlaceAccion","FechaRegistro"],
    ["NOTIF-1","USR-1","Aviso propio","Mensaje","Informativa","General",false,"",new Date()],
    ["NOTIF-2","USR-2","Aviso ajeno","Mensaje","Informativa","General",false,"",new Date()]
  ]);
  const ss = { getSheetByName: name => name === "BandejaNotificaciones" ? notifications : null };
  let lockHeld = false, lockReleases = 0, scopeCalls = 0, directoryCalls = 0;
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: () => settings.role || "Profesor",
    getUserContextScope: payload => {
      scopeCalls++;
      return settings.scope || {
        status: "success", authorized: true, userId: payload._verifiedUserId,
        institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false
      };
    },
    getDepartmentScopedUserIds_: () => {
      directoryCalls++;
      return settings.directory || { authorized: true, userIds: { "USR-1": true, "USR-2": true } };
    },
    getOrCreateSheet: () => notifications,
    SpreadsheetApp: { openById: id => { assert.equal(id, "INST-DB"); return ss; } },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (settings.lockAvailable === false || lockHeld) return false;
          lockHeld = true;
          return true;
        },
        releaseLock: () => { lockHeld = false; lockReleases++; }
      })
    }
  };
  for (const name of [
    "getNotificationPreferences", "markNotificationAsRead", "appendUserNotification_",
    "createUserNotificationForTrustedWorkflow_", "createUserNotification", "getUnifiedNotifications"
  ]) vm.runInNewContext(extractFunction(source, name), context);
  return {
    context, notifications,
    get lockReleases() { return lockReleases; },
    get scopeCalls() { return scopeCalls; },
    get directoryCalls() { return directoryCalls; }
  };
}

test("las preferencias se asocian a la identidad verificada, no al userId del cliente", () => {
  const h = makeHarness();
  const result = h.context.getNotificationPreferences({ _verifiedUserId: "USR-1", userId: "USR-2" });
  assert.equal(result.status, "success");
  assert.equal(result.userId, "USR-1");
});

test("markNotificationAsRead solo modifica una notificación del usuario autenticado", () => {
  const h = makeHarness();
  const result = h.context.markNotificationAsRead({ _verifiedUserId: "USR-1", notificacionId: "NOTIF-1" });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.snapshot()[1][6], true);
  assert.equal(h.lockReleases, 1);
});

test("markNotificationAsRead no permite alterar la notificación de otro usuario", () => {
  const h = makeHarness();
  const result = h.context.markNotificationAsRead({ _verifiedUserId: "USR-1", notificacionId: "NOTIF-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_NOT_FOUND");
  assert.equal(h.notifications.snapshot()[2][6], false);
});

test("markNotificationAsRead falla cerrado si el bloqueo está ocupado", () => {
  const h = makeHarness({ lockAvailable: false });
  const result = h.context.markNotificationAsRead({ _verifiedUserId: "USR-1", notificacionId: "NOTIF-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_LOCK_TIMEOUT");
  assert.equal(h.notifications.snapshot()[1][6], false);
  assert.equal(h.lockReleases, 0);
});

test("una notificación con identificador duplicado no puede modificarse", () => {
  const h = makeHarness();
  h.notifications.appendRow(["NOTIF-1","USR-2","Duplicada","Mensaje","Informativa","General",false,"",new Date()]);
  const result = h.context.markNotificationAsRead({ _verifiedUserId: "USR-1", notificacionId: "NOTIF-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOTIFICATION_NOT_FOUND");
});

test("createUserNotification permite una notificación propia sin consultar directorio", () => {
  const h = makeHarness();
  const result = h.context.createUserNotification({
    _verifiedUserId: "USR-1", userId: "USR-1", titulo: "Propia", mensaje: "Mensaje"
  });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.snapshot().at(-1)[1], "USR-1");
  assert.equal(h.scopeCalls, 0);
  assert.equal(h.lockReleases, 1);
});

test("createUserNotification permite destinatarios dentro del ámbito departamental", () => {
  const h = makeHarness({ directory: { authorized: true, userIds: { "USR-2": true } } });
  const result = h.context.createUserNotification({
    _verifiedUserId: "USR-1", userId: "USR-2", titulo: "Permitida", mensaje: "Mensaje"
  });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.snapshot().at(-1)[1], "USR-2");
  assert.equal(h.scopeCalls, 1);
  assert.equal(h.directoryCalls, 1);
});

test("createUserNotification no permite enviar a destinatarios fuera del ámbito", () => {
  const h = makeHarness({ directory: { authorized: true, userIds: { "USR-1": true } } });
  const before = h.notifications.snapshot();
  const result = h.context.createUserNotification({
    _verifiedUserId: "USR-1", userId: "USR-2", titulo: "No permitida", mensaje: "Mensaje"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.notifications.snapshot().length, before.length);
});

test("el helper interno de workflows conserva la creación de notificaciones tras validar el flujo", () => {
  const h = makeHarness();
  const result = h.context.createUserNotificationForTrustedWorkflow_({
    userId: "USR-2", titulo: "Trámite registrado", mensaje: "Recibido"
  });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.snapshot().at(-1)[1], "USR-2");
  assert.equal(h.lockReleases, 1);
});

test("getUnifiedNotifications solo devuelve avisos de la identidad verificada", () => {
  const h = makeHarness();
  const result = h.context.getUnifiedNotifications({ _verifiedUserId:"USR-1", userId:"USR-2" });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.notificacionId), ["NOTIF-1"]);
  assert.equal(result.unreadCount, 1);
});

test("getUnifiedNotifications aplica categoria y leido sin alterar el conteo total propio", () => {
  const h = makeHarness();
  h.notifications.appendRow(["NOTIF-3","USR-1","Leída","Mensaje","Informativa","Academica",true,"",new Date()]);
  const result = h.context.getUnifiedNotifications({ _verifiedUserId:"USR-1", categoria:"Academica", leido:"true" });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.notificacionId), ["NOTIF-3"]);
  assert.equal(result.unreadCount, 1);
});

test("getUnifiedNotifications interpreta filas multicanal sin desplazar campos", () => {
  const h = makeHarness();
  h.notifications.appendRow(["NTF-1","USR-1","NotificacionAdmision","Admisión recibida","Su solicitud fue recibida",new Date("2026-12-04T10:00:00Z"),false,"Admisiones","https://example.org/portal","","Entregado",""]);
  const result = h.context.getUnifiedNotifications({ _verifiedUserId:"USR-1", categoria:"Admisiones" });
  assert.equal(result.status, "success");
  const notification = result.data.find(row => row.notificacionId === "NTF-1");
  assert.equal(notification.titulo, "Admisión recibida");
  assert.equal(notification.mensaje, "Su solicitud fue recibida");
  assert.equal(notification.tipo, "NotificacionAdmision");
  assert.equal(notification.categoria, "Admisiones");
  assert.equal(notification.enlaceAccion, "https://example.org/portal");
  assert.equal(notification.fechaRegistro, "2026-12-04T10:00:00.000Z");
});

test("getUnifiedNotifications falla sin identidad verificada", () => {
  const h = makeHarness();
  const result = h.context.getUnifiedNotifications({ userId:"USR-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "VERIFIED_IDENTITY_REQUIRED");
});

test("getUnifiedNotifications tolera fechas históricas inválidas", () => {
  const h = makeHarness();
  h.notifications.appendRow(["NOTIF-BAD-DATE","USR-1","Aviso","Mensaje","Informativa","General",false,"","fecha-invalida"]);
  const result = h.context.getUnifiedNotifications({ _verifiedUserId:"USR-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.find(row => row.notificacionId === "NOTIF-BAD-DATE").fechaRegistro, null);
});

test("getUnifiedNotifications conserva el esquema legado cuando Sheets rellena columnas adicionales", () => {
  const h = makeHarness();
  h.notifications.appendRow(["NOTIF-PAD","USR-1","Aviso legado","Mensaje legado","Informativa","General",false,"",new Date(),"","",""]);
  const result = h.context.getUnifiedNotifications({ _verifiedUserId:"USR-1", categoria:"General" });
  const notification = result.data.find(row => row.notificacionId === "NOTIF-PAD");
  assert.equal(notification.titulo, "Aviso legado");
  assert.equal(notification.mensaje, "Mensaje legado");
  assert.equal(notification.tipo, "Informativa");
});
