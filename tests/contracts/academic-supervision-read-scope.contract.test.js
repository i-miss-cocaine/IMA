"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const supervisions=[["SupervisionID","DocenteUserID","SupervisorUserID","FechaProgramada","Grado","Seccion","Asignatura","TipoSupervision","RubricaID","Estado","ObservacionesAdmin","FechaCreacion"],
 ["SUP-A","PROF-1","DIR-1","2026-01-01","7","A","MAT-1","Observación","RUB-A","Planificada","","2026-01-01"],
 ["SUP-B","PROF-2","DIR-1","2026-01-02","8","B","MAT-2","Observación","RUB-B","Finalizada","","2026-01-02"]];
const observations=[["ObservacionID","SupervisionID","RespuestasRubricaJSON","EvidenciasTexto","FortalezasTexto","OportunidadesMejora","ComentarioDocente","FechaRegistro"],
 ["OBS-A","SUP-A","{}","Evidencia A","Fortaleza A","Mejora A","Comentario A","2026-01-03"],
 ["OBS-B","SUP-B","{}","Evidencia B","Fortaleza B","Mejora B","Comentario B","2026-01-04"]];
const plans=[["PlanID","SupervisionID","DocenteUserID","ObjetivoMejora","AccionesJSON","ResponsableAcompanamiento","FechaInicio","FechaObjetivo","Estado","FechaRevision"],
 ["PLAN-A","SUP-A","PROF-1","Objetivo A","[]","DIR-1","2026-01-01","2026-02-01","EnCurso",""],
 ["PLAN-B","SUP-B","PROF-2","Objetivo B","[]","DIR-1","2026-01-01","2026-02-01","EnCurso",""]];
