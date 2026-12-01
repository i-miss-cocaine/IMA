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
function makeContext(options={}){
 const actor=options.actor||{authorized:true,userId:"ADMIN-1",role:"Administrador",institutionId:"INST-1",membershipId:"MEM-1"};
 const changed=options.changedActor||actor,actors=[actor,changed];
 const stats={identityCalls:0,permissionCalls:0,lockAttempts:0,releases:0,opens:0,sheetCalls:0,writes:0};
 const context={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>actors[Math.min(stats.identityCalls++,actors.length-1)],
  getDynamicPermissionsForRole:(role,service,action,institution)=>{
   assert.equal(service,"ACCOUNTING");assert.equal(action,"importDataWithColumnMapping");assert.equal(institution,"INST-1");
   const i=stats.permissionCalls++;
   return options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:options.permission!==false;
  },
  PropertiesService:{getScriptProperties:()=>({getProperty:()=> "INST-1"})},
  normalizeImportMappingProfile_:()=>({profileName:"Perfil",sourceSystem:"LEGACY",entityType:"empleado",destinationModule:"USER",sourceHeaders:["id"],columnMapping:{id:"id"},schemaFingerprint:"a".repeat(64)}),
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return true;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.opens++;return{};}},
  ensureImportMappingProfilesSheet_:()=>{stats.sheetCalls++;return{getDataRange:()=>({getValues:()=>[[]]}),appendRow:()=>{stats.writes++;}};},
  Utilities:{getUuid:()=>"UUID-1"},
  logStructuredEvent:()=>{},
  getStats:()=>stats
 };
 vm.runInNewContext(extract("importMappingProfileContext_")+"\n"+extract("saveImportMappingProfile"),context);
 return context;
}
test("saveImportMappingProfile exige permiso de importación antes de adquirir lock",()=>{
 const ctx=makeContext({permission:false});
 const result=ctx.saveImportMappingProfile({profileName:"Perfil"});
 assert.equal(result.code,"IMPORT_PERMISSION_DENIED");
 assert.equal(ctx.getStats().lockAttempts,0);
 assert.equal(ctx.getStats().opens,0);
});
test("saveImportMappingProfile revalida permiso bajo lock y no abre hojas si fue revocado",()=>{
 const ctx=makeContext({permissionSequence:[true,false]});
 const result=ctx.saveImportMappingProfile({profileName:"Perfil"});
 assert.equal(result.code,"IMPORT_PERMISSION_DENIED");
 assert.equal(ctx.getStats().identityCalls,2);
 assert.equal(ctx.getStats().permissionCalls,2);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().releases,1);
 assert.equal(ctx.getStats().opens,0);
 assert.equal(ctx.getStats().sheetCalls,0);
 assert.equal(ctx.getStats().writes,0);
});
test("saveImportMappingProfile rechaza cambio de usuario bajo lock antes de escribir",()=>{
 const changed={authorized:true,userId:"OTHER-1",role:"Administrador",institutionId:"INST-1",membershipId:"MEM-2"};
 const ctx=makeContext({changedActor:changed});
 const result=ctx.saveImportMappingProfile({profileName:"Perfil"});
 assert.equal(result.code,"VERIFIED_IDENTITY_CHANGED");
 assert.equal(ctx.getStats().identityCalls,2);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().releases,1);
 assert.equal(ctx.getStats().opens,0);
 assert.equal(ctx.getStats().writes,0);
});
