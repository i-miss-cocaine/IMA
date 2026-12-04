"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const academicSource = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
const taskSource = fs.readFileSync(path.join(__dirname, "../../backend/task-service/Code.gs"), "utf8");
function extract(source,name) {
 const matches=[...source.matchAll(new RegExp("^function "+name+"\\s*\\(","gm"))];
 assert.equal(matches.length,1,name+" debe tener una sola declaración");
 const start=matches[0].index,next=/^function [A-Za-z0-9_$]+\s*\(/gm;
 next.lastIndex=start+10;const match=next.exec(source);
 return source.slice(start,match?match.index:source.length);
}
function activityRows() {
 return [
  ["ExtracurricularID","AnoID","Nombre","Categoria","HorarioJSON","EncargadosJSON","SupervisoresJSON","Estado","EvidenciasDriveFolderId","EvidenciasJSON","CupoMaximo","Tarifa","TransporteExtraordinarioJSON","FechaInicio","FechaFin"],
  ["ACT-1","2026","Club","Deporte","{}","[]","[]","Activa","FOLDER-1","[]",5,100,"{}","",""]
 ];
}
function saveHarness(options={}) {
 const rows=activityRows(),writes=[];
 let schemaReads=0;
 const sheet={
  getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),
  getRange:(row,col,count,width)=>({setValues:values=>{writes.push(values[0].slice());events.push("write");rows[row-1]=values[0].slice();}})
 };
 const enrollmentRows=[["ID","Actividad","Estudiante","Responsable","Fecha","Estado"]];
 for(let i=0;i<(options.activeEnrollments||0);i++)enrollmentRows.push(["INS-"+i,"ACT-1","STU-"+i,"","2026-01-01","Confirmada"]);
 const enrollmentSheet={getDataRange:()=>({getValues:()=>enrollmentRows.map(row=>row.slice())})};
 const counts={identityCalls:0,scopeCalls:0,permissionCalls:0,lockAcquires:0,lockReleases:0};
 const events=[];
 const context={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAcademicIdentity_:()=>{counts.identityCalls++;events.push("identity");return{authorized:true,userId:"DIR-1",role:options.role||"Director",institutionId:"INST-1"};},
  getVerifiedAcademicDepartmentScope_:()=>{counts.scopeCalls++;events.push("scope");return{authorized:true,institutionWide:options.institutionWide!==false,departmentIds:options.institutionWide===false?["DEP-A"]:[]};},
  clearRequestAuthorizationContext_:payload=>{delete payload._imaVerifiedAcademicIdentity;delete payload._imaVerifiedSessionToken;delete payload._imaVerifiedSessionClaims;delete payload._imaVerifiedDepartmentScope;delete payload._imaAuthorizationCache;delete payload._verifiedUserId;delete payload._verifiedRole;},
  validateRolePermission:()=>{counts.permissionCalls++;events.push("permission");return{authorized:true};},
  extracurricularRoleKey_:value=>String(value||"").toUpperCase().replace(/[^A-Z0-9]/g,""),
  extracurricularTransportRouteIsActive_:()=>true,
  SpreadsheetApp:{openById:()=>({getSheetByName:name=>name==="ServiciosInscripciones"?enrollmentSheet:null})},
  LockService:{getScriptLock:()=>({waitLock:()=>{counts.lockAcquires++;events.push("lock");},releaseLock:()=>{counts.lockReleases++;events.push("release");}})},
  ensureExtracurricularActivitySchema_:()=>{schemaReads++;events.push("schema");return sheet;},
  Utilities:{getUuid:()=>"NEW-ACT"},
  writes,rows,events,getSchemaReads:()=>schemaReads,getCounts:()=>Object.assign({},counts,{schemaReads})
 };
 vm.runInNewContext(extract(academicSource,"saveExtracurricularActivity"),context);
 return context;
}
test("guardar actividad conserva cupo y tarifa previos cuando la edición omite esos campos",()=>{
 const h=saveHarness({activeEnrollments:2});
 const result=h.saveExtracurricularActivity({
  _verifiedRole:"Director",extracurricularId:"ACT-1",nombre:"Club actualizado",categoria:"Deporte",
  cupoMaximo:"",tarifa:"",horarioJSON:"{}",encargadosJSON:"[]",supervisoresJSON:"[]"
 });
 assert.equal(result.status,"success");
 assert.equal(h.writes.length,1);
 assert.equal(h.writes[0][10],5);
 assert.equal(h.writes[0][11],100);
});
test("guardar actividad no permite reducir cupo por debajo de inscripciones activas",()=>{
 const h=saveHarness({activeEnrollments:4});
 assert.throws(()=>h.saveExtracurricularActivity({
  extracurricularId:"ACT-1",nombre:"Club",categoria:"Deporte",cupoMaximo:3,tarifa:100,
  horarioJSON:"{}",encargadosJSON:"[]",supervisoresJSON:"[]"
 }),/EXTRACURRICULAR_CAPACITY_BELOW_ENROLLED/);
 assert.equal(h.writes.length,0);
});
test("un Coordinador de Actividades con alcance departamental no puede modificar el catálogo institucional",()=>{
 const h=saveHarness({role:"CoordinadorActividades",institutionWide:false});
 assert.throws(()=>h.saveExtracurricularActivity({
  extracurricularId:"ACT-1",nombre:"Club",categoria:"Deporte",cupoMaximo:5,tarifa:100,
  horarioJSON:"{}",encargadosJSON:"[]",supervisoresJSON:"[]"
 }),/EXTRACURRICULAR_INSTITUTION_SCOPE_REQUIRED/);
 assert.equal(h.writes.length,0);
});
test("getExtracurricularActivities conserva disponibilidad del servicio institucional",()=>{
 const rows=activityRows();
 const activitySheet={getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};
 const enrollmentSheet={getDataRange:()=>({getValues:()=>[["ID","Actividad","Estudiante","Responsable","Fecha","Estado"],["INS-1","ACT-1","STU-1","","2026-01-01","Confirmada"]]})};
 const context={
  SPREADSHEET_ID:"SS-1",
  SpreadsheetApp:{openById:()=>({getSheetByName:name=>name==="ServiciosInscripciones"?enrollmentSheet:null})},
  ensureExtracurricularActivitySchema_:()=>activitySheet,
  extracurricularInstitutionalServiceIsActive_:()=>true
 };
 vm.runInNewContext(extract(academicSource,"getExtracurricularActivities"),context);
 const result=context.getExtracurricularActivities({});
 assert.equal(result.status,"success");
 assert.equal(result.activities[0].servicioDisponible,true);
 assert.equal(result.activities[0].inscritos,1);
});
test("los handlers y normalizadores académicos/consolidados no conservan declaraciones duplicadas",()=>{
 for(const name of ["saveExtracurricularActivity","getExtracurricularActivities","validateApiContractsTestSuite"]){
  assert.equal([...academicSource.matchAll(new RegExp("^function "+name+"\\s*\\(","gm"))].length,1,name);
 }
 assert.equal([...taskSource.matchAll(/^function normalizeString\s*\(/gm)].length,1,"normalizeString");
 const context={API_RESPONSE_VERSION:"1",buildApiResponseEnvelope_:(payload,id,service)=>({apiVersion:"1",status:payload.status,data:payload.data,meta:{correlationId:id},error:payload.status==="error"?{code:payload.code,message:"No fue posible completar la solicitud."}:undefined})};
 vm.runInNewContext(extract(academicSource,"validateApiContractsTestSuite"),context);
 assert.equal(context.validateApiContractsTestSuite().service,"ACADEMIC");
});


test("saveExtracurricularActivity valida identidad y ámbito una vez en el límite antes del lock",()=>{
 const h=saveHarness();
 const result=h.saveExtracurricularActivity({
  sessionToken:"SESSION-1",extracurricularId:"ACT-1",nombre:"Club actualizado",categoria:"Deporte",
  cupoMaximo:5,tarifa:100,horarioJSON:"{}",encargadosJSON:"[]",supervisoresJSON:"[]"
 });
 const counts=h.getCounts();
 assert.equal(result.status,"success");
 assert.equal(counts.identityCalls,1);
 assert.equal(counts.scopeCalls,1);
 assert.equal(counts.permissionCalls,0);
 assert.equal(counts.lockAcquires,1);
 assert.equal(counts.lockReleases,1);
 assert.equal(counts.schemaReads,1);
 assert.ok(h.events.indexOf("identity")<h.events.indexOf("scope"));
  assert.ok(h.events.indexOf("scope")<h.events.indexOf("lock"));
 assert.ok(h.events.indexOf("lock")<h.events.indexOf("schema"));
 assert.ok(h.events.indexOf("schema")<h.events.indexOf("write"));
 assert.ok(h.events.indexOf("write")<h.events.indexOf("release"));
});
test("el dispatcher valida el permiso de acción antes de ejecutar saveExtracurricularActivity",()=>{
 const doPost=extract(academicSource,"doPost");
 const permissionAt=doPost.indexOf("validateRolePermission");
 const handlerAt=doPost.indexOf("saveExtracurricularActivity");
 assert.ok(permissionAt>=0&&handlerAt>permissionAt);
});
test("dos actualizaciones serializadas conservan el cupo mínimo frente a inscripciones activas",()=>{
 const h=saveHarness({activeEnrollments:3});
 const base={extracurricularId:"ACT-1",nombre:"Club",categoria:"Deporte",tarifa:100,horarioJSON:"{}",encargadosJSON:"[]",supervisoresJSON:"[]"};
 const first=h.saveExtracurricularActivity({...base,cupoMaximo:4});
 assert.equal(first.status,"success");
 assert.throws(()=>h.saveExtracurricularActivity({...base,cupoMaximo:2}),/EXTRACURRICULAR_CAPACITY_BELOW_ENROLLED/);
 const counts=h.getCounts();
 assert.equal(h.writes.length,1);
 assert.equal(counts.lockAcquires,2);
 assert.equal(counts.lockReleases,2);
 assert.equal(counts.identityCalls,2);
 assert.equal(counts.scopeCalls,2);
 assert.equal(counts.permissionCalls,0);
});
