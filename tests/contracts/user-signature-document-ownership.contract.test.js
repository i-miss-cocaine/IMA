"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeSheet(rows) {
  const values = rows.map(row => row.slice());
  return {
    getLastRow: () => values.length,
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) })
  };
}
function makeContext(options = {}) {
  const bytes = [37, 80, 68, 70, 45, 49, 46, 55];
  const hash = "a".repeat(64);
  const documentRows = options.documentRows || [
    ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones"],
    ["DOC-LAB-1","EXP-LAB-1","Contrato","Contrato laboral","https://drive.google.com/file/d/FILE-LAB-123456789012/view","2026-01-01","EMP-1","PrivadoEmpleado",""]
  ];
  const employeeRows = options.employeeRows || [
    ["ExpedienteID","UserId"],
    ["EXP-LAB-1","EMP-1"]
  ];
  const ownershipRows = options.ownershipRows || [
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],
    ["OWN-1","INST-1","EXPEDIENTE_LABORAL","EXP-LAB-1","DEP-A","ACTIVE"]
  ];
  const file = options.file || {
    isTrashed: () => false,
    getSharingAccess: () => "PRIVATE",
    getName: () => "contrato.pdf",
    getBlob: () => ({ getBytes: () => bytes.slice() })
  };
  const sheets = {
    DocumentosEstudiante: makeSheet([["DocumentoID","ExpedienteID","SolicitudID","Tipo","NombreArchivo","DriveFileID","Estado","Fecha","x","x","x","x","x","Version","SHA256"]]),
    DocumentosEscolaresEmitidos: makeSheet([["DocumentoID"]]),
    DocumentosLaborales: makeSheet(documentRows),
    ExpedientesLaborales: makeSheet(employeeRows),
    ResourceOwnership: makeSheet(ownershipRows)
  };
  const stats = { ownershipCalls: [], fileReads: 0 };
  const context = {
    getUserVerifiedRole: payload => {
      payload._verifiedUserId = "DIR-1";
      return options.role || "Director";
    },
    getIdentityInstitutionId_: () => "INST-1",
    getUserContextScope: () => ({
      status: "success", userId: "DIR-1", role: options.role || "Director",
      institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false
    }),
    assertRecordOwnership: (payload, resourceType, resourceId, operation) => {
      stats.ownershipCalls.push({ resourceType, resourceId, operation });
      return options.ownershipDenied
        ? { authorized: false, code: "RESOURCE_SCOPE_DENIED" }
        : { authorized: true, institutionId: "INST-1", departmentId: "DEP-A" };
    },
    SpreadsheetApp: {
      openById: () => ({ getSheetByName: name => sheets[name] || null })
    },
    DriveApp: {
      Access: { PRIVATE: "PRIVATE" },
      getFileById: id => {
        stats.fileReads++;
        assert.equal(id, "FILE-LAB-123456789012");
        return file;
      }
    },
    Utilities: { base64Encode: () => "JVBERi0xLjc=" },
    validateFileBinaryIntegrity: (encoded, name, config) => {
      assert.equal(name, "contrato.pdf");
      assert.equal(config.maxSizeBytes, 10 * 1024 * 1024);
      assert.deepEqual(Array.from(config.allowedExtensions), [".pdf"]);
      return { valid: true, detectedFormat: "pdf", byteLength: bytes.length };
    },
    computeDocumentSHA256: input => {
      assert.equal(input.length, bytes.length);
      return hash;
    }
  };
  vm.runInNewContext(extractFunction("assertAdvancedSignatureDocumentScope_"), context);
  context.__testSheets = sheets;
  return { context, sheets, stats, hash };
}
function contextSpreadsheetFor(context) {
  return { getSheetByName: name => context.__testSheets[name] || null };
}
function payload() {
  return { _verifiedUserId: "DIR-1", documentoId: "DOC-LAB-1" };
}

