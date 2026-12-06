"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");
const PDF_BYTES = Buffer.from("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\nxref\n0 1\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R >>\nstartxref\n10\n%%EOF\n");
const HASH = crypto.createHash("sha256").update(PDF_BYTES).digest("hex");
const SIGNATURE_HEADERS = ["FirmaID","SolicitudID","DocumentoID","FirmanteID","RolFirmante","TipoFirma","TokenVerificacion","FechaFirma","IpMetadata","DocumentoHash","SignatureHash","VersionDocumento","MetodoAutenticacion","TransaccionID"];
const TRANSACTION_HEADERS = ["TransaccionID","DocumentoID","SolicitudID","FirmanteID","ProveedorID","MecanismoFirma","FechaSolicitud","FechaRespuesta","DocumentoHash","Estado","RespuestaProveedor","FirmaProveedor","CertificadoProveedor","VersionDocumento"];

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing production function " + name);
  const next = /^function\s+[A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeSheet(rows) {
  const values = rows.map(row => row.slice());
  return {
    getLastRow: () => values.length,
    getLastColumn: () => values.length ? Math.max(...values.map(row => row.length)) : 0,
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) }),
    getRange: (row, col, count, width) => ({
      getValues: () => values.slice(row - 1, row - 1 + (count || 1)).map(item => item.slice(col - 1, col - 1 + (width || item.length))),
      getValue: () => values[row - 1] ? values[row - 1][col - 1] : "",
      setValue: value => { if (!values[row - 1]) values[row - 1] = []; values[row - 1][col - 1] = value; }
    }),
    appendRow: row => values.push(row.slice()),
    rows: () => values
  };
}
function unwrap(value) { return value && typeof value.content === "string" ? JSON.parse(value.content) : value; }

