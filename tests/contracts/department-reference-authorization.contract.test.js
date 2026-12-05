"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function run(source, names, context) {
  vm.runInNewContext(names.map(name => extractFunction(source, name)).join("\n"), context);
  return context;
}
const vm = require("node:vm");
const userSource = read("backend/user-service/Code.gs");
const accountingSource = read("backend/accounting-service/Code.gs");
const academicSource = read("backend/academic-service/Code.gs");

test("USER autoriza la lectura de referencias solo con el permiso dinámico y la identidad verificada", () => {
  const context = {
    PUBLIC_ACTIONS: [],
    getUserVerifiedRole(payload) { payload._verifiedUserId = "U-1"; return payload.role; },
    getDynamicPermissionsForRole: (role, action) => role === "Importador" && action === "authorizeDepartmentReferenceRead"
  };
  run(userSource, ["validateRolePermission"], context);
  assert.equal(context.validateRolePermission("authorizeDepartmentReferenceRead", { role: "Importador" }).authorized, true);
  assert.equal(context.validateRolePermission("authorizeDepartmentReferenceRead", { role: "Auditor" }).authorized, false);
  assert.equal(context.validateRolePermission("authorizeDepartmentReferenceRead", { role: "Importador" }).userId, "U-1");
});

test("la auditoría de migración filtra por departamentos del Auditor sin POST a USER", () => {
  const headers = ["RunId","InstitutionID","NombreArchivo","HashSHA256","PreviewHash","SistemaOrigen",
    "TipoEntidad","DestinoModulo","ActorUserId","Fecha","Estado","RegistrosEscritos","CorrelationId","DepartmentIDs"];
  const rows = [
    headers,
    ["RUN-A","INST-1","a.xlsx","a".repeat(64),"p","SRC","empleado","ACCOUNTING","U-1",new Date("2026-01-01"),"SUCCESS",1,"C-A",'["DEP-A"]'],
    ["RUN-B","INST-1","b.xlsx","b".repeat(64),"p","SRC","empleado","ACCOUNTING","U-2",new Date("2026-01-02"),"SUCCESS",1,"C-B",'["DEP-B"]'],
    ["RUN-MIXED","INST-1","mixed.xlsx","d".repeat(64),"p","SRC","empleado","ACCOUNTING","U-4",new Date("2026-01-03"),"SUCCESS",2,"C-M",'["DEP-A","DEP-B"]'],
    ["RUN-C","INST-2","c.xlsx","c".repeat(64),"p","SRC","empleado","ACCOUNTING","U-3",new Date("2026-01-04"),"SUCCESS",1,"C-C",'["DEP-A"]']
  ];
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => ({ authorized:true, userId:"U-AUD", role:"Auditor", institutionId:"INST-1" }),
    accountingHasRolePermission_: () => true,
    getVerifiedAccountingDepartmentScope_: () => ({ valid:true, institutionWide:false, departmentIds:["DEP-A"] }),
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => ({ getDataRange: () => ({ getValues: () => rows }) }) }) }
  };
  run(accountingSource, ["getAccountingMigrationFileAudit"], context);
  const result = context.getAccountingMigrationFileAudit({ sessionToken:"SESSION" });
  assert.equal(result.status, "success");
  assert.equal(result.total, 1);
  assert.equal(result.data[0].runId, "RUN-A");
  assert.deepEqual(JSON.parse(JSON.stringify(result.data[0].departmentIds)), ["DEP-A"]);
});

test("el escritor migra el esquema de auditoría legado y guarda los departamentos del preflight", () => {
  const legacyHeaders = ["RunId","InstitutionID","NombreArchivo","HashSHA256","PreviewHash","SistemaOrigen",
    "TipoEntidad","DestinoModulo","ActorUserId","Fecha","Estado","RegistrosEscritos","CorrelationId"];
  const sheetRows = [legacyHeaders.slice()];
  const sheet = {
    getDataRange: () => ({ getValues: () => sheetRows.map(row => row.slice()) }),
    getLastRow: () => sheetRows.length,
    getRange: (row, col, numRows, numCols) => ({ setValues(values) {
      sheetRows[row - 1] = values[0].slice();
    }})
    ,
    appendRow: row => sheetRows.push(row.slice())
  };
  const context = {
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    getOrCreateSheet: () => sheet
  };
  run(accountingSource, ["appendAccountingMigrationFileHashAudit_"], context);
  context.appendAccountingMigrationFileHashAudit_({}, { nombreArchivo:"a.xlsx", sistemaOrigen:"SRC", tipoEntidad:"empleado",
    destinoModulo:"ACCOUNTING", correlationId:"C-1" }, { fileHash:"a".repeat(64), previewHash:"P-1", runId:"RUN-1",
    departamentosDestino:["DEP-B","DEP-A"] }, { institutionId:"INST-1", userId:"U-1" }, "SUCCESS", 2);
  assert.equal(sheetRows[0][13], "DepartmentIDs");
  assert.equal(sheetRows[1][13], '["DEP-A","DEP-B"]');
});

