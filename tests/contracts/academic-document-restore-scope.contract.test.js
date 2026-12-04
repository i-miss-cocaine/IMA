"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){let data=rows.map(r=>r.slice());return{
 getDataRange:()=>({getValues:()=>data.map(r=>r.slice())}),getLastRow:()=>data.length,
 appendRow:r=>data.push(r.slice()),getRange:(row,col,nr,nc)=>({setValues:values=>{for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)data[row-1+i][col-1+j]=values[i][j];}}),rows:()=>data.map(r=>r.slice())};}
const docHeader=["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileID","X","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones","Version","Hash","SHA256","X","X"];
const verHeader=["VersionID","DocumentoID","NombreArchivo","DriveFileID","X","FechaCreacion","ArchivadoPor","Motivo","FechaArchivado","VersionDocumento","SHA256","DocumentoReferenciaID"];
function context(options={}){
 const state={accessCalls:0,identityCalls:0,lockCalls:0,releases:0,driveCalls:0};
 const docs=sheet(options.docs||[docHeader,["DOC-1","EXP-1","","PDF","current.pdf","CURRENT-FILE","","2026-12-01","","Aprobado","","DIR-1","","v2","a".repeat(64),"a".repeat(64),"",""]]);
 const versions=sheet(options.versions||[verHeader,["VER-TARGET","DOC-1","old.pdf","TARGET-FILE","","2026-11-01","DIR-1","","2026-11-02","v1","b".repeat(64)]]);
 const exp=sheet([["ExpedienteID","PersonaID"],["EXP-1","P-1"]]);
 const ss={getSheetByName:n=>n==="DocumentosEstudiante"?docs:n==="ExpedientesEstudiantes"?exp:n==="HistorialVersionesDocumentos"?versions:null};
 const actors=options.actors||[{authorized:true,userId:"DIR-1",role:"Director"},{authorized:true,userId:"DIR-1",role:"Director"}];
 return {SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>ss},LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.locked!==false;},releaseLock:()=>{state.releases++;}})},
  getVerifiedAcademicIdentity_:()=>{state.identityCalls++;return actors[Math.min(state.identityCalls-1,actors.length-1)];},assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  freshStudentDocumentRequestPayload_:payload=>Object.assign({},payload||{}),
  verifyDocumentIntegritySha256:(fileId,hash,fallbackName)=>{state.driveCalls++;return{status:"success",verified:true,hashSHA256:hash,bytes:[1],fileName:String(fallbackName||"restored.pdf")};},
  assertStudentDocumentScopeAccess_:()=>{state.accessCalls++;return options.accessSequence?options.accessSequence[Math.min(state.accessCalls-1,options.accessSequence.length-1)]:{authorized:true,accessType:"INSTITUTION"};},
  ensureStudentDocumentSchema_:s=>s,ensureDocumentVersionHistorySchema_:s=>s,getOrCreateSheet:(s,n)=>n==="HistorialVersionesDocumentos"?versions:null,
  getPrivateStudentDocumentFile_:(id,name)=>{state.driveCalls++;return{fileName:String(name||"restored.pdf")};},
  Utilities:{getUuid:()=>"12345678-1234-1234-1234-123456789012"},logStructuredEvent:()=>{},
  state,docs,versions};
}
test("restoreDocumentVersion rechaza ownership antes de adquirir lock o acceder a Drive",()=>{
 const c=context({accessSequence:[{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("restoreDocumentVersion"),c);
 const r=c.restoreDocumentVersion({documentoId:"DOC-1",versionId:"VER-TARGET"});
 assert.equal(r.status,"error");assert.equal(c.state.lockCalls,0);assert.equal(c.state.driveCalls,0);
});
test("restoreDocumentVersion revalida ownership bajo lock y cancela si fue revocado",()=>{
 const c=context({accessSequence:[{authorized:true,accessType:"INSTITUTION"},{authorized:false,code:"RESOURCE_SCOPE_DENIED"}]});
 vm.runInNewContext(extract("restoreDocumentVersion"),c);
 const r=c.restoreDocumentVersion({documentoId:"DOC-1",versionId:"VER-TARGET"});
 assert.equal(r.status,"error");assert.equal(c.state.accessCalls,2);assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);assert.equal(c.state.driveCalls,0);
});
test("restoreDocumentVersion rechaza cambio de identidad bajo lock",()=>{
 const c=context({actors:[{authorized:true,userId:"DIR-1",role:"Director"},{authorized:true,userId:"DIR-2",role:"Director"}]});
 vm.runInNewContext(extract("restoreDocumentVersion"),c);
 const r=c.restoreDocumentVersion({documentoId:"DOC-1",versionId:"VER-TARGET"});
 assert.equal(r.status,"error");assert.equal(r.code,"SESSION_IDENTITY_CHANGED");assert.equal(c.state.releases,1);assert.equal(c.state.driveCalls,0);
});
test("restoreDocumentVersion restaura solo la versión verificada y conserva historial",()=>{
 const c=context();
 vm.runInNewContext(extract("restoreDocumentVersion"),c);
 const r=c.restoreDocumentVersion({documentoId:"DOC-1",versionId:"VER-TARGET",motivo:"Corrección autorizada"});
 assert.equal(r.status,"success");assert.equal(c.docs.rows()[1][4],"old.pdf");assert.equal(c.docs.rows()[1][5],"TARGET-FILE");
 assert.equal(c.versions.rows().length,3);assert.equal(c.versions.rows()[2][3],"CURRENT-FILE");assert.equal(c.state.releases,1);
});
