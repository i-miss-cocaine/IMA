"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("el helper de almacenamiento verifica bytes, MIME y privacidad antes de marcar el adjunto", () => {
  const helper = extract("createPrivateRequestAttachmentWithIntegrity_");
  assert.match(helper, /storedHash !== sourceHash/);
  assert.match(helper, /storedBytes\.length !== sourceBytes\.length/);
  assert.match(helper, /storedMime && storedMime !== validation\.mimeType/);
  assert.match(helper, /file\.getSharingAccess\(\) !== DriveApp\.Access\.PRIVATE/);
  assert.match(helper, /storageIntegrityVerified:\s*true/);
});

test("registerDocumentEvidence_ exige metadatos verificados y no consulta Drive dentro de la sección crítica", () => {
  const register = extract("registerDocumentEvidence_");
  assert.match(register, /attachment\.storageIntegrityVerified !== true/);
  assert.match(register, /EVIDENCE_ATTACHMENT_STORAGE_NOT_VERIFIED/);
  assert.match(register, /requestMatches\[0\]\[requestMap\.Estado\]/);
  assert.doesNotMatch(register, /DriveApp|\.getBlob\s*\(|\.getSharingAccess\s*\(|\.isTrashed\s*\(/);
  assert.match(register, /sheet\.appendRow\(row\)/);
});

test("la compensación Drive de corrección de evidencias ocurre después de liberar ScriptLock", () => {
  const fn = extract("submitRequestEvidenceCorrection_");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
});

test("la compensación Drive de subsanación de formularios ocurre después de liberar ScriptLock", () => {
  const fn = extract("submitFormCorrectionRevision");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
});

test("la compensación Drive de la nueva justificación ocurre después de liberar ScriptLock", () => {
  const fn = extract("submitStudentAbsenceJustification");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /submitLock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
});

test("la compensación Drive de una solicitud administrativa ocurre después de liberar ScriptLock", () => {
  const fn = extract("submitAdministrativeRequest");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
});

test("la compensación Drive de un pago familiar ocurre después de liberar ScriptLock", () => {
  const fn = extract("submitJointFamilyPayment");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
});

test("la recepción física difiere el cleanup Drive de replay y rollback hasta después del lock", () => {
  const fn = extract("registerPhysicalFormReception");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_/);
  assert.match(fn, /replayResponse\s*=\s*\{/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /if \(replayResponse\) return replayResponse/);
});

test("la conversión de formulario difiere cleanup de adjuntos y borrador hasta después del lock", () => {
  const fn = extract("submitInstitutionalFormRequest");
  const catchAt = fn.lastIndexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.doesNotMatch(fn.slice(catchAt, finallyAt), /rollbackPrivateAttachment_|cleanupFormDraftAttachments_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*rollbackPrivateAttachment_/);
  assert.match(fn.slice(finallyAt), /lock\.releaseLock\(\)[\s\S]*cleanupFormDraftAttachments_/);
  assert.match(fn, /postLockResponse\s*=\s*\{/);
  assert.match(fn, /if \(postLockResponse\) return postLockResponse/);
});

test("la revisión de ausencias reserva el recurso y libera ScriptLock antes de Drive y UrlFetch", () => {
  const fn = extract("reviewAbsenceJustification");
  const reserveAt = fn.indexOf(".setValues([[reservationId, actorId, reservedAt");
  const releaseAt = fn.indexOf("reviewLock.releaseLock()");
  const createAt = fn.indexOf("callAcademicAbsenceService_(");
  const verifyAt = fn.indexOf("getEvidenceSnapshotForDecision_(");
  assert.ok(reserveAt >= 0 && releaseAt > reserveAt);
  assert.ok(createAt > releaseAt);
  assert.ok(verifyAt > releaseAt);
  assert.match(fn, /ABSENCE_REVIEW_FINALIZE_LOCK_TIMEOUT/);
  assert.match(fn, /ABSENCE_REVIEW_RESERVATION_LOST/);
  assert.match(fn, /ABSENCE_REVIEW_SNAPSHOT_CHANGED/);
});

test("la reserva de revisión tiene expiración superior al límite de ejecución y headers contiguos", () => {
  const sourceHeaders = source.slice(source.indexOf("const ABSENCE_REVIEW_RESERVATION_TTL_MS_"), source.indexOf("const USER_ABSENCE_REQUEST_EXTRA_HEADERS_"));
  assert.match(sourceHeaders, /8 \* 60 \* 1000/);
  assert.match(sourceHeaders, /DecisionReservationID.*DecisionReservationActorID.*DecisionReservationAt.*DecisionReservationAction/);
  const schema = extract("assertAbsenceReviewReservationSchema_");
  assert.match(schema, /map\[header\] !== start \+ index/);
});

test("la subsanación de ausencia no puede modificar evidencias durante una reserva activa", () => {
  const fn = extract("submitRequestEvidenceCorrection_");
  assert.match(fn, /ABSENCE_REVIEW_IN_PROGRESS/);
  assert.match(fn, /Date\.now\(\) - reservationAt < ABSENCE_REVIEW_RESERVATION_TTL_MS_/);
  assert.match(fn, /updatedRow\[currentMap\[key\]\] = ""/);
});

test("el borrado de reserva exige coincidir con el token de la operación", () => {
  const fn = extract("clearAbsenceReviewReservation_");
  assert.match(fn, /DecisionReservationID[\s\S]*String\(reservationId \|\| ""\)/);
  assert.match(fn, /ABSENCE_REVIEW_RESERVATION_SCHEMA_INVALID/);
});

test("un fallo al preparar la operación limpia la reserva parcial antes de liberar el lock", () => {
  const fn = extract("reviewAbsenceJustification");
  const catchAt = fn.indexOf("} catch (error)");
  const finallyAt = fn.indexOf("finally", catchAt);
  assert.ok(catchAt >= 0 && finallyAt > catchAt);
  assert.match(fn.slice(catchAt, finallyAt), /failedReservationColumn/);
  assert.match(fn.slice(catchAt, finallyAt), /currentReservation \|\| ""\) === reservationId/);
  assert.match(fn.slice(finallyAt), /reviewLock\.releaseLock\(\)/);
});

test("la corrección persiste el cambio de versión antes de liberar el lock", () => {
  const fn = extract("submitRequestEvidenceCorrection_");
  const writeAt = fn.indexOf("setValues([updatedRow])");
  const flushAt = fn.indexOf("SpreadsheetApp.flush()", writeAt);
  const releaseAt = fn.indexOf("lock.releaseLock()", writeAt);
  assert.ok(writeAt >= 0 && flushAt > writeAt && releaseAt > flushAt);
});
