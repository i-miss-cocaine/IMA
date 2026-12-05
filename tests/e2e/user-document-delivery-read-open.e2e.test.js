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
const FILE_ID = "FILE-ISSUED-123456789012";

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
      setValue: value => { if (!values[row - 1]) values[row - 1] = []; values[row - 1][col - 1] = value; },
      setValues: matrix => {
        matrix.forEach((line, r) => {
          const targetIndex = row - 1 + r;
          if (!values[targetIndex]) values[targetIndex] = [];
          line.forEach((value, c) => { values[targetIndex][col - 1 + c] = value; });
        });
      }
    }),
    appendRow: row => values.push(row.slice()),
    rows: () => values
  };
}

function unwrap(value) {
  return value && typeof value.content === "string" ? JSON.parse(value.content) : value;
}

function makeDeliveryRow(headers, overrides = {}) {
  const defaults = {
    EntregaID: "ENT-OPEN-1",
    InstitutionID: "INST-1",
    DepartmentID: "DEP-A",
    DocumentoID: "DOC-1",
    SolicitudID: "SOL-1",
    NombreDocumento: "constancia.pdf",
    VersionDocumento: "1",
    SHA256Documento: HASH,
    DestinatarioUserID: "STUDENT-1",
    RemitenteUserID: "DIR-1",
    RemitenteRole: "Director",
    Canal: "PLATAFORMA",
    EstadoDespacho: "ACEPTADO_POR_PLATAFORMA",
    EstadoCorreo: "NO_SOLICITADO",
    FechaSolicitud: new Date("2026-12-01T12:00:00.000Z"),
    FechaDespacho: new Date("2026-12-01T12:05:00.000Z"),
    EstadoAcuse: "PENDIENTE",
    FechaApertura: "",
    SHA256Apertura: "",
    FechaConfirmacion: "",
    SHA256Confirmacion: "",
    ConfirmadoPor: "",
    ObservacionRecepcion: "",
    IdempotencyKey: "IDEMP-ENT-1",
    CorrelationID: "CORR-ENT-1",
    HistorialEventosJSON: "[]",
    FechaExpiracionEnlace: new Date(Date.now() + 86400000),
    EstadoEnlace: "ACTIVO",
    FechaRevocacionEnlace: "",
    RevocadoPor: "",
    NotificacionID: "NOTIF-ENT-1",
    UltimoError: "",
    FechaActualizacion: ""
  };
  const data = Object.assign({}, defaults, overrides);
  return headers.map(header => data[header] === undefined ? "" : data[header]);
}