test("getAccountingMigrationFileAudit reutiliza identidad y exige alcance institucional local", () => {
  const payload = { sessionToken: "SESSION" };
  const actor = { authorized: true, userId: "U-AUD", role: "Auditor", institutionId: "INST-1" };
  let identityCalls = 0, receivedPayload = null, permissionCalls = 0, scopeCalls = 0, institutionWide = true;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_(input) { identityCalls++; receivedPayload = input; return actor; },
    accountingHasRolePermission_() { permissionCalls++; return true; },
    getVerifiedAccountingDepartmentScope_() { scopeCalls++; return { valid: true, institutionWide }; },
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => null }) }
  };
  run(accountingSource, ["getAccountingMigrationFileAudit"], context);
  const result = context.getAccountingMigrationFileAudit(payload);
  assert.equal(result.status, "success");
  assert.equal(identityCalls, 1);
  assert.strictEqual(receivedPayload, payload);
  assert.equal(permissionCalls, 1);
  assert.equal(scopeCalls, 1);
  institutionWide = false;
  const denied = context.getAccountingMigrationFileAudit({ sessionToken: "SESSION-2" });
  assert.equal(denied.status, "error");
  assert.equal(denied.code, "INSTITUTION_SCOPE_DENIED");
  assert.equal(scopeCalls, 2);
  const helper = extractFunction(accountingSource, "getAccountingMigrationFileAudit");
  assert.doesNotMatch(helper, /requestAccountingUserAuthorization_|accountingHasInstitutionalAuditReadPermission_|getVerifiedAccountingIdentity_\(\s*\{/);
});

test("ACCOUNTING mantiene Auditor en solo lectura aunque la matriz dinámica conceda mutaciones", () => {
  const context = {
    ROLE_PERMISSIONS: { Auditor: ["getAccountingMigrationFileAudit"] },
    getDynamicPermissionsForRole: () => true,
    accountingHasRolePermission_: () => true
  };
  run(accountingSource, ["validateRolePermission"], context);
  const actor = { authorized: true, userId: "U-AUD", role: "Auditor", institutionId: "INST-1" };
  assert.equal(context.validateRolePermission(actor, "getAccountingMigrationFileAudit").authorized, true);
  for (const action of ["approvePurchaseOrder", "deletePurchaseOrder", "manageAssetItem", "saveBudgetPlan"]) {
    const decision = context.validateRolePermission(actor, action);
    assert.equal(decision.authorized, false, action + " no debe estar disponible para Auditor");
    assert.equal(decision.code, "ROLE_NOT_ALLOWED");
  }
});

