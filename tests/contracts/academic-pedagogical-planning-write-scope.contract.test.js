"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const headers=["PlanificacionID","DocenteUserId","Grado","Seccion","Asignatura","Periodo","TituloUnidad","CompetenciasJSON","ObjetivosAprendizaje","ContenidosJSON","RecursosActividadesJSON","Version","Estado","FechaCreacion","UltimaActualizacion"];
const existing=[headers,["PLAN-A","PROF-1","7","A","MAT-1","1","Unidad anterior","[]","Objetivo anterior","[]","[]",2,"Borrador","2026-01-01","2026-01-02"]];
const offerIndex={authorized:true,byId:{
 "OF-A":{departmentId:"DEP-A",asignaturaId:"MAT-1",materia:"MAT-1",grado:"7",seccion:"A",periodoId:"1",active:true},
 "OF-B":{departmentId:"DEP-B",asignaturaId:"MAT-2",materia:"MAT-2",grado:"8",seccion:"B",periodoId:"1",active:true}
}};
function makeSheet(rows,state,options={}) {
 const data=rows.map(row=>row.slice());
 return {
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  getRange:(row,col,count,width)=>({setValues:values=>{
   state.writes++;
   if(options.failSetBeforeOnce&&!state.failedSet){state.failedSet=true;throw Error("SETVALUES_FAILED");}
   for(let i=0;i<values.length;i++)data[row-1+i]=values[i].slice();
   if(options.failSetAfterOnce&&!state.failedAfter){state.failedAfter=true;throw Error("SETVALUES_ACK_LOST");}
  }}),
  appendRow:row=>{state.appends++;if(options.failAppendBeforeOnce&&!state.failedAppend){state.failedAppend=true;throw Error("APPEND_FAILED");}data.push(row.slice());if(options.failAppendAfterOnce&&!state.failedAppendAfter){state.failedAppendAfter=true;throw Error("APPEND_ACK_LOST");}},
  rows:()=>data.map(row=>row.slice())
 };
}
function harness(options={}) {
 const state={opens:0,reads:0,writes:0,appends:0,creates:0,releases:0,permissions:0,uuid:0};
 const actor=options.actor||{authorized:true,userId:"DIR-1",role:"Director"};
 let sheet=options.missingSheet?null:makeSheet(options.rows||[headers],state,options.sheetOptions||{});
 const areaSheet={getDataRange:()=>({getValues:()=>[["AreaID","DepartamentoID"],["AREA-A","DEP-A"],["AREA-B","DEP-B"]]})};
 const ss={getSheetByName:name=>{state.reads++;if(name==="PlanificacionesPedagogicas")return sheet;if(name==="AreasCurricularesExtensiones")return areaSheet;return null;}};
 const departmentScope=options.departmentScope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false};
 const areaScope=options.areaScope||{authorized:true,scopeType:"DEPARTMENT",areaIds:new Set(["AREA-A"])};
 const context={
  SPREADSHEET_ID:"SS-1",
  LockService:{getScriptLock:()=>({tryLock:()=>options.lockAvailable!==false,releaseLock:()=>{state.releases++;}})},
  clearRequestAuthorizationContext_:()=>{},
  getVerifiedAcademicIdentity_:payload=>{if(options.identity)return options.identity;payload._verifiedUserId=actor.userId;payload._verifiedRole=actor.role;return actor;},
  getDynamicPermissionsForRole:()=>{state.permissions++;return options.permission!==false;},
  getVerifiedAcademicAreaReadScope_:()=>areaScope,
  getVerifiedAcademicDepartmentScope_:()=>departmentScope,
  getInstitutionalAreaRecords_:()=>[{areaId:"AREA-A",departmentId:"DEP-A",isActive:true},{areaId:"AREA-B",departmentId:"DEP-B",isActive:true}],
  getIdentityInstitutionId_:()=>"INST-A",
  getAcademicOfferDepartmentIndex_:()=>options.offerIndex||offerIndex,
  getAcademicTeacherAssignedOfferIds_:(spreadsheet,teacher)=>({authorized:true,offerIds:teacher==="PROF-1"?{"OF-A":true}:{"OF-B":true}}),
  academicDepartmentScopeAllows_:(scope,department)=>scope.institutionWide===true||scope.departmentIds.includes(department),
  resolveAcademicAreaIdForCoordinator_:(spreadsheet,subject)=>String(subject)==="MAT-1"?"AREA-A":(String(subject)==="MAT-2"?"AREA-B":""),
  hasActiveTeacherPlanningAssignment_:(spreadsheet,teacher,subject,grade,section,period)=>teacher==="PROF-1"&&subject==="MAT-1"&&grade==="7"&&section==="A"&&period==="1",
  SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getOrCreateSheet:(spreadsheet,name)=>{state.creates++;assert.equal(name,"PlanificacionesPedagogicas");sheet=makeSheet([headers],state,options.sheetOptions||{});return sheet;},
  Utilities:{getUuid:()=>"UUID-"+(++state.uuid)},
  logStructuredEvent:()=>{if(options.auditFails)throw Error("AUDIT_FAILED");},
  state,rows:()=>sheet?sheet.rows():null
 };
 for(const name of ["isAcademicPlanningAssignmentInScope_","writeAcademicSupervisionRowUnderLock_","getVerifiedAcademicPlanningWriteScope_","savePedagogicalPlanning"])vm.runInNewContext(extract(name),context);
 return context;
}
const base={docenteUserId:"PROF-1",grado:"7",seccion:"A",asignatura:"MAT-1",periodo:"1",tituloUnidad:"Unidad 1",competencias:["C1"],objetivosAprendizaje:"Objetivo",contenidos:["Tema"],recursosActividades:["Actividad"]};
test("Director crea planificación para docente con asignación activa de su departamento",()=>{
 const h=harness({missingSheet:true}),result=h.savePedagogicalPlanning(base);
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);
 assert.equal(h.rows()[1][1],"PROF-1");assert.equal(h.rows()[1][4],"MAT-1");assert.equal(h.rows()[1][11],1);
 assert.equal(h.state.creates,1);assert.equal(h.state.releases,1);
});
test("Director no crea planificación para docente de otro departamento",()=>{
 const h=harness({missingSheet:true});
 const result=h.savePedagogicalPlanning({...base,docenteUserId:"PROF-2",grado:"8",seccion:"B",asignatura:"MAT-2"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");
 assert.equal(h.state.creates,0);assert.equal(h.rows(),null);
});
test("Coordinador no crea planificación fuera de sus áreas asignadas",()=>{
 const actor={authorized:true,userId:"COORD-1",role:"Coordinador"};
 const h=harness({actor,missingSheet:true});
 const result=h.savePedagogicalPlanning({...base,grado:"8",seccion:"B",asignatura:"MAT-2"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
test("Profesor solo puede crear planificación para su propia identidad y asignación activa",()=>{
 const actor={authorized:true,userId:"PROF-1",role:"Profesor"};
 const h=harness({actor,missingSheet:true});
 const denied=h.savePedagogicalPlanning({...base,docenteUserId:"PROF-2"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");assert.equal(h.state.creates,0);
 const own=h.savePedagogicalPlanning({...base,docenteUserId:"PROF-1"});
 assert.equal(own.status,"success");assert.equal(h.rows()[1][1],"PROF-1");
});
test("actualiza plan dentro del ámbito con versión optimista y fila completa",()=>{
 const h=harness({rows:existing});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-A",version:3,tituloUnidad:"Unidad actualizada"});
 assert.equal(result.status,"success");assert.equal(result.version,3);
 const row=h.rows()[1];assert.equal(row[6],"Unidad actualizada");assert.equal(row[11],3);assert.equal(row[13],"2026-01-01");
});
test("rechaza versión obsoleta sin modificar la fila",()=>{
 const h=harness({rows:existing});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-A",version:2});
 assert.equal(result.status,"error");assert.equal(result.code,"PEDAGOGICAL_PLAN_VERSION_CONFLICT");
 assert.equal(h.rows()[1][6],"Unidad anterior");assert.equal(h.state.writes,0);
});
test("no actualiza un plan cuyo docente no coincide con el actor o el ámbito",()=>{
 const rows=[headers,["PLAN-B","PROF-2","8","B","MAT-2","1","Unidad B","[]","Objetivo","[]","[]",1,"Borrador","2026-01-01","2026-01-02"]];
 const h=harness({rows});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-B",docenteUserId:"PROF-2",grado:"8",seccion:"B",asignatura:"MAT-2"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");assert.equal(h.state.writes,0);
});
test("un identificador inexistente no se convierte en una nueva planificación",()=>{
 const h=harness({rows:[headers]});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"MISSING"});
 assert.equal(result.status,"error");assert.equal(result.code,"PEDAGOGICAL_PLAN_NOT_FOUND");assert.equal(h.rows().length,1);
});
test("rechaza identificadores duplicados",()=>{
 const h=harness({rows:[...existing,existing[1].slice()]});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-A",version:3});
 assert.equal(result.status,"error");assert.equal(result.code,"PEDAGOGICAL_PLAN_AMBIGUOUS");assert.equal(h.state.writes,0);
});
test("valida payload de arrays antes de crear hoja",()=>{
 const h=harness({missingSheet:true});
 const result=h.savePedagogicalPlanning({...base,competencias:"no-array"});
 assert.equal(result.status,"error");assert.equal(result.code,"PEDAGOGICAL_PLAN_PAYLOAD_INVALID");assert.equal(h.state.creates,0);
});
test("identidad, permiso y lock se verifican antes de abrir datos",()=>{
 const noIdentity=harness({identity:{authorized:false},missingSheet:true});
 assert.equal(noIdentity.savePedagogicalPlanning(base).code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(noIdentity.state.opens,0);
 const noPermission=harness({permission:false,missingSheet:true});
 assert.equal(noPermission.savePedagogicalPlanning(base).code,"AUTH_PERMISSION_DENIED");assert.equal(noPermission.state.opens,0);
 const locked=harness({lockAvailable:false,missingSheet:true});
 assert.equal(locked.savePedagogicalPlanning(base).code,"PEDAGOGICAL_PLANNING_LOCK_TIMEOUT");assert.equal(locked.state.opens,0);
});
test("reconcilia append con ACK perdido",()=>{
 const h=harness({missingSheet:true,sheetOptions:{failAppendAfterOnce:true}});
 const result=h.savePedagogicalPlanning(base);
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);assert.equal(h.rows()[1][0],result.planificacionId);
});
test("reconcilia actualización persistida con ACK perdido",()=>{
 const h=harness({rows:existing,sheetOptions:{failSetAfterOnce:true}});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-A",version:3,tituloUnidad:"Actualizada"});
 assert.equal(result.status,"success");assert.equal(h.rows()[1][6],"Actualizada");
});
test("compensa error previo a escritura y conserva planificación",()=>{
 const h=harness({rows:existing,sheetOptions:{failSetBeforeOnce:true}});
 const result=h.savePedagogicalPlanning({...base,planificacionId:"PLAN-A",version:3,tituloUnidad:"Actualizada"});
 assert.equal(result.status,"error");assert.equal(result.code,"PEDAGOGICAL_PLAN_WRITE_FAILED");
 assert.equal(h.rows()[1][6],"Unidad anterior");
});
test("informa si falla la auditoría después de persistir",()=>{
 const h=harness({missingSheet:true,auditFails:true});
 const result=h.savePedagogicalPlanning(base);
 assert.equal(result.status,"success");assert.equal(result.auditCompletionRecorded,false);
});
