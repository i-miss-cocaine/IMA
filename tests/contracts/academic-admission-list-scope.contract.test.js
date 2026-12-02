"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const academicSource=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
const sharedSource=fs.readFileSync(path.join(__dirname,"../../backend/shared/DepartmentCatalogContract.gs"),"utf8");
function extract(source,name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"];
const auditHeaders=["AuditEventID","CheckedAt","ActorUserID","MembershipID","RoleID","InstitutionID","RequestingDepartmentID","OwnerDepartmentID","ResourceType","ResourceID","Operation","Decision","ReasonCode","GrantID","AuthorizedBy","RequestedFieldsJSON","RequestedDocumentIDsJSON"];
const requestHeaders=["SolicitudID","FechaSolicitud","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID"];
function sheet(rows){
 const data=rows.map(row=>row.slice());
 return{
  getLastRow:()=>data.length,getLastColumn:()=>data[0]?data[0].length:0,
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  appendRow:row=>data.push(row.slice()),
  getRange:(row,col,nr,nc)=>({
   getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(data[row-1+i]||[])[col-1+j])),
   setValues:values=>{for(let i=0;i<values.length;i++){if(!data[row-1+i])data[row-1+i]=[];for(let j=0;j<values[i].length;j++)data[row-1+i][col-1+j]=values[i][j];}}
  }),
  rows:()=>data.map(row=>row.slice())
 };
}
function makeContext(options={}){
 const requests=options.requests||[
  ["ADM-A","2026-11-01","2026","7","Ana","Uno","","2015-01-01","","","ana@example.invalid","Enviada","Web","",""],
  ["ADM-B","2026-11-02","2026","8","Beto","Dos","","2014-01-01","","","beto@example.invalid","Enviada","Web","",""]
 ];
 const ownership=options.ownership||[
  ownershipHeaders,
  ["OWN-A","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE"],
  ["OWN-B","INST-1","SOLICITUD_ADMISION","ADM-B","DEP-B","ACTIVE"]
 ];
 const sheets={
  SolicitudesAdmision:sheet([requestHeaders,...requests]),
  ResourceOwnership:sheet(ownership),
  AuditoriaAccesoDepartamental:sheet(options.auditRows||[auditHeaders])
 };
 if(options.missingRequests)delete sheets.SolicitudesAdmision;
 let createSheetCalls=0;
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{createSheetCalls++;return(sheets[name]=sheet([]));}};
 let released=0,waited=0;
 const actor=options.actor||{authorized:true,userId:"STAFF-1",role:"Secretaría"};
 const scope=options.scope||{authorized:true,institutionId:"INST-1",membershipId:"MEM-1",departmentIds:["DEP-A"],activeDepartmentId:"DEP-A",institutionWide:false};
 const context={
  SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  LockService:{getScriptLock:()=>({waitLock:()=>{waited++;if(options.lockFailure)throw Error("LOCK_TIMEOUT");},releaseLock:()=>{released++;}})},
  Utilities:{getUuid:()=>"AUD-UUID"},
  validateRolePermission:()=>({authorized:true}),
  getVerifiedAcademicIdentity_:()=>actor,
  getVerifiedAcademicDepartmentScope_:()=>scope,
  getOrCreateSheet:(spreadsheet,name)=>spreadsheet.getSheetByName(name)||spreadsheet.insertSheet(name),
  normalizeString:value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().trim()
 };
 vm.runInNewContext([
  extract(sharedSource,"evaluateDepartmentReferenceAccess_"),
  extract(sharedSource,"filterDepartmentScopedRecords_"),
  extract(academicSource,"persistAcademicDepartmentScopeAudit_"),
  extract(academicSource,"assertResourceOwnershipForScope_"),
  extract(academicSource,"assertAcademicAdmissionRequestScopeAccess_"),
  extract(academicSource,"filterAcademicAdmissionRequestsByDepartment_"),
  extract(academicSource,"getAuthorizedAdmissionRequestIds_"),
  extract(academicSource,"getAdmissionRequests")
 ].join("\n"),context);
 return{context,sheets,ss,get createSheetCalls(){return createSheetCalls;},get released(){return released;},get waited(){return waited;}};
}
test("la lista de admisiones limita solicitudes al departamento y audita las referencias excluidas",()=>{
 const h=makeContext(),result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.requests,row=>row.solicitudId),["ADM-A"]);
 const audit=h.sheets.AuditoriaAccesoDepartamental.rows();
 assert.equal(audit.length,3);
 assert.deepEqual(audit.slice(1).map(row=>row[11]),["ALLOW","DENY"]);
 assert.equal(h.released,1);
});
test("la lista de admisiones excluye IDs duplicados y persiste una denegación de auditoría",()=>{
 const duplicate=["ADM-A","2026-11-03","2026","9","Otra","Persona","","2013-01-01","","","otra@example.invalid","Enviada","Web","",""];
 const h=makeContext({requests:[
  ["ADM-A","2026-11-01","2026","7","Ana","Uno","","2015-01-01","","","ana@example.invalid","Enviada","Web","",""],
  duplicate
 ]});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.requests),[]);
 assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows().length,2);
 assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows()[1][12],"ADMISSION_REQUEST_ID_AMBIGUOUS");
});
test("la lista de admisiones falla cerrada ante ownership duplicado",()=>{
 const h=makeContext({ownership:[
  ownershipHeaders,
  ["OWN-A1","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE"],
  ["OWN-A2","INST-1","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE"]
 ]});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
});
test("la lista de admisiones falla cerrada cuando el único ownership pertenece a otro tenant",()=>{
 const h=makeContext({ownership:[
  ownershipHeaders,
  ["OWN-A","INST-2","SOLICITUD_ADMISION","ADM-A","DEP-A","ACTIVE"]
 ]});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
});
test("el alcance institucional solo lista solicitudes con ownership activo del mismo tenant",()=>{
 const h=makeContext({scope:{authorized:true,institutionId:"INST-1",membershipId:"MEM-ADMIN",departmentIds:[],activeDepartmentId:"",institutionWide:true}});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.requests,row=>row.solicitudId),["ADM-A","ADM-B"]);
});
test("la consulta de admisiones no devuelve resultados si la auditoría no puede persistirse",()=>{
 const h=makeContext({auditRows:[["wrong","schema"]]});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
});
test("el modo legacy también excluye IDs ambiguos y registra la denegación",()=>{
 const duplicate=["ADM-A","2026-11-03","2026","9","Otra","Persona","","2013-01-01","","","otra@example.invalid","Enviada","Web","",""];
 const legacyScope={authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],activeDepartmentId:"DEP-A",institutionWide:false};
 const h=makeContext({scope:legacyScope,requests:[
  ["ADM-A","2026-11-01","2026","7","Ana","Uno","","2015-01-01","","","ana@example.invalid","Enviada","Web","",""],
  duplicate
 ]});
 h.context.RESOURCE_OWNERSHIP_REQUEST_CACHE_=new Map();
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.requests),[]);
 assert.equal(h.sheets.AuditoriaAccesoDepartamental.rows()[1][12],"ADMISSION_REQUEST_ID_AMBIGUOUS");
});
test("la consulta de admisiones falla cerrada si no puede adquirir el lock de auditoría",()=>{
 const h=makeContext({lockFailure:true});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
 assert.equal(h.released,0);
});

test("las lecturas de admisión no crean SolicitudesAdmision cuando la hoja falta",()=>{
 const h=makeContext({missingRequests:true});
 const result=h.context.getAdmissionRequests({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.requests),[]);
 const ids=h.context.getAuthorizedAdmissionRequestIds_(h.ss,{authorized:true},{}, "READ");
 assert.equal(ids.size,0);
 assert.equal(h.createSheetCalls,0);
 assert.equal(h.sheets.SolicitudesAdmision,undefined);
});
