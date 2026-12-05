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
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;
 next.lastIndex=start+10;
 const match=next.exec(source);
 return source.slice(start,match?match.index:source.length);
}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};}
const boletaHeaders=["BoletaID","PlanillaID","FechaEmision","EmpleadoId","EmpleadoNombre","PeriodoMes","TotalDevengado","TotalDeducciones","NetoAPagar","EstadoBoleta","DriveFileId"];
const planHeaders=["PlanillaID","FechaGeneracion","PeriodoMes","EmpleadoId","EmpleadoNombre","CargoPuesto","SalarioBase","HorasExtras","MontoHorasExtras","Bonificaciones","DeduccionIHSS","DeduccionRAP","DeduccionISR","OtrasDeducciones","SalarioNeto","Estado","PatronalIHSS","PatronalRAP","PatronalINFOP","CostoLaboralTotal"];
const employeeHeaders=["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"];
const boletaRow=["BOL-1","PLAN-1","2026-11-30","EXP-1","Empleado","2026-11",100,0,100,"Emitida","FILE-1234567890"];
const planRow=["PLAN-1","2026-11-30","2026-11","EXP-1","Empleado","Docente",100,0,0,0,0,0,0,0,100,"Cerrada",0,0,0,100];
const employeeRow=["EXP-1","PERSON-1","EMP-1","Docente","DEP-A","CC-1","2020-01-01","","Activo",""];
const bytes=[37,80,68,70,45,49,50];
function context(options={}){
 const sheets={
  BoletasPago:sheet([boletaHeaders,boletaRow]),
  PlanillasNomenclatura:sheet([planHeaders,planRow]),
  ExpedientesLaborales:sheet([employeeHeaders,employeeRow])
 };
 Object.assign(sheets,options.sheets||{});
 const actor=options.actor||{authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1"};
 const file=options.file||{
  isTrashed:()=>false,getSharingAccess:()=>"PRIVATE",getName:()=>"boleta.pdf",getMimeType:()=>"application/pdf",
  getBlob:()=>({getBytes:()=>bytes.slice(),getContentType:()=>"application/pdf"})
 };
 const stats={identityCalls:0,permissionCalls:0,lockAttempts:0,releases:0,spreadsheetReads:0,scopeChecks:0,driveReads:0};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>{
   const i=stats.identityCalls++;
   const sequence=options.identitySequence||[actor,actor];
   return sequence[Math.min(i,sequence.length-1)];
  },
  validateRolePermission:()=>{
   const i=stats.permissionCalls++;
   return {authorized:options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:options.permission!==false};
  },
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return options.locked!==false;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetReads++;return{getSheetByName:name=>sheets[name]||null};}},
  isValidPayrollPlanHeaders_:()=>true,
  assertEmployeeExpedienteScopeAccess_:()=>{stats.scopeChecks++;return options.access||{authorized:true,accessType:"SELF"};},
  DriveApp:{Access:{PRIVATE:"PRIVATE"},getFileById:()=>{stats.driveReads++;return file;}},
  Utilities:{base64Encode:()=> "BASE64"},
  logStructuredEvent:()=>{}
 };
 vm.runInNewContext(["getPayrollReceiptPDFFileLocked_","getPayrollReceiptPDFFile"].map(extractFunction).join("\n"),ctx);
 return{ctx,stats,sheets};
}
test("la descarga de boleta exige permiso antes de adquirir lock o leer hojas",()=>{
 const denied=context({permission:false});
 assert.equal(denied.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(denied.stats.lockAttempts,0);
 assert.equal(denied.stats.spreadsheetReads,0);
});
test("la descarga de boleta verifica permiso una vez y reutiliza el actor bajo lock",()=>{
 const c=context({permissionSequence:[true,false]});
 const result=c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"});
 assert.equal(result.status,"success");
 assert.equal(c.stats.identityCalls,1);
 assert.equal(c.stats.permissionCalls,1);
 assert.equal(c.stats.spreadsheetReads,1);
 assert.equal(c.stats.driveReads,1);
 assert.equal(c.stats.releases,1);
});
test("la descarga de boleta verifica identidad una vez por solicitud",()=>{
 const first={authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1"};
 const changed={authorized:true,userId:"OTHER-1",role:"Empleado",institutionId:"INST-1"};
 const c=context({identitySequence:[first,changed]});
 const result=c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"});
 assert.equal(result.status,"success");
 assert.equal(c.stats.identityCalls,1);
 assert.equal(c.stats.permissionCalls,1);
 assert.equal(c.stats.spreadsheetReads,1);
 assert.equal(c.stats.driveReads,1);
 assert.equal(c.stats.releases,1);
});
test("la descarga de boleta no consulta hojas si no obtiene el lock",()=>{
 const c=context({locked:false});
 assert.equal(c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"}).code,"LOCK_TIMEOUT");
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.driveReads,0);
 assert.equal(c.stats.releases,0);
});
test("la descarga de boleta no abre Drive si el expediente no pertenece al actor",()=>{
 const c=context({access:{authorized:false,code:"RESOURCE_SCOPE_DENIED"}});
 assert.equal(c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"}).code,"RESOURCE_NOT_FOUND");
 assert.equal(c.stats.scopeChecks,1);
 assert.equal(c.stats.driveReads,0);
 assert.equal(c.stats.releases,1);
});
test("la descarga de boleta rechaza identificadores duplicados antes de abrir Drive",()=>{
 const duplicate=sheet([boletaHeaders,boletaRow,boletaRow]);
 const c=context({sheets:{BoletasPago:duplicate}});
 assert.equal(c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"}).code,"RESOURCE_NOT_FOUND");
 assert.equal(c.stats.driveReads,0);
});
test("la descarga de boleta entrega solo PDF privado del expediente autorizado",()=>{
 const c=context();
 const result=c.ctx.getPayrollReceiptPDFFile({boletaId:"BOL-1"});
 assert.equal(result.status,"success");
 assert.equal(result.boletaId,"BOL-1");
 assert.equal(result.fileData,"BASE64");
 assert.equal(result.mimeType,"application/pdf");
 assert.equal(c.stats.scopeChecks,1);
 assert.equal(c.stats.driveReads,1);
 assert.equal(c.stats.releases,1);
});
test("la generación interna usa el lector protegido sin adquirir un segundo lock",()=>{
 const fn=extractFunction("generatePayrollReceiptPDF");
 assert.match(fn,/validateRolePermission\(actor,"generatePayrollReceiptPDF"/);
 assert.match(fn,/validateRolePermission\(lockedActor,"getPayrollReceiptPDFFile"/);
 assert.match(fn,/getPayrollReceiptPDFFileLocked_\(p,lockedActor,boletaId\)/);
 assert.doesNotMatch(fn,/getPayrollReceiptPDFFile\(/);
});
