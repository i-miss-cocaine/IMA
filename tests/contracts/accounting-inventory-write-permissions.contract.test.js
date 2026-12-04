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
const request={departamento:"DEP-A",articulosJSON:JSON.stringify([{catalogItemId:"ITEM-1",cantidad:1,unidadMedida:"Unidad"}])};
const maintenance={activoIdUbicacion:"ASSET-1",descripcionFalla:"Falla de prueba"};
function context(options={}){
 const actor=options.actor||{userId:"STORE-1",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-1"};
 const stats={actorCalls:0,permissionCalls:[],scopeCalls:0,lockAttempts:0,releases:0,spreadsheetReads:0,events:[]};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  catalogActor_:()=>{const i=stats.actorCalls++,seq=options.actorSequence||[actor,actor];return seq[Math.min(i,seq.length-1)];},
  validateRolePermission:(a,action)=>{stats.permissionCalls.push(action);const seq=options.permissionSequence;return{authorized:seq?!!seq[Math.min(stats.permissionCalls.length-1,seq.length-1)]:options.permission!==false};},
  inventoryAssertDepartmentScope_:(p,ss,a)=>{stats.scopeCalls++;stats.events.push("scope");return{department:{departmentId:"DEP-A",departmentName:"Departamento A"}};},
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;stats.events.push("lock");if(options.lockFails)throw new Error("LOCK_TIMEOUT");},releaseLock:()=>{stats.releases++;stats.events.push("release");}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetReads++;return{};}},
  catalogFindItem_:()=>{stats.events.push("item");throw new Error("STOP_AFTER_LOCK");},
  inventoryValuationSnapshot_:()=>{stats.events.push("snapshot");throw new Error("STOP_AFTER_LOCK");}
 };
 vm.runInNewContext(["createMaterialRequisition","manageMaintenanceOrder"].map(extractFunction).join("\n"),ctx);
 return{ctx,stats};
}
test("createMaterialRequisition exige permiso explícito antes de abrir hojas o bloquear",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.createMaterialRequisition(request),/ROLE_PERMISSION_DENIED/);
 assert.equal(c.stats.actorCalls,1);
 assert.deepEqual(c.stats.permissionCalls,["createMaterialRequisition"]);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.spreadsheetReads,0);
});
test("createMaterialRequisition valida departamento una vez antes del lock y reutiliza el actor",()=>{
 const c=context({permissionSequence:[true,false],actorSequence:[
  {userId:"STORE-1",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-1"},
  {userId:"STORE-2",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-2"}
 ]});
 assert.throws(()=>c.ctx.createMaterialRequisition(request),/STOP_AFTER_LOCK/);
 assert.deepEqual(c.stats.permissionCalls,["createMaterialRequisition"]);
 assert.equal(c.stats.actorCalls,1);
 assert.equal(c.stats.scopeCalls,1);
 assert.equal(c.stats.lockAttempts,1);
 assert.equal(c.stats.releases,1);
 assert.ok(c.stats.events.indexOf("scope")<c.stats.events.indexOf("lock"));
 assert.ok(c.stats.events.indexOf("lock")<c.stats.events.indexOf("item"));
});
test("manageMaintenanceOrder exige permiso explícito antes del lock",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.manageMaintenanceOrder(maintenance),/ROLE_PERMISSION_DENIED/);
 assert.equal(c.stats.actorCalls,1);
 assert.deepEqual(c.stats.permissionCalls,["manageMaintenanceOrder"]);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.spreadsheetReads,0);
});
test("manageMaintenanceOrder reutiliza autorización única y conserva el lock transaccional",()=>{
 const c=context({permissionSequence:[true,false],actorSequence:[
  {userId:"STORE-1",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-1"},
  {userId:"STORE-2",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-2"}
 ]});
 assert.throws(()=>c.ctx.manageMaintenanceOrder(maintenance),/STOP_AFTER_LOCK/);
 assert.deepEqual(c.stats.permissionCalls,["manageMaintenanceOrder"]);
 assert.equal(c.stats.actorCalls,1);
 assert.equal(c.stats.lockAttempts,1);
 assert.equal(c.stats.releases,1);
 assert.equal(c.stats.spreadsheetReads,1);
});
