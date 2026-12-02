"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function attendanceHarness(options={}){
 const sheets={ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID"],["EXP-A","PER-A"],["EXP-B","PER-B"]])};
 if(options.attendanceRows)sheets.RegistrosAsistencia=sheet(options.attendanceRows);
 const state={creates:0,opens:0},ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{state.creates++;return(sheets[name]=sheet([]));}};
 const actor=options.student?{authorized:true,userId:"STU-A",role:"Estudiante"}:{authorized:true,userId:"DIR-1",role:"Director"};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  validateRolePermission:()=>({authorized:options.permission!==false}),
  getVerifiedAcademicIdentity_:()=>actor,
  getStudentPersonIdForUser_:(spreadsheet,userId)=>({ "STU-A":"PER-A","STU-B":"PER-B" }[String(userId||"").trim()]||""),
  assertStudentExpedienteScopeAccess_:()=>({authorized:options.scope!==false}),
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract("getStudentAttendanceSummary"),context);return{context,state};
}
function alertHarness(options={}){
 const sheets={};if(options.rows)sheets.AlertasTempranas=sheet(options.rows);
 const state={creates:0,opens:0,reads:[]},ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:name=>{state.creates++;return(sheets[name]=sheet([]));}};
 const actor=options.actor||{authorized:true,userId:"DIR-1",role:"Director"};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getVerifiedAcademicIdentity_:()=>actor,
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false},
  getAcademicScopedStudentIdentityIndex_:()=>options.index||{authorized:true,userIds:new Set(options.allowedUserIds||["STU-A"])},
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},
  logStructuredEvent:()=>{},state};
 vm.runInNewContext(extract("getEarlyWarningAlerts"),context);return{context,state};
}
test("getStudentAttendanceSummary devuelve cero sesiones sin crear RegistrosAsistencia ausente",()=>{
 const h=attendanceHarness(),r=h.context.getStudentAttendanceSummary({userId:"STU-A"});
 assert.equal(r.status,"success");assert.equal(r.data.totalSesiones,0);assert.equal(r.data.porcentajeAsistencia,100);
 assert.equal(h.state.creates,0);
});
test("getStudentAttendanceSummary conserva el filtro por UserID y no mezcla estudiantes",()=>{
 const rows=[["RegistroID","Fecha","UserID","Estado","","","Justificada"],["R-1","2026-01-01","STU-A","Presente","","",false],["R-2","2026-01-02","STU-A","Ausente","","",true],["R-3","2026-01-03","STU-B","Presente","","",false]];
 const h=attendanceHarness({student:true,attendanceRows:rows}),r=h.context.getStudentAttendanceSummary({userId:"STU-B",studentId:"STU-B"});
 assert.equal(r.status,"success");assert.equal(r.data.userId,"STU-A");assert.equal(r.data.totalSesiones,2);
 assert.equal(r.data.presentes,1);assert.equal(r.data.ausentes,1);assert.equal(r.data.justificadas,1);assert.equal(r.data.porcentajeAsistencia,50);
 assert.equal(h.state.creates,0);
});
test("getStudentAttendanceSummary falla cerrado ante permiso u ownership denegados",()=>{
 const denied=attendanceHarness({permission:false});assert.equal(denied.context.getStudentAttendanceSummary({userId:"STU-A"}).code,"AUTH_PERMISSION_DENIED");
 const scoped=attendanceHarness({scope:false});assert.equal(scoped.context.getStudentAttendanceSummary({userId:"STU-A"}).code,"RESOURCE_SCOPE_DENIED");
 assert.equal(denied.state.creates+scoped.state.creates,0);
});
test("getEarlyWarningAlerts devuelve colección vacía sin crear AlertasTempranas ausente",()=>{
 const h=alertHarness(),r=h.context.getEarlyWarningAlerts({_verifiedRole:"Director"});
 assert.equal(r.status,"success");assert.equal(r.totalAlertas,0);assert.deepEqual(Array.from(r.alertas),[]);assert.equal(h.state.creates,0);
});
test("getEarlyWarningAlerts limita todas las filas a UserIDs del índice de ownership",()=>{
 const rows=[["AlertaID","UserID","Grado","Seccion","Periodo","Nivel","Factores","Metricas","Estado","NotificadoA","Dedup","FechaGen","FechaAct"],["A-1","STU-A","7","A","2026","Alto","[]","{}","Activa","","K1","2026-01-01","2026-01-01"],["A-2","STU-B","8","B","2026","Medio","[]","{}","Activa","","K2","2026-01-01","2026-01-01"]];
 const h=alertHarness({rows,allowedUserIds:["STU-A"]}),r=h.context.getEarlyWarningAlerts({});
 assert.equal(r.status,"success");assert.equal(r.totalAlertas,1);assert.equal(r.alertas[0].userId,"STU-A");assert.equal(h.state.creates,0);
});
test("getEarlyWarningAlerts no revela alertas de UserID fuera de ownership",()=>{
 const rows=[["AlertaID","UserID","Grado","Seccion","Periodo","Nivel","Factores","Metricas","Estado","NotificadoA","Dedup","FechaGen","FechaAct"],["A-2","STU-B","8","B","2026","Medio","[]","{}","Activa","","K2","2026-01-01","2026-01-01"]];
 const h=alertHarness({rows,allowedUserIds:["STU-A"]}),r=h.context.getEarlyWarningAlerts({userId:"STU-B"});
 assert.equal(r.status,"success");assert.equal(r.totalAlertas,0);assert.deepEqual(Array.from(r.alertas),[]);assert.equal(h.state.creates,0);
});
test("getEarlyWarningAlerts ignora rol de cliente y falla antes de leer con identidad o alcance inválidos",()=>{
 const role=alertHarness({actor:{authorized:true,userId:"STU-A",role:"Estudiante"}}),roleResult=role.context.getEarlyWarningAlerts({_verifiedRole:"Director"});
 assert.equal(roleResult.status,"error");assert.equal(roleResult.code,"UNAUTHORIZED");assert.equal(role.state.opens,0);
 const identity=alertHarness({actor:{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}}),identityResult=identity.context.getEarlyWarningAlerts({_verifiedRole:"Director"});
 assert.equal(identityResult.status,"error");assert.equal(identityResult.code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(identity.state.opens,0);
 const scope=alertHarness({scope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}}),scopeResult=scope.context.getEarlyWarningAlerts({_verifiedRole:"Director"});
 assert.equal(scopeResult.status,"error");assert.equal(scopeResult.code,"DEPARTMENT_SCOPE_NOT_ASSIGNED");assert.deepEqual(scope.state.reads,[]);
});

