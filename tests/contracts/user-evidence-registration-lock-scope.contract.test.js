"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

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

test("el registro de conformidad verifica Drive entre dos locks breves", () => {
  const fn = extract("registerDocumentSignature");
  const firstRelease = fn.indexOf("firstLock.releaseLock()");
  const verifyAt = fn.indexOf("verifySignatureSourceFile_(");
  const finalLock = fn.indexOf("finalLock.tryLock(");
  assert.ok(firstRelease >= 0 && verifyAt > firstRelease && finalLock > verifyAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /SpreadsheetApp\.flush\(\)/);
  assert.ok(fn.indexOf("finalLock.releaseLock()") < fn.indexOf("logStructuredEvent("));
});

test("la solicitud de firma avanzada verifica Drive entre dos locks breves", () => {
  const fn = extract("createAdvancedSignatureRequest");
  const firstRelease = fn.indexOf("firstLock.releaseLock()");
  const verifyAt = fn.indexOf("verifySignatureSourceFile_(");
  const finalLock = fn.indexOf("finalLock.tryLock(");
  assert.ok(firstRelease >= 0 && verifyAt > firstRelease && finalLock > verifyAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /SpreadsheetApp\.flush\(\)/);
  assert.ok(fn.indexOf("finalLock.releaseLock()") < fn.indexOf("logStructuredEvent("));
});

test("la verificación de bytes de firma exige privacidad, PDF, límite y hash fuera del lock", () => {
  const fn = extract("verifySignatureSourceFile_");
  assert.match(fn, /DriveApp\.Access\.PRIVATE/);
  assert.match(fn, /maxSizeBytes:10 \* 1024 \* 1024/);
  assert.match(fn, /computeDocumentSHA256\(bytes\)/);
  assert.equal((fn.match(/DriveApp\.getFileById/g) || []).length, 2);
  assert.match(fn, /DOCUMENT_CHANGED_DURING_SIGNING/);
  assert.match(fn, /DOCUMENT_INTEGRITY_MISMATCH/);
});

test("el scope de documentos laborales admite snapshot verificado sin leer Drive bajo lock", () => {
  const fn = extract("assertAdvancedSignatureDocumentScope_");
  assert.match(fn, /skipBinaryRead/);
  assert.match(fn, /verifiedSnapshot/);
  assert.match(fn, /DOCUMENT_CHANGED_DURING_SIGNING/);
});

test("el certificado de auditoría verifica el PDF fuera del lock de autenticación", () => {
  const fn = extract("generateSignatureAuditCertificate");
  const releaseAt = fn.indexOf("authLock.releaseLock()");
  const verifyAt = fn.indexOf("verifySignatureSourceFile_(");
  assert.ok(releaseAt >= 0 && verifyAt > releaseAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /revalidateSignatureActionAfterLock_/);
});

test("la consulta de estado de firma verifica el PDF fuera del lock de autenticación", () => {
  const fn = extract("checkAdvancedSignatureStatus");
  const releaseAt = fn.indexOf("authLock.releaseLock()");
  const verifyAt = fn.indexOf("verifySignatureSourceFile_(");
  assert.ok(releaseAt >= 0 && verifyAt > releaseAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /DOCUMENT_INTEGRITY_MISMATCH/);
});

test("el despacho de documentos usa dos verificaciones Drive externas y solo snapshot Sheets bajo lock", () => {
  const fn = extract("registerDepartmentalDocumentDelivery");
  const secondSnapshotAt = fn.indexOf("var secondSnapshot = getIssuedDocumentSnapshot_");
  const lockAt = fn.indexOf("var lock = LockService.getScriptLock()");
  const metadataOnlyAt = fn.indexOf("skipDriveVerification:true");
  const releaseAt = fn.indexOf("lock.releaseLock()");
  const dispatchAt = fn.indexOf("dispatchDocumentDelivery_(");
  assert.ok(secondSnapshotAt > 0 && lockAt > secondSnapshotAt);
  assert.ok(metadataOnlyAt > lockAt && releaseAt > metadataOnlyAt);
  assert.ok(dispatchAt > releaseAt);
  assert.doesNotMatch(fn, /DriveApp/);
});

test("el snapshot de documento emitido omite Drive solo cuando el caller pide metadata-only", () => {
  const fn = extract("getIssuedDocumentSnapshot_");
  const skipAt = fn.indexOf("skipDriveVerification");
  const driveAt = fn.indexOf("DriveApp.getFileById");
  assert.ok(skipAt >= 0 && driveAt > skipAt);
  assert.match(fn, /metadataOnly:true/);
});

