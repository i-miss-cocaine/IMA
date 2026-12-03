"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const planRows=[["PlanificacionID","DocenteUserId","Grado","Seccion","Asignatura","Periodo","TituloUnidad","CompetenciasJSON","ObjetivosAprendizaje","ContenidosJSON","RecursosActividadesJSON","Version","Estado","FechaCreacion","UltimaActualizacion"],
 ["PLAN-A","PROF-1","7","A","MAT-1","P1","Unidad A","[]","Obj A","[]","[]",1,"Activa","2026-01-01","2026-01-02"],
 ["PLAN-B","PROF-2","8","B","MAT-2","P1","Unidad B","[]","Obj B","[]","[]",1,"Activa","2026-01-01","2026-01-02"]];
const reviewRows=[["RevisionID","PlanificacionID","Version","Estado","Observaciones","RevisorUserID","RevisorRol","FechaRevision"],
 ["REV-A","PLAN-A",1,"Aprobada","Correcta","DIR-1","Director","2026-01-03"],
 ["REV-B","PLAN-B",1,"Rechazada","Privada","DIR-1","Director","2026-01-03"]];
const offerIndex={authorized:true,byId:{
 "OF-A":{ofertaId:"OF-A",departmentId:"DEP-A",asignaturaId:"MAT-1",materia:"MAT-1",grado:"7",seccion:"A",periodoId:"P1",estado:"Activa"},
 "OF-B":{ofertaId:"OF-B",departmentId:"DEP-B",asignaturaId:"MAT-2",materia:"MAT-2",grado:"8",seccion:"B",periodoId:"P1",estado:"Activa"}
}};
function planningHarness(options={}){
 const state={creates:0,reads:[]},sheets={};
 if(options.plans!==null)sheets.PlanificacionesPedagogicas=sheet(options.plans||planRows);
 if(options.reviews!==null)sheets.RevisionesPlanificacion=sheet(options.reviews||reviewRows);
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false},
  getAcademicOfferDepartmentIndex_:()=>options.offerIndex||offerIndex,
  getAcademicTeacherAssignedOfferIds_:(spreadsheet,teacher)=>({authorized:true,offerIds:teacher==="PROF-1"?{"OF-A":true}:{"OF-B":true}}),
  academicDepartmentScopeAllows_:(scope,department)=>scope.institutionWide===true||scope.departmentIds.includes(department),
  getVerifiedAcademicCoordinatorAreaIds_:()=>options.coordinatorScope||{authorized:true,areaIds:["AREA-A"]},
  resolveAcademicAreaIdForCoordinator_:(spreadsheet,subject)=>subject==="MAT-1"?"AREA-A":"AREA-B",
  assertAcademicCoordinatorAreaAccess_:()=>options.coordinatorAccess||{authorized:true},
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract("isAcademicPlanningAssignmentInScope_"),context);
 vm.runInNewContext(extract("getPedagogicalPlannings"),context);
 vm.runInNewContext(extract("getPlanningReviewHistory"),context);
 return{context,state,sheets};
}
test("getPedagogicalPlannings elimina targetRow indefinido y limita al profesor a sus asignaciones activas",()=>{
 const h=planningHarness(),r=h.context.getPedagogicalPlannings({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1"});
 assert.equal(r.status,"success");assert.equal(r.totalPlanificaciones,1);assert.equal(r.planificaciones[0].planificacionId,"PLAN-A");
 assert.equal(h.state.creates,0);
});
test("getPedagogicalPlannings aplica scope departamental a Director y área a Coordinador",()=>{
 const director=planningHarness(),d=director.context.getPedagogicalPlannings({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(d.status,"success");assert.equal(d.totalPlanificaciones,1);assert.equal(d.planificaciones[0].planificacionId,"PLAN-A");
 const institutional=planningHarness({scope:{authorized:true,institutionId:"INST-A",departmentIds:[],institutionWide:true}});
 const all=institutional.context.getPedagogicalPlannings({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(all.totalPlanificaciones,2);
 const coord=planningHarness(),c=coord.context.getPedagogicalPlannings({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"});
 assert.equal(c.status,"success");assert.equal(c.totalPlanificaciones,1);assert.equal(c.planificaciones[0].planificacionId,"PLAN-A");
 const denied=planningHarness({coordinatorScope:{authorized:false}}),x=denied.context.getPedagogicalPlannings({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"});
 assert.equal(x.status,"error");assert.equal(x.code,"NOT_FOUND");
});
test("getPedagogicalPlannings devuelve vacío sin crear hoja ausente y falla cerrado sin catálogo de ofertas",()=>{
 const h=planningHarness({plans:null}),r=h.context.getPedagogicalPlannings({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(r.status,"success");assert.equal(r.totalPlanificaciones,0);assert.equal(h.state.creates,0);
 const bad=planningHarness({offerIndex:{authorized:false,code:"ACADEMIC_SCOPE_CATALOG_UNAVAILABLE"}}),d=bad.context.getPedagogicalPlannings({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(d.status,"error");assert.equal(d.code,"ACADEMIC_SCOPE_CATALOG_UNAVAILABLE");
});
test("getPlanningReviewHistory limita al profesor a su plan y al Director al departamento",()=>{
 const h=planningHarness(),own=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-A"});
 assert.equal(own.status,"success");assert.equal(own.totalRevisiones,1);assert.equal(own.revisiones[0].revisionId,"REV-A");
 const other=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-B"});
 assert.equal(other.status,"error");assert.equal(other.code,"NOT_FOUND");
 const director=planningHarness(),denied=director.context.getPlanningReviewHistory({_verifiedRole:"Director",_verifiedUserId:"DIR-1",planificacionId:"PLAN-B"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");
 const institutional=planningHarness({scope:{authorized:true,institutionId:"INST-A",departmentIds:[],institutionWide:true}});
 const allowed=institutional.context.getPlanningReviewHistory({_verifiedRole:"Director",_verifiedUserId:"DIR-1",planificacionId:"PLAN-B"});
 assert.equal(allowed.status,"success");assert.equal(allowed.totalRevisiones,1);
});
test("getPlanningReviewHistory no crea hojas ni revela planes o revisiones ausentes",()=>{
 const h=planningHarness({plans:null}),r=h.context.getPlanningReviewHistory({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",planificacionId:"PLAN-A"});
 assert.equal(r.status,"error");assert.equal(r.code,"NOT_FOUND");assert.equal(h.state.creates,0);
 const noReviews=planningHarness({reviews:null}),empty=noReviews.context.getPlanningReviewHistory({_verifiedRole:"Director",_verifiedUserId:"DIR-1",planificacionId:"PLAN-A"});
 assert.equal(empty.status,"success");assert.equal(empty.totalRevisiones,0);assert.equal(noReviews.state.creates,0);
});