test("ACCOUNTING evalúa referencias con ownership, política y concesiones locales sin consultar USER", () => {
  const helper = extractFunction(accountingSource, "authorizeAccountingDepartmentReferenceRead_");
  assert.match(helper, /getVerifiedAccountingIdentity_/);
  assert.match(helper, /getLocalDepartmentReferenceOwner_/);
  assert.match(helper, /getLocalDepartmentReferencePolicy_/);
  assert.match(helper, /getLocalDepartmentReferenceGrants_/);
  assert.match(helper, /appendLocalDepartmentReferenceAuditEvent_/);
  assert.doesNotMatch(helper, /requestAccountingUserAuthorization_|UrlFetchApp|fetch\(/);
  assert.doesNotMatch(helper, /HMAC|secret|ScriptProperties/);
});

test("USER ya no acepta sobres HMAC para autorizar referencias departamentales", () => {
  assert.doesNotMatch(userSource, /IMA_DEPARTMENT_REFERENCE_HMAC_SECRET|verifyDepartmentReferenceEnvelope_|handleTrustedDepartmentReferenceEnvelope_/);
  const doPost = extractFunction(userSource, "doPost");
  assert.doesNotMatch(doPost, /handleTrustedDepartmentReferenceEnvelope_/);
  assert.match(doPost, /case "authorizeDepartmentReferenceRead": result = authorizeDepartmentReferenceRead\(payload\); break;/);
  const permission = extractFunction(userSource, "validateRolePermission");
  assert.match(permission, /action === "authorizeDepartmentReferenceRead"/);
  assert.match(permission, /authorizeDepartmentReferenceRead/);
});


test("getEmployeeDocuments entrega solo metadatos expresamente aprobados para una referencia interdepartamental", () => {
  const employeeValues = [
    ["ExpedienteID", "UserId"],
    ["EXP-1", "U-OWNER"]
  ];
  const documentValues = [
    ["DocumentoID", "ExpedienteID", "CategoriaDoc", "TituloDocumento", "ArchivoUrl", "FechaCarga", "CargadoPor", "EstadoVisibilidad", "Observaciones"],
    ["DOC-1", "EXP-1", "Contrato", "Contrato privado", "https://drive.google.com/file/d/FILE-PRIVATE", "2026-01-01", "U-OWNER", "Privado", "Nota privada"]
  ];
  const ownershipValues = [
    ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"]
  ];
  const sheets = {
    ExpedientesLaborales: { getDataRange: () => ({ getValues: () => employeeValues }) },
    DocumentosLaborales: { getDataRange: () => ({ getValues: () => documentValues }) },
    ResourceOwnership: { getDataRange: () => ({ getValues: () => ownershipValues }) }
  };
  let scopeCalls = 0, referenceCalls = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => ({ authorized: true, userId: "U-READER", role: "Director", institutionId: "INST-1" }),
    assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    getDynamicPermissionsForRole: () => true,
    getVerifiedAccountingDepartmentScope_: () => {
      scopeCalls++;
      return { valid: true, institutionId: "INST-1", departmentIds: ["DEP-READER"], institutionWide: false };
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    assertEmployeeExpedienteScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    authorizeAccountingDepartmentReferenceRead_: (payload, resourceId, fields, documentIds) => {
      referenceCalls++;
      assert.equal(resourceId, "EXP-1");
      assert.deepEqual(fields, ["categoriaDoc"]);
      assert.deepEqual(documentIds, ["DOC-1"]);
      return { status: "success", authorized: true, approvedFields: ["categoriaDoc"],
        approvedDocumentIds: ["DOC-1"], grantId: "DRG-1", auditEventId: "LOG-1" };
    }
  };
  run(accountingSource, ["normalizeVacationRole_", "validateRolePermission", "getEmployeeDocuments"], context);
  const result = context.getEmployeeDocuments({
    sessionToken: "SESSION", expedienteId: "EXP-1", activeDepartmentId: "DEP-READER",
    referenceRequestedFields: ["categoriaDoc"], referenceDocumentIds: ["DOC-1"]
  });
  assert.equal(result.status, "success");
  assert.equal(result.referenceOnly, true);
  assert.equal(result.authorizationMode, "DEPARTMENT_REFERENCE_GRANT");
  assert.equal(result.documentos.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(result.documentos[0])), {
    documentoId: "DOC-1", categoriaDoc: "Contrato"
  });
  assert.equal(Object.prototype.hasOwnProperty.call(result.documentos[0], "tituloDocumento"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(result.documentos[0], "archivoUrl"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(result.documentos[0], "observaciones"), false);
  assert.equal(scopeCalls, 1);
  assert.equal(referenceCalls, 1);
});


test("ACADEMIC mantiene Auditor en metadatos y bloquea descarga o vista previa", () => {
  const context = {
    getRequestPermissionAction_: action => action,
    getCachedRequestAuthorization_: () => null,
    cacheRequestAuthorization_: () => {},
    PUBLIC_ACTIONS: [],
    getVerifiedRequestSessionClaims_: () => ({ userId: "U-AUD", role: "Auditor" }),
    auditTeacherJustificationDenied_: () => {},
    ROLE_PERMISSIONS: { Auditor: ["getStudentDocuments", "getStudentFile", "getPendingDocumentsReport"] },
    validateContextualAccess: () => ({ authorized: true }),
    getDynamicPermissionsForRole: () => true
  };
  run(academicSource, ["validateRolePermission"], context);
  const payload = { sessionToken: "SESSION" };
  assert.equal(context.validateRolePermission("getStudentDocuments", payload).authorized, true);
  assert.equal(context.validateRolePermission("getStudentDocumentFile", payload).authorized, false);
  assert.equal(context.validateRolePermission("previewStudentDocument", payload).authorized, false);
});

test("ACADEMIC no permite a Auditor usar referencias interdepartamentales", () => {
  const documents = [
    ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId", "DriveUrl",
      "FechaRecepcion", "FechaVencimiento", "EstadoRevision", "SubidoPor", "ValidadoPor", "Observaciones"],
    ["DOC-AUD", "EXP-OTHER", "SOL-OTHER", "Acta", "Acta.pdf", "FILE-AUD", "", "2026-01-01", "", "Validado", "", "", ""]
  ];
  let referenceCalls = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"U-READER",role:"Director",institutionId:"INST-1"}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SpreadsheetApp: { openById: () => ({ getSheetByName(name) {
      if (name === "DocumentosEstudiante") return { getDataRange: () => ({ getValues: () => documents }) };
      if (name === "ExpedientesEstudiantes") return {};
      return null;
    } }) },
    assertStudentRequestScopeAccess_: request => {
      request._verifiedRole = "Auditor";
      return { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    },
    authorizeAcademicDepartmentReferenceRead_: () => { referenceCalls++; return { status: "success" }; }
  };
  run(academicSource, ["getStudentDocuments"], context);
  const result = context.getStudentDocuments({
    expedienteId: "EXP-OTHER", referenceRequestedFields: ["tipoDocumento"], referenceDocumentIds: ["DOC-AUD"]
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(referenceCalls, 0);
});

test("ACADEMIC evalúa referencias con ownership, política y concesiones locales sin consultar USER", () => {
  const helper = extractFunction(academicSource, "authorizeAcademicDepartmentReferenceRead_");
  assert.match(helper, /getVerifiedAcademicIdentity_/);
  assert.match(helper, /getLocalDepartmentReferenceOwner_/);
  assert.match(helper, /getLocalDepartmentReferencePolicy_/);
  assert.match(helper, /getLocalDepartmentReferenceGrants_/);
  assert.match(helper, /appendLocalDepartmentReferenceAuditEvent_/);
  assert.doesNotMatch(helper, /ACADEMIC_USER_SERVICE_ENDPOINT_|UrlFetchApp|fetch\(/);
  assert.doesNotMatch(helper, /HMAC|secret|ScriptProperties/);
});

test("getStudentDocuments devuelve solo metadatos autorizados y no lee historial ni archivos en modo referencia", () => {
  const employeeDocuments = [
    ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId", "DriveUrl",
      "FechaRecepcion", "FechaVencimiento", "EstadoRevision", "SubidoPor", "ValidadoPor", "Observaciones"],
    ["DOC-1", "EXP-1", "SOL-1", "Acta", "Acta privada.pdf", "FILE-1", "https://drive.google.com/file/d/FILE-1",
      "2026-01-01", "2026-02-01", "Validado", "U-1", "U-2", "Nota privada"]
  ];
  let versionReads = 0, referenceCalls = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_: () => ({ authorized:true, userId:"U-1", role:"Director", institutionId:"INST-1" }),
    assertDocumentOperationPermission_: () => ({ authorized:true, decision:{ source:"TEST_STUB" } }),
    SpreadsheetApp: { openById: () => ({
      getSheetByName(name) {
        if (name === "DocumentosEstudiante") return { getDataRange: () => ({ getValues: () => employeeDocuments }) };
        if (name === "ExpedientesEstudiantes") return {};
        if (name === "HistorialVersionesDocumentos") { versionReads++; return { getDataRange: () => ({ getValues: () => [] }) }; }
        return null;
      }
    }) },
    assertStudentRequestScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    authorizeAcademicDepartmentReferenceRead_: (request, type, id, fields, ids) => {
      referenceCalls++;
      assert.equal(type, "EXPEDIENTE_ESTUDIANTE");
      assert.equal(id, "EXP-1");
      assert.deepEqual(fields, ["tipoDocumento"]);
      assert.deepEqual(ids, ["DOC-1"]);
      return { status: "success", approvedFields: ["tipoDocumento"], approvedDocumentIds: ["DOC-1"],
        grantId: "DRG-1", auditEventId: "LOG-1", _verifiedActor:{authorized:true,userId:"U-1",role:"Director",institutionId:"INST-1"} };
    }
  };
  run(academicSource, ["getStudentDocuments"], context);
  const result = context.getStudentDocuments({
    expedienteId: "EXP-1", sessionToken: "SESSION",
    referenceRequestedFields: ["tipoDocumento"], referenceDocumentIds: ["DOC-1"]
  });
  assert.equal(result.status, "success");
  assert.equal(result.referenceOnly, true);
  assert.equal(result.documents.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(result.documents[0])), { documentoId: "DOC-1", tipoDocumento: "Acta" });
  assert.equal(Object.prototype.hasOwnProperty.call(result.documents[0], "nombreArchivo"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(result.documents[0], "driveFileId"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(result.documents[0], "observaciones"), false);
  assert.equal(versionReads, 0);
  assert.equal(referenceCalls, 1);
});


test("el evaluador de referencias aplica revocación, vigencia, allowlists y solo lectura en cada solicitud", () => {
  const userSource = read("backend/user-service/Code.gs");
  const context = run(userSource, ["evaluateDepartmentReferenceAccess_"], {});
  const grant = {
    InstitutionID: "INST-1", GrantID: "GRANT-1", ResourceType: "EXPEDIENTE_ESTUDIANTE", ResourceID: "EXP-1",
    OwnerDepartmentID: "DEP-1", TargetDepartmentID: "DEP-2",
    AllowedFieldsJSON: '["tipoDocumento"]', AllowedDocumentIDsJSON: '["DOC-1"]',
    AuthorizedBy: "ADMIN-1", AuthorizedAt: "2026-11-01T00:00:00Z",
    ValidFrom: "2026-11-01T00:00:00Z", ExpiresAt: "2026-12-01T00:00:00Z",
    Status: "ACTIVE", RevokedAt: ""
  };
  const base = {
    actorContext: { status: "success", verified: true, userId: "U-1", membershipId: "MEM-1",
      roleId: "Director", institutionId: "INST-1", activeDepartmentId: "DEP-2", institutionWide: false },
    resourceOwnership: { authorized: true, institutionId: "INST-1", departmentId: "DEP-1",
      resourceType: "EXPEDIENTE_ESTUDIANTE", resourceId: "EXP-1" },
    institutionalConfig: { institutionId: "INST-1", key: "POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL",
      value: "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL" },
    referenceGrants: [grant], operation: "READ_REFERENCE",
    requestedFields: ["tipoDocumento"], requestedDocumentIds: ["DOC-1"], now: "2026-11-26T12:00:00Z"
  };
  const allowed = context.evaluateDepartmentReferenceAccess_(base);
  assert.equal(allowed.authorized, true);
  assert.equal(allowed.requiresStandardAuthorization, true);
  assert.equal(allowed.auditEvent.decision, "ALLOW");
  const revoked = context.evaluateDepartmentReferenceAccess_({ ...base,
    referenceGrants: [{ ...grant, Status: "REVOKED", RevokedAt: "2026-11-25T00:00:00Z" }] });
  assert.equal(revoked.authorized, false);
  assert.equal(revoked.code, "DEPARTMENT_REFERENCE_GRANT_INVALID");
  assert.equal(revoked.auditEvent.decision, "DENY");
  const expired = context.evaluateDepartmentReferenceAccess_({ ...base,
    referenceGrants: [{ ...grant, ExpiresAt: "2026-11-26T00:00:00Z" }] });
  assert.equal(expired.code, "DEPARTMENT_REFERENCE_GRANT_OUT_OF_WINDOW");
  const wildcard = context.evaluateDepartmentReferenceAccess_({ ...base,
    referenceGrants: [{ ...grant, AllowedFieldsJSON: '["*"]' }] });
  assert.equal(wildcard.code, "DEPARTMENT_REFERENCE_ALLOWLIST_INVALID");
  const exceeded = context.evaluateDepartmentReferenceAccess_({ ...base, requestedDocumentIds: ["DOC-OTHER"] });
  assert.equal(exceeded.code, "DEPARTMENT_REFERENCE_SCOPE_EXCEEDED");
  const write = context.evaluateDepartmentReferenceAccess_({ ...base, operation: "WRITE" });
  assert.equal(write.code, "CROSS_DEPARTMENT_OPERATION_DENIED");
  const institutionWideAllowed = context.evaluateDepartmentReferenceAccess_({ ...base,
    actorContext: { ...base.actorContext, activeDepartmentId: "", institutionWide: true, institutionWideAuthorized: true },
    institutionalConfig: { ...base.institutionalConfig, value: "BLOQUEO_TOTAL_CROSS_DEPARTAMENTO" }
  });
  assert.equal(institutionWideAllowed.authorized, true);
  assert.equal(institutionWideAllowed.code, "INSTITUTIONAL_SCOPE_ALLOWED");
  const institutionWideDenied = context.evaluateDepartmentReferenceAccess_({ ...base,
    actorContext: { ...base.actorContext, activeDepartmentId: "", institutionWide: true, institutionWideAuthorized: false }
  });
  assert.equal(institutionWideDenied.authorized, false);
  assert.equal(institutionWideDenied.code, "INSTITUTION_WIDE_SCOPE_UNVERIFIED");
});



test("getStudentDocuments admite referencias de solo lectura vinculadas a una solicitud de admisión sin expedienteId", () => {
  const documents = [
    ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId", "DriveUrl",
      "FechaRecepcion", "FechaVencimiento", "EstadoRevision", "SubidoPor", "ValidadoPor", "Observaciones"],
    ["DOC-ADM-1", "EXP-ADM-1", "SOL-ADM-1", "Partida", "Partida privada.pdf", "FILE-PRIVATE",
      "https://drive.google.com/file/d/FILE-PRIVATE", "2026-02-01", "2026-03-01", "Recibido", "U-OWNER", "U-STAFF", "Dato privado"],
    ["DOC-OTHER", "EXP-OTHER", "SOL-OTHER", "Acta", "Otra.pdf", "FILE-OTHER",
      "https://drive.google.com/file/d/FILE-OTHER", "2026-02-02", "2026-03-02", "Validado", "U-OWNER", "U-STAFF", "Otro dato"]
  ];
  let referenceRequest = null, historyReads = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"U-READER",role:"Director",institutionId:"INST-1"}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SpreadsheetApp: { openById: () => ({ getSheetByName(name) {
      if (name === "DocumentosEstudiante") return { getDataRange: () => ({ getValues: () => documents }) };
      if (name === "ExpedientesEstudiantes") return {};
      if (name === "HistorialVersionesDocumentos") { historyReads++; return { getDataRange: () => ({ getValues: () => [] }) }; }
      return null;
    } }) },
    assertStudentRequestScopeAccess_: (request, ss, expedienteId, solicitudId) => {
      assert.equal(expedienteId, "");
      assert.equal(solicitudId, "SOL-ADM-1");
      return { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    },
    authorizeAcademicDepartmentReferenceRead_: (request, type, id, fields, ids) => {
      referenceRequest = { type, id, fields, ids };
      return { status: "success", approvedFields: ["tipoDocumento", "estadoRevision"],
        approvedDocumentIds: ["DOC-ADM-1"], grantId: "DRG-ADM-1", auditEventId: "LOG-ADM-1",
        _verifiedActor:{authorized:true,userId:"U-READER",role:"Director",institutionId:"INST-1"} };
    }
  };
  run(academicSource, ["getStudentDocuments"], context);
  const result = context.getStudentDocuments({
    solicitudId: "SOL-ADM-1", sessionToken: "SESSION",
    referenceRequestedFields: ["tipoDocumento", "estadoRevision"], referenceDocumentIds: ["DOC-ADM-1"]
  });
  assert.equal(result.status, "success");
  assert.equal(result.referenceOnly, true);
  assert.equal(result.authorizationMode, "DEPARTMENT_REFERENCE_GRANT");
  assert.deepEqual(referenceRequest, {
    type: "SOLICITUD_ADMISION", id: "SOL-ADM-1",
    fields: ["tipoDocumento", "estadoRevision"], ids: ["DOC-ADM-1"]
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result.documents)), [
    { documentoId: "DOC-ADM-1", tipoDocumento: "Partida", estadoRevision: "Recibido" }
  ]);
  assert.equal(historyReads, 0);
});