test("la apertura de entrega verifica Drive entre dos locks y persiste el acuse bajo el lock final", () => {
  const fn = extract("openDepartmentalDocumentDelivery");
  const firstRelease = fn.indexOf("firstLock.releaseLock()");
  const verifyAt = fn.indexOf("getIssuedDocumentSnapshot_(");
  const finalLock = fn.indexOf("finalLock.waitLock(");
  assert.ok(firstRelease >= 0 && verifyAt > firstRelease && finalLock > verifyAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /writeDocumentDeliveryRow_/);
  assert.equal((fn.match(/releaseLock/g) || []).length, 2);
});

test("la confirmación de recepción verifica Drive entre dos locks y conserva idempotencia", () => {
  const fn = extract("confirmDepartmentalDocumentReceipt");
  const firstRelease = fn.indexOf("firstLock.releaseLock()");
  const verifyAt = fn.indexOf("getIssuedDocumentSnapshot_(");
  const finalLock = fn.indexOf("finalLock.waitLock(");
  assert.ok(firstRelease >= 0 && verifyAt > firstRelease && finalLock > verifyAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /if \(row\[currentMap\.FechaConfirmacion\]\)/);
  assert.equal((fn.match(/releaseLock/g) || []).length, 2);
});

test("el despacho verifica el archivo antes del lock y compara metadata-only dentro del lock", () => {
  const fn = extract("dispatchDocumentDelivery_");
  const verifyAt = fn.indexOf("var preFinalizeSnapshot = getIssuedDocumentSnapshot_");
  const lockAt = fn.indexOf("var lock = LockService.getScriptLock()");
  const metadataAt = fn.indexOf("skipDriveVerification:true");
  assert.ok(verifyAt >= 0 && lockAt > verifyAt && metadataAt > lockAt);
  assert.doesNotMatch(fn, /DriveApp/);
  assert.match(fn, /preFinalizeSnapshot\.sha256 !== finalSnapshot\.sha256/);
});

test("las escrituras de estado de entrega hacen flush antes de liberar el lock", () => {
  const fn = extract("writeDocumentDeliveryRow_");
  assert.match(fn, /setValues\(\[row\]\)[\s\S]*SpreadsheetApp\.flush\(\)/);
});

test("la descarga de adjuntos libera los locks de migración antes de leer bytes en Drive", () => {
  const fn = extract("getAdministrativeRequestAttachment");
  const driveAt = fn.indexOf("DriveApp.getFileById");
  assert.ok(driveAt > fn.indexOf("schemaLock.releaseLock()"));
  assert.ok(driveAt > fn.indexOf("evidenceLock.releaseLock()"));
});

test("el envío institucional verifica adjuntos temporales antes del lock de mutación", () => {
  const fn = extract("submitInstitutionalFormRequest");
  const driveAt = fn.indexOf("DriveApp.getFileById");
  const mutationLockAt = fn.indexOf("const lock = LockService.getScriptLock()");
  assert.ok(driveAt >= 0 && mutationLockAt > driveAt);
  assert.doesNotMatch(extract("registerDocumentEvidence_"), /DriveApp/);
});

test("la recuperación de contraseña libera el lock de rate-limit antes de enviar correo", () => {
  const fn = extract("requestPasswordRecovery");
  assert.ok(fn.indexOf("rateLock.releaseLock()") < fn.indexOf("MailApp.sendEmail"));
});

test("los reintentos de notificación reservan y validan bajo lock pero envían fuera", () => {
  const fn = extract("retryFailedNotificationsQueue");
  assert.ok(fn.indexOf("reserveLock.releaseLock()") < fn.indexOf("MailApp.sendEmail"));
  assert.ok(fn.indexOf("preflightLock.releaseLock()") < fn.indexOf("MailApp.sendEmail"));
  assert.ok(fn.indexOf("MailApp.sendEmail") < fn.indexOf("finalizeLock.waitLock("));
});

test("el envío multicanal libera locks de deduplicación y preflight antes de MailApp", () => {
  const fn = extract("sendMultiChannelNotification");
  assert.ok(fn.indexOf("lock.releaseLock()") < fn.indexOf("MailApp.sendEmail"));
  assert.ok(fn.indexOf("preflightLock.releaseLock()") < fn.indexOf("MailApp.sendEmail"));
  assert.ok(fn.indexOf("MailApp.sendEmail") < fn.indexOf("finalizeLock.waitLock("));
});

test("la carpeta privada usa ID persistido fuera del lock y serializa solo la creación inicial", () => {
  const fn = extract("getOrCreatePrivateAttachmentFolder_");
  const cachedRead = fn.indexOf("properties.getProperty(propertyKey)");
  const firstDriveRead = fn.indexOf("DriveApp.getFolderById(cachedId)");
  const lockAt = fn.indexOf("lock.tryLock(");
  const createAt = fn.indexOf("root.createFolder(normalizedName)");
  const releaseAt = fn.indexOf("lock.releaseLock()");
  const finalDriveRead = fn.lastIndexOf("DriveApp.getFolderById(resolvedId)");
  assert.ok(cachedRead >= 0 && firstDriveRead > cachedRead && lockAt > firstDriveRead);
  assert.ok(createAt > lockAt && releaseAt > createAt && finalDriveRead > releaseAt);
  assert.match(fn, /properties\.setProperty\(propertyKey, resolvedId\)/);
  assert.match(fn, /ATTACHMENT_FOLDER_NOT_PRIVATE/);
});

