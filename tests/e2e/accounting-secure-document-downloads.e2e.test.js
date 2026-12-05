"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");
const OWNERSHIP_HEADERS = ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"];
const EMPLOYEE_HEADERS = ["DocumentoID", "ExpedienteID", "CategoriaDoc", "TituloDocumento", "ArchivoUrl", "FechaCarga", "CargadoPor", "EstadoVisibilidad", "Observaciones", "SHA256", "VersionDocumento", "DriveFileID", "SizeBytes", "MimeType", "DocumentoRaizID", "NumeroVersion", "HashTipo", "FechaHash", "HashResponsable"];
const PAYSLIP_HEADERS = ["BoletaID", "PlanillaID", "FechaEmision", "EmpleadoId", "EmpleadoNombre", "PeriodoMes", "TotalDevengado", "TotalDeducciones", "NetoAPagar", "EstadoBoleta", "DriveFileId"];
const PLAN_HEADERS = ["PlanillaID", "FechaGeneracion", "PeriodoMes", "EmpleadoId", "EmpleadoNombre", "CargoPuesto", "SalarioBase", "HorasExtras", "MontoHorasExtras", "Bonificaciones", "DeduccionIHSS", "DeduccionRAP", "DeduccionISR", "OtrasDeducciones", "SalarioNeto", "Estado", "PatronalIHSS", "PatronalRAP", "PatronalINFOP", "CostoLaboralTotal"];
const LABOR_HEADERS = ["ExpedienteID", "PersonaId", "UserId", "Puesto", "Departamento", "CentroCosto", "FechaIngreso", "FechaSalida", "EstadoLaboral", "Observaciones"];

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
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) }),
    getLastRow: () => values.length,
    getLastColumn: () => values.length ? values[0].length : 0,
    rows: () => values
  };
}
function unwrap(value) { return value && typeof value.content === "string" ? JSON.parse(value.content) : value; }

