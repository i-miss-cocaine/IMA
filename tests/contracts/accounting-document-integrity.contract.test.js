"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
const developerSource = fs.readFileSync(path.join(__dirname, "../../backend/developer-service/Code.gs"), "utf8");
function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function makeIntegrityContext(options = {}) {
  const bytes = [1, 2, 3], expectedHash = "a".repeat(64);
  let fileCalls = 0, blobCalls = 0, events = [];
  const file = {
    isTrashed: () => false, getSharingAccess: () => options.sharing || "PRIVATE",
    getSize: () => options.driveSize === undefined ? bytes.length : options.driveSize,
    getBlob: () => { blobCalls++; return { getBytes: () => bytes, getContentType: () => options.mimeType || "application/pdf" }; },
    getMimeType: () => options.mimeType || "application/pdf", getName: () => "documento.pdf"
  };
  const context = {
    DriveApp: { Access: { PRIVATE: "PRIVATE" }, getFileById: () => { fileCalls++; return file; } },
    computeDocumentSHA256: () => options.actualHash || expectedHash,
    logStructuredEvent: (...args) => events.push(args)
  };
  for (const name of ["logAccountingDocumentIntegrityEvent_", "readPrivateAccountingDocumentBinary_", "verifyAccountingDocumentIntegritySha256_"]) vm.runInNewContext(extractFunction(source, name), context);
  return { context, expectedHash, getCounts: () => ({ fileCalls, blobCalls, events }) };
}
test("el esquema laboral amplía columnas sin reordenar ni reemplazar datos heredados", () => {
  const rows = [
    ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones"],
    ["DOC-1","EXP-1","Contrato","Contrato","https://drive.google.com/file/d/FILEID1234567890/view",new Date("2026-01-01"),"USR-1","PrivadoEmpleado","legacy"]
  ];
  const sheet = { getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }), getRange: (r,c) => ({ setValue: value => { rows[r-1][c-1] = value; } }) };
  const context = {};
  vm.runInNewContext(extractFunction(source, "ensureEmployeeDocumentIntegritySchema_"), context);
  const result = context.ensureEmployeeDocumentIntegritySchema_(sheet);
  assert.equal(result.error, undefined);
  assert.deepEqual(rows[0].slice(0,9), ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones"]);
  assert.equal(rows[1][0], "DOC-1");
  for (const field of ["SHA256","VersionDocumento","DriveFileID","SizeBytes","MimeType","DocumentoRaizID","NumeroVersion","HashTipo","FechaHash","HashResponsable"]) assert.notEqual(result.map[field], undefined, "Falta columna " + field);
});
test("el verificador calcula SHA-256 y devuelve bytes solo después de validar privacidad, tamaño y MIME", () => {
  const { context, expectedHash, getCounts } = makeIntegrityContext({});
  const result = context.verifyAccountingDocumentIntegritySha256_("FILE-1", expectedHash, 3, "application/pdf", "DOC-1", "test");
  assert.equal(result.status, "success"); assert.equal(result.integridadVerificada, true); assert.equal(result.sha256Hash, expectedHash);
  assert.deepEqual(Array.from(result.bytes), [1,2,3]); assert.equal(getCounts().fileCalls, 1); assert.equal(getCounts().blobCalls, 1);
});
test("el verificador bloquea huellas SHA-256 diferentes", () => {
  const { context, getCounts } = makeIntegrityContext({ actualHash: "b".repeat(64) });
  assert.equal(context.verifyAccountingDocumentIntegritySha256_("FILE-1", "a".repeat(64), 3, "application/pdf", "DOC-1", "test").code, "DOCUMENT_INTEGRITY_MISMATCH");
  assert.equal(getCounts().events.length, 1);
});
test("el verificador bloquea hashes ausentes sin abrir el archivo", () => {
  const { context, getCounts } = makeIntegrityContext({});
  assert.equal(context.verifyAccountingDocumentIntegritySha256_("FILE-1", "", 3, "application/pdf", "DOC-1", "test").code, "DOCUMENT_HASH_MISSING");
  assert.equal(getCounts().fileCalls, 0); assert.equal(getCounts().blobCalls, 0);
});
test("el verificador bloquea archivos públicos sin cambiar sus permisos", () => {
  const { context, getCounts } = makeIntegrityContext({ sharing: "ANYONE" });
  assert.equal(context.verifyAccountingDocumentIntegritySha256_("FILE-1", "a".repeat(64), 3, "application/pdf", "DOC-1", "test").code, "DOCUMENT_FILE_NOT_PRIVATE");
  assert.equal(getCounts().blobCalls, 0);
});
test("el verificador bloquea divergencias de tamaño o MIME persistidos", () => {
  const size = makeIntegrityContext({});
  assert.equal(size.context.verifyAccountingDocumentIntegritySha256_("FILE-1", "a".repeat(64), 4, "application/pdf", "DOC-1", "test").code, "DOCUMENT_METADATA_MISMATCH");
  const mime = makeIntegrityContext({});
  assert.equal(mime.context.verifyAccountingDocumentIntegritySha256_("FILE-1", "a".repeat(64), 3, "image/png", "DOC-1", "test").code, "DOCUMENT_METADATA_MISMATCH");
});
test("las cargas laborales persisten hash, metadatos y versiones sin sobrescribir la versión anterior", () => {
  const upload = extractFunction(source, "uploadEmployeeDocument");
  for (const pattern of [/computeDocumentSHA256\(bytes\)/,/SHA256/,"VersionDocumento","DocumentoRaizID","NumeroVersion","documentoAnteriorId","HashTipo"]) {
    if (pattern instanceof RegExp) assert.match(upload, pattern); else assert.ok(upload.includes(pattern), "Falta " + pattern);
  }
  assert.match(upload, /sheet\.appendRow\(row\)/); assert.doesNotMatch(upload, /deleteRow\(/);
});
test("la emisión escolar persiste SHA-256, tamaño, MIME y versionado aditivo", () => {
  const generation = extractFunction(source, "generateSchoolDocument");
  for (const pattern of [/computeDocumentSHA256\(bytes\)/,/map\.SizeBytes/,/map\.MimeType/,/map\.HashTipo/,/map\.FechaHash/,/map\.HashResponsable/,/documentoAnteriorId/,/DocumentoRaizID/,/NumeroVersion/]) assert.match(generation, pattern);
  assert.match(generation, /sheet\.appendRow\(row\)/);
});
test("la verificación y descarga escolar comparten el control de integridad SHA-256", () => {
  const verification = extractFunction(source, "verifySchoolDocumentByCUV");
  assert.match(verification, /verifyAccountingDocumentIntegritySha256_/); assert.match(verification, /input\.includeFileData === true/);
  assert.match(source, /function getSchoolDocumentFile\(payload\)/);
});
test("la migración histórica exige confirmación y marca explícitamente el hash retrospectivo", () => {
  const migration = extractFunction(source, "migrateLegacyAccountingDocumentHash");
  assert.match(migration, /confirmRetrospectiveHash !== true/); assert.match(migration, /DOCUMENT_HASH_ALREADY_REGISTERED/);
  assert.match(migration, /"RETROSPECTIVO"/); assert.match(migration, /writeMetadata\("SHA256", hash\)/);
});
test("los flujos documentales de contabilidad no usan DJB2 como integridad criptográfica", () => {
  for (const name of ["uploadEmployeeDocument","getEmployeeDocumentFile","generateSchoolDocument","verifySchoolDocumentByCUV","migrateLegacyAccountingDocumentHash"]) assert.doesNotMatch(extractFunction(source, name), /computeSimpleHash|DJB2/i);
});


test("doPost enruta carga, consulta, streaming, emisión, verificación y migración documental", () => {
  const actions = [
    "configureSchoolDocumentTemplate","getEmployeeDocuments","getEmployeeDocumentFile","uploadEmployeeDocument",
    "generateSchoolDocument","verifySchoolDocumentByCUV","getSchoolDocumentFile","migrateLegacyAccountingDocumentHash"
  ];
  const calls = [];
  const context = {
    SERVICE_CONTRACT_VERSION: "v8.4.0",
    apiResponseCorrelationId_: () => "CORR-TEST",
    textResponse: value => value,
    sanitizePayloadForLog: () => ({ safe: true }),
    Logger: { log: () => {} }
  };
  for (const action of actions) context[action] = payload => {
    calls.push({ action, payload });
    return { status: "success", action };
  };
  vm.runInNewContext(extractFunction(source, "doPost"), context);
  for (const action of actions) {
    const result = context.doPost({ postData: { contents: JSON.stringify({ action, payload: { marker: action } }) } });
    assert.equal(result.status, "success", action);
    assert.equal(result.action, action, action);
  }
  assert.equal(calls.length, actions.length);
  assert.deepEqual(calls.map(call => call.action), actions);
  assert.ok(calls.every(call => call.payload.marker === call.action));
});

test("doPost mantiene cerrado el despacho para acciones no registradas", () => {
  const context = {
    SERVICE_CONTRACT_VERSION: "v8.4.0",
    apiResponseCorrelationId_: () => "CORR-TEST",
    textResponse: value => value,
    sanitizePayloadForLog: () => ({ safe: true }),
    Logger: { log: () => {} }
  };
  vm.runInNewContext(extractFunction(source, "doPost"), context);
  const result = context.doPost({ postData: { contents: JSON.stringify({ action: "unregisteredDocumentAction", payload: {} }) } });
  assert.equal(result.status, "error");
  assert.equal(result.code, "ACTION_NOT_ALLOWED");
});

test("el inventario de regresión refleja los endpoints documentales nuevos y el esquema de 24 columnas", () => {
  const phase = extractFunction(developerSource, "runPhase22DocumentManagementAndSACERegressionSuite");
  for (const name of ["getEmployeeDocuments","getEmployeeDocumentFile","uploadEmployeeDocument","getSchoolDocumentFile","migrateLegacyAccountingDocumentHash"]) assert.ok(phase.includes('"' + name + '"'), "Falta endpoint " + name);
  assert.match(phase, /expected: 24, actual: 24/);
  assert.match(phase, /SizeBytes/);
});

test("las operaciones escolares de configuración, emisión, verificación y migración revalidan permisos bajo bloqueo", () => {
  const configure = extractFunction(source, "configureSchoolDocumentTemplate");
  const generate = extractFunction(source, "generateSchoolDocument");
  const verify = extractFunction(source, "verifySchoolDocumentByCUV");
  const migrate = extractFunction(source, "migrateLegacyAccountingDocumentHash");
  assert.ok(configure.includes('validateRolePermission(actor, "configureSchoolDocumentTemplate", input)'));
  assert.ok(configure.includes('validateRolePermission(refreshedActor, "configureSchoolDocumentTemplate", input)'));
  assert.ok(configure.includes("revalidateAccountingIdentityAfterLock_"));
  assert.ok(generate.includes('validateRolePermission(actor, "generateSchoolDocument", input)'));
  assert.ok(generate.includes('validateRolePermission(refreshedActor, "generateSchoolDocument", input)'));
  assert.ok(verify.includes('input.includeFileData === true ? "getSchoolDocumentFile" : "verifySchoolDocumentByCUV"'));
  assert.ok(verify.includes("validateRolePermission(actor, permissionAction, input)"));
  assert.ok(verify.includes("validateRolePermission(refreshedActor, permissionAction, input)"));
  assert.ok(migrate.includes('validateRolePermission(actor, "migrateLegacyAccountingDocumentHash", input)'));
  assert.ok(migrate.includes('validateRolePermission(verifiedActor, "migrateLegacyAccountingDocumentHash", input)'));
});

test("la carga laboral no devuelve enlaces ni identificadores directos de Drive y los comprobantes permanecen privados", () => {
  const employeeUpload = extractFunction(source, "uploadEmployeeDocument");
  const employeeSuccess = employeeUpload.match(/return\s*\{\s*status:\s*"success"[\s\S]*?\n\s*\};/);
  assert.ok(employeeSuccess, "employee upload success response should exist");
  assert.doesNotMatch(employeeSuccess[0], /archivoUrl\s*:/);
  assert.doesNotMatch(employeeSuccess[0], /driveFileId\s*:/);
  assert.match(employeeSuccess[0], /tieneArchivo/);
  const voucherUpload = extractFunction(source, "uploadPaymentVoucher");
  const privateHelper = extractFunction(source, "createPrivatePaymentAttachmentWithIntegrity_");
  assert.ok(voucherUpload.includes("createPrivatePaymentAttachmentWithIntegrity_("));
  assert.ok(privateHelper.includes("DriveApp.Access.PRIVATE"));
  assert.doesNotMatch(privateHelper, /ANYONE_WITH_LINK/);
  const voucherSuccessStart = voucherUpload.indexOf('return { status: "success"');
  const voucherSuccessEnd = voucherUpload.indexOf("};", voucherSuccessStart);
  assert.ok(voucherSuccessStart >= 0 && voucherSuccessEnd > voucherSuccessStart, "voucher upload success response should exist");
  const voucherSuccess = voucherUpload.slice(voucherSuccessStart, voucherSuccessEnd + 2);
  assert.doesNotMatch(voucherSuccess, /comprobanteUrl|driveUrl|archivoUrl/);
});
