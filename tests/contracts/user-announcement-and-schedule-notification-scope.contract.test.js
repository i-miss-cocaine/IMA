"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(code, name) {
  const matches = [...code.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))];
  assert.ok(matches.length > 0, "Falta " + name);
  const start = matches[matches.length - 1].index;
  const next = /^function [A-Za-z0-9_$]+\s*\(/gm;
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
  const makeSheet = rows => ({
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    appendRow: row => rows.push(row.slice()),
    getLastRow: () => rows.length,
    getRange: (row, col, numRows, numCols) => ({
      setValues: values => values.forEach((valueRow, rowOffset) => {
        const target = rows[row - 1 + rowOffset] || [];
        for (let colOffset = 0; colOffset < numCols; colOffset++) {
          target[col - 1 + colOffset] = valueRow[colOffset];
        }
        rows[row - 1 + rowOffset] = target;
      })
    })
  });
  const announcementsSheet = makeSheet(announcements);
  const confirmationsSheet = makeSheet(confirmations);
  const ss = {
    getSheetByName: name => name === "ComunicadosInstitucionales"
      ? announcementsSheet
      : name === "ConfirmacionesLecturaComunicados" && !settings.confirmationsMissing
        ? confirmationsSheet : null
  };
  const notifications = [];
  const events = [];
  let lockReleases = 0;
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: () => settings.role || "Director",
    normalizeString: value => String(value || "").toLowerCase(),
    getInstitutionalDepartmentScope_: () => settings.scope || {
      status: "success", institutionWide: true, departmentIds: []
    },
    getVerifiedAudienceContexts: () => settings.contexts || [],
    validateRolePermission: () => ({ authorized: Array.isArray(settings.permissionSequence) ? settings.permissionSequence.length > 0 && settings.permissionSequence.shift() === true : settings.permissionDenied !== true }),
    getOrCreateSheet: (spreadsheet, name) => name === "ConfirmacionesLecturaComunicados"
      ? confirmationsSheet : announcementsSheet,
    LockService: {
      getScriptLock: () => ({
        tryLock: () => settings.lockAvailable !== false,
        releaseLock: () => { lockReleases++; }
      })
    },
    getInstitutionalUserRecord_: (spreadsheet, userId) => {
      if (settings.teacherMissing || settings.userMissing) throw new Error("USER_NOT_FOUND");
      return {
        row: [userId,"Docente","7","A","","",settings.teacherRole || "Profesor","","","PERSON-1","Activa"],
        state: settings.userState || "Activa",
        departmentId: settings.targetDepartmentId || "DEP-1"
      };
    },
    sendMultiChannelNotification: payload => {
      notifications.push(payload);
      return settings.notificationResult || { status: "success" };
    },
    logStructuredEvent: (...args) => events.push(args),
    SpreadsheetApp: { openById: id => { assert.equal(id, "INST-DB"); return ss; } }
  };
  for (const name of [
    "normalizeAnnouncementToken_", "parseInstitutionalAnnouncementAudience_",
    "isInstitutionalAnnouncementAudienceAllowed_", "getAnnouncementAudienceContextForUser_",
    "createInstitutionalAnnouncement", "getInstitutionalAnnouncements",
    "submitAnnouncementReceiptConfirmation", "getAnnouncementReadReport",
    "dispatchScheduleChangeNotifications"
  ]) vm.runInNewContext(extractFunction(source, name), context);
  return { context, notifications, events, confirmations, lockReleases: () => lockReleases };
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
  const notTeacher = makeHarness({ teacherRole: "Estudiante" });
  const result = missing.context.dispatchScheduleChangeNotifications({
    _verifiedUserId: "DIR-1", horarioId: "HOR-1", diaSemana: "Lunes", docenteUserId: "UNKNOWN"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "SCHEDULE_TEACHER_NOT_FOUND");
  assert.equal(missing.notifications.length, 0);
  const wrongRole = notTeacher.context.dispatchScheduleChangeNotifications({
    _verifiedUserId: "DIR-1", horarioId: "HOR-1", diaSemana: "Lunes", docenteUserId: "STU-1"
  });
  assert.equal(wrongRole.status, "error");
  assert.equal(wrongRole.code, "SCHEDULE_RECIPIENT_NOT_TEACHER");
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


test("un director con alcance departamental no publica comunicados institucionales", () => {
  const h = makeHarness({ role: "Director", scope: { status: "success", institutionWide: false, departmentIds: ["DEP-1"] } });
  const result = h.context.createInstitutionalAnnouncement({
    _verifiedUserId: "DIR-1", autorId: "FORGED", titulo: "Aviso", contenido: "Contenido"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
});

test("el autor de un comunicado se deriva de la identidad verificada", () => {
  const h = makeHarness({ role: "Director" });
  const result = h.context.createInstitutionalAnnouncement({
    _verifiedUserId: "DIR-1", autorId: "FORGED", titulo: "Aviso", contenido: "Contenido"
  });
  assert.equal(result.status, "success");
  const row = h.context.SpreadsheetApp.openById("INST-DB").getSheetByName("ComunicadosInstitucionales").getDataRange().getValues().at(-1);
  assert.equal(row[4], "DIR-1");
});

test("los anuncios para departamentos se limitan al ámbito del usuario", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado"],
    ["COM-G","General","G","General","DIR","TodaLaComunidad",false,new Date(),"Publicado"],
    ["COM-D1","D1","D1","General","DIR",JSON.stringify(["DEP-1"]),false,new Date(),"Publicado"],
    ["COM-D2","D2","D2","General","DIR",JSON.stringify(["DEP-2"]),false,new Date(),"Publicado"],
    ["COM-FUT","Futuro","F","General","DIR","TodaLaComunidad",false,new Date(Date.now()+86400000),"Publicado"]
  ];
  const h = makeHarness({ role: "Profesor", announcements: rows, scope: { status: "success", institutionWide: false, departmentIds: ["DEP-1"] } });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId: "TEACH-1" });
  const ids = result.data.map(item => item.comunicadoId);
  assert.equal(ids.includes("COM-G"), true);
  assert.equal(ids.includes("COM-D1"), true);
  assert.equal(ids.includes("COM-D2"), false);
  assert.equal(ids.includes("COM-FUT"), false);
});

