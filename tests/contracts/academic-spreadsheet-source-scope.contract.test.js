"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const actor={authorized:true,userId:"HEAD-A",role:"Director",institutionId:"INST-1"};
const departmentScope={authorized:true,userId:"HEAD-A",role:"Director",institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
const institutionScope={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1",departmentIds:[],institutionWide:true};
function makeSheet(){
 const writes={appended:[],updated:0};
 return {
  writes,
  appendRow:row=>writes.appended.push(row),
  getRange:()=>({setValues:()=>{writes.updated++;}}),
  getDataRange:()=>({getValues:()=>[["FuenteID"]]}),
  getLastRow:()=>1,
  getLastColumn:()=>1
 };
}
function sourceRecord(overrides={}){
 return Object.assign({fuenteId:"SRC-A",dominioArea:"ACADEMICA",anoLectivo:"2026",spreadsheetId:"SHEET-A",
  urlAcceso:"https://docs.google.com/spreadsheets/d/SHEET-A",estado:"Activo",schemaVersion:"1.0",
  departamentoId:"DEP-A",servicio:"ACADEMIC",tipoInformacion:"CALIFICACIONES",ownerUserId:"HEAD-A"},overrides);
}
function baseContext(options={}){
 const registry=options.registry||{};
 const state={targetCalls:0,schemaCalls:0,lockCalls:0,releases:0,recordReads:0,sheetReads:0,permissionCalls:0,identityCalls:0,scopeCalls:0};
 const ctx={
  SPREADSHEET_ID:"REGISTRY-1",
  getVerifiedAcademicIdentity_:(...args)=>{state.identityCalls++;return options.identity?options.identity(...args):actor;},
  getVerifiedAcademicDepartmentScope_:(...args)=>{state.scopeCalls++;return options.scope?options.scope(...args):departmentScope;},
  academicDepartmentScopeAllows_:(scope,departmentId)=>scope.institutionWide===true||
   (scope.departmentIds||[]).map(x=>String(x).toUpperCase()).includes(String(departmentId||"").toUpperCase()),
  SpreadsheetApp:{openById:id=>{if(id==="REGISTRY-1")return registry;state.targetCalls++;return{getId:()=>id,getName:()=>"Target",getSheets:()=>[{}]};}},
  ensureSpreadsheetSourceSchema_:()=>{state.schemaCalls++;return options.schema||{sheet:makeSheet(),map:{fuenteid:0,dominioarea:1,anolectivo:2,spreadsheetid:3,urlacceso:4,estado:5,schemaversion:6,observaciones:7,departamentoid:8,servicio:9,tipoinformacion:10,owneruserid:11,createdat:12,updatedat:13},width:14};},
  getSpreadsheetSourceRecords_:()=>{state.recordReads++;return options.records||[sourceRecord()];},
  getSpreadsheetSourceKey_:record=>[record.dominioArea,record.anoLectivo,record.departamentoId,record.servicio,record.tipoInformacion,record.schemaVersion].join("|"),
  normalizeSpreadsheetSourceContext_:()=>options.context||{dominioArea:"ACADEMICA",anoLectivo:"2026",departamentoId:"DEP-A",servicio:"ACADEMIC",tipoInformacion:"CALIFICACIONES",schemaVersion:"1.0",spreadsheetId:"SHEET-A"},
  normalizeSpreadsheetSourceText_:value=>String(value||"").trim().toLowerCase(),
  isSpreadsheetSourceActive_:record=>String(record.estado||"").toLowerCase()==="activo",
  validateSpreadsheetSourceTarget_:id=>{state.targetCalls++;return{spreadsheetId:id,name:"Target"};},
  normalizeSpreadsheetSourceStatus_:value=>value||"Activo",
  validateRolePermission:()=>{
   const index=state.permissionCalls++;
   const allowed=Array.isArray(options.permissionSequence)?options.permissionSequence[Math.min(index,options.permissionSequence.length-1)]:options.permission!==false;
   return {authorized:allowed!==false,code:"AUTH_PERMISSION_DENIED"};
  },
  LockService:{getScriptLock:()=>({waitLock:()=>{state.lockCalls++;},releaseLock:()=>{state.releases++;}})},
  Utilities:{getUuid:()=>"UUID-1"},
  getOrCreateSheet:(ss,name)=>{state.sheetReads++;return{getDataRange:()=>({getValues:()=>[["ID"]]}),appendRow:()=>{state.sheetReads++;}};},
  sanitizeReusableResourceText_:value=>String(value||""),
  sanitizeReusableResourceSheetCell_:value=>String(value||""),
  validateReusableResourceDriveUrl_:value=>String(value||""),
  logStructuredEvent:()=>{},
  state,registry
 };
 return ctx;
}
test("getSpreadsheetCatalog solo expone fuentes del ámbito departamental",()=>{
 const records=[sourceRecord(),sourceRecord({fuenteId:"SRC-B",departamentoId:"DEP-B",spreadsheetId:"SHEET-B"}),
  sourceRecord({fuenteId:"SRC-A-INACTIVE",estado:"Inactivo"})];
 const ctx=baseContext({records});
 vm.runInNewContext(extract("getSpreadsheetCatalog"),ctx);
 const result=ctx.getSpreadsheetCatalog({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.catalogo,item=>item.fuenteId),["SRC-A"]);
});
test("getSpreadsheetCatalog reserva fuentes inactivas al ámbito institucional",()=>{
 let schemaCalls=0;
 const ctx=baseContext({scope:()=>departmentScope});
 ctx.ensureSpreadsheetSourceSchema_=()=>{schemaCalls++;return{};};
 vm.runInNewContext(extract("getSpreadsheetCatalog"),ctx);
 const result=ctx.getSpreadsheetCatalog({includeInactive:true});
 assert.equal(result.status,"error");
 assert.equal(result.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(schemaCalls,0);
});
test("resolveSpreadsheetSource rechaza departamentos ajenos antes de abrir la hoja destino",()=>{
 const ctx=baseContext({context:{dominioArea:"ACADEMICA",anoLectivo:"2026",departamentoId:"DEP-B",servicio:"ACADEMIC",tipoInformacion:"CALIFICACIONES",schemaVersion:"1.0"}});
 vm.runInNewContext(extract("resolveSpreadsheetSource"),ctx);
 const result=ctx.resolveSpreadsheetSource({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
 assert.equal(ctx.state.targetCalls,0);
 assert.equal(ctx.state.recordReads,0);
});
test("resolveSpreadsheetSource resuelve una fuente local dentro del ámbito",()=>{
 const ctx=baseContext();
 vm.runInNewContext(extract("resolveSpreadsheetSource"),ctx);
 const result=ctx.resolveSpreadsheetSource({});
 assert.equal(result.status,"success");
 assert.equal(result.departamentoId,"DEP-A");
 assert.equal(result.spreadsheetId,"SHEET-A");
 assert.equal(ctx.state.targetCalls,1);
});
test("registerSpreadsheetSource rechaza un departamento ajeno antes de validar destino o adquirir lock",()=>{
 const ctx=baseContext({context:{dominioArea:"ACADEMICA",anoLectivo:"2026",departamentoId:"DEP-B",servicio:"ACADEMIC",tipoInformacion:"CALIFICACIONES",schemaVersion:"1.0",spreadsheetId:"SHEET-B"}});
 vm.runInNewContext(extract("registerSpreadsheetSource"),ctx);
 assert.throws(()=>ctx.registerSpreadsheetSource({}),/RESOURCE_SCOPE_DENIED/);
 assert.equal(ctx.state.targetCalls,0);
 assert.equal(ctx.state.lockCalls,0);
});
test("registerSpreadsheetSource deniega permiso antes de validar destino o adquirir lock",()=>{
 const ctx=baseContext({permission:false});
 vm.runInNewContext(extract("registerSpreadsheetSource"),ctx);
 assert.throws(()=>ctx.registerSpreadsheetSource({}),/AUTH_PERMISSION_DENIED/);
 assert.equal(ctx.state.permissionCalls,1);
 assert.equal(ctx.state.targetCalls,0);
 assert.equal(ctx.state.schemaCalls,0);
 assert.equal(ctx.state.lockCalls,0);
 assert.equal(ctx.state.releases,0);
 assert.equal(ctx.state.sheetReads,0);
});
test("registerSpreadsheetSource reutiliza el ámbito verificado durante la escritura bloqueada",()=>{
 let scopeCalls=0;
 const ctx=baseContext({records:[],scope:()=>++scopeCalls===1?departmentScope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}});
 vm.runInNewContext(extract("registerSpreadsheetSource"),ctx);
 const result=ctx.registerSpreadsheetSource({});
 assert.equal(result.status,"success");
 assert.equal(scopeCalls,1);
 assert.equal(ctx.state.scopeCalls,1);
 assert.equal(ctx.state.permissionCalls,1);
 assert.equal(ctx.state.lockCalls,1);
 assert.equal(ctx.state.releases,1);
});
test("el catálogo de recursos reutilizables no se expone a ámbitos departamentales sin ownership",()=>{
 const ctx=baseContext();
 vm.runInNewContext(extract("getReusableResourceCatalog"),ctx);
 const result=ctx.getReusableResourceCatalog({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(ctx.state.sheetReads,0);
});
test("la administración de recursos reutilizables exige ámbito institucional y no adquiere lock en ámbito departamental",()=>{
 const ctx=baseContext();
 vm.runInNewContext(extract("manageReusableResource"),ctx);
 assert.throws(()=>ctx.manageReusableResource({titulo:"Recurso",area:"Ciencias",urlDrive:"https://drive.google.com/file/d/1"}),/INSTITUTION_SCOPE_REQUIRED/);
 assert.equal(ctx.state.lockCalls,0);
 assert.equal(ctx.state.sheetReads,0);
});
test("manageReusableResource reutiliza identidad, permiso y ámbito durante la escritura bloqueada",()=>{
 let scopeCalls=0;
 const ctx=baseContext({scope:()=>++scopeCalls===1?institutionScope:{authorized:false},permissionSequence:[true,false]});
 vm.runInNewContext(extract("manageReusableResource"),ctx);
 const result=ctx.manageReusableResource({titulo:"Recurso",area:"Ciencias",urlDrive:"https://drive.google.com/file/d/1"});
 assert.equal(result.status,"success");
 assert.equal(ctx.state.permissionCalls,1);
 assert.equal(ctx.state.identityCalls,1);
 assert.equal(ctx.state.scopeCalls,1);
 assert.equal(scopeCalls,1);
 assert.equal(ctx.state.lockCalls,1);
 assert.equal(ctx.state.releases,1);
 assert.equal(ctx.state.sheetReads,2);
});