function makeHarness(options = {}) {
  const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
  const headerDeclaration = source.match(/var DOCUMENT_DELIVERY_HEADERS_ = \[[\s\S]*?\];/);
  const permissionMapDeclaration = source.match(/var DOCUMENT_PERMISSION_LEGACY_PERMISSION_ACTION_MAP_ = \{[\s\S]*?\};/);
  assert.ok(headerDeclaration, "DOCUMENT_DELIVERY_HEADERS_ must be declared in production");
  assert.ok(permissionMapDeclaration, "legacy permission action map must exist");
  const headerContext = {};
  vm.runInNewContext(headerDeclaration[0], headerContext, { timeout: 1000 });
  const headers = headerContext.DOCUMENT_DELIVERY_HEADERS_;
  assert.ok(Array.isArray(headers) && headers.length > 0);

  const state = {
    actorId: options.actorId || "DIR-1",
    role: options.role || "Director",
    institutionId: options.institutionId || "INST-1",
    departmentIds: options.departmentIds || ["DEP-A"],
    activeDepartmentId: options.activeDepartmentId === undefined ? "DEP-A" : options.activeDepartmentId,
    institutionWide: options.institutionWide === true,
    identityCalls: 0,
    permissionCalls: 0,
    permissionActions: [],
    documentPermissionCalls: 0,
    permissionDenied: options.permissionDenied === true,
    documentPermissionDenied: options.documentPermissionDenied === true,
    lockBusy: options.lockBusy === true,
    lockAttempts: 0,
    lockReleases: 0,
    driveReads: 0,
    blobReads: 0,
    sheetOpens: 0,
    sharing: options.sharing || "PRIVATE",
    pdfBytes: Buffer.from(options.pdfBytes || PDF_BYTES)
  };

  const file = {
    isTrashed: () => false,
    getSharingAccess: () => state.sharing,
    getName: () => "constancia.pdf",
    getMimeType: () => "application/pdf",
    getBlob: () => {
      state.blobReads++;
      return { getBytes: () => Array.from(state.pdfBytes), getContentType: () => "application/pdf" };
    }
  };

  const deliveryRows = options.deliveryRows || [
    makeDeliveryRow(headers, { EntregaID: "ENT-A1", DepartmentID: "DEP-A", RemitenteUserID: "DIR-1" }),
    makeDeliveryRow(headers, { EntregaID: "ENT-A2", DepartmentID: "DEP-A", RemitenteUserID: "DIR-2" }),
    makeDeliveryRow(headers, { EntregaID: "ENT-B1", DepartmentID: "DEP-B", RemitenteUserID: "DIR-1" })
  ];
  const issuedHash = options.issuedHash || HASH;
  const issuedVersion = options.issuedVersion || "1";
  const issuedRows = options.issuedRows || [[
    "DOC-1", "INST-1", "STUDENT-1", "CERTIFICADO", "Constancia", "issued", "2026-12-01",
    FILE_ID, "application/pdf", "constancia.pdf", "", "", "", "", issuedHash, issuedVersion, "SOL-1"
  ]];

  const sheets = {
    EntregasDocumentales: makeSheet([headers.slice()].concat(deliveryRows.map(row => row.slice()))),
    DocumentosEscolaresEmitidos: makeSheet([[
      "DocumentoID","InstitutionID","DestinatarioUserID","Tipo","Nombre","Estado","FechaEmision",
      "DriveFileID","MimeType","NombreArchivo","Campo10","Campo11","Campo12","Campo13","SHA256","VersionDocumento","SolicitudID"
    ]].concat(issuedRows.map(row => row.slice())))
  };
  const ss = {
    getSheetByName: name => sheets[name] || null
  };

  let context;
  const lock = {
    waitLock: () => {
      state.lockAttempts++;
      if (state.lockBusy) throw new Error("LOCK_TIMEOUT");
    },
    releaseLock: () => { state.lockReleases++; }
  };

  context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-DELIVERY-1",
    getUserVerifiedRole: payload => {
      if (payload && payload.__identityVerified) return payload._verifiedRole;
      state.identityCalls++;
      payload._verifiedUserId = state.actorId;
      payload._verifiedRole = state.role;
      payload._verifiedInstitutionId = state.institutionId;
      payload.__identityVerified = true;
      payload._verifiedClaims = { institutionId: state.institutionId, membershipId: "MEM-1" };
      return state.role;
    },
    validateRolePermission: (action, payload) => {
      state.permissionCalls++;
      state.permissionActions.push(String(action || ""));
      context.getUserVerifiedRole(payload);
      return { authorized: !state.permissionDenied };
    },
    getUserContextScope: payload => ({
      status: "success",
      userId: payload._verifiedUserId,
      role: payload._verifiedRole,
      institutionId: state.institutionId,
      departmentIds: state.departmentIds,
      activeDepartmentId: state.activeDepartmentId,
      institutionWide: state.institutionWide
    }),
    getIdentityInstitutionId_: () => state.institutionId,
    assertUserDocumentOperationPermission_: () => {
      state.documentPermissionCalls++;
      return { authorized: !state.documentPermissionDenied, decision: { source: "E2E_FIXTURE" } };
    },
    checkAndRegisterIdempotencyKey: () => null,
    SpreadsheetApp: {
      openById: () => { state.sheetOpens++; return ss; }
    },
    LockService: { getScriptLock: () => lock },
    DriveApp: {
      Access: { PRIVATE: "PRIVATE" },
      getFileById: id => {
        state.driveReads++;
        assert.equal(id, FILE_ID);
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
        return { getBytes: () => Array.from(data), getDataAsString: () => data.toString("utf8"), getContentType: () => mimeType || "application/octet-stream" };
      },
      computeDigest: (_algorithm, bytes) => Array.from(crypto.createHash("sha256").update(Buffer.from(bytes)).digest())
    },
    logStructuredEvent: () => {},
    apiResponseCorrelationId_: () => "CORR-DELIVERY-E2E",
    textResponse: value => ({ content: JSON.stringify(value) }),
    Logger: { log: () => {} },
    ss,
    sheets,
    state,
    file
  };

  const names = [
    "doPost",
    "ensureDocumentDeliverySheet_",
    "getDocumentDeliverySheetForRead_",
    "getDocumentDeliveryAllowedDepartmentIds_",
    "isDocumentDeliveryDepartmentAllowed_",
    "getDocumentDeliverySenderContext_",
    "findDocumentDeliveryRow_",
    "appendDocumentDeliveryEvent_",
    "writeDocumentDeliveryRow_",
    "getIssuedDocumentSnapshot_",
    "getDocumentDeliveryReceiptMode_",
    "getDepartmentalOutbox",
    "getMyDepartmentalOutbox",
    "openDepartmentalDocumentDelivery",
    "computeDocumentSHA256"
  ];
  const code = [headerDeclaration[0], permissionMapDeclaration[0]].concat(names.map(name => extractFunction(source, name))).join("\n");
  vm.runInNewContext(code, context, { timeout: 7000 });
  return { context, state, sheets, headers, file };
}