test("getStudentDocuments no mezcla documentos de solicitudes distintas al resolver referencias", () => {
  const documents = [
    ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId", "DriveUrl",
      "FechaRecepcion", "FechaVencimiento", "EstadoRevision", "SubidoPor", "ValidadoPor", "Observaciones"],
    ["DOC-ADM-1", "EXP-ADM-1", "SOL-ADM-1", "Partida", "Partida.pdf", "FILE-1", "", "2026-02-01", "", "Recibido", "", "", ""],
    ["DOC-ADM-2", "EXP-ADM-2", "SOL-ADM-2", "Acta", "Acta.pdf", "FILE-2", "", "2026-02-02", "", "Validado", "", "", ""]
  ];
  let referenceCalls = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"U-READER",role:"Director",institutionId:"INST-1"}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SpreadsheetApp: { openById: () => ({ getSheetByName(name) {
      if (name === "DocumentosEstudiante") return { getDataRange: () => ({ getValues: () => documents }) };
      if (name === "ExpedientesEstudiantes") return {};
      return null;
    } }) },
    assertStudentRequestScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    authorizeAcademicDepartmentReferenceRead_: () => { referenceCalls++; return { status: "success", approvedFields: ["tipoDocumento"], approvedDocumentIds: ["DOC-ADM-1"], grantId: "DRG-1", auditEventId: "LOG-1" }; }
  };
  run(academicSource, ["getStudentDocuments"], context);
  const result = context.getStudentDocuments({
    solicitudId: "SOL-ADM-1", sessionToken: "SESSION",
    referenceRequestedFields: ["tipoDocumento"], referenceDocumentIds: ["DOC-ADM-2"]
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(referenceCalls, 0);
});


