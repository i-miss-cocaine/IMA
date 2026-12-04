"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const headers=["ComprobanteID","Fecha","UserId","Alumno","CargoID","MontoReportado","MetodoPago","Referencia","ComprobanteUrl","Estado","Observaciones","AprobadoPor","SolicitudID","EvidenciaID","DriveFileID","NombreOriginal","EsVersionActual","EstadoIntegridad","SHA256","VersionNumero","SizeBytes","MimeType","FechaRecepcion","DecisionIntegrityWarning","DecisionHash","DecisionState","ComprobanteGrupoID","DecisionActor","DecisionDate"];
function makeSheet(options,state){
 const old=Array(headers.length).fill("");
 old[0]="CMP-OLD";old[2]="STU-1";old[9]="Observado";old[16]=true;old[18]="a".repeat(64);old[19]=1;old[26]="GRP-1";old[14]="FILE-OLD";
 const rows=[headers.slice(),old];
 return{
  getLastRow:()=>rows.length,getLastColumn:()=>headers.length,
  getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),
  getRange:(row,col,nr,nc)=>({setValues:values=>{
   if(options.failRestore&&row===2&&values[0][16]===true)throw Error("RESTORE_FAILED");
   for(let i=0;i<values.length;i++){while(rows.length<row+i)rows.push([]);for(let j=0;j<values[i].length;j++)rows[row-1+i][col-1+j]=values[i][j];}
  }}),
  appendRow:row=>{
   if(options.appendMode==="before")throw Error("APPEND_FAILED");
   rows.push(row.slice());
   if(options.appendMode==="after")throw Error("APPEND_ACK_LOST");
  },
  rows:()=>rows.map(row=>row.slice())
 };
}
function harness(options={}){
 const state={lockCalls:0,releases:0,fileTrashed:false,events:[]};
 const sheet=makeSheet(options,state),ss={getSheetByName:name=>name==="ComprobantesPago"?sheet:null};
 const actor={authorized:true,userId:"STU-1",role:"Estudiante"};
 const map={};headers.forEach((name,index)=>map[name]=index);
 const attachment={file:{getId:()=>"FILE-NEW",setTrashed:()=>{state.fileTrashed=true;}},fileId:"FILE-NEW",sha256:"b".repeat(64),sizeBytes:4,mimeType:"application/pdf",receivedAt:"2026-12-02T00:00:00.000Z"};
 const context={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>actor,
  assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
  validateRolePermission:()=>({authorized:true}),
  assertPaymentVoucherOwnerAccess_:()=>({authorized:true}),
  createPrivatePaymentAttachmentWithIntegrity_:()=>attachment,
  rollbackPrivatePaymentAttachment_:file=>file.setTrashed(true),
  SpreadsheetApp:{openById:()=>ss},
  getOrCreateSheet:()=>sheet,
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.lockAvailable!==false;},releaseLock:()=>{state.releases++;}})},
  revalidateAccountingIdentityAfterLock_:()=>actor,
  ensurePaymentVoucherEvidenceSchema_:()=>({sheet,map,headers}),
  Utilities:{getUuid:()=>"UUID-NEW-1"},
  logStructuredEvent:(...args)=>state.events.push(args),
  state,sheet,attachment
 };
 vm.runInNewContext(extract("uploadPaymentVoucher"),context);
 return context;
}
const payload={userId:"STU-1",fileData:"data:application/pdf;base64,QUJDRA==",fileName:"voucher.pdf",comprobanteGrupoId:"GRP-1",cargoId:"CHARGE-1",montoReportado:100,metodoPago:"Transferencia"};
test("uploadPaymentVoucher conserva la versión anterior si appendRow falla antes de persistir",()=>{
 const h=harness({appendMode:"before"});
 assert.throws(()=>h.uploadPaymentVoucher(payload),/APPEND_FAILED/);
 const rows=h.sheet.rows();
 assert.equal(rows.length,2);
 assert.equal(rows[1][9],"Observado");
 assert.equal(rows[1][16],true);
 assert.equal(h.state.fileTrashed,true);
 assert.equal(h.state.releases,1);
});
test("uploadPaymentVoucher reconcilia un append persistido aunque se pierda la respuesta",()=>{
 const h=harness({appendMode:"after"});
 const result=h.uploadPaymentVoucher(payload);
 const rows=h.sheet.rows();
 assert.equal(result.status,"success");
 assert.equal(rows.length,3);
 assert.equal(rows[1][9],"SUPERADA");
 assert.equal(rows[1][16],false);
 assert.equal(rows[2][0],result.comprobanteId);
 assert.equal(rows[2][14],"FILE-NEW");
 assert.equal(h.state.fileTrashed,false);
 assert.ok(h.state.events.some(event=>event[3]==="PAYMENT_VOUCHER_APPEND_ACK_LOST"));
 assert.equal(h.state.releases,1);
});
test("uploadPaymentVoucher informa rollback incompleto si no restaura la versión anterior",()=>{
 const h=harness({appendMode:"before",failRestore:true});
 assert.throws(()=>h.uploadPaymentVoucher(payload),/PAYMENT_VOUCHER_ROLLBACK_INCOMPLETE/);
 assert.equal(h.sheet.rows()[1][9],"SUPERADA");
 assert.equal(h.sheet.rows()[1][16],false);
 assert.equal(h.state.fileTrashed,true);
 assert.equal(h.state.releases,1);
});
test("uploadPaymentVoucher elimina el archivo temporal si no puede adquirir el lock",()=>{
 const h=harness({lockAvailable:false});
 assert.throws(()=>h.uploadPaymentVoucher(payload),/LOCK_TIMEOUT/);
 assert.equal(h.sheet.rows().length,2);
 assert.equal(h.sheet.rows()[1][9],"Observado");
 assert.equal(h.state.fileTrashed,true);
 assert.equal(h.state.releases,0);
});
