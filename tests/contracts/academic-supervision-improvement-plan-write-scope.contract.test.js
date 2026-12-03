"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const headers=["PlanID","SupervisionID","DocenteUserID","ObjetivoMejora","AccionesJSON","ResponsableAcompanamiento","FechaInicio","FechaObjetivo","Estado","FechaRevision"];
const existing=[headers,["PLAN-A","SUP-A","PROF-1","Objetivo anterior","[]","DIR-1","2026-01-01","2026-02-01","EnCurso",""]];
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
 const ss={getSheetByName:name=>{state.reads++;assert.equal(name,"PlanesMejoraPedagogica");return sheet;}};
 const access={
  authorized:true,role:actor.role,callerId:actor.userId,
  rows:options.accessRows||[["SUP-A","PROF-1","DIR-1","2026-01-01","7","A","MAT-1","Observación","RUB-A","Planificada","","2026-01-01"]],
  supervisionIds:new Set(options.supervisionIds||["SUP-A"]),
  teacherIds:new Set(options.teacherIds||["PROF-1"])
 };
 const context={
  SPREADSHEET_ID:"SS-1",
  LockService:{getScriptLock:()=>({tryLock:()=>options.lockAvailable!==false,releaseLock:()=>{state.releases++;}})},
  clearRequestAuthorizationContext_:()=>{},
  getVerifiedAcademicIdentity_:payload=>{if(options.identity)return options.identity;payload._verifiedUserId=actor.userId;payload._verifiedRole=actor.role;return actor;},
  getDynamicPermissionsForRole:()=>{state.permissions++;return options.permission!==false;},
  getAcademicSupervisionReadContext_:()=>access,
  SpreadsheetApp:{openById:()=>{state.opens++;return ss;}},
  getOrCreateSheet:(spreadsheet,name)=>{state.creates++;assert.equal(name,"PlanesMejoraPedagogica");sheet=makeSheet([headers],state,options.sheetOptions||{});return sheet;},
  Utilities:{getUuid:()=>"UUID-"+(++state.uuid)},
  logStructuredEvent:()=>{if(options.auditFails)throw Error("AUDIT_FAILED");},
  state,rows:()=>sheet?sheet.rows():null
 };
 for(const name of ["writeAcademicSupervisionRowUnderLock_","saveTeacherImprovementPlan"])vm.runInNewContext(extract(name),context);
 return context;
}
const base={docenteUserId:"PROF-1",supervisionId:"SUP-A",objetivoMejora:"Fortalecer la planificación",acciones:[{id:"A1"}]};
test("crea un plan solo para docente y supervisión dentro del ámbito",()=>{
 const h=harness({missingSheet:true}),result=h.saveTeacherImprovementPlan(base);
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);
 assert.equal(h.rows()[1][1],"SUP-A");assert.equal(h.rows()[1][2],"PROF-1");
 assert.equal(h.state.creates,1);assert.equal(h.state.releases,1);
});
test("deniega docente fuera de ámbito antes de crear hoja",()=>{
 const h=harness({missingSheet:true,teacherIds:["PROF-1"]});
 const result=h.saveTeacherImprovementPlan({...base,docenteUserId:"PROF-2",supervisionId:""});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");
 assert.equal(h.state.creates,0);assert.equal(h.rows(),null);
});
test("deniega supervisión ajena aunque el docente sea válido",()=>{
 const h=harness({supervisionIds:["SUP-A"]});
 const result=h.saveTeacherImprovementPlan({...base,supervisionId:"SUP-B"});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");assert.equal(h.state.writes,0);
});
test("permite plan sin supervisionId solo para docente incluido en el ámbito",()=>{
 const h=harness({missingSheet:true});
 const result=h.saveTeacherImprovementPlan({...base,supervisionId:""});
 assert.equal(result.status,"success");assert.equal(h.rows()[1][1],"");
});
test("no actualiza plan cuyo docente o supervisión no pertenece al ámbito",()=>{
 const rows=[headers,["PLAN-B","SUP-B","PROF-2","Objetivo B","[]","DIR-2","2026-01-01","2026-02-01","EnCurso",""]];
 const h=harness({rows});
 const result=h.saveTeacherImprovementPlan({...base,planId:"PLAN-B",docenteUserId:"PROF-2",supervisionId:""});
 assert.equal(result.status,"error");assert.equal(result.code,"NOT_FOUND");assert.equal(h.state.writes,0);
});
test("un planId inexistente no se convierte en una alta nueva",()=>{
 const h=harness({rows:[headers]});
 const result=h.saveTeacherImprovementPlan({...base,planId:"MISSING"});
 assert.equal(result.status,"error");assert.equal(result.code,"IMPROVEMENT_PLAN_NOT_FOUND");
 assert.equal(h.rows().length,1);
});
test("rechaza planId duplicado sin seleccionar una fila arbitraria",()=>{
 const h=harness({rows:[...existing,...existing.slice(1)]});
 const result=h.saveTeacherImprovementPlan({...base,planId:"PLAN-A"});
 assert.equal(result.status,"error");assert.equal(result.code,"IMPROVEMENT_PLAN_AMBIGUOUS");assert.equal(h.state.writes,0);
});
test("identidad, permiso y lock se verifican antes de leer o escribir",()=>{
 const noIdentity=harness({identity:{authorized:false}});
 assert.equal(noIdentity.saveTeacherImprovementPlan(base).code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(noIdentity.state.reads,0);
 const noPermission=harness({permission:false});
 assert.equal(noPermission.saveTeacherImprovementPlan(base).code,"AUTH_PERMISSION_DENIED");assert.equal(noPermission.state.opens,0);
 const locked=harness({lockAvailable:false});
 assert.equal(locked.saveTeacherImprovementPlan(base).code,"IMPROVEMENT_PLAN_LOCK_TIMEOUT");assert.equal(locked.state.opens,0);
});
test("reconcilia append con ACK perdido",()=>{
 const h=harness({missingSheet:true,sheetOptions:{failAppendAfterOnce:true}});
 const result=h.saveTeacherImprovementPlan(base);
 assert.equal(result.status,"success");assert.equal(h.rows().length,2);assert.equal(h.rows()[1][0],result.data.planId);
});
test("reconcilia actualización persistida aunque se pierda ACK",()=>{
 const h=harness({rows:existing,sheetOptions:{failSetAfterOnce:true}});
 const result=h.saveTeacherImprovementPlan({...base,planId:"PLAN-A",objetivoMejora:"Objetivo actualizado"});
 assert.equal(result.status,"success");assert.equal(h.rows()[1][3],"Objetivo actualizado");
});
test("compensa fallo previo a escritura y conserva el plan",()=>{
 const h=harness({rows:existing,sheetOptions:{failSetBeforeOnce:true}});
 const result=h.saveTeacherImprovementPlan({...base,planId:"PLAN-A",objetivoMejora:"Objetivo actualizado"});
 assert.equal(result.status,"error");assert.equal(result.code,"IMPROVEMENT_PLAN_WRITE_FAILED");
 assert.equal(h.rows()[1][3],"Objetivo anterior");
});
test("expone fallo de auditoría posterior sin declarar auditoría confirmada",()=>{
 const h=harness({missingSheet:true,auditFails:true});
 const result=h.saveTeacherImprovementPlan(base);
 assert.equal(result.status,"success");assert.equal(result.auditCompletionRecorded,false);
});
