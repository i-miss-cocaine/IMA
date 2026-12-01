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
const employeeHeaders=["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"];
const planHeaders=["PlanillaID","FechaGeneracion","PeriodoMes","EmpleadoId","EmpleadoNombre","CargoPuesto","SalarioBase","HorasExtras","MontoHorasExtras","Bonificaciones","DeduccionIHSS","DeduccionRAP","DeduccionISR","OtrasDeducciones","SalarioNeto","Estado","PatronalIHSS","PatronalRAP","PatronalINFOP","CostoLaboralTotal"];
const boletaHeaders=["BoletaID","PlanillaID","FechaEmision","EmpleadoId","EmpleadoNombre","PeriodoMes","TotalDevengado","TotalDeducciones","NetoAPagar","EstadoBoleta","DriveFileId"];
const employees=[
 ["EXP-A","PERSON-A","EMP-A","Docente","DEP-A","CC-A","2020-01-01","","Activo",""],
 ["EXP-B","PERSON-B","EMP-B","Docente","DEP-B","CC-B","2020-01-01","","Activo",""]
];
const plans=[
 ["PLAN-A","2026-11-30","2026-11","EXP-A","Empleado A","Docente",100,0,0,0,0,0,0,0,100,"Cerrada",0,0,0,100],
 ["PLAN-B","2026-11-30","2026-11","EXP-B","Empleado B","Docente",200,0,0,0,0,0,0,0,200,"Cerrada",0,0,0,200]
];
const receipts=[
 ["BOL-A","PLAN-A","2026-11-30","EXP-A","Empleado A","2026-11",100,0,100,"Emitida","FILE-A"],
 ["BOL-B","PLAN-B","2026-11-30","EXP-B","Empleado B","2026-11",200,0,200,"Emitida","FILE-B"]
];
function context(options={}){
 const sheets={
  ExpedientesLaborales:sheet([employeeHeaders,...employees]),
  PlanillasNomenclatura:sheet([planHeaders,...plans]),
  BoletasPago:sheet([boletaHeaders,...receipts])
 };
 const actor=options.actor||{authorized:true,userId:"EMP-A",role:"Empleado",institutionId:"INST-1"};
 const stats={identityCalls:0,permissionCalls:0,lockAttempts:0,releases:0,spreadsheetReads:0,scopeChecks:[]};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>{
   const i=stats.identityCalls++,sequence=options.identitySequence||[actor,actor];
   return sequence[Math.min(i,sequence.length-1)];
  },
  validateRolePermission:()=>{
   const i=stats.permissionCalls++;
   return {authorized:options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:options.permission!==false};
  },
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return options.locked!==false;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.spreadsheetReads++;return{getSheetByName:name=>sheets[name]||null};}},
  assertEmployeeExpedienteScopeAccess_:(p,ss,id,verifiedActor)=>{stats.scopeChecks.push({id,userId:verifiedActor&&verifiedActor.userId});return options.allowedExpedientes?{authorized:options.allowedExpedientes.includes(id)}:{authorized:true};}
 };
 vm.runInNewContext(extractFunction("getStaffPayrollReceipt"),ctx);
 return{ctx,stats};
}
test("getStaffPayrollReceipt exige permiso antes de lock y lecturas",()=>{
 const c=context({permission:false});
 assert.equal(c.ctx.getStaffPayrollReceipt({}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(c.stats.lockAttempts,0);
 assert.equal(c.stats.spreadsheetReads,0);
});
test("getStaffPayrollReceipt revalida permiso bajo lock antes de consultar nómina",()=>{
 const c=context({permissionSequence:[true,false]});
 assert.equal(c.ctx.getStaffPayrollReceipt({}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(c.stats.permissionCalls,2);
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("getStaffPayrollReceipt revalida identidad bajo lock",()=>{
 const first={authorized:true,userId:"EMP-A",role:"Empleado",institutionId:"INST-1"};
 const changed={authorized:true,userId:"EMP-B",role:"Empleado",institutionId:"INST-1"};
 const c=context({identitySequence:[first,changed]});
 assert.equal(c.ctx.getStaffPayrollReceipt({}).code,"VERIFIED_IDENTITY_CHANGED");
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,1);
});
test("getStaffPayrollReceipt no lee nómina cuando no adquiere el lock",()=>{
 const c=context({locked:false});
 assert.equal(c.ctx.getStaffPayrollReceipt({}).code,"LOCK_TIMEOUT");
 assert.equal(c.stats.spreadsheetReads,0);
 assert.equal(c.stats.releases,0);
});
test("un empleado solo consulta su propia boleta",()=>{
 const c=context();
 const result=c.ctx.getStaffPayrollReceipt({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.boletas,b=>b.planillaId),["PLAN-A"]);
 assert.deepEqual(c.stats.scopeChecks.map(x=>x.id),["EXP-A"]);
});
test("un empleado no puede cambiar el expediente de consulta",()=>{
 const c=context();
 const result=c.ctx.getStaffPayrollReceipt({empleadoId:"EXP-B"});
 assert.equal(result.code,"RESOURCE_NOT_FOUND");
 assert.deepEqual(c.stats.scopeChecks,[]);
});
test("Recursos Humanos solo obtiene planillas con ownership autorizado",()=>{
 const actor={authorized:true,userId:"HR-1",role:"Recursos Humanos",institutionId:"INST-1"};
 const c=context({actor,allowedExpedientes:["EXP-A"]});
 const result=c.ctx.getStaffPayrollReceipt({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.boletas,b=>b.planillaId),["PLAN-A"]);
 assert.deepEqual(c.stats.scopeChecks.map(x=>x.id),["EXP-A","EXP-B"]);
});
test("la consulta excluye IDs ambiguos de expediente y de planilla",()=>{
 const duplicateEmployees=sheet([employeeHeaders,...employees,employees[0]]);
 const duplicatePlans=sheet([planHeaders,...plans,plans[0]]);
 const actor={authorized:true,userId:"HR-1",role:"Recursos Humanos",institutionId:"INST-1"};
 const c=context({actor,allowedExpedientes:["EXP-A","EXP-B"]});
 const ctx=c.ctx;
 const original=ctx.SpreadsheetApp.openById;
 ctx.SpreadsheetApp.openById=()=>({getSheetByName:name=>name==="ExpedientesLaborales"?duplicateEmployees:name==="PlanillasNomenclatura"?duplicatePlans:name==="BoletasPago"?sheet([boletaHeaders,...receipts]):null});
 const result=ctx.getStaffPayrollReceipt({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.boletas,b=>b.planillaId),["PLAN-B"]);
});
