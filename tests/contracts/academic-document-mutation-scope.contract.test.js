"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){let data=rows.map(r=>r.slice());return{
 getLastRow:()=>data.length,getDataRange:()=>({getValues:()=>data.map(r=>r.slice())}),
 appendRow:r=>data.push(r.slice()),
 getRange:(row,col,nr,nc)=>({setValue:v=>{data[row-1][col-1]=v;},setValues:values=>{for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)data[row-1+i][col-1+j]=values[i][j];}}),
 rows:()=>data.map(r=>r.slice())};}
const exemptionHeaders=["ExencionID","ExpedienteID","SolicitudID","TipoDocumento","Motivo","OtorgadoPor","FechaOtorgamiento","FechaVencimientoExencion"];
const documentHeaders=["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileID","X","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones"];
function context(options={}){
 const state={requestAccessCalls:0,documentAccessCalls:0,lockCalls:0,releases:0};
 const exemptions=sheet(options.exemptions||[exemptionHeaders]);
 const docs=sheet(options.documents||[documentHeaders,["DOC-1","EXP-1","","Partida","partida.pdf","FILE-1","","2026-12-01","","Pendiente","","",""]]);
 const ss={getSheetByName:n=>n==="DocumentosEstudiante"?docs:n==="ExpedientesEstudiantes"?sheet([["ExpedienteID","PersonaID"],["EXP-1","P-1"]]):null};
 const actors=options.actors||[{id:"DIR-1",role:"Director"},{id:"DIR-1",role:"Director"}];
 const access=(p,kind)=>{const key=kind==="request"?"requestAccessCalls":"documentAccessCalls";state[key]++;const seq=kind==="request"?options.requestAccessSequence:options.documentAccessSequence;const result=seq?seq[Math.min(state[key]-1,seq.length-1)]:{authorized:true,accessType:"INSTITUTION"};const a=actors[Math.min(state.requestAccessCalls+state.documentAccessCalls-1,actors.length-1)];p._verifiedUserId=a.id;p._verifiedRole=a.role;return result;};
 return {SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1"}),getOrCreateSheet:(s,n)=>n==="ExencionesDocumentales"?exemptions:null,
  assertStudentRequestScopeAccess_:(p)=>access(p,"request"),assertStudentDocumentScopeAccess_:(p)=>access(p,"document"),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.locked!==false;},releaseLock:()=>{state.releases++;}})},
  Utilities:{getUuid:()=>"UUID-EXEMPT-1"},logStructuredEvent:()=>{},state,exemptions,docs};
}
test("grantDocumentExemption rechaza ownership fuera de ámbito antes de adquirir lock",()=>{
 const c=context({requestAccessSequence:[{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("grantDocumentExemption"),c);
 const r=c.grantDocumentExemption({expedienteId:"EXP-1",tipoDocumento:"Partida",motivo:"Motivo documentado"});
 assert.equal(r.status,"error");assert.equal(c.state.lockCalls,0);assert.equal(c.exemptions.rows().length,1);
});
test("grantDocumentExemption revalida ownership dentro del lock y no escribe si fue revocado",()=>{
 const c=context({requestAccessSequence:[{authorized:true,accessType:"INSTITUTION"},{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("grantDocumentExemption"),c);
 const r=c.grantDocumentExemption({expedienteId:"EXP-1",tipoDocumento:"Partida",motivo:"Motivo documentado"});
 assert.equal(r.status,"error");assert.equal(c.state.requestAccessCalls,2);assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
 assert.equal(c.exemptions.rows().length,1);
});
test("grantDocumentExemption registra una exención única con actor autenticado",()=>{
 const c=context();
 vm.runInNewContext(extract("grantDocumentExemption"),c);
 const r=c.grantDocumentExemption({expedienteId:"EXP-1",tipoDocumento:"Partida",motivo:"Motivo documentado"});
 assert.equal(r.status,"success");assert.equal(c.exemptions.rows().length,2);assert.equal(c.exemptions.rows()[1][5],"DIR-1");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("grantDocumentExemption no duplica una exención vigente",()=>{
 const c=context({exemptions:[exemptionHeaders,["EX-1","EXP-1","","Partida","Motivo","DIR-1",new Date(),"Indefinido"]]});
 vm.runInNewContext(extract("grantDocumentExemption"),c);
 const r=c.grantDocumentExemption({expedienteId:"EXP-1",tipoDocumento:"Partida",motivo:"Motivo documentado"});
 assert.equal(r.status,"error");assert.equal(r.code,"DOCUMENT_EXEMPTION_ALREADY_ACTIVE");assert.equal(c.exemptions.rows().length,2);
});
test("updateDocumentStatus deniega ownership antes de adquirir lock",()=>{
 const c=context({documentAccessSequence:[{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("updateDocumentStatus"),c);
 const r=c.updateDocumentStatus({documentoId:"DOC-1",nuevoEstado:"Aprobado"});
 assert.equal(r.status,"error");assert.equal(c.state.lockCalls,0);assert.equal(c.docs.rows()[1][9],"Pendiente");
});
test("updateDocumentStatus revalida ownership bajo lock antes de escribir",()=>{
 const c=context({documentAccessSequence:[{authorized:true,accessType:"INSTITUTION"},{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("updateDocumentStatus"),c);
 const r=c.updateDocumentStatus({documentoId:"DOC-1",nuevoEstado:"Aprobado"});
 assert.equal(r.status,"error");assert.equal(c.state.documentAccessCalls,2);assert.equal(c.state.releases,1);assert.equal(c.docs.rows()[1][9],"Pendiente");
});
test("updateDocumentStatus actualiza estado, actor y observaciones en una escritura de fila",()=>{
 const c=context();
 vm.runInNewContext(extract("updateDocumentStatus"),c);
 const r=c.updateDocumentStatus({documentoId:"DOC-1",nuevoEstado:"Aprobado",observaciones:"Revisado"});
 assert.equal(r.status,"success");assert.equal(c.docs.rows()[1][9],"Aprobado");assert.equal(c.docs.rows()[1][11],"DIR-1");assert.equal(c.docs.rows()[1][12],"Revisado");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("updateDocumentStatus rechaza estados no permitidos sin adquirir lock",()=>{
 const c=context();
 vm.runInNewContext(extract("updateDocumentStatus"),c);
 const r=c.updateDocumentStatus({documentoId:"DOC-1",nuevoEstado:"BORRADO"});
 assert.equal(r.status,"error");assert.equal(r.code,"DOCUMENT_STATUS_INVALID");assert.equal(c.state.lockCalls,0);
});
test("updateDocumentStatus rechaza cambio de identidad después del lock",()=>{
 const c=context({actors:[{id:"DIR-1",role:"Director"},{id:"DIR-2",role:"Director"}]});
 vm.runInNewContext(extract("updateDocumentStatus"),c);
 const r=c.updateDocumentStatus({documentoId:"DOC-1",nuevoEstado:"Aprobado"});
 assert.equal(r.status,"error");assert.equal(r.code,"SESSION_IDENTITY_CHANGED");assert.equal(c.state.releases,1);assert.equal(c.docs.rows()[1][9],"Pendiente");
});
