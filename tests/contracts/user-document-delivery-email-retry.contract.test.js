"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const SOURCE=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){
 const start=SOURCE.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Missing production function "+name);
 const next=/^function\s+[A-Za-z0-9_$]+\s*\(/gm;
 next.lastIndex=start+10;
 const match=next.exec(SOURCE);
 return SOURCE.slice(start,match?match.index:SOURCE.length);
}
function makeSheet(rows){
 const values=rows.map(row=>row.slice());
 return {
  getLastRow:()=>values.length,
  getLastColumn:()=>Math.max(1,...values.map(row=>row.length)),
  getDataRange:()=>({getValues:()=>values.map(row=>row.slice())}),
  getRange:(row,col,numRows=1,numCols=1)=>({
   getValues:()=>Array.from({length:numRows},(_,r)=>Array.from({length:numCols},(_,c)=>(values[row-1+r]||[])[col-1+c]??"")),
   setValue:value=>{if(!values[row-1])values[row-1]=[];values[row-1][col-1]=value;},
   setValues:matrix=>matrix.forEach((line,r)=>line.forEach((value,c)=>{if(!values[row-1+r])values[row-1+r]=[];values[row-1+r][col-1+c]=value;}))
  }),
  rows:()=>values
 };
}
function makeHarness(options={}){
 const headers=["NotificacionID","UserId","Titulo","Mensaje","Tipo","Categoria","Leido","EnlaceAccion","FechaRegistro","ClaveDeduplicacion","EstadoEntregaExterna","CorreoDestino","FechaUltimoIntentoCorreo"];
 const notifRow=[
  options.notificationId||"NTF-1","REC-1","Documento disponible","Aviso institucional","EntregaDocumental","Documentos",false,
  "https://portal.example.test/delivery","2026-12-01T00:00:00Z",
  options.deduplicationKey===undefined?"ENTREGA_DOCUMENTAL:ENT-1":options.deduplicationKey,
  options.status||"Pendiente_Reintento",options.email||"recipient@example.test",options.lastAttempt||""
 ];
 const notificationSheet=makeSheet([headers,notifRow]);
 const docMap={EntregaID:0,DestinatarioUserID:1,EstadoEnlace:2,FechaExpiracionEnlace:3,EstadoCorreo:4,UltimoError:5,HistorialEventosJSON:6};
 const docRow=["ENT-1","REC-1",options.linkState||"ACTIVO",options.expiry||new Date(Date.now()+86400000),options.documentEmailState||"PENDIENTE_REINTENTO","","[]"];
 const docSheet=makeSheet([["EntregaID","DestinatarioUserID","EstadoEnlace","FechaExpiracionEnlace","EstadoCorreo","UltimoError","HistorialEventosJSON"],docRow]);
 const stats={lockHeld:false,lockAttempts:0,lockReleases:0,mailCalls:0,events:0,writes:0,syncs:0,recipientChecks:0};
 const lock={
  waitLock:()=>{if(stats.lockHeld)throw new Error("LOCK_BUSY");stats.lockHeld=true;stats.lockAttempts++;},
  releaseLock:()=>{stats.lockHeld=false;stats.lockReleases++;}
 };
 const context={
  SPREADSHEET_ID:"SS-1",
  SpreadsheetApp:{openById:()=>({getSheetByName:name=>name==="BandejaNotificaciones"?notificationSheet:name==="EntregasDocumentales"?docSheet:null})},
  getOrCreateSheet:(_ss,name)=>{assert.equal(name,"BandejaNotificaciones");return notificationSheet;},
  LockService:{getScriptLock:()=>lock},
  MailApp:{sendEmail:args=>{assert.equal(stats.lockHeld,false,"MailApp must run outside ScriptLock");stats.mailCalls++;stats.emailArgs=args; if(options.mailFails)throw new Error("MAIL_TEMPORARY_FAILURE");}},
  escapeNotificationHtml_:value=>String(value),
  logStructuredEvent:()=>{},
  getDocumentDeliverySheetForRead_:()=>({status:"success",sheet:docSheet,map:docMap}),
  findDocumentDeliveryRow_:()=>({status:"success",rowNumber:2,row:docRow.slice()}),
  getDocumentDeliveryRecipient_:()=>{stats.recipientChecks++;return options.recipient||{status:"success",userId:"REC-1",email:"recipient@example.test",emailConsent:true};},
  appendDocumentDeliveryEvent_:()=>{stats.events++;},
  writeDocumentDeliveryRow_:(_sheet,_rowNumber,row)=>{stats.writes++;docRow.splice(0,docRow.length,...row);},
  syncDepartmentalDocumentEmailRetry_:()=>{stats.syncs++;return{status:"success",deliveryId:"ENT-1"};},
  getStats:()=>stats,
  notificationSheet,
  docSheet,
  docRow,
  docMap
 };
 vm.runInNewContext([
  extract("validateDepartmentalDocumentEmailRetry_"),
  extract("updateDepartmentalDocumentEmailRetryState_"),
  extract("retryFailedNotificationsQueue")
 ].join("\n"),context,{timeout:3000});
 return context;
}