function makeHarness(options = {}) {
  const employeeBytes = Buffer.from([1, 2, 3]);
  const payrollBytes = Buffer.from("%PDF-12");
  const employeeHash = crypto.createHash("sha256").update(employeeBytes).digest("hex");
  const sheets = {
    DocumentosLaborales: makeSheet([
      EMPLOYEE_HEADERS,
      ["DOC-1", "EXP-1", "Contrato", "Contrato laboral", "https://drive.google.com/file/d/FILEID1234567890/view", "2026-01-01", "EMP-1", "PrivadoEmpleado", "", options.expectedEmployeeHash || employeeHash, "DOC-1:v1:2026-01-01", "FILEID1234567890", 3, "application/pdf", "DOC-1", 1, "ORIGINAL", "2026-01-01", "ADMIN-1"],
      ["DOC-2", "EXP-2", "Contrato", "Otro contrato", "https://drive.google.com/file/d/FILEID2234567890/view", "2026-01-02", "EMP-2", "PrivadoEmpleado", "", employeeHash, "DOC-2:v1:2026-01-02", "FILEID2234567890", 3, "application/pdf", "DOC-2", 1, "ORIGINAL", "2026-01-02", "ADMIN-1"]
    ]),
    ExpedientesLaborales: makeSheet([
      LABOR_HEADERS,
      ["EXP-1", "PERSON-1", "EMP-1", "Docente", "DEP-A", "CC-1", "2020-01-01", "", "Activo", ""],
      ["EXP-2", "PERSON-2", "EMP-2", "Docente", "DEP-B", "CC-2", "2020-01-01", "", "Activo", ""]
    ]),
    ResourceOwnership: makeSheet([
      OWNERSHIP_HEADERS,
      ["OWN-1", "INST-1", "EXPEDIENTE_LABORAL", "EXP-1", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
      ["OWN-2", "INST-1", "EXPEDIENTE_LABORAL", "EXP-2", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""]
    ]),
    BoletasPago: makeSheet([
      PAYSLIP_HEADERS,
      ["BOL-1", "PLAN-1", "2026-11-30", "EXP-1", "Empleado 1", "2026-11", 100, 0, 100, "Emitida", "PAYROLLFILE123"],
      ["BOL-2", "PLAN-2", "2026-11-30", "EXP-2", "Empleado 2", "2026-11", 100, 0, 100, "Emitida", "PAYROLLFILE223"]
    ]),
    PlanillasNomenclatura: makeSheet([
      PLAN_HEADERS,
      ["PLAN-1", "2026-11-30", "2026-11", "EXP-1", "Empleado 1", "Docente", 100, 0, 0, 0, 0, 0, 0, 0, 100, "Cerrada", 0, 0, 0, 100],
      ["PLAN-2", "2026-11-30", "2026-11", "EXP-2", "Empleado 2", "Docente", 100, 0, 0, 0, 0, 0, 0, 0, 100, "Cerrada", 0, 0, 0, 100]
    ])
  };
  const actor = options.actor || { authorized: true, userId: "EMP-1", role: "Empleado", institutionId: "INST-1" };
  const state = {
    identityCalls: 0, permissionCalls: 0, lockAttempts: 0, lockReleases: 0,
    spreadsheetReads: 0, driveReads: 0, blobReads: 0, lockBusy: options.lockBusy === true,
    scope: options.scope || { valid: true, institutionWide: false, institutionId: "INST-1", departmentIds: ["DEP-A"] },
    permission: options.permission !== false,
    employeeSharing: options.employeeSharing || "PRIVATE",
    payrollSharing: options.payrollSharing || "PRIVATE",
    employeeHash: options.employeeHash || employeeHash,
    employeeBytes, payrollBytes
  };
  const files = {
    FILEID1234567890: {
      isTrashed: () => false, getSharingAccess: () => state.employeeSharing, getSize: () => state.employeeBytes.length,
      getBlob: () => { state.blobReads++; return { getBytes: () => Array.from(state.employeeBytes), getContentType: () => "application/pdf" }; },
      getMimeType: () => "application/pdf", getName: () => "contrato.pdf"
    },
    FILEID2234567890: {
      isTrashed: () => false, getSharingAccess: () => state.employeeSharing, getSize: () => state.employeeBytes.length,
      getBlob: () => { state.blobReads++; return { getBytes: () => Array.from(state.employeeBytes), getContentType: () => "application/pdf" }; },
      getMimeType: () => "application/pdf", getName: () => "contrato.pdf"
    },
    PAYROLLFILE123: {
      isTrashed: () => false, getSharingAccess: () => state.payrollSharing, getSize: () => state.payrollBytes.length,
      getBlob: () => { state.blobReads++; return { getBytes: () => Array.from(state.payrollBytes), getContentType: () => "application/pdf" }; },
      getMimeType: () => "application/pdf", getName: () => "boleta.pdf"
    },
    PAYROLLFILE223: {
      isTrashed: () => false, getSharingAccess: () => state.payrollSharing, getSize: () => state.payrollBytes.length,
      getBlob: () => { state.blobReads++; return { getBytes: () => Array.from(state.payrollBytes), getContentType: () => "application/pdf" }; },
      getMimeType: () => "application/pdf", getName: () => "boleta.pdf"
    }
  };
  const source = fs.readFileSync(path.join(ROOT, "backend/accounting-service/Code.gs"), "utf8");
  const names = [
    "doPost", "getEmployeeDocumentFile", "getPayrollReceiptPDFFile", "getPayrollReceiptPDFFileLocked_",
    "assertEmployeeExpedienteScopeAccess_", "assertResourceOwnershipForScope_", "extractDriveFileId",
    "readPrivateAccountingDocumentBinary_", "verifyAccountingDocumentIntegritySha256_",
    "logAccountingDocumentIntegrityEvent_", "computeDocumentSHA256", "getPayrollPlanHeaders_", "isValidPayrollPlanHeaders_"
  ];
  const code = names.map(name => extractFunction(source, name)).join("\n");
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    getVerifiedAccountingIdentity_: () => { state.identityCalls++; return actor; },
    validateRolePermission: () => { state.permissionCalls++; return { authorized: state.permission, code: "ROLE_PERMISSION_DENIED" }; },
    getVerifiedAccountingDepartmentScope_: () => state.scope,
    assertDocumentOperationPermission_: () => ({ authorized: true }),
    logDocumentPermissionDenial_: () => {},
    logStructuredEvent: () => {},
    apiResponseCorrelationId_: () => "CORR-1",
    textResponse: value => ({ content: JSON.stringify(value) }),
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return !state.lockBusy; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    SpreadsheetApp: { openById: () => { state.spreadsheetReads++; return { getSheetByName: name => sheets[name] || null }; } },
    DriveApp: { Access: { PRIVATE: "PRIVATE" }, getFileById: id => { state.driveReads++; return files[id] || null; } },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      computeDigest: (_algorithm, bytes) => Array.from(crypto.createHash("sha256").update(Buffer.from(bytes)).digest()),
      base64Encode: bytes => Buffer.from(bytes).toString("base64")
    },
    sheets, state
  };
  vm.runInNewContext(code, context, { timeout: 5000 });
  return { context, state, sheets };
}
function call(h, action, payload) {
  return unwrap(h.context.doPost({ postData: { contents: JSON.stringify({ action, payload: payload || {} }) } }));
}