test("los handlers de comunicados tienen una sola declaración canónica", () => {
  for (const name of ["getInstitutionalAnnouncements", "createInstitutionalAnnouncement", "submitAnnouncementReceiptConfirmation", "getAnnouncementReadReport"]) {
    const count = [...source.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))].length;
    assert.equal(count, 1, name + " no debe estar duplicada");
  }
});

test("el parser identifica la audiencia general sin confundirla con una lista departamental", () => {
  const h = makeHarness();
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_("TodaLaComunidad").isGeneral, true);
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_(JSON.stringify(["DEP-1"])).isGeneral, false);
});

test("Desarrollador solo consulta comunicados generales, no audiencias institucionales", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado"],
    ["COM-G","General","G","General","DIR","TodaLaComunidad",false,new Date(),"Publicado"],
    ["COM-D1","Departamento","D1","General","DIR",JSON.stringify(["DEP-1"]),false,new Date(),"Publicado"]
  ];
  const h = makeHarness({ role:"Desarrollador", announcements:rows, scope:{status:"success",institutionWide:true,departmentIds:[]} });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId:"DEV-1" });
  assert.deepEqual(Array.from(result.data, item => item.comunicadoId), ["COM-G"], JSON.stringify(result));
});

test("la confirmación exige identidad verificada y no acepta userId sin actor", () => {
  const h = makeHarness();
  const result = h.context.submitAnnouncementReceiptConfirmation({ userId:"USR-2", comunicadoId:"COM-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "VERIFIED_IDENTITY_REQUIRED");
  assert.equal(h.confirmations.length, 2);
});

test("la confirmación institucional valida ámbito, usuario destinatario y es idempotente", () => {
  const h = makeHarness();
  const payload = {
    _verifiedUserId:"DIR-1", comunicadoId:"COM-1", userId:"USR-2",
    observacion:"Registro administrativo respaldado por constancia"
  };
  const first = h.context.submitAnnouncementReceiptConfirmation(payload);
  assert.equal(first.status, "success", JSON.stringify(first));
  assert.equal(h.confirmations.length, 3);
  assert.equal(h.confirmations[2][2], "USR-2");
  assert.equal(h.events.some(event => event[3] === "ANNOUNCEMENT_RECEIPT_CONFIRMED" && event[5].actorId === "DIR-1"), true);
  const second = h.context.submitAnnouncementReceiptConfirmation(payload);
  assert.equal(second.status, "success");
  assert.equal(second.confirmacionId, first.confirmacionId);
  assert.equal(h.confirmations.length, 3);
});

test("la confirmación no registra usuarios fuera de la audiencia", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado"],
    ["COM-2","Departamento","D2","General","DIR",JSON.stringify(["DEP-2"]),false,new Date(),"Publicado"]
  ];
  const h = makeHarness({ announcements:rows, targetDepartmentId:"DEP-1" });
  const result = h.context.submitAnnouncementReceiptConfirmation({
    _verifiedUserId:"DIR-1", comunicadoId:"COM-2", userId:"USR-2",
    observacion:"Constancia revisada"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.confirmations.length, 2);
});

test("la confirmación exige motivo cuando se registra en nombre de otra persona", () => {
  const h = makeHarness();
  const result = h.context.submitAnnouncementReceiptConfirmation({
    _verifiedUserId:"DIR-1", comunicadoId:"COM-1", userId:"USR-2"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "CONFIRMATION_REASON_REQUIRED");
  assert.equal(h.confirmations.length, 2);
});

test("editar un comunicado conserva el autor y la fecha original de creación", () => {
  const createdAt = "2026-11-30T12:00:00.000Z";
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado","fechaInicioVigencia","fechaFinVigencia","nivelUrgencia","fechaCreacion"],
    ["COM-EDIT","Original","Contenido original","General","AUTOR-ORIGINAL","TodaLaComunidad",false,createdAt,"Publicado",createdAt,"","Normal",createdAt]
  ];
  const h = makeHarness({ announcements:rows });
  const result = h.context.createInstitutionalAnnouncement({
    _verifiedUserId:"DIR-EDITOR", comunicadoId:"COM-EDIT",
    titulo:"Actualizado", contenido:"Contenido actualizado"
  });
  assert.equal(result.status, "success", JSON.stringify(result));
  assert.equal(rows[1][4], "AUTOR-ORIGINAL");
  assert.equal(rows[1][12], createdAt);
});

test("una audiencia ausente o vacía no se interpreta como comunicado general", () => {
  const h = makeHarness();
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_("").valid, false);
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_([]).valid, false);
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_({}).valid, false);
  assert.equal(h.context.parseInstitutionalAnnouncementAudience_("TodaLaComunidad").isGeneral, true);
});

