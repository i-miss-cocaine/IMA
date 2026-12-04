"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
function makeContext(permissionResults=[false]){
 const actions=[],stats={scopeCalls:0,opens:0,lockAttempts:0,releases:0};
 const ctx={
  getUserVerifiedRole:payload=>{
   payload._verifiedUserId="SENDER-1";payload._verifiedRole="Director";
   payload._verifiedInstitutionId="INST-1";payload.__identityVerified=true;
   return "Director";
  },
  validateRolePermission:action=>{
   actions.push(action);
   const i=actions.length-1;
   return {authorized:!!permissionResults[Math.min(i,permissionResults.length-1)],code:"AUTH_PERMISSION_DENIED"};
  },
  getUserContextScope:()=>{stats.scopeCalls++;return{status:"success",authorized:true,userId:"SENDER-1",role:"Director",institutionId:"INST-1",departmentIds:["DEP-1"],institutionWide:false};},
  SpreadsheetApp:{openById:()=>{stats.opens++;throw new Error("No debe abrir hojas");}},
  assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;},releaseLock:()=>{stats.releases++;}})},
  getStats:()=>stats,
  getActions:()=>actions.slice()
 };
 return ctx;
}
for(const [name,action] of [
 ["registerDepartmentalDocumentDelivery","registerDepartmentalDocumentDelivery"],
 ["retryDepartmentalDocumentDelivery","retryDepartmentalDocumentDelivery"],
 ["getDepartmentalOutbox","getDepartmentalOutbox"],
 ["getMyDepartmentalOutbox","getDepartmentalOutbox"],
 ["revokeDepartmentalDocumentDeliveryLink","revokeDepartmentalDocumentDeliveryLink"]
]){
 test(name+" exige permiso dinámico exacto antes de consultar hojas",()=>{
  const ctx=makeContext([false]);
  vm.runInNewContext(extract("getDocumentDeliverySenderContext_")+"\n"+extract(name),ctx);
  const result=ctx[name]({});
  assert.equal(result.code,"AUTH_PERMISSION_DENIED");
  assert.deepEqual(ctx.getActions(),[action]);
  assert.equal(ctx.getStats().scopeCalls,0);
  assert.equal(ctx.getStats().opens,0);
 });
}
test("revokeDepartmentalDocumentDeliveryLink revalida permiso bajo lock y no lee ni modifica si fue revocado",()=>{
 const ctx=makeContext([true,false]);
 vm.runInNewContext([
  "getDocumentDeliverySenderContext_",
  "revalidateSignatureActionAfterLock_",
  "revalidateDocumentDeliverySenderAfterLock_",
  "revokeDepartmentalDocumentDeliveryLink"
 ].map(extract).join("\n"),ctx);
 const result=ctx.revokeDepartmentalDocumentDeliveryLink({deliveryId:"ENT-1"});
 assert.equal(result.code,"AUTH_PERMISSION_DENIED");
 assert.deepEqual(ctx.getActions(),["revokeDepartmentalDocumentDeliveryLink","revokeDepartmentalDocumentDeliveryLink"]);
 assert.equal(ctx.getStats().scopeCalls,1);
 assert.equal(ctx.getStats().opens,0);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().releases,1);
});
test("dispatchDocumentDelivery no envía notificación si la autorización cambió antes del despacho",()=>{
 const ctx=makeContext([false]);
 let sends=0;
 ctx.revalidateSignatureActionAfterLock_=()=>({userId:"SENDER-1",role:"Director"});
 ctx.revalidateDocumentDeliverySenderAfterLock_=(payload,action,sender)=>({status:"error",code:"AUTH_PERMISSION_DENIED"});
 ctx.isDocumentDeliveryDepartmentAllowed_=()=>true;
 ctx.sendMultiChannelNotification=()=>{sends++;return{status:"success"};};
 vm.runInNewContext(extract("dispatchDocumentDelivery_"),ctx);
 const map={EntregaID:0,DestinatarioUserID:1,Canal:2,CorrelationID:3,InstitutionID:4,DepartmentID:5};
 const row=["ENT-1","RECIP-1","PLATAFORMA","CORR-1","INST-1","DEP-1"];
 const result=ctx.dispatchDocumentDelivery_({}, {}, 2, row, map, "SENDER-1", "Director", {}, "retryDepartmentalDocumentDelivery");
 assert.equal(result.code,"AUTH_PERMISSION_DENIED");
 assert.equal(sends,0);
});
