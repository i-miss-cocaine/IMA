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
 const stats={actorCalls:0,permissionCalls:[],lockAttempts:0,releases:0,spreadsheetReads:0};
 const ctx={
  catalogActor_:()=>{const i=stats.actorCalls++,seq=options.actorSequence||[actor,actor];return seq[Math.min(i,seq.length-1)];},
  validateRolePermission:(a,action)=>{stats.permissionCalls.push(action);const seq=options.permissionSequence;return{authorized:seq?!!seq[Math.min(stats.permissionCalls.length-1,seq.length-1)]:options.permission!==false};},
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;if(options.lockFails)throw new Error("LOCK_TIMEOUT");},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetReads++;throw new Error("NO_DEBE_LEER_HOJAS_ANTES_DE_AUTORIZAR");}}
 };
 vm.runInNewContext(["createMaterialRequisition","manageMaintenanceOrder"].map(extractFunction).join("\n"),ctx);
 return{ctx,stats};
}
test("createMaterialRequisition exige permiso explícito antes del lock",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.createMaterialRequisition(request),/ROLE_PERMISSION_DENIED/);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.spreadsheetReads,0);
});
test("createMaterialRequisition revalida permiso dentro del lock antes de leer o escribir",()=>{
 const c=context({permissionSequence:[true,false]});
 assert.throws(()=>c.ctx.createMaterialRequisition(request),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(c.stats.permissionCalls,["createMaterialRequisition","createMaterialRequisition"]);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("createMaterialRequisition rechaza cambio de identidad antes de abrir hojas",()=>{
 const first={userId:"STORE-1",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-1"};
 const changed={userId:"STORE-2",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-2"};
 const c=context({actorSequence:[first,changed]});
 assert.throws(()=>c.ctx.createMaterialRequisition(request),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("manageMaintenanceOrder exige permiso explícito antes del lock",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.manageMaintenanceOrder(maintenance),/ROLE_PERMISSION_DENIED/);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.spreadsheetReads,0);
});
test("manageMaintenanceOrder revalida permiso dentro del lock sin ejecutar rollback ni abrir hojas",()=>{
 const c=context({permissionSequence:[true,false]});
 assert.throws(()=>c.ctx.manageMaintenanceOrder(maintenance),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(c.stats.permissionCalls,["manageMaintenanceOrder","manageMaintenanceOrder"]);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("manageMaintenanceOrder rechaza cambio de identidad antes de consultar inventario",()=>{
 const first={userId:"STORE-1",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-1"};
 const changed={userId:"STORE-2",role:"Almacenista",institutionId:"INST-1",membershipId:"MEM-2"};
 const c=context({actorSequence:[first,changed]});
 assert.throws(()=>c.ctx.manageMaintenanceOrder(maintenance),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
