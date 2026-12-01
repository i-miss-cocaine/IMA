"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extractFunction(code,name){const start=code.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(code);return code.slice(start,m?m.index:code.length);}
function makeContext(){let opened=0;const actions=[];const actor={authorized:true,userId:"HR-1",role:"RecursosHumanos",institutionId:"INST-1"};const ctx={getVerifiedAccountingIdentity_:()=>actor,validateRolePermission:(a,action)=>{actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},normalizeVacationRole_:v=>String(v||"").toLowerCase(),SpreadsheetApp:{openById:()=>{opened++;return{getSheetByName:()=>null};}},getCounts:()=>({opened,actions})};return ctx;}
for(const name of ["getLaborIncidentsHistory","getWorkShiftsAndSubstitutionsHistory"]){test(name+" exige permiso dinámico en llamada directa",()=>{const ctx=makeContext();vm.runInNewContext(extractFunction(source,name),ctx);const result=ctx[name]({});assert.equal(result.code,"ROLE_PERMISSION_DENIED");assert.deepEqual(ctx.getCounts().actions,[name]);assert.equal(ctx.getCounts().opened,0);});}


for(const name of ["getStaffAttendanceLogs","getEmployeeLoansAdvances","getLeaveVacationRequests","getVacationRequests"]){
 test(name+" exige permiso dinámico antes de leer datos",()=>{
  const ctx=makeContext();
  vm.runInNewContext(extractFunction(source,name),ctx);
  const result=ctx[name]({});
  assert.equal(result.code,"ROLE_PERMISSION_DENIED");
  assert.deepEqual(ctx.getCounts().actions,[name]);
  assert.equal(ctx.getCounts().opened,0);
 });
}
test("getLoanAmortizationSchedule comprueba su propio permiso, no hereda el permiso de listado",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extractFunction(source,"getEmployeeLoansAdvances")+"\n"+extractFunction(source,"getLoanAmortizationSchedule"),ctx);
 const result=ctx.getLoanAmortizationSchedule({prestamoId:"LOAN-1"});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.deepEqual(ctx.getCounts().actions,["getLoanAmortizationSchedule"]);
 assert.equal(ctx.getCounts().opened,0);
});
test("recordStaffCheckIn exige permiso antes de abrir la hoja",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extractFunction(source,"recordStaffCheckIn"),ctx);
 const result=ctx.recordStaffCheckIn({empleadoId:"EMP-1",tipoRegistro:"Entrada"});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.deepEqual(ctx.getCounts().actions,["recordStaffCheckIn"]);
 assert.equal(ctx.getCounts().opened,0);
});
test("recordStaffCheckIn revalida el permiso bajo lock y no escribe si fue revocado",()=>{
 const headers=["AsistenciaID","Fecha","EmpleadoId","EmpleadoNombre","HoraEntrada","HoraSalida","MinutosTardanza","EstadoAsistencia","Observaciones"];
 const actor={authorized:true,userId:"HR-1",role:"RecursosHumanos",institutionId:"INST-1"};
 let permissionCalls=0,identityCalls=0,writes=0,releases=0,opened=0;
 const sheet={
  getDataRange:()=>({getValues:()=>[headers]}),
  appendRow:()=>{writes++;}
 };
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>{identityCalls++;return actor;},
  validateRolePermission:(verified,action)=>{assert.equal(action,"recordStaffCheckIn");permissionCalls++;return{authorized:permissionCalls===1,code:"ROLE_PERMISSION_DENIED"};},
  normalizeVacationRole_:value=>String(value||"").toLowerCase(),
  resolveStaffAttendanceEmployeeAccess_:()=>({authorized:true,employeeId:"EMP-1",employeeName:"Empleado"}),
  SpreadsheetApp:{openById:()=>{opened++;return{getSheetByName:()=>sheet};}},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{releases++;}})},
  Utilities:{getUuid:()=>"UUID-1"}
 };
 vm.runInNewContext(extractFunction(source,"recordStaffCheckIn"),ctx);
 const result=ctx.recordStaffCheckIn({empleadoId:"EMP-1",tipoRegistro:"Entrada"});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(permissionCalls,2);
 assert.equal(identityCalls,2);
 assert.equal(opened,1);
 assert.equal(writes,0);
 assert.equal(releases,1);
});
