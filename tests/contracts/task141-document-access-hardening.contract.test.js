"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "../..");
const academic = fs.readFileSync(path.join(root, "backend/academic-service/Code.gs"), "utf8");
const accounting = fs.readFileSync(path.join(root, "backend/accounting-service/Code.gs"), "utf8");
const user = fs.readFileSync(path.join(root, "backend/user-service/Code.gs"), "utf8");
function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("la referencia interdepartamental académica autoriza cada documento por categoría y sensibilidad", () => {
  const body = extract(academic, "getStudentDocuments");
  assert.match(body, /const referencePermissions = referenceDocuments\.map/);
  assert.match(body, /documentId:String\(document\.documentoId/);
  assert.match(body, /category:String\(sourceRow\[3\]/);
  assert.match(body, /sensitivity:String\(sourceRow\[18\]/);
  assert.match(body, /referencePermissions\.some/);
  assert.doesNotMatch(body, /documentId:"\*", category:"\*", sensitivity:"\*"/);
});

test("la referencia laboral no revela resultados parciales si algún documento solicitado está denegado", () => {
  const body = extract(accounting, "getEmployeeDocuments");
  assert.match(body, /referencePermitted\.length !== referenceDocuments\.length/);
});

test("la descarga laboral registra denegaciones del ámbito del expediente", () => {
  const body = extract(accounting, "getEmployeeDocumentFile");
  assert.match(body, /logDocumentPermissionDenial_\(ss/);
  assert.match(body, /source:"EXPEDIENTE_SCOPE"/);
});

test("la descarga académica registra denegaciones del ámbito del expediente", () => {
  const body = extract(academic, "getStudentDocumentFile_");
  assert.match(body, /logDocumentPermissionDenial_\(ss/);
  assert.match(body, /source:"EXPEDIENTE_SCOPE"/);
});

test("la bandeja departamental no devuelve URL de descarga con permiso READ_METADATA", () => {
  const body = extract(user, "getDepartmentalWorkInbox");
  assert.match(body, /sensitivity:attachmentMap\.Sensibilidad/);
  assert.match(body, /adjuntoUrl:\s*""/);
  assert.match(body, /tieneAdjunto:/);
  assert.doesNotMatch(body, /adjuntoUrl:\s*row\[5\]/);
});

test("ownership registra intentos explícitos de lectura fuera del departamento", () => {
  const body = extract(user, "assertRecordOwnership");
  assert.match(body, /requestedResourceId/);
  assert.match(body, /logDocumentPermissionDenial_\(ownershipSpreadsheet/);
});

test("ACADEMIC oculta existencia y procedencia al denegar archivo, restauración o aprobación", () => {
  for (const name of ["getStudentDocumentFile_", "restoreDocumentVersion", "updateDocumentStatus"]) {
    const body = extract(academic, name);
    assert.match(body, /code:\s*"RESOURCE_NOT_FOUND"/);
    assert.doesNotMatch(body, /DOCUMENT_PERMISSION_DENIED|permissionSource/);
  }
});

test("ACCOUNTING oculta existencia y procedencia al denegar descargas documentales", () => {
  for (const name of ["getEmployeeDocumentFile", "getPaymentVoucherFile"]) {
    const body = extract(accounting, name);
    assert.match(body, /code:\s*"RESOURCE_NOT_FOUND"/);
    assert.doesNotMatch(body, /DOCUMENT_PERMISSION_DENIED|permissionSource/);
  }
});

test("USER oculta existencia y procedencia al denegar adjuntos y vistas previas", () => {
  for (const name of ["getAdministrativeRequestAttachment", "openDepartmentalDocumentDelivery"]) {
    const body = extract(user, name);
    assert.match(body, /code:\s*"RESOURCE_NOT_FOUND"/);
    assert.doesNotMatch(body, /DOCUMENT_PERMISSION_DENIED|permissionSource/);
  }
});


function testSheet(values) {
  return {
    getLastRow: () => values.length,
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) })
  };
}

test("el acceso académico falla cerrado cuando el ID del expediente tiene filas duplicadas", () => {
  const expRows = [
    ["ExpedienteID", "PersonaID", "CodigoInstitucional"],
    ["EXP-1", "PER-1", "COD-1"],
    ["EXP-1", "PER-2", "COD-2"]
  ];
  const context = {
    getVerifiedAcademicIdentity_: () => ({ authorized: true, role: "Estudiante", userId: "STU-1", institutionId: "INST-1" }),
    getStudentPersonIdForUser_: () => "PER-1",
    getVerifiedAcademicDepartmentScope_: () => { throw new Error("No debe continuar con un expediente ambiguo"); },
    assertResourceOwnershipForScope_: () => { throw new Error("No debe consultar ownership ambiguo"); }
  };
  vm.runInNewContext(extract(academic, "assertStudentExpedienteScopeAccess_"), context);
  const expSheet = testSheet(expRows);
  const result = context.assertStudentExpedienteScopeAccess_({}, {}, expSheet, expRows[1]);
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_REFERENCE_AMBIGUOUS");
});

test("la validación de responsabilidad no elige arbitrariamente entre expedientes de una persona", () => {
  const expRows = [
    ["ExpedienteID", "PersonaID", "CodigoInstitucional"],
    ["EXP-1", "PER-1", "STU-1"],
    ["EXP-2", "PER-1", "STU-1"]
  ];
  const context = {
    SPREADSHEET_ID: "SS-1",
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => name === "ExpedientesEstudiantes" ? testSheet(expRows) : null }) },
    getVerifiedAcademicIdentity_: () => ({ authorized: true, role: "Estudiante", userId: "STU-1", institutionId: "INST-1" }),
    getStudentPersonIdForUser_: () => "PER-1",
    assertStudentExpedienteScopeAccess_: () => { throw new Error("No debe elegir un expediente ambiguo"); }
  };
  vm.runInNewContext(extract(academic, "validateAcademicResponsibilityAndScopeAccess"), context);
  const result = context.validateAcademicResponsibilityAndScopeAccess({ estudianteId: "STU-1" });
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_REFERENCE_AMBIGUOUS");
});

