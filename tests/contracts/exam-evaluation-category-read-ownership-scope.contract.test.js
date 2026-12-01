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
const categoryHeaders=["ID","Nombre","Ambito","PorcentajePonderacion","EscalaID","Estado"];
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
const categories=[categoryHeaders,
 ["CAT-A","Categoría A","Seccion",35,"100","Activo"],
 ["CAT-B","Categoría B","Seccion",25,"100","Activo"],
 ["CAT-GLOBAL","Categoría global","Global",20,"100","Activo"],
 ["CAT-LEGACY","Categoría legacy","Grado",10,"100","Activo"],
 ["CAT-DUP","Categoría ambigua","Seccion",10,"100","Activo"],
 ["CAT-WRONG-TENANT","Categoría otro tenant","Seccion",10,"100","Activo"],
 ["CAT-REVOKED","Categoría revocada","Seccion",10,"100","Activo"]];
const ownership=[ownershipHeaders,
 ["OWN-A","INST-1","CATEGORIA_EVALUACION","CAT-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-B","INST-1","CATEGORIA_EVALUACION","CAT-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
 ["OWN-D1","INST-1","CATEGORIA_EVALUACION","CAT-DUP","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-D2","INST-1","CATEGORIA_EVALUACION","CAT-DUP","DEP-A","ACTIVE","SYS","2026-01-02",""],
 ["OWN-X","INST-2","CATEGORIA_EVALUACION","CAT-WRONG-TENANT","DEP-A","ACTIVE","SYS","2026-01-01",""],
 ["OWN-R","INST-1","CATEGORIA_EVALUACION","CAT-REVOKED","DEP-A","REVOKED","SYS","2026-01-01",""]];
function run(scope,withOwnership=true){
 const ss={getSheetByName:name=>name==="CategoriasEvaluacion"?sheet(categories):
  name==="ResourceOwnership"&&withOwnership?sheet(ownership):null};
 const context={};
 vm.runInNewContext(extract("getEvaluationCategoriesUnlocked_"),context);
 return context.getEvaluationCategoriesUnlocked_({ss,scope});
}
test("lectura departamental permite ownership propio y categoría explícitamente Global, no legado ambiguo",()=>{
 const result=run({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false});
 assert.deepEqual(Array.from(result.data,item=>item.categoriaId),["CAT-A","CAT-GLOBAL"]);
});
test("ámbito institucional amplio conserva categorías activas del tenant y legacy",()=>{
 const result=run({authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true});
 assert.deepEqual(Array.from(result.data,item=>item.categoriaId),["CAT-A","CAT-B","CAT-GLOBAL","CAT-LEGACY"]);
});
test("sin ResourceOwnership el ámbito departamental solo recibe categorías explícitamente Global",()=>{
 const result=run({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false},false);
 assert.deepEqual(Array.from(result.data,item=>item.categoriaId),["CAT-GLOBAL"]);
});
