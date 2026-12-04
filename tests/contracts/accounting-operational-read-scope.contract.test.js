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
const actor={authorized:true,userId:"HR-1",role:"RecursosHumanos",institutionId:"INST-1",membershipId:"MEM-1"};
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};}
function dashboardContext(options={}){
 const today=new Date().toISOString().split("T")[0];
 const employeeHeaders=["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"];
 const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
 const employees=[employeeHeaders,
  ["EXP-A","PERSON-A","USER-A","Docente","DEP-A","CC-A","","","Activo",""],
  ["EXP-B","PERSON-B","USER-B","Docente","DEP-B","CC-B","","","Activo",""],
  ["EXP-C","PERSON-C","USER-C","Docente","DEP-A","CC-C","","","Activo",""]];
 const ownership=[ownershipHeaders,
  ["OWN-A","INST-1","EXPEDIENTE_LABORAL","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
  ["OWN-B","INST-1","EXPEDIENTE_LABORAL","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
  ["OWN-C","INST-2","EXPEDIENTE_LABORAL","EXP-C","DEP-A","ACTIVE","SYS","2026-01-01",""]];
 const sheets={
  ExpedientesLaborales:sheet(employees),
  ResourceOwnership:options.noOwnership?null:sheet(ownership),
  SolicitudesVacaciones:sheet([["SolicitudID","ExpedienteID","Tipo","FechaInicio","FechaFin","DiasSolicitados","Estado","AprobadoPor","Observaciones"],
   ["VAC-A","EXP-A","Permiso","","",1,"PendienteAprobacion","",""],["VAC-B","EXP-B","Permiso","","",1,"PendienteAprobacion","",""],["VAC-C","EXP-C","Permiso","","",1,"PendienteAprobacion","",""]]),
  DeduccionesAsistencia:sheet([["AsistenciaID","Fecha","EmpleadoId","EmpleadoNombre","HoraEntrada","HoraSalida","MinutosTardanza","EstadoAsistencia","Observaciones"],
   ["ATT-A",today,"USER-A","A","08:00","",0,"Presente",""],["ATT-B",today,"USER-B","B","08:00","",0,"Presente",""],["ATT-C",today,"USER-C","C","08:00","",0,"Presente",""]]),
  ContratosLaborales:sheet([["ContratoID","ExpedienteID","TipoContrato","FechaInicio","FechaFin","SalarioBase","Jornada","EstadoContrato","Observaciones"],
   ["CON-A","EXP-A","Permanente","","",100,"Completa","Activo",""],["CON-B","EXP-B","Permanente","","",100,"Completa","Activo",""],["CON-C","EXP-C","Permanente","","",100,"Completa","Activo",""]])
 };
 const stats={opens:0,permissions:[],ownershipChecks:0};
 const ss={getSheetByName:name=>sheets[name]||null};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>actor,
  validateRolePermission:(verified,action)=>{stats.permissions.push(action);return{authorized:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};},
  getVerifiedAccountingDepartmentScope_:()=>({valid:true,authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}),
  SpreadsheetApp:{openById:()=>{stats.opens++;return ss;}},
  stats
 };
 vm.runInNewContext(extract("assertResourceOwnershipForScope_")+"\n"+extract("getAdvancedDashboardAnalytics"),ctx);
 return ctx;
}
test("getAdvancedDashboardAnalytics exige permiso antes de abrir datos",()=>{
 const c=dashboardContext({permission:false});
 const result=c.getAdvancedDashboardAnalytics({});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.deepEqual(c.stats.permissions,["getAdvancedDashboardAnalytics"]);
 assert.equal(c.stats.opens,0);
});
test("getAdvancedDashboardAnalytics limita métricas a empleados con ownership único del departamento e institución",()=>{
 const c=dashboardContext();
 const result=c.getAdvancedDashboardAnalytics({});
 assert.equal(result.status,"success");
 assert.equal(result.metrics.personalActivoCount,1);
 assert.equal(result.metrics.solicitudesPendientesCount,1);
 assert.equal(result.metrics.asistenciaHoyPorcentaje,100);
 assert.equal(result.metrics.contratosAVencerCount,1);
 assert.deepEqual(c.stats.permissions,["getAdvancedDashboardAnalytics"]);
 assert.equal(c.stats.opens,1);
});
test("getAdvancedDashboardAnalytics falla cerrado si no existe ResourceOwnership",()=>{
 const c=dashboardContext({noOwnership:true});
 const result=c.getAdvancedDashboardAnalytics({});
 assert.equal(result.code,"RESOURCE_OWNERSHIP_NOT_CONFIGURED");
});
test("getMaterialRequisitions exige permiso antes de abrir hojas",()=>{
 let opens=0,actions=[];
 const ctx={getVerifiedAccountingIdentity_:()=>actor,validateRolePermission:(a,action)=>{actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},SpreadsheetApp:{openById:()=>{opens++;throw Error("No debe abrir hojas");}}};
 vm.runInNewContext(extract("getMaterialRequisitions"),ctx);
 assert.throws(()=>ctx.getMaterialRequisitions({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(actions,["getMaterialRequisitions"]);
 assert.equal(opens,0);
});
test("getInventoryReplenishmentSuggestions exige permiso antes de leer",()=>{
 let locks=0,actions=[];
 const ctx={catalogActor_:()=>actor,validateRolePermission:(a,action)=>{actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})}};
 vm.runInNewContext(extract("getInventoryReplenishmentSuggestions"),ctx);
 assert.throws(()=>ctx.getInventoryReplenishmentSuggestions({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(actions,["getInventoryReplenishmentSuggestions"]);
 assert.equal(locks,0);
});
test("getEnrollmentBillingConfiguration exige permiso antes de abrir hojas",()=>{
 let opens=0,actions=[];
 const ctx={enrollmentBillingIdentity_:()=>({actor,role:"administrador",institutionId:"INST-1"}),validateRolePermission:(a,action)=>{actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},SpreadsheetApp:{openById:()=>{opens++;throw Error("No debe abrir hojas");}}};
 vm.runInNewContext(extract("getEnrollmentBillingConfiguration"),ctx);
 const result=ctx.getEnrollmentBillingConfiguration({anoLectivo:"2027",nivelGrado:"Séptimo"});
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.deepEqual(actions,["getEnrollmentBillingConfiguration"]);
 assert.equal(opens,0);
});
test("getAssetDepreciationSchedule exige permiso antes de abrir hojas o lock",()=>{
 let opens=0,locks=0,actions=[];
 const financeActor=Object.assign({},actor,{role:"Contador"});
 const ctx={
  assetDeprActor_:(payload,action)=>{actions.push(action);throw new Error("ROLE_PERMISSION_DENIED");},
  SpreadsheetApp:{openById:()=>{opens++;}},
  LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})}
 };
 vm.runInNewContext(extract("getAssetDepreciationSchedule"),ctx);
 assert.throws(()=>ctx.getAssetDepreciationSchedule({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(actions,["getAssetDepreciationSchedule"]);
 assert.equal(opens,0);
 assert.equal(locks,0);
});
test("getServiceTariffs exige permiso antes de adquirir lock",()=>{
 let locks=0,actions=[];
 const transportActor=Object.assign({},actor,{role:"Contador"});
 const ctx={
  getVerifiedAccountingIdentity_:()=>transportActor,
  validateRolePermission:(a,action)=>{actions.push(action);return{authorized:false,code:"ROLE_PERMISSION_DENIED"};},
  LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})}
 };
 vm.runInNewContext(extract("transportBillingActor_")+"\n"+extract("getServiceTariffs"),ctx);
 assert.throws(()=>ctx.getServiceTariffs({}),/ROLE_PERMISSION_DENIED/);
 assert.deepEqual(actions,["getServiceTariffs"]);
 assert.equal(locks,0);
});

test("getInventoryReplenishmentSuggestions autoriza una vez antes de leer y no adquiere lock",()=>{
 let permissions=0,scopeCalls=0,locks=0,releases=0,opens=0,reads=0;
 const ss={};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  catalogActor_:()=>actor,
  validateRolePermission:()=>({authorized:++permissions===1,code:"ROLE_PERMISSION_DENIED"}),
  inventoryAssertInstitutionWideScope_:()=>{scopeCalls++;},
  SpreadsheetApp:{openById:()=>{opens++;return ss;}},
  LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{releases++;}})},
  getInventoryReplenishmentSuggestionsLocked_:(payload,verifiedActor,spreadsheet)=>{reads++;assert.equal(verifiedActor,actor);assert.equal(spreadsheet,ss);throw new Error("READ_AFTER_SCOPE");}
 };
 vm.runInNewContext(extract("getInventoryReplenishmentSuggestions"),ctx);
 assert.throws(()=>ctx.getInventoryReplenishmentSuggestions({}),/READ_AFTER_SCOPE/);
 assert.equal(permissions,1);assert.equal(scopeCalls,1);assert.equal(opens,1);
 assert.equal(locks,0);assert.equal(releases,0);assert.equal(reads,1);
});