function makeHarness(options = {}) {
  const pdfBytes = Buffer.from(PDF_BYTES);
  const state = {
    actorId: options.actorId || "DIR-1",
    role: options.role || "Director",
    identityCalls: 0, permissionCalls: 0, ownershipCalls: 0, lastError: "",
    lockAttempts: 0, lockReleases: 0, driveReads: 0, blobReads: 0,
    ownershipDenied: options.ownershipDenied === true,
    permissionDenied: options.permissionDenied === true,
    sharing: options.sharing || "PRIVATE",
    pdfBytes
  };
  const file = {
    isTrashed: () => false,
    getSharingAccess: () => state.sharing,
    getName: () => "contrato.pdf",
    getMimeType: () => "application/pdf",
    getBlob: () => { state.blobReads++; return { getBytes: () => Array.from(state.pdfBytes), getContentType: () => "application/pdf" }; }
  };
  const documentHeaders = ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones","SHA256","VersionDocumento","DriveFileID","SizeBytes","MimeType","DocumentoRaizID","NumeroVersion","HashTipo","FechaHash","HashResponsable"];
  const requestHeaders = ["SolicitudID","UserId","EstudianteID","TipoTramite","AdjuntoUrl","Sensibilidad","DepartmentID","AdjuntoSHA256","AdjuntoVersion","AdjuntoSizeBytes","AdjuntoMimeType","AdjuntoIntegridadEstado"];
  const sheets = {
    SolicitudesTramites: makeSheet([
      requestHeaders,
      ["SOL-1","STUDENT-1","STUDENT-1","MATRICULA","https://drive.google.com/file/d/FILE-REQUEST-123456789012/view","PRIVADO","DEP-A",HASH,1,pdfBytes.length,"application/pdf","VERIFICADO"]
    ]),
    DocumentosLaborales: makeSheet([
      documentHeaders,
      ["DOC-LAB-1","EXP-LAB-1","Contrato","Contrato laboral","https://drive.google.com/file/d/FILE-LAB-123456789012/view","2026-01-01","EMP-1","PrivadoEmpleado","",""+HASH,"DOC-LAB-1:v1:2026-01-01","FILE-LAB-123456789012",pdfBytes.length,"application/pdf","DOC-LAB-1",1,"ORIGINAL","2026-01-01","DIR-1"]
    ]),
    ExpedientesLaborales: makeSheet([
      ["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"],
      ["EXP-LAB-1","PERSON-1","EMP-1","Docente","DEP-A","CC-1","2020-01-01","","Activo",""]
    ]),
    Usuarios: makeSheet([
      ["UserID","Nombre","","","Email","","Rol","","","PersonaID","EstadoCuenta"],
      ["EMP-1","Empleado 1","","","emp@example.com","","Empleado","","","PERSON-1","Activa"]
    ]),
    ResourceOwnership: makeSheet([
      ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],
      ["OWN-1","INST-1","EXPEDIENTE_LABORAL","EXP-LAB-1","DEP-A","ACTIVE"]
    ]),
    FirmasConformidades: makeSheet([SIGNATURE_HEADERS]),
    TransaccionesFirmaAvanzada: makeSheet([TRANSACTION_HEADERS]),
    DocumentosEscolaresEmitidos: makeSheet([["DocumentoID"]]),
    ExpedientesEstudiantes: makeSheet([["ExpedienteID","PersonaID"]])
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
  const names = [
    "doPost", "getAdministrativeRequestAttachment", "requestAttachmentHeaderMap_",
    "assertAdvancedSignatureDocumentScope_", "verifySignatureSourceFile_", "registerDocumentSignature",
    "createAdvancedSignatureRequest", "ensureDocumentSignatureSchema_",
    "revalidateSignatureActionAfterLock_", "validateFileBinaryIntegrity", "computeDocumentSHA256"
  ];
  const code = names.map(name => {
    const fn = extractFunction(source, name);
    return name === "getAdministrativeRequestAttachment"
      ? fn.replace("catch (error) {", "catch (error) { state.lastError = String(error && error.stack || error);")
      : fn;
  }).join("\n");
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1",
    getUserVerifiedRole: payload => {
      if (payload && payload.__identityVerified) return payload._verifiedRole;
      state.identityCalls++;
      const refreshThreshold = Number(options.revalidatedActorIdOnCall || 2);
      const refreshed = state.identityCalls >= refreshThreshold;
      payload._verifiedUserId = refreshed && options.revalidatedActorId ? options.revalidatedActorId : state.actorId;
      payload._verifiedRole = refreshed && options.revalidatedRole ? options.revalidatedRole : state.role;
      payload._verifiedInstitutionId = refreshed && options.revalidatedInstitutionId ? options.revalidatedInstitutionId : "INST-1";
      payload.__identityVerified = true;
      payload._verifiedClaims = { institutionId: payload._verifiedInstitutionId, membershipId: "MEM-1" };
      return payload._verifiedRole;
    },
    validateRolePermission: () => { state.permissionCalls++; return { authorized: !state.permissionDenied }; },
    checkAndRegisterIdempotencyKey: () => null,
    getIdentityInstitutionId_: () => "INST-1",
    getUserContextScope: payload => ({
      status: "success", userId: payload._verifiedUserId, role: payload._verifiedRole,
      institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false
    }),
    assertRecordOwnership: () => {
      state.ownershipCalls++;
      return state.ownershipDenied ? { authorized: false, code: "RESOURCE_SCOPE_DENIED" } :
        { authorized: true, institutionId: "INST-1", departmentId: "DEP-A" };
    },
    assertUserDocumentOperationPermission_: () => ({ authorized: true, decision: { source: "TEST" } }),
    assertAdvancedSignatureSignerScope_: (_ss, _access, signerId) => ({
      authorized: true, userId: signerId, nombre: "Firmante autorizado", email: "firmante@example.com",
      role: signerId === "EMP-1" ? "Empleado" : "Director", accessType: "SELF"
    }),
    assertAdvancedSignatureProviderActive_: () => "PROVIDER-1",
    getOrCreateSheet: (_ss, name) => sheets[name] || (sheets[name] = makeSheet(name === "FirmasConformidades" ? [SIGNATURE_HEADERS] : [TRANSACTION_HEADERS])),
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return true; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    DriveApp: {
      Access: { PRIVATE: "PRIVATE" },
      getFileById: id => {
        state.driveReads++;
        assert.ok(["FILE-REQUEST-123456789012","FILE-LAB-123456789012"].includes(id));
        return file;
      }
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      getUuid: (() => { let n = 0; return () => "00000000-0000-4000-8000-" + String(++n).padStart(12, "0"); })(),
      base64Encode: bytes => Buffer.from(bytes).toString("base64"),
      base64Decode: value => Buffer.from(value, "base64"),
      newBlob: (bytes, mimeType) => {
        const data = Buffer.from(bytes);
        return { getBytes: () => Array.from(data), getDataAsString: () => data.toString("utf8"),
          getContentType: () => mimeType || "application/octet-stream" };
      },
      computeDigest: (_algorithm, bytes) => Array.from(crypto.createHash("sha256").update(Buffer.from(bytes)).digest())
    },
    validateFileBinaryIntegrity: (_encoded, name, config) => ({
      valid: true, detectedFormat: "pdf", mimeType: "application/pdf", byteLength: pdfBytes.length
    }),
    logStructuredEvent: () => {},
    apiResponseCorrelationId_: () => "CORR-USER-1",
    textResponse: value => ({ content: JSON.stringify(value) }),
    Logger: { log: () => {} },
    ss, sheets, state, file
  };
  vm.runInNewContext(code, context, { timeout: 7000 });
  return { context, state, sheets, file };
}
function call(h, action, payload = {}) {
  return unwrap(h.context.doPost({ postData: { contents: JSON.stringify({ action, payload }) } }));
}

