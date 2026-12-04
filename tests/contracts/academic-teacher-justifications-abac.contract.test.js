"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const academic = fs.readFileSync(path.join(root, "backend/academic-service/Code.gs"), "utf8");
const teacher = fs.readFileSync(path.join(root, "js/teacher.js"), "utf8");
const dashboard = fs.readFileSync(path.join(root, "teacher-dashboard.html"), "utf8");

function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("el ámbito histórico reconoce estados cerrados sin ampliar estados cancelados", () => {
  const context = {};
  vm.runInNewContext([
    extract(academic, "teacherJustificationActiveState_"),
    extract(academic, "teacherJustificationHistoricalState_"),
    extract(academic, "teacherJustificationAccessState_")
  ].join("\n"), context);
  assert.equal(context.teacherJustificationAccessState_("ACTIVO"), true);
  assert.equal(context.teacherJustificationAccessState_("FINALIZADO"), true);
  assert.equal(context.teacherJustificationAccessState_("INACTIVO"), true);
  assert.equal(context.teacherJustificationAccessState_("CANCELADO"), false);
  assert.equal(context.teacherJustificationAccessState_("RECHAZADO"), false);
});

test("una asignación histórica solo autoriza sesiones dentro de sus fechas efectivas", () => {
  const context = { absenceDateKey_: value => String(value || "") };
  vm.runInNewContext([
    extract(academic, "teacherJustificationActiveState_"),
    extract(academic, "teacherJustificationHistoricalState_"),
    extract(academic, "teacherJustificationAccessState_"),
    extract(academic, "teacherJustificationAssignmentAllowsDate_")
  ].join("\n"), context);
  const map = { Estado: 0, FechaInicio: 1, FechaFin: 2 };
  assert.equal(context.teacherJustificationAssignmentAllowsDate_(["INACTIVO", "2026-01-01", "2026-06-30"], map, "2026-05-15"), true);
  assert.equal(context.teacherJustificationAssignmentAllowsDate_(["FINALIZADO", "2026-01-01", "2026-06-30"], map, "2026-07-01"), false);
  assert.equal(context.teacherJustificationAssignmentAllowsDate_(["INACTIVO", "2026-01-01", ""], map, "2026-05-15"), false);
  assert.equal(context.teacherJustificationAssignmentAllowsDate_(["CANCELADO", "2026-01-01", "2026-06-30"], map, "2026-05-15"), false);
});

test("los selectores de ámbito no permiten suplantar identidad ni filtrar por estudiantes ajenos", () => {
  const context = {};
  vm.runInNewContext(extract(academic, "validateTeacherJustificationSelectors_"), context);
  const actor = { userId: "teacher-1" };
  assert.equal(context.validateTeacherJustificationSelectors_({ userId: "teacher-1" }, actor, "").authorized, true);
  assert.equal(context.validateTeacherJustificationSelectors_({ userId: "teacher-2" }, actor, "").code, "TEACHER_SCOPE_IDENTITY_MISMATCH");
  assert.equal(context.validateTeacherJustificationSelectors_({ docenteId: "teacher-2" }, actor, "").code, "TEACHER_SCOPE_IDENTITY_MISMATCH");
  assert.equal(context.validateTeacherJustificationSelectors_({ estudianteId: "student-9" }, actor, "").code, "TEACHER_SCOPE_SELECTOR_FORBIDDEN");
  assert.equal(context.validateTeacherJustificationSelectors_({ justificacionId: "JUST-9" }, actor, "").code, "TEACHER_SCOPE_SELECTOR_FORBIDDEN");
  assert.equal(context.validateTeacherJustificationSelectors_({ justificacionId: "JUST-1", sesionIds: ["SESSION-1"] }, actor, "JUST-1").authorized, true);
  assert.equal(context.validateTeacherJustificationSelectors_({ justificacionId: "JUST-2" }, actor, "JUST-1").code, "TEACHER_SCOPE_SELECTOR_FORBIDDEN");
});