test("una referencia interdepartamental de metadatos no autoriza descargar el archivo del estudiante", () => {
  const documents = [
    ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId"],
    ["DOC-ADM-1", "EXP-ADM-1", "SOL-ADM-1", "Partida", "Partida privada.pdf", "FILE-PRIVATE"]
  ];
  let driveReads = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_: () => ({ authorized: true, userId: "U-READER", role: "Director" }),
    SpreadsheetApp: { openById: () => ({ getSheetByName(name) {
      if (name === "DocumentosEstudiante") return { getDataRange: () => ({ getValues: () => documents }) };
      if (name === "ExpedientesEstudiantes") return {};
      return null;
    } }) },
    assertStudentDocumentScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    DriveApp: { getFileById: () => { driveReads++; throw new Error("No debe abrirse el archivo"); } }
  };
  run(academicSource, ["logDocumentPermissionDenial_", "getStudentDocumentFile_"], context);
  const result = context.getStudentDocumentFile_({ documentoId: "DOC-ADM-1", sessionToken: "SESSION" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(driveReads, 0);
});

test("el export heredado de calificaciones falla cerrado y no queda expuesto por doPost", () => {
  const context = { SpreadsheetApp: { openById: () => { throw new Error("No debe leer calificaciones"); } } };
  run(academicSource, ["exportAcademicGradesData"], context);
  const result = context.exportAcademicGradesData({ userId: "U-ATTACKER", authRole: "Administrador", incluirBorradores: true });
  assert.equal(result.status, "error");
  assert.equal(result.code, "DEPARTMENT_SCOPED_EXPORT_REQUIRED");
  const dispatcher = extractFunction(academicSource, "doPost");
  assert.doesNotMatch(dispatcher, /case "exportAcademicGradesData"/);
});


test("authorizeDepartmentReferenceRead serializa la autorización con creación/revocación y libera el lock", () => {
  let lockAttempts = 0, lockReleases = 0, sheetReads = 0, auditWrites = 0, lockHeld = false;
  const context = {
    SPREADSHEET_ID: "SS-1",
    getUserVerifiedRole: payload => { payload._verifiedUserId = "U-READER"; return "Director"; },
    getDynamicPermissionsForRole: () => true,
    getUserContextScope: () => { assert.equal(lockHeld, true, "el ámbito debe leerse dentro del lock compartido"); return { status: "success", authorized: true, institutionId: "INST-1",
      activeDepartmentId: "DEP-2", departmentIds: ["DEP-2"], institutionWide: false, membershipId: "MEM-1" }; },
    DEPARTMENT_REFERENCE_GRANT_SHEET_: "DepartmentReferenceGrants",
    DEPARTMENT_REFERENCE_GRANT_HEADERS_: ["InstitutionID","GrantID","ResourceType","ResourceID","OwnerDepartmentID","TargetDepartmentID","AllowedFieldsJSON","AllowedDocumentIDsJSON","AuthorizedBy","AuthorizedAt","ValidFrom","ExpiresAt","Status","RevokedAt","RevokedBy"],
    LockService: { getScriptLock: () => ({
      tryLock: timeout => { lockAttempts++; assert.equal(timeout, 10000); lockHeld = true; return true; },
      releaseLock: () => { lockReleases++; lockHeld = false; }
    }) },
    SpreadsheetApp: { openById: () => { sheetReads++; return { getSheetByName: () => null }; } },
    getDepartmentReferenceOwner_: () => ({ status: "success", departmentId: "DEP-1" }),
    getDepartmentReferencePolicy_: () => ({ status: "success", institutionId: "INST-1",
      key: "POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL",
      value: "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL" }),
    evaluateDepartmentReferenceAccess_: input => ({ authorized: true, code: "DEPARTMENT_REFERENCE_ALLOWED",
      auditEvent: { actorUserId: input.actorContext.userId, institutionId: input.actorContext.institutionId,
        grantId: "DRG-1", decision: "ALLOW" } }),
    appendDepartmentReferenceAuditEvent_: () => { auditWrites++; return { status: "success", id: "LOG-1" }; }
  };
  run(userSource, ["authorizeDepartmentReferenceRead"], context);
  const result = context.authorizeDepartmentReferenceRead({
    sessionToken: "SESSION", resourceType: "EXPEDIENTE_ESTUDIANTE", resourceId: "EXP-1",
    requestedFields: ["tipoDocumento"], requestedDocumentIds: ["DOC-1"]
  });
  assert.equal(result.status, "success");
  assert.equal(result.auditEventId, "LOG-1");
  assert.equal(lockAttempts, 1);
  assert.equal(lockReleases, 1);
  assert.equal(sheetReads, 1);
  assert.equal(auditWrites, 1);
});

test("authorizeDepartmentReferenceRead falla cerrado si una revocación mantiene el lock", () => {
  let sheetReads = 0, lockReleases = 0;
  const context = {
    getUserVerifiedRole: payload => { payload._verifiedUserId = "U-READER"; return "Director"; },
    getDynamicPermissionsForRole: () => true,
    getUserContextScope: () => { throw new Error("No debe leer el ámbito mientras el lock está ocupado"); },
    DEPARTMENT_REFERENCE_GRANT_SHEET_: "DepartmentReferenceGrants",
    DEPARTMENT_REFERENCE_GRANT_HEADERS_: ["InstitutionID","GrantID","ResourceType","ResourceID","OwnerDepartmentID","TargetDepartmentID","AllowedFieldsJSON","AllowedDocumentIDsJSON","AuthorizedBy","AuthorizedAt","ValidFrom","ExpiresAt","Status","RevokedAt","RevokedBy"],
    LockService: { getScriptLock: () => ({ tryLock: () => false, releaseLock: () => { lockReleases++; } }) },
    SpreadsheetApp: { openById: () => { sheetReads++; throw new Error("No debe leer una concesión sin lock"); } }
  };
  run(userSource, ["authorizeDepartmentReferenceRead"], context);
  const result = context.authorizeDepartmentReferenceRead({ sessionToken: "SESSION" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "DEPARTMENT_REFERENCE_READ_LOCK_TIMEOUT");
  assert.equal(sheetReads, 0);
  assert.equal(lockReleases, 0);
});


test("las referencias interdepartamentales usan permisos incluidos en el catálogo dinámico", () => {
  const marker = "const PERMISSION_MATRIX_ACTION_CATALOG_=";
  const start = userSource.indexOf(marker);
  assert.notEqual(start, -1, "Falta el catálogo de acciones de permisos");
  const valueStart = start + marker.length;
  const end = userSource.indexOf(";", valueStart);
  assert.notEqual(end, -1, "El catálogo de acciones no está cerrado");
  const catalog = JSON.parse(userSource.slice(valueStart, end));
  const actions = [
    "authorizeDepartmentReferenceRead", "createDepartmentReferenceGrant",
    "getDepartmentReferenceGrants", "getDepartmentReferencePolicy",
    "revokeDepartmentReferenceGrant", "setDepartmentReferencePolicy"
  ];
  for (const action of actions) assert.ok(catalog.USER.includes(action), "Acción ausente del catálogo: " + action);
  assert.match(extractFunction(userSource, "validateRolePermission"),
    /getDynamicPermissionsForRole\(userRole, "authorizeDepartmentReferenceRead"\)/);
  assert.match(extractFunction(userSource, "authorizeDepartmentReferenceRead"),
    /getDynamicPermissionsForRole\(role, "authorizeDepartmentReferenceRead"\)/);
  assert.match(extractFunction(userSource, "authorizeDepartmentReferenceRead"),
    /institutionWideAuthorized: getDynamicPermissionsForRole\(role, "authorizeDepartmentReferenceRead"\) === true/);
  assert.match(extractFunction(userSource, "setDepartmentReferencePolicy"),
    /getDynamicPermissionsForRole\(role, "setDepartmentReferencePolicy"\)/);
  assert.match(extractFunction(userSource, "createDepartmentReferenceGrant"),
    /requireDepartmentReferenceGrantAdmin_\(payload, "createDepartmentReferenceGrant"\)/);
  assert.match(extractFunction(userSource, "getDepartmentReferenceGrants"),
    /requireDepartmentReferenceGrantAdmin_\(payload, "getDepartmentReferenceGrants"\)/);
  assert.match(extractFunction(userSource, "revokeDepartmentReferenceGrant"),
    /requireDepartmentReferenceGrantAdmin_\(payload, "revokeDepartmentReferenceGrant"\)/);
});


test("las operaciones administrativas de referencias toman el lock antes de leer permisos y ámbitos", () => {
  const cases = [
    ["createDepartmentReferenceGrant", "requireDepartmentReferenceGrantAdmin_"],
    ["getDepartmentReferenceGrants", "requireDepartmentReferenceGrantAdmin_"],
    ["revokeDepartmentReferenceGrant", "requireDepartmentReferenceGrantAdmin_"],
    ["setDepartmentReferencePolicy", "getUserContextScope"]
  ];
  for (const [name, authorizationBoundary] of cases) {
    const fn = extractFunction(userSource, name);
    const lockIndex = fn.indexOf("LockService.getScriptLock()");
    const authorizationIndex = fn.indexOf(authorizationBoundary);
    assert.ok(lockIndex >= 0, name + " debe serializarse con LockService");
    assert.ok(authorizationIndex > lockIndex, name + " debe comprobar permisos/ámbito dentro del lock");
    assert.match(fn, /finally[\s\S]*releaseLock\(\)/, name + " debe liberar el lock");
  }
});


test("USER comparte el esquema canónico de ResourceOwnership entre registro, migración y referencias", () => {
  const expectedHeaders = ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status",
    "RegisteredBy", "CreatedAt", "UpdatedAt"];
  assert.match(userSource, /const RESOURCE_OWNERSHIP_HEADERS_ = \["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"\]/);
  assert.match(extractFunction(userSource, "registerResourceOwnership"), /sheet\.appendRow\(RESOURCE_OWNERSHIP_HEADERS_\)/);
  for (const name of ["getDepartmentReferenceOwner_", "registerMigratedResourceOwnership_", "compensateMigratedResourceOwnership_"]) {
    assert.match(extractFunction(userSource, name), /RESOURCE_OWNERSHIP_HEADERS_/);
  }
  const rows = [expectedHeaders, ["OWN-1", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-1", "DEP-A", "ACTIVE", "MIGRATOR", "2026-01-01", "2026-01-01"]];
  const context = {
    RESOURCE_OWNERSHIP_HEADERS_: expectedHeaders,
    getSheetOrThrow: () => ({ getLastRow: () => rows.length, getDataRange: () => ({ getValues: () => rows }) })
  };
  run(userSource, ["getDepartmentReferenceOwner_"], context);
  const ss = { getSheetByName: () => ({ getLastRow: () => rows.length, getDataRange: () => ({ getValues: () => rows }) }) };
  assert.deepEqual(JSON.parse(JSON.stringify(context.getDepartmentReferenceOwner_(ss, "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-1"))),
    { status: "success", departmentId: "DEP-A" });
});