function call(h, action, payload = {}) {
  return unwrap(h.context.doPost({ postData: { contents: JSON.stringify({ action, payload }) } }));
}

test("USER delivery schema declares every mapped field and has no duplicate headers", () => {
  const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
  const h = makeHarness();
  assert.equal(new Set(h.headers).size, h.headers.length);
  const start = source.indexOf("function ensureDocumentDeliverySheet_");
  const revokeStart = source.indexOf("function revokeDepartmentalDocumentDeliveryLink");
  const next = source.indexOf("\nfunction ", revokeStart + 10);
  const region = source.slice(start, next < 0 ? source.length : next);
  const fields = [...new Set([...region.matchAll(/\bmap\.([A-Za-z0-9_]+)/g)].map(match => match[1]))];
  for (const field of fields) assert.ok(h.headers.includes(field), "missing delivery schema field " + field);
});

test("USER doPost outbox scopes rows to institution and active department without exposing file links", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director" });
  const result = call(h, "getDepartmentalOutbox");
  assert.equal(result.status, "success", JSON.stringify(result));
  assert.equal(result.total, 2);
  assert.deepEqual(result.data.map(item => item.entregaId).sort(), ["ENT-A1", "ENT-A2"]);
  for (const item of result.data) {
    for (const key of ["fileData", "fileUrl", "driveFileId", "driveUrl", "url"]) assert.equal(item[key], undefined);
  }
  assert.equal(h.state.permissionCalls, 1);
  assert.deepEqual(h.state.permissionActions, ["getDepartmentalOutbox"]);
  assert.equal(h.state.driveReads, 0);
});

test("USER doPost my-outbox reutiliza permiso canónico de getDepartmentalOutbox", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director" });
  const result = call(h, "getMyDepartmentalOutbox");
  assert.equal(result.status, "success", JSON.stringify(result));
  assert.equal(result.total, 1);
  assert.equal(result.data[0].remitenteUserId, "DIR-1");
  assert.equal(h.state.permissionCalls, 1);
  assert.deepEqual(h.state.permissionActions, ["getMyDepartmentalOutbox"]);
  assert.equal(h.state.driveReads, 0);
});

