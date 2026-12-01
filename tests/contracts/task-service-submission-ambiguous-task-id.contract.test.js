"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/task-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
function makeSheet(rows){
 const data=rows.map(row=>row.slice());
 return{
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  getLastRow:()=>data.length,
  appendRow:row=>data.push(row.slice()),
  deleteRow:row=>data.splice(row-1,1),
  getRange:(row,col,nr,nc)=>({setValues:values=>{for(let i=0;i<nr;i++){for(let j=0;j<nc;j++)data[row-1+i][col-1+j]=values[i][j];}}}),
  rows:()=>data.map(row=>row.slice())
 };
}
function context(taskRows,deliveryRows=[],versionAppendFails=false){
 const tasks=makeSheet([["TareaID","Tipo","Titulo","Descripcion","Parcial","Asignatura","Grado","Seccion","FechaLimite"],...taskRows]);
 const deliveries=makeSheet([["EntregaID","TareaID","UserID","Fecha","FileID","Calificacion","Estado","Observaciones","MimeType"],...deliveryRows]);
 const versions=makeSheet([["ID","EntregaID","TareaID","UserID","VersionNum","ArchivoUrl","FileID","MimeType","TextoRespuesta","EnlaceExterno","FechaEnvio","Estado","Observaciones"]]);
 if(versionAppendFails)versions.appendRow=()=>{throw Error("VERSION_APPEND_FAILED");};
 let accessCalls=0,releases=0,opens=0;
 const ss={getSheetByName:name=>({Tareas:tasks,Entregas:deliveries,EntregasVersiones:versions}[name]||null)};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  normalizeString:value=>String(value||"").toLowerCase().trim(),
  getVerifiedTaskIdentity_:()=>({authorized:true,userId:"STU-1",role:"Estudiante"}),
  getDriveStorageQuotaMetricsReport:()=>({status:"success",metrics:{porcentajeUso:0}}),
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{releases++;}})},
  SpreadsheetApp:{openById:()=>{opens++;return ss;}},
  getSheetOrThrow:(spreadsheet,name)=>{const value=spreadsheet.getSheetByName(name);if(!value)throw Error("SHEET_NOT_FOUND");return value;},
  assertTaskServiceStudentCanAccessTask:()=>{accessCalls++;return{};},
  extractTaskServiceFileId:()=>"",
  ensureTaskServiceFileMetadataSheet:()=>makeSheet([]),
  getOrCreateSheet:()=>versions,
  Utilities:{getUuid:()=>"UUID-1"},
  Logger:{log:()=>{}},
  stats:()=>({accessCalls,releases,opens}),
  deliveries,versions
 };
 vm.runInNewContext(extract("assertTaskServiceTaskAcceptsSubmission_")+"\n"+extract("submitAssignment"),ctx);
 return ctx;
}
test("submitAssignment rechaza un ID de tarea ambiguo antes de validar acceso o escribir entregas",()=>{
 const row=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10"];
 const c=context([row,row]);
 assert.throws(()=>c.submitAssignment({tareaId:"TASK-1"}),/RESOURCE_NOT_FOUND/);
 assert.deepEqual(c.stats(),{accessCalls:0,releases:1,opens:1});
 assert.equal(c.deliveries.rows().length,1);
 assert.equal(c.versions.rows().length,1);
});
test("submitAssignment conserva el acceso para un ID de tarea único",()=>{
 const row=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10"];
 const c=context([row]);
 const result=c.submitAssignment({tareaId:"TASK-1"});
 assert.equal(result.status,"success");
 assert.equal(c.stats().accessCalls,1);
 assert.equal(c.deliveries.rows().length,2);
 assert.equal(c.versions.rows().length,2);
});