test("USER doPost entrega adjunto privado íntegro al solicitante autenticado", () => {
  const h = makeHarness({ actorId: "STUDENT-1", role: "Estudiante" });
  const result = call(h, "getAdministrativeRequestAttachment", { solicitudId: "SOL-1" });
  assert.equal(result.status, "success", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.equal(result.integrityVerified, true);
  assert.equal(result.fileData, PDF_BYTES.toString("base64"));
  for (const key of ["fileUrl", "driveUrl", "archivoUrl", "url", "driveFileId", "fileId"]) assert.equal(result[key], undefined);
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.driveReads, 1);
  assert.equal(h.state.blobReads, 1);
});

test("USER doPost reutiliza el permiso de ruta para adjunto administrativo de gestión", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director" });
  const result = call(h, "getAdministrativeRequestAttachment", { solicitudId: "SOL-1" });
  assert.equal(result.status, "success", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.equal(h.state.identityCalls, 1);
  assert.equal(h.state.permissionCalls, 1, "router permission must not be evaluated twice");
  assert.equal(h.state.driveReads, 1);
});

test("USER doPost no acepta un marcador de autorización falsificado por el cliente", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director", permissionDenied: true });
  const result = call(h, "getAdministrativeRequestAttachment", {
    solicitudId: "SOL-1", __imaRouteAuthorizedAction: "getAdministrativeRequestAttachment"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.driveReads, 0);
});

test("USER handler directo conserva su propia autorización cuando no existe preflight de doPost", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director" });
  const result = h.context.getAdministrativeRequestAttachment({ solicitudId: "SOL-1" });
  assert.equal(result.status, "success", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.driveReads, 1);
});

