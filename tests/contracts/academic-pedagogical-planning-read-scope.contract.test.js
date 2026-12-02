"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const planRows=[["PlanificacionID","DocenteUserID","Grado","Seccion","Asignatura","Periodo","Titulo","CompetenciasJSON","Objetivo","ContenidosJSON","RecursosJSON","Version","Estado","FechaCreacion","FechaActualizacion"],
 ["PLAN-A","PROF-1","7","A","MAT-1","P1","Unidad A","[]","Obj A","[]","[]",1,"Activa","2026-01-01","2026-01-02"],
 ["PLAN-B","PROF-2","8","B","MAT-2","P1","Unidad B","[]","Obj B","[]","[]",1,"Activa","2026-01-01","2026-01-02"]];
const reviewRows=[["RevisionID","PlanificacionID","Version","Estado","Observaciones","RevisorUserID","RevisorRol","FechaRevision"],
 ["REV-A","PLAN-A",1,"Aprobada","Correcta","DIR-1","Director","2026-01-03"],
 ["REV-B","PLAN-B",1,"Rechazada","Privada","DIR-1","Director","2026-01-03"]];
function planningHarness(options={}){
 const state={creates:0,reads:[]},sheets={};
 if(options.plans!==null)sheets.PlanificacionesPedagogicas=sheet(options.plans||planRows);
 if(options.reviews!==null)sheets.RevisionesPlanificacion=sheet(options.reviews||reviewRows);
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicCoordinatorAreaIds_:()=>options.coordinatorScope||{authorized:true,areaIds:["AREA-A"]},
  resolveAcademicAreaIdForCoordinator_:(spreadsheet,subject)=>subject==="MAT-1"?"AREA-A":"AREA-B",
  hasActiveTeacherPlanningAssignment_:(spreadsheet,teacher,subject,grade,section,period)=>teacher==="PROF-1"&&subject==="MAT-1"&&grade==="7"&&section==="A"&&period==="P1",
  assertAcademicCoordinatorAreaAccess_:()=>options.coordinatorAccess||{authorized:true},
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract("getPedagogicalPlannings"),context);
 vm.runInNewContext(extract("getPlanningReviewHistory"),context);
 return{context,state,sheets};
}
test("getPedagogicalPlannings no falla por targetRow y limita al profesor a asignaciones activas propias",()=>{
 const h=planningHarness(),r=h.context.getPedagogicalPlannings({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1"});
 assert.equal(r.status,"success");assert.equal(r.totalPlanificaciones,1);assert.equal(r.planificaciones[0].planificacionId,"PLAN-A");
 assert.equal(h.state.creates,0);
});
test("getPedagogicalPlannings limita al coordinador a sus áreas y falla cerrado si scope no está configurado",()=>{
 const h=planningHarness(),r=h.context.getPedagogicalPlannings({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"});
 assert.equal(r.status,"success");assert.equal(r.totalPlanificaciones,1);assert.equal(r.planificaciones[0].planificacionId,"PLAN-A");
 const denied=planningHarness({coordinatorScope:{authorized:false}}),d=denied.context.getPedagogicalPlannings({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"});
 assert.equal(d.status,"error");assert.equal(d.code,"NOT_FOUND");assert.equal(denied.state.creates,0);
});
test("getPedagogicalPlannings devuelve vacío sin crear hoja ausente",()=>{
 const h=planningHarness({plans:null}),r=h.context.getPedagogicalPlannings({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(r.status,"success");assert.equal(r.totalPlanificaciones,0);assert.equal(h.state.creates,0);
});
test("getPlanningReviewHistory resuelve callerId verificado y limita al profesor a su plan",()=>{
 const h=planningHarness(),r=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-A"});
 assert.equal(r.status,"success");assert.equal(r.totalRevisiones,1);assert.equal(r.revisiones[0].revisionId,"REV-A");
 const other=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-B"});
 assert.equal(other.status,"error");assert.equal(other.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
test("getPlanningReviewHistory devuelve vacío si la hoja de revisiones falta y no crea estructura",()=>{
 const h=planningHarness({reviews:null}),r=h.context.getPlanningReviewHistory({_verifiedRole:"Director",_verifiedUserId:"DIR-1",planificacionId:"PLAN-A"});
 assert.equal(r.status,"success");assert.equal(r.totalRevisiones,0);assert.equal(h.state.creates,0);
});
test("getPlanningReviewHistory no crea hojas ni revela planes cuando el plan del profesor no existe",()=>{
 const h=planningHarness({plans:null}),r=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-A"});
 assert.equal(r.status,"error");assert.equal(r.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
