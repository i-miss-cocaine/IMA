"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const crypto=require("node:crypto");

const SOURCE_PATH=path.join(__dirname,"../../backend/user-service/Code.gs");
const SOURCE=fs.readFileSync(SOURCE_PATH,"utf8");
const HASH=crypto.createHash("sha256").update("issued-document-v1").digest("hex");

function extract(name){
 const start=SOURCE.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Missing production function "+name);
 const next=/^function\s+[A-Za-z0-9_$]+\s*\(/gm;
 next.lastIndex=start+10;
 const match=next.exec(SOURCE);
 return SOURCE.slice(start,match?match.index:SOURCE.length);
}
function makeSheet(rows=[]){
 const values=rows.map(row=>row.slice());
 return {
  getLastRow:()=>values.length,
  getLastColumn:()=>values.length?Math.max(...values.map(row=>row.length)):0,
  getDataRange:()=>({getValues:()=>values.map(row=>row.slice())}),
  getRange:(row,col,count=1,width=1)=>({
   getValues:()=>Array.from({length:count},(_,r)=>Array.from({length:width},(_,c)=>(values[row-1+r]||[])[col-1+c]??"")),
   getValue:()=>values[row-1]?(values[row-1][col-1]??""):"",
   setValue:value=>{if(!values[row-1])values[row-1]=[];values[row-1][col-1]=value;},
   setValues:matrix=>matrix.forEach((line,r)=>line.forEach((value,c)=>{if(!values[row-1+r])values[row-1+r]=[];values[row-1+r][col-1+c]=value;}))
  }),
  appendRow:row=>values.push(row.slice()),
  rows:()=>values
 };
}
function makeHarness(options={}){
 const declaration=SOURCE.match(/var DOCUMENT_DELIVERY_HEADERS_ = \[[\s\S]*?\];/);
 assert.ok(declaration);
 const holder={};vm.runInNewContext(declaration[0],holder,{timeout:1000});
 const headers=holder.DOCUMENT_DELIVERY_HEADERS_;
 const deliverySheet=makeSheet();
 const ss={
  getSheetByName:name=>name==="EntregasDocumentales"?deliverySheet:null,
  insertSheet:name=>{assert.equal(name,"EntregasDocumentales");return deliverySheet;}
 };
 const state={
  actorId:"DIR-1",role:"Director",institutionId:"INST-1",departmentId:"DEP-A",
  identityCalls:0,permissionCalls:0,documentPermissionCalls:0,notificationCalls:0,
  lockHeld:false,lockAttempts:0,lockReleases:0,writeCalls:0,events:0,
  deniedActions:options.deniedActions||[],permissionDenied:options.permissionDenied===true,
  departmentAllowed:options.departmentAllowed!==false,
  recipient:options.recipient||{status:"success",userId:"STUDENT-1",email:"student@example.test",emailConsent:true},
  snapshot:options.snapshot||{status:"success",documentId:"DOC-1",solicitudId:"SOL-1",recipientUserId:"STUDENT-1",sha256:HASH,version:"1",fileName:"constancia.pdf"},
  revokeDuringNotification:options.revokeDuringNotification===true
 };
 const lock={
  waitLock:()=>{state.lockAttempts++;if(state.lockHeld||options.lockBusy)throw new Error("LOCK_TIMEOUT");state.lockHeld=true;},
  releaseLock:()=>{state.lockHeld=false;state.lockReleases++;}
 };
 let uuid=0;
 const context={
  SERVICE_CONTRACT_VERSION:"test",SPREADSHEET_ID:"SS-1",DOCUMENT_DELIVERY_HEADERS_:headers,
  SpreadsheetApp:{openById:()=>ss},
  LockService:{getScriptLock:()=>lock},
  Utilities:{getUuid:()=>"00000000-0000-4000-8000-"+String(++uuid).padStart(12,"0")},
  getUserVerifiedRole:payload=>{state.identityCalls++;payload._verifiedUserId=state.actorId;payload._verifiedRole=state.role;payload._verifiedInstitutionId=state.institutionId;return state.role;},
  validateRolePermission:(action,payload)=>{
   state.permissionCalls++;
   if(payload){payload._verifiedUserId=state.actorId;payload._verifiedRole=state.role;payload._verifiedInstitutionId=state.institutionId;}
   return {authorized:!state.permissionDenied&&state.deniedActions.indexOf(action)===-1,role:state.role};
  },
  checkAndRegisterIdempotencyKey:()=>null,
  getIdempotencyPayloadSignature:payload=>JSON.stringify(payload),
  saveIdempotentResult:()=>{},
  clearIdempotencyReservation_:()=>{},
  textResponse:value=>({content:JSON.stringify(value)}),
  logStructuredEvent:()=>{},
  getDocumentDeliverySenderContext_:(payload,action)=>{
   if(String(payload.__imaRouteAuthorizedAction||"")!==action)return{status:"error",code:"ROUTE_ACTION_MISMATCH"};
   return{status:"success",actorId:state.actorId,role:state.role,context:{institutionId:state.institutionId,departmentIds:[state.departmentId],activeDepartmentId:state.departmentId}};
  },
  revalidateDocumentDeliverySenderAfterLock_:(_payload,_action,sender)=>({status:"success",actorId:sender.actorId,role:sender.role,context:{institutionId:state.institutionId,departmentIds:[state.departmentId],activeDepartmentId:state.departmentId}}),
  assertAdvancedSignatureDocumentScope_:()=>options.scopeDenied?{authorized:false,code:"RESOURCE_SCOPE_DENIED"}:{authorized:true,documentId:"DOC-1",solicitudId:"SOL-1",documentSource:"DOCUMENTO_ESCOLAR_EMITIDO",departmentId:"DEP-A",institutionId:"INST-1",storedDocumentHash:HASH,documentVersion:"1"},
  assertUserDocumentOperationPermission_:(_payload,action)=>{state.documentPermissionCalls++;return{authorized:!state.deniedActions.includes(action),decision:{source:"E2E"}};},
  isDocumentDeliveryDepartmentAllowed_:()=>state.departmentAllowed,
  getIssuedDocumentSnapshot_:()=>state.snapshot,
  getDocumentDeliveryRecipient_:()=>state.recipient,
  getDocumentDeliveryPortalLink_:id=>"https://portal.example.test/document-delivery/"+encodeURIComponent(id),
  sendMultiChannelNotification:payload=>{
   state.notificationCalls++;
   if(state.revokeDuringNotification){
    const row=deliverySheet.rows()[1];
    if(row){row[headers.indexOf("EstadoEnlace")]="REVOCADO";}
   }
   return{status:"success",notificacionId:"NOTIF-"+state.notificationCalls,emailSent:!!payload.emailRecipient};
  },
  computeDocumentSHA256:value=>crypto.createHash("sha256").update(String(value)).digest("hex"),
  appendDocumentDeliveryEvent_:undefined,
  ss,deliverySheet,state,headers
 };
 const names=["doPost","ensureDocumentDeliverySheet_","getDocumentDeliverySheetForRead_","findDocumentDeliveryRow_","appendDocumentDeliveryEvent_","writeDocumentDeliveryRow_","registerDepartmentalDocumentDelivery","retryDepartmentalDocumentDelivery","revokeDepartmentalDocumentDeliveryLink","dispatchDocumentDelivery_"];
 vm.runInNewContext([declaration[0],...names.map(extract)].join("\n"),context,{timeout:7000});
 return{context,state,deliverySheet,headers};
}
function call(h,action,payload={}){
 const response=h.context.doPost({postData:{contents:JSON.stringify({action,payload})}});
 return response&&response.content?JSON.parse(response.content):response;
}
function rows(h){return h.deliverySheet.rows().slice(1);}

test("doPost registra entrega, valida snapshot, crea enlace activo y despacha una sola notificación",()=>{
 const h=makeHarness();
 const result=call(h,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-001",expirationDays:7});
 assert.equal(result.status,"success",JSON.stringify(result));
 assert.equal(result.estadoDespacho,"ACEPTADO_POR_PLATAFORMA");
 assert.equal(rows(h).length,1);
 const row=rows(h)[0],map=Object.fromEntries(h.headers.map((x,i)=>[x,i]));
 assert.equal(row[map.EstadoEnlace],"ACTIVO");
 assert.equal(row[map.EstadoDespacho],"ACEPTADO_POR_PLATAFORMA");
 assert.equal(row[map.SHA256Documento],HASH);
 assert.equal(row[map.NotificacionID],"NOTIF-1");
 assert.deepEqual(JSON.parse(row[map.HistorialEventosJSON]).map(e=>e.action),["DELIVERY_REQUESTED","DISPATCH_ACCEPTED_BY_PLATFORM"]);
 assert.equal(h.state.notificationCalls,1);
 assert.equal(h.state.lockHeld,false);
 assert.equal(h.state.lockReleases,2);
});

test("doPost register idempotency returns the existing delivery without duplicate dispatch",()=>{
 const h=makeHarness();
 const payload={documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-002"};
 const first=call(h,"registerDepartmentalDocumentDelivery",payload);
 const second=call(h,"registerDepartmentalDocumentDelivery",payload);
 assert.equal(first.status,"success");
 assert.equal(second.status,"success");
 assert.equal(second.idempotent,true);
 assert.equal(rows(h).length,1);
 assert.equal(h.state.notificationCalls,1);
});

test("doPost retry revalidates the snapshot and dispatches only a retryable active link",()=>{
 const h=makeHarness();
 const registered=call(h,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-003"});
 assert.equal(registered.status,"success");
 const row=rows(h)[0],map=Object.fromEntries(h.headers.map((x,i)=>[x,i]));
 row[map.EstadoDespacho]="PENDIENTE_REINTENTO";
 row[map.NotificacionID]="";
 const result=call(h,"retryDepartmentalDocumentDelivery",{deliveryId:registered.deliveryId});
 assert.equal(result.status,"success",JSON.stringify(result));
 assert.equal(result.estadoDespacho,"ACEPTADO_POR_PLATAFORMA");
 assert.equal(h.state.notificationCalls,2);
});

test("doPost retry rejects a changed document snapshot without dispatch",()=>{
 const h=makeHarness();
 const registered=call(h,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-004"});
 assert.equal(registered.status,"success");
 const row=rows(h)[0],map=Object.fromEntries(h.headers.map((x,i)=>[x,i]));
 row[map.EstadoDespacho]="PENDIENTE_REINTENTO";
 h.state.snapshot={...h.state.snapshot,sha256:"0".repeat(64)};
 const result=call(h,"retryDepartmentalDocumentDelivery",{deliveryId:registered.deliveryId});
 assert.equal(result.code,"DOCUMENT_VERSION_OR_HASH_CHANGED");
 assert.equal(h.state.notificationCalls,1);
});

test("doPost revoca el enlace bajo lock y una segunda revocación es idempotente",()=>{
 const h=makeHarness();
 const registered=call(h,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-005"});
 assert.equal(registered.status,"success");
 const first=call(h,"revokeDepartmentalDocumentDeliveryLink",{deliveryId:registered.deliveryId,motivo:"Solicitud cancelada"});
 const second=call(h,"revokeDepartmentalDocumentDeliveryLink",{deliveryId:registered.deliveryId});
 assert.equal(first.status,"success");
 assert.equal(first.estadoEnlace,"REVOCADO");
 assert.equal(second.status,"success");
 assert.equal(second.idempotent,true);
 const row=rows(h)[0],map=Object.fromEntries(h.headers.map((x,i)=>[x,i]));
 assert.equal(row[map.EstadoEnlace],"REVOCADO");
 assert.equal(JSON.parse(row[map.HistorialEventosJSON]).filter(e=>e.action==="DELIVERY_LINK_REVOKED").length,1);
 assert.equal(h.state.lockHeld,false);
});

test("doPost dispatch no revierte una revocación concurrente durante la notificación",()=>{
 const h=makeHarness({revokeDuringNotification:true});
 const result=call(h,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-006"});
 assert.equal(result.code,"DELIVERY_LINK_REVOKED");
 const row=rows(h)[0],map=Object.fromEntries(h.headers.map((x,i)=>[x,i]));
 assert.equal(row[map.EstadoEnlace],"REVOCADO");
 assert.equal(row[map.EstadoDespacho],"PENDIENTE_DESPACHO");
 assert.equal(h.state.notificationCalls,1);
 assert.equal(h.state.lockHeld,false);
});

test("doPost register fails closed for missing consent, foreign scope and denied permission",()=>{
 const consent=makeHarness({recipient:{status:"success",userId:"STUDENT-1",email:"student@example.test",emailConsent:false}});
 const consentResult=call(consent,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"CORREO",idempotencyKey:"DELIVERY-IDEMP-007"});
 assert.equal(consentResult.code,"EMAIL_CONSENT_REQUIRED");
 assert.equal(rows(consent).length,0);

 const scope=makeHarness({scopeDenied:true});
 const scopeResult=call(scope,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-008"});
 assert.equal(scopeResult.code,"RESOURCE_SCOPE_DENIED");
 assert.equal(rows(scope).length,0);

 const denied=makeHarness({deniedActions:["SHARE"]});
 const deniedResult=call(denied,"registerDepartmentalDocumentDelivery",{documentId:"DOC-1",solicitudId:"SOL-1",canal:"PLATAFORMA",idempotencyKey:"DELIVERY-IDEMP-009"});
 assert.equal(deniedResult.code,"DOCUMENT_PERMISSION_DENIED");
 assert.equal(rows(denied).length,0);
});