test("USER sender helper directo conserva fallback de permiso cuando no hay marcador de doPost", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director" });
  const payload = { __identityVerified: true, _verifiedUserId: "DIR-1", _verifiedRole: "Director" };
  const result = h.context.getDocumentDeliverySenderContext_(payload, "getDepartmentalOutbox");
  assert.equal(result.status, "success");
  assert.equal(h.state.permissionCalls, 1);
  assert.deepEqual(h.state.permissionActions, ["getDepartmentalOutbox"]);
});

test("USER doPost elimina marcador falsificado y deniega outbox antes de leer la hoja", () => {
  const h = makeHarness({ actorId: "DIR-1", role: "Director", permissionDenied: true });
  const result = call(h, "getDepartmentalOutbox", { __imaRouteAuthorizedAction: "getDepartmentalOutbox" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.sheetOpens, 0);
});

test("USER outbox deniega filtro de departamento ajeno y remitente distinto", () => {
  const departmentHarness = makeHarness({ actorId: "DIR-1", role: "Director" });
  const departmentResult = call(departmentHarness, "getDepartmentalOutbox", { departamentoId: "DEP-B" });
  assert.equal(departmentResult.status, "error");
  assert.equal(departmentResult.code, "ACTIVE_SCOPE_NOT_ASSIGNED");

  const senderHarness = makeHarness({ actorId: "DIR-1", role: "Director" });
  const senderResult = call(senderHarness, "getDepartmentalOutbox", { remitenteUserId: "DIR-2" });
  assert.equal(senderResult.status, "error");
  assert.equal(senderResult.code, "OUTBOX_SENDER_MISMATCH");
});

test("USER doPost abre entrega privada solo al destinatario y registra acuse autenticado", () => {
  const h = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", deliveryRows: [
    makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })
  ] });
  const result = call(h, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" });
  assert.equal(result.status, "success", JSON.stringify(result));
  assert.equal(result.estadoAcuse, "APERTURA_AUTENTICADA");
  assert.equal(result.sha256, HASH);
  for (const key of ["fileData", "fileUrl", "driveFileId", "driveUrl", "url"]) assert.equal(result[key], undefined);
  const row = h.sheets.EntregasDocumentales.rows()[1];
  const map = Object.fromEntries(h.headers.map((header, index) => [header, index]));
  assert.ok(row[map.FechaApertura]);
  assert.equal(row[map.SHA256Apertura], HASH);
  assert.equal(JSON.parse(row[map.HistorialEventosJSON]).length, 1);
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.identityCalls, 1);
  assert.equal(h.state.driveReads, 1);
  assert.equal(h.state.blobReads, 1);
  assert.equal(h.state.lockAttempts, 1);
  assert.equal(h.state.lockReleases, 1);
});

test("USER open deniega permiso documental antes de leer Drive", () => {
  const h = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", documentPermissionDenied: true,
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  const result = call(h, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.blobReads, 0);
  assert.equal(h.state.lockReleases, 1);
});

