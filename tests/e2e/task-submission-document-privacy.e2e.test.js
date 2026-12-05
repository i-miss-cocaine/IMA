"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const OWNERSHIP_HEADERS = ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"];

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
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) }),
    rows: () => values.map(row => row.slice())
  };
}
function unwrap(result) { return result && typeof result.content === "string" ? JSON.parse(result.content) : result; }

function makeHarness(options = {}) {
  const tables = {
    Usuarios: [
      ["UserID", "Nombre", "Grado", "Seccion", "", "", "Rol"],
      ["STU-A", "Alumno A", "7", "A", "", "", "Estudiante"],
      ["STU-B", "Alumno B", "7", "A", "", "", "Estudiante"]
    ],
    ExpedientesEstudiantes: [["ExpedienteID", "UserID"], ["EXP-A", "STU-A"], ["EXP-B", "STU-B"]],
    ResourceOwnership: [
      OWNERSHIP_HEADERS,
      ["OWN-EXP-A", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
      ["OWN-EXP-B", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-B", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""],
      ["OWN-TASK-A", "INST-1", "TAREA", "TASK-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""]
    ],
    Tareas: [
      ["TareaID", "Tipo", "Titulo", "Descripcion", "Parcial", "Asignatura", "Grado", "Seccion", "FechaLimite", "TareaOriginalID", "ProfesorID", "Estado", "Puntaje", "ArchivoUrl", "FechaDisponible", "TipoRecurso"],
      ["TASK-A", "Tarea", "Tarea privada A", "", "P1", "Matemáticas", "7", "A", "", "", "TEACH-A", "Activa", 100, "", "", "Tarea"]
    ],
    Entregas: [
      ["EntregaID", "TareaID", "EstudianteID", "Fecha", "FileID", "Calificacion", "Estado", "Comentario", "MimeType"],
      ["DEL-A", "TASK-A", "STU-A", "2026-12-01", "FILE-A", "", "Entregada", "", "application/pdf"]
    ],
    EntregasVersiones: [["VersionID", "EntregaID", "TareaID", "EstudianteID", "NumeroVersion", "Fecha", "FileID"]]
  };
  if (options.deliveries) tables.Entregas = options.deliveries;
  if (options.versions) tables.EntregasVersiones = options.versions;
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, makeSheet(rows)]));
  const ss = { getSheetByName: name => sheets[name] || null };
  const state = { driveReads: 0, identityCalls: 0, permissionCalls: 0 };
  const file = options.file || {
    isTrashed: () => false,
    getSharingAccess: () => "PRIVATE",
    getMimeType: () => "application/pdf",
    getName: () => "entrega.pdf",
    getSize: () => 1024
  };
  const source = fs.readFileSync(path.join(ROOT, "backend/task-service/Code.gs"), "utf8");
  const code = [
    extractFunction(source, "doPost"),
    extractFunction(source, "getSubmissionDocumentPreviewUrl"),
    extractFunction(source, "extractTaskServiceFileId"),
    extractFunction(source, "getTaskServiceSubmissionAccess_"),
    extractFunction(source, "assertTaskServiceStudentCanAccessTask"),
    extractFunction(source, "getTaskServiceStudentDepartmentScope_"),
    extractFunction(source, "getTaskServiceResourceOwnershipSnapshot_"),
    extractFunction(source, "assertTaskServiceResourceOwnership_"),
    extractFunction(source, "getTaskServiceUserProfile")
  ].join("\n");
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    TASK_RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    TASK_RESOURCE_OWNERSHIP_REQUEST_CACHE_: new WeakMap(),
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => key === "IMA_INSTITUTION_ID" ? "INST-1" : null }) },
    SpreadsheetApp: { openById: () => ss },
    DriveApp: {
      Access: { PRIVATE: "PRIVATE", ANYONE: "ANYONE", ANYONE_WITH_LINK: "ANYONE_WITH_LINK" },
      getFileById: id => { state.driveReads++; assert.equal(id, "FILE-A"); return file; }
    },
    getSheetOrThrow: (spreadsheet, name) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error("SHEET_NOT_FOUND:" + name);
      return sheet;
    },
    getVerifiedTaskIdentity_: () => { state.identityCalls++; return { authorized: true, userId: "STU-A", role: "Estudiante" }; },
    validateRolePermission: () => { state.permissionCalls++; return { authorized: true, role: "Estudiante" }; },
    clearRequestAuthorizationContext_: payload => {
      ["_verifiedUserId", "_verifiedRole", "_verifiedInstitutionId", "_verifiedDepartmentId",
        "_imaVerifiedTaskIdentity", "_imaVerifiedSessionClaims"].forEach(key => { if (payload) delete payload[key]; });
    },
    normalizeString: value => String(value || "").trim().toLowerCase(),
    isInTeacherList: (section, list) => String(list || "").split(",").map(value => value.trim()).includes(String(section || "").trim()),
    isTaskServiceAdministrativeRole: role => ["Administrador", "Dirección", "Secretaría"].includes(role),
    Logger: { log: () => {} },
    logDebug: () => {},
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: value => ({ content: value, setMimeType() { return this; } })
    },
    state,
    sheets
  };
  vm.runInNewContext(code, context, { timeout: 3000 });
  return { context, state, sheets };
}
function call(harness, payload = {}) {
  return unwrap(harness.context.doPost({
    postData: { contents: JSON.stringify({ action: "getSubmissionDocumentPreviewUrl", payload: Object.assign({ sessionToken: "AUTH-A", fileId: "FILE-A" }, payload) }) }
  }));
}

