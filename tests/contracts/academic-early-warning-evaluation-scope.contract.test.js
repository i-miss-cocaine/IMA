"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const alertHeaders=["AlertaID","UserId","Grado","Seccion","Periodo","NivelRiesgo","FactoresRiesgoJSON","MetricasJSON","Estado","NotificadoA","DeduplicationKey","FechaGeneracion","UltimaActualizacion"];
function sheet(rows){const data=rows.map(row=>row.slice());return{
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
 appendRow:row=>data.push(row.slice()),
 getLastRow:()=>data.length
};}
function harness(options={}){
 const sheets={
  Matriculas:sheet([["MatriculaID","Fecha","UserId","Alumno","Grado","Seccion","Periodo","Tipo","Estado"],["MAT-A","2026-01-01","STU-A","Ana","7","A","2026","Regular","Activa"],["MAT-B","2026-01-01","STU-B","Luis","8","B","2026","Regular","Activa"]]),
  RegistrosAsistencia:sheet([["RegistroID","SesionID","UserId","EstadoAsistencia","HoraLlegada","MinutosTardanza","Justificado","ObservacionDocente","FechaRegistro"],["R-A1","S-A1","STU-A","Ausente","","",false,"","2026-01-01"],["R-A2","S-A2","STU-A","Ausente","","",false,"","2026-01-02"],["R-B1","S-B1","STU-B","Ausente","","",false,"","2026-01-01"],["R-B2","S-B2","STU-B","Ausente","","",false,"","2026-01-02"]])
 };
 if(options.existingAlerts)sheets.AlertasTempranas=sheet([alertHeaders,options.existingAlerts]);
 const state={lockAttempts:0,lockReleases:0,creates:0,opens:0,reads:[],cases:0};
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:name=>{state.creates++;return(sheets[name]=sheet([alertHeaders]));}};
 const actor=options.actor||{authorized:true,userId:"DIR-1",role:"Director"};
 const context={SPREADSHEET_ID:"SS-1",LockService:{getScriptLock:()=>({tryLock:()=>{state.lockAttempts++;return options.lock!==false;},releaseLock:()=>{state.lockReleases++;}})},
  SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getVerifiedAcademicIdentity_:()=>actor,
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false},
  getAcademicScopedStudentIdentityIndex_:()=>options.index||{authorized:true,userIds:new Set(options.allowedUserIds||["STU-A"])},
  getOrCreateSheet:(spreadsheet,name)=>{assert.equal(name,"AlertasTempranas");return spreadsheet.getSheetByName(name)||spreadsheet.insertSheet(name);},
  saveAutomatedAttendanceFollowupCase_:()=>{state.cases++;return{status:"success"};},
  logStructuredEvent:()=>{},state};
 vm.runInNewContext(extract("evaluateAndDispatchEarlyWarningAlerts"),context);
 return{context,state,sheets};
}
test("la evaluación genera alertas solo para estudiantes dentro del índice de ownership",()=>{
 const h=harness({allowedUserIds:["STU-A"]}),r=h.context.evaluateAndDispatchEarlyWarningAlerts({});
 assert.equal(r.status,"success");assert.equal(r.totalEvaluados,1);assert.equal(r.alertasGeneradas,1);
 assert.equal(r.alertas[0].userId,"STU-A");assert.equal(h.sheets.AlertasTempranas.getDataRange().getValues().length,2);
 assert.equal(h.state.creates,1);assert.equal(h.state.lockAttempts,1);assert.equal(h.state.lockReleases,1);
});
test("la evaluación no crea hojas de entrada y no crea AlertasTempranas si no hay estudiantes autorizados",()=>{
 const h=harness({allowedUserIds:[]}),r=h.context.evaluateAndDispatchEarlyWarningAlerts({});
 assert.equal(r.status,"success");assert.equal(r.totalEvaluados,0);assert.equal(r.alertasGeneradas,0);
 assert.equal(h.sheets.AlertasTempranas,undefined);assert.equal(h.state.creates,0);assert.equal(h.state.lockReleases,1);
});
test("la segunda evaluación no duplica alertas activas",()=>{
 const h=harness({allowedUserIds:["STU-A"]});
 const first=h.context.evaluateAndDispatchEarlyWarningAlerts({}),second=h.context.evaluateAndDispatchEarlyWarningAlerts({});
 assert.equal(first.alertasGeneradas,1);assert.equal(second.alertasGeneradas,0);
 assert.equal(h.sheets.AlertasTempranas.getDataRange().getValues().length,2);
 assert.equal(h.state.lockAttempts,2);assert.equal(h.state.lockReleases,2);
});
test("la evaluación rechaza roles y UserIDs fuera de ámbito antes de leer o escribir",()=>{
 const role=harness({actor:{authorized:true,userId:"STU-A",role:"Estudiante"}}),rr=role.context.evaluateAndDispatchEarlyWarningAlerts({authRole:"Director"});
 assert.equal(rr.code,"UNAUTHORIZED");assert.equal(role.state.opens,0);assert.equal(role.state.creates,0);assert.equal(role.state.lockReleases,1);
 const scope=harness({scope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}}),sr=scope.context.evaluateAndDispatchEarlyWarningAlerts({});
 assert.equal(sr.code,"DEPARTMENT_SCOPE_NOT_ASSIGNED");assert.equal(scope.state.reads.length,0);assert.equal(scope.state.creates,0);
 const target=harness({allowedUserIds:["STU-A"]}),tr=target.context.evaluateAndDispatchEarlyWarningAlerts({userId:"STU-B"});
 assert.equal(tr.code,"RESOURCE_SCOPE_DENIED");assert.equal(target.state.reads.length,0);assert.equal(target.state.creates,0);
});
test("el timeout del lock falla cerrado antes de abrir hojas",()=>{
 const h=harness({lock:false}),r=h.context.evaluateAndDispatchEarlyWarningAlerts({});
 assert.equal(r.code,"ALERT_EVALUATION_LOCK_TIMEOUT");assert.equal(h.state.opens,0);assert.equal(h.state.reads.length,0);
 assert.equal(h.state.creates,0);assert.equal(h.state.lockReleases,0);
});
