"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
new vm.Script(source, { filename: "backend/academic-service/Code.gs" });

function extractFunction(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp("function\\s+" + escaped + "\\s*\\(").exec(source);
  assert.ok(match, "Missing function " + name);
  const next = source.indexOf("\nfunction ", match.index + 10);
  return source.slice(match.index, next < 0 ? source.length : next);
}

const functionNames = [
  "getStudentDocumentAccessTokenSecret_",
  "studentDocumentTokenHex_",
  "studentDocumentTokenConstantTimeEqual_",
  "studentDocumentTokenDigest_",
  "studentDocumentTokenSignature_",
  "createStudentDocumentAccessToken",
  "decodeStudentDocumentAccessToken_",
  "logStudentDocumentAccessDecision_",
  "studentDocumentAccessError_",
  "consumeStudentDocumentAccessToken_",
  "getSecureDocumentStream",
  "getStudentDocumentFile_",
  "getRequestPermissionAction_"
];
const extracted = functionNames.map(extractFunction).join("\n\n");

function makeHarness(options = {}) {
  const state = {
    now: 1796300000000,
    userId: "USER-1",
    role: "Secretary",
    sessionId: "SESSION-1",
    sessionActive: true,
    lockHeld: false,
    lockReleases: 0,
    uuid: 0,
    scriptProperties: new Map(),
    tokenCache: new Map(),
    deniedActions: new Set(options.deniedActions || []),
    scopeAllowed: true,
    integrityStatus: "success",
    fileId: "FILE-1",
    hash: "a".repeat(64),
    version: "1.0",
    bytes: Buffer.from("PDF-CONTENT"),
    auditEvents: [],
    permissionCalls: [],
    scopeCalls: 0,
    binaryCalls: 0
  };

  const row = [
    "DOC-1", "EXP-1", "SOL-1", "ACTA", "acta.pdf", state.fileId, "",
    new Date(state.now), "", "Pendiente", "USER-1", "", "", state.version,
    state.hash, state.hash, "", ""
  ];
  const headers = ["DocumentoID", "ExpedienteID", "SolicitudID", "Tipo", "NombreArchivo", "DriveFileID",
    "DriveUrl", "Fecha", "Observacion", "Estado", "Usuario", "X", "Y", "VersionDocumento",
    "SHA256", "HashSHA256", "Z", "DocumentoReferenciaID"];
  const sheet = { getDataRange: () => ({ getValues: () => [headers, row] }) };
  const expSheet = { getDataRange: () => ({ getValues: () => [["ExpedienteID"], ["EXP-1"]] }) };
  const workbook = { getSheetByName: name => name === "DocumentosEstudiante" ? sheet : name === "ExpedientesEstudiantes" ? expSheet : null };

  const lock = {
    tryLock: () => {
      if (state.lockHeld) return false;
      state.lockHeld = true;
      return true;
    },
    waitLock: ms => {
      assert.ok(ms === 5000 || ms === 10000);
      if (state.lockHeld) throw new Error("LOCK_BUSY");
      state.lockHeld = true;
    },
    releaseLock: () => {
      assert.equal(state.lockHeld, true);
      state.lockHeld = false;
      state.lockReleases++;
    }
  };

  const cache = {
    put: (key, value, ttl) => state.tokenCache.set(key, { value, expiresAt: state.now + ttl * 1000 }),
    get: key => {
      assert.equal(state.lockHeld, true, "single-use token lookup must be protected by ScriptLock");
      const item = state.tokenCache.get(key);
      if (!item || item.expiresAt <= state.now) {
        state.tokenCache.delete(key);
        return null;
      }
      return item.value;
    },
    remove: key => {
      assert.equal(state.lockHeld, true, "single-use token removal must be protected by ScriptLock");
      state.tokenCache.delete(key);
    }
  };

  const context = {
    STUDENT_DOCUMENT_ACCESS_TOKEN_TTL_SECONDS_: 60,
    SPREADSHEET_ID: "IN_MEMORY",
    Date: { now: () => state.now },
    LockService: { getScriptLock: () => lock },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: key => state.scriptProperties.get(key) || "",
        setProperty: (key, value) => state.scriptProperties.set(key, String(value))
      })
    },
    CacheService: { getScriptCache: () => cache },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      MacAlgorithm: { HMAC_SHA_256: "HMAC_SHA_256" },
      Charset: { UTF_8: "UTF-8" },
      base64Encode: value => Buffer.from(value).toString("base64"),
      base64Decode: value => Buffer.from(value, "base64"),
      newBlob: value => ({ getDataAsString: () => Buffer.from(value).toString("utf8") }),
      computeDigest: (_algorithm, value) => Array.from(crypto.createHash("sha256").update(Buffer.from(value)).digest()),
      computeHmacSignature: (_algorithm, value, secret) => Array.from(crypto.createHmac("sha256", String(secret)).update(String(value)).digest()),
      getUuid: () => "00000000-0000-4000-8000-" + String(++state.uuid).padStart(12, "0")
    },
    SpreadsheetApp: { openById: () => workbook },
    freshStudentDocumentRequestPayload_: request => Object.assign({}, request || {}),
    getVerifiedAcademicIdentity_: () => state.sessionActive ? { authorized: true, userId: state.userId, role: state.role, institutionId: "INST-1" } : { authorized: false, code: "VERIFIED_IDENTITY_REQUIRED" },
    getVerifiedRequestSessionClaims_: () => state.sessionActive ? { userId: state.userId, role: state.role, sessionId: state.sessionId, institutionId: "INST-1" } : null,
    assertDocumentOperationPermission_: () => ({ authorized: true, decision: { source: "LEGACY_RBAC_TRANSITION" } }),
    validateRolePermission: action => {
      state.permissionCalls.push(action);
      return { authorized: !state.deniedActions.has(action) };
    },
    assertStudentDocumentScopeAccess_: request => {
      state.scopeCalls++;
      state.lastScopeRequest = request;
      return { authorized: state.scopeAllowed };
    },
    verifyDocumentIntegritySha256: (fileId, hash) => {
      state.binaryCalls++;
      if (state.integrityStatus !== "success") return { status: "error", code: "DOCUMENT_INTEGRITY_MISMATCH" };
      if (fileId !== state.fileId || hash !== state.hash) return { status: "error", code: "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH" };
      return { status: "success", bytes: state.bytes, fileName: "acta.pdf", mimeType: "application/pdf",
        sizeBytes: state.bytes.length, hashSHA256: state.hash };
    },
    logStructuredEvent: (...args) => state.auditEvents.push(args)
  };

  vm.createContext(context);
  vm.runInContext(extracted + "\nthis.issue = createStudentDocumentAccessToken; this.stream = getSecureDocumentStream; this.decode = decodeStudentDocumentAccessToken_; this.permissionAction = getRequestPermissionAction_;", context);
  return { state, context, row };
}