test("document email retry validates consent and sends outside ScriptLock",()=>{
 const h=makeHarness();
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.status,"success");
 assert.equal(result.retriedCount,1);
 assert.equal(result.resolvedCount,1);
 assert.equal(h.getStats().mailCalls,1);
 assert.equal(h.getStats().lockHeld,false);
 assert.equal(h.getStats().lockReleases,2);
 assert.equal(h.getStats().syncs,1);
 assert.equal(h.notificationSheet.rows()[1][10],"Entregado");
});

test("document email retry cancels when consent has been revoked",()=>{
 const h=makeHarness({recipient:{status:"success",userId:"REC-1",email:"recipient@example.test",emailConsent:false}});
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.retriedCount,0);
 assert.equal(result.skippedPolicy,1);
 assert.equal(h.getStats().mailCalls,0);
 assert.equal(h.notificationSheet.rows()[1][10],"Cancelado_Por_Consentimiento");
 assert.equal(h.docRow[h.docMap.EstadoCorreo],"CONSENTIMIENTO_REVOCADO");
 assert.equal(h.getStats().writes,1);
});

test("document email retry cancels when the delivery link is revoked",()=>{
 const h=makeHarness({linkState:"REVOCADO"});
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.skippedPolicy,1);
 assert.equal(h.getStats().mailCalls,0);
 assert.equal(h.notificationSheet.rows()[1][10],"Cancelado_Enlace_No_Activo");
 assert.equal(h.docRow[h.docMap.EstadoCorreo],"ENLACE_NO_ACTIVO");
});

test("recent in-progress email reservation is not sent twice; stale reservation is recoverable",()=>{
 const recent=makeHarness({status:"Enviando_Correo",lastAttempt:new Date().toISOString()});
 const recentResult=recent.retryFailedNotificationsQueue({});
 assert.equal(recentResult.retriedCount,0);
 assert.equal(recent.getStats().mailCalls,0);

 const stale=makeHarness({status:"Enviando_Correo",lastAttempt:new Date(Date.now()-11*60*1000)});
 const staleResult=stale.retryFailedNotificationsQueue({});
 assert.equal(staleResult.retriedCount,1);
 assert.equal(staleResult.resolvedCount,1);
 assert.equal(staleResult.recoveredReservations,1);
 assert.equal(stale.getStats().mailCalls,1);
});

test("failed email returns to pending retry without losing notification identity",()=>{
 const h=makeHarness({mailFails:true});
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.retriedCount,1);
 assert.equal(result.resolvedCount,0);
 assert.equal(h.notificationSheet.rows()[1][10],"Pendiente_Reintento");
 assert.equal(h.notificationSheet.rows()[1][0],"NTF-1");
 assert.equal(h.getStats().mailCalls,1);
});


