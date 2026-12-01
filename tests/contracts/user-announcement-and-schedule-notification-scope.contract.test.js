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

function makeHarness(settings = {}) {
  const announcements = settings.announcements || [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado"],
    ["COM-1","Aviso","Contenido","General","DIR-1","TodaLaComunidad",false,new Date(),"Publicado"]
  ];
  const confirmations = settings.confirmations || [
    ["confirmacionId","comunicadoId","userId","fechaApertura","fechaConfirmacion","estado"],
    ["CONF-1","COM-1","USR-1",new Date(),new Date(),"Confirmado"]
  ];
  const makeSheet = rows => ({ getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) });
  const ss = {
    getSheetByName: name => name === "ComunicadosInstitucionales"
      ? makeSheet(announcements)
      : name === "ConfirmacionesLecturaComunicados" && !settings.confirmationsMissing
        ? makeSheet(confirmations) : null
  };
  const notifications = [];
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: () => settings.role || "Director",
    getInstitutionalDepartmentScope_: () => settings.scope || {
      status: "success", institutionWide: true, departmentIds: []
    },
    getInstitutionalUserRecord_: (spreadsheet, userId) => {
      if (settings.teacherMissing) throw new Error("USER_NOT_FOUND");
      return { row: [userId,"Docente", "7","A","","","Profesor","", "", "PERSON-1","Activa"] };
    },
    sendMultiChannelNotification: payload => {
      notifications.push(payload);
      return settings.notificationResult || { status: "success" };
    },
    logStructuredEvent: () => {},
    SpreadsheetApp: { openById: id => { assert.equal(id, "INST-DB"); return ss; } }
  };
  vm.runInNewContext(extractFunction(source, "getAnnouncementReadReport"), context);
  vm.runInNewContext(extractFunction(source, "dispatchScheduleChangeNotifications"), context);
  return { context, notifications };
}

test("el reporte de lectura exige ámbito institucional completo", () => {
  const h = makeHarness({ role: "Secretaría", scope: { status: "success", institutionWide: false, departmentIds: ["DEP-1"] } });
  const result = h.context.getAnnouncementReadReport({ _verifiedUserId: "SEC-1", comunicadoId: "COM-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
});

test("el reporte institucional solo consulta un comunicado existente y devuelve sus confirmaciones", () => {
  const h = makeHarness({ role: "Director" });
  const result = h.context.getAnnouncementReadReport({ _verifiedUserId: "DIR-1", comunicadoId: "COM-1" });
  assert.equal(result.status, "success");
  assert.equal(result.totalConfirmaciones, 1);
  assert.equal(result.confirmaciones[0].userId, "USR-1");
});

test("el reporte no revela confirmaciones cuando el comunicado no existe", () => {
  const h = makeHarness({ role: "Director" });
  const result = h.context.getAnnouncementReadReport({ _verifiedUserId: "DIR-1", comunicadoId: "COM-OTHER" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
});

test("el despacho de cambio de horario exige identidad y ámbito institucional", () => {
  const h = makeHarness({ role: "Director", scope: { status: "success", institutionWide: false, departmentIds: ["DEP-1"] } });
  const result = h.context.dispatchScheduleChangeNotifications({
    _verifiedUserId: "DIR-1", horarioId: "HOR-1", diaSemana: "Lunes", docenteUserId: "TEACH-1"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.notifications.length, 0);
});

test("el despacho no notifica a usuarios inexistentes o que no son docentes", () => {
  const missing = makeHarness({ teacherMissing: true });
  const notTeacher = makeHarness({
    getInstitutionalUserRecord_: undefined
  });
  const result = missing.context.dispatchScheduleChangeNotifications({
    _verifiedUserId: "DIR-1", horarioId: "HOR-1", diaSemana: "Lunes", docenteUserId: "UNKNOWN"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "SCHEDULE_TEACHER_NOT_FOUND");
  assert.equal(missing.notifications.length, 0);
  assert.equal(notTeacher.notifications.length, 0);
});

test("el despacho usa el rol verificado y no authRole enviado por el cliente", () => {
  const h = makeHarness({ role: "Director" });
  const result = h.context.dispatchScheduleChangeNotifications({
    _verifiedUserId: "DIR-1", authRole: "Administrador", horarioId: "HOR-1",
    ofertaId: "OFR-1", diaSemana: "Lunes", docenteUserId: "TEACH-1"
  });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.length, 1);
  assert.equal(h.notifications[0].authRole, "Director");
  assert.equal(h.notifications[0].userId, "TEACH-1");
});
