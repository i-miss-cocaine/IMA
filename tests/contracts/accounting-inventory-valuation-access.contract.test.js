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
const report={status:"success",fechaCorte:"2026-11-30",detalle:[{itemCodigo:"IT-1",itemNombre:"Artículo",categoria:"General",ubicacion:"Bodega A",cantidad:2,costoUnitario:5,valor:10,metodo:"PEPS",valorIncompleto:false}],resumen:{articulos:1,cantidad:2,valor:10,valorIncompleto:false},conciliacion:{cuentasInventario:{"1301":10},saldoContable:10,diferencia:0,conciliado:true}};
function context(options={}){
 const actor=options.actor||{userId:"STORE-1",role:"Almacenista",institutionId:"INST-1"};
 const stats={actorCalls:0,permissionCalls:[],scopeCalls:[],spreadsheetOpens:0,reportSpreadsheet:null,lockAttempts:0,releases:0,reportCalls:0,createFileCalls:0,sharingCalls:0,trashed:false};
 let sharing="INHERITED";
 const file={
  setSharing:()=>{stats.sharingCalls++;if(options.sharingFails)throw new Error("sharing failed");sharing="PRIVATE";},
  getSharingAccess:()=>options.sharingUnconfirmed?"INHERITED":sharing,
  setTrashed:()=>{stats.trashed=true;},getId:()=>"FILE-REPORT-1",getUrl:()=>"https://drive.google.com/file/d/FILE-REPORT-1/view",getName:()=>"inventario-valorizado.pdf"
 };
 const ss={};
 const ctx={
  catalogActor_:()=>{const i=stats.actorCalls++,seq=options.actorSequence||[actor,actor];return seq[Math.min(i,seq.length-1)];},
  validateRolePermission:(a,action)=>{stats.permissionCalls.push(action);const seq=options.permissionSequence;return{authorized:seq?!!seq[Math.min(stats.permissionCalls.length-1,seq.length-1)]:options.permission!==false};},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetOpens++;return ss;}},SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingDepartmentScope_:(p,ss,a)=>{stats.scopeCalls.push({activeDepartmentId:p.activeDepartmentId,actor:a.userId});const seq=options.scopeSequence;const allowed=seq?!!seq[Math.min(stats.scopeCalls.length-1,seq.length-1)]:options.institutionWide!==false;return{valid:allowed,authorized:allowed,institutionWide:allowed};},
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return options.locked!==false;},releaseLock:()=>{stats.releases++;}})},
  getValuatedInventoryReportLocked_:(payload,verifiedActor,spreadsheet)=>{stats.reportCalls++;stats.reportSpreadsheet=spreadsheet;return report;},
  HtmlService:{createHtmlOutput:()=>({getAs:()=>({setName:()=>({})})})},
  MimeType:{PDF:"application/pdf"},
  getParentDriveFolder:()=>({createFile:()=>{stats.createFileCalls++;return file;}}),
  DriveApp:{Access:{PRIVATE:"PRIVATE"},Permission:{NONE:"NONE"}}
 };
 vm.runInNewContext(["inventoryAssertInstitutionWideScope_","withInventoryValuationReadAccess_","getValuatedInventoryReport","exportValuatedInventoryReportCSV","exportValuatedInventoryReportPDF"].map(extractFunction).join("\n"),ctx);
 return{ctx,stats,file,ss};
}
test("el reporte valorizado exige permiso explícito antes de consultar el alcance o los datos",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.getValuatedInventoryReport({}),/ROLE_PERMISSION_DENIED/);
 assert.equal(c.stats.scopeCalls.length,0);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.reportCalls,0);
});
test("el reporte reutiliza una sola identidad y autorización en el límite de acción",()=>{
 const first={userId:"STORE-1",role:"Almacenista",institutionId:"INST-1"};
 const changed={userId:"STORE-2",role:"Almacenista",institutionId:"INST-1"};
 const c=context({actorSequence:[first,changed],permissionSequence:[true,false],scopeSequence:[true,false]});
 const result=c.ctx.getValuatedInventoryReport({});
 assert.equal(result.status,"success");
 assert.equal(c.stats.actorCalls,1);
 assert.deepEqual(c.stats.permissionCalls,["getValuatedInventoryReport"]);
 assert.equal(c.stats.scopeCalls.length,1);
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.releases,0);
 assert.equal(c.stats.reportCalls,1);

 assert.equal(c.stats.spreadsheetOpens,1);
 assert.equal(c.stats.reportSpreadsheet,c.ss);
});
test("el reporte y las exportaciones requieren alcance institucional y omiten el departamento activo",()=>{
 const c=context({institutionWide:false});
 assert.throws(()=>c.ctx.getValuatedInventoryReport({activeDepartmentId:"DEP-A"}),/INVENTORY_VALUATION_INSTITUTION_SCOPE_REQUIRED/);
 assert.equal(c.stats.scopeCalls.length,1);
 assert.equal(c.stats.scopeCalls[0].activeDepartmentId,undefined);
 assert.equal(c.stats.reportCalls,0);
 assert.equal(c.stats.lockAttempts,0);
});
test("la exportación CSV requiere su propio permiso y no hereda el permiso de consulta",()=>{
 const c=context({permission:false});
 assert.throws(()=>c.ctx.exportValuatedInventoryReportCSV({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(c.stats.permissionCalls,["exportValuatedInventoryReportCSV"]);
 assert.equal(c.stats.reportCalls,0);
 assert.equal(c.stats.lockAttempts,0);
});
test("la exportación CSV valida una vez su acción y devuelve el contenido autorizado",()=>{
 const c=context();
 const result=c.ctx.exportValuatedInventoryReportCSV({});
 assert.equal(result.status,"success");
 assert.equal(result.filename,"inventario-valorizado-2026-11-30.csv");
 assert.ok(result.csv.includes("Artículo"));
 assert.deepEqual(c.stats.permissionCalls,["exportValuatedInventoryReportCSV"]);
 assert.equal(c.stats.scopeCalls.length,1);
 assert.equal(c.stats.reportCalls,1);
 assert.equal(c.stats.lockAttempts,0);

 assert.equal(c.stats.spreadsheetOpens,1);
});
test("la exportación PDF fuerza privacidad antes de exponer el enlace",()=>{
 const c=context();
 const result=c.ctx.exportValuatedInventoryReportPDF({});
 assert.equal(result.status,"success");
 assert.equal(c.stats.createFileCalls,1);
 assert.equal(c.stats.sharingCalls,1);
 assert.equal(result.fileId,"FILE-REPORT-1");
 assert.equal(c.stats.lockAttempts,0);

 assert.equal(c.stats.spreadsheetOpens,1);
});
test("la exportación PDF elimina el archivo si no puede garantizar privacidad",()=>{
 const c=context({sharingFails:true});
 const result=c.ctx.exportValuatedInventoryReportPDF({});
 assert.equal(result.code,"INVENTORY_PDF_PRIVACY_ENFORCEMENT_FAILED");
 assert.equal(c.stats.trashed,true);
 assert.equal(c.stats.lockAttempts,0);

 assert.equal(c.stats.spreadsheetOpens,1);
});
test("un rol institucional puede consultar aunque tenga un departamento activo seleccionado",()=>{
 const c=context();
 const result=c.ctx.getValuatedInventoryReport({activeDepartmentId:"DEP-A"});
 assert.equal(result.status,"success");
 assert.equal(c.stats.scopeCalls.length,1);
 assert.ok(c.stats.scopeCalls.every(call=>call.activeDepartmentId===undefined));
 assert.equal(c.stats.reportCalls,1);

 assert.equal(c.stats.spreadsheetOpens,1);
});
test("el constructor de valoración reutiliza el Spreadsheet recibido sin abrir otro",()=>{
 const fn=extractFunction("getValuatedInventoryReportLocked_");
 assert.match(fn,/function getValuatedInventoryReportLocked_\(p, actor, ss\)/);
 assert.doesNotMatch(fn,/SpreadsheetApp\.openById/);
});
