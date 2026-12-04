"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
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