test("la resolución de departamento rechaza asignaturas duplicadas", () => {
  const subjectSheet = testSheet([
    ["AsignaturaID", "DepartamentoID"],
    ["SUB-1", "DEP-A"],
    ["SUB-1", "DEP-B"]
  ]);
  const ss = { getSheetByName: name => name === "CatalogoAsignaturas" ? subjectSheet : null };
  const context = {};
  vm.runInNewContext(extract(academic, "resolveAcademicRequestDepartment_"), context);
  assert.equal(context.resolveAcademicRequestDepartment_(ss, "SUB-1"), "");
});

test("la resolución de departamento rechaza áreas curriculares ambiguas", () => {
  const subjectSheet = testSheet([
    ["AsignaturaID", "AreaAcademica"],
    ["SUB-2", "AREA-1"]
  ]);
  const areaSheet = testSheet([
    ["AreaID", "DepartamentoID"],
    ["AREA-1", "DEP-A"],
    ["AREA-1", "DEP-B"]
  ]);
  const ss = { getSheetByName: name => name === "CatalogoAsignaturas" ? subjectSheet : name === "AreasCurricularesExtensiones" ? areaSheet : null };
  const context = {};
  vm.runInNewContext(extract(academic, "resolveAcademicRequestDepartment_"), context);
  assert.equal(context.resolveAcademicRequestDepartment_(ss, "SUB-2"), "");
});

test("ownership fuera del departamento registra una denegación auditada sin permitir el recurso", () => {
  const ownership = testSheet([
    ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status"],
    ["OWN-1", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-B", "DEP-B", "ACTIVE"]
  ]);
  const events = [];
  const ss = { getSheetByName: name => name === "ResourceOwnership" ? ownership : null };
  const context = {
    SPREADSHEET_ID: "SS-1",
    getUserContextScope: () => ({ status: "success", userId: "USER-A", role: "Secretaria", institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false }),
    SpreadsheetApp: { openById: () => ss },
    logStructuredEvent: (...args) => events.push(args)
  };
  vm.runInNewContext(extract(user, "logDocumentPermissionDenial_") + "\n" + extract(user, "assertRecordOwnership"), context);
  const result = context.assertRecordOwnership({ expedienteId: "EXP-B" }, "EXPEDIENTE_ESTUDIANTE", "EXP-B", "READ");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(events.length, 1);
  assert.equal(events[0][0], "USER");
  assert.equal(events[0][3], "DOCUMENT_ACCESS_DENIED");
  assert.equal(events[0][5].documentId, "EXP-B");
  assert.equal(events[0][5].decisionCode, "RESOURCE_SCOPE_DENIED");
});
