"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const backend = fs.readFileSync(path.join(root, "backend/user-service/Code.gs"), "utf8");
const student = fs.readFileSync(path.join(root, "js/student.js"), "utf8");
const secretary = fs.readFileSync(path.join(root, "js/secretary.js"), "utf8");
const dashboard = fs.readFileSync(path.join(root, "dashboard-secretaria.html"), "utf8");

function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("el índice de definición identifica campos, secciones y documentos con IDs estables", () => {
  const context = {};
  vm.runInNewContext([
    extract(backend, "parseInstitutionalFormDefinition_"),
    extract(backend, "buildFormCorrectionDefinitionIndex_")
  ].join("\n"), context);
  const index = context.buildFormCorrectionDefinitionIndex_(
    JSON.stringify({ secciones: [{ id: "SEC-1", campos: [{ id: "nombre", label: "Nombre" }, { id: "correo", type: "email" }] }] }),
    JSON.stringify([{ id: "DOC-1", nombre: "Identidad" }])
  );
  assert.deepEqual(Object.keys(index.fields).sort(), ["correo", "nombre"]);
  assert.deepEqual(Array.from(index.sections["SEC-1"]), ["nombre", "correo"]);
  assert.equal(index.documents["DOC-1"].label, "Identidad");
});

test("el índice rechaza IDs de campo duplicados y requisitos documentales sin ID", () => {
  const context = {};
  vm.runInNewContext([
    extract(backend, "parseInstitutionalFormDefinition_"),
    extract(backend, "buildFormCorrectionDefinitionIndex_")
  ].join("\n"), context);
  assert.throws(() => context.buildFormCorrectionDefinitionIndex_(
    JSON.stringify({ secciones: [{ id: "S1", campos: [{ id: "x" }] }, { id: "S2", campos: [{ id: "x" }] }] }), "[]"
  ), /FORM_CORRECTION_FIELD_ID_DUPLICATE/);
  assert.throws(() => context.buildFormCorrectionDefinitionIndex_("{}", JSON.stringify([{ nombre: "Sin ID" }])),
    /FORM_CORRECTION_DOCUMENT_ID_REQUIRED/);
});

test("la serialización canónica conserva el orden estable y distingue undefined de null", () => {
  const context = {};
  vm.runInNewContext(extract(backend, "stableSerializeFormCorrection_"), context);
  assert.equal(context.stableSerializeFormCorrection_({ b: 2, a: 1 }), context.stableSerializeFormCorrection_({ a: 1, b: 2 }));
  assert.notEqual(context.stableSerializeFormCorrection_(undefined), context.stableSerializeFormCorrection_(null));
});

test("el alta de observaciones solo acepta campos, secciones o documentos existentes y crea estado Pendiente", () => {
  const fn = extract(backend, "requestFormCorrectionStep");
  assert.match(fn, /buildFormCorrectionDefinitionIndex_/);
  assert.match(fn, /CORRECTION_FIELD_NOT_FOUND/);
  assert.match(fn, /CORRECTION_SECTION_NOT_FOUND/);
  assert.match(fn, /CORRECTION_DOCUMENT_NOT_FOUND/);
  assert.match(fn, /estado: "Pendiente"/);
  assert.match(fn, /"Requiere_Informacion"/);
  assert.match(fn, /fechaLimiteSubsanacion/);
});

test("una observación general no desbloquea todos los campos", () => {
  const request = extract(backend, "requestFormCorrectionStep");
  const submit = extract(backend, "submitFormCorrectionRevision");
  assert.match(request, /type === "GENERAL"/);
  assert.match(request, /fieldId = ""; sectionId = ""; documentId = ""/);
  assert.match(submit, /lockedChanges\.forEach/);
  assert.match(submit, /FORM_CORRECTION_FIELD_LOCKED/);
  assert.match(submit, /respuestaGeneral/);
});

test("la subsanación compara versionRespuestas y vuelve a validar campos y documentos dentro del lock", () => {
  const fn = extract(backend, "submitFormCorrectionRevision");
  assert.match(fn, /Number\(p\.versionRespuestas\) !== current\.version/);
  assert.match(fn, /lockedAllowedFields/);
  assert.match(fn, /lockedAllowedDocuments/);
  assert.match(fn, /FORM_CORRECTION_FIELD_LOCKED/);
  assert.match(fn, /FORM_CORRECTION_DOCUMENT_LOCKED/);
  assert.match(fn, /registerDocumentEvidence_/);
  assert.match(fn, /newVersion = current\.version \+ 1/);
});

