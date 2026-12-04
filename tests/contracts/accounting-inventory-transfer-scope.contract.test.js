"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){
 const m=new RegExp("^function "+name+"\\s*\\(","m").exec(source);
 assert.ok(m,name+" debe existir");
 const next=/^function [A-Za-z0-9_$]+\s*\(/gm;next.lastIndex=m.index+10;
 const e=next.exec(source);return source.slice(m.index,e?e.index:source.length);
}
function baseContext(options={}){
 const stats={scopeCalls:0,lockAttempts:0,releases:0,spreadsheetOpens:0,transferSheetReads:0,writes:0};
 const ctx={
  catalogActor_:()=>({userId:"STORE-1",role:"Almacenista",institutionId:"INST-1"}),
  validateRolePermission:()=>({authorized:true}),
  inventoryAssertInstitutionWideScope_:()=>{stats.scopeCalls++;if(options.scope===false)throw new Error("INSTITUTION_WIDE_SCOPE_REQUIRED");},
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetOpens++;return{getSheetByName:()=>{stats.transferSheetReads++;return null;}};}},
  SPREADSHEET_ID:"SS-1",
  recordInventoryMovementLocked_:()=>{stats.writes++;return{status:"success"};},
  inventoryEnsureTransferSheet_:()=>{stats.transferSheetReads++;return{getDataRange:()=>({getValues:()=>[[]]}),appendRow:()=>{stats.writes++;}};},
  stats
 };
 return ctx;
}
test("lectura de transferencias requiere alcance institucional antes de consultar filas",()=>{
 const ctx=baseContext({scope:false});
 vm.runInNewContext(extract("getInventoryTransfers"),ctx);
 assert.throws(()=>ctx.getInventoryTransfers({}),/INSTITUTION_WIDE_SCOPE_REQUIRED/);
 assert.equal(ctx.stats.scopeCalls,1);
 assert.equal(ctx.stats.transferSheetReads,0);
});
test("registro de movimiento exige alcance institucional antes del lock antes de mutar",()=>{
 const ctx=baseContext({scope:false});
 vm.runInNewContext(extract("recordInventoryMovement"),ctx);
 assert.throws(()=>ctx.recordInventoryMovement({}),/INSTITUTION_WIDE_SCOPE_REQUIRED/);
 assert.equal(ctx.stats.scopeCalls,1);
 assert.equal(ctx.stats.writes,0);
 assert.equal(ctx.stats.releases,0);
});
test("transferencia exige alcance institucional antes del lock antes de leer o crear el lote",()=>{
 const ctx=baseContext({scope:false});
 vm.runInNewContext(extract("transferInventoryStock"),ctx);
 assert.throws(()=>ctx.transferInventoryStock({transferBatchId:"TRF-1"}),/INSTITUTION_WIDE_SCOPE_REQUIRED/);
 assert.equal(ctx.stats.scopeCalls,1);
 assert.equal(ctx.stats.transferSheetReads,0);
 assert.equal(ctx.stats.writes,0);
 assert.equal(ctx.stats.releases,0);
});
test("cancelación exige alcance institucional antes del lock antes de consultar el lote",()=>{
 const ctx=baseContext({scope:false});
 vm.runInNewContext(extract("cancelInventoryTransfer"),ctx);
 assert.throws(()=>ctx.cancelInventoryTransfer({transferBatchId:"TRF-1"}),/INSTITUTION_WIDE_SCOPE_REQUIRED/);
 assert.equal(ctx.stats.scopeCalls,1);
 assert.equal(ctx.stats.transferSheetReads,0);
 assert.equal(ctx.stats.writes,0);
 assert.equal(ctx.stats.releases,0);
});
test("las cuatro rutas de transferencia/movimiento contienen el guard de alcance institucional",()=>{
 for(const name of ["getInventoryTransfers","recordInventoryMovement","transferInventoryStock","cancelInventoryTransfer","confirmTransferReceipt"])
  assert.match(extract(name),/inventoryAssertInstitutionWideScope_\(/,name);
});

test("confirmación de recepción exige alcance institucional antes del lock antes de leer el lote",()=>{
 const ctx=baseContext({scope:false});
 ctx.inventoryEnsureTransferSheet_=()=>{ctx.stats.transferSheetReads++;return{getDataRange:()=>({getValues:()=>[[]]})};};
 vm.runInNewContext(extract("confirmTransferReceipt"),ctx);
 assert.throws(()=>ctx.confirmTransferReceipt({transferBatchId:"TRF-1"}),/INSTITUTION_WIDE_SCOPE_REQUIRED/);
 assert.equal(ctx.stats.scopeCalls,1);
 assert.equal(ctx.stats.transferSheetReads,0);
 assert.equal(ctx.stats.releases,0);
});
