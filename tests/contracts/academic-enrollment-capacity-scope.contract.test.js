"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows,state){return{getDataRange:()=>{if(state)state.reads++;return{getValues:()=>rows.map(r=>r.slice())};}};}
const offerA={ofertaId:"OFF-A",departmentId:"DEP-A",anoId:"2026",grado:"1er Grado",seccion:"A",capacidadMax:3,estado:"Activa"};
function context(options={}){
 const state={openCalls:0,reads:0,lockCalls:0,releases:0};
 const exp=sheet([["ExpedienteID","PersonaID"],["EXP-A","P-A"],["EXP-B","P-B"]],state);
 const mat=sheet([["MatriculaID","Fecha","UserID","","Grado","Seccion","AnoLectivo","","Estado"],
  ["MAT-A",new Date(),"USER-A","","1er Grado","A","2026","","Activa"],
  ["MAT-B",new Date(),"USER-B","","1er Grado","A","2026","","Activa"]],state);
 const sol=sheet([["SolicitudID","","AnoLectivo","Grado","","","","","","","","","Estado"],
  ["REQ-A","","2026","1er Grado","","","","","","","","","Admitida"],
  ["REQ-B","","2026","1er Grado","","","","","","","","","Admitida"]],state);
 const ss={getSheetByName:n=>({ExpedientesEstudiantes:exp,Matriculas:mat,SolicitudesAdmision:sol}[n]||null)};
 const actor={authorized:true,userId:"DIR-1",role:"Director"};
 const scope=options.scope||{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
 return{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>{state.openCalls++;return ss;}},
  getVerifiedAcademicIdentity_:()=>options.actor||actor,
  getVerifiedAcademicDepartmentScope_:()=>scope,
  getAcademicOfferDepartmentIndex_:()=>({authorized:true,offers:options.offers||[offerA]}),
  getStudentPersonIdForUser_:(spreadsheet,userId)=>({ "USER-A":"P-A","USER-B":"P-B" }[userId]||""),
  assertResourceOwnershipForScope_:(spreadsheet,sc,type,id)=>id==="EXP-A"?{authorized:true,departmentId:"DEP-A"}:{authorized:false,code:"RESOURCE_SCOPE_DENIED"},
  assertAcademicAdmissionRequestScopeAccess_:(spreadsheet,sc,id)=>id==="REQ-A"?{authorized:true,departmentId:"DEP-A"}:{authorized:false,code:"RESOURCE_SCOPE_DENIED"},
  academicDepartmentScopeAllows_:(sc,dept)=>sc.institutionWide===true||(sc.departmentIds||[]).map(x=>String(x).toUpperCase()).includes(String(dept).toUpperCase()),
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.locked!==false;},releaseLock:()=>{state.releases++;}})},
  state,ss,mat,sol,exp};
}
test("checkEnrollmentCapacity cuenta solo matrículas y reservas del departamento autorizado",()=>{
 const c=context();vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado",seccion:"A"});
 assert.equal(r.status,"success");assert.equal(r.departmentId,"DEP-A");assert.equal(r.totalMatriculados,1);assert.equal(r.cuposReservados,1);
 assert.equal(r.totalOcupados,2);assert.equal(r.cuposLibres,1);assert.equal(r.hayCupo,true);
});
test("checkEnrollmentCapacity excluye la solicitud que está convirtiéndose",()=>{
 const c=context();vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado",seccion:"A",excludeSolicitudId:"REQ-A"});
 assert.equal(r.status,"success");assert.equal(r.cuposReservados,0);assert.equal(r.totalOcupados,1);
});
test("checkEnrollmentCapacity rechaza un departamento fuera del ámbito antes de leer matrículas",()=>{
 const c=context();vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado",seccion:"A",departmentId:"DEP-B"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_NOT_FOUND");assert.equal(c.state.reads,0);
});
test("checkEnrollmentCapacity requiere selección cuando el ámbito institucional contiene varios departamentos",()=>{
 const c=context({scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true},
  offers:[offerA,Object.assign({},offerA,{ofertaId:"OFF-B",departmentId:"DEP-B"})]});
 vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado",seccion:"A"});
 assert.equal(r.status,"error");assert.equal(r.code,"CAPACITY_DEPARTMENT_REQUIRED");
});
test("checkEnrollmentCapacity no inventa capacidad si hay matrículas sin ownership resoluble",()=>{
 const c=context();c.mat=sheet([["MatriculaID","Fecha","UserID","","Grado","Seccion","AnoLectivo","","Estado"],
  ["MAT-X",new Date(),"UNKNOWN","","1er Grado","A","2026","","Activa"]],c.state);
 c.ss.getSheetByName=n=>({ExpedientesEstudiantes:c.exp,Matriculas:c.mat,SolicitudesAdmision:c.sol}[n]||null);
 vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado",seccion:"A"});
 assert.equal(r.status,"error");assert.equal(r.code,"CAPACITY_OWNERSHIP_UNRESOLVED");
});
test("checkEnrollmentCapacity no accede a datos si no hay identidad verificada",()=>{
 const c=context({actor:{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}});vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado"});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(c.state.openCalls,0);
});
test("checkEnrollmentCapacity detiene la lectura si no obtiene el lock requerido",()=>{
 const c=context({locked:false});vm.runInNewContext(extract("checkEnrollmentCapacity"),c);
 const r=c.checkEnrollmentCapacity({anolectivo:"2026",grado:"1er Grado"});
 assert.equal(r.status,"error");assert.equal(r.code,"CAPACITY_LOCK_BUSY");assert.equal(c.state.lockCalls,1);assert.equal(c.state.reads,0);
});