function issue(harness, operation = "DOWNLOAD") {
  return harness.context.issue({ documentoId: "DOC-1", expedienteId: "EXP-1", solicitudId: "SOL-1", operation });
}

test("emite token HMAC efímero ligado a documento, versión, usuario, sesión y operación", () => {
  const h = makeHarness();
  const result = issue(h, "DOWNLOAD");
  assert.equal(result.status, "success");
  assert.ok(result.accessToken);
  assert.equal(result.expiresInSeconds, 60);
  assert.equal("fileData" in result, false);
  assert.equal("driveUrl" in result, false);
  const claims = h.context.decode(result.accessToken);
  assert.equal(claims.documentId, "DOC-1");
  assert.equal(claims.version, "1.0");
  assert.equal(claims.userId, "USER-1");
  assert.equal(claims.sessionId, "SESSION-1");
  assert.equal(claims.operation, "DOWNLOAD");
  assert.equal(claims.fileId, "FILE-1");
  assert.equal(claims.hashSHA256, h.state.hash);
});

test("el proxy entrega el binario una sola vez y vuelve a comprobar SHA-256", () => {
  const h = makeHarness();
  const token = issue(h, "DOWNLOAD").accessToken;
  const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(result.status, "success");
  assert.equal(result.fileData, h.state.bytes.toString("base64"));
  assert.equal(result.hashSHA256, h.state.hash);
  assert.equal(h.state.lastScopeRequest.expedienteId, "EXP-1");
  assert.equal(h.state.lastScopeRequest.solicitudId, "SOL-1");
  assert.equal("driveUrl" in result, false);
  assert.equal(h.state.binaryCalls, 1);
  const replay = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(replay.status, "error");
  assert.equal(replay.code, "DOCUMENT_ACCESS_TOKEN_REVOKED_OR_REPLAYED");
});

test("el token no puede cambiar de operación; una solicitud correcta aún puede consumirlo", () => {
  const h = makeHarness();
  const token = issue(h, "PREVIEW").accessToken;
  const wrong = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(wrong.code, "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH");
  const right = h.context.stream({ accessToken: token, operation: "PREVIEW" });
  assert.equal(right.status, "success");
  assert.ok(h.state.permissionCalls.includes("previewStudentDocument"));
});

test("permiso de preview y permiso de descarga se evalúan por separado", () => {
  const h = makeHarness({ deniedActions: ["previewStudentDocument"] });
  const result = issue(h, "PREVIEW");
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.tokenCache.size, 0);
});

test("un cambio de versión, DriveFileID o hash invalida el token antes de entregar bytes", () => {
  for (const mutate of [
    row => { row[13] = "2.0"; },
    row => { row[5] = "FILE-2"; },
    row => { row[15] = "b".repeat(64); }
  ]) {
    const h = makeHarness();
    const token = issue(h).accessToken;
    mutate(h.row);
    const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
    assert.equal(result.status, "error");
    assert.equal(result.code, "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH");
    assert.equal(h.state.binaryCalls, 0);
  }
});

test("el token queda ligado a la sesión y al usuario que lo emitió", () => {
  const h = makeHarness();
  const token = issue(h).accessToken;
  h.state.sessionId = "SESSION-2";
  const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_ACCESS_TOKEN_BINDING_MISMATCH");
  assert.equal(h.state.binaryCalls, 0);
});

