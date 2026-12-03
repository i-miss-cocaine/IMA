"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const actor={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1",membershipId:"MEM-1"};
function harness(options={}){
 const state={identityCalls:0,permissionCalls:0,lockCalls:0,releases:0,opens:0,events:[]};
 const actors=options.actors||[actor,actor],permissions=options.permissions||[true,true];
 const context={
  MIGRATION_WRITER_SCHEMAS_:{empleado:{service:"ACCOUNTING",sheet:"ExpedientesLaborales",headers:["ExpedienteID","Nombre"]}},
  getVerifiedAccountingIdentity_:()=>{state.identityCalls++;state.events.push("identity");return actors[Math.min(state.identityCalls-1,actors.length-1)];},
  getDynamicPermissionsForRole:()=>{state.permissionCalls++;state.events.push("permission");return permissions[Math.min(state.permissionCalls-1,permissions.length-1)];},
  migrationNormalizeImportDate_:(field,value)=>value,
  migrationStableJson_:value=>JSON.stringify(value),
  LockService:{getScriptLock:()=>({waitLock:()=>{state.lockCalls++;state.events.push("lock");},releaseLock:()=>{state.releases++;state.events.push("release");}})},
  SpreadsheetApp:{openById:()=>{state.opens++;throw Error("SHEET_ACCESS_MUST_NOT_OCCUR");}},
  state
 };
 vm.runInNewContext(extract("applyTrustedAccountingMigrationWrite_"),context);
 return context;
}
const payload={tipoEntidad:"empleado",idNuevoPlataforma:"EMP-1",idempotencyKey:"KEY-1",datos:{Nombre:"Ana"},institutionId:"INST-1",sessionToken:"SESSION"};
test("el escritor de migraciones detiene la escritura si el permiso se revoca bajo lock",()=>{
 const c=harness({permissions:[true,false]});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(Object.assign({},payload)),/IMPORT_PERMISSION_DENIED/);
 assert.equal(c.state.identityCalls,2);assert.equal(c.state.permissionCalls,2);
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);assert.equal(c.state.opens,0);
 assert.deepEqual(Array.from(c.state.events),["identity","permission","lock","identity","permission","release"]);
});
test("el escritor de migraciones rechaza cambio de identidad bajo lock",()=>{
 const changed={authorized:true,userId:"OTHER",role:"Director",institutionId:"INST-1",membershipId:"MEM-2"};
 const c=harness({actors:[actor,changed],permissions:[true]});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(Object.assign({},payload)),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(c.state.identityCalls,2);assert.equal(c.state.permissionCalls,1);
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);assert.equal(c.state.opens,0);
});
test("el escritor de migraciones rechaza permiso inicial antes de adquirir lock",()=>{
 const c=harness({permissions:[false]});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(Object.assign({},payload)),/IMPORT_PERMISSION_DENIED/);
 assert.equal(c.state.identityCalls,1);assert.equal(c.state.permissionCalls,1);
 assert.equal(c.state.lockCalls,0);assert.equal(c.state.opens,0);
});
