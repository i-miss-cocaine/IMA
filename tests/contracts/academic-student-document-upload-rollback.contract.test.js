"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const docHeaders=["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileId","DriveUrl","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones","VersionDocumento","SHA256","HashSHA256","ImportBatchID","DocumentoReferenciaID"];
const historyHeaders=["VersionID","DocumentoID","NombreArchivo","DriveFileId","DriveUrl","FechaCreacion","ArchivadoPor","MotivoArchivado","FechaArchivado","VersionDocumento","SHA256","DocumentoReferenciaID"];
function makeSheet(headers,rows,options,kind){
 const data=[headers.slice(),...rows.map(row=>row.slice())];
 return{
  getLastRow:()=>data.length,getLastColumn:()=>headers.length,
  getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
  getRange:(row,col,nr,nc)=>({setValue:value=>{data[row-1][col-1]=value;},setValues:values=>{
   if(kind==="documents"&&options.documentWriteMode==="before"&&values[0][5]==="FILE-NEW")throw Error("DOC_ROW_WRITE_FAILED");
   if(kind==="documents"&&options.failDocumentRestore&&values[0][5]==="FILE-OLD")throw Error("DOC_ROW_RESTORE_FAILED");
   for(let i=0;i<values.length;i++){while(data.length<row+i)data.push([]);for(let j=0;j<values[i].length;j++)data[row-1+i][col-1+j]=values[i][j];}
   if(kind==="documents"&&options.documentWriteMode==="after"&&values[0][5]==="FILE-NEW")throw Error("DOC_ROW_ACK_LOST");
  }}),
  appendRow:row=>{
   if(kind==="history"&&options.historyAppendMode==="before")throw Error("HISTORY_APPEND_FAILED");
   if(kind==="documents"&&options.documentAppendMode==="before")throw Error("DOC_APPEND_FAILED");
   data.push(row.slice());
   if(kind==="history"&&options.historyAppendMode==="after")throw Error("HISTORY_APPEND_ACK_LOST");
   if(kind==="documents"&&options.documentAppendMode==="after")throw Error("DOC_APPEND_ACK_LOST");
  },
  deleteRow:row=>{if(kind==="history"&&options.failHistoryDelete)throw Error("HISTORY_DELETE_FAILED");data.splice(row-1,1);},
  rows:()=>data.map(row=>row.slice())
 };
}
function harness(options={}){
 const old=Array(docHeaders.length).fill("");
 old[0]="DOC-1";old[1]="EXP-1";old[2]="SOL-1";old[3]="Identidad";old[4]="old.pdf";old[5]="FILE-OLD";old[7]=new Date("2026-01-01T00:00:00Z");old[9]="Aprobado";old[10]="STAFF-OLD";old[13]="1.0";old[14]="b".repeat(64);old[15]="b".repeat(64);
 const documents=makeSheet(docHeaders,[old],options,"documents"),history=makeSheet(historyHeaders,[],options,"history");
 const state={lockCalls:0,releases:0,fileTrashed:false,events:[]};
 const file={getId:()=>"FILE-NEW",getName:()=>"new.pdf",getMimeType:()=>"application/pdf",isTrashed:()=>false,getBlob:()=>({getBytes:()=>[1,2,3],getContentType:()=>"application/pdf"}),setSharing:()=>{},getSharingAccess:()=>"PRIVATE",setTrashed:()=>{state.fileTrashed=true;}};
 const oldFile={getId:()=>"FILE-OLD",getName:()=>"old.pdf",getMimeType:()=>"application/pdf",isTrashed:()=>false,
  getSharingAccess:()=>"PRIVATE",getBlob:()=>({getBytes:()=>[9,8,7],getContentType:()=>"application/pdf"})};
 const folder={createFile:()=>file},actor={authorized:true,userId:"STAFF-1",role:"Secretaría"};
 const ss={getSheetByName:name=>name==="DocumentosEstudiante"?documents:name==="HistorialVersionesDocumentos"?history:null};
 const context={
  SPREADSHEET_ID:"SS-1",computeDocumentSHA256:()=>"a".repeat(64),
  freshStudentDocumentRequestPayload_:payload=>Object.assign({},payload||{}),
  getStudentDocumentDuplicatePolicy_:()=>"RECHAZAR_DUPLICADO_EXACTO",findStudentDocumentHashMatches_:()=>[],
  verifyDocumentIntegritySha256:(fileId,hash)=>({status:"success",verified:true,hashSHA256:hash,bytes:[1],fileName:"document.pdf"}),
  assertStudentRequestScopeAccess_:()=>({authorized:true}),getVerifiedAcademicIdentity_:()=>actor,assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  SpreadsheetApp:{openById:()=>ss},DriveApp:{Access:{PRIVATE:"PRIVATE"},Permission:{NONE:"NONE"},getFileById:id=>id==="FILE-OLD"?oldFile:file},
  Utilities:{DigestAlgorithm:{SHA_256:"SHA_256"},base64Decode:()=>[1,2,3],newBlob:(bytes,mime,name)=>({bytes,mime,name}),getUuid:()=>"UUID-NEW-1",
  computeDigest:(algorithm,bytes)=>Array(32).fill(bytes[0]===9?0xBB:0xAA)},
  getOrCreatePrivateStudentDocumentFolder_:()=>folder,
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.lockAvailable!==false;},releaseLock:()=>{state.releases++;}})},
  getOrCreateSheet:(sheetSs,name)=>name==="DocumentosEstudiante"?documents:history,
  freshStudentDocumentRequestPayload_:payload=>Object.assign({},payload||{}),
  absenceInstitutionalPolicyValue_:(sheet,key,allowed,defaultValue)=>defaultValue,
  ensureStudentDocumentSchema_:sheet=>sheet,ensureDocumentVersionHistorySchema_:sheet=>sheet,
  nextStudentDocumentVersion_:()=> "2.0",generateInstitutionalId:()=>({generatedId:"DOC-NEW"}),
  rollbackPrivateStudentDocumentFile_:()=>{state.fileTrashed=true;},logStructuredEvent:(...args)=>state.events.push(args),
  state,documents,history,file
 };
 const helpers=["computeDocumentSHA256","freshStudentDocumentRequestPayload_","getStudentDocumentDuplicatePolicy_",
  "findStudentDocumentHashMatches_","verifyDocumentIntegritySha256","getPrivateStudentDocumentFile_"];
 vm.runInNewContext(helpers.map(extract).join(String.fromCharCode(10))+String.fromCharCode(10)+extract("uploadStudentDocument"),context);return context;
}
const existingPayload={expedienteId:"EXP-1",solicitudId:"SOL-1",tipoDocumento:"Identidad",fileName:"new.pdf",fileData:"data:application/pdf;base64,QUJD",fechaVencimiento:"",observaciones:"reemplazo"};
test("uploadStudentDocument restaura la fila previa y elimina historial si falla la escritura de la nueva versión",()=>{
 const h=harness({documentWriteMode:"before"});
 assert.throws(()=>h.uploadStudentDocument(existingPayload),/DOC_ROW_WRITE_FAILED/);
 assert.equal(h.documents.rows()[1][4],"old.pdf");assert.equal(h.documents.rows()[1][5],"FILE-OLD");assert.equal(h.documents.rows()[1][9],"Aprobado");
 assert.equal(h.history.rows().length,1);assert.equal(h.state.fileTrashed,true);assert.equal(h.state.releases,1);
});
test("uploadStudentDocument reconcilia una actualización aplicada aunque setValues pierda el ACK",()=>{
 const h=harness({documentWriteMode:"after"}),result=h.uploadStudentDocument(existingPayload);
 assert.equal(result.status,"success");assert.equal(result.persistenciaRecuperada,true);
 assert.equal(h.documents.rows()[1][4],"new.pdf");assert.equal(h.documents.rows()[1][5],"FILE-NEW");
 assert.equal(h.history.rows().length,2);assert.equal(h.state.fileTrashed,false);
});
test("uploadStudentDocument elimina el registro de historial si su append falla después de persistir",()=>{
 const h=harness({historyAppendMode:"after"});
 assert.throws(()=>h.uploadStudentDocument(existingPayload),/HISTORY_APPEND_ACK_LOST/);
 assert.equal(h.documents.rows()[1][5],"FILE-OLD");assert.equal(h.history.rows().length,1);assert.equal(h.state.fileTrashed,true);
});
test("uploadStudentDocument conserva el archivo y reporta rollback incompleto si no puede limpiar historial",()=>{
 const h=harness({documentWriteMode:"before",failHistoryDelete:true});
 assert.throws(()=>h.uploadStudentDocument(existingPayload),/STUDENT_DOCUMENT_ROLLBACK_INCOMPLETE/);
 assert.equal(h.documents.rows()[1][5],"FILE-OLD");assert.equal(h.history.rows().length,2);assert.equal(h.state.fileTrashed,false);
});
test("uploadStudentDocument reconcilia un alta nueva cuyo append quedó persistido",()=>{
 const h=harness({documentAppendMode:"after"}),result=h.uploadStudentDocument(Object.assign({},existingPayload,{expedienteId:"EXP-NEW",solicitudId:"SOL-NEW",tipoDocumento:"Nacimiento"}));
 assert.equal(result.status,"success");assert.equal(result.persistenciaRecuperada,true);
 assert.equal(h.documents.rows().length,3);assert.equal(h.documents.rows()[2][0],"DOC-NEW");assert.equal(h.documents.rows()[2][5],"FILE-NEW");
 assert.equal(h.state.fileTrashed,false);
});
test("uploadStudentDocument retira el archivo si el append de alta falla antes de persistir",()=>{
 const h=harness({documentAppendMode:"before"});
 assert.throws(()=>h.uploadStudentDocument(Object.assign({},existingPayload,{expedienteId:"EXP-NEW",solicitudId:"SOL-NEW",tipoDocumento:"Nacimiento"})),/DOC_APPEND_FAILED/);
 assert.equal(h.documents.rows().length,2);assert.equal(h.state.fileTrashed,true);
});