test("una revocación de permiso consume el token y bloquea el acceso", () => {
  const h = makeHarness();
  const token = issue(h).accessToken;
  h.state.deniedActions.add("getStudentDocumentFile");
  const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  h.state.deniedActions.delete("getStudentDocumentFile");
  const replay = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(replay.code, "DOCUMENT_ACCESS_TOKEN_REVOKED_OR_REPLAYED");
});

test("lock ocupado no consume el token; la siguiente solicitud puede completarse", () => {
  const h = makeHarness();
  const token = issue(h).accessToken;
  h.state.lockHeld = true;
  const busy = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(busy.code, "DOCUMENT_ACCESS_LOCK_BUSY");
  h.state.lockHeld = false;
  const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(result.status, "success");
});

test("token vencido o manipulado se rechaza", () => {
  const expired = makeHarness();
  const expiredToken = issue(expired).accessToken;
  expired.state.now += 61000;
  assert.equal(expired.context.stream({ accessToken: expiredToken, operation: "DOWNLOAD" }).code, "DOCUMENT_ACCESS_TOKEN_INVALID");

  const tampered = makeHarness();
  const token = issue(tampered).accessToken;
  const forged = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
  assert.equal(tampered.context.stream({ accessToken: forged, operation: "DOWNLOAD" }).code, "DOCUMENT_ACCESS_TOKEN_INVALID");
});

test("alteración del binario bloquea la entrega aunque el token sea válido", () => {
  const h = makeHarness();
  const token = issue(h).accessToken;
  h.state.integrityStatus = "error";
  const result = h.context.stream({ accessToken: token, operation: "DOWNLOAD" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "DOCUMENT_INTEGRITY_MISMATCH");
});

test("la autorización por operación se resuelve también para los endpoints de token y stream", () => {
  const h = makeHarness();
  assert.equal(h.context.permissionAction("createStudentDocumentAccessToken", { operation: "PREVIEW" }), "previewStudentDocument");
  assert.equal(h.context.permissionAction("getSecureDocumentStream", { operation: "DOWNLOAD" }), "getStudentDocumentFile");
  assert.equal(h.context.permissionAction("getSecureDocumentStream", { operation: "PREVIEW" }), "previewStudentDocument");
});

test("el dispatcher expone el proxy y deshabilita la descarga binaria directa", () => {
  assert.match(source, /case "createStudentDocumentAccessToken"\s*:\s*result\s*=\s*createStudentDocumentAccessToken\(payload\)/);
  assert.match(source, /case "getSecureDocumentStream"\s*:\s*result\s*=\s*getSecureDocumentStream\(payload\)/);
  assert.match(source, /case "getStudentDocumentFile"\s*:\s*result\s*=\s*\{\s*status:\s*"error",\s*code:\s*"SECURE_DOCUMENT_STREAM_REQUIRED"/);
});

test("secretaría y docente consumen tokens temporales y no llaman el endpoint binario antiguo", () => {
  const secretary = fs.readFileSync(path.join(__dirname, "../../js/secretary.js"), "utf8");
  const teacher = fs.readFileSync(path.join(__dirname, "../../js/teacher.js"), "utf8");
  for (const ui of [secretary, teacher]) {
    assert.match(ui, /createStudentDocumentAccessToken/);
    assert.match(ui, /getSecureDocumentStream/);
    assert.doesNotMatch(ui, /['"]getStudentDocumentFile['"]/);
  }
});

test("el dispatcher difiere la autorización de token/stream hasta la revalidación bajo lock", () => {
  const doPost = extractFunction("doPost");
  const stream = extractFunction("getSecureDocumentStream");
  const issueToken = extractFunction("createStudentDocumentAccessToken");
  assert.ok(doPost.includes('const deferredDocumentAuthorizationActions = ["createStudentDocumentAccessToken", "getSecureDocumentStream"]'));
  assert.ok(doPost.includes("deferredDocumentAuthorizationActions.indexOf(action) === -1"));
  assert.ok(issueToken.includes("validateRolePermission(permissionAction, freshRequest)"));
  assert.ok(stream.includes("consumeStudentDocumentAccessToken_(claims.tokenId, token, true)"));
  assert.ok(stream.indexOf("consumeStudentDocumentAccessToken_(claims.tokenId, token, true)") < stream.indexOf("validateRolePermission(permissionAction, freshRequest)"));
});

test("el catálogo central registra las rutas efímeras y el permiso de vista previa", () => {
  const userSource = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
  const marker = "PERMISSION_MATRIX_ACTION_CATALOG_=";
  const start = userSource.indexOf(marker);
  const end = userSource.indexOf(";\nconst PERMISSION_MATRIX_AUDIT_HEADERS_", start);
  assert.notEqual(start, -1, "Falta el catálogo central");
  assert.notEqual(end, -1, "Fin del catálogo central no encontrado");
  const catalog = JSON.parse(userSource.slice(start + marker.length, end));
  for (const action of ["createStudentDocumentAccessToken", "getSecureDocumentStream", "previewStudentDocument"]) {
    assert.ok(catalog.ACADEMIC.includes(action), "missing ACADEMIC action: " + action);
  }
});
