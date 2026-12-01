"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/exam-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};}
const actor={authorized:true,userId:"TEACHER-1",role:"Profesor"};
const departmentScope={authorized:true,userId:"TEACHER-1",role:"Profesor",institutionId:"INST-1",
 departmentIds:["DEP-A"],institutionWide:false};
const examRow=["EX-1","Examen de ciencias","CIENCIAS","7","A","","","Activo","TEACHER-1","Primer Parcial"];
function makeContext(options={}){
 const users=[
  ["UserID","Nombre","Grado","Seccion","Email","","Rol"],
  ["STUDENT-A","Ana","7","A","ana@example.test","","Estudiante"],
  ["STUDENT-B","Bruno","7","A","bruno@example.test","","Estudiante"],
  ["STUDENT-GRADE","Carla","8","A","carla@example.test","","Estudiante"],
  ["STUDENT-DUP","Duplicado 1","7","A","dup1@example.test","","Estudiante"],
  ["STUDENT-DUP","Duplicado 2","7","A","dup2@example.test","","Estudiante"]
 ];
 const exams=[["ExamenID","Titulo","Asignatura","Grado","Seccion","","","Estado","DocenteUserID","Parcial"],examRow];
 const deliveries=[["EntregaID","ExamenID","EstudianteID","Fecha","Archivo","Calificacion","Estado","Comentario"],
  ["DEL-A","EX-1","STUDENT-A","2026-12-01T10:00:00Z","","90","Calificada","Correcto"],
  ["DEL-B","EX-1","STUDENT-B","2026-12-01T10:01:00Z","","80","Calificada","Fuera de departamento"],
  ["DEL-GRADE","EX-1","STUDENT-GRADE","2026-12-01T10:02:00Z","","70","Calificada","Grado distinto"],
  ["DEL-DUP-USER","EX-1","STUDENT-DUP","2026-12-01T10:03:00Z","","60","Calificada","Usuario ambiguo"],
  ["DEL-MISSING","EX-1","STUDENT-MISSING","2026-12-01T10:04:00Z","","50","Calificada","Sin perfil"],
  ["DEL-DUP-ID","EX-1","STUDENT-A","2026-12-01T10:05:00Z","","40","Calificada","Duplicada"],
  ["DEL-DUP-ID","EX-1","STUDENT-A","2026-12-01T10:06:00Z","","40","Calificada","Duplicada"]];
 const studentScopes={
  "STUDENT-A":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-A",departmentIds:["DEP-A"]},
  "STUDENT-B":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-B",departmentIds:["DEP-B"]},
  "STUDENT-GRADE":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-A",departmentIds:["DEP-A"]},
  "STUDENT-DUP":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-A",departmentIds:["DEP-A"]}
 };
 const ss={getSheetByName:name=>name==="Usuarios"?sheet(users):name==="Examenes"?sheet(exams):name==="EntregasExamen"?sheet(deliveries):null};
 const context={
  getSheetOrThrow:(spreadsheet,name)=>{const value=spreadsheet.getSheetByName(name);if(!value)throw Error("SHEET_NOT_FOUND");return value;},
  normalizeString:value=>String(value||"").trim().toLowerCase(),
  getExamStudentResourceScope_:(payload,spreadsheet,userId)=>studentScopes[userId]||{authorized:false},
  assertExamResourceOwnershipForScope_:()=>({authorized:true}),
  hasExamTeacherActiveOfferAssignment_:()=>true
 };
 vm.runInNewContext(extract("getExamGradebookAuthorizedStudentRoster_")+"\n"+extract("getTeacherExamActivityUnlocked_"),context);
 return {context,ss,users,deliveries};
}
test("actividad docente excluye entregas de estudiantes fuera del departamento o sin identidad/ownership único",()=>{
 const c=makeContext();
 const result=c.context.getTeacherExamActivityUnlocked_({}, {actor,ss:c.ss,scope:departmentScope});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.data,item=>item.entregaId),["DEL-A"]);
 assert.equal(result.data[0].alumnoNombre,"Ana");
});
test("ámbito institucional amplio conserva estudiantes de otros departamentos con ownership válido",()=>{
 const c=makeContext({institutionWide:true});
 const scope={...departmentScope,institutionWide:true,departmentIds:[]};
 const result=c.context.getTeacherExamActivityUnlocked_({}, {actor:{...actor,role:"Director"},ss:c.ss,scope});
 assert.deepEqual(Array.from(result.data,item=>item.entregaId),["DEL-B","DEL-A"]);
});
