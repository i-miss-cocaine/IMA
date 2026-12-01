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
const actor={authorized:true,userId:"ADMIN-1",role:"Administrador",institutionId:"INST-1",membershipId:"MEM-1"};
function makeContext(options={}){
 const stats={identityCalls:0,permissionCalls:0,lockAttempts:0,releases:0,opens:0};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>options.identity||actor,
  validateRolePermission:(verified,action)=>{
   stats.permissionCalls++;stats.lastAction=action;
   const i=stats.permissionCalls-1;
   return{authorized:options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};
  },
  revalidateAccountingIdentityAfterLock_:(payload,expected)=>options.revalidatedActor||expected,
  LockService:{getScriptLock:()=>({waitLock:()=>{stats.lockAttempts++;},tryLock:()=>{stats.lockAttempts++;return true;},releaseLock:()=>{stats.releases++;}})},
  SpreadsheetApp:{openById:()=>{stats.opens++;throw new Error("No debe abrir hojas");}},
  getStats:()=>stats
 };
 return ctx;
}
test("updatePayrollPeriodStatus exige identidad verificada antes de adquirir lock",()=>{
 const ctx=makeContext({identity:{authorized:false,code:"SESSION_REVOKED"}});
 vm.runInNewContext(extract("updatePayrollPeriodStatus"),ctx);
 assert.throws(()=>ctx.updatePayrollPeriodStatus({planillaId:"PLAN-123",nuevoEstado:"CERRADA"}),/SESSION_REVOKED/);
 assert.equal(ctx.getStats().lockAttempts,0);
 assert.equal(ctx.getStats().opens,0);
});
test("updatePayrollPeriodStatus exige permiso dinámico antes de adquirir lock",()=>{
 const ctx=makeContext({permission:false});
 vm.runInNewContext(extract("updatePayrollPeriodStatus"),ctx);
 assert.throws(()=>ctx.updatePayrollPeriodStatus({planillaId:"PLAN-123",nuevoEstado:"CERRADA"}),/ROLE_PERMISSION_DENIED/);
 assert.equal(ctx.getStats().lockAttempts,0);
 assert.equal(ctx.getStats().opens,0);
});
test("updatePayrollPeriodStatus revalida permiso bajo lock antes de abrir datos",()=>{
 const ctx=makeContext({permissionSequence:[true,false]});
 vm.runInNewContext(extract("updatePayrollPeriodStatus"),ctx);
 assert.throws(()=>ctx.updatePayrollPeriodStatus({planillaId:"PLAN-123",nuevoEstado:"CERRADA"}),/ROLE_PERMISSION_DENIED/);
 assert.equal(ctx.getStats().permissionCalls,2);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().releases,1);
 assert.equal(ctx.getStats().opens,0);
});
test("updatePayrollPeriodStatus rechaza identidad cambiada bajo lock",()=>{
 const ctx=makeContext({revalidatedActor:{authorized:false,code:"VERIFIED_IDENTITY_CHANGED"}});
 vm.runInNewContext(extract("updatePayrollPeriodStatus"),ctx);
 assert.throws(()=>ctx.updatePayrollPeriodStatus({planillaId:"PLAN-123",nuevoEstado:"CERRADA"}),/VERIFIED_IDENTITY_CHANGED/);
 assert.equal(ctx.getStats().opens,0);
 assert.equal(ctx.getStats().releases,1);
});
const adjustment={planillaId:"PLAN-123",referenciaAjuste:"REF-123456",motivo:"Ajuste contable justificado",lineas:[
 {cuenta:"5100",nombre:"Gasto",debe:100,haber:0},
 {cuenta:"2100",nombre:"Pasivo",debe:0,haber:100}
]};
test("recordPayrollJournalAdjustment exige permiso de operación antes del lock",()=>{
 const ctx=makeContext({permission:false});
 vm.runInNewContext(extract("recordPayrollJournalAdjustment"),ctx);
 const result=ctx.recordPayrollJournalAdjustment(adjustment);
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(ctx.getStats().lockAttempts,0);
 assert.equal(ctx.getStats().opens,0);
});
test("recordPayrollJournalAdjustment detiene la operación si el permiso se revoca bajo lock",()=>{
 const ctx=makeContext({permissionSequence:[true,false]});
 vm.runInNewContext(extract("recordPayrollJournalAdjustment"),ctx);
 const result=ctx.recordPayrollJournalAdjustment(adjustment);
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(ctx.getStats().permissionCalls,2);
 assert.equal(ctx.getStats().lockAttempts,1);
 assert.equal(ctx.getStats().releases,1);
 assert.equal(ctx.getStats().opens,0);
});
test("submitPurchaseQuotation exige su permiso antes de abrir hojas",()=>{
 const ctx=makeContext({permission:false});
 vm.runInNewContext(extract("submitPurchaseQuotation"),ctx);
 const result=ctx.submitPurchaseQuotation({});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(ctx.getStats().opens,0);
});
test("adjudicatePurchaseQuotations exige su permiso antes de abrir hojas",()=>{
 const ctx=makeContext({permission:false});
 vm.runInNewContext(extract("adjudicatePurchaseQuotations"),ctx);
 const result=ctx.adjudicatePurchaseQuotations({});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(ctx.getStats().opens,0);
});
for(const name of ["submitPurchaseQuotation","adjudicatePurchaseQuotations"]){
 test(name+" revalida identidad y permiso después del lock",()=>{
  const fn=extract(name);
  assert.ok(fn.indexOf("revalidateAccountingIdentityAfterLock_")>fn.indexOf("lock.tryLock"));
  assert.ok(fn.includes('validateRolePermission(recheck, "submitPurchaseQuotation"')||fn.includes('validateRolePermission(actor, "adjudicatePurchaseQuotations"'));
 });
}
