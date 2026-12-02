"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};}
function context(options={}){
 const exp=sheet([["ExpedienteID","PersonaID"],["EXP-A","P-A"],["EXP-B","P-B"]]);
 const hist=sheet([["UserID","Fecha","Parcial","Grado","Seccion","Asignatura","Unidad"],
  ["USER-A","2026-01-01","P1","1er Grado","A","Matemáticas","U1"],
  ["USER-B","2026-01-01","P1","1er Grado","A","Ciencias","U1"]]);
 const ss={getSheetByName:n=>({ExpedientesEstudiantes:exp,HistorialAcademico:hist}[n]||null)};
 const actor=options.actor||{authorized:true,userId:"USER-A",role:"Estudiante"};
 return{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicIdentity_:()=>actor,
  getStudentPersonIdForUser_:(spreadsheet,userId)=>({"USER-A":"P-A","USER-B":"P-B"}[userId]||""),
  getStudentIdentityForPerson_:(spreadsheet,personId)=>({userId:personId==="P-A"?"USER-A":"USER-B",role:"Estudiante"}),
  assertStudentExpedienteScopeAccess_:(request,spreadsheet,sheet,row)=>options.access||{authorized:true,accessType:"SELF",departmentId:"DEP-A"},
  normalizeString:v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),
  ss,exp,hist};
}
test("getAcademicHistory ignora un estudiante suplantado y devuelve solo el historial propio",()=>{
 const c=context();vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({estudianteId:"USER-B",grado:"1er Grado",seccion:"A"});
 assert.equal(r.status,"success");assert.equal(r.data.length,1);assert.deepEqual(Array.from(r.data[0].asignaturas),["Matemáticas"]);
});
test("getAcademicHistory exige destino explícito para personal que consulta otro expediente",()=>{
 const c=context({actor:{authorized:true,userId:"DIR-1",role:"Director"}});vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({grado:"1er Grado"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_TARGET_REQUIRED");
});
test("getAcademicHistory bloquea al personal sin ownership del expediente objetivo",()=>{
 const c=context({actor:{authorized:true,userId:"DIR-1",role:"Director"},access:{authorized:false,code:"RESOURCE_SCOPE_DENIED"}});vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({estudianteId:"USER-B",grado:"1er Grado"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SCOPE_DENIED");
});
test("getAcademicHistory permite a personal autorizado consultar solo el estudiante seleccionado",()=>{
 const c=context({actor:{authorized:true,userId:"DIR-1",role:"Director"}});vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({estudianteId:"USER-B",grado:"1er Grado",seccion:"A"});
 assert.equal(r.status,"success");assert.equal(r.data.length,1);assert.deepEqual(Array.from(r.data[0].asignaturas),["Ciencias"]);
});
test("getAcademicHistory permite selector por expediente y valida identidad",()=>{
 const c=context({actor:{authorized:true,userId:"DIR-1",role:"Director"}});vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({expedienteId:"EXP-B",estudianteId:"USER-A"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SELECTOR_CONFLICT");
});
test("getAcademicHistory rechaza identidad no verificada",()=>{
 const c=context({actor:{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}});vm.runInNewContext(extract("getAcademicHistory"),c);
 const r=c.getAcademicHistory({});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");
});
