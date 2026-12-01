"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const academicSource = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
const teacherSource = fs.readFileSync(path.join(__dirname, "../../js/teacher.js"), "utf8");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows, options = {}) {
  const values = rows.map(row => row.slice());
  const stats = { setValue: [], setValues: [], appended: 0, revisions: 0, reads: 0 };
  return {
    stats,
    getLastRow: () => values.length,
    getLastColumn: () => values[0] ? values[0].length : 0,
    getDataRange: () => ({
      getValues: () => {
        stats.reads++;
        return values.map(row => row.slice());
      }
    }),
    getRange: (row, column, rowCount = 1, columnCount = 1) => ({
      getValues: () => {
        if (options.mutateOnRead && row > 1 && column === 1 && rowCount === 1 && !options.mutated) {
          options.mutated = true;
          values[row - 1][3] = "Presente";
        }
        return values.slice(row - 1, row - 1 + rowCount).map(item => item.slice(column - 1, column - 1 + columnCount));
      },
      setValue: value => {
        stats.setValue.push({ row, column, value });
        values[row - 1][column - 1] = value;
      },
      setValues: matrix => {
        stats.setValues.push({ row, column, matrix });
        matrix.forEach((item, offset) => item.forEach((value, colOffset) => {
          values[row - 1 + offset][column - 1 + colOffset] = value;
        }));
      }
    }),
    appendRow: row => {
      stats.appended++;
      values.push(row.slice());
    },
    snapshot: () => values.map(row => row.slice())
  };
}

function loadAttendanceWriteHelpers(sheet, options = {}) {
  let uuid = 0;
  const context = {
    Utilities: { getUuid: () => "UUID-" + (++uuid) },
    advanceSaceAcademicSourceRevisionLocked_: () => { sheet.stats.revisions++; }
  };
  vm.runInNewContext(
    extractFunction(academicSource, "normalizeAttendanceStatus_") + "\n" +
    extractFunction(academicSource, "applyAttendanceRecordsToSheet_"),
    context
  );
  return context;
}

function makeOfferContext(overrides = {}) {
  const yearSheet = makeSheet([
    ["AnoID", "Nombre", "FechaInicio", "FechaFin", "Estado"],
    ["Y26", "2026", "2026-01-01", "2026-12-31", "Activo"]
  ]);
  const scope = overrides.scope || {
    authorized: true, institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false
  };
  const offer = {
    ofertaId: "OFF-1", anoId: "Y26", grado: "7", seccion: "A",
    asignaturaId: "MAT-1", departmentId: "DEP-A", estado: "Activa"
  };
  const context = {
    getVerifiedAcademicDepartmentScope_: () => scope,
    getAcademicOfferDepartmentIndex_: () => ({ authorized: true, offers: overrides.offers || [offer] }),
    getAcademicTeacherAssignedOfferIds_: () => ({ authorized: true, offerIds: overrides.offerIds || { "OFF-1": true } }),
    academicDepartmentScopeAllows_: (value, departmentId) =>
      value.institutionWide === true || (value.departmentIds || []).includes(departmentId),
    isAcademicOfferActive: value => ["ACTIVO", "ACTIVA", "ACTIVE"].includes(String(value || "").toUpperCase()),
    Session: { getScriptTimeZone: () => "UTC" },
    Utilities: { formatDate: value => value.toISOString().slice(0, 10) }
  };
  context.__yearSheet = yearSheet;
  context.__offer = offer;
  return context;
}