test("document email retry cancels when recipient email has changed",()=>{
 const h=makeHarness({recipient:{status:"success",userId:"REC-1",email:"new-address@example.test",emailConsent:true}});
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.skippedPolicy,1);
 assert.equal(h.getStats().mailCalls,0);
 assert.equal(h.notificationSheet.rows()[1][10],"Cancelado_Direccion_Desactualizada");
 assert.equal(h.docRow[h.docMap.EstadoCorreo],"EMAIL_DESTINO_CAMBIADO");
});

test("document email retry expires a stale link before sending",()=>{
 const h=makeHarness({expiry:new Date(Date.now()-1000)});
 const result=h.retryFailedNotificationsQueue({});
 assert.equal(result.skippedPolicy,1);
 assert.equal(h.getStats().mailCalls,0);
 assert.equal(h.notificationSheet.rows()[1][10],"Cancelado_Enlace_No_Activo");
 assert.equal(h.docRow[h.docMap.EstadoEnlace],"EXPIRADO");
 assert.equal(h.docRow[h.docMap.EstadoCorreo],"ENLACE_NO_ACTIVO");
});

test("document email retry preflight preserves snapshot and recipient for lock-boundary comparison",()=>{
 const helper=extract("validateDepartmentalDocumentEmailRetry_");
 assert.match(helper,/recipient:\s*recipient/);
 assert.match(helper,/snapshot:\s*validation\.snapshot/);
});

test("document email dispatch revalidates snapshot after MailApp before confirming delivery",()=>{
 const retry=extract("retryFailedNotificationsQueue");
 const send=extract("sendMultiChannelNotification");
 assert.ok(retry.indexOf("validateDocumentEmailRetrySnapshot_") < retry.indexOf("MailApp.sendEmail"));
 assert.ok(retry.lastIndexOf("validateDocumentEmailRetrySnapshot_") > retry.indexOf("MailApp.sendEmail"));
 assert.ok(send.indexOf("validateDocumentEmailRetrySnapshot_") < send.indexOf("MailApp.sendEmail"));
 assert.ok(send.lastIndexOf("validateDocumentEmailRetrySnapshot_") > send.indexOf("MailApp.sendEmail"));
 assert.match(retry,/isTerminalDepartmentalEmailRetryFailure_\(postSendValidation\.code\)/);
 assert.match(send,/isTerminalDepartmentalEmailRetryFailure_\(postSendValidation\.code\)/);
});

test("stale reservations are quarantined as unknown and never auto-resent",()=>{
 const retry=extract("retryFailedNotificationsQueue");
 assert.ok(retry.indexOf('current[10] = "Resultado_Desconocido"') < retry.indexOf("newNotificationReservationToken_()"));
 assert.match(retry,/MAIL_RESERVATION_STALE_RESULT_UNKNOWN/);
 assert.match(retry,/no se reenvía automáticamente/);
});

test("document delivery requires an explicit retry to rearm an unknown email result",()=>{
 const rearm=extract("rearmDepartmentalDocumentEmailRetry_");
 assert.match(rearm,/queueState === "Resultado_Desconocido"/);
 assert.match(rearm,/DOCUMENT_EMAIL_RETRY_REARMED_AFTER_UNKNOWN_RESULT/);
});

test("metadata-only snapshot checks do not perform Drive verification under ScriptLock",()=>{
 const validator=extract("validateDepartmentalDocumentDeliverySnapshot_");
 assert.match(validator,/getIssuedDocumentSnapshot_\(ss,\s*row\[map\.DocumentoID\],\s*row\[map\.SolicitudID\],\s*options\)/);
});

test("revocation terminalizes pending, in-flight, and unknown email reservations",()=>{
 const cancel=extract("cancelPendingDepartmentalDocumentEmailRetry_");
 assert.match(cancel,/state !== "Resultado_Desconocido"/);
 assert.match(cancel,/setValue\("Cancelado_Enlace_No_Activo"\)/);
 assert.match(cancel,/setValue\("")/);
});

test("expired and revoked delivery links terminalize unknown notification reservations",()=>{
 const validator=extract("expireDepartmentalDocumentDeliveryIfDue_");
 assert.match(validator,/cancelPendingDepartmentalDocumentEmailRetry_\(ss,deliveryId,reason\)/);
 assert.match(validator,/lockHeld === true/);
 assert.match(validator,/DELIVERY_LINK_REVOKED/);
});