test("ACCOUNTING doPost entrega documento laboral propio con hash y archivo privado", () => {
  const h = makeHarness();
  const result = call(h, "getEmployeeDocumentFile", { documentoId: "DOC-1" });
  assert.equal(result.status, "success");
  assert.equal(result.documentoId, "DOC-1");
  assert.equal(result.fileData, Buffer.from([1, 2, 3]).toString("base64"));
  assert.equal(result.integridadVerificada, true);
  assert.equal(h.state.identityCalls, 1);
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.lockReleases, 1);
});

test("ACCOUNTING doPost deniega documento de DEP-B a actor de DEP-A antes de abrir Drive", () => {
  const h = makeHarness({ actor: { authorized: true, userId: "ADMIN-1", role: "Administrador", institutionId: "INST-1" } });
  const result = call(h, "getEmployeeDocumentFile", { documentoId: "DOC-2", departmentId: "DEP-B" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.blobReads, 0);
});

test("ACCOUNTING doPost deniega documento laboral público o con hash alterado", () => {
  const publicFile = makeHarness({ employeeSharing: "ANYONE" });
  const publicResult = call(publicFile, "getEmployeeDocumentFile", { documentoId: "DOC-1" });
  assert.equal(publicResult.status, "error");
  assert.equal(publicResult.fileData, undefined);
  assert.equal(publicFile.state.blobReads, 0);
  const altered = makeHarness({ expectedEmployeeHash: "b".repeat(64) });
  const alteredResult = call(altered, "getEmployeeDocumentFile", { documentoId: "DOC-1" });
  assert.equal(alteredResult.status, "error");
  assert.equal(alteredResult.code, "DOCUMENT_INTEGRITY_MISMATCH");
  assert.equal(alteredResult.fileData, undefined);
});

test("ACCOUNTING doPost entrega boleta PDF privada del empleado autenticado", () => {
  const h = makeHarness();
  const result = call(h, "getPayrollReceiptPDFFile", { boletaId: "BOL-1" });
  assert.equal(result.status, "success");
  assert.equal(result.boletaId, "BOL-1");
  assert.equal(result.fileData, Buffer.from("%PDF-12").toString("base64"));
  assert.equal(result.mimeType, "application/pdf");
  assert.equal(h.state.identityCalls, 1);
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.lockReleases, 1);
});

test("ACCOUNTING doPost deniega boleta de DEP-B a administrador limitado a DEP-A antes de abrir Drive", () => {
  const h = makeHarness({
    actor: { authorized: true, userId: "ADMIN-1", role: "Administrador", institutionId: "INST-1" },
    scope: { valid: true, institutionWide: false, institutionId: "INST-1", departmentIds: ["DEP-A"] }
  });
  const result = call(h, "getPayrollReceiptPDFFile", { boletaId: "BOL-2", departmentId: "DEP-B" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.blobReads, 0);
});

test("ACCOUNTING doPost deniega boleta pública o PDF inválido sin filtrar bytes", () => {
  const publicFile = makeHarness({ payrollSharing: "ANYONE" });
  const publicResult = call(publicFile, "getPayrollReceiptPDFFile", { boletaId: "BOL-1" });
  assert.equal(publicResult.status, "error");
  assert.equal(publicResult.fileData, undefined);
  assert.equal(publicFile.state.blobReads, 0);
  const invalidPdf = makeHarness();
  invalidPdf.state.payrollBytes = Buffer.from("NOT-A-PDF");
  const invalidResult = call(invalidPdf, "getPayrollReceiptPDFFile", { boletaId: "BOL-1" });
  assert.equal(invalidResult.status, "error");
  assert.equal(invalidResult.fileData, undefined);
});

test("ACCOUNTING doPost no lee hojas ni Drive si el permiso es denegado o el lock está ocupado", () => {
  const denied = makeHarness({ permission: false });
  const deniedResult = call(denied, "getPayrollReceiptPDFFile", { boletaId: "BOL-1" });
  assert.equal(deniedResult.status, "error");
  assert.equal(denied.state.spreadsheetReads, 0);
  assert.equal(denied.state.driveReads, 0);
  const busy = makeHarness({ lockBusy: true });
  const busyResult = call(busy, "getEmployeeDocumentFile", { documentoId: "DOC-1" });
  assert.equal(busyResult.status, "error");
  assert.equal(busy.state.spreadsheetReads, 0);
  assert.equal(busy.state.driveReads, 0);
});
