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
const headers=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
const rubricHeaders=["ID","Titulo","Asignatura","Estado","CriteriosJSON"];
const rubricRows=[rubricHeaders,
 ["R-A","Rúbrica A","Ciencias","Activa","[]"],
 ["R-B","Rúbrica B","Ciencias","Activa","[]"],
 ["R-UNOWNED","Rúbrica sin ownership","Ciencias","Activa","[]"],
 ["R-DUP","Rúbrica ambigua","Ciencias","Activa","[]"],
 ["R-WRONG-TENANT","Rúbrica otro tenant","Ciencias","Activa","[]"],
 ["R-REVOKED","Rúbrica revocada","Ciencias","Activa","[]"]];
const ownershipRows=[headers,
 ["OWN-A","INST-1","RUBRICA_EVALUACION","R-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-B","INST-1","RUBRICA_EVALUACION","R-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
 ["OWN-D1","INST-1","RUBRICA_EVALUACION","R-DUP","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-D2","INST-1","RUBRICA_EVALUACION","R-DUP","DEP-A","ACTIVE","SYS","2026-01-02",""],
 ["OWN-X","INST-2","RUBRICA_EVALUACION","R-WRONG-TENANT","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-R","INST-1","RUBRICA_EVALUACION","R-REVOKED","DEP-A","REVOKED","SYS","2026-01-01",""]];
function run(scope,withOwnership=true,departmentId="DEP-A"){
 const ss={getSheetByName:name=>name==="RubricasEvaluacion"?sheet(rubricRows):
  name==="ResourceOwnership"&&withOwnership?sheet(ownershipRows):null};
 const context={normalizeString:value=>String(value||"").trim().toLowerCase()};
 vm.runInNewContext(extract("getRubricsUnlocked_"),context);
 return context.getRubricsUnlocked_({asignatura:"Ciencias",departmentId},{ss,scope});
}
const deptScope={authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
test("lectura departamental de rúbricas exige ownership único, activo y del mismo tenant",()=>{
 const result=run(deptScope);
 assert.deepEqual(Array.from(result.data,item=>item.rubricaId),["R-A"]);
});
test("ámbito institucional amplio conserva rúbricas de cualquier departamento del tenant y legacy sin ownership",()=>{
 const result=run({authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true},true,"");
 assert.deepEqual(Array.from(result.data,item=>item.rubricaId),["R-A","R-B","R-UNOWNED"]);
});
test("la ausencia de ResourceOwnership no expone rúbricas legacy a ámbitos departamentales",()=>{
 const result=run(deptScope,false);
 assert.deepEqual(Array.from(result.data,item=>item.rubricaId),[]);
});