test("lock-held metadata snapshot paths declare lockHeld and skip Drive verification",()=>{
 const rearm=extract("rearmDepartmentalDocumentEmailRetry_");
 const retry=extract("retryFailedNotificationsQueue");
 const send=extract("sendMultiChannelNotification");
 assert.match(rearm,/skipDriveVerification:true,lockHeld:true/);
 assert.match(retry,/skipDriveVerification:true,lockHeld:true/);
 assert.match(send,/skipDriveVerification:true,lockHeld:true/);
});

test("delivered notification reconciles document state without resending",()=>{
 const retry=extract("retryFailedNotificationsQueue");
 const sync=extract("syncDepartmentalDocumentEmailRetry_");
 assert.match(retry,/deliveryStatus === "Entregado"/);
 assert.match(retry,/syncDepartmentalDocumentEmailRetry_\(ss,deduplicationKey/);
 assert.match(sync,/DOCUMENT_EMAIL_NOTIFICATION_NOT_CONFIRMED/);
 assert.match(sync,/DOCUMENT_EMAIL_NOTIFICATION_RECIPIENT_MISMATCH/);
 assert.match(sync,/matches\[0\]\[10\].*Entregado/);
});

test("email reconciliation preserves terminal link state and records historical send",()=>{
 const sync=extract("syncDepartmentalDocumentEmailRetry_");
 assert.match(sync,/DOCUMENT_EMAIL_RECONCILED_SENT_AFTER_LINK_TERMINAL/);
 assert.match(sync,/linkStateAtReconciliation/);
 assert.doesNotMatch(sync,/row\[map\.EstadoEnlace\]\s*=/);
});

test("document notification identity must match the verified delivery recipient",()=>{
 const retry=extract("retryFailedNotificationsQueue");
 const send=extract("sendMultiChannelNotification");
 const rearm=extract("rearmDepartmentalDocumentEmailRetry_");
 assert.match(retry,/validation\.recipient\.userId[\s\S]*current\[1\]/);
 assert.match(retry,/validation\.recipient\.userId[\s\S]*reservation\.targetUser/);
 assert.match(send,/initialExternalValidation\.recipient\.userId[\s\S]*targetUser/);
 assert.match(send,/metadataValidation\.recipient\.userId[\s\S]*targetUser/);
 assert.match(rearm,/queued\.row\[1\].*row\[map\.DestinatarioUserID\]/);
 assert.match(retry,/latest\[1\][\s\S]*reservation\.targetUser/);
 assert.match(send,/latest\[1\][\s\S]*targetUser/);
});

test("pre-send reservation validation releases token without sending",()=>{
 const settle=extract("settleNotificationReservationAfterPreflightFailure_");
 const retry=extract("retryFailedNotificationsQueue");
 const send=extract("sendMultiChannelNotification");
 assert.match(settle,/latest\[13\] = ""/);
 assert.match(settle,/Pendiente_Reintento/);
 assert.doesNotMatch(settle,/MailApp\.sendEmail/);
 assert.match(retry,/settleNotificationReservationAfterPreflightFailure_/);
 assert.match(send,/settleNotificationReservationAfterPreflightFailure_/);
});

test("email consent failure does not block the internal platform notification",()=>{
 const dispatch=extract("dispatchDocumentDelivery_");
 const send=extract("sendMultiChannelNotification");
 assert.match(dispatch,/emailSuppressedReason = "EMAIL_CONSENT_REQUIRED"/);
 assert.match(dispatch,/emailRecipient: emailRecipient/);
 assert.doesNotMatch(dispatch,/throw new Error\("EMAIL_CONSENT_REQUIRED"\)/);
 assert.match(send,/initialStatus = targetEmail \? "Pendiente_Reintento" : "NO_SOLICITADO"/);
});

test("an explicitly authorized retry can enable email after initial no-consent delivery",()=>{
 const rearm=extract("rearmDepartmentalDocumentEmailRetry_");
 assert.match(rearm,/queueState === "NO_SOLICITADO"/);
 assert.match(rearm,/DOCUMENT_EMAIL_RETRY_REARMED_AFTER_OPT_IN/);
});

test("deduplicated notification returns its actual email state, not generic success",()=>{
 const send=extract("sendMultiChannelNotification");
 const dispatch=extract("dispatchDocumentDelivery_");
 assert.match(send,/emailState:duplicateEmailState/);
 assert.match(send,/emailSent:duplicateEmailState === "Entregado"/);
 assert.match(dispatch,/mapNotificationQueueStateToDocumentEmailState_/);
});

test("terminal and unknown email queue states map without changing platform delivery state",()=>{
 const mapper=extract("mapNotificationQueueStateToDocumentEmailState_");
 assert.match(mapper,/NO_SOLICITADO/);
 assert.match(mapper,/RESULTADO_DESCONOCIDO/);
 assert.match(mapper,/CONSENTIMIENTO_REVOCADO/);
 assert.match(mapper,/ENLACE_NO_ACTIVO/);
 assert.match(mapper,/DOCUMENTO_NO_VIGENTE/);
});

test("unified notifications recognize all multi-channel email terminal states",()=>{
 const helper=extract("isMultiChannelNotificationRow_");
 const unified=extract("getUnifiedNotifications");
 assert.match(helper,/NO_SOLICITADO/);
 assert.match(helper,/RESULTADO_DESCONOCIDO/);
 assert.match(helper,/state\.indexOf\("CANCELADO_"/);
 assert.match(unified,/estadoCorreo: multiChannel/);
 assert.match(unified,/estadoNotificacionInterna: "REGISTRADA"/);
});

test("departmental outbox separates internal notification read state from email and receipt",()=>{
 const outbox=extract("getDepartmentalOutbox");
 assert.match(outbox,/notificacionRegistrada/);
 assert.match(outbox,/notificacionLeida/);
 assert.match(outbox,/estadoCorreoCola/);
 assert.match(outbox,/estadoAcuse/);
 assert.match(outbox,/fechaApertura/);
});

test("marking an internal notification as read does not alter document opening or receipt",()=>{
 const mark=extract("markNotificationAsRead");
 const open=extract("openDepartmentalDocumentDelivery");
 const receipt=extract("confirmDepartmentalDocumentReceipt");
 assert.match(mark,/getRange\(matches\[0\]\.index \+ 1, 7\)\.setValue\(true\)/);
 assert.doesNotMatch(mark,/FechaApertura|FechaConfirmacion|EstadoAcuse|writeDocumentDeliveryRow_/);
 assert.match(open,/FechaApertura\] = new Date\(\)/);
 assert.match(open,/cancelPendingDepartmentalDocumentEmailRetry_/);
 assert.match(receipt,/FechaConfirmacion\] = new Date\(\)/);
 assert.match(receipt,/RECIBIDO_CONFIRMADO/);
});