test("resuelve un documento laboral mediante expediente y ownership departamental", () => {
  const { context, stats, hash } = makeContext();
  const result = context.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(context), "DOC-LAB-1", "", "READ");
  assert.equal(result.authorized, true);
  assert.equal(result.documentSource, "DOCUMENTO_LABORAL");
  assert.equal(result.expedienteId, "EXP-LAB-1");
  assert.equal(result.solicitudId, "EMP:EXP-LAB-1");
  assert.equal(result.employeeUserId, "EMP-1");
  assert.equal(result.departmentId, "DEP-A");
  assert.equal(result.documentVersion, "sha256:" + hash);
  assert.equal(result.storedDocumentHash, hash);
  assert.equal(stats.ownershipCalls.length, 1);
  assert.equal(stats.ownershipCalls[0].resourceType, "EXPEDIENTE_LABORAL");
  assert.equal(stats.ownershipCalls[0].resourceId, "EXP-LAB-1");
});

test("deniega un propietario fuera de ámbito y una solicitud ajena antes de abrir Drive", () => {
  const { context, stats } = makeContext({ ownershipDenied: true });
  const denied = context.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(context), "DOC-LAB-1", "", "READ");
  assert.equal(denied.authorized, false);
  assert.equal(denied.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(stats.fileReads, 0);

  const { context: second, stats: secondStats } = makeContext();
  const mismatched = second.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(second), "DOC-LAB-1", "SOL-OTHER", "READ");
  assert.equal(mismatched.authorized, false);
  assert.equal(mismatched.code, "RESOURCE_NOT_FOUND");
  assert.equal(secondStats.fileReads, 0);
});

test("deniega IDs ambiguos y expedientes laborales duplicados", () => {
  const duplicateDocuments = [
    ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones"],
    ["DOC-LAB-1","EXP-LAB-1","Contrato","Contrato 1","https://drive.google.com/file/d/FILE-LAB-123456789012/view","","","PrivadoEmpleado",""],
    ["DOC-LAB-1","EXP-LAB-1","Contrato","Contrato 2","https://drive.google.com/file/d/FILE-LAB-123456789012/view","","","PrivadoEmpleado",""]
  ];
  const { context, stats } = makeContext({ documentRows: duplicateDocuments });
  const result = context.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(context), "DOC-LAB-1", "", "READ");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_OWNERSHIP_AMBIGUOUS");
  assert.equal(stats.fileReads, 0);

  const duplicateEmployees = [
    ["ExpedienteID","UserId"],
    ["EXP-LAB-1","EMP-1"],
    ["EXP-LAB-1","EMP-2"]
  ];
  const { context: second, stats: secondStats } = makeContext({ employeeRows: duplicateEmployees });
  const unresolved = second.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(second), "DOC-LAB-1", "", "READ");
  assert.equal(unresolved.authorized, false);
  assert.equal(unresolved.code, "RESOURCE_OWNER_AMBIGUOUS");
  assert.equal(secondStats.fileReads, 0);
});

test("requiere archivo privado, PDF válido y bytes no vacíos", () => {
  const publicFile = {
    isTrashed: () => false, getSharingAccess: () => "ANYONE",
    getName: () => "contrato.pdf", getBlob: () => ({ getBytes: () => [37,80,68,70] })
  };
  const { context, stats } = makeContext({ file: publicFile });
  const result = context.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(context), "DOC-LAB-1", "", "READ");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "DOCUMENT_FILE_NOT_PRIVATE");
  assert.equal(stats.fileReads, 1);

  const imageFile = {
    isTrashed: () => false, getSharingAccess: () => "PRIVATE",
    getName: () => "contrato.png", getBlob: () => ({ getBytes: () => [1,2,3] })
  };
  const { context: imageContext } = makeContext({ file: imageFile });
  const imageResult = imageContext.assertAdvancedSignatureDocumentScope_(payload(), contextSpreadsheetFor(imageContext), "DOC-LAB-1", "", "READ");
  assert.equal(imageResult.authorized, false);
  assert.equal(imageResult.code, "SIGNATURE_DOCUMENT_MUST_BE_PDF");
});
