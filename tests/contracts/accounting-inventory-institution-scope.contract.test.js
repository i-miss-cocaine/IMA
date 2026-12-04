"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
function extract(name) {
  const matches=[...source.matchAll(new RegExp("^function "+name+"\\s*\\(","gm"))];
  assert.equal(matches.length,1,name+" debe tener una declaración canónica");
  const start=matches[0].index,next=/^function [A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex=start+10;const match=next.exec(source);
  return source.slice(start,match?match.index:source.length);
}
test("el validador de inventario exige ámbito institucional y elimina selección departamental no pertinente",()=>{
 let received=null;
 const context={getVerifiedAccountingDepartmentScope_:(payload,ss,actor)=>{received=payload;return{valid:true,authorized:true,institutionWide:true};}};
 vm.runInNewContext(extract("inventoryAssertInstitutionWideScope_"),context);
 const result=context.inventoryAssertInstitutionWideScope_({activeDepartmentId:"DEP-1",__imaVerifiedAccountingIdentity:{fake:true},__imaVerifiedDepartmentScope:{fake:true},x:1},{},{});
 assert.equal(result.institutionWide,true);
 assert.deepEqual({...received},{x:1});
});
test("el validador de inventario rechaza ámbitos departamentales o sin ownership verificable",()=>{
 const context={getVerifiedAccountingDepartmentScope_:()=>({valid:true,authorized:true,institutionWide:false,code:"DEPARTMENT_SCOPE_ONLY"})};
 vm.runInNewContext(extract("inventoryAssertInstitutionWideScope_"),context);
 assert.throws(()=>context.inventoryAssertInstitutionWideScope_({}, {}, {}),/DEPARTMENT_SCOPE_ONLY/);
 context.getVerifiedAccountingDepartmentScope_=()=>({valid:false,authorized:false,code:"RESOURCE_OWNERSHIP_UNVERIFIED"});
 assert.throws(()=>context.inventoryAssertInstitutionWideScope_({}, {}, {}),/RESOURCE_OWNERSHIP_UNVERIFIED/);
});
test("las consultas de ubicaciones, Kardex y conteos validan ámbito antes de leer datos",()=>{
 for(const name of ["getWarehouseLocations","getInventoryKardex","getPhysicalInventoryCounts"]){
  const fn=extract(name),scopeAt=fn.indexOf("inventoryAssertInstitutionWideScope_");
  assert.ok(scopeAt>=0,name+" debe exigir ámbito institucional");
  const readAt=Math.min(...["getSheetByName(","getDataRange("].map(token=>{const p=fn.indexOf(token);return p<0?Number.MAX_SAFE_INTEGER:p;}));
  assert.ok(scopeAt<readAt,name+" debe validar antes de leer inventario");
 }
});
test("las lecturas de ubicaciones y conteos no crean ni migran hojas",()=>{
 assert.doesNotMatch(extract("getWarehouseLocations"),/inventoryEnsureWarehouseLocations_/);
 assert.doesNotMatch(extract("getPhysicalInventoryCounts"),/inventoryEnsurePhysicalCountSheet_/);
 assert.match(extract("getWarehouseLocations"),/getSheetByName\("AlmacenesUbicaciones"\)/);
 assert.match(extract("getPhysicalInventoryCounts"),/getSheetByName\("InventariosConteosFisicos"\)/);
});
test("la valoración institucional valida scope una sola vez en el límite de lectura y no bloquea",()=>{
 const fn=extract("withInventoryValuationReadAccess_");
 assert.match(fn,/inventoryAssertInstitutionWideScope_/);
 assert.equal((fn.match(/inventoryAssertInstitutionWideScope_\(/g)||[]).length,1);
 assert.doesNotMatch(fn,/LockService|getScriptLock|waitLock\(|tryLock\(/);
});
test("las mutaciones de inventario validan ámbito antes del lock y reutilizan autorización",()=>{
 const cases=[
  ["manageWarehouseLocation","inventoryEnsureWarehouseLocations_"],
  ["createPhysicalInventoryCount","inventoryResolveLocation_"],
  ["reconcilePhysicalCount","inventoryEnsurePhysicalCountSheet_"],
  ["configureInventoryValuationPolicy","inventoryValuationSheet_"],
  ["manageInventoryReplenishmentPolicy","inventoryEnsureReplenishmentPolicies_"],
  ["recordInventoryMovement","recordInventoryMovementLocked_"],
  ["transferInventoryStock","inventoryEnsureTransferSheet_"],
  ["cancelInventoryTransfer","inventoryEnsureTransferSheet_"],
  ["confirmTransferReceipt","inventoryEnsureTransferSheet_"]
 ];
 for(const [name,after] of cases){
  const fn=extract(name),lockAt=fn.indexOf("waitLock("),scopeAt=fn.indexOf("inventoryAssertInstitutionWideScope_"),writeAt=fn.indexOf(after);
  assert.ok(lockAt>=0&&scopeAt>=0&&scopeAt<lockAt&&lockAt<writeAt,name+" debe validar en el límite y mutar bajo lock");
  assert.doesNotMatch(fn.slice(lockAt),/catalogActor_\\(|validateRolePermission\\(/,name+" no debe repetir autorización dentro del lock");
 }
});
test("las sugerencias de reposición son una lectura institucional sin lock ni ámbito departamental inferido",()=>{
 const fn=extract("getInventoryReplenishmentSuggestions");
 const scopeAt=fn.indexOf("inventoryAssertInstitutionWideScope_"),readAt=fn.indexOf("getInventoryReplenishmentSuggestionsLocked_");
 assert.ok(scopeAt>=0&&scopeAt<readAt);
 assert.doesNotMatch(fn,/LockService|waitLock\\(|inventoryAssertDepartmentScope_/);
});
test("la reposición no infiere departamento desde el parámetro departamento",()=>{
 const policy=extract("manageInventoryReplenishmentPolicy");
 const suggestions=extract("getInventoryReplenishmentSuggestions");
 const locked=extract("getInventoryReplenishmentSuggestionsLocked_");
 assert.match(policy,/validateRolePermission\(actor,"manageInventoryReplenishmentPolicy"/);
 assert.match(policy,/inventoryAssertInstitutionWideScope_/);
 assert.doesNotMatch(policy,/inventoryAssertDepartmentScope_/);
 assert.match(suggestions,/inventoryAssertInstitutionWideScope_/);
 assert.doesNotMatch(locked,/inventoryAssertDepartmentScope_/);
});

test("las lecturas preservan ubicaciones legacy sin encabezado y no escriben",()=>{
 let writes=0;
 const rows=[["LOC-1","SITE-1","Bodega principal","ALMACEN","STORE-1","Activo",""]];
 const context={
  SPREADSHEET_ID:"SS-1",catalogActor_:()=>({authorized:true,userId:"STORE-1",role:"Almacenista"}),
  validateRolePermission:()=>({authorized:true}),inventoryAssertInstitutionWideScope_:()=>{},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>({getDataRange:()=>({getValues:()=>rows})})})},
  inventoryEnsureWarehouseLocations_:()=>{writes++;throw new Error("No debe migrar durante lectura");}
 };
 vm.runInNewContext(extract("getWarehouseLocations"),context);
 const result=context.getWarehouseLocations({});
 assert.equal(result.ubicaciones.length,1);
 assert.equal(result.ubicaciones[0].ubicacionId,"LOC-1");
 assert.equal(writes,0);
});
test("las lecturas preservan conteos legacy sin encabezado y no migran la hoja",()=>{
 let writes=0;
 const rows=[["CNT-1","2026-12-01","LOC-1","STORE-1","[]","[]","EnConteo","","Legacy"]];
 const context={
  SPREADSHEET_ID:"SS-1",catalogActor_:()=>({authorized:true,userId:"STORE-1",role:"Almacenista"}),
  validateRolePermission:()=>({authorized:true}),inventoryAssertInstitutionWideScope_:()=>{},
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>({getDataRange:()=>({getValues:()=>rows})})})},
  inventoryEnsurePhysicalCountSheet_:()=>{writes++;throw new Error("No debe migrar durante lectura");}
 };
 vm.runInNewContext(extract("getPhysicalInventoryCounts"),context);
 const result=context.getPhysicalInventoryCounts({});
 assert.equal(result.conteos.length,1);
 assert.equal(result.conteos[0].conteoId,"CNT-1");
 assert.equal(result.conteos[0].sedeCod,"");
 assert.equal(writes,0);
});
