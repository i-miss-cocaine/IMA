"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),getLastRow:()=>data.length};}
function harness(options={}){
 const sheets=Object.assign({},options.sheets||{}),state={created:[]};
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{state.created.push(name);return(sheets[name]=sheet([]));}};
 const ctx={authorized:true,ss,scope:{authorized:true},actor:{authorized:true,userId:"STAFF-A",role:"Director"}};
 const context={
  getAcademicAdmissionScopeContext_:()=>ctx,
  getAuthorizedAdmissionRequestIds_:function(spreadsheet){const requestSheet=spreadsheet.getSheetByName("SolicitudesAdmision");const rows=requestSheet?requestSheet.getDataRange().getValues().slice(1):[];return new Set(rows.map(row=>String(row[0]||"").trim()).filter(Boolean));},
  assertAcademicAdmissionRequestScopeAccess_:()=>({authorized:true}),
  isAcademicAdmissionManagerRole_:()=>true,
  getOrCreateSheet:(spreadsheet,name)=>spreadsheet.getSheetByName(name)||spreadsheet.insertSheet(name),
  state
 };
 vm.runInNewContext(["getAdmissionInterviews","getAdmissionEvaluations","getWaitlist"].map(extract).join("\n"),context);
 context.ss=ss;context.sheets=sheets;return context;
}
test("la consulta de entrevistas devuelve lista vacía sin crear hoja ausente",()=>{
 const h=harness(),r=h.getAdmissionInterviews({solicitudId:"ADM-1"});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.interviews),[]);assert.deepEqual(h.state.created,[]);
});
test("la consulta de evaluaciones devuelve lista vacía sin crear hoja ausente",()=>{
 const h=harness(),r=h.getAdmissionEvaluations({solicitudId:"ADM-1"});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.evaluations),[]);assert.deepEqual(h.state.created,[]);
});
test("la consulta de lista de espera tolera ambas hojas ausentes sin crearlas",()=>{
 const h=harness(),r=h.getWaitlist({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.waitlist),[]);assert.deepEqual(h.state.created,[]);
});
test("las consultas conservan resultados existentes y filtran por solicitud autorizada",()=>{
 const h=harness({sheets:{
  EntrevistasAdmision:sheet([["EntrevistaID","SolicitudID","Fecha","Inicio","Fin","Evaluador","Lugar","Modalidad","Estado","Observaciones","Creacion"],["ENT-1","ADM-1","2026-12-01","09:00","10:00","STAFF-A","Sala 1","Presencial","Programada","","2026-11-01"]]),
  EvaluacionesAdmision:sheet([["EvaluacionID","SolicitudID","Tipo","Puntaje","Escala","Dictamen","Obligatoria","Evaluador","Rubrica","Observaciones","Fecha"],["EVA-1","ADM-1","Académica",90,"100","Aprobado",true,"STAFF-A","","","2026-11-01"]]),
  ListaEsperaAdmision:sheet([["EsperaID","SolicitudID","Ano","Grado","Posicion","Puntaje","Criterios","Estado","Expira","Justificacion","Ingreso","Actualizacion"],["ESP-1","ADM-1","2026","7",1,90,"{}","Pendiente","","","2026-11-01","2026-11-01"]]),
  SolicitudesAdmision:sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","Identificacion"],["ADM-1","2026-11-01","2026","7","Ana","Uno","ID-1"]])
 }});
 assert.equal(h.getAdmissionInterviews({solicitudId:"ADM-1"}).interviews.length,1);
 assert.equal(h.getAdmissionEvaluations({solicitudId:"ADM-1"}).evaluations.length,1);
 assert.equal(h.getWaitlist({}).waitlist[0].esperaId,"ESP-1");
 assert.deepEqual(h.state.created,[]);
});
