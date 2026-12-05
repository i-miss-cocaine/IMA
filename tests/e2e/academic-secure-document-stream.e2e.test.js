"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");
const OWNERSHIP_HEADERS = ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"];
const HASH = crypto.createHash("sha256").update(Buffer.from("PDF-CONTENT")).digest("hex");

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
    getRange: (row, col, count, width) => ({
      getValues: () => values.slice(row - 1, row - 1 + (count || 1)).map(item => item.slice(col - 1, col - 1 + (width || item.length)))
    }),
    rows: () => values
  };
}
function unwrap(result) { return result && typeof result.content === "string" ? JSON.parse(result.content) : result; }

function makeHarness(options = {}) {
  const documentRow = ["DOC-1", "EXP-1", "", "ACTA", "acta.pdf", "FILE-1", "", "2026-12-01", "", "Pendiente", "USER-1", "", "", "1.0", HASH, HASH, "", ""];
  const documentSheet = makeSheet([
    ["DocumentoID", "ExpedienteID", "SolicitudID", "Tipo", "NombreArchivo", "DriveFileID", "DriveUrl", "Fecha", "Observacion", "Estado", "Usuario", "X", "Y", "VersionDocumento", "SHA256", "HashSHA256", "Z", "DocumentoReferenciaID"],
    documentRow
  ]);
  const ownershipSheet = makeSheet([
    OWNERSHIP_HEADERS,
    ["OWN-EXP-1", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-1", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""]
  ]);
  const sheets = {
    DocumentosEstudiante: documentSheet,
    ExpedientesEstudiantes: makeSheet([["ExpedienteID", "PersonaID"], ["EXP-1", "PER-1"]]),
    Usuarios: makeSheet([
      ["UserID", "", "", "", "", "", "Role", "", "", "PersonaID", "Estado"],
      ["USER-1", "", "", "", "", "", "Secretaría", "", "", "PER-1", "Activa"]
    ]),
    ResourceOwnership: ownershipSheet,
    AsignacionesAmbitosRoles: makeSheet([
      ["AsignacionAmbitoID", "UserID", "RoleID", "ScopeType", "ScopeValues", "Estado", "CreadoPor", "FechaCreacion", "FechaInicio", "FechaFin", "EsSuplente", "SuplenteDeUserID", "InstitutionID", "MembershipID", "ResponsibilityID"],
      ["ASIG-1", "USER-1", "Secretaría", "DEPARTAMENTO", "DEP-A", "ACTIVA", "SYS", "2026-01-01", "", "", "", "", "INST-1", "", "RESP-1"]
    ]),
    CatalogoRolesInternos: makeSheet([
      ["RolInternoID", "CodigoInterno", "NombreResponsabilidad", "Descripcion", "Departamento", "AreaAcademica", "TipoResponsabilidad", "VigenciaMeses", "PermiteSuplencia", "Estado", "CreadoPor", "FechaCreacion", "FechaActualizacion"],
      ["RESP-1", "SEC", "Gestión de expedientes", "", "DEP-A", "", "GESTION", "", false, "ACTIVO", "SYS", "2026-01-01", ""]
    ])
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const state = {
    lockHeld: false, lockBusy: false, lockAttempts: 0, lockReleases: 0, lastError: "",
    permissionCalls: [], verifySessionCalls: 0, uuid: 0,
    tokenCache: new Map(), driveReads: 0, deniedActions: new Set(options.deniedActions || []),
    fileSharing: options.fileSharing || "PRIVATE", fileTrashed: options.fileTrashed === true,
    bytes: Buffer.from("PDF-CONTENT")
  };
  const file = {
    isTrashed: () => state.fileTrashed,
    getSharingAccess: () => state.fileSharing,
    getName: () => "acta.pdf",
    getMimeType: () => "application/pdf",
    getBlob: () => ({
      getBytes: () => Array.from(state.bytes),
      getContentType: () => "application/pdf"
    })
  };
  const source = fs.readFileSync(path.join(ROOT, "backend/academic-service/Code.gs"), "utf8");
  const names = [
    "doPost", "createStudentDocumentAccessToken", "getSecureDocumentStream",
    "getStudentDocumentAccessTokenSecret_", "studentDocumentTokenHex_",
    "studentDocumentTokenConstantTimeEqual_", "studentDocumentTokenDigest_",
    "studentDocumentTokenSignature_", "decodeStudentDocumentAccessToken_",
    "consumeStudentDocumentAccessToken_", "freshStudentDocumentRequestPayload_",
    "studentDocumentAccessError_", "logStudentDocumentAccessDecision_",
    "getStudentDocumentFile_", "verifyDocumentIntegritySha256",
    "getPrivateStudentDocumentFile_", "computeDocumentSHA256",
    "getVerifiedAcademicIdentity_", "getVerifiedRequestSessionClaims_",
    "getRequestSessionToken_", "assertStudentDocumentScopeAccess_",
    "assertStudentExpedienteScopeAccess_", "getStudentPersonIdForUser_",
    "getVerifiedAcademicDepartmentScope_", "getVerifiedDepartmentScopeForSession_",
    "resolveInternalResponsibilityForRoleScope_", "assertResourceOwnershipForScope_",
    "clearRequestAuthorizationContext_", "getPermissionMatrixInstitutionId_",
    "apiResponseCorrelationId_"
  ];
  const code = names.map(name => {
    const fn = extractFunction(source, name);
    return name === "createStudentDocumentAccessToken"
      ? fn.replace('} catch (_) { return studentDocumentAccessError_(request, initialActor, documentId, "DOCUMENT_ACCESS_TOKEN_ISSUE_FAILED", ""); }','} catch (error) { state.lastError = String(error && error.stack || error); return studentDocumentAccessError_(request, initialActor, documentId, "DOCUMENT_ACCESS_TOKEN_ISSUE_FAILED", ""); }')
      : fn;
  }).join("\n");
  const cache = {
    put: (key, value, ttl) => state.tokenCache.set(key, { value, expiresAt: Date.now() + ttl * 1000 }),
    get: key => {
      assert.equal(state.lockHeld, true, "single-use token lookup must be protected by ScriptLock");
      const item = state.tokenCache.get(key);
      if (!item || item.expiresAt <= Date.now()) { state.tokenCache.delete(key); return null; }
      return item.value;
    },
    remove: key => {
      assert.equal(state.lockHeld, true, "single-use token removal must be protected by ScriptLock");
      state.tokenCache.delete(key);
    }
  };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    API_RESPONSE_VERSION: "1",
    SPREADSHEET_ID: "SS-1",
    STUDENT_DOCUMENT_ACCESS_TOKEN_TTL_SECONDS_: 60,
    RESOURCE_OWNERSHIP_REQUEST_CACHE_: new WeakMap(),
    DOCUMENT_PERMISSION_SERVICES_: ["ACADEMIC"],
    DOCUMENT_PERMISSION_OPERATIONS_: ["DOWNLOAD_ORIGINAL", "PREVIEW_CONTENT", "READ_METADATA"],
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => key === "IMA_DOCUMENT_ACCESS_TOKEN_SECRET" ? "S".repeat(64) : key === "IMA_INSTITUTION_ID" ? "INST-1" : "",
      setProperty: () => {}
    }) },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; if (state.lockBusy || state.lockHeld) return false; state.lockHeld = true; return true; },
      waitLock: () => { state.lockAttempts++; if (state.lockBusy || state.lockHeld) throw new Error("LOCK_BUSY"); state.lockHeld = true; },
      releaseLock: () => { assert.equal(state.lockHeld, true); state.lockHeld = false; state.lockReleases++; }
    }) },
    CacheService: { getScriptCache: () => cache },
    SpreadsheetApp: { openById: () => ss },
    DriveApp: { Access: { PRIVATE: "PRIVATE" }, Permission: { NONE: "NONE" }, getFileById: id => { state.driveReads++; assert.equal(id, "FILE-1"); return file; } },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      MacAlgorithm: { HMAC_SHA_256: "HMAC_SHA_256" },
      Charset: { UTF_8: "UTF-8" },
      getUuid: () => "00000000-0000-4000-8000-" + String(++state.uuid).padStart(12, "0"),
      base64Encode: value => Buffer.from(value).toString("base64"),
      base64Decode: value => Buffer.from(value, "base64"),
      newBlob: value => ({ getDataAsString: () => Buffer.from(value).toString("utf8") }),
      computeDigest: (_algorithm, value) => Array.from(crypto.createHash("sha256").update(Buffer.from(value)).digest()),
      computeHmacSignature: (_algorithm, value, secret) => Array.from(crypto.createHmac("sha256", String(secret)).update(String(value)).digest())
    },
    verifySessionToken: token => {
      state.verifySessionCalls++;
      if (token !== "SESSION-A" && token !== "SESSION-B") return null;
      return { userId: "USER-1", role: "Secretaría", institutionId: "INST-1", sessionId: token };
    },
    validateRolePermission: action => {
      state.permissionCalls.push(action);
      return { authorized: !state.deniedActions.has(action), role: "Secretaría" };
    },
    assertDocumentOperationPermission_: () => ({ authorized: true }),
    logStructuredEvent: () => {},
    logDocumentPermissionDenial_: () => {},
    getSheetOrThrow: (spreadsheet, name) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error("SHEET_NOT_FOUND:" + name);
      return sheet;
    },
    textResponse: value => ({ content: JSON.stringify(value) }),
    logDebug: () => {},
    Logger: { log: () => {} },
    ss, sheets, state, documentRow
  };
  vm.runInNewContext(code, context, { timeout: 5000 });
  return { context, state, sheets, documentRow, file };
}
function call(h, action, payload) {
  return unwrap(h.context.doPost({ postData: { contents: JSON.stringify({ action, payload }) } }));
}
function issue(h, operation = "DOWNLOAD", sessionToken = "SESSION-A") {
  return call(h, "createStudentDocumentAccessToken", {
    sessionToken, operation, documentoId: "DOC-1", expedienteId: "EXP-1"
  });
}
function stream(h, token, operation = "DOWNLOAD", sessionToken = "SESSION-A") {
  return call(h, "getSecureDocumentStream", {
    sessionToken, accessToken: token, operation, documentoId: "DOC-1", versionDocumento: "1.0"
  });
}

