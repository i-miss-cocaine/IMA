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
const actor={authorized:true,userId:"FIN-1",role:"Contador",institutionId:"INST-1",membershipId:"MEM-1"};
const names=["getSuppliers","registerSupplier","manageSupplierContact","manageSupplierAddress","manageSupplierCommercialTerms","manageSupplierBankAccount","getSupplierBankAccount"];
function makeContext(options={}){
 const stats={identityCalls:0,permissionCalls:0,permissionActions:[],opens:0,accessCalls:0,accessActor:null};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>{stats.identityCalls++;return options.identity||actor;},
  validateRolePermission:(verified,action)=>{stats.permissionCalls++;stats.permissionActions.push(action);return{authorized:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};},
  SpreadsheetApp:{openById:()=>{stats.opens++;return{};}},
  supplierProfileAccess_:(input,ss,write,verified)=>{stats.accessCalls++;stats.accessActor=verified;return{authorized:true,actor:verified||actor,role:"contador",scope:{valid:true,departmentIds:["DEP-A"]}};},
  supplierBaseRows_:()=>[],
  supplierReadRows_:()=>[["Header"]],
  getStats:()=>stats
 };
 return ctx;
}
for(const name of names){
 test(name+" exige permiso dinámico específico antes de abrir hojas",()=>{
  const ctx=makeContext({permission:false});
  vm.runInNewContext(extract("supplierProfileActionActor_")+"\n"+extract(name),ctx);
  const result=ctx[name]({proveedorId:"SUP-1"});
  assert.equal(result.code,"ROLE_PERMISSION_DENIED");
  assert.deepEqual(ctx.getStats().permissionActions,[name]);
  assert.equal(ctx.getStats().opens,0);
  assert.equal(ctx.getStats().accessCalls,0);
 });
}
test("getSuppliers reutiliza el actor autorizado al resolver el ámbito del proveedor",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extract("supplierProfileActionActor_")+"\n"+extract("getSuppliers"),ctx);
 const result=ctx.getSuppliers({});
 assert.equal(result.status,"success");
 assert.deepEqual(ctx.getStats().permissionActions,["getSuppliers"]);
 assert.equal(ctx.getStats().identityCalls,1);
 assert.equal(ctx.getStats().opens,1);
 assert.equal(ctx.getStats().accessCalls,1);
 assert.equal(ctx.getStats().accessActor.userId,actor.userId);
});
