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
const headers=["ID","CompetenciaID","IndicadorID","UserID","AsignaturaID","PeriodoID","NivelDesempeno","Observaciones","RubricaID","FechaRegistro","AnoID","Grado","Seccion","InstitutionID","DepartmentID","CatalogItemID","ContextKey"];
const rows=[headers,
 ["EVAL-A","COMP-1","IND-1","STUDENT-1","SCI","P1","Alto","","R-1","2026-12-01","2026","7","A","INST-1","DEP-A","CAT-1","KEY"],
 ["EVAL-B","COMP-2","IND-2","STUDENT-1","SCI","P1","Medio","","R-2","2026-12-01","2026","7","A","INST-1","DEP-B","CAT-2","KEY"],
 ["EVAL-OTHER","COMP-3","IND-3","STUDENT-2","SCI","P1","Bajo","","R-3","2026-12-01","2026","7","A","INST-1","DEP-A","CAT-3","KEY"]];
function run(actor,scope,payload){
 const ss={getSheetByName:name=>name==="EvaluacionesCompetencias"?sheet(rows):null};
 const context={
  COMPETENCY_EVALUATION_HEADERS_:headers,
  competencyEvaluationContextKey_:()=> "KEY",
  normalizeString:value=>String(value||"").trim().toLowerCase(),
  getExamStudentProfile_:()=>({userId:"STUDENT-1",role:"Estudiante",grado:"7",seccion:"A"})
 };
 vm.runInNewContext(extract("getCompetencyEvaluationsUnlocked_"),context);
 return context.getCompetencyEvaluationsUnlocked_(payload,{actor,scope,ss});
}
const student={authorized:true,userId:"STUDENT-1",role:"Estudiante"};
const studentScope={authorized:true,userId:"STUDENT-1",role:"Estudiante",institutionId:"INST-1",
 departmentIds:["DEP-A"],activeDepartmentId:"DEP-A",institutionWide:false};
test("estudiante solo consulta sus evaluaciones de competencias del departamento de su expediente",()=>{
 const result=run(student,studentScope,{});
 assert.deepEqual(Array.from(result.data,item=>item.evaluacionCompetenciaId),["EVAL-A"]);
});
test("el estudiante no puede cambiar el departamento consultado mediante payload",()=>{
 const result=run(student,studentScope,{departmentId:"DEP-B"});
 assert.deepEqual(Array.from(result.data,item=>item.evaluacionCompetenciaId),[]);
});
test("ámbito institucional amplio conserva la consulta transversal autorizada del estudiante",()=>{
 const actor={authorized:true,userId:"DIRECTOR-1",role:"Director"};
 const scope={authorized:true,userId:"DIRECTOR-1",role:"Director",institutionId:"INST-1",departmentIds:[],institutionWide:true};
 const result=run(actor,scope,{userId:"STUDENT-1"});
 assert.deepEqual(Array.from(result.data,item=>item.evaluacionCompetenciaId),["EVAL-A","EVAL-B"]);
});
