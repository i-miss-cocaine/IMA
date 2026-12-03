"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const actor={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1",membershipId:"MEM-1"};
function harness(options={}){
 const state={identityCalls:0,permissionCalls:0,scopeCalls:0,lockCalls:0,releases:0,opens:0,writerSheetCalls:0,events:[]};
 const actors=options.actors||[actor,actor],permissions=options.permissions||[true,true];
 const context={
  SPREADSHEET_ID:"SS-1",
  MIGRATION_WRITER_SCHEMAS_:{empleado:{service:"ACCOUNTING",sheet:"ExpedientesLaborales",headers:["ExpedienteID","Nombre","Departamento"]}},
  getVerifiedAccountingIdentity_:()=>{state.identityCalls++;state.events.push("identity");return actors[Math.min(state.identityCalls-1,actors.length-1)];},
  getDynamicPermissionsForRole:()=>{state.permissionCalls++;state.events.push("permission");return permissions[Math.min(state.permissionCalls-1,permissions.length-1)];},
  getVerifiedAccountingDepartmentScope_:()=>{state.scopeCalls++;state.events.push("scope");return options.departmentScope||{valid:true,institutionWide:false,institutionId:"INST-1",departmentIds:["DEP-A"]};},
  ACCOUNTING_IMPORT_ROW_DEPARTMENT_SNAPSHOT_HEADERS_:["ImportBatchID","SnapshotID","RowID","InstitutionID","Domain","DepartmentID","Status","VerifiedBy","VerifiedAt","SnapshotVersion"],
  ensureMigrationWriterSheet_:()=>{state.writerSheetCalls++;throw Error("WRITER_SHEET_STAGE_REACHED");},
  migrationNormalizeImportDate_:(field,value)=>value,
  migrationStableJson_:value=>JSON.stringify(value),
  LockService:{getScriptLock:()=>({waitLock:()=>{state.lockCalls++;state.events.push("lock");},releaseLock:()=>{state.releases++;state.events.push("release");}})},
  SpreadsheetApp:{openById:()=>{state.opens++;return options.ss||{getSheetByName:()=>null};}},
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
test("el escritor de migraciones revalida el departamento activo después de adquirir lock",()=>{
 const c=harness({departmentScope:{valid:true,institutionWide:false,institutionId:"INST-1",departmentIds:["DEP-B"]}});
 const scopedPayload=Object.assign({},payload,{activeDepartmentId:"DEP-A",departmentId:"DEP-A",datos:{Nombre:"Ana",Departamento:"DEP-A"}});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(scopedPayload),/DEPARTMENT_IMPORT_SCOPE_CHANGED/);
 assert.equal(c.state.scopeCalls,1);assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
 assert.equal(c.state.opens,1);
});
test("el escritor permite una fila cuando el departamento sigue asignado bajo lock",()=>{
 const c=harness({departmentScope:{valid:true,institutionWide:false,institutionId:"INST-1",departmentIds:["DEP-A"]}});
 const scopedPayload=Object.assign({},payload,{activeDepartmentId:"DEP-A",departmentId:"DEP-A",datos:{Nombre:"Ana",Departamento:"DEP-A"}});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(scopedPayload),/WRITER_SHEET_STAGE_REACHED/);
 assert.equal(c.state.scopeCalls,1);assert.equal(c.state.writerSheetCalls,1);
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("el escritor institucional revalida el snapshot de departamento por fila bajo lock",()=>{
 const headers=["ImportBatchID","SnapshotID","RowID","InstitutionID","Domain","DepartmentID","Status","VerifiedBy","VerifiedAt","SnapshotVersion"];
 const rows=[headers,["BATCH-1","SNAP-1","ROW-1","INST-1","ACCOUNTING","DEP-B","VERIFIED","DIR-1","2026-12-02","1"]];
 const ss={getSheetByName:name=>name==="AsignacionesImportacionDepartamental"?{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})}:null};
 const c=harness({departmentScope:{valid:true,institutionWide:true,institutionId:"INST-1",departmentIds:[]},ss});
 const scopedPayload=Object.assign({},payload,{activeDepartmentId:"",importBatchId:"BATCH-1",departmentId:"DEP-A",departmentSnapshotId:"SNAP-1",departmentSnapshotRowId:"ROW-1",datos:{Nombre:"Ana",Departamento:"DEP-A"}});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(scopedPayload),/DEPARTMENT_IMPORT_ROW_SNAPSHOT_UNVERIFIED/);
 assert.equal(c.state.scopeCalls,1);assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
 assert.equal(c.state.opens,1);
});
test("el escritor de migraciones rechaza permiso inicial antes de adquirir lock",()=>{
 const c=harness({permissions:[false]});
 assert.throws(()=>c.applyTrustedAccountingMigrationWrite_(Object.assign({},payload)),/IMPORT_PERMISSION_DENIED/);
 assert.equal(c.state.identityCalls,1);assert.equal(c.state.permissionCalls,1);
 assert.equal(c.state.lockCalls,0);assert.equal(c.state.opens,0);
});