test("los comunicados con audiencia ausente no se muestran a usuarios públicos ni de control", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado"],
    ["COM-MISSING","Sin audiencia","Contenido","General","DIR","",false,new Date(),"Publicado"]
  ];
  const h = makeHarness({ role:"Desarrollador", announcements:rows });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId:"DEV-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 0);
});

test("un comunicado con fecha de creación dañada no rompe el listado", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado","inicio","fin","urgencia","creado"],
    ["COM-BAD-DATE","Aviso","Contenido","General","DIR","TodaLaComunidad",false,new Date(),"Publicado","","","Normal","fecha-invalida"]
  ];
  const h = makeHarness({ announcements:rows });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId:"DIR-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].fechaCreacion, result.data[0].fechaPublicacion);
});


test("el destinatario puede confirmar su propia lectura sin ámbito institucional global", () => {
  const h = makeHarness({ role:"Estudiante", teacherRole:"Estudiante", scope:{ status:"success", institutionWide:false, departmentIds:[] } });
  const result = h.context.submitAnnouncementReceiptConfirmation({ _verifiedUserId:"STU-1", userId:"STU-1", comunicadoId:"COM-1" });
  assert.equal(result.status, "success", JSON.stringify(result));
  assert.equal(h.confirmations.length, 3);
  assert.equal(h.confirmations[2][2], "STU-1");
});

test("el acuse en nombre de otra persona sigue exigiendo ámbito global y motivo", () => {
  const h = makeHarness({ role:"Director", scope:{ status:"success", institutionWide:false, departmentIds:["DEP-1"] } });
  const result = h.context.submitAnnouncementReceiptConfirmation({ _verifiedUserId:"DIR-1", userId:"USR-2", comunicadoId:"COM-1", observacion:"Constancia revisada" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  assert.equal(h.confirmations.length, 2);
});

test("la audiencia reconoce alias y exige grado y sección en el mismo contexto", () => {
  const h = makeHarness();
  const audience = h.context.parseInstitutionalAnnouncementAudience_(JSON.stringify({ target:"Estudiantes", grado:"7", seccion:"B" }));
  assert.equal(h.context.isInstitutionalAnnouncementAudienceAllowed_(audience, "Alumno", { departmentIds:[] }, [
    { grado:"7", seccion:"A" }, { grado:"8", seccion:"B" }
  ]), false);
  assert.equal(h.context.isInstitutionalAnnouncementAudienceAllowed_(audience, "Estudiante", { departmentIds:[] }, [
    { grado:"7", seccion:"B" }
  ]), true);
});

test("fechas inválidas de publicación o vigencia excluyen el comunicado del listado", () => {
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado","inicio","fin","urgencia","creado"],
    ["COM-BAD-PUB","Fecha inválida","X","General","DIR","TodaLaComunidad",false,"fecha-invalida","Publicado","","","Normal",""],
    ["COM-BAD-END","Fin inválido","X","General","DIR","TodaLaComunidad",false,new Date(),"Publicado","","fecha-invalida","Normal",""]
  ];
  const h = makeHarness({ role:"Profesor", announcements:rows, scope:{ status:"success", institutionWide:false, departmentIds:[] } });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId:"TEACH-1" });
  assert.equal(result.data.length, 0);
});

