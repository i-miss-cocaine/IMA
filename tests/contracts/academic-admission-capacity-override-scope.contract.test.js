"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function makeSheet(rows){const data=rows.map(row=>row.slice());return{
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
 getRange:(row,col)=>({setValue:value=>{data[row-1][col-1]=value;}}),
 rows:()=>data.map(row=>row.slice())
};}
function harness(options={}){
 const requestSheet=makeSheet([
  ["SolicitudID","Fecha","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones"],
  ["REQ-1","2026-01-01","2026","1er Grado","Ana","Uno","","2015-01-01","Tutor","","","En_Revision","Web",""]
 ]);
 const ss={getSheetByName:name=>name==="SolicitudesAdmision"?requestSheet:null};
 const state={lockCalls:0,releases:0,permissionCalls:0,capacityCalls:0,writeCalls:0};
 const actor={authorized:true,userId:"STAFF-1",role:"Secretaría"};
 const context={
  SPREADSHEET_ID:"SS-1",
  ALLOWED_ADMISSION_STATE_TRANSITIONS:{En_Revision:["Admitida"],Admitida:[]},
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.lockAvailable!==false;},releaseLock:()=>{state.releases++;}})},
  clearRequestAuthorizationContext_:()=>{},
  validateRolePermission:()=>{state.permissionCalls++;return{authorized:true};},
  getVerifiedAcademicIdentity_:()=>actor,
  SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"]}),
  getOrCreateSheet:()=>requestSheet,
  assertAcademicAdmissionRequestScopeAccess_:()=>({authorized:true,departmentId:"DEP-A"}),
  getAdmissionEvaluations:()=>({evaluations:[]}),
  checkEnrollmentCapacity:()=>{state.capacityCalls++;return{status:"success",hayCupo:false,capacidadMaxima:1,totalOcupados:1};},
  getDynamicPermissionsForRole:(role,action)=>action==="overrideEnrollmentCapacity"&&options.overrideAllowed===true,
  recordEntityChangeLog:()=>{},
  logStructuredEvent:()=>{},
  state,requestSheet
 };
 vm.runInNewContext(extract("updateAdmissionStatus"),context);
 return context;
}
const request=extra=>Object.assign({solicitudId:"REQ-1",nuevoEstado:"Admitida"},extra||{});
test("updateAdmissionStatus no permite forzar cupo lleno sin permiso dinámico",()=>{
 const h=harness();
 assert.throws(()=>h.updateAdmissionStatus(request({forceCapacityOverride:true})),/AUTH_PERMISSION_DENIED/);
 assert.equal(h.requestSheet.rows()[1][11],"En_Revision");
 assert.equal(h.state.capacityCalls,1);
 assert.equal(h.state.releases,1);
});
test("updateAdmissionStatus solo admite override booleano estricto",()=>{
 const h=harness({overrideAllowed:true});
 assert.throws(()=>h.updateAdmissionStatus(request({forceCapacityOverride:"true"})),/No hay cupos disponibles/);
 assert.equal(h.requestSheet.rows()[1][11],"En_Revision");
});
test("updateAdmissionStatus permite override cuando el permiso dinámico está concedido",()=>{
 const h=harness({overrideAllowed:true});
 const result=h.updateAdmissionStatus(request({forceCapacityOverride:true}));
 assert.equal(result.status,"success");
 assert.equal(h.requestSheet.rows()[1][11],"Admitida");
 assert.equal(h.state.lockCalls,1);
 assert.equal(h.state.releases,1);
});
test("updateAdmissionStatus no permite omitir ScriptLock con skipLock enviado por el cliente",()=>{
 const h=harness({lockAvailable:false});
 assert.throws(()=>h.updateAdmissionStatus(request({skipLock:true})),/Servicio ocupado procesando cambios de estado/);
 assert.equal(h.state.lockCalls,1);
 assert.equal(h.state.permissionCalls,0);
 assert.equal(h.requestSheet.rows()[1][11],"En_Revision");
 assert.equal(h.state.releases,0);
});
