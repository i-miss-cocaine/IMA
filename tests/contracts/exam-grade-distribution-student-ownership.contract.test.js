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
const teacher={authorized:true,userId:"TEACHER-1",role:"Profesor"};
const teacherScope={authorized:true,userId:"TEACHER-1",role:"Profesor",institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
function run(institutionWide){
 const users=[["UserID","Nombre","Grado","Seccion","Email","","Rol"],
  ["STUDENT-A","Ana","7","A","ana@example.test","","Estudiante"],
  ["STUDENT-B","Bruno","7","A","bruno@example.test","","Estudiante"]];
 const exam=["EX-1","Examen de ciencias","CIENCIAS","7","A","","","Activo","TEACHER-1","Primer Parcial"];
 const exams=[["ExamenID","Titulo","Asignatura","Grado","Seccion","","","Estado","DocenteUserID","Parcial"],exam];
 const deliveries=[["EntregaID","ExamenID","EstudianteID","Fecha","RespuestasJSON","Calificacion","Estado","Comentario"],
  ["DEL-A","EX-1","STUDENT-A","2026-12-01T10:00:00Z",JSON.stringify([{preguntaId:"Q-1",respuestaEstudiante:"correct"}]),"90","Calificada",""],
  ["DEL-B","EX-1","STUDENT-B","2026-12-01T10:01:00Z",JSON.stringify([{preguntaId:"Q-1",respuestaEstudiante:"wrong"}]),"10","Calificada",""]];
 const questions=[["PreguntaID","ExamenID","Tipo","Texto","OpcionesJSON","RespuestaCorrecta","Puntos","Area","Dificultad","BancoID","Etiquetas","Objetivos","Criterios","Version","Asignatura","Grado","Tema"],
  ["Q-1","EX-1","opcion_multiple","¿Cuál es la respuesta?","{}","correct",1,"Ciencias","Baja","","","","",1,"Ciencias","7","Materia"]];
 const studentScopes={
  "STUDENT-A":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-A",departmentIds:["DEP-A"]},
  "STUDENT-B":{authorized:true,institutionId:"INST-1",activeDepartmentId:"DEP-B",departmentIds:["DEP-B"]}
 };
 const scope=institutionWide?{authorized:true,userId:"DIRECTOR-1",role:"Director",institutionId:"INST-1",departmentIds:[],institutionWide:true}:teacherScope;
 const actor=institutionWide?{authorized:true,userId:"DIRECTOR-1",role:"Director"}:teacher;
 const ss={getSheetByName:name=>name==="Usuarios"?sheet(users):name==="Examenes"?sheet(exams):name==="EntregasExamen"?sheet(deliveries):name==="PreguntasExamen"?sheet(questions):null};
 const context={
  getSheetOrThrow:(spreadsheet,name)=>{const value=spreadsheet.getSheetByName(name);if(!value)throw Error("SHEET_NOT_FOUND");return value;},
  normalizeString:value=>String(value||"").trim().toLowerCase(),
  getExamStudentResourceScope_:(payload,spreadsheet,userId)=>studentScopes[userId]||{authorized:false},
  assertExamResourceOwnershipForScope_:()=>({authorized:true}),
  hasExamTeacherActiveOfferAssignment_:()=>true,
  scoreExamQuestionAnswer_:(question,answer)=>({requiresManualReview:false,awardedPoints:answer==="correct"?1:0,maxPoints:1})
 };
 vm.runInNewContext(extract("getExamGradebookAuthorizedStudentRoster_")+"\n"+
  extract("calculateExamPsychometricAnalytics_")+"\n"+
  extract("getExamGradeDistributionAnalyticsUnlocked_"),context);
 return context.getExamGradeDistributionAnalyticsUnlocked_({examenId:"EX-1"},{actor,ss,scope});
}
test("analítica y psicometría excluyen calificaciones de estudiantes fuera del departamento",()=>{
 const result=run(false);
 assert.equal(result.status,"success");
 assert.equal(result.data.totalEvaluados,1);
 assert.equal(result.data.promedio,90);
 assert.equal(result.data.analisisPsicometrico.totalEntregasAnalizadas,1);
 assert.equal(result.data.analisisPsicometrico.porPregunta[0].intentos,1);
});
test("ámbito institucional amplio incluye estudiantes de otros departamentos con ownership válido",()=>{
 const result=run(true);
 assert.equal(result.data.totalEvaluados,2);
 assert.equal(result.data.promedio,50);
 assert.equal(result.data.analisisPsicometrico.totalEntregasAnalizadas,2);
});
