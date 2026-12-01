"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extractFunction(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const actions=["getCatalogCategories","getCatalogUnits","getCatalogItems","exportCatalogItems"];
function context(options={}){
 const actor=options.actor||{userId:"STORE-1",role:"Almacenista",institutionId:"INST-1"};
 const stats={actorCalls:0,permissionCalls:[],lockAttempts:0,releases:0,spreadsheetReads:0};
 const ctx={
  catalogActor_:()=>{const i=stats.actorCalls++,seq=options.actorSequence||[actor,actor];return seq[Math.min(i,seq.length-1)];},
  validateRolePermission:(a,action)=>{stats.permissionCalls.push(action);const seq=options.permissionSequence;return{authorized:seq?!!seq[Math.min(stats.permissionCalls.length-1,seq.length-1)]:options.permission!==false};},
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return options.locked!==false;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetReads++;return{getSheetByName:()=>null};}}
 };
 vm.runInNewContext(["withCatalogActionReadAccess_",...actions].map(extractFunction).join("\n"),ctx);
 return{ctx,stats};
}
test("la lectura de catálogos exige permiso explícito antes de lock o acceso a hojas",()=>{
 for(const action of actions){
  const c=context({permission:false});
  assert.throws(()=>c.ctx[action]({}),/ROLE_PERMISSION_DENIED/,action);
  assert.equal(c.stats.lockAttempts,0,action);
  assert.equal(c.stats.spreadsheetReads,0,action);
 }
});
test("la lectura de catálogos revalida permiso tras adquirir lock",()=>{
 const c=context({permissionSequence:[true,false]});
 assert.throws(()=>c.ctx.getCatalogItems({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(c.stats.permissionCalls,["getCatalogItems","getCatalogItems"]);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("la lectura de catálogos rechaza cambio de identidad antes de consultar datos",()=>{
 const first={userId:"STORE-1",role:"Almacenista",institutionId:"INST-1"};
 const changed={userId:"STORE-2",role:"Almacenista",institutionId:"INST-1"};
 const c=context({actorSequence:[first,changed]});
 assert.throws(()=>c.ctx.exportCatalogItems({}),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("la lectura de catálogos devuelve el resultado bajo el actor revalidado y libera el lock",()=>{
 const c=context();
 const result=c.ctx.withCatalogActionReadAccess_({},"getCatalogItems",(p,actor)=>({userId:actor.userId}));
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{userId:"STORE-1"});
 assert.equal(c.stats.permissionCalls.length,2);
 assert.equal(c.stats.lockAttempts,1);
 assert.equal(c.stats.releases,1);
});
test("cada endpoint de catálogo usa su permiso de operación y no un permiso genérico",()=>{
 for(const action of actions){
  const fn=extractFunction(action);
  assert.ok(fn.includes('withCatalogActionReadAccess_(p,"'+action+'"'),action);
 }
});
