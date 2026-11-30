"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function sheet(rows) { return { getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) }; }
function makeContext(options = {}) {
  const tables = {
    ExpedientesEstudiantes: [
      ["ExpedienteID","PersonaID"],["EXP-1","P-1"],["EXP-2","P-2"]
    ],
    Matriculas: [
      ["ID","Fecha","PersonaID","Alumno","Grado","Seccion","Periodo","","Estado"],
      ["MAT-1","","P-1","Ana","Primero","A","2026","","Activa"],
      ["MAT-2","","P-2","Luis","Segundo","B","2026","","Activa"]
    ],
    HorariosClase: [
      ["HorarioID","OfertaID","Dia","Inicio","Fin","Aula","DocenteID","Estado"],
      ["HOR-1","OFR-1","Lunes","08:00","09:00","A1","DOC-1","Activo"],
      ["HOR-2","OFR-2","Martes","09:00","10:00","B1","DOC-2","Activo"]
    ],
    OfertaAcademica: [
      ["OfertaID","Grado","Seccion","Estado","AsignaturaID"],
      ["OFR-1","Primero","A","Activa","ASG-1"],
      ["OFR-2","Segundo","B","Activa","ASG-2"]
    ],
    CatalogoAsignaturas: [["ID","Nombre"],["ASG-1","Matemáticas"],["ASG-2","Ciencias"]],
    AsignacionesDocentes: [["ID","OfertaID","DocenteID","Tipo","","","Estado"]],
    Usuarios: [
      ["UserID","Nombre"],["STU-1","Ana"],["STU-2","Luis"],["DOC-1","Docente Uno"],["DOC-2","Docente Dos"]
    ]
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, sheet(rows)]));
  const context = {
    SPREADSHEET_ID: "SS-1",
    validateRolePermission: () => ({ authorized: true }),
    getVerifiedAcademicIdentity_: payload => ({ authorized: true, userId: options.actorId || "STU-1", role: options.role || "Estudiante" }),
    getStudentPersonIdForUser_: (ss, userId) => ({ "STU-1":"P-1", "STU-2":"P-2" })[userId] || "",
    getStudentIdentityForPerson_: (ss, personId) => ({ "P-1":{userId:"STU-1",role:"Estudiante"}, "P-2":{userId:"STU-2",role:"Estudiante"} })[personId] || null,
    getGuardianStudents: () => ({ data: [{ studentUserId:"STU-1" }] }),
    assertStudentExpedienteScopeAccess_: (payload, ss, expSheet, row) => ({
      authorized: options.allowedExpediente !== undefined ? options.allowedExpediente === row[0] : row[0] === "EXP-1"
    }),
    getVerifiedAcademicDepartmentScope_: () => ({ authorized: true, institutionWide: options.institutionWide === true }),
    getOrCreateSheet: (ss, name) => sheets[name],
    getAcademicOfferColumnMap: () => ({ ofertaId:0, grado:1, seccion:2, estado:3, asignaturaId:4 }),
    getAcademicOfferValue: (row, columns, key, fallback) => row[columns[key]] === undefined ? fallback : row[columns[key]],
    isAcademicOfferActive: state => String(state).toLowerCase() === "activa",
    normalizeString: value => String(value || "").toLowerCase(),
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) }
  };
  vm.runInNewContext(extractFunction(source, "getStudentSchedule"), context);
  return context;
}
test("getStudentSchedule limita al alumno autenticado y deriva su matrícula vigente", () => {
  const context = makeContext();
  const result = context.getStudentSchedule({ sessionToken:"SESSION", userId:"STU-2", grado:"Primero" });
  assert.equal(result.status, "success");
  assert.equal(result.grado, "Primero");
  assert.deepEqual(Array.from(result.schedules, row => row.ofertaId), ["OFR-1"]);
});
test("getStudentSchedule deniega un expediente de otro departamento", () => {
  const context = makeContext({ role:"Profesor", actorId:"DOC-1", allowedExpediente:"EXP-1" });
  const result = context.getStudentSchedule({ sessionToken:"SESSION", userId:"STU-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
});
test("getStudentSchedule solo permite consultas por grado sin alumno a ámbito institucional explícito", () => {
  const denied = makeContext({ role:"Profesor", actorId:"DOC-1", institutionWide:false });
  const deniedResult = denied.getStudentSchedule({ sessionToken:"SESSION", grado:"Segundo", seccion:"B" });
  assert.equal(deniedResult.status, "error");
  const allowed = makeContext({ role:"Director", actorId:"DIR-1", institutionWide:true });
  const allowedResult = allowed.getStudentSchedule({ sessionToken:"SESSION", grado:"Segundo", seccion:"B" });
  assert.equal(allowedResult.status, "success");
  assert.equal(allowedResult.schedules.length, 1);
  assert.equal(allowedResult.schedules[0].ofertaId, "OFR-2");
});
test("getStudentSchedule respeta el vínculo familiar verificado", () => {
  const guardian = makeContext({ role:"Padre", actorId:"PAR-1" });
  const ownChild = guardian.getStudentSchedule({ sessionToken:"SESSION", userId:"STU-1" });
  assert.equal(ownChild.status, "success");
  const otherChild = guardian.getStudentSchedule({ sessionToken:"SESSION", userId:"STU-2" });
  assert.equal(otherChild.status, "error");
});
