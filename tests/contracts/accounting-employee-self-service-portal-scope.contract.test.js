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
 const end=source.indexOf("\n/* Runtime configuration and fail-closed service adapters. */",start);
 assert.notEqual(end,-1,"No se encontró el límite del bloque de funciones");
 return source.slice(start,end);
}
const headers=["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral"];
const employees=[
 headers,
 ["EXP-1","PER-1","EMP-1","Docente","DEP-A","CC-A","2020-01-01","","Activo"],
 ["EXP-2","PER-2","EMP-2","Docente","DEP-B","CC-B","2021-01-01","","Activo"]
];
function makeContext(options={}){
 const actor=options.actor||{authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1"};
 const stats={permissionCalls:0,spreadsheetReads:0,scopeCalls:0,scopeActor:null};
 const context={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>actor,
  normalizeVacationRole_:role=>String(role||"").toLowerCase().replace(/[^a-z]/g,""),
  validateRolePermission:(verified,action,payload)=>{
   stats.permissionCalls++;
   stats.permissionActor=verified;
   stats.permissionAction=action;
   stats.permissionPayload=payload;
   return {authorized:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};
  },
  assertEmployeeExpedienteScopeAccess_:(payload,ss,id,verified)=>{
   stats.scopeCalls++;stats.scopeActor=verified;stats.scopeExpediente=id;
   return options.scope===false?{authorized:false,code:"RESOURCE_SCOPE_DENIED"}:{authorized:true};
  },
  SpreadsheetApp:{openById:()=>{
   stats.spreadsheetReads++;
   return {getSheetByName:name=>name==="ExpedientesLaborales"?{
    getDataRange:()=>({getValues:()=>employees.map(row=>row.slice())})
   }:null};
  }}
 };
 vm.runInNewContext(extract("getEmployeeSelfServicePortal"),context);
 return {context,stats};
}
test("el portal de autoservicio exige permiso de operación antes de consultar expedientes",()=>{
 const c=makeContext({permission:false});
 const result=c.context.getEmployeeSelfServicePortal({});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(c.stats.permissionCalls,1);
 assert.equal(c.stats.permissionAction,"getEmployeeSelfServicePortal");
 assert.equal(c.stats.spreadsheetReads,0);
});
test("el empleado no puede cambiar el identificador objetivo para consultar otro expediente",()=>{
 const c=makeContext();
 const result=c.context.getEmployeeSelfServicePortal({targetUserId:"EMP-2",empleadoId:"EMP-2"});
 assert.equal(result.status,"success");
 assert.equal(result.data.effectiveUserId,"EMP-1");
 assert.equal(result.data.expediente.expedienteId,"EXP-1");
 assert.equal(c.stats.scopeCalls,0);
});
test("el acceso de personal se limita al expediente validado por el ámbito y reutiliza la identidad verificada",()=>{
 const actor={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1"};
 const c=makeContext({actor});
 const result=c.context.getEmployeeSelfServicePortal({targetUserId:"EMP-1"});
 assert.equal(result.status,"success");
 assert.equal(result.data.effectiveUserId,"EMP-1");
 assert.equal(c.stats.scopeCalls,1);
 assert.equal(c.stats.scopeActor,actor);
 assert.equal(c.stats.permissionActor,actor);
});
test("el personal no obtiene datos de expedientes fuera de su ámbito",()=>{
 const actor={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1"};
 const c=makeContext({actor,scope:false});
 const result=c.context.getEmployeeSelfServicePortal({targetUserId:"EMP-2"});
 assert.equal(result.code,"RESOURCE_NOT_FOUND");
 assert.equal(c.stats.scopeCalls,1);
});
test("el portal rechaza identificadores de usuario ambiguos",()=>{
 const c=makeContext();
 const duplicate=employees[1].slice();
 const context=c.context;
 context.SpreadsheetApp.openById=()=>({getSheetByName:name=>name==="ExpedientesLaborales"?{
  getDataRange:()=>({getValues:()=>employees.concat([duplicate]).map(row=>row.slice())})
 }:null});
 const result=context.getEmployeeSelfServicePortal({});
 assert.equal(result.code,"RESOURCE_NOT_FOUND");
});
