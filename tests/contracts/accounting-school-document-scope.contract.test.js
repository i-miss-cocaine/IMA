"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function makeScopeContext(options) {
  const settings = options || {}, calls = [];
  const context = {
    getVerifiedAccountingDepartmentScope_: () => settings.scope || {
      valid: true, institutionId: "INST-1", institutionWide: false, departmentIds: ["DEP-A"]
    },
    assertMonthlyChargeStudentOwnership_: (ss, scope, ids, operation) => {
      calls.push({ ids: Array.from(ids), operation: operation });
      if (settings.ownershipError) throw new Error(settings.ownershipError);
      return true;
    },
    getAccountingPersonIdForUser_: () => settings.personId || "PERSON-1"
  };
  vm.runInNewContext(
    extractFunction(source, "assertSchoolDocumentAdmissionLink_") + "\n" +
    extractFunction(source, "assertSchoolDocumentTargetScope_"),
    context
  );
  return { context, calls };
}

test("documento escolar de estudiante exige ownership WRITE en el departamento", () => {
  const { context, calls } = makeScopeContext({});
  const result = context.assertSchoolDocumentTargetScope_({}, {}, {
    authorized: true, userId: "DIR-1", institutionId: "INST-1"
  }, "STUDENT-1", "", "WRITE");
  assert.equal(result.authorized, true);
  assert.equal(result.accessType, "DEPARTMENT");
  assert.deepEqual(calls, [{ ids: ["STUDENT-1"], operation: "WRITE" }]);
});

test("documento escolar rechaza estudiante fuera del departamento", () => {
  const { context, calls } = makeScopeContext({ ownershipError: "RESOURCE_SCOPE_DENIED" });
  const result = context.assertSchoolDocumentTargetScope_({}, {}, {
    authorized: true, userId: "DIR-1", institutionId: "INST-1"
  }, "STUDENT-2", "", "WRITE");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(calls.length, 1);
});

test("documento genérico requiere ámbito institucional amplio", () => {
  const { context, calls } = makeScopeContext({});
  const denied = context.assertSchoolDocumentTargetScope_({}, {}, {
    authorized: true, userId: "DIR-1", institutionId: "INST-1"
  }, "GENERICO", "", "WRITE");
  assert.equal(denied.authorized, false);
  assert.equal(denied.code, "INSTITUTION_WIDE_SCOPE_REQUIRED");
  const wide = makeScopeContext({ scope: {
    valid: true, institutionId: "INST-1", institutionWide: true, departmentIds: []
  } });
  const allowed = wide.context.assertSchoolDocumentTargetScope_({}, {}, {
    authorized: true, userId: "DIR-1", institutionId: "INST-1"
  }, "GENERICO", "", "WRITE");
  assert.equal(allowed.authorized, true);
  assert.equal(allowed.accessType, "INSTITUTION");
  assert.equal(calls.length, 0);
});

test("documento escolar rechaza ámbito de otra institución y operación desconocida", () => {
  const { context } = makeScopeContext({ scope: {
    valid: true, institutionId: "INST-2", institutionWide: true, departmentIds: []
  } });
  const actor = { authorized: true, userId: "DIR-1", institutionId: "INST-1" };
  assert.equal(context.assertSchoolDocumentTargetScope_({}, {}, actor, "STUDENT-1", "", "WRITE").authorized, false);
  assert.equal(context.assertSchoolDocumentTargetScope_({}, {}, actor, "STUDENT-1", "", "DELETE").code, "RESOURCE_OPERATION_INVALID");
});

