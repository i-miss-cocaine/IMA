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