test("la vigencia incluye el último día y activa anuncios programados al comenzar", () => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = [
    ["comunicadoId","titulo","contenido","categoria","autorId","audiencia","requiereFirma","fecha","estado","inicio","fin","urgencia","creado"],
    ["COM-END-TODAY","Vigente hoy","X","General","DIR","TodaLaComunidad",false,new Date(Date.now()-86400000),"Publicado","",today,"Normal",""],
    ["COM-SCHEDULED","Programado hoy","X","General","DIR","TodaLaComunidad",false,new Date(Date.now()-86400000),"Programado",today,"","Normal",""]
  ];
  const h = makeHarness({ role:"Profesor", announcements:rows, scope:{ status:"success", institutionWide:false, departmentIds:[] } });
  const result = h.context.getInstitutionalAnnouncements({ _verifiedUserId:"TEACH-1" });
  const ids = result.data.map(item => item.comunicadoId);
  assert.equal(ids.includes("COM-END-TODAY"), true);
  assert.equal(ids.includes("COM-SCHEDULED"), true);
});

test("los avisos urgentes de audiencia restringida no se difunden a todos", () => {
  const h = makeHarness({ role:"Director" });
  const result = h.context.createInstitutionalAnnouncement({
    _verifiedUserId:"DIR-1", titulo:"Aviso departamental", contenido:"Contenido",
    audiencia:JSON.stringify(["DEP-1"]), nivelUrgencia:"Urgente", notificar:true
  });
  assert.equal(result.status, "success");
  assert.equal(h.notifications.length, 0);
  assert.equal(h.events.some(event => event[3] === "ANNOUNCEMENT_NOTIFICATION_SKIPPED_TARGETED"), true);
});

test("los roles receptores autenticados pueden enviar su propio acuse", () => {
  const roleNames = ["Desarrollador","Padre","Tutor","Responsable","Contador","RecursosHumanos","Empleado","Coordinador","Consejeros","Profesor","Asistente","Estudiante","Alumno"];
  for (const role of roleNames) {
    const start = source.indexOf('"' + role + '": [');
    assert.notEqual(start, -1, "Falta ROLE_PERMISSIONS para " + role);
    const end = source.indexOf("],", start);
    assert.notEqual(end, -1, "No se encontró cierre de ROLE_PERMISSIONS para " + role);
    assert.equal(source.slice(start, end).includes('"submitAnnouncementReceiptConfirmation"'), true, role);
  }
});

test("la confirmación propia rechaza una denegación dinámica del permiso", () => {
  const h = makeHarness({
    role:"Estudiante", teacherRole:"Estudiante",
    scope:{ status:"success", institutionWide:false, departmentIds:[] },
    permissionDenied:true
  });
  const result = h.context.submitAnnouncementReceiptConfirmation({
    _verifiedUserId:"STU-1", userId:"STU-1", comunicadoId:"COM-1"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.confirmations.length, 2);
  assert.equal(h.lockReleases(), 0);
});

test("la revocación del permiso durante la confirmación libera el lock y no escribe", () => {
  const h = makeHarness({
    role:"Estudiante", teacherRole:"Estudiante",
    scope:{ status:"success", institutionWide:false, departmentIds:[] },
    permissionSequence:[true,false]
  });
  const result = h.context.submitAnnouncementReceiptConfirmation({
    _verifiedUserId:"STU-1", userId:"STU-1", comunicadoId:"COM-1"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.confirmations.length, 2);
  assert.equal(h.lockReleases(), 1);
});
