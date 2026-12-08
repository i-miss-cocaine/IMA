"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const backend = fs.readFileSync(path.join(root, "backend/academic-service/Code.gs"), "utf8");
const admissionHtml = fs.readFileSync(path.join(root, "admision.html"), "utf8");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("draft writes require a private capability, revision, lock, expiry and audit", () => {
  const save = extractFunction(backend, "saveAdmissionDraft");
  assert.match(save, /isValidOpaqueAdmissionAccessToken\(accessToken\)/);
  assert.match(save, /draftRevision/);
  assert.match(save, /LockService\.getScriptLock\(\)/);
  assert.match(save, /getAdmissionDraftTokenContext_/);
  assert.match(save, /ADMISSION_DRAFT_TTL_MS_/);
  assert.match(save, /DraftDataHash/);
  assert.match(save, /recordAdmissionDraftAuditSafely_/);
  assert.doesNotMatch(save, /borradorId/);
});

test("draft reads use only the capability and never expose the internal draft ID", () => {
  const read = extractFunction(backend, "getAdmissionDraft");
  assert.match(read, /draftAccessToken/);
  assert.match(read, /LockService\.getScriptLock\(\)/);
  assert.match(read, /getAdmissionDraftTokenContext_/);
  assert.match(read, /draftReference/);
  assert.match(read, /draftRevision/);
  assert.doesNotMatch(read, /borradorId/);
  assert.doesNotMatch(read, /emailResponsable|identificacion/);
});

test("capability resolution fails closed on duplicates, inactive state, expiry and data tampering", () => {
  const resolve = extractFunction(backend, "getAdmissionDraftTokenContext_");
  assert.match(resolve, /matches\.length > 1/);
  assert.match(resolve, /state !== "Borrador"/);
  assert.match(resolve, /ADMISSION_DRAFT_EXPIRED/);
  assert.match(resolve, /ADMISSION_DRAFT_DATA_INTEGRITY_FAILED/);
  assert.match(resolve, /AccessTokenExpiresAt/);
});

test("formal admission validates and consumes the exact draft capability", () => {
  const create = extractFunction(backend, "createAdmissionRequest");
  assert.match(create, /getAdmissionDraftTokenContext_/);
  assert.match(create, /consumeAdmissionDraftCapability_/);
  assert.match(create, /ADMISSION_DRAFT_NOT_FOUND/);
});

test("draft controls use cryptographic randomness and explicit capability recovery", () => {
  assert.match(admissionHtml, /window\.crypto\.getRandomValues/);
  assert.match(admissionHtml, /getAdmissionDraft/);
  assert.match(admissionHtml, /btn-recover-admission-draft/);
  assert.match(admissionHtml, /btn-copy-admission-draft-token/);
  assert.doesNotMatch(admissionHtml, /ngca_admission_draft_|draftKey|__imaAdmissionDraftTokens/);
});

test("draft references are distinct from internal IDs and rate/audit controls exist", () => {
  assert.match(backend, /PublicDraftReference/);
  assert.match(backend, /function generateAdmissionDraftReference_/);
  assert.match(backend, /ADMISSION_DRAFT_RATE_LIMIT_/);
  assert.match(backend, /function enforceAdmissionDraftRateLimit_/);
  assert.match(backend, /AuditoriaBorradoresAdmision/);
  assert.match(backend, /ADMISSION_DRAFT_AUDIT_HEADERS_/);
});

test("the draft capability is hashed before it enters idempotency signatures", () => {
  const sanitize = extractFunction(backend, "sanitizeIdempotencyPayload_");
  assert.match(sanitize, /draftAccessTokenHash/);
  assert.match(sanitize, /hashOpaqueAdmissionAccessToken\(token\)/);
});

test("retries are idempotent and older revisions cannot overwrite newer drafts", () => {
  const save = extractFunction(backend, "saveAdmissionDraft");
  assert.match(save, /revision < context\.revision/);
  assert.match(save, /revision === context\.revision/);
  assert.match(save, /ADMISSION_DRAFT_REVISION_CONFLICT/);
  assert.match(save, /setValues\(\[updatedRow\]\)/);
  const consume = extractFunction(backend, "consumeAdmissionDraftCapability_");
  assert.match(consume, /setValues\(\[updatedRow\]\)/);
});

test("the browser isolates concurrent saves and requires explicit conflict recovery", () => {
  assert.match(admissionHtml, /admissionDraftSaveRequestVersion/);
  assert.match(admissionHtml, /activeAdmissionDraftConflict/);
  assert.match(admissionHtml, /serverRevision > activeAdmissionDraftRevision/);
  assert.match(admissionHtml, /recoverAdmissionDraft/);
});

test("revoked draft capabilities are explicitly invalidated server-side", () => {
  const revoke = extractFunction(backend, "revokeAdmissionDraft");
  assert.match(revoke, /getAdmissionDraftTokenContext_/);
  assert.match(revoke, /enforceAdmissionDraftRateLimit_/);
  assert.match(revoke, /updatedRow\[6\] = "Revocado"/);
  assert.match(revoke, /recordAdmissionDraftAuditSafely_/);
  assert.match(backend, /"revokeAdmissionDraft"/);
  assert.match(admissionHtml, /btn-revoke-admission-draft/);
});

test("per-capability rate limits persist in the draft row rather than relying on volatile cache", () => {
  const limiter = extractFunction(backend, "enforceAdmissionDraftRateLimit_");
  assert.match(limiter, /RateWindowStartedAt/);
  assert.match(limiter, /RateWindowCount/);
  assert.match(limiter, /ADMISSION_DRAFT_RATE_LIMIT_/);
  assert.doesNotMatch(limiter, /CacheService/);
  assert.match(extractFunction(backend, "ensureAdmissionDraftSchema_"), /RateWindowCount/);
});

test("the private capability is not echoed in save responses", () => {
  const save = extractFunction(backend, "saveAdmissionDraft");
  assert.doesNotMatch(save, /draftAccessToken:\s*accessToken/);
  assert.match(save, /capabilityAccepted:\s*true/);
  assert.match(admissionHtml, /response\.capabilityAccepted !== true/);
});
