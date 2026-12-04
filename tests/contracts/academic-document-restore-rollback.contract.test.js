"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const docHeaders=["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileId","DriveUrl","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones","VersionDocumento","SHA256","HashSHA256","ImportBatchID","DocumentoReferenciaID"];
const historyHeaders=["VersionID","DocumentoID","NombreArchivo","DriveFileId","DriveUrl","FechaCreacion","ArchivadoPor","MotivoArchivado","FechaArchivado","VersionDocumento","SHA256","DocumentoReferenciaID"];
function makeSheet(headers,rows,options,kind){
 const data=[headers.slice(),...rows.map(row=>row.slice())];
 return{
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  getRange:(row,col,nr,nc)=>({setValues:values=>{
   if(kind==="documents"&&options.documentWriteMode==="before"&&values[0][5]==="FILE-HIST")throw Error("DOC_RESTORE_WRITE_FAILED");
   for(let i=0;i<values.length;i++){while(data.length<row+i)data.push([]);for(let j=0;j<values[i].length;j++)data[row-1+i][col-1+j]=values[i][j];}
   if(kind==="documents"&&options.documentWriteMode==="after"&&values[0][5]==="FILE-HIST")throw Error("DOC_RESTORE_ACK_LOST");
  }}),
  appendRow:row=>{if(kind==="history"&&options.historyAppendMode==="before")throw Error("HISTORY_APPEND_FAILED");data.push(row.slice());if(kind==="history"&&options.historyAppendMode==="after")throw Error("HISTORY_APPEND_ACK_LOST");},
  deleteRow:row=>{if(kind==="history"&&options.failHistoryDelete)throw Error("HISTORY_DELETE_FAILED");data.splice(row-1,1);},
  rows:()=>data.map(row=>row.slice())
 };
}
function harness(options={}){
 const current=Array(docHeaders.length).fill("");
 current[0]="DOC-1";current[1]="EXP-1";current[2]="SOL-1";current[3]="Identidad";current[4]="current.pdf";current[5]="FILE-CUR";current[7]=new Date("2026-06-01T00:00:00Z");current[9]="EnRevision";current[10]="STAFF-OLD";current[13]="2.0";current[14]="c".repeat(64);current[15]="c".repeat(64);
 const oldVersion=Array(historyHeaders.length).fill("");
 oldVersion[0]="VER-OLD";oldVersion[1]="DOC-1";oldVersion[2]="old-version.pdf";oldVersion[3]="FILE-HIST";oldVersion[5]=new Date("2026-01-01T00:00:00Z");oldVersion[9]="1.0";oldVersion[10]="a".repeat(64);
 const docs=makeSheet(docHeaders,[current],options,"documents"),history=makeSheet(historyHeaders,[oldVersion],options,"history");
 const state={lockCalls:0,releases:0,events:[]},actor={authorized:true,userId:"DIR-1",role:"Administrador"};
 const expediente=makeSheet(["ExpedienteID","PersonaID"],[["EXP-1","PER-1"]],options,"expedientes");
 const ss={getSheetByName:name=>name==="DocumentosEstudiante"?docs:name==="ExpedientesEstudiantes"?expediente:name==="HistorialVersionesDocumentos"?history:null};
 const context={
  SPREADSHEET_ID:"SS-1",getVerifiedAcademicIdentity_:()=>actor,assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  freshStudentDocumentRequestPayload_:payload=>Object.assign({},payload||{}),
  verifyDocumentIntegritySha256:(fileId,hash,fallbackName)=>({status:"success",verified:true,hashSHA256:hash,bytes:[1],fileName:String(fallbackName||"verified.pdf")}),
  SpreadsheetApp:{openById:()=>ss},
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.lockAvailable!==false;},releaseLock:()=>{state.releases++;}})},
  assertStudentDocumentScopeAccess_:()=>({authorized:true,accessType:"DEPARTMENT"}),
  ensureStudentDocumentSchema_:sheet=>sheet,ensureDocumentVersionHistorySchema_:sheet=>sheet,
  getOrCreateSheet:()=>history,getPrivateStudentDocumentFile_:(fileId,fallbackName)=>({fileName:fallbackName||"file.pdf"}),
  Utilities:{getUuid:()=>"UUID-NEW-1"},logStructuredEvent:(...args)=>state.events.push(args),
  state,docs,history
 };
 vm.runInNewContext(extract("restoreDocumentVersion"),context);return context;
}
const payload={documentoId:"DOC-1",versionId:"VER-OLD",motivo:"Corrección documental autorizada"};
test("restoreDocumentVersion restaura la fila previa y elimina historial si falla la escritura",()=>{
 const h=harness({documentWriteMode:"before"});
 assert.throws(()=>h.restoreDocumentVersion(payload),/DOC_RESTORE_WRITE_FAILED/);
 assert.equal(h.docs.rows()[1][4],"current.pdf");assert.equal(h.docs.rows()[1][5],"FILE-CUR");
 assert.equal(h.history.rows().length,2);assert.equal(h.state.releases,1);
});
test("restoreDocumentVersion reconcilia una escritura aplicada aunque setValues pierda el ACK",()=>{
 const h=harness({documentWriteMode:"after"}),result=h.restoreDocumentVersion(payload);
 assert.equal(result.status,"success");assert.equal(result.persistenciaRecuperada,true);
 assert.equal(h.docs.rows()[1][4],"old-version.pdf");assert.equal(h.docs.rows()[1][5],"FILE-HIST");
 assert.equal(h.docs.rows()[1][13],"1.0");assert.equal(h.history.rows().length,3);
});
test("restoreDocumentVersion elimina la fila de historial si appendRow falla después de persistir",()=>{
 const h=harness({historyAppendMode:"after"});
 assert.throws(()=>h.restoreDocumentVersion(payload),/HISTORY_APPEND_ACK_LOST/);
 assert.equal(h.docs.rows()[1][5],"FILE-CUR");assert.equal(h.history.rows().length,2);
});
test("restoreDocumentVersion informa rollback incompleto si no puede retirar el historial",()=>{
 const h=harness({documentWriteMode:"before",failHistoryDelete:true});
 assert.throws(()=>h.restoreDocumentVersion(payload),/DOCUMENT_RESTORE_ROLLBACK_INCOMPLETE/);
 assert.equal(h.docs.rows()[1][5],"FILE-CUR");assert.equal(h.history.rows().length,3);
});
test("restoreDocumentVersion no escribe si no puede adquirir el lock",()=>{
 const h=harness({lockAvailable:false}),result=h.restoreDocumentVersion(payload);
 assert.equal(result.status,"error");assert.equal(result.code,"DOCUMENT_RESTORE_LOCK_UNAVAILABLE");
 assert.equal(h.docs.rows()[1][5],"FILE-CUR");assert.equal(h.history.rows().length,2);assert.equal(h.state.releases,0);
});
