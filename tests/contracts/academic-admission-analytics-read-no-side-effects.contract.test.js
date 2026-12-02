"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function harness(options={}){const state={reads:[],creates:0};const ss={getSheetByName:name=>{state.reads.push(name);return options.sheet||null;}};
 const context={SPREADSHEET_ID:"SS-SYNTH",getAcademicAdmissionScopeContext_:()=>({authorized:options.authorized!==false,ss,scope:{institutionId:"INST-A",departmentIds:["DEP-A"]}}),
  getAuthorizedAdmissionRequestIds_:()=>new Set(options.allowedIds||["REQ-A"]),
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 vm.runInNewContext(extract("getAdmissionAnalyticsReport"),context);return{context,state};}
test("getAdmissionAnalyticsReport devuelve estructura vacía si falta SolicitudesAdmision sin crearla",()=>{
 const h=harness(),r=h.context.getAdmissionAnalyticsReport({anolectivo:"2026"});
 assert.equal(r.status,"success");assert.equal(r.totalSolicitudes,0);assert.deepEqual(Array.from(r.embudoPorGrado),[]);
 assert.deepEqual(h.state.reads,["SolicitudesAdmision"]);assert.equal(h.state.creates,0);
});
test("getAdmissionAnalyticsReport conserva el filtro por IDs autorizados y no crea hojas",()=>{
 const headers=["SolicitudID","FechaSolicitud","AnoLectivo","GradoSolicitado","Nombres","Apellidos","","","","","","EstadoSolicitud","","MotivoRechazo"];
 const allowed=["REQ-A","","2026","7","Ana","Lopez","","","","","","Convertida","",""];
 const denied=["REQ-B","","2026","8","Eva","Diaz","","","","","","Rechazada","","Motivo privado"];
 const h=harness({sheet:sheet([headers,allowed,denied]),allowedIds:["REQ-A"]}),r=h.context.getAdmissionAnalyticsReport({anolectivo:"2026"});
 assert.equal(r.status,"success");assert.equal(r.totalSolicitudes,1);assert.equal(r.desgloseEstado.Convertida,1);
 assert.equal(r.motivosRechazoMuestra.length,0);assert.equal(h.state.creates,0);
});
test("getAdmissionAnalyticsReport rechaza un alcance no autorizado antes de consultar hojas",()=>{
 const h=harness({authorized:false}),r=h.context.getAdmissionAnalyticsReport({anolectivo:"2026"});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SCOPE_DENIED");assert.deepEqual(h.state.reads,[]);assert.equal(h.state.creates,0);
});