test("USER open deniega tercero, enlace revocado y enlace expirado sin leer Drive", () => {
  const wrongRecipient = makeHarness({ actorId: "STUDENT-2", role: "Estudiante",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  assert.equal(call(wrongRecipient, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "DOCUMENT_DELIVERY_RECIPIENT_MISMATCH");
  assert.equal(wrongRecipient.state.driveReads, 0);

  const revoked = makeHarness({ actorId: "STUDENT-1", role: "Estudiante",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1", EstadoEnlace: "REVOCADO" })] });
  assert.equal(call(revoked, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code, "DELIVERY_LINK_REVOKED");
  assert.equal(revoked.state.driveReads, 0);

  const expired = makeHarness({ actorId: "STUDENT-1", role: "Estudiante",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1", FechaExpiracionEnlace: new Date(Date.now() - 1000) })] });
  assert.equal(call(expired, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code, "DELIVERY_LINK_EXPIRED");
  assert.equal(expired.state.driveReads, 0);
  const row = expired.sheets.EntregasDocumentales.rows()[1];
  const map = Object.fromEntries(expired.headers.map((header, index) => [header, index]));
  assert.equal(row[map.EstadoEnlace], "EXPIRADO");
  assert.equal(JSON.parse(row[map.HistorialEventosJSON]).length, 1);
  assert.equal(expired.state.lockReleases, 1);
});

test("USER open falla cerrado si el archivo emitido es público o el hash no coincide", () => {
  const publicFile = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", sharing: "ANYONE",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  assert.equal(call(publicFile, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "DOCUMENT_FILE_NOT_PRIVATE");
  assert.equal(publicFile.state.blobReads, 0);

  const wrongHash = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", issuedHash: "0".repeat(64),
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  assert.equal(call(wrongHash, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "DOCUMENT_HASH_MISMATCH");
  assert.equal(wrongHash.state.driveReads, 1);
  assert.equal(wrongHash.state.blobReads, 1);
});

test("USER open verifica versión y hash de snapshot contra la entrega y no duplica apertura", () => {
  const changed = makeHarness({ actorId: "STUDENT-1", role: "Estudiante",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1", VersionDocumento: "2" })] });
  assert.equal(call(changed, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "DOCUMENT_VERSION_OR_HASH_CHANGED");
  assert.equal(changed.sheets.EntregasDocumentales.rows()[1][changed.headers.indexOf("FechaApertura")], "");

  const opened = makeHarness({ actorId: "STUDENT-1", role: "Estudiante",
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1", FechaApertura: new Date("2026-12-02T12:00:00.000Z"), SHA256Apertura: HASH })] });
  const result = call(opened, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" });
  assert.equal(result.status, "success");
  assert.equal(result.idempotent, true);
  const row = opened.sheets.EntregasDocumentales.rows()[1];
  assert.equal(JSON.parse(row[opened.headers.indexOf("HistorialEventosJSON")]).length, 0);
  assert.equal(opened.state.lockReleases, 1);
});

test("USER open rechaza IDs ambiguos y timeout sin acceder a Drive", () => {
  const duplicateDelivery = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", deliveryRows: [
    makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" }),
    makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1", RemitenteUserID: "DIR-2" })
  ] });
  assert.equal(call(duplicateDelivery, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "DOCUMENT_DELIVERY_AMBIGUOUS");
  assert.equal(duplicateDelivery.state.driveReads, 0);

  const duplicateDocument = makeHarness({ actorId: "STUDENT-1", role: "Estudiante",
    issuedRows: [
      ["DOC-1","INST-1","STUDENT-1","CERTIFICADO","Constancia","issued","2026-12-01",FILE_ID,"application/pdf","constancia.pdf","","","","",HASH,"1","SOL-1"],
      ["DOC-1","INST-1","STUDENT-1","CERTIFICADO","Constancia","issued","2026-12-01",FILE_ID,"application/pdf","constancia.pdf","","","","",HASH,"1","SOL-1"]
    ],
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  assert.equal(call(duplicateDocument, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code,
    "ISSUED_DOCUMENT_AMBIGUOUS");
  assert.equal(duplicateDocument.state.driveReads, 0);

  const timeout = makeHarness({ actorId: "STUDENT-1", role: "Estudiante", lockBusy: true,
    deliveryRows: [makeDeliveryRow(makeHarnessHeaders(), { EntregaID: "ENT-OPEN-1" })] });
  assert.equal(call(timeout, "openDepartmentalDocumentDelivery", { deliveryId: "ENT-OPEN-1" }).code, "LOCK_TIMEOUT");
  assert.equal(timeout.state.driveReads, 0);
  assert.equal(timeout.state.lockReleases, 0);
});

function makeHarnessHeaders() {
  const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
  const declaration = source.match(/var DOCUMENT_DELIVERY_HEADERS_ = \[[\s\S]*?\];/);
  assert.ok(declaration);
  const holder = {};
  vm.runInNewContext(declaration[0], holder, { timeout: 1000 });
  return holder.DOCUMENT_DELIVERY_HEADERS_;
}
