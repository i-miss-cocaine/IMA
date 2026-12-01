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
const actions=[
 ["saveAssetDepreciationPolicy","saveAssetDepreciationPolicy"],
 ["configureAssetDepreciationProfile","configureAssetDepreciationProfile"],
 ["calculateAssetDepreciation","calculateAssetDepreciation"],
 ["registerCapitalizableAssetImprovement","registerCapitalizableAssetImprovement"],
 ["getAssetDepreciationSchedule","getAssetDepreciationSchedule"],
 ["reverseAssetDepreciationEntry","reverseAssetDepreciationEntry"],
 ["registerDepreciableAssetDisposal_","registerDepreciableAssetDisposal"]
];
for(const [name,action] of actions){
 test(name+" exige permiso dinámico exacto antes de lock y lectura",()=>{
  let checked="",locks=0,opens=0;
  const ctx={
   getVerifiedAccountingIdentity_:()=>actor,
   validateRolePermission:(verified,requested)=>{checked=requested;return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},
   LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})},
   SpreadsheetApp:{openById:()=>{opens++;throw Error("No debe abrir hojas");}}
  };
  vm.runInNewContext(extract("assetDeprActor_")+"\n"+extract(name),ctx);
  assert.throws(()=>ctx[name]({activoId:"ACT-1",periodo:"2026-11",fechaBaja:"2026-11-30"}),/ROLE_PERMISSION_DENIED/);
  assert.equal(checked,action);
  assert.equal(locks,0);
  assert.equal(opens,0);
 });
}
test("assetDeprActor_ requiere nombre de acción y valida permiso dinámico",()=>{
 let checked="";
 const ctx={getVerifiedAccountingIdentity_:()=>actor,validateRolePermission:(verified,action)=>{checked=action;return{authorized:true};}};
 vm.runInNewContext(extract("assetDeprActor_"),ctx);
 assert.equal(ctx.assetDeprActor_({},"calculateAssetDepreciation").userId,actor.userId);
 assert.equal(checked,"calculateAssetDepreciation");
 assert.throws(()=>ctx.assetDeprActor_({}),/ASSET_DEPRECIATION_ACTION_REQUIRED/);
});
test("assetDeprRequireAsset_ rechaza activos de otro departamento",()=>{
 const headers=["ActivoID","CodigoPatrimonial","Nombre","Categoria","SerieModel","UbicacionActual","CustodioUserId","Estado","DepartamentoID"];
 const row=["ACT-1","C-1","Equipo","Equipo","S-1","Bodega","","available","DEP-B"];
 const sheet={getDataRange:()=>({getValues:()=>[headers,row]})};
 const ss={getSheetByName:name=>name==="ActivosPatrimoniales"?sheet:null};
 const ctx={getVerifiedAccountingDepartmentScope_:()=>({valid:true,authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false})};
 vm.runInNewContext(extract("assetCustodyAssertDepartment_")+"\n"+extract("assetDeprRequireAsset_"),ctx);
 assert.throws(()=>ctx.assetDeprRequireAsset_(ss,"ACT-1",{},{authorized:true,userId:"FIN-1"}),/RESOURCE_SCOPE_DENIED/);
});
test("assetDeprRequireAsset_ rechaza esquema sin DepartamentoID para operaciones departamentales",()=>{
 const sheet={getDataRange:()=>({getValues:()=>[["ActivoID","CodigoPatrimonial","Nombre","Categoria","SerieModel","UbicacionActual","CustodioUserId","Estado"],["ACT-1","C-1","Equipo","Equipo","S-1","Bodega","","available"]]})};
 const ctx={};
 const ss={getSheetByName:()=>sheet};
 vm.runInNewContext(extract("assetDeprRequireAsset_"),ctx);
 assert.throws(()=>ctx.assetDeprRequireAsset_(ss,"ACT-1",{},actor),/ASSET_SCOPE_UNVERIFIED/);
});
test("las políticas y el calendario global exigen ámbito institucional",()=>{
 const ctx={getVerifiedAccountingDepartmentScope_:()=>({valid:true,authorized:true,institutionWide:false,departmentIds:["DEP-A"]})};
 vm.runInNewContext(extract("assetDeprRequireInstitutionScope_"),ctx);
 assert.throws(()=>ctx.assetDeprRequireInstitutionScope_({}, {}, actor),/INSTITUTION_SCOPE_REQUIRED/);
 const allowed={getVerifiedAccountingDepartmentScope_:()=>({valid:true,authorized:true,institutionWide:true,departmentIds:[]})};
 vm.runInNewContext(extract("assetDeprRequireInstitutionScope_"),allowed);
 assert.equal(allowed.assetDeprRequireInstitutionScope_({}, {}, actor).institutionWide,true);
});
test("assetDeprRevalidateAfterLock detiene operación si se revoca el permiso",()=>{
 let checked="";
 const ctx={
  revalidateAccountingIdentityAfterLock_:()=>actor,
  validateRolePermission:(verified,action)=>{checked=action;return{authorized:false,code:"ROLE_PERMISSION_DENIED"};}
 };
 vm.runInNewContext(extract("assetDeprRevalidateAfterLock_"),ctx);
 assert.throws(()=>ctx.assetDeprRevalidateAfterLock_({},actor,"reverseAssetDepreciationEntry"),/ROLE_PERMISSION_DENIED/);
 assert.equal(checked,"reverseAssetDepreciationEntry");
});
for(const [name,action] of actions){
 test(name+" revalida actor y permiso después del lock antes de abrir datos",()=>{
  const fn=extract(name),lockIndex=fn.indexOf("lock.waitLock"),recheckIndex=fn.indexOf("assetDeprRevalidateAfterLock_"),openIndex=fn.indexOf("SpreadsheetApp.openById");
  assert.ok(lockIndex>=0,"Falta lock");
  assert.ok(recheckIndex>lockIndex,"La identidad debe revalidarse tras el lock");
  assert.ok(openIndex>recheckIndex,"No debe abrir datos antes de revalidar");
  assert.ok(fn.includes('"'+action+'"'));
 });
}