test("ACADEMIC doPost emite token y entrega binario íntegro una sola vez", () => {
  const h = makeHarness();
  const issued = issue(h);
  assert.equal(issued.status, "success", JSON.stringify({ issued, lastError: h.state.lastError }));
  assert.ok(issued.accessToken);
  assert.equal(h.state.verifySessionCalls, 1);
  assert.deepEqual(h.state.permissionCalls, ["getStudentDocumentFile"]);
  assert.equal(h.state.lockAttempts, 1);
  assert.equal(h.state.lockReleases, 1);
  const delivered = stream(h, issued.accessToken);
  assert.equal(delivered.status, "success");
  assert.equal(delivered.fileData, Buffer.from("PDF-CONTENT").toString("base64"));
  assert.equal(delivered.hashSHA256, HASH);
  assert.equal("previewUrl" in delivered, false);
  assert.equal("downloadUrl" in delivered, false);
  assert.equal(h.state.verifySessionCalls, 2);
  assert.deepEqual(h.state.permissionCalls, ["getStudentDocumentFile", "getStudentDocumentFile"]);
  assert.equal(h.state.lockAttempts, 2);
  assert.equal(h.state.lockReleases, 2);
  const replay = stream(h, issued.accessToken);
  assert.equal(replay.status, "error");
  assert.equal(replay.code, "DOCUMENT_ACCESS_TOKEN_REVOKED_OR_REPLAYED");
  assert.equal("fileData" in replay, false);
  assert.equal(h.state.lockHeld, false);
});

