"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};}
const offers={authorized:true,byId:{"OFF-A":{ofertaId:"OFF-A",departmentId:"DEP-A"},"OFF-B":{ofertaId:"OFF-B",departmentId:"DEP-B"}},offers:[]};
function context(options={}){
 const actor=options.actor||{authorized:true,userId:"TEACHER-A",role:"Profesor"};
 const assignments=sheet([["AsignacionID","OfertaID","DocenteUserID","Rol","Inicio","Fin","Estado","AutorizadoPor"],
  ["AS-A","OFF-A","TEACHER-A","Titular","","","Activo","DIR"],
  ["AS-B","OFF-B","TEACHER-B","Titular","","","Activo","DIR"]]);
 const scope=options.scope||{authorized:true,institutionId:"INST",departmentIds:["DEP-A"],institutionWide:false};
 return{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({getSheetByName:()=>assignments})},
  getVerifiedAcademicIdentity_:()=>actor,getVerifiedAcademicDepartmentScope_:()=>scope,
  getAcademicOfferDepartmentIndex_:()=>offers,
  academicDepartmentScopeAllows_:(sc,dept)=>sc.institutionWide===true||(sc.departmentIds||[]).includes(dept),
  state:{},assignments};
}
test("getTeacherAssignments fuerza al profesor a consultar solo sus asignaciones",()=>{
 const c=context();vm.runInNewContext(extract("getTeacherAssignments"),c);
 const r=c.getTeacherAssignments({});
 assert.equal(r.status,"success");assert.equal(r.data.length,1);assert.equal(r.data[0].docenteUserId,"TEACHER-A");assert.equal(r.data[0].departmentId,"DEP-A");
});
test("getTeacherAssignments bloquea suplantación de otro docente",()=>{
 const c=context();vm.runInNewContext(extract("getTeacherAssignments"),c);
 const r=c.getTeacherAssignments({docenteUserId:"TEACHER-B"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SCOPE_DENIED");assert.equal(r.data.length,0);
});
test("getTeacherAssignments filtra las asignaciones por departamento para roles institucionales",()=>{
 const c=context({actor:{authorized:true,userId:"DIR",role:"Director"},scope:{authorized:true,institutionId:"INST",departmentIds:["DEP-A"],institutionWide:false}});
 vm.runInNewContext(extract("getTeacherAssignments"),c);
 const r=c.getTeacherAssignments({});
 assert.equal(r.status,"success");assert.equal(r.data.length,1);assert.equal(r.data[0].ofertaId,"OFF-A");
});
test("getTeacherAssignments no expone asignaciones sin oferta propietaria resoluble",()=>{
 const c=context();c.assignments=sheet([["AsignacionID","OfertaID","DocenteUserID","Rol","Inicio","Fin","Estado","AutorizadoPor"],["AS-X","OFF-X","TEACHER-A","Titular","","","Activo","DIR"]]);
 c.SpreadsheetApp.openById=()=>({getSheetByName:()=>c.assignments});
 vm.runInNewContext(extract("getTeacherAssignments"),c);
 const r=c.getTeacherAssignments({});
 assert.equal(r.status,"error");assert.equal(r.code,"ACADEMIC_ASSIGNMENT_OWNERSHIP_UNRESOLVED");
});