test("getAssetDepreciationSchedule reutiliza una autorización y consulta hojas sin mutarlas ni bloquear",()=>{
 let actorCalls=0,scopeCalls=0,opens=0,locks=0;
 const ss={getSheetByName:()=>null};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  ASSET_DEPR_HEADERS_:[],
  ASSET_DEPR_IMPROVEMENT_HEADERS_:[],
  assetDeprActor_:(payload,action)=>{actorCalls++;assert.equal(action,"getAssetDepreciationSchedule");return actor;},
  assetDeprRequireInstitutionScope_:()=>{scopeCalls++;},
  assetDeprProfileMap_:()=>({}),
  assetDeprSheet_:()=>null,
  assetDeprMoney_:value=>Number(value||0),
  SpreadsheetApp:{openById:()=>{opens++;return ss;}},
  LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})}
 };
 vm.runInNewContext(extract("getAssetDepreciationSchedule"),ctx);
 const result=ctx.getAssetDepreciationSchedule({});
 assert.equal(result.status,"success");
 assert.equal(actorCalls,1);assert.equal(scopeCalls,1);assert.equal(opens,1);assert.equal(locks,0);
});
test("getServiceTariffs reutiliza autorización y no crea la hoja durante lectura",()=>{
 let permissions=0,opens=0,locks=0,creates=0;
 const ss={getSheetByName:()=>null,insertSheet:()=>{creates++;throw Error("No debe crear hoja en lectura");}};
 const financeActor=Object.assign({},actor,{role:"Contador"});
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>financeActor,
  validateRolePermission:(verified,action)=>{permissions++;assert.equal(action,"getServiceTariffs");return{authorized:true};},
  SpreadsheetApp:{openById:()=>{opens++;return ss;}},
  LockService:{getScriptLock:()=>({waitLock:()=>{locks++;},releaseLock:()=>{}})},
  getOrCreateSheet:(spreadsheet,name)=>spreadsheet.insertSheet(name)
 };
 vm.runInNewContext(extract("transportBillingActor_")+"\n"+extract("serviceEnsureTariffsSheet_")+"\n"+extract("getServiceTariffs"),ctx);
 const result=ctx.getServiceTariffs({});
 assert.equal(result.status,"success");assert.equal(result.tarifas.length,0);
 assert.equal(permissions,1);assert.equal(opens,1);assert.equal(locks,0);assert.equal(creates,0);
});