test("el scope deriva docente de identidad verificada y cruza asignación, oferta, período, matrícula y asistencia", () => {
  const fn = extract(academic, "resolveTeacherJustificationScope_");
  assert.match(fn, /getVerifiedAcademicIdentity_\(request\)/);
  assert.match(fn, /validateTeacherJustificationSelectors_/);
  assert.match(fn, /row\[assignmentMap\.DocenteUserId\].*actor\.userId/);
  assert.match(fn, /session\.teacher!==actor\.userId/);
  assert.match(fn, /offer\.year===period\.year/);
  assert.match(fn, /offer\.grade===session\.grade/);
  assert.match(fn, /offer\.section===session\.section/);
  assert.match(fn, /offer\.subject===session\.subject/);
  assert.match(fn, /enrollmentIndex\[enrollmentKey\]/);
  assert.match(fn, /attendanceCounts\[attendanceKey\]!==1/);
  assert.match(fn, /attendanceJustificationByKey/);
});

test("el acceso histórico respeta fechas del período, asignación y matrícula, no el estado del período actual", () => {
  const fn = extract(academic, "resolveTeacherJustificationScope_");
  assert.match(fn, /teacherJustificationAccessState_\(period\.state\)/);
  assert.match(fn, /teacherJustificationAccessState_\(offer\.state\)/);
  assert.match(fn, /teacherJustificationAccessState_\(state\)/);
  assert.match(fn, /affectedDates\.some\(function\(value\)\{return value<period\.start\|\|value>period\.end;\}\)/);
  assert.match(fn, /teacherJustificationAssignmentAllowsDate_\(assignmentRow/);
  assert.match(fn, /\},session\.date\)/);
  assert.match(fn, /enrollment\.start && session\.date<enrollment\.start/);
  assert.match(fn, /enrollment\.end && session\.date>enrollment\.end/);
  assert.doesNotMatch(fn, /todayKey/);
});

test("la validación de asignación usa la fecha de cada sesión y no la primera fecha de la justificación", () => {
  const fn = extract(academic, "resolveTeacherJustificationScope_");
  assert.match(fn, /teacherJustificationAssignmentAllowsDate_\(assignmentRow[\s\S]{0,500}session\.date\)/);
});

test("el DTO docente solo expone observaciones públicas y metadatos académicos mínimos", () => {
  const fn = extract(academic, "resolveTeacherJustificationScope_");
  const dtoStart = fn.indexOf("var dto={");
  const dtoEnd = fn.indexOf("result.push(dto)", dtoStart);
  const dto = fn.slice(dtoStart, dtoEnd);
  assert.match(dto, /observacionesPublicas/);
  assert.match(dto, /estudianteNombre/);
  assert.match(dto, /grado:firstSession\.grade/);
  assert.match(dto, /seccion:firstSession\.section/);
  assert.doesNotMatch(dto, /ObservacionesInternas|notaInterna|diagnostico|custodia|historialClinico/i);
});

test("la política de evidencia médica falla de forma cerrada y solo permite la opción configurada", () => {
  const policy = extract(academic, "teacherJustificationEvidencePolicy_");
  assert.match(policy, /DOCENTE_VISIBILIDAD_EVIDENCIAS_MEDICAS/);
  assert.match(policy, /return "SOLO_DICTAMEN_SECRETARIA"/);
  assert.match(policy, /PERMITIR_VER_CONSTANCIA_MEDICA_COMPLETA/);
  const save = extract(academic, "saveTeacherJustificationEvidencePolicy");
  assert.match(save, /ADMINISTRADOR","DIRECTOR/);
  assert.match(save, /TEACHER_EVIDENCE_POLICY_INVALID/);
  assert.match(save, /ConfiguracionInstitucional/);
});

test("la evidencia requiere ámbito, política, privacidad Drive y SHA-256 verificado", () => {
  const fn = extract(academic, "getTeacherJustificationEvidence");
  assert.match(fn, /resolveTeacherJustificationScope_\(p,justId\)/);
  assert.match(fn, /TEACHER_EVIDENCE_POLICY_RESTRICTED/);
  assert.match(fn, /DriveApp\.Access\.PRIVATE/);
  assert.match(fn, /computeDocumentSHA256\(bytes\)/);
  assert.match(fn, /TEACHER_EVIDENCE_INTEGRITY_MISMATCH/);
  assert.match(fn, /TEACHER_EVIDENCE_VIEWED_VERIFIED/);
});

