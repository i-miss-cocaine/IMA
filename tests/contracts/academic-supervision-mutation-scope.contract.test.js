"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const supervisionHeaders=["SupervisionID","DocenteUserID","SupervisorUserID","FechaProgramada","Grado","Seccion","Asignatura","TipoSupervision","RubricaID","Estado","ObservacionesAdmin","FechaCreacion"];
const observationHeaders=["ObservacionID","SupervisionID","RespuestasRubricaJSON","EvidenciasTexto","FortalezasTexto","OportunidadesMejora","ComentarioDocente","FechaRegistro"];
const supervisionRows=[supervisionHeaders,["SUP-A","PROF-1","DIR-1","2026-01-01","7","A","MAT-1","Observación","RUB-A","Planificada","","2026-01-01"],["SUP-B","PROF-2","DIR-1","2026-01-02","8","B","MAT-2","Observación","RUB-B","Planificada","","2026-01-02"]];
const observationRows=[observationHeaders,["OBS-A","SUP-A","{}","Evidencia A","Fortaleza A","Mejora A","Comentario A","2026-01-03"]];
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
  deleteRow:row=>{state.deletes++;data.splice(row-1,1);},
  rows:()=>data.map(row=>row.slice())
 };
}
function harness(options={}) {
 const state={opens:0,reads:0,writes:0,appends:0,deletes:0,creates:0,releases:0,permissions:0,uuid:0};
 const actor=options.actor||{authorized:true,userId:"DIR-1",role:"Director"};
 const supervisionSheet=makeSheet(options.supervisionRows||supervisionRows,state,options.supervisionOptions||{});
 let observationSheet=options.missingObservations?null:makeSheet(options.observationRows||observationRows,state,options.observationOptions||{});
 const ss={getSheetByName:name=>{state.reads++;if(name==="ObservacionesSupervision")return observationSheet;if(name==="SupervisionesDocentes")return supervisionSheet;return null;}};
 const allowedIds=options.allowedIds||["SUP-A"];
 const accessRows=supervisionSheet.rows().slice(1).filter(row=>allowedIds.includes(String(row[0])));
 const context={
  SPREADSHEET_ID:"SS-1",
  LockService:{getScriptLock:()=>({tryLock:()=>options.lockAvailable!==false,releaseLock:()=>{state.releases++;}})},
  clearRequestAuthorizationContext_:()=>{},
  getVerifiedAcademicIdentity_:payload=>{if(options.identity)return options.identity;payload._verifiedUserId=actor.userId;payload._verifiedRole=actor.role;return actor;},
  getDynamicPermissionsForRole:()=>{state.permissions++;return options.permission!==false;},
  getAcademicSupervisionReadContext_:()=>({authorized:true,role:actor.role,callerId:actor.userId,supervisionSheet,rows:accessRows,supervisionIds:new Set(accessRows.map(r=>r[0])),teacherIds:new Set(accessRows.map(r=>r[1]))}),
  SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getOrCreateSheet:(spreadsheet,name)=>{state.creates++;assert.equal(name,"ObservacionesSupervision");observationSheet=makeSheet([observationHeaders],state,options.observationOptions||{});return observationSheet;},
  Utilities:{getUuid:()=>"UUID-"+(++state.uuid)},
  logStructuredEvent:()=>{if(options.auditFails)throw Error("AUDIT_FAILED");},
  state,ss,supervisionSheet,
  observationRows:()=>observationSheet?observationSheet.rows():null
 };
 for(const name of ["getVerifiedAcademicSupervisionMutationContext_","writeAcademicSupervisionRowUnderLock_","updateSupervisionStatusUnderLock_","updateSupervisionStatus","saveSupervisionObservation"])vm.runInNewContext(extract(name),context);
 return context;
}
test("Profesor solo registra comentario en su propia supervisión sin cambiar la pauta",()=>{
 const actor={authorized:true,userId:"PROF-1",role:"Profesor"};
 const h=harness({actor,allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",comentarioDocente:"Comentario actualizado",respuestasRubrica:{forged:5}});
 assert.equal(result.status,"success");
 const row=h.observationRows()[1];
 assert.equal(row[2],"{}");assert.equal(row[6],"Comentario actualizado");
 assert.equal(h.supervisionSheet.rows()[1][9],"Planificada");
});
test("actualización parcial del supervisor conserva respuestas de rúbrica no enviadas",()=>{
 const rows=observationRows.map(row=>row.slice());rows[1][2]=JSON.stringify({C1:4});
 const h=harness({observationRows:rows,allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",evidenciasTexto:"Evidencia actualizada"});
 assert.equal(result.status,"success");
 assert.equal(h.observationRows()[1][2],JSON.stringify({C1:4}));
 assert.equal(h.observationRows()[1][3],"Evidencia actualizada");
});
test("Profesor no puede comentar una supervisión de otro docente",()=>{
 const actor={authorized:true,userId:"PROF-1",role:"Profesor"};
 const h=harness({actor,allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-B",comentarioDocente:"Intrusión"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");
 assert.equal(h.state.writes,0);
});
test("Director de DEP-A no puede evaluar una supervisión de DEP-B",()=>{
 const h=harness({allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-B",respuestasRubrica:{C1:4}});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");
 assert.equal(h.state.writes,0);assert.equal(h.state.creates,0);
});
test("Supervisor crea observación y finaliza la supervisión dentro del mismo lock",()=>{
 const h=harness({missingObservations:true,allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{C1:4},evidenciasTexto:"Evidencia"});
 assert.equal(result.status,"success");
 assert.equal(h.observationRows().length,2);
 assert.equal(h.observationRows()[1][1],"SUP-A");
 assert.equal(h.supervisionSheet.rows()[1][9],"Finalizada");
 assert.equal(h.state.releases,1);
});
test("observación duplicada falla cerrada sin modificar filas",()=>{
 const rows=[...observationRows,["OBS-A2","SUP-A","{}","","","","","2026-01-04"]];
 const h=harness({observationRows:rows});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{C1:3}});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_OBSERVATION_AMBIGUOUS");
 assert.equal(h.state.writes,0);
});
test("ObservacionID duplicado en otra supervisión no actualiza una fila arbitraria",()=>{
 const rows=[...observationRows,["OBS-A","SUP-B","{}","Evidencia B","","","","2026-01-04"]];
 const h=harness({observationRows:rows,allowedIds:["SUP-A"]});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",evidenciasTexto:"Cambio no permitido"});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_OBSERVATION_AMBIGUOUS");
 assert.equal(h.state.writes,0);
});
test("si falla el cambio de estado, compensa la observación nueva",()=>{
 const h=harness({missingObservations:true,allowedIds:["SUP-A"],supervisionOptions:{failSetBeforeOnce:true}});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{C1:4}});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_STATUS_UPDATE_FAILED");
 assert.equal(h.observationRows().length,1);
 assert.equal(h.supervisionSheet.rows()[1][9],"Planificada");
});
test("updateSupervisionStatus limita el ID al scope y escribe la fila completa",()=>{
 const h=harness({allowedIds:["SUP-A"]});
 const result=h.updateSupervisionStatus({supervisionId:"SUP-A",nuevoEstado:"Finalizada",observacionesAdmin:"Revisada"});
 assert.equal(result.status,"success");
 assert.equal(h.supervisionSheet.rows()[1][9],"Finalizada");
 assert.equal(h.supervisionSheet.rows()[1][10],"Revisada");
 const denied=h.updateSupervisionStatus({supervisionId:"SUP-B",nuevoEstado:"Finalizada"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");
});
test("rechaza identidad, permiso y lock antes de mutar",()=>{
 const noIdentity=harness({identity:{authorized:false}});
 assert.equal(noIdentity.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{}}).code,"VERIFIED_IDENTITY_REQUIRED");
 assert.equal(noIdentity.state.writes,0);
 const noPermission=harness({permission:false});
 assert.equal(noPermission.updateSupervisionStatus({supervisionId:"SUP-A",nuevoEstado:"Finalizada"}).code,"AUTH_PERMISSION_DENIED");
 assert.equal(noPermission.state.writes,0);
 const locked=harness({lockAvailable:false});
 assert.equal(locked.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{}}).code,"SUPERVISION_OBSERVATION_LOCK_TIMEOUT");
 assert.equal(locked.state.opens,0);
});
test("reconcilia append con ACK perdido y advierte fallo de auditoría",()=>{
 const h=harness({missingObservations:true,allowedIds:["SUP-A"],auditFails:true,observationOptions:{failAppendAfterOnce:true}});
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{C1:2}});
 assert.equal(result.status,"success");assert.equal(result.auditCompletionRecorded,false);
 assert.equal(h.observationRows().length,2);assert.equal(h.observationRows()[1][1],"SUP-A");
});
test("IDs de supervisión duplicados no seleccionan una fila arbitraria",()=>{
 const rows=[...supervisionRows,["SUP-A","PROF-1","DIR-1","2026-01-05","7","A","MAT-1","Observación","RUB-A","Planificada","","2026-01-05"]];
 const h=harness({supervisionRows:rows,allowedIds:["SUP-A"]});
 const result=h.updateSupervisionStatus({supervisionId:"SUP-A",nuevoEstado:"Finalizada"});
 assert.equal(result.status,"error");assert.equal(result.code,"SUPERVISION_AMBIGUOUS");
 assert.equal(h.state.writes,0);
});
test("Profesor sin comentario no borra la observación existente ni escribe",()=>{
 const actor={authorized:true,userId:"PROF-1",role:"Profesor"};
 const h=harness({actor,allowedIds:["SUP-A"]});
 const before=h.observationRows()[1].slice();
 const result=h.saveSupervisionObservation({supervisionId:"SUP-A",respuestasRubrica:{forged:5}});
 assert.equal(result.status,"success");
 assert.equal(h.observationRows()[1][6],before[6]);
 assert.equal(h.state.writes,0);
});