test("TASK doPost entrega preview/download solo para entrega autorizada y archivo privado", () => {
  const h = makeHarness();
  const result = call(h);
  assert.equal(result.status, "success");
  assert.equal(result.previewUrl, "https://drive.google.com/file/d/FILE-A/preview");
  assert.equal(result.downloadUrl, "https://drive.google.com/uc?export=download&id=FILE-A");
  assert.equal(h.state.driveReads, 1);
});

test("TASK rechaza archivo público y no devuelve enlaces ni metadatos del archivo", () => {
  const h = makeHarness({ file: {
    isTrashed: () => false, getSharingAccess: () => "ANYONE",
    getMimeType: () => "application/pdf", getName: () => "entrega.pdf", getSize: () => 1024
  } });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_FILE_NOT_PRIVATE");
  assert.equal("previewUrl" in result, false);
  assert.equal("downloadUrl" in result, false);
  assert.equal(h.state.driveReads, 1);
});

test("TASK falla cerrado si isTrashed no devuelve false explícito", () => {
  const h = makeHarness({ file: {
    isTrashed: () => undefined,
    getSharingAccess: () => "PRIVATE",
    getMimeType: () => "application/pdf",
    getName: () => "entrega.pdf",
    getSize: () => 1024
  } });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_FILE_PRIVACY_UNVERIFIABLE");
  assert.equal("previewUrl" in result, false);
  assert.equal("downloadUrl" in result, false);
});

test("TASK rechaza archivo en papelera antes de construir enlaces", () => {
  const h = makeHarness({ file: {
    isTrashed: () => true, getSharingAccess: () => "PRIVATE",
    getMimeType: () => "application/pdf", getName: () => "entrega.pdf", getSize: () => 1024
  } });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_FILE_UNAVAILABLE");
  assert.equal("previewUrl" in result, false);
  assert.equal("downloadUrl" in result, false);
});

test("TASK falla cerrado si Drive no permite verificar el estado de sharing", () => {
  const h = makeHarness({ file: {
    isTrashed: () => false,
    getMimeType: () => "application/pdf", getName: () => "entrega.pdf", getSize: () => 1024
  } });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_FILE_PRIVACY_UNVERIFIABLE");
  assert.equal("previewUrl" in result, false);
});

test("TASK no expone errores internos de Drive al construir el preview", () => {
  const h = makeHarness({ file: {
    isTrashed: () => false,
    getSharingAccess: () => "PRIVATE",
    getMimeType: () => { throw new Error("Drive denied FILE-A private document"); },
    getName: () => "secreto.pdf",
    getSize: () => 1024
  } });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_PREVIEW_UNAVAILABLE");
  assert.equal("previewUrl" in result, false);
  assert.equal("downloadUrl" in result, false);
  assert.equal(JSON.stringify(result).includes("FILE-A"), false);
  assert.equal(JSON.stringify(result).includes("Drive denied"), false);
  assert.equal(JSON.stringify(result).includes("secreto.pdf"), false);
});

test("TASK no abre Drive si la entrega pertenece a otro estudiante", () => {
  const deliveries = [
    ["EntregaID", "TareaID", "EstudianteID", "Fecha", "FileID", "Calificacion", "Estado", "Comentario", "MimeType"],
    ["DEL-B", "TASK-A", "STU-B", "2026-12-01", "FILE-A", "", "Entregada", "", "application/pdf"]
  ];
  const h = makeHarness({ deliveries });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(h.state.driveReads, 0);
  assert.equal("previewUrl" in result, false);
});

test("TASK no abre Drive cuando el FileID aparece en entregas ambiguas", () => {
  const deliveries = [
    ["EntregaID", "TareaID", "EstudianteID", "Fecha", "FileID", "Calificacion", "Estado", "Comentario", "MimeType"],
    ["DEL-A", "TASK-A", "STU-A", "2026-12-01", "FILE-A", "", "Entregada", "", "application/pdf"],
    ["DEL-X", "TASK-A", "STU-A", "2026-12-02", "FILE-A", "", "Entregada", "", "application/pdf"]
  ];
  const h = makeHarness({ deliveries });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(h.state.driveReads, 0);
  assert.equal("previewUrl" in result, false);
});