test("las constancias se escriben por lote bajo lock y no alteran el dictamen de Secretaría", () => {
  const fn = extract(academic, "acknowledgeTeacherStudentJustification");
  assert.match(fn, /LockService\.getScriptLock\(\)/);
  assert.match(fn, /freshScope=resolveTeacherJustificationScope_/);
  assert.match(fn, /newRows\.push\(newRow\)/);
  assert.match(fn, /getRange\(sheet\.getLastRow\(\)\+1,1,newRows\.length,newRows\[0\]\.length\)\.setValues\(newRows\)/);
  assert.doesNotMatch(fn, /sheet\.appendRow/);
  assert.doesNotMatch(fn, /JustificacionesAsistencia/);
  assert.match(fn, /TEACHER_ACK_IDEMPOTENCY_CONFLICT/);
});

test("los intentos de acceso fuera de ámbito quedan auditados en RegistroEventos", () => {
  const resolver = extract(academic, "resolveTeacherJustificationScope_");
  const acknowledge = extract(academic, "acknowledgeTeacherStudentJustification");
  const evidence = extract(academic, "getTeacherJustificationEvidence");
  const audit = extract(academic, "logTeacherJustificationAccessEvent_");
  assert.match(resolver, /validateTeacherJustificationSelectors_/);
  assert.match(resolver, /logTeacherJustificationAccessEvent_/);
  assert.match(acknowledge, /TEACHER_JUSTIFICATION_SESSION_SCOPE_DENIED/);
  assert.match(acknowledge, /logTeacherJustificationAccessEvent_/);
  assert.match(evidence, /TEACHER_EVIDENCE_POLICY_RESTRICTED/);
  assert.match(evidence, /TEACHER_EVIDENCE_NOT_PRIVATE/);
  assert.match(audit, /RegistroEventos/);
  assert.match(audit, /row\[map\.Codigo\]/);
});

test("la interfaz docente consulta el ámbito autorizado y no muestra notas internas", () => {
  const loader = teacher.slice(teacher.indexOf("async function loadTeacherStudentJustifications"), teacher.indexOf("navJustificaciones?.addEventListener"));
  assert.match(loader, /fetchApi\('ACADEMIC', 'getTeacherStudentJustifications', \{\}\)/);
  assert.match(loader, /observacionesPublicas/);
  assert.match(loader, /evidenciaDisponible === true/);
  assert.doesNotMatch(loader, /ObservacionesInternas|notaInterna|diagnostico|custodia|historialClinico/i);
  assert.match(teacher, /acknowledgeTeacherStudentJustification/);
  assert.match(teacher, /getTeacherJustificationEvidence/);
});

test("la sección de justificaciones está integrada en la navegación del docente", () => {
  assert.match(dashboard, /id="nav-justificaciones"/);
  assert.match(dashboard, /id="section-justificaciones"/);
  assert.match(teacher, /navJustificaciones\?\.addEventListener/);
  assert.match(teacher, /loadTeacherStudentJustifications\(\)/);
});

test("las operaciones académicas están restringidas al rol docente y a administradores de política", () => {
  assert.match(academic, /"getTeacherStudentJustifications"[\s\S]{0,300}"acknowledgeTeacherStudentJustification"/);
  assert.match(academic, /"getTeacherJustificationEvidence"/);
  assert.match(academic, /"saveTeacherJustificationEvidencePolicy"/);
  assert.match(academic, /TEACHER_ROLE_REQUIRED/);
});

test("la constancia digital es separada del dictamen de Secretaría", () => {
  const fn = extract(academic, "acknowledgeTeacherStudentJustification");
  assert.match(fn, /ConstanciasConocimientoDocente/);
  assert.match(fn, /TEACHER_ACK_RECORDED/);
  assert.doesNotMatch(fn, /EstadoRevision.*setValue|JustificacionesAsistencia/);
});
