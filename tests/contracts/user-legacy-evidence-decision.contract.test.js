"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const bytes = Buffer.from("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\nxref\n0 1\n0000000000 65535 f \ntrailer\n<< /Root 1 0 R >>\nstartxref\n10\n%%EOF\n");
const hash = crypto.createHash("sha256").update(bytes).digest("hex");
function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeContext(options = {}) {
  const state = { driveReads: 0, blobReads: 0, tamperEvents: 0, publicHandlerCalls: 0 };
  const file = {
    isTrashed: () => false,
    getSharingAccess: () => options.sharing || "PRIVATE",
    getName: () => options.fileName || "adjunto.pdf",
    getMimeType: () => "application/pdf",
    getBlob: () => {
      state.blobReads++;
      const current = options.bytes || bytes;
      return { getBytes: () => Array.from(current), getContentType: () => "application/pdf" };
    }
  };
  const context = {
    getIdentityInstitutionId_: () => "INST-A",
    DriveApp: { Access: { PRIVATE: "PRIVATE" }, getFileById: id => {
      state.driveReads++;
      assert.equal(id, "FILE-LEGACY-123456789012345");
      return file;
    }},
    Utilities: { base64Encode: input => Buffer.from(input).toString("base64") },
    validateFileBinaryIntegrity: (_encoded, name, config) => ({
      valid: options.invalidBinary !== true,
      mimeType: options.validationMime || "application/pdf",
      detectedFormat: "pdf",
      byteLength: (options.bytes || bytes).length
    }),
    computeDocumentSHA256: input => crypto.createHash("sha256").update(Buffer.from(input)).digest("hex"),
    logEvidenceTampering_: () => { state.tamperEvents++; },
    getEvidenceIntegrityPolicy_: () => options.policy || "ESTRICTA",
    getAdministrativeRequestAttachment: () => { state.publicHandlerCalls++; throw new Error("must not re-enter public handler"); }
  };
  const map = {
    InstitutionID: 20, SolicitudID: 0, AdjuntoUrl: 5, AdjuntoSHA256: 7,
    AdjuntoVersion: 8, AdjuntoSizeBytes: 9, AdjuntoMimeType: 10, AdjuntoIntegridadEstado: 11
  };
  const row = [];
  row[map.SolicitudID] = "SOL-LEGACY-1";
  row[map.InstitutionID] = options.institutionId || "INST-A";
  row[map.AdjuntoUrl] = "https://drive.google.com/file/d/FILE-LEGACY-123456789012345/view";
  row[map.AdjuntoSHA256] = options.expectedHash === undefined ? hash : options.expectedHash;
  row[map.AdjuntoVersion] = 1;
  row[map.AdjuntoSizeBytes] = bytes.length;
  row[map.AdjuntoMimeType] = "application/pdf";
  row[map.AdjuntoIntegridadEstado] = options.integrityState || "VERIFICADO";
  vm.runInNewContext(extractFunction("verifyLegacyRequestAttachmentForDecision_"), context);
  vm.runInNewContext(extractFunction("getEvidenceSnapshotForDecision_"), context);
  return { context, state, row, map, ss: {} };
}
function snapshot(h) {
  return h.context.getEvidenceSnapshotForDecision_(h.ss, "SOL-LEGACY-1", [], "REVIEWER-1", "Director", true, h.row, h.map);
}

test("la aprobación verifica adjunto heredado con contexto confiable sin reingresar al handler público", () => {
  const h = makeContext();
  const result = snapshot(h);
  assert.equal(result.status, "success");
  assert.equal(result.integrityWarning, false);
  assert.equal(result.snapshot[0].verified, true);
  assert.equal(result.snapshot[0].sha256, hash);
  assert.equal(h.state.driveReads, 1);
  assert.equal(h.state.blobReads, 1);
  assert.equal(h.state.publicHandlerCalls, 0);
});

test("el adjunto heredado de otra institución falla antes de consultar Drive", () => {
  const h = makeContext({ institutionId: "INST-B" });
  const result = snapshot(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.state.driveReads, 0);
  assert.equal(h.state.publicHandlerCalls, 0);
});

test("el adjunto heredado público se bloquea incluso bajo política de advertencia", () => {
  const h = makeContext({ sharing: "ANYONE", policy: "ADVERTENCIA_VISUAL_REVISOR" });
  const result = snapshot(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "ATTACHMENT_NOT_PRIVATE");
  assert.equal(h.state.blobReads, 0);
});

test("la discrepancia de hash falla bajo política estricta y registra el evento", () => {
  const h = makeContext({ expectedHash: "a".repeat(64) });
  const result = snapshot(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "EVIDENCE_TAMPERING_DETECTED");
  assert.equal(h.state.tamperEvents, 1);
});

test("la política de advertencia conserva el snapshot sin afirmar integridad", () => {
  const h = makeContext({ expectedHash: "a".repeat(64), policy: "ADVERTENCIA_VISUAL_REVISOR" });
  const result = snapshot(h);
  assert.equal(result.status, "success");
  assert.equal(result.integrityWarning, true);
  assert.equal(result.snapshot[0].verified, false);
  assert.equal(h.state.tamperEvents, 1);
});

test("un binario inválido nunca se degrada a advertencia de integridad", () => {
  const h = makeContext({ expectedHash: "", integrityState: "LEGACY_UNVERIFIED", policy: "ADVERTENCIA_VISUAL_REVISOR", invalidBinary: true });
  const result = snapshot(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "ATTACHMENT_BINARY_INVALID");
  assert.equal(h.state.publicHandlerCalls, 0);
});

test("la ausencia histórica de hash sí puede registrarse como advertencia explícita", () => {
  const h = makeContext({ expectedHash: "", integrityState: "LEGACY_UNVERIFIED", policy: "ADVERTENCIA_VISUAL_REVISOR" });
  const result = snapshot(h);
  assert.equal(result.status, "success");
  assert.equal(result.integrityWarning, true);
  assert.equal(result.snapshot[0].verified, false);
});