test("USER doPost falla cerrado si SolicitudID aparece en más de una fila", () => {
  const h = makeHarness({ actorId: "STUDENT-1", role: "Estudiante" });
  const rows = h.sheets.SolicitudesTramites.rows();
  rows.push(rows[1].slice());
  rows[2][1] = "STUDENT-2";
  rows[2][2] = "STUDENT-2";
  const result = call(h, "getAdministrativeRequestAttachment", { solicitudId: "SOL-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.blobReads, 0);
});

test("USER doPost deniega adjunto de solicitud ajena antes de abrir Drive", () => {
  const h = makeHarness({ actorId: "STUDENT-2", role: "Estudiante" });
  const result = call(h, "getAdministrativeRequestAttachment", { solicitudId: "SOL-1" });
  assert.equal(result.status, "error", JSON.stringify(result));
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.blobReads, 0);
});

test("USER doPost deniega adjunto público sin entregar bytes", () => {
  const h = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", sharing: "ANYONE" });
  const result = call(h, "getAdministrativeRequestAttachment", { solicitudId: "SOL-1" });
  assert.equal(result.status, "error", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.equal(result.code, "ATTACHMENT_NOT_PRIVATE");
  assert.equal(result.fileData, undefined);
  assert.equal(h.state.blobReads, 0);
});

test("USER doPost registra conformidad sobre documento laboral propio con una identidad y permiso", () => {
  const h = makeHarness();
  const result = call(h, "registerDocumentSignature", { documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1" });
  assert.equal(result.status, "success", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.ok(result.firmaId);
  assert.equal(h.state.identityCalls, 3, "identity is revalidated before Drive and before final write");
  assert.equal(h.state.permissionCalls, 3, "permission is revalidated in both lock phases");
  assert.equal(h.state.ownershipCalls, 2);
  assert.equal(h.state.driveReads, 2, "two byte checks remain outside ScriptLock");
  assert.equal(h.state.blobReads, 2);
  assert.equal(h.state.lockAttempts, 2);
  assert.equal(h.state.lockReleases, 2);
  assert.equal(h.sheets.FirmasConformidades.rows().length, 2);
});

test("USER firma rechaza si la identidad cambia mientras espera el ScriptLock", () => {
  const h = makeHarness({ revalidatedActorId: "OTHER-USER" });
  const result = call(h, "registerDocumentSignature", { documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1" });
  assert.equal(result.status, "error");
  assert.match(String(result.message || result.code || ""), /VERIFIED_IDENTITY_REQUIRED/);
  assert.equal(h.state.identityCalls, 2);
  assert.equal(h.state.permissionCalls, 2);
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.sheets.FirmasConformidades.rows().length, 1);
  assert.equal(h.state.lockReleases, 1);
});

test("USER firma no registra si la identidad cambia durante la verificación Drive entre las dos fases", () => {
  const h = makeHarness({ revalidatedActorId: "OTHER-USER", revalidatedActorIdOnCall: 3 });
  const result = call(h, "registerDocumentSignature", { documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1" });
  assert.equal(result.status, "error");
  assert.match(String(result.message || result.code || ""), /VERIFIED_IDENTITY_REQUIRED/);
  assert.equal(h.state.driveReads, 2);
  assert.equal(h.state.blobReads, 2);
  assert.equal(h.state.lockReleases, 2);
  assert.equal(h.sheets.FirmasConformidades.rows().length, 1);
});

test("USER doPost deniega firma si el ownership del documento está fuera del departamento", () => {
  const h = makeHarness({ ownershipDenied: true });
  const result = call(h, "registerDocumentSignature", { documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1" });
  assert.equal(result.status, "error", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.match(String(result.message || result.code || ""), /RESOURCE_SCOPE_DENIED/);
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.sheets.FirmasConformidades.rows().length, 1);
  assert.equal(h.state.lockReleases, 1);
});

test("USER doPost crea solicitud de firma avanzada privada con una identidad y permiso", () => {
  const h = makeHarness();
  const result = call(h, "createAdvancedSignatureRequest", {
    documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1", firmanteId: "EMP-1",
    mecanismoFirma: "FirmaAvanzadaCualificada", proveedorId: "PROVIDER-1", documentoHash: HASH
  });
  assert.equal(result.status, "success", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.ok(result.transaccionId);
  assert.equal(h.state.identityCalls, 2, "identity is revalidated before Drive and before final write");
  assert.equal(h.state.permissionCalls, 2, "permission is revalidated in both lock phases");
  assert.equal(h.state.ownershipCalls, 2);
  assert.equal(h.state.driveReads, 2, "two byte checks remain outside ScriptLock");
  assert.equal(h.state.blobReads, 2);
  assert.equal(h.state.lockAttempts, 2);
  assert.equal(h.state.lockReleases, 2);
  assert.equal(h.sheets.TransaccionesFirmaAvanzada.rows().length, 2);
});

test("USER doPost deniega solicitud de firma avanzada cross-department antes de leer el archivo", () => {
  const h = makeHarness({ ownershipDenied: true });
  const result = call(h, "createAdvancedSignatureRequest", {
    documentoId: "DOC-LAB-1", solicitudId: "EMP:EXP-LAB-1", firmanteId: "EMP-1",
    mecanismoFirma: "FirmaAvanzadaCualificada", proveedorId: "PROVIDER-1"
  });
  assert.equal(result.status, "error", JSON.stringify({ result, lastError: h.state.lastError }));
  assert.match(String(result.message || result.code || ""), /RESOURCE_SCOPE_DENIED/);
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.sheets.TransaccionesFirmaAvanzada.rows().length, 1);
  assert.equal(h.state.lockReleases, 1);
});