test("el endpoint genérico de estado no puede mutar justificaciones de ausencia reservadas", () => {
  const fn = extract("updateRequestStatus");
  assert.match(fn, /Justificación de Ausencia/);
  assert.match(fn, /dedicated|dedicad|専用/i);
});

test("todos los flujos de subida verifican y crean adjuntos antes del lock de mutación", () => {
  const names = [
    "submitRequestEvidenceCorrection_", "submitStudentAbsenceJustification",
    "submitAdministrativeRequest", "registerPhysicalFormReception",
    "saveFormDraftSubmission", "submitInstitutionalFormRequest",
    "submitFormCorrectionRevision", "submitJointFamilyPayment"
  ];
  names.forEach(name => {
    const fn = extract(name);
    const createAt = Math.min(
      ...["createPrivateRequestAttachmentWithIntegrity_(", "createPrivateRequestAttachment_("]
        .map(term => { const at = fn.indexOf(term); return at < 0 ? Number.POSITIVE_INFINITY : at; })
    );
    const lockAt = fn.indexOf("LockService.getScriptLock", createAt);
    assert.ok(Number.isFinite(createAt) && lockAt > createAt, name + " debe verificar adjuntos antes del lock");
  });
});

function privateFolderHarness(options = {}) {
  const properties = new Map();
  const folders = new Map();
  const state = { lockCalls:0, releases:0, rootReads:0, folderIdReads:0, creates:0 };
  function makeFolder(id, name, sharing = "PRIVATE") {
    return {
      getId:() => id, getName:() => name, isTrashed:() => false,
      getSharingAccess:() => sharing,
      setSharing:(access) => { sharing = access; },
      setTrashed:() => { folders.delete(id); }
    };
  }
  const root = {
    getFoldersByName:name => {
      state.rootReads++;
      const found = Array.from(folders.values()).filter(folder => folder.getName() === name);
      let index = 0;
      return {hasNext:() => index < found.length,next:() => found[index++]};
    },
    createFolder:name => {
      state.creates++;
      const folder = makeFolder("FOLDER-" + state.creates,name,"ANYONE");
      folders.set(folder.getId(),folder);
      return folder;
    }
  };
  const context = {
    computeDocumentSHA256:() => "a".repeat(64),
    PropertiesService:{getScriptProperties:() => ({
      getProperty:key => properties.get(key) || null,
      setProperty:(key,value) => properties.set(key,String(value)),
      deleteProperty:key => properties.delete(key)
    })},
    DriveApp:{Access:{PRIVATE:"PRIVATE"},Permission:{NONE:"NONE"},
      getFolderById:id => {state.folderIdReads++;if(!folders.has(id))throw Error("NOT_FOUND");return folders.get(id);},
      getRootFolder:() => root},
    LockService:{getScriptLock:() => ({
      tryLock:() => {state.lockCalls++;if(options.onLock)options.onLock(properties,folders);return true;},
      releaseLock:() => {state.releases++;}
    })},
    enqueueDriveRecovery_:() => {}
  };
  vm.runInNewContext(extract("getOrCreatePrivateAttachmentFolder_"),context);
  return {context,properties,folders,state,makeFolder};
}

test("la carpeta privada crea una sola vez y reutiliza el ID persistido sin lock", () => {
  const h = privateFolderHarness();
  const first = h.context.getOrCreatePrivateAttachmentFolder_("IMA_ATTACHMENTS");
  assert.equal(first.getSharingAccess(),"PRIVATE");
  assert.equal(h.state.creates,1);
  assert.equal(h.state.lockCalls,1);
  assert.equal(h.state.releases,1);
  const second = h.context.getOrCreatePrivateAttachmentFolder_("IMA_ATTACHMENTS");
  assert.equal(second.getId(),first.getId());
  assert.equal(h.state.creates,1);
  assert.equal(h.state.lockCalls,1);
  assert.equal(h.state.folderIdReads,1);
});