function makeRosterContext(overrides = {}) {
  const enrollmentRows = [
    ["MatriculaID", "UserId", "Grado", "Seccion", "Periodo", "Estado"],
    ["MAT-1", "STU-1", "7", "A", "Y26", "Activo"]
  ];
  if (overrides.wrongGrade) enrollmentRows[1][2] = "8";
  if (overrides.duplicateEnrollment) enrollmentRows.push(["MAT-2", "STU-1", "7", "A", "Y26", "Activo"]);
  const matriculas = makeSheet(enrollmentRows);
  const expedientes = makeSheet([
    ["ExpedienteID", "PersonaID", "Estado"],
    ["EXP-1", "PER-1", "Activo"]
  ]);
  const sheets = { Matriculas: matriculas, ExpedientesEstudiantes: expedientes };
  const context = {
    getStudentPersonIdForUser_: () => "PER-1",
    getStudentIdentityForPerson_: () => ({ userId: "STU-1" }),
    assertResourceOwnershipForScope_: () => ({
      authorized: true, institutionId: "INST-1",
      departmentId: overrides.departmentId || "DEP-A"
    })
  };
  context.__sheets = sheets;
  return { context, sheets, matriculas, expedientes };
}

test("resuelve la oferta asignada al docente dentro del departamento y año lectivo", () => {
  const context = makeOfferContext();
  context.getAcademicOfferDepartmentIndex_ = () => ({ authorized: true, offers: [context.__offer] });
  vm.runInNewContext(extractFunction(academicSource, "resolveAttendanceOfferForTeacher_"), context);
  const ss = { getSheetByName: name => name === "AnosLectivos" ? context.__yearSheet : null };
  const result = context.resolveAttendanceOfferForTeacher_({}, ss,
    { authorized: true, role: "Profesor", userId: "DOC-1" },
    { fecha: "2026-05-15", grado: "7", seccion: "A", asignaturaId: "MAT-1" },
    { requireActiveYear: true });
  assert.equal(result.authorized, true);
  assert.equal(result.offer.ofertaId, "OFF-1");
  assert.equal(result.year.anoId, "Y26");
});

test("deniega ofertas no asignadas, fuera del departamento o ambiguas", () => {
  const cases = [
    makeOfferContext({ offerIds: {} }),
    makeOfferContext({ scope: { authorized: true, institutionId: "INST-1", departmentIds: ["DEP-B"] } }),
    makeOfferContext({ offers: [
      { ofertaId: "OFF-1", anoId: "Y26", grado: "7", seccion: "A", asignaturaId: "MAT-1", departmentId: "DEP-A", estado: "Activa" },
      { ofertaId: "OFF-2", anoId: "Y26", grado: "7", seccion: "A", asignaturaId: "MAT-1", departmentId: "DEP-A", estado: "Activa" }
    ], offerIds: { "OFF-1": true, "OFF-2": true } })
  ];
  for (const context of cases) {
    vm.runInNewContext(extractFunction(academicSource, "resolveAttendanceOfferForTeacher_"), context);
    const ss = { getSheetByName: name => name === "AnosLectivos" ? context.__yearSheet : null };
    const result = context.resolveAttendanceOfferForTeacher_({}, ss,
      { authorized: true, role: "Profesor", userId: "DOC-1" },
      { fecha: "2026-05-15", grado: "7", seccion: "A", asignaturaId: "MAT-1" },
      { requireActiveYear: true });
    assert.equal(result.authorized, false);
  }
});