test("automatic receipt mode is institution-scoped and only follows authenticated document opening",()=>{
 const mode=extract("getDocumentDeliveryReceiptMode_");
 const open=extract("openDepartmentalDocumentDelivery");
 const receipt=extract("confirmDepartmentalDocumentReceipt");
 const mark=extract("markNotificationAsRead");
 assert.match(mode,/institutionId/);
 assert.match(mode,/EXPLICITO_CLIC_CONFIRMACION/);
 assert.match(mode,/AUTOMATICO_POR_LECTURA/);
 assert.match(open,/getDocumentDeliveryReceiptMode_\(ss,institutionId\)/);
 assert.match(open,/DOCUMENT_RECEIPT_AUTO_BY_READ_WARNING/);
 assert.match(open,/no sustituye una firma o acuse legal avanzado/);
 assert.match(receipt,/confirmacionExplicita !== true/);
 assert.doesNotMatch(mark,/getDocumentDeliveryReceiptMode_|EstadoAcuse|FechaApertura/);
});

test("document opening reconciles expired or revoked link reservations in both lock phases",()=>{
 const open=extract("openDepartmentalDocumentDelivery");
 assert.match(open,/expireDepartmentalDocumentDeliveryIfDue_\(ss,String\(row\[map\.EntregaID\].*lockHeld:true\)/);
 assert.match(open,/expireDepartmentalDocumentDeliveryIfDue_\(ss,String\(currentRow\[currentMap\.EntregaID\].*lockHeld:true\)/);
 assert.doesNotMatch(open,/EstadoEnlace\] = "EXPIRADO"/);
});

test("dispatch and retry paths reconcile terminal links instead of leaving pending email reservations",()=>{
 const dispatch=extract("dispatchDocumentDelivery_");
 const retry=extract("retryDepartmentalDocumentDelivery");
 assert.match(dispatch,/expireDepartmentalDocumentDeliveryIfDue_\(ss,String\(updated\[map\.EntregaID\].*lockHeld:true\)/);
 assert.match(retry,/expireDepartmentalDocumentDeliveryIfDue_\(ss,String\(row\[map\.EntregaID\]/);
 assert.doesNotMatch(dispatch,/currentRow\[currentMap\.EstadoEnlace\] = "EXPIRADO"/);
});

test("opening idempotency is checked only after the final link state validation",()=>{
 const open=extract("openDepartmentalDocumentDelivery");
 assert.ok(open.lastIndexOf("var finalLinkState") < open.lastIndexOf("if (currentRow[currentMap.FechaApertura])"));
 assert.match(open,/finalLinkCheck = expireDepartmentalDocumentDeliveryIfDue_/);
});

test("explicit receipt is idempotent and bound to the opened document snapshot",()=>{
 const receipt=extract("confirmDepartmentalDocumentReceipt");
 assert.match(receipt,/confirmacionExplicita !== true/);
 assert.match(receipt,/DOCUMENT_MUST_BE_OPENED_BEFORE_RECEIPT/);
 assert.match(receipt,/SHA256Apertura/);
 assert.match(receipt,/row\[currentMap\.FechaConfirmacion\] = new Date\(\)/);
 assert.match(receipt,/row\[currentMap\.SHA256Confirmacion\] = snapshot\.sha256/);
 assert.match(receipt,/row\[currentMap\.EstadoAcuse\] = "RECIBIDO_CONFIRMADO"/);
 assert.match(receipt,/if \(row\[currentMap\.FechaConfirmacion\]\) return \{status:"success",idempotent:true/);
});

test("link revocation distinguishes unsent pending mail from an in-flight ambiguous result",()=>{
 const cancel=extract("cancelPendingDepartmentalDocumentEmailRetry_");
 assert.match(cancel,/state === "Pendiente_Reintento" \? "Cancelado_Enlace_No_Activo" : "Resultado_Desconocido"/);
 assert.match(cancel,/updateDepartmentalDocumentEmailRetryState_\(ss,key,"RESULTADO_DESCONOCIDO"/);
 assert.match(cancel,/MAIL_RESULT_UNKNOWN_DUE_LINK_TERMINAL/);
 assert.match(cancel,/ambiguousCount/);
});

test("unknown email outcomes cannot be overwritten by generic retry or reconciliation",()=>{
 const retry=extract("retryFailedNotificationsQueue");
 const sync=extract("syncDepartmentalDocumentEmailRetry_");
 const rearm=extract("rearmDepartmentalDocumentEmailRetry_");
 const mapper=extract("mapNotificationQueueStateToDocumentEmailState_");
 assert.match(retry,/deliveryStatus !== "Pendiente_Reintento"/);
 assert.match(retry,/deliveryStatus === "Entregado"/);
 assert.match(sync,/DOCUMENT_EMAIL_NOTIFICATION_NOT_CONFIRMED/);
 assert.match(rearm,/queueState === "Resultado_Desconocido"/);
 assert.match(rearm,/DOCUMENT_EMAIL_RETRY_REARMED_AFTER_UNKNOWN_RESULT/);
 assert.match(mapper,/Resultado_Desconocido/);
});