test("solicitud de admisión asociada debe pertenecer al mismo expediente del estudiante", () => {
  const { context } = makeScopeContext({});
  const sheets = {
    ExpedientesEstudiantes: { getDataRange: () => ({ getValues: () => [
      ["ExpedienteID", "PersonaID"], ["EXP-1", "PERSON-1"]
    ] }) },
    SolicitudesAdmision: { getDataRange: () => ({ getValues: () => [
      ["SolicitudID", "ExpedienteID"], ["SOL-1", "EXP-1"], ["SOL-2", "EXP-2"]
    ] }) }
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const ok = context.assertSchoolDocumentAdmissionLink_(ss, "STUDENT-1", "SOL-1");
  const denied = context.assertSchoolDocumentAdmissionLink_(ss, "STUDENT-1", "SOL-2");
  assert.equal(ok.authorized, true);
  assert.equal(ok.expedienteId, "EXP-1");
  assert.equal(denied.authorized, false);
  assert.equal(denied.code, "RESOURCE_SCOPE_DENIED");
});

test("emisión no llega a Drive ni obtiene lock si el target no está autorizado", () => {
  let lockCalls = 0, driveCalls = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => ({ authorized: true, userId: "DIR-1", role: "Director", institutionId: "INST-1" }),
    validateRolePermission: () => ({ authorized: true }),
    assertSchoolDocumentTargetScope_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    SpreadsheetApp: { openById: () => ({}) },
    LockService: { getScriptLock: () => ({ tryLock: () => { lockCalls++; return true; }, releaseLock: () => {} }) },
    DriveApp: { getRootFolder: () => { driveCalls++; throw new Error("No debe acceder a Drive"); } }
  };
  vm.runInNewContext(extractFunction(source, "generateSchoolDocument"), context);
  assert.throws(() => context.generateSchoolDocument({ plantillaId: "TPL-1", estudianteUserId: "STUDENT-2" }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(lockCalls, 0);
  assert.equal(driveCalls, 0);
});

test("CUV verifica integridad sin exponer identidad, datos personales ni tokens de firmantes", () => {
  const hash = "a".repeat(64);
  const rows = [
    ["DocumentoID","PlantillaID","EstudianteUserId","SolicitanteUserId","DatosJSON","EstadoDoc","CodigoVerificacion","DriveFileID","DriveURL","FechaEmision","Observaciones","VersionPlantilla","Correlativo","NumeroCorrelativo","SHA256","VersionDocumento","SolicitudID"],
    ["DOC-1","TPL-1","STUDENT-1","DIR-1",JSON.stringify({nombre:"Persona privada"}),"issued","CUV-2026-123456","FILE-1","","2026-01-01","nota privada","1.0",1,"2026-000001",hash,"DOC-1:1.0",""]
  ];
  const signatures = [
    ["FirmaID","SolicitudID","DocumentoID","FirmanteID","RolFirmante","TipoFirma","TokenVerificacion","FechaFirma","IpOrigen","DocumentoHash","SignatureHash","VersionDocumento","Metodo","TransaccionID"],
    ["SIG-1","","DOC-1","SIGNER-1","Director","Conformidad","TOKEN-SECRET","2026-01-02","127.0.0.1",hash,"b".repeat(64),"DOC-1:1.0","SESION","TX-1"]
  ];
  const actor = { authorized: true, userId: "DIR-1", role: "Director", institutionId: "INST-1" };
  let driveCalls = 0, auditCalls = 0, lockCalls = 0, refreshCalls = 0, releaseCalls = 0;
  const sheets = {
    DocumentosEscolaresEmitidos: { getDataRange: () => ({ getValues: () => rows }) },
    FirmasConformidades: { getLastRow: () => 2, getDataRange: () => ({ getValues: () => signatures }) }
  };
  const file = { isTrashed: () => false, getSharingAccess: () => "PRIVATE", getSize: () => 3, getBlob: () => ({ getBytes: () => [1,2,3], getContentType: () => "application/pdf" }), getMimeType: () => "application/pdf", getName: () => "documento.pdf" };
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => actor,
    validateRolePermission: () => ({ authorized: true }),
    revalidateAccountingIdentityAfterLock_: (input, initialActor) => { refreshCalls++; return initialActor; },
    assertSchoolDocumentTargetScope_: () => ({ authorized: true, scope: { institutionId: "INST-1" } }),
    LockService: { getScriptLock: () => ({ tryLock: () => { lockCalls++; return true; }, releaseLock: () => { releaseCalls++; } }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    DriveApp: { Access: { PRIVATE: "PRIVATE" }, getFileById: () => { driveCalls++; return file; } },
    Utilities: { base64Encode: () => "AQID" },
    validateFileBinaryIntegrity: () => ({ valid: true, detectedFormat: "pdf" }),
    computeDocumentSHA256: () => hash,
    logStructuredEvent: () => { auditCalls++; }
  };
  for (const name of ["logAccountingDocumentIntegrityEvent_","readPrivateAccountingDocumentBinary_","verifyAccountingDocumentIntegritySha256_","verifySchoolDocumentByCUV"]) vm.runInNewContext(extractFunction(source, name), context);
  const result = context.verifySchoolDocumentByCUV({ cuv: "CUV-2026-123456" });
  assert.equal(result.status, "success");
  assert.equal(result.documento.integridadVerificada, true);
  assert.equal(result.certificadoAuditoria.totalFirmantes, 1);
  assert.equal(driveCalls, 1);
  assert.equal(auditCalls, 1);
  assert.equal(lockCalls, 1);
  assert.equal(refreshCalls, 1);
  assert.equal(releaseCalls, 1);
  for (const key of ["targetEntityId","solicitanteUserId","datosJSON","driveFileId","driveUrl","observaciones"]) {
    assert.equal(Object.prototype.hasOwnProperty.call(result.documento, key), false);
  }
  assert.equal(JSON.stringify(result).includes("TOKEN-SECRET"), false);
  assert.equal(JSON.stringify(result).includes("SIGNER-1"), false);
  assert.equal(JSON.stringify(result).includes("127.0.0.1"), false);
});

test("CUV fuera del ámbito se oculta como no encontrado y no accede a Drive", () => {
  const actor = { authorized: true, userId: "DIR-2", role: "Director", institutionId: "INST-1" };
  let driveCalls = 0, lockCalls = 0, refreshCalls = 0, releaseCalls = 0;
  const rows = [
    ["DocumentoID","PlantillaID","EstudianteUserId","SolicitanteUserId","DatosJSON","EstadoDoc","CodigoVerificacion","DriveFileID","DriveURL","FechaEmision","Observaciones","VersionPlantilla","Correlativo","NumeroCorrelativo","SHA256","VersionDocumento","SolicitudID"],
    ["DOC-1","TPL-1","STUDENT-1","DIR-1","{}","issued","CUV-2026-123456","FILE-1","","2026-01-01","","1.0",1,"2026-000001","a".repeat(64),"DOC-1:1.0",""]
  ];
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => actor,
    validateRolePermission: () => ({ authorized: true }),
    revalidateAccountingIdentityAfterLock_: (input, initialActor) => { refreshCalls++; return initialActor; },
    assertSchoolDocumentTargetScope_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    LockService: { getScriptLock: () => ({ tryLock: () => { lockCalls++; return true; }, releaseLock: () => { releaseCalls++; } }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => name === "DocumentosEscolaresEmitidos" ? { getDataRange: () => ({ getValues: () => rows }) } : null }) },
    DriveApp: { getFileById: () => { driveCalls++; throw new Error("No debe acceder a Drive"); } }
  };
  vm.runInNewContext(extractFunction(source, "verifySchoolDocumentByCUV"), context);
  const result = context.verifySchoolDocumentByCUV({ cuv: "CUV-2026-123456" });
  assert.equal(result.status, "not_found");
  assert.equal(driveCalls, 0);
  assert.equal(lockCalls, 1);
  assert.equal(refreshCalls, 1);
  assert.equal(releaseCalls, 1);
});

test("CUV no abre Sheets ni Drive cuando no puede adquirir el lock", () => {
  let spreadsheetCalls = 0, driveCalls = 0, refreshCalls = 0;
  const context = {
    getVerifiedAccountingIdentity_: () => ({ authorized: true, userId: "DIR-1", role: "Director", institutionId: "INST-1" }),
    validateRolePermission: () => ({ authorized: true }),
    revalidateAccountingIdentityAfterLock_: () => { refreshCalls++; throw new Error("No debe revalidar sin lock"); },
    LockService: { getScriptLock: () => ({ tryLock: () => false, releaseLock: () => { throw new Error("No debe liberar un lock no adquirido"); } }) },
    SpreadsheetApp: { openById: () => { spreadsheetCalls++; throw new Error("No debe abrir Sheets"); } },
    DriveApp: { getFileById: () => { driveCalls++; throw new Error("No debe acceder a Drive"); } }
  };
  vm.runInNewContext(extractFunction(source, "verifySchoolDocumentByCUV"), context);
  const result = context.verifySchoolDocumentByCUV({ cuv: "CUV-2026-123456" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "LOCK_TIMEOUT");
  assert.equal(spreadsheetCalls, 0);
  assert.equal(driveCalls, 0);
  assert.equal(refreshCalls, 0);
});
