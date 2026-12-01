"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
function makeImportContext(options={}){
 const actor=options.actor||{authorized:true,userId:"ADMIN-1",role:"Administrador",institutionId:"INST-1",membershipId:"MEM-1"};
 const changed=options.changedActor||actor,actors=[actor,changed];
 const stats={actorCalls:0,permissionCalls:0,opens:0,lockAttempts:0,releases:0,defaults:0};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  catalogActor_:()=>actors[Math.min(stats.actorCalls++,actors.length-1)],
  validateRolePermission:(verified,action)=>{
   assert.equal(action,"importCatalogItems");
   const i=stats.permissionCalls++;
   return{authorized:options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};
  },
  SpreadsheetApp:{openById:()=>{stats.opens++;return{};}},
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;},releaseLock:()=>{stats.releases++;}})},
  catalogEnsureDefaults_:()=>{stats.defaults++;},
  getStats:()=>stats
 };
 return ctx;
}
test("importCatalogItems exige permiso dinámico antes de abrir hojas o adquirir lock",()=>{
 const ctx=makeImportContext({permission:false});
 vm.runInNewContext(extract("importCatalogItems"),ctx);
 assert.throws(()=>ctx.importCatalogItems({items:[]}),/ROLE_PERMISSION_DENIED/);
 assert.equal(ctx.getStats().opens,0);
 assert.equal(ctx.getStats().lockAttempts,0);
 assert.equal(ctx.getStats().defaults,0);
});
test("importCatalogItems detiene la importación si el permiso se revoca bajo lock",()=>{
 const ctx=makeImportContext({permissionSequence:[true,false]});
 vm.runInNewContext(extract("importCatalogItems"),ctx);
 assert.throws(()=>ctx.importCatalogItems({items:[]}),/ROLE_PERMISSION_DENIED/);
 assert.equal(ctx.getStats().actorCalls,2);
 assert.equal(ctx.getStats().permissionCalls,2);
 assert.equal(ctx.getStats().opens,1);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().defaults,0);
 assert.equal(ctx.getStats().releases,1);
});
test("importCatalogItems rechaza cambio de identidad bajo lock antes de preparar catálogo",()=>{
 const changed={authorized:true,userId:"OTHER-1",role:"Administrador",institutionId:"INST-1",membershipId:"MEM-2"};
 const ctx=makeImportContext({changedActor:changed});
 vm.runInNewContext(extract("importCatalogItems"),ctx);
 assert.throws(()=>ctx.importCatalogItems({items:[]}),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(ctx.getStats().actorCalls,2);
 assert.equal(ctx.getStats().defaults,0);
 assert.equal(ctx.getStats().releases,1);
});
test("getPurchaseReceiptAssetCandidates exige su permiso antes de consultar la recepción",()=>{
 let opened=0,permissionCalls=0;
 const ctx={
  getVerifiedAccountingIdentity_:()=>({authorized:true,userId:"HR-1",role:"RecursosHumanos",institutionId:"INST-1"}),
  validateRolePermission:(actor,action)=>{permissionCalls++;assert.equal(action,"getPurchaseReceiptAssetCandidates");return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},
  SpreadsheetApp:{openById:()=>{opened++;throw new Error("No debe abrir hojas");}},
  purchaseAssetReceiptContext_:()=>{throw new Error("No debe consultar recepción");}
 };
 vm.runInNewContext(extract("getPurchaseReceiptAssetCandidates"),ctx);
 const result=ctx.getPurchaseReceiptAssetCandidates({recepcionId:"REC-1"});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(permissionCalls,1);
 assert.equal(opened,0);
});
