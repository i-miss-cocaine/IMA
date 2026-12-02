"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const sessionRows=[["SesionID","HorarioID","OfertaID","Fecha","Estado","DocenteUserId","Motivo","RegistradoPor","FechaRegistro"],
 ["S-1","H-1","O-A","2026-12-01","Cancelada","TEACHER-A","Reason A","STAFF-A","2026-12-01"],
 ["S-2","H-2","O-B","2026-12-01","Cancelada","TEACHER-A","Reason B","STAFF-B","2026-12-01"],
 ["S-3","H-3","O-A","2026-12-02","Impartida","TEACHER-B","","STAFF-A","2026-12-02"],
 ["S-4","H-4","O-A","2026-12-03","Cancelada","TEACHER-B","Reason C","STAFF-A","2026-12-03"]];
function harness(options={}){const state={reads:[],creates:0};const sessionSheet=options.missing?null:sheet(sessionRows);
 const ss={getSheetByName:name=>{state.reads.push(name);return name==="SesionesClaseImpartidas"?sessionSheet:null;}};
 const actor={authorized:options.identity!==false,userId:options.userId||"TEACHER-A",role:options.role||"Profesor"};
 const scope=options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false};
 const offerIndex={authorized:true,offers:[{ofertaId:"O-A",departmentId:"DEP-A"},{ofertaId:"O-B",departmentId:"DEP-B"}]};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>actor,getVerifiedAcademicDepartmentScope_:()=>scope,
  getAcademicOfferDepartmentIndex_:()=>offerIndex,getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 vm.runInNewContext([extract("getVerifiedTeachingSessionReadScope_"),extract("getPendingSessionRecoveries"),extract("getTeachingHoursSummary")].join("\n"),context);
 return{context,state};}
test("Profesor solo consulta sus propias recuperaciones y ofertas de su departamento",()=>{
 const h=harness(),r=h.context.getPendingSessionRecoveries({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data).map(x=>x.sesionId),["S-1"]);assert.equal(h.state.creates,0);
});
test("Profesor no puede consultar sesiones de otro docente ni ofertas fuera de su ámbito",()=>{
 const h=harness(),other=h.context.getTeachingHoursSummary({docenteUserId:"TEACHER-B"});
 assert.equal(other.status,"error");assert.equal(other.code,"RESOURCE_SCOPE_DENIED");
 const outOfArea=h.context.getPendingSessionRecoveries({ofertaId:"O-B"});
 assert.equal(outOfArea.status,"error");assert.equal(outOfArea.code,"RESOURCE_SCOPE_DENIED");assert.equal(h.state.creates,0);
});
test("Dirección con alcance departamental ve solo sesiones de ofertas de sus departamentos",()=>{
 const h=harness({role:"Secretaria",userId:"STAFF-A",scope:{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false}});
 const r=h.context.getTeachingHoursSummary({docenteUserId:"TEACHER-A"});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data.sesiones).map(x=>x.sesionId),["S-1"]);
});
test("alcance institucional puede consultar todas las ofertas autorizadas sin filtrar por departamento",()=>{
 const h=harness({role:"Director",userId:"DIR-A",scope:{authorized:true,institutionId:"INST-A",departmentIds:[],institutionWide:true}});
 const r=h.context.getTeachingHoursSummary({docenteUserId:"TEACHER-A"});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data.sesiones).map(x=>x.sesionId),["S-1","S-2"]);
});
test("hoja de sesiones ausente produce respuestas vacías sin crear estructura",()=>{
 const h=harness({missing:true}),a=h.context.getPendingSessionRecoveries({}),b=h.context.getTeachingHoursSummary({});
 assert.equal(a.status,"success");assert.deepEqual(Array.from(a.data),[]);
 assert.equal(b.status,"success");assert.equal(b.data.totalSesionesRegistradas,0);assert.equal(h.state.creates,0);
});
test("identidad no verificada falla cerrada antes de consultar la hoja",()=>{
 const h=harness({identity:false}),r=h.context.getPendingSessionRecoveries({});
 assert.equal(r.status,"error");assert.deepEqual(h.state.reads,[]);assert.equal(h.state.creates,0);
});
