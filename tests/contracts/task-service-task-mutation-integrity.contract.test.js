"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/task-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
 getRange:(row,col)=>({setValue:value=>{data[row-1][col-1]=value;}}),
 appendRow:row=>data.push(row.slice()),deleteRow:row=>data.splice(row-1,1),rows:()=>data.map(row=>row.slice())
};}
function deleteContext(options={}){
 let locked=false,releases=0,opens=0,revokes=0,accesses=0;
 const tasks=sheet([["TareaID","Tipo","Titulo","Descripcion","Parcial","Asignatura","Grado","Seccion","FechaLimite","Original","Owner","Estado"],["TASK-1","Tarea","Trabajo","","I","Matemáticas","7","A","","","TEACHER-1","Activa"]]);
 const deliveries=sheet([["EntregaID","TareaID","UserID","Fecha","FileID","Calificacion","Estado"]]);
 const ctx={
  SPREADSHEET_ID:"SS-1",
  LockService:{getScriptLock:()=>({tryLock:()=>{if(options.locked===false)return false;locked=true;return true;},releaseLock:()=>{releases++;}})},
  SpreadsheetApp:{openById:()=>{assert.equal(locked,true,"La lectura debe ocurrir bajo lock");opens++;return{getSheetByName:name=>name==="Tareas"?tasks:name==="Entregas"?deliveries:null};}},
  getSheetOrThrow:(ss,name)=>{const value=ss.getSheetByName(name);if(!value)throw Error("SHEET_NOT_FOUND");return value;},
  assertTaskServiceTeacherCanManageTask:()=>{accesses++;return true;},
  deactivateTaskServiceResourceOwnership_:()=>{revokes++;return{authorized:true};},
  getStats:()=>({locked,releases,opens,revokes,accesses}),tasks,deliveries
 };
 vm.runInNewContext(extract("deleteTask"),ctx);return ctx;
}
test("deleteTask adquiere el mismo lock antes de comprobar entregas y conserva tarea con entregas",()=>{
 const c=deleteContext();
 c.deliveries.appendRow(["DEL-1","TASK-1","STU-1","","","","Pendiente"]);
 const result=c.deleteTask({tareaId:"TASK-1"});
 assert.equal(result.status,"success");
 assert.equal(c.tasks.rows()[1][11],"Inactiva");
 assert.equal(c.tasks.rows().length,2);
 assert.deepEqual(c.getStats(),{locked:true,releases:1,opens:1,revokes:0,accesses:1});
});
test("deleteTask no abre ni modifica datos si no adquiere el lock",()=>{
 const c=deleteContext({locked:false});
 assert.throws(()=>c.deleteTask({tareaId:"TASK-1"}),/TASK_DELETE_LOCK_TIMEOUT/);
 assert.deepEqual(c.getStats(),{locked:false,releases:0,opens:0,revokes:0,accesses:0});
 assert.equal(c.tasks.rows()[1][11],"Activa");
});
test("deleteTask revoca ownership antes de eliminar una tarea sin entregas",()=>{
 const c=deleteContext();
 const result=c.deleteTask({tareaId:"TASK-1"});
 assert.equal(result.status,"success");
 assert.equal(c.tasks.rows().length,1);
 assert.deepEqual(c.getStats(),{locked:true,releases:1,opens:1,revokes:1,accesses:1});
});
test("uploadFile rechaza ID de tarea ambiguo antes de validar ownership o crear archivos",()=>{
 let ownershipChecks=0,driveCalls=0;
 const tasks=sheet([["TareaID"],["TASK-1"],["TASK-1"]]);
 const ctx={
  SPREADSHEET_ID:"SS-1",getVerifiedTaskIdentity_:()=>({authorized:true,userId:"STU-1",role:"Estudiante"}),
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>tasks})},
  getSheetOrThrow:(ss,name)=>tasks,
  assertTaskServiceStudentCanAccessTask:()=>{ownershipChecks++;return{};},
  DriveApp:{getFolderById:()=>{driveCalls++;throw Error("No debe crear archivos");}},
  getStats:()=>({ownershipChecks,driveCalls})
 };
 vm.runInNewContext(extract("uploadFile"),ctx);
 assert.throws(()=>ctx.uploadFile({tareaId:"TASK-1",fileData:"QQ==",fileName:"tarea.txt"}),/RESOURCE_NOT_FOUND/);
 assert.deepEqual(ctx.getStats(),{ownershipChecks:0,driveCalls:0});
});