test("una ejecución concurrente reutiliza el ID que otra ejecución persiste mientras espera el lock", () => {
  const key = "IMA_PRIVATE_ATTACHMENT_FOLDER_ID_" + "a".repeat(16);
  const h = privateFolderHarness({onLock:(properties,folders) => {
    const existing = {getId:() => "FOLDER-RACE",getName:() => "IMA_ATTACHMENTS",
      isTrashed:() => false,getSharingAccess:() => "PRIVATE"};
    folders.set("FOLDER-RACE",existing);
    properties.set(key,"FOLDER-RACE");
  }});
  h.context.getOrCreatePrivateAttachmentFolder_("IMA_ATTACHMENTS");
  assert.equal(h.state.creates,0);
  assert.equal(h.state.lockCalls,1);
  assert.equal(h.state.releases,1);
  assert.equal(h.state.folderIdReads,1);
});

test("un ID de carpeta obsoleto se reemplaza bajo lock sin duplicar una carpeta válida", () => {
  const h = privateFolderHarness();
  const key = "IMA_PRIVATE_ATTACHMENT_FOLDER_ID_" + "a".repeat(16);
  h.properties.set(key,"MISSING-ID");
  const result = h.context.getOrCreatePrivateAttachmentFolder_("IMA_ATTACHMENTS");
  assert.equal(result.getSharingAccess(),"PRIVATE");
  assert.equal(h.state.creates,1);
  assert.equal(h.properties.get(key),result.getId());
  assert.equal(h.state.lockCalls,1);
});

test("una carpeta cacheada que dejó de ser privada falla cerrada", () => {
  const h = privateFolderHarness();
  const shared = h.makeFolder("FOLDER-SHARED","IMA_ATTACHMENTS","ANYONE");
  h.folders.set(shared.getId(),shared);
  const key = "IMA_PRIVATE_ATTACHMENT_FOLDER_ID_" + "a".repeat(16);
  h.properties.set(key,shared.getId());
  assert.throws(() => h.context.getOrCreatePrivateAttachmentFolder_("IMA_ATTACHMENTS"),/ATTACHMENT_FOLDER_NOT_PRIVATE/);
  assert.equal(h.state.lockCalls,0);
});

test("el guardado de borradores difiere la limpieza Drive hasta después de liberar ScriptLock", () => {
  const fn = extract("saveFormDraftSubmission");
  const releaseAt = fn.indexOf("lock.releaseLock()");
  const cleanupAt = fn.lastIndexOf("cleanupFormDraftAttachments_(");
  assert.ok(releaseAt >= 0 && cleanupAt > releaseAt);
  assert.match(fn, /purgeExpiredFormDrafts_\(sheet, map, ss, new Date\(\), deferredCleanup\)/);
  assert.match(fn, /deferredCleanup\.forEach/);
});

test("la purga de borradores vencidos solo encola archivos cuando el caller mantiene el lock", () => {
  const fn = extract("purgeExpiredFormDrafts_");
  assert.match(fn, /deferredCleanup\.push\(\{attachments:items,reason:"formDraftExpiration"\}\)/);
  assert.match(fn, /else cleanupFormDraftAttachments_/);
  assert.doesNotMatch(fn, /DriveApp/);
});

test("descartar un borrador persiste el estado y libera el lock antes de borrar archivos", () => {
  const fn = extract("discardFormDraft");
  assert.ok(fn.indexOf("lock.releaseLock()") < fn.indexOf("cleanupFormDraftAttachments_("));
  assert.match(fn, /SpreadsheetApp\.flush\(\)/);
});

test("los comunicados institucionales notifican después de persistir y liberar el lock", () => {
  const fn = extract("createInstitutionalAnnouncement");
  assert.ok(fn.indexOf("SpreadsheetApp.flush()") < fn.indexOf("lock.releaseLock()"));
  assert.ok(fn.indexOf("lock.releaseLock()") < fn.indexOf("sendMultiChannelNotification("));
});

test("las solicitudes de autorización notifican después de liberar el lock de mutación", () => {
  const fn = extract("submitAuthorizationRequest");
  assert.ok(fn.indexOf("lock.releaseLock()") < fn.indexOf("sendMultiChannelNotification("));
});

test("los rollbacks de adjuntos en pagos y solicitudes ocurren antes de adquirir o después de liberar el lock", () => {
  const payment = extract("submitJointFamilyPayment");
  assert.ok(payment.indexOf("lock.tryLock(") < payment.indexOf("rollbackPrivateAttachment_("));
  assert.ok(payment.indexOf("rollbackPrivateAttachment_(") < payment.indexOf("const pagoId"));
  assert.ok(payment.lastIndexOf("rollbackPrivateAttachment_(") > payment.indexOf("lock.releaseLock()"));
  const request = extract("submitAdministrativeRequest");
  assert.ok(request.indexOf("if (!acquired)") < request.indexOf("rollbackPrivateAttachment_("));
  assert.ok(request.indexOf("rollbackPrivateAttachment_(") < request.indexOf("const authAfter"));
  assert.ok(request.lastIndexOf("rollbackPrivateAttachment_(") > request.indexOf("lock.releaseLock()"));
});
