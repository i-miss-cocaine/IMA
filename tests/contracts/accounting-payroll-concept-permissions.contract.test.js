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
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const actor={authorized:true,userId:"HR-1",role:"Contador",institutionId:"INST-1",membershipId:"MEM-1"};
const directActions=[
 ["getPayrollConceptCatalog","getPayrollConceptCatalog",false],
 ["savePayrollConcept","savePayrollConcept",false],
 ["setPayrollConceptStatus","setPayrollConceptStatus",false],
 ["assignPayrollConcept","assignPayrollConcept",false],
 ["getPayrollConceptAssignments","getPayrollConceptAssignments",false],
 ["setPayrollConceptAssignmentStatus","setPayrollConceptAssignmentStatus",false],
 ["calculatePayrollPeriod","calculatePayrollPeriod",true],
 ["calculateExtraordinaryPayroll","calculateExtraordinaryPayroll",true],
 ["getPayrollEmployeePayConfig","getPayrollEmployeePayConfig",false],
 ["savePayrollEmployeePayConfig","savePayrollEmployeePayConfig",false],
 ["getPayrollBatchPreview","getPayrollBatchPreview",false]
];
function deniedContext(){
 const stats={actions:[],opens:0,locks:0};
 const ctx={
  requirePayrollConceptManager_:(payload,action)=>{stats.actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},
  SpreadsheetApp:{openById:()=>{stats.opens++;throw Error("No debe abrir hojas");}},
  LockService:{getScriptLock:()=>({tryLock:()=>{stats.locks++;return true;},waitLock:()=>{stats.locks++;},releaseLock:()=>{}})},
  stats
 };
 return ctx;
}
for(const [name,action,throws] of directActions){
 test(name+" exige permiso de acción antes de leer o bloquear",()=>{
  const ctx=deniedContext();
  vm.runInNewContext(extract(name),ctx);
  const call=()=>ctx[name]({periodoMes:"2026-11",anoLectivo:"2026",planillaId:"PLAN-1",employeeIds:["EMP-1"],empleadoId:"EMP-1"});
  if(throws)assert.throws(call,/ROLE_PERMISSION_DENIED/);
  else assert.equal(call().code,"ROLE_PERMISSION_DENIED");
  assert.deepEqual(ctx.stats.actions,[action]);
  assert.equal(ctx.stats.opens,0);
  assert.equal(ctx.stats.locks,0);
 });
}
test("requirePayrollConceptManager valida el permiso dinámico exacto",()=>{
 let checked="";
 const ctx={
  getVerifiedAccountingIdentity_:()=>actor,
  normalizePayrollRole_:()=> "CONTADOR",
  validateRolePermission:(verified,action)=>{assert.equal(verified.userId,actor.userId);checked=action;return{authorized:false,code:"ROLE_PERMISSION_DENIED"};}
 };
 vm.runInNewContext(extract("requirePayrollConceptManager_"),ctx);
 const result=ctx.requirePayrollConceptManager_({},"savePayrollConcept");
 assert.equal(result.authorized,false);
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(checked,"savePayrollConcept");
});
test("revalidatePayrollConceptManagerAfterLock detiene escritura si el permiso fue revocado",()=>{
 let checked="";
 const ctx={
  revalidateAccountingIdentityAfterLock_:(payload,expected)=>expected,
  validateRolePermission:(verified,action)=>{checked=action;return{authorized:false,code:"ROLE_PERMISSION_DENIED"};}
 };
 vm.runInNewContext(extract("revalidatePayrollConceptManagerAfterLock_"),ctx);
 const result=ctx.revalidatePayrollConceptManagerAfterLock_({},actor,"assignPayrollConcept");
 assert.equal(result.authorized,false);
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(checked,"assignPayrollConcept");
});
for(const [name,action,lock] of [
 ["savePayrollConcept","savePayrollConcept","tryLock"],
 ["setPayrollConceptStatus","setPayrollConceptStatus","tryLock"],
 ["assignPayrollConcept","assignPayrollConcept","tryLock"],
 ["setPayrollConceptAssignmentStatus","setPayrollConceptAssignmentStatus","tryLock"],
 ["calculatePayrollPeriod","calculatePayrollPeriod","waitLock"],
 ["calculateExtraordinaryPayroll","calculateExtraordinaryPayroll","waitLock"],
 ["savePayrollEmployeePayConfig","savePayrollEmployeePayConfig","tryLock"]
]){
 test(name+" revalida identidad y permiso después del lock y antes de abrir datos",()=>{
  const fn=extract(name),lockIndex=fn.indexOf("lock."+lock),recheckIndex=fn.indexOf("revalidatePayrollConceptManagerAfterLock_"),openIndex=fn.indexOf("SpreadsheetApp.openById");
  assert.ok(lockIndex>=0,"Falta lock");
  assert.ok(recheckIndex>lockIndex,"La autorización debe revalidarse después del lock");
  assert.ok(openIndex>recheckIndex,"No debe abrir datos antes de revalidar");
  assert.ok(fn.includes('"'+action+'"')||fn.includes('permissionAction||"calculatePayrollPeriod"'));
 });
}
test("generatePayrollPeriod conserva su permiso de acción al delegar",()=>{
 let action="";
 const ctx={calculatePayrollPeriod:(payload,permissionAction)=>{action=permissionAction;return{status:"success"};}};
 vm.runInNewContext(extract("generatePayrollPeriod"),ctx);
 ctx.generatePayrollPeriod({});
 assert.equal(action,"generatePayrollPeriod");
});
test("recalculatePayrollEmployees conserva su permiso de acción al delegar",()=>{
 let action="";
 const ctx={calculatePayrollPeriod:(payload,permissionAction)=>{action=permissionAction;return{status:"success"};}};
 vm.runInNewContext(extract("recalculatePayrollEmployees"),ctx);
 ctx.recalculatePayrollEmployees({planillaId:"PLAN-1",periodoMes:"2026-11",employeeIds:["EMP-1"]});
 assert.equal(action,"recalculatePayrollEmployees");
});