test("ACADEMIC token PREVIEW no se puede reutilizar como DOWNLOAD y conserva uso PREVIEW", () => {
  const h = makeHarness();
  const issued = issue(h, "PREVIEW");
  assert.equal(issued.status, "success");
  const mismatch = stream(h, issued.accessToken, "DOWNLOAD");
  assert.equal(mismatch.status, "error");
  assert.equal(mismatch.code, "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH");
  const preview = stream(h, issued.accessToken, "PREVIEW");
  assert.equal(preview.status, "success");
  assert.equal(preview.fileData, Buffer.from("PDF-CONTENT").toString("base64"));
});

test("ACADEMIC stream rechaza cambios de ownership antes de entregar bytes", () => {
  const h = makeHarness();
  const issued = issue(h);
  assert.equal(issued.status, "success");
  h.sheets.ResourceOwnership.rows()[1][4] = "DEP-B";
  const result = stream(h, issued.accessToken);
  assert.equal(result.status, "error");
  assert.equal("fileData" in result, false);
});

test("ACADEMIC stream rechaza cambio de versión/hash y archivo no privado o eliminado", () => {
  for (const mutate of [
    h => { h.sheets.DocumentosEstudiante.rows()[1][13] = "2.0"; },
    h => { h.sheets.DocumentosEstudiante.rows()[1][15] = "b".repeat(64); },
    h => { h.state.fileSharing = "ANYONE"; },
    h => { h.state.fileTrashed = true; }
  ]) {
    const h = makeHarness();
    const issued = issue(h);
    assert.equal(issued.status, "success");
    mutate(h);
    const result = stream(h, issued.accessToken);
    assert.equal(result.status, "error");
    assert.equal("fileData" in result, false);
  }
});

test("ACADEMIC stream mantiene token disponible si el lock está ocupado", () => {
  const h = makeHarness();
  const issued = issue(h);
  assert.equal(issued.status, "success");
  h.state.lockBusy = true;
  const busy = stream(h, issued.accessToken);
  assert.equal(busy.status, "error");
  assert.equal(busy.code, "DOCUMENT_ACCESS_LOCK_BUSY");
  h.state.lockBusy = false;
  const retry = stream(h, issued.accessToken);
  assert.equal(retry.status, "success");
});

test("ACADEMIC stream liga el token a sesión y permiso; una denegación no devuelve bytes", () => {
  const h = makeHarness();
  const issued = issue(h);
  assert.equal(issued.status, "success");
  const mismatch = stream(h, issued.accessToken, "DOWNLOAD", "SESSION-B");
  assert.equal(mismatch.status, "error");
  assert.equal(mismatch.code, "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH");
  const h2 = makeHarness({ deniedActions: ["getStudentDocumentFile"] });
  const issued2 = issue(h2);
  assert.equal(issued2.status, "error");
  assert.equal(issued2.code, "AUTH_PERMISSION_DENIED");
});
