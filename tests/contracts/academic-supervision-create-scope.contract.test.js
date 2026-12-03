"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const supervisionHeaders=["SupervisionID","DocenteUserID","SupervisorUserID","FechaProgramada","Grado","Seccion","Asignatura","TipoSupervision","RubricaID","Estado","ObservacionesAdmin","FechaCreacion"];
const rubricHeaders=["RubricaID","Nombre","NivelEducativo","AreaAcademica","CriteriosJSON","EscalaJSON","Estado","CreadoPor","FechaCreacion","FechaActualizacion"];
const offerIndex={authorized:true,byId:{
 "OF-A":{departmentId:"DEP-A",asignaturaId:"MAT-1",materia:"MAT-1",grado:"7",seccion:"A",periodoId:"P1",estado:"Activa"},
 "OF-B":{departmentId:"DEP-B",asignaturaId:"MAT-2",materia:"MAT-2",grado:"8",seccion:"B",periodoId:"P1",estado:"Activa"}
}};
function makeSheet(rows,state,options={}) {
 const data=rows.map(row=>row.slice());
 return {
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  appendRow:row=>{state.appends++;if(options.failAppendBeforeOnce&&!state.failedAppend){state.failedAppend=true;throw Error("APPEND_FAILED");}data.push(row.slice());if(options.failAppendAfterOnce&&!state.failedAppendAfter){state.failedAppendAfter=true;throw Error("APPEND_ACK_LOST");}},
  rows:()=>data.map(row=>row.slice())
 };
}
function harness(options={}) {
 const state={opens:0,reads:0,creates:0,appends:0,releases:0,permissions:0,uuid:0};
 const actor=options.actor||{authorized:true,userId:"DIR-1",role:"Director"};
 let supervisionSheet=options.missingSheet?null:makeSheet(options.supervisionRows||[supervisionHeaders],state,options.sheetOptions||{});
 const rubricSheet=options.rubricRows?makeSheet(options.rubricRows,state):null;
 const ss={getSheetByName:name=>{state.reads++;if(name==="SupervisionesDocentes")return supervisionSheet;if(name==="RubricasSupervision")return rubricSheet;return null;}};
 const context={
  SPREADSHEET_ID:"SS-1",
  LockService:{getScriptLock:()=>({tryLock:()=>options.lockAvailable!==false,releaseLock:()=>{state.releases++;}})},
  clearRequestAuthorizationContext_:()=>{},
  getVerifiedAcademicIdentity_:payload=>{if(options.identity)return options.identity;payload._verifiedUserId=actor.userId;payload._verifiedRole=actor.role;return actor;},
  getDynamicPermissionsForRole:()=>{state.permissions++;return options.permission!==false;},
  getVerifiedAcademicDepartmentScope_:()=>options.departmentScope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false},
  getAcademicOfferDepartmentIndex_:()=>options.offerIndex||offerIndex,
  getAcademicTeacherAssignedOfferIds_:(spreadsheet,teacher)=>({authorized:true,offerIds:teacher==="PROF-1"?{"OF-A":true}:{"OF-B":true}}),
  academicDepartmentScopeAllows_:(scope,department)=>scope.institutionWide===true||scope.departmentIds.includes(department),
  getVerifiedAcademicAreaReadScope_:()=>options.areaScope||{authorized:true,scopeType:"DEPARTMENT",areaIds:new Set(["AREA-A"])},
  resolveAcademicAreaIdForCoordinator_:(spreadsheet,reference,subject)=>{const key=String(reference||"").trim().toUpperCase();return key==="MAT-1"||key==="AREA-A"?"AREA-A":(key==="MAT-2"||key==="AREA-B"?"AREA-B":"");},
  SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getOrCreateSheet:(spreadsheet,name)=>{state.creates++;assert.equal(name,"SupervisionesDocentes");supervisionSheet=makeSheet([supervisionHeaders],state,options.sheetOptions||{});return supervisionSheet;},
  Utilities:{getUuid:()=>options.uuidValue||("UUID-"+(++state.uuid))},
  logStructuredEvent:()=>{if(options.auditFails)throw Error("AUDIT_FAILED");},
  state,rows:()=>supervisionSheet?supervisionSheet.rows():null
 };
 vm.runInNewContext(extract("isAcademicPlanningAssignmentInScope_"),context);
 vm.runInNewContext(extract("createTeacherSupervision"),context);
 return context;
}
const base={docenteUserId:"PROF-1",grado:"7",seccion:"A",asignatura:"MAT-1",tipoSupervision:"Observación"};
test("crea supervisión para docente con asignación activa dentro del departamento",()=>{
 const h=harness({missingSheet:true}),result=h.createTeacherSupervision({...base,supervisorUserId:"SPOOFED"});
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);
 assert.equal(h.rows()[1][1],"PROF-1");assert.equal(h.rows()[1][2],"DIR-1");
 assert.equal(h.rows()[1][8],"RUB-SUPERVISION-GENERAL");assert.equal(h.rows()[1][9],"Planificada");
 assert.equal(h.state.creates,1);assert.equal(h.state.releases,1);
});
test("deniega docente con asignación en otro departamento antes de crear hoja",()=>{
 const h=harness({missingSheet:true});
 const result=h.createTeacherSupervision({...base,docenteUserId:"PROF-2",grado:"8",seccion:"B",asignatura:"MAT-2"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");
 assert.equal(h.state.creates,0);assert.equal(h.rows(),null);
});
test("deniega asignatura/grado/sección que no coincide con una oferta activa",()=>{
 const h=harness({missingSheet:true});
 const result=h.createTeacherSupervision({...base,grado:"8"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
test("valida campos requeridos antes de adquirir lock o abrir datos",()=>{
 const h=harness({missingSheet:true});
 const result=h.createTeacherSupervision({...base,asignatura:""});
 assert.equal(result.status,"error");assert.equal(result.code,"VALIDATION_ERROR");assert.equal(h.state.opens,0);
});
test("valida rúbrica personalizada y exige que corresponda al área de la asignatura",()=>{
 const rubricRows=[rubricHeaders,["R-A","Rúbrica A","Básica","AREA-A","[]","{}","Activa","DIR-1","2026-01-01","2026-01-01"],["R-B","Rúbrica B","Básica","AREA-B","[]","{}","Activa","DIR-1","2026-01-01","2026-01-01"]];
 const h=harness({rubricRows});
 const allowed=h.createTeacherSupervision({...base,rubricaId:"R-A"});
 assert.equal(allowed.status,"success");
 const denied=h.createTeacherSupervision({...base,rubricaId:"R-B"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");
});
test("rechaza rúbrica personalizada inexistente o ambigua",()=>{
 const rubricRows=[rubricHeaders,["R-A","Rúbrica A","Básica","AREA-A","[]","{}","Activa","DIR-1","2026-01-01","2026-01-01"],["R-A","Duplicada","Básica","AREA-A","[]","{}","Activa","DIR-1","2026-01-01","2026-01-01"]];
 const h=harness({rubricRows});
 const result=h.createTeacherSupervision({...base,rubricaId:"R-A"});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_RUBRIC_AMBIGUOUS");
});
test("identidad, permiso y lock se verifican antes de crear hoja",()=>{
 const noIdentity=harness({identity:{authorized:false},missingSheet:true});
 assert.equal(noIdentity.createTeacherSupervision(base).code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(noIdentity.state.creates,0);
 const noPermission=harness({permission:false,missingSheet:true});
 assert.equal(noPermission.createTeacherSupervision(base).code,"AUTH_PERMISSION_DENIED");assert.equal(noPermission.state.creates,0);
 const locked=harness({lockAvailable:false,missingSheet:true});
 assert.equal(locked.createTeacherSupervision(base).code,"SUPERVISION_CREATE_LOCK_TIMEOUT");assert.equal(locked.state.opens,0);
});
test("fecha inválida no crea hoja ni persiste una supervisión",()=>{
 const h=harness({missingSheet:true});
 const result=h.createTeacherSupervision({...base,fechaProgramada:"fecha-invalida"});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_DATE_INVALID");
 assert.equal(h.state.creates,0);assert.equal(h.rows(),null);
});
test("reconcilia append con ACK perdido",()=>{
 const h=harness({missingSheet:true,sheetOptions:{failAppendAfterOnce:true}});
 const result=h.createTeacherSupervision(base);
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);assert.equal(h.rows()[1][0],result.data.supervisionId);
});
test("detecta colisión de ID y no agrega una fila duplicada",()=>{
 const existing=[supervisionHeaders,["SUP-UUID-1","PROF-1","DIR-1","2026-01-01","7","A","MAT-1","Observación","RUB-SUPERVISION-GENERAL","Planificada","","2026-01-01"]];
 const h=harness({supervisionRows:existing,uuidValue:"UUID-1"});
 const result=h.createTeacherSupervision(base);
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_ID_COLLISION");assert.equal(h.rows().length,2);
});
test("informa cuando la auditoría posterior no se pudo confirmar",()=>{
 const h=harness({missingSheet:true,auditFails:true});
 const result=h.createTeacherSupervision(base);
 assert.equal(result.status,"success");assert.equal(result.auditCompletionRecorded,false);
});