test("valida matrícula activa, identidad y propiedad departamental del expediente", () => {
  const { context, sheets } = makeRosterContext();
  vm.runInNewContext(extractFunction(academicSource, "assertAttendanceStudentRoster_"), context);
  const offerAccess = {
    authorized: true,
    scope: { authorized: true, institutionId: "INST-1", departmentIds: ["DEP-A"] },
    offer: { grado: "7", seccion: "A", departmentId: "DEP-A" },
    year: { anoId: "Y26", name: "2026" }
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const result = context.assertAttendanceStudentRoster_({}, ss, offerAccess, ["STU-1"], "UPDATE");
  assert.equal(result.authorized, true);
  assert.equal(result.allowedUserIds["STU-1"], true);
});

test("deniega matrícula fuera de la clase y expediente de otro departamento", () => {
  const { context, sheets } = makeRosterContext({ departmentId: "DEP-B" });
  vm.runInNewContext(extractFunction(academicSource, "assertAttendanceStudentRoster_"), context);
  const offerAccess = {
    authorized: true, scope: { authorized: true, institutionId: "INST-1", departmentIds: ["DEP-A"] },
    offer: { grado: "7", seccion: "A", departmentId: "DEP-A" }, year: { anoId: "Y26", name: "2026" }
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const result = context.assertAttendanceStudentRoster_({}, ss, offerAccess, ["STU-1"], "UPDATE");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "ATTENDANCE_STUDENT_DEPARTMENT_MISMATCH");

  const wrong = makeRosterContext({ wrongGrade:true });
  vm.runInNewContext(extractFunction(academicSource,"assertAttendanceStudentRoster_"),wrong.context);
  const wrongResult = wrong.context.assertAttendanceStudentRoster_({}, { getSheetByName:name => wrong.sheets[name] || null }, offerAccess, ["STU-1"], "READ");
  assert.equal(wrongResult.authorized,false);
  assert.equal(wrongResult.code,"ATTENDANCE_STUDENT_NOT_ENROLLED");

  const duplicate = makeRosterContext({ duplicateEnrollment:true });
  vm.runInNewContext(extractFunction(academicSource,"assertAttendanceStudentRoster_"),duplicate.context);
  const duplicateResult = duplicate.context.assertAttendanceStudentRoster_({}, { getSheetByName:name => duplicate.sheets[name] || null }, offerAccess, ["STU-1"], "READ");
  assert.equal(duplicateResult.authorized,false);
  assert.equal(duplicateResult.code,"ATTENDANCE_STUDENT_ENROLLMENT_AMBIGUOUS");
});

test("actualiza solo celdas objetivo y agrega filas sin reescribir la hoja completa", () => {
  const timestamp = new Date("2026-11-30T07:00:00.000Z");
  const sheet = makeSheet([
    ["RegistroID","SesionID","UserId","EstadoAsistencia","HoraLlegada","MinutosTardanza","Justificado","ObservacionDocente","FechaRegistro","JustificacionID"],
    ["REG-1","SES-1","STU-1","Ausente","07:30",5,false,"Antes",timestamp,""],
    ["REG-X","OTRA","OTRO","Presente","",0,false,"",timestamp,""]
  ]);
  const context = loadAttendanceWriteHelpers(sheet);
  const index = { RegistroID:0,SesionID:1,UserId:2,EstadoAsistencia:3,HoraLlegada:4,MinutosTardanza:5,Justificado:6,ObservacionDocente:7,FechaRegistro:8,JustificacionID:9 };
  const result = context.applyAttendanceRecordsToSheet_(sheet, index, "SES-1", [
    { userId:"STU-1",estadoAsistencia:"Tardanza",horaLlegada:"07:45",minutosTardanza:10,observacionDocente:"Llegó tarde" },
    { userId:"STU-2",estadoAsistencia:"Tarde" }
  ], { overwriteExisting:true });
  assert.equal(result.status, "success");
  assert.equal(result.applied, 2);
  const rows = sheet.snapshot();
  assert.equal(rows[1][3], "Tardanza");
  assert.equal(rows[1][4], "07:45");
  assert.equal(rows[1][5], 10);
  assert.equal(rows[1][7], "Llegó tarde");
  assert.equal(rows[2][2], "OTRO");
  assert.equal(rows[3][2], "STU-2");
  assert.equal(rows[3][3], "Tardanza");
  assert.equal(sheet.stats.appended, 1);
  assert.equal(sheet.stats.setValues.length, 0);
  assert.equal(sheet.stats.revisions, 1);
});

test("impide marcar Justificada manualmente y protege justificaciones aprobadas", () => {
  const sheet = makeSheet([
    ["RegistroID","SesionID","UserId","EstadoAsistencia","HoraLlegada","MinutosTardanza","Justificado","ObservacionDocente","FechaRegistro","JustificacionID"],
    ["REG-1","SES-1","STU-1","Ausente","",0,true,"",new Date("2026-11-30T07:00:00Z"),"JUST-1"]
  ]);
  const context = loadAttendanceWriteHelpers(sheet);
  const index = { RegistroID:0,SesionID:1,UserId:2,EstadoAsistencia:3,HoraLlegada:4,MinutosTardanza:5,Justificado:6,ObservacionDocente:7,FechaRegistro:8,JustificacionID:9 };
  const denied = context.applyAttendanceRecordsToSheet_(sheet,index,"SES-2",[{userId:"STU-2",estadoAsistencia:"Justificada"}],{overwriteExisting:true});
  assert.equal(denied.status,"error");
  assert.equal(denied.code,"ATTENDANCE_STATUS_INVALID");
  const skipped = context.applyAttendanceRecordsToSheet_(sheet,index,"SES-1",[{userId:"STU-1",estadoAsistencia:"Presente"}],{overwriteExisting:true});
  assert.equal(skipped.status,"success");
  assert.equal(skipped.applied,0);
  assert.equal(skipped.skipped,1);
  assert.equal(sheet.stats.revisions,0);
  assert.equal(sheet.snapshot()[1][3],"Ausente");
});

test("detecta una modificación concurrente antes de escribir", () => {
  const sheet = makeSheet([
    ["RegistroID","SesionID","UserId","EstadoAsistencia","HoraLlegada","MinutosTardanza","Justificado","ObservacionDocente","FechaRegistro","JustificacionID"],
    ["REG-1","SES-1","STU-1","Ausente","",0,false,"",new Date("2026-11-30T07:00:00Z"),""]
  ], { mutateOnRead:true });
  const context = loadAttendanceWriteHelpers(sheet);
  const index = { RegistroID:0,SesionID:1,UserId:2,EstadoAsistencia:3,HoraLlegada:4,MinutosTardanza:5,Justificado:6,ObservacionDocente:7,FechaRegistro:8,JustificacionID:9 };
  const result = context.applyAttendanceRecordsToSheet_(sheet,index,"SES-1",[{userId:"STU-1",estadoAsistencia:"Presente"}],{overwriteExisting:true});
  assert.equal(result.status,"error");
  assert.equal(result.code,"ATTENDANCE_CONCURRENT_MODIFICATION");
  assert.equal(sheet.stats.setValue.length,0);
  assert.equal(sheet.stats.revisions,0);
});

test("las rutas de asistencia revalidan oferta y roster, y no reescriben la hoja completa", () => {
  for (const name of ["saveClassAttendance","bulkApplyAttendanceStatus","saveDailyAttendance"]) {
    const body = extractFunction(academicSource,name);
    assert.match(body,/assertAttendanceStudentRoster_/);
    assert.match(body,/applyAttendanceRecordsToSheet_/);
    assert.doesNotMatch(body,/getDataRange\(\)\.setValues|setValues\s*\(\s*data\s*\)/);
  }
  for (const name of ["getDailyAttendance","getClassAttendance","getBatchAttendanceRecords","getAttendanceRoster"]) {
    assert.match(extractFunction(academicSource,name),/assertAttendanceStudentRoster_/);
  }
  assert.match(extractFunction(academicSource,"openAttendanceSession"),/resolveAttendanceOfferForTeacher_/);
  assert.match(extractFunction(academicSource,"getSaceAttendanceSnapshot"),/resolveAttendanceOfferForTeacher_/);
  assert.match(extractFunction(academicSource,"getSaceAttendanceSnapshot"),/assertAttendanceStudentRoster_/);
});

test("el nuevo endpoint de roster está registrado y la interfaz no permite justificar manualmente", () => {
  assert.match(academicSource,/case "getAttendanceRoster":\s*result = getAttendanceRoster\(payload\); break;/);
  const professorStart = academicSource.indexOf('"Profesor": [');
  const professorEnd = academicSource.indexOf('"Asistente": [',professorStart);
  assert.notEqual(professorStart,-1);
  assert.match(academicSource.slice(professorStart,professorEnd),/"getAttendanceRoster"/);
  assert.match(teacherSource,/fetchApi\('ACADEMIC', 'getAttendanceRoster'/);
  assert.match(teacherSource,/asignaturaId:\s*selAsignatura/);
  assert.match(teacherSource,/Justificada \(requiere aprobación\)/);
});


test("permite alcance departamental sin asignación docente solo si la oferta es inequívoca", () => {
  const offers = [
    { ofertaId:"OFF-MAT",anoId:"Y26",grado:"7",seccion:"A",asignaturaId:"MAT-1",departmentId:"DEP-A",estado:"Activa" },
    { ofertaId:"OFF-ENG",anoId:"Y26",grado:"7",seccion:"A",asignaturaId:"ENG-1",departmentId:"DEP-A",estado:"Activa" }
  ];
  const context = makeOfferContext({
    offers,offerIds:{},
    scope:{ authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false }
  });
  vm.runInNewContext(extractFunction(academicSource,"resolveAttendanceOfferForTeacher_"),context);
  const ss = { getSheetByName:name => name === "AnosLectivos" ? context.__yearSheet : null };
  const result = context.resolveAttendanceOfferForTeacher_({},ss,
    { authorized:true,role:"Director",userId:"DIR-1" },
    { fecha:"2026-05-15",grado:"7",seccion:"A" },
    { requireActiveYear:false,requireTeacherAssignment:false });
  assert.equal(result.authorized,true);
  assert.equal(result.offer.departmentId,"DEP-A");
});

test("rechaza el alcance departamental ambiguo entre departamentos", () => {
  const offers = [
    { ofertaId:"OFF-A",anoId:"Y26",grado:"7",seccion:"A",asignaturaId:"MAT-1",departmentId:"DEP-A",estado:"Activa" },
    { ofertaId:"OFF-B",anoId:"Y26",grado:"7",seccion:"A",asignaturaId:"MAT-2",departmentId:"DEP-B",estado:"Activa" }
  ];
  const context = makeOfferContext({
    offers,offerIds:{},
    scope:{ authorized:true,institutionId:"INST-1",departmentIds:["DEP-A","DEP-B"],institutionWide:false }
  });
  vm.runInNewContext(extractFunction(academicSource,"resolveAttendanceOfferForTeacher_"),context);
  const ss = { getSheetByName:name => name === "AnosLectivos" ? context.__yearSheet : null };
  const result = context.resolveAttendanceOfferForTeacher_({},ss,
    { authorized:true,role:"Director",userId:"DIR-1" },
    { fecha:"2026-05-15",grado:"7",seccion:"A" },
    { requireActiveYear:false,requireTeacherAssignment:false });
  assert.equal(result.authorized,false);
  assert.equal(result.code,"ATTENDANCE_OFFER_AMBIGUOUS");
});

test("limita la lectura de estudiantes y tutores al expediente propio o autorizado", () => {
  const expedienteSheet = makeSheet([
    ["ExpedienteID","PersonaID","Estado"],
    ["EXP-1","PER-1","Activo"]
  ]);
  const context = {
    getStudentPersonIdForUser_:() => "PER-1",
    getStudentIdentityForPerson_:() => ({ userId:"STU-1" }),
    getAcademicGuardianPermissionKeyForAction_:() => "permisoAsistencia",
    assertStudentExpedienteScopeAccess_:() => ({ authorized:true,departmentId:"DEP-A" })
  };
  vm.runInNewContext(extractFunction(academicSource,"resolveAttendanceStudentReadTarget_"),context);
  const ss = { getSheetByName:name => name === "ExpedientesEstudiantes" ? expedienteSheet : null };
  const student = context.resolveAttendanceStudentReadTarget_({},ss,
    { authorized:true,role:"Estudiante",userId:"STU-1" },"getDailyAttendance","READ");
  assert.equal(student.applicable,true);
  assert.equal(student.authorized,true);
  assert.equal(student.userId,"STU-1");
  const mismatch = context.resolveAttendanceStudentReadTarget_({userId:"STU-2"},ss,
    { authorized:true,role:"Estudiante",userId:"STU-1" },"getDailyAttendance","READ");
  assert.equal(mismatch.authorized,false);
  const guardian = context.resolveAttendanceStudentReadTarget_({studentId:"STU-1"},ss,
    { authorized:true,role:"Tutor",userId:"TUTOR-1" },"getDailyAttendance","READ");
  assert.equal(guardian.authorized,true);
});

test("valida la matrícula del estudiante para la sesión consultada", () => {
  const matriculas = makeSheet([
    ["MatriculaID","UserId","Grado","Seccion","Periodo","Estado"],
    ["MAT-1","STU-1","7","A","Y26","Activo"]
  ]);
  const years = makeSheet([
    ["AnoID","Nombre","FechaInicio","FechaFin","Estado"],
    ["Y26","2026","2026-01-01","2026-12-31","Activo"]
  ]);
  const context = {
    Session:{ getScriptTimeZone:() => "UTC" },
    Utilities:{ formatDate:value => value.toISOString().slice(0,10) }
  };
  vm.runInNewContext(extractFunction(academicSource,"assertAttendanceStudentEnrollmentForSession_"),context);
  const ss = { getSheetByName:name => name === "Matriculas" ? matriculas : (name === "AnosLectivos" ? years : null) };
  const session = { anoId:"Y26",fecha:"2026-05-15",grado:"7",seccion:"A" };
  assert.equal(context.assertAttendanceStudentEnrollmentForSession_(ss,session,"STU-1").authorized,true);
  assert.equal(context.assertAttendanceStudentEnrollmentForSession_(ss,{...session,grado:"8"},"STU-1").authorized,false);
});

test("conserva los filtros históricos del endpoint de consulta por lotes", () => {
  const body = extractFunction(academicSource,"getBatchAttendanceRecords");
  for (const field of ["sesionIds","userIds","fechaInicio","fechaFin","grado","seccion"]) assert.match(body,new RegExp(field));
  assert.match(body,/ATTENDANCE_BATCH_SESSION_LIMIT_EXCEEDED/);
  assert.doesNotMatch(body,/ATTENDANCE_BATCH_FILTER_REQUIRED/);
  assert.match(body,/assertAttendanceStudentRoster_/);
  assert.match(body,/requireTeacherAssignment:actor\.role === "Profesor"/);
});

test("mantiene lectura propia para estudiantes y acceso por ámbito para personal autorizado", () => {
  assert.match(extractFunction(academicSource,"getDailyAttendance"),/resolveAttendanceStudentReadTarget_/);
  assert.match(extractFunction(academicSource,"getClassAttendance"),/resolveAttendanceStudentReadTarget_/);
  assert.match(extractFunction(academicSource,"getClassAttendance"),/assertAttendanceStudentEnrollmentForSession_/);
  for (const name of ["openAttendanceSession","closeAttendanceSession","saveClassAttendance","bulkApplyAttendanceStatus","saveDailyAttendance"]) {
    assert.doesNotMatch(extractFunction(academicSource,name),/if\s*\(\s*!actor\s*\|\|[^)]*actor\.role\s*!==\s*"Profesor"/);
  }
});


test("incidencias de asistencia exigen alcance de estudiante y esquema canónico", () => {
  const headerHelper = extractFunction(academicSource,"attendanceIncidentHeaderMap_");
  const context = {};
  vm.runInNewContext(headerHelper,context);
  const sheet = makeSheet([["IncidenciaID","UserId","TipoIncidencia","Descripcion","Fecha","Estado","ReportadoPor"]]);
  const valid = context.attendanceIncidentHeaderMap_(sheet,false);
  assert.equal(valid.authorized,true);
  assert.equal(valid.index.UserId,1);
  const duplicate = makeSheet([["IncidenciaID","UserId","UserId","TipoIncidencia","Descripcion","Fecha","Estado","ReportadoPor"]]);
  const invalid = context.attendanceIncidentHeaderMap_(duplicate,false);
  assert.equal(invalid.authorized,false);
  assert.match(invalid.code,/DUPLICATE_HEADER/);
});

test("las incidencias de asistencia validan estudiante, ámbito y autorización en cada escritura", () => {
  const helper = extractFunction(academicSource,"resolveAttendanceIncidentTargetAccess_");
  const context = {
    resolveAttendanceOfferForTeacher_:() => ({authorized:true,offer:{departmentId:"DEP-A"}}),
    assertAttendanceStudentRoster_:(_p,_ss,_offer,ids,operation) => ({
      authorized:operation === "UPDATE" && ids.length === 1,
      allowedUserIds:{"STU-1":true}
    }),
    resolveAttendanceStudentReadTarget_:() => ({applicable:false}),
    getVerifiedAcademicDepartmentScope_:() => ({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"]}),
    getStudentPersonIdForUser_:() => "PER-1",
    getStudentIdentityForPerson_:() => ({userId:"STU-1"}),
    assertResourceOwnershipForScope_:() => ({authorized:true,departmentId:"DEP-A"})
  };
  vm.runInNewContext(helper,context);
  const ss = { getSheetByName:name => name === "ExpedientesEstudiantes" ? makeSheet([
    ["ExpedienteID","PersonaID","Estado"],["EXP-1","PER-1","Activo"]
  ]) : null };
  const teacher = context.resolveAttendanceIncidentTargetAccess_(
    {fecha:"2026-05-15",grado:"7",seccion:"A",asignaturaId:"MAT-1"},ss,
    {authorized:true,role:"Profesor",userId:"DOC-1"},"STU-1","UPDATE");
  assert.equal(teacher.authorized,true);
  const staff = context.resolveAttendanceIncidentTargetAccess_({},ss,
    {authorized:true,role:"Director",userId:"DIR-1"},"STU-1","UPDATE");
  assert.equal(staff.authorized,true);
});

test("lectura, alta y actualización de incidencias no operan fuera del ámbito ni reescriben la hoja", () => {
  const read = extractFunction(academicSource,"getAttendanceIncidents");
  const save = extractFunction(academicSource,"saveAttendanceIncident");
  const update = extractFunction(academicSource,"updateAttendanceIncidentStatus");
  assert.match(read,/getVerifiedAcademicIdentity_/);
  assert.match(read,/getAttendanceRoster\(request\)/);
  assert.match(read,/resolveAttendanceStudentReadTarget_/);
  assert.match(read,/resolveAttendanceIncidentTargetAccess_/);
  assert.doesNotMatch(read,/getOrCreateSheet/);
  assert.match(save,/resolveAttendanceIncidentTargetAccess_/);
  assert.match(save,/LockService\.getScriptLock/);
  assert.match(save,/attendanceIncidentHeaderMap_/);
  assert.match(save,/advanceSaceAcademicSourceRevisionLocked_/);
  assert.doesNotMatch(save,/reportadoPor\s*\|\|/);
  assert.match(update,/resolveAttendanceIncidentTargetAccess_/);
  assert.match(update,/ATTENDANCE_INCIDENT_CONCURRENT_MODIFICATION/);
  assert.match(update,/LockService\.getScriptLock/);
  assert.match(update,/getRange\(current\.rowNumber/);
  assert.doesNotMatch(update,/setValues\s*\(/);
  assert.match(teacherSource,/getAttendanceIncidents', \{ fecha, grado, seccion, asignaturaId \}/);
  assert.match(teacherSource,/asignaturaId: asignaturaId/);
});