function commentContext(options={}){
 let lockAcquired=false,identityCalls=0,accessCalls=0,releases=0,appends=0;
 const rows=[["ID","EntregaID","TareaID","AutorID","RolAutor","Mensaje","EsPrivado","FechaCreacion"]];
 const sheet={getLastRow:()=>rows.length,appendRow:row=>{appends++;rows.push(row.slice());},rows:()=>rows.map(row=>row.slice())};
 const identity={authorized:true,userId:"STU-1",role:"Estudiante"};
 const ctx={
  getVerifiedTaskIdentity_:()=>{identityCalls++;return identity;},
  LockService:{getScriptLock:()=>({tryLock:()=>{lockAcquired=true;return true;},releaseLock:()=>{releases++;}})},
  getTaskServiceSubmissionAccess_:(payload,operation,verified)=>{accessCalls++;assert.equal(lockAcquired,true);assert.equal(verified,identity);if(options.denyAfterLock)throw Error("RESOURCE_NOT_FOUND");return{ss:{},identity,isStaff:false,taskId:"TASK-1",delivery:["DEL-1"]};},
  getOrCreateSheet:()=>sheet,
  Utilities:{getUuid:()=>"COMMENT-1"},
  sheet,stats:()=>({identityCalls,accessCalls,releases,appends})
 };
 vm.runInNewContext(extract("addSubmissionComment"),ctx);
 return ctx;
}
test("addSubmissionComment resuelve ownership después de adquirir el lock y no escribe si la entrega dejó de ser accesible",()=>{
 const c=commentContext({denyAfterLock:true});
 assert.throws(()=>c.addSubmissionComment({mensaje:"Comentario"}),/RESOURCE_NOT_FOUND/);
 assert.deepEqual(c.stats(),{identityCalls:1,accessCalls:1,releases:1,appends:0});
 assert.equal(c.sheet.rows().length,1);
});
test("addSubmissionComment reutiliza identidad firmada y agrega el comentario dentro del lock",()=>{
 const c=commentContext();
 const result=c.addSubmissionComment({mensaje:"Comentario"});
 assert.equal(result.status,"success");
 assert.deepEqual(c.stats(),{identityCalls:1,accessCalls:1,releases:1,appends:1});
 assert.equal(c.sheet.rows()[1][3],"STU-1");
 assert.equal(c.sheet.rows()[1][4],"Estudiante");
});

test("submitAssignment rechaza entregas existentes duplicadas sin modificar ninguna fila",()=>{
 const task=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10"];
 const first=["DEL-1","TASK-1","STU-1","","","", "Pendiente de revisión","",""];
 const second=["DEL-2","TASK-1","STU-1","","","", "Pendiente de revisión","",""];
 const c=context([task],[first,second]);
 assert.throws(()=>c.submitAssignment({tareaId:"TASK-1"}),/RESOURCE_NOT_FOUND/);
 assert.deepEqual(c.stats(),{accessCalls:1,releases:1,opens:1});
 assert.equal(c.deliveries.rows().length,3);
 assert.equal(c.deliveries.rows()[1][0],"DEL-1");
 assert.equal(c.deliveries.rows()[2][0],"DEL-2");
 assert.equal(c.versions.rows().length,1);
});

test("submitAssignment revierte la nueva entrega si falla el registro de su versión",()=>{
 const task=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10"];
 const c=context([task],[],true);
 assert.throws(()=>c.submitAssignment({tareaId:"TASK-1"}),/VERSION_APPEND_FAILED/);
 assert.equal(c.deliveries.rows().length,1);
 assert.equal(c.versions.rows().length,1);
 assert.equal(c.stats().releases,1);
});
test("submitAssignment restaura la entrega anterior si falla el registro de una nueva versión",()=>{
 const task=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10"];
 const old=["DEL-1","TASK-1","STU-1","2026-11-30","","","borrador","nota anterior",""];
 const c=context([task],[old],true);
 assert.throws(()=>c.submitAssignment({tareaId:"TASK-1",observaciones:"nota nueva"}),/VERSION_APPEND_FAILED/);
 assert.deepEqual(c.deliveries.rows()[1],old);
 assert.equal(c.versions.rows().length,1);
 assert.equal(c.stats().releases,1);
});

test("submitAssignment rechaza una tarea Inactiva sin tocar entregas ni versiones",()=>{
 const row=["TASK-1","Tarea","Trabajo","Descripción","I","Matemáticas","7","A","2026-12-10","","","Inactiva"];
 const c=context([row]);
 assert.throws(()=>c.submitAssignment({tareaId:"TASK-1"}),/RESOURCE_NOT_FOUND/);
 assert.equal(c.stats().accessCalls,0);
 assert.equal(c.deliveries.rows().length,1);
 assert.equal(c.versions.rows().length,1);
 assert.equal(c.stats().releases,1);
});
