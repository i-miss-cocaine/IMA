"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};}
const dept={authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
const globalScope={authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true};
const actor={authorized:true,userId:"DIR-1",role:"Director"};
function context(options={}){
 const state={reads:[],driveCalls:[],notifications:[]};
 const sheets=options.sheets||{};
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;}};
 return {SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicIdentity_:()=>options.actor||actor,
  getVerifiedAcademicDepartmentScope_:()=>options.scope||dept,
  assertResourceOwnershipForScope_:(spreadsheet,scope,type,id)=>({authorized:(options.ownedIds||["EXP-A"]).includes(id),departmentId:id==="EXP-B"?"DEP-B":"DEP-A"}),
  getStudentIdentityForPerson_:(spreadsheet,personId)=>({userId:"STU-"+personId,role:"Estudiante"}),
  extractDriveFileId:url=>String(url||"").split("id=")[1]||"",
  DriveApp:{getFileById:id=>{state.driveCalls.push(id);return{isTrashed:()=>false};}},
  sendMultiChannelNotification:payload=>{state.notifications.push(payload);return options.notificationResult||{status:"success"};},
  logStructuredEvent:()=>{},state};
}
test("auditInstitutionalIdentifierCollisions rechaza alcance departamental antes de leer tablas globales",()=>{
 const c=context({scope:dept,sheets:{CatalogoAsignaturas:sheet([["ID"],["X"],["X"]])}});
 vm.runInNewContext(extract("auditInstitutionalIdentifierCollisions"),c);
 const r=c.auditInstitutionalIdentifierCollisions({});
 assert.equal(r.status,"error");assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");assert.equal(c.state.reads.length,0);
});
test("auditInstitutionalIdentifierCollisions permite auditoría solo con ámbito institucional",()=>{
 const c=context({scope:globalScope,sheets:{CatalogoAsignaturas:sheet([["ID"],["X"],["X"]])}});
 vm.runInNewContext(extract("auditInstitutionalIdentifierCollisions"),c);
 const r=c.auditInstitutionalIdentifierCollisions({});
 assert.equal(r.status,"success");assert.equal(r.reporte.colisionesDetectadas,1);
});
test("reconcileDocumentStorageIntegrity consulta Drive solo para expedientes propiedad del departamento",()=>{
 const c=context({scope:dept,ownedIds:["EXP-A"],sheets:{
  ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID"],["EXP-A","P-A"],["EXP-B","P-B"]]),
  DocumentosEstudiante:sheet([
   ["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileId","DriveUrl","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones","VersionDocumento","SHA256","HashSHA256","ImportBatchID","DocumentoReferenciaID"],
   ["DOC-A","EXP-A","","PDF","a.pdf","FILE-A","https://drive.invalid?id=FILE-A","","","","","","","1.0","a".repeat(64),"a".repeat(64),"",""],
   ["DOC-B","EXP-B","","PDF","b.pdf","FILE-B","https://drive.invalid?id=FILE-B","","","","","","","1.0","b".repeat(64),"b".repeat(64),"",""]
  ])
 }});
 c.verifyDocumentIntegritySha256=(fileId,hash)=>{c.state.driveCalls.push(fileId);return{status:"success",verified:true,hashSHA256:hash};};
 vm.runInNewContext(extract("reconcileDocumentStorageIntegrity"),c);
 const r=c.reconcileDocumentStorageIntegrity({});
 assert.equal(r.status,"success");assert.equal(r.totalDocumentRecords,1);assert.equal(r.validDocumentFiles,1);
 assert.deepEqual(c.state.driveCalls,["FILE-A"]);assert.equal(JSON.stringify(r).includes("FILE-A"),false);
});
test("reconcileDocumentStorageIntegrity no accede a Drive cuando falla la identidad",()=>{
 const c=context({actor:{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"},sheets:{DocumentosEstudiante:sheet([["ID"]])}});
 vm.runInNewContext(extract("reconcileDocumentStorageIntegrity"),c);
 const r=c.reconcileDocumentStorageIntegrity({});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(c.state.driveCalls.length,0);
});
test("checkAndNotifyExpiringStudentDocuments resuelve el userId real y filtra documentos ajenos",()=>{
 const soon=new Date(Date.now()+5*24*60*60*1000).toISOString();
 const c=context({scope:dept,ownedIds:["EXP-A"],sheets:{
  ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID"],["EXP-A","P-A"],["EXP-B","P-B"]]),
  DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","X","Tipo","Nombre","X","X","X","Vence","Estado"],["DOC-A","EXP-A","","Partida","partida.pdf","","","",soon,"Pendiente"],["DOC-B","EXP-B","","Partida","otro.pdf","","","",soon,"Pendiente"]])
 }});
 vm.runInNewContext(extract("checkAndNotifyExpiringStudentDocuments"),c);
 const r=c.checkAndNotifyExpiringStudentDocuments({});
 assert.equal(r.status,"success");assert.equal(r.notifiedCount,1);assert.equal(c.state.notifications.length,1);
 assert.equal(c.state.notifications[0].userId,"STU-P-A");assert.notEqual(c.state.notifications[0].userId,"EXP-A");assert.equal(c.state.notifications[0].authRole,"Director");
});
test("checkAndNotifyExpiringStudentDocuments no cuenta una notificación rechazada como enviada",()=>{
 const soon=new Date(Date.now()+5*24*60*60*1000).toISOString();
 const c=context({scope:dept,ownedIds:["EXP-A"],notificationResult:{status:"error"},sheets:{
  ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID"],["EXP-A","P-A"]]),
  DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","X","Tipo","Nombre","X","X","X","Vence","Estado"],["DOC-A","EXP-A","","Partida","partida.pdf","","","",soon,"Pendiente"]])
 }});
 vm.runInNewContext(extract("checkAndNotifyExpiringStudentDocuments"),c);
 const r=c.checkAndNotifyExpiringStudentDocuments({});
 assert.equal(r.status,"success");assert.equal(r.notifiedCount,0);assert.equal(r.alerts[0].notificationStatus,"error");
});