test("la revisión individual solo valida observaciones Corregida y registra Validada o No_Subsanada", () => {
  const fn = extract(backend, "reviewFormCorrectionObservation");
  assert.match(fn, /CORRECTION_OBSERVATION_NOT_READY_FOR_REVIEW/);
  assert.match(fn, /"Validada"/);
  assert.match(fn, /"No_Subsanada"/);
  assert.match(fn, /SUBSANACION_CAMPO_VALIDADA/);
  assert.match(fn, /SUBSANACION_CAMPO_NO_SUBSANADA/);
});

test("el snapshot de respuestas, historial y observaciones queda vinculado a la cadena de auditoría", () => {
  const fn = extract(backend, "assertFormCorrectionAuditSnapshot_");
  assert.match(fn, /respuestasHash/);
  assert.match(fn, /historialHash/);
  assert.match(fn, /observacionesCamposJSON/);
  assert.match(fn, /CORRECTION_AUDIT_SNAPSHOT_MISMATCH/);
  assert.match(extract(backend, "getFormCorrectionContext"), /assertFormCorrectionAuditSnapshot_/);
});

test("los cambios sustantivos reactivan solo etapas aprobadas y bloquean decisiones con observaciones pendientes", () => {
  const fn = extract(backend, "processWorkflowDecision");
  assert.match(fn, /EtapasReactivadasJSON/);
  assert.match(fn, /stageIsReactivated/);
  assert.match(fn, /CORRECTION_OBSERVATIONS_PENDING/);
  assert.match(fn, /WORKFLOW_REACTIVATED_STAGE_MISMATCH/);
});

test("el acceso de subsanación verifica propietario o alcance institucional y permiso documental", () => {
  const fn = extract(backend, "validateSubsanacionPermissions");
  assert.match(fn, /resolveVerifiedRequestSubmitter_/);
  assert.match(fn, /resolveAdministrativeRequestScope_/);
  assert.match(fn, /requestRow\[map\.UserId\].*submitter\.userId/);
  assert.match(fn, /assertUserDocumentOperationPermission_/);
});

test("los estados de corrección no pueden alterarse mediante updateRequestStatus", () => {
  const fn = extract(backend, "updateRequestStatus");
  assert.match(fn, /FORM_CORRECTION_REQUIRES_CANONICAL_ENDPOINT/);
});

test("la creación inicial conserva la primera versión de respuestas y los requisitos documentales", () => {
  const fn = extract(backend, "submitInstitutionalFormRequest");
  assert.match(fn, /RespuestasFormularioJSON/);
  assert.match(fn, /VersionRespuestas\] = 1/);
  assert.match(fn, /HistorialRespuestasJSON/);
  assert.match(fn, /RequisitosDocumentalesJSON/);
});

test("la interfaz del estudiante bloquea los campos no observados", () => {
  assert.match(student, /control\.disabled = !editable/);
  assert.match(student, /data-correction-field-id/);
  assert.match(student, /submitFormCorrectionRevision/);
  assert.match(student, /editableDocuments/);
});

test("la bandeja de Secretaría muestra comparador y validación individual", () => {
  assert.match(secretary, /openFormCorrectionComparison/);
  assert.match(secretary, /valorAnterior/);
  assert.match(secretary, /valorNuevo/);
  assert.match(secretary, /reviewFormCorrectionObservation/);
  assert.match(secretary, /requestFormCorrectionStep/);
  assert.match(dashboard, /form-correction-review-panel/);
});

test("solo queda una definición activa del helper de sustitución de evidencias", () => {
  const count = (backend.match(/function submitRequestEvidenceCorrection_\(/g) || []).length;
  assert.equal(count, 1);
});

test("las nuevas acciones están enrutadas y restringidas por rol", () => {
  for (const action of ["requestFormCorrectionStep", "submitFormCorrectionRevision", "reviewFormCorrectionObservation", "getFormCorrectionContext"]) {
    assert.ok(backend.includes('case "' + action + '"'), "Missing dispatch " + action);
  }
  assert.match(backend, /correctionStaffRoles/);
  assert.match(backend, /formSubmitRoles\.indexOf\(userRole\)/);
});