function taskListingContext(taskRows){
 const tasks=sheet([["TareaID","Tipo","Titulo","Descripcion","Parcial","Asignatura","Grado","Seccion","FechaLimite","Original","Owner","Estado"],...taskRows]);
 const deliveries=sheet([["EntregaID","TareaID","UserID","Fecha","FileID","Calificacion","Estado"]]);
 const ctx={
  SPREADSHEET_ID:"SS-1",getVerifiedTaskIdentity_:()=>({authorized:true,userId:"STU-1",role:"Estudiante"}),
  getTaskServiceUserProfile:()=>({grado:"7",seccion:"A",nombre:"Alumno"}),
  getTaskServiceStudentDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}),
  assertTaskServiceResourceOwnership_:()=>({authorized:true}),
  normalizeString:value=>String(value||"").toLowerCase().trim(),
  isInTeacherList:(section,list)=>String(list||"").split(",").map(x=>x.trim()).includes(section),
  isTaskServiceAdministrativeRole:()=>false,
  SpreadsheetApp:{openById:()=>({getSheetByName:name=>name==="Tareas"?tasks:name==="Entregas"?deliveries:null})},
  getSheetOrThrow:(ss,name)=>{const value=ss.getSheetByName(name);if(!value)throw Error("SHEET_NOT_FOUND");return value;},
  tasks,deliveries
 };
 vm.runInNewContext(extract("getStudentTasks"),ctx);return ctx;
}
test("getStudentTasks conserva tareas inactivas para consultar su historial",()=>{
 const active=["ACTIVE-1","Tarea","Activa","","I","Matemáticas","7","A","","","TEACHER-1","Activa"];
 const inactive=["INACTIVE-1","Tarea","Inactiva","","I","Matemáticas","7","A","","","TEACHER-1","Inactiva"];
 const c=taskListingContext([active,inactive]);
 const result=c.getStudentTasks({});
 assert.equal(result.status,"success");
 assert.deepEqual(result.data.map(row=>row.tareaId),["INACTIVE-1","ACTIVE-1"]);
});
test("el estudiante conserva acceso de lectura a la entrega histórica de una tarea Inactiva",()=>{
 const actor={authorized:true,userId:"STU-1",role:"Estudiante"};
 const ctx={
  getVerifiedTaskIdentity_:()=>actor,
  normalizeString:value=>String(value||"").toLowerCase().trim(),
  getTaskServiceUserProfile:()=>({grado:"7",seccion:"A"}),
  isInTeacherList:()=>true,
  getTaskServiceStudentDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"]}),
  assertTaskServiceResourceOwnership_:()=>({authorized:true})
 };
 vm.runInNewContext(extract("assertTaskServiceStudentCanAccessTask"),ctx);
 const task=["INACTIVE-1","Tarea","Inactiva","","I","Matemáticas","7","A","","","TEACHER-1","Inactiva"];
 assert.equal(ctx.assertTaskServiceStudentCanAccessTask({}, "STU-1", task, {}, actor).grado,"7");
});
test("initiateResumableUploadUnlocked_ rechaza IDs de tarea duplicados antes de crear sesión",()=>{
 let accessCalls=0,sessionSheetCalls=0;
 const tasks=sheet([["TareaID"],["TASK-1"],["TASK-1"]]);
 const ctx={
  SPREADSHEET_ID:"SS-1",DRIVE_FOLDER_ID:"FOLDER-1",
  getVerifiedTaskIdentity_:()=>({authorized:true,userId:"STU-1",role:"Estudiante"}),
  SpreadsheetApp:{openById:()=>({getSheetByName:()=>tasks})},
  getSheetOrThrow:()=>tasks,
  assertTaskServiceStudentCanAccessTask:()=>{accessCalls++;return{};},
  getOrCreateSheet:()=>{sessionSheetCalls++;throw Error("No debe crear sesión");},
  getStats:()=>({accessCalls,sessionSheetCalls})
 };
 vm.runInNewContext(extract("initiateResumableUploadUnlocked_"),ctx);
 assert.throws(()=>ctx.initiateResumableUploadUnlocked_({tareaId:"TASK-1",fileName:"tarea.txt",fileSize:10,totalChunks:1}),/RESOURCE_NOT_FOUND/);
 assert.deepEqual(ctx.getStats(),{accessCalls:0,sessionSheetCalls:0});
});

test("las tareas Inactiva no aceptan nuevas entregas aunque su historial siga visible",()=>{
 const task=["TASK-1","Tarea","Inactiva","","I","Matemáticas","7","A","","","TEACHER-1","Inactiva"];
 const ctx={normalizeString:value=>String(value||"").toLowerCase().trim()};
 vm.runInNewContext(extract("assertTaskServiceTaskAcceptsSubmission_"),ctx);
 assert.throws(()=>ctx.assertTaskServiceTaskAcceptsSubmission_(task),/RESOURCE_NOT_FOUND/);
 assert.equal(ctx.assertTaskServiceTaskAcceptsSubmission_(Object.assign([],task,{11:"Activa"})),true);
});