const offerIndex={authorized:true,byId:{
 "OF-A":{departmentId:"DEP-A",asignaturaId:"MAT-1",materia:"MAT-1",grado:"7",seccion:"A",periodoId:"P1",estado:"Activa"},
 "OF-B":{departmentId:"DEP-B",asignaturaId:"MAT-2",materia:"MAT-2",grado:"8",seccion:"B",periodoId:"P1",estado:"Activa"}
}};
function harness(options={}){
 const state={creates:0,reads:[]},sheets={SupervisionesDocentes:sheet(supervisions),ObservacionesSupervision:sheet(observations),PlanesMejoraPedagogica:sheet(plans),AreasCurricularesExtensiones:sheet([["AreaID","DepartamentoID"],["AREA-A","DEP-A"],["AREA-B","DEP-B"]])};
 if(options.missingSupervisions)delete sheets.SupervisionesDocentes;
 if(options.missingObservations)delete sheets.ObservacionesSupervision;
 if(options.missingPlans)delete sheets.PlanesMejoraPedagogica;
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false},
  getAcademicOfferDepartmentIndex_:()=>options.offerIndex||offerIndex,
  getVerifiedAcademicAreaReadScope_:()=>options.areaScope||{authorized:true,scopeType:"COORDINATOR",areaIds:new Set(["AREA-A"])},
  getInstitutionalAreaRecords_:()=>options.areaRecords||[{areaId:"AREA-A",departmentId:"DEP-A",isActive:true},{areaId:"AREA-B",departmentId:"DEP-B",isActive:true}],
  getIdentityInstitutionId_:()=>"INST-A",
  resolveAcademicAreaIdForCoordinator_:(spreadsheet,subject)=>String(subject)==="MAT-1"?"AREA-A":(String(subject)==="MAT-2"?"AREA-B":""),
  getAcademicTeacherAssignedOfferIds_:(spreadsheet,teacher)=>({authorized:true,offerIds:teacher==="PROF-1"?{"OF-A":true}:{"OF-B":true}}),
  academicDepartmentScopeAllows_:(scope,department)=>scope.institutionWide===true||scope.departmentIds.includes(department),
  state};
 vm.runInNewContext(extract("isAcademicPlanningAssignmentInScope_"),context);
 vm.runInNewContext(extract("getAcademicSupervisionReadContext_"),context);
 vm.runInNewContext(extract("getTeacherSupervisions"),context);
 vm.runInNewContext(extract("getSupervisionObservation"),context);
 vm.runInNewContext(extract("getTeacherImprovementPlans"),context);
 return{context,state,sheets,ss};
}
test("getTeacherSupervisions limita al profesor a sus propias filas y al Director al departamento",()=>{
 const professor=harness(),p=professor.context.getTeacherSupervisions({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1"});
 assert.equal(p.status,"success");assert.equal(p.data.length,1);assert.equal(p.data[0].supervisionId,"SUP-A");
 const spoof=professor.context.getTeacherSupervisions({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",docenteUserId:"PROF-2"});
 assert.equal(spoof.status,"success");assert.equal(spoof.data.length,0);
 const director=harness(),d=director.context.getTeacherSupervisions({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(d.status,"success");assert.equal(d.data.length,1);assert.equal(d.data[0].supervisionId,"SUP-A");
});
test("getSupervisionObservation impide acceso a otra supervisión y no crea la hoja de observaciones",()=>{
 const h=harness(),own=h.context.getSupervisionObservation({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",supervisionId:"SUP-A"});
 assert.equal(own.status,"success");assert.equal(own.data.observacionId,"OBS-A");
 const other=h.context.getSupervisionObservation({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",supervisionId:"SUP-B"});
 assert.equal(other.status,"error");assert.equal(other.code,"NOT_FOUND");
 const missing=harness({missingObservations:true}),empty=missing.context.getSupervisionObservation({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1",supervisionId:"SUP-A"});
 assert.equal(empty.status,"success");assert.equal(empty.data,null);assert.equal(missing.state.creates,0);
});
test("getTeacherImprovementPlans limita planes a supervisiones/teachers dentro del scope",()=>{
 const h=harness(),r=h.context.getTeacherImprovementPlans({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(r.status,"success");assert.equal(r.data.length,1);assert.equal(r.data[0].planId,"PLAN-A");
 const prof=harness(),own=prof.context.getTeacherImprovementPlans({_verifiedRole:"Profesor",_verifiedUserId:"PROF-1"});
 assert.equal(own.status,"success");assert.equal(own.data.length,1);assert.equal(own.data[0].planId,"PLAN-A");
});
test("Coordinador solo obtiene supervisiones de sus áreas activas y departamento",()=>{
 const h=harness({areaScope:{authorized:true,scopeType:"COORDINATOR",areaIds:new Set(["AREA-A"])}});
 const access=h.context.getAcademicSupervisionReadContext_({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"},h.ss);
 assert.equal(access.authorized,true);assert.equal(access.rows.length,1);assert.equal(access.rows[0][0],"SUP-A");
});
test("Coordinador falla cerrado si el área no tiene departamento único",()=>{
 const h=harness({areaScope:{authorized:true,scopeType:"COORDINATOR",areaIds:new Set(["AREA-A"])},areaRecords:[{areaId:"AREA-A",departmentId:"DEP-A",isActive:true},{areaId:"AREA-A",departmentId:"DEP-B",isActive:true}]});
 const access=h.context.getAcademicSupervisionReadContext_({_verifiedRole:"Coordinador",_verifiedUserId:"COORD-1"},h.ss);
 assert.equal(access.authorized,false);assert.equal(access.code,"COORDINATION_SCOPE_AMBIGUOUS");
});
test("lecturas de supervisión no crean hojas y fallan cerrado para roles o catálogos no autorizados",()=>{
 const unauthorized=harness(),r=unauthorized.context.getTeacherSupervisions({_verifiedRole:"Estudiante",_verifiedUserId:"STU-1"});
 assert.equal(r.status,"error");assert.equal(r.code,"UNAUTHORIZED");
 const missing=harness({missingSupervisions:true}),empty=missing.context.getTeacherSupervisions({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(empty.status,"success");assert.equal(empty.data.length,0);assert.equal(missing.state.creates,0);
 const bad=harness({offerIndex:{authorized:false,code:"ACADEMIC_SCOPE_CATALOG_UNAVAILABLE"}});
 const denied=bad.context.getTeacherSupervisions({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"ACADEMIC_SCOPE_CATALOG_UNAVAILABLE");assert.equal(bad.state.creates,0);
});
test("lecturas de supervisión fallan cerradas ante encabezados de hoja incompatibles",()=>{
 const h=harness();
 h.sheets.SupervisionesDocentes=sheet([["SupervisionID_BAD"],["SUP-A"]]);
 const result=h.context.getTeacherSupervisions({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_SCHEMA_MISMATCH");
 assert.equal(h.state.creates,0);
});
test("getSupervisionObservation falla cerrado ante IDs de observación duplicados o esquema inválido",()=>{
 const duplicate=observations.concat([["OBS-A","SUP-B","{}","","","","","2026-01-05"]]);
 const d=harness();d.sheets.ObservacionesSupervision=sheet(duplicate);
 const dup=d.context.getSupervisionObservation({_verifiedRole:"Director",_verifiedUserId:"DIR-1",supervisionId:"SUP-A"});
 assert.equal(dup.status,"error");assert.equal(dup.code,"AMBIGUOUS_SUPERVISION_OBSERVATION");
 const bad=harness();bad.sheets.ObservacionesSupervision=sheet([["bad"],["x"]]);
 const invalid=bad.context.getSupervisionObservation({_verifiedRole:"Director",_verifiedUserId:"DIR-1",supervisionId:"SUP-A"});
 assert.equal(invalid.status,"error");assert.equal(invalid.code,"SUPERVISION_OBSERVATION_SCHEMA_MISMATCH");
});
test("getTeacherImprovementPlans excluye relaciones cruzadas y IDs de plan duplicados",()=>{
 const rows=plans.concat([["PLAN-C","SUP-B","PROF-1","Relación cruzada","[]","DIR-1","2026-01-01","2026-02-01","EnCurso",""]]);
 const h=harness({scope:{authorized:true,institutionId:"INST-A",institutionWide:true,departmentIds:[]}});
 h.sheets.PlanesMejoraPedagogica=sheet(rows);
 const r=h.context.getTeacherImprovementPlans({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(r.status,"success");assert.equal(r.data.some(item=>item.planId==="PLAN-C"),false);
 const duplicate=harness();duplicate.sheets.PlanesMejoraPedagogica=sheet(plans.concat([plans[1].slice()]));
 const d=duplicate.context.getTeacherImprovementPlans({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(d.status,"success");assert.equal(d.data.some(item=>item.planId==="PLAN-A"),false);
});
test("getTeacherImprovementPlans rechaza esquema de columnas desconocido",()=>{
 const h=harness();h.sheets.PlanesMejoraPedagogica=sheet([["PlanID_BAD"],["PLAN-A"]]);
 const r=h.context.getTeacherImprovementPlans({_verifiedRole:"Director",_verifiedUserId:"DIR-1"});
 assert.equal(r.status,"error");assert.equal(r.code,"IMPROVEMENT_PLAN_SCHEMA_MISMATCH");
});
