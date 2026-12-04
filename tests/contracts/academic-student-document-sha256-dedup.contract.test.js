"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,"../..");
const academic=fs.readFileSync(path.join(root,"backend/academic-service/Code.gs"),"utf8");
const user=fs.readFileSync(path.join(root,"backend/user-service/Code.gs"),"utf8");
function extractFunction(source,name){
 const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"missing "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const DOC_HEADERS=["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileId","DriveUrl","FechaSubida","FechaVencimiento","Estado","SubidoPor","RevisadoPor","Observaciones","VersionDocumento","SHA256","HashSHA256","ImportBatchID","DocumentoReferenciaID"];
const HIST_HEADERS=["VersionID","DocumentoID","NombreArchivo","DriveFileId","DriveUrl","FechaCreacion","ArchivadoPor","MotivoArchivado","FechaArchivado","VersionDocumento","SHA256","DocumentoReferenciaID"];
const signed=b=>Array.from(b).map(x=>x>127?x-256:x);
function blob(bytes,mime,name){const data=Buffer.from(bytes);return{getBytes:()=>signed(data),getContentType:()=>mime||"application/pdf",getName:()=>name||"documento.pdf"};}
function file(id,bytes,name){let access="PRIVATE";const b=blob(bytes,"application/pdf",name);return{
 getId:()=>id,getName:()=>name||"documento.pdf",getMimeType:()=>"application/pdf",getBlob:()=>b,
 getSharingAccess:()=>access,setSharing:value=>{access=value;},isTrashed:()=>false
};}
function sheet(initial){const rows=initial.map(r=>r.slice());return{
 getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),appendRow:r=>rows.push(r.slice()),
 deleteRow:n=>rows.splice(n-1,1),getRange:(n,c,rc,cc)=>({setValues:values=>{for(let i=0;i<values.length;i++)rows[n-1+i]=values[i].slice(0,cc);}}),
 _rows:()=>rows
};}
function row(v){const r=Array(18).fill("");r[0]=v.id;r[1]=v.exp;r[2]=v.sol;r[3]=v.type;r[4]=v.name||"doc.pdf";r[5]=v.file;
 r[7]=new Date("2026-01-01T00:00:00Z");r[9]="EnRevision";r[10]="OLD";r[13]="1.0";r[14]=v.hash||"";r[15]=v.hash||"";r[16]=v.batch||"";r[17]=v.ref||"";return r;}
function harness(opts){
 opts=opts||{};const files=Object.assign({},opts.files||{});let created=0,scopeCalls=0,uuid=0;
 const docs=sheet([DOC_HEADERS].concat(opts.rows||[])),hist=sheet([HIST_HEADERS].concat(opts.history||[])),exp=sheet([["ExpedienteID"]]);
 const ss={getSheetByName:n=>({DocumentosEstudiante:docs,HistorialVersionesDocumentos:hist,ExpedientesEstudiantes:exp}[n]||null)};
 const Utilities={DigestAlgorithm:{SHA_256:"SHA_256"},base64Decode:v=>signed(Buffer.from(v,"base64")),
  computeDigest:(a,b)=>signed(crypto.createHash("sha256").update(Buffer.from(b)).digest()),
  newBlob:(b,m,n)=>blob(b,m,n),getUuid:()=>"00000000-0000-0000-0000-"+String(++uuid).padStart(12,"0")};
 const folder={createFile:b=>{created++;const id="NEW-"+created;const f=file(id,b.getBytes(),b.getName());files[id]=f;return f;}};
 const DriveApp={Access:{PRIVATE:"PRIVATE"},Permission:{NONE:"NONE"},getFileById:id=>{if(!files[id])throw Error("DOCUMENT_FILE_UNAVAILABLE");return files[id];}};
 const scope=()=>{scopeCalls++;return opts.revoke&&scopeCalls>1?{authorized:false}:{authorized:true,departmentId:"D1",accessType:"DEPARTMENT"};};
 const src=[
  extractFunction(academic,"computeDocumentSHA256"),extractFunction(academic,"freshStudentDocumentRequestPayload_"),
  extractFunction(academic,"getStudentDocumentDuplicatePolicy_"),extractFunction(academic,"findStudentDocumentHashMatches_"),
  extractFunction(academic,"verifyDocumentIntegritySha256"),extractFunction(academic,"getPrivateStudentDocumentFile_"),
  'function assertDocumentOperationPermission_(){return {authorized:true,decision:{source:"TEST_STUB"}};}',
  extractFunction(academic,"uploadStudentDocument")
 ].join("\n");
 const factory=new Function("SpreadsheetApp","SPREADSHEET_ID","LockService","Utilities","DriveApp","getOrCreateSheet",
  "ensureStudentDocumentSchema_","ensureDocumentVersionHistorySchema_","getOrCreatePrivateStudentDocumentFolder_",
  "assertStudentRequestScopeAccess_","getVerifiedAcademicIdentity_","assertStudentDocumentScopeAccess_",
  "absenceInstitutionalPolicyValue_","nextStudentDocumentVersion_","generateInstitutionalId","logStructuredEvent",
  "rollbackPrivateStudentDocumentFile_","require",src+"\nreturn {uploadStudentDocument,verifyDocumentIntegritySha256};");
 const api=factory({openById:()=>ss},"TEST",{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},Utilities,DriveApp,
  (s,n)=>s.getSheetByName(n),s=>s,s=>s,()=>folder,scope,
  ()=>({authorized:true,userId:"U1",role:"Administrador"}),()=>({authorized:true}),
  (ss,key,allowed,def)=>opts.policy||def,()=>"2.0",()=>({generatedId:"DOC-NEW"}),()=>{},f=>{delete files[f.getId()];},require);
 api.docs=docs;api.hist=hist;api.created=()=>created;api.scopeCalls=()=>scopeCalls;api.files=files;return api;
}
test("computeDocumentSHA256 usa bytes binarios reales",()=>{
 const fn=new Function("Utilities","require",extractFunction(academic,"computeDocumentSHA256")+";return computeDocumentSHA256;")({
  DigestAlgorithm:{SHA_256:"SHA_256"},computeDigest:(a,b)=>signed(crypto.createHash("sha256").update(Buffer.from(b)).digest()),
  base64Decode:v=>signed(Buffer.from(v,"base64"))
 },require);
 const b=Buffer.from([0,1,127,128,200,255]),h=crypto.createHash("sha256").update(b).digest("hex");
 assert.equal(fn(signed(b)),h);assert.equal(fn(blob(b)),h);assert.equal(fn("data:application/pdf;base64,"+b.toString("base64")),h);
});
test("la política usa ConfiguracionInstitucional y rechaza por defecto",()=>{
 let got;const fn=new Function("absenceInstitutionalPolicyValue_",extractFunction(academic,"getStudentDocumentDuplicatePolicy_")+";return getStudentDocumentDuplicatePolicy_;")(
  (ss,key,values,def)=>{got={key,values,def};return def;});
 assert.equal(fn({}),"RECHAZAR_DUPLICADO_EXACTO");
 assert.deepEqual(got,{key:"POLITICA_DUPLICADOS_DOCUMENTALES",values:["RECHAZAR_DUPLICADO_EXACTO","CREAR_ENLACE_REFERENCIA_SIN_DUPLICAR_ARCHIVO"],def:"RECHAZAR_DUPLICADO_EXACTO"});
});
test("el índice compara hashes en documentos activos e historial",()=>{
 const fn=new Function(extractFunction(academic,"findStudentDocumentHashMatches_")+";return findStudentDocumentHashMatches_;")(),h="a".repeat(64);
 const result=fn([DOC_HEADERS,row({id:"D1",exp:"E1",sol:"S1",type:"ID",file:"F1",hash:h})],
  [HIST_HEADERS,["V1","D2","old.pdf","F2","","","","","","1.0",h]],h.toUpperCase());
 assert.equal(result.length,2);assert.deepEqual(result.map(x=>x.sourceType),["CURRENT","HISTORY"]);
});
test("la política RECHAZAR bloquea duplicado de otro expediente sin crear archivo",()=>{
 const b=Buffer.from("same"),h=crypto.createHash("sha256").update(b).digest("hex"),api=harness({
  policy:"RECHAZAR_DUPLICADO_EXACTO",files:{F1:file("F1",b,"id.pdf")},
  rows:[row({id:"D1",exp:"E1",sol:"S1",type:"ID",file:"F1",hash:h,batch:"OLD"})]});
 const r=api.uploadStudentDocument({expedienteId:"E2",solicitudId:"S2",tipoDocumento:"ID",fileName:"id.pdf",fileData:b.toString("base64"),importBatchId:"NEW"});
 assert.equal(r.code,"DOCUMENT_DUPLICATE_EXACT");assert.equal(api.created(),0);assert.equal(api.docs._rows().length,2);
});
test("la política de referencia reutiliza el DriveFileId y no crea una copia",()=>{
 const b=Buffer.from("same"),h=crypto.createHash("sha256").update(b).digest("hex"),api=harness({
  policy:"CREAR_ENLACE_REFERENCIA_SIN_DUPLICAR_ARCHIVO",files:{F1:file("F1",b,"id.pdf")},
  rows:[row({id:"D1",exp:"E1",sol:"S1",type:"ID",file:"F1",hash:h})]});
 const r=api.uploadStudentDocument({expedienteId:"E2",solicitudId:"S2",tipoDocumento:"ID",fileName:"copy.pdf",fileData:b.toString("base64")});
 assert.equal(r.status,"success");assert.equal(r.duplicateType,"REFERENCIA_SIN_COPIA");assert.equal(r.documentoReferenciaId,"D1");
 assert.equal(api.created(),0);const linked=api.docs._rows()[2];assert.equal(linked[5],"F1");assert.equal(linked[15],h);assert.equal(linked[17],"D1");
});
test("una carga nueva almacena HashSHA256 y verifica el archivo físico",()=>{
 const b=Buffer.from("new"),h=crypto.createHash("sha256").update(b).digest("hex"),api=harness({});
 const r=api.uploadStudentDocument({expedienteId:"E1",solicitudId:"S1",tipoDocumento:"ID",fileName:"id.pdf",fileData:b.toString("base64"),importBatchId:"B1"});
 assert.equal(r.status,"success");assert.equal(r.hashSHA256,h);assert.equal(api.created(),1);
 const saved=api.docs._rows()[1];assert.equal(saved[14],h);assert.equal(saved[15],h);assert.equal(saved[16],"B1");
});
test("la carga revalida alcance tras adquirir el lock",()=>{
 const b=Buffer.from("new"),api=harness({revoke:true});
 const r=api.uploadStudentDocument({expedienteId:"E1",solicitudId:"S1",tipoDocumento:"ID",fileName:"id.pdf",fileData:b.toString("base64")});
 assert.equal(r.code,"STUDENT_DOCUMENT_SCOPE_CHANGED");assert.equal(api.scopeCalls(),2);assert.equal(api.created(),0);
});
test("descarga verifica SHA256 antes de entregar Base64 y restore verifica versiones",()=>{
 const getter=extractFunction(academic,"getStudentDocumentFile_");
 assert.ok(getter.indexOf("verifyDocumentIntegritySha256")>=0);
 assert.ok(getter.indexOf("verifyDocumentIntegritySha256")<getter.indexOf("Utilities.base64Encode"));
 assert.match(getter,/operation === "VERIFY"/);
 assert.match(extractFunction(academic,"verifyDocumentIntegritySha256"),/DOCUMENT_HASH_MISSING/);
 const restore=extractFunction(academic,"restoreDocumentVersion");
 assert.match(restore,/verifyDocumentIntegritySha256\(targetVer\[3\]/);assert.match(restore,/verifyDocumentIntegritySha256\(currentFileId/);
});
test("InventarioDocumentalLegado calcula HashSHA256 y rechaza duplicados exactos",()=>{
 const fn=new Function("Utilities",extractFunction(user,"computeLegacyInventoryHashSHA256_")+";return computeLegacyInventoryHashSHA256_;")({
  DigestAlgorithm:{SHA_256:"SHA_256"},base64Decode:v=>signed(Buffer.from(v,"base64")),
  computeDigest:(a,b)=>signed(crypto.createHash("sha256").update(Buffer.from(b)).digest())});
 const b=Buffer.from("legacy"),h=crypto.createHash("sha256").update(b).digest("hex");
 assert.equal(fn(b.toString("base64")),h);
 const register=extractFunction(user,"registerLegacyDocumentInventory");assert.match(register,/HashSHA256/);assert.match(register,/LEGACY_DOCUMENT_HASH_DUPLICATE/);
});


test("reconcileDocumentStorageIntegrity verifica el DriveFileId y el SHA-256 registrado",()=>{
 const hash="c".repeat(64),documentRow=row({id:"DOC-REC",exp:"EXP-1",sol:"",type:"Identidad",file:"FILE-1",hash});
 const docs=sheet([DOC_HEADERS,documentRow]),exp=sheet([["ExpedienteID","PersonaID"],["EXP-1","P-1"]]);
 const ss={getSheetByName:name=>name==="DocumentosEstudiante"?docs:name==="ExpedientesEstudiantes"?exp:null};
 const calls=[];
 const fn=extractFunction(academic,"reconcileDocumentStorageIntegrity");
 const reconcile=new Function("SpreadsheetApp","SPREADSHEET_ID","getVerifiedAcademicIdentity_","getVerifiedAcademicDepartmentScope_",
  "assertResourceOwnershipForScope_","extractDriveFileId","getPrivateStudentDocumentFile_","verifyDocumentIntegritySha256","logStructuredEvent",
  fn+";return reconcileDocumentStorageIntegrity;")(
   {openById:()=>ss},"SS",()=>({authorized:true,userId:"DIR-1",role:"Director"}),()=>({authorized:true}),
   ()=>({authorized:true}),()=>"",()=>({file:{}}),(fileId,expectedHash,fileName,documentId)=>{
    calls.push({fileId,expectedHash,fileName,documentId});return{status:"success",verified:true,hashSHA256:expectedHash};
   },()=>{}
  );
 const result=reconcile({});
 assert.equal(result.status,"success");
 assert.equal(result.validDocumentFiles,1);
 assert.equal(result.hashVerifiedCount,1);
 assert.equal(result.accessibleDocumentFiles,1);
 assert.deepEqual(calls,[{fileId:"FILE-1",expectedHash:hash,fileName:"doc.pdf",documentId:"DOC-REC"}]);
});

test("reconcileDocumentStorageIntegrity distingue hash discrepante y hash histórico ausente",()=>{
 const hash="d".repeat(64);
 const mismatched=row({id:"DOC-BAD",exp:"EXP-1",sol:"",type:"Identidad",file:"FILE-BAD",hash});
 const legacy=row({id:"DOC-LEGACY",exp:"EXP-1",sol:"",type:"Identidad",file:"FILE-LEGACY",hash:""});
 const docs=sheet([DOC_HEADERS,mismatched,legacy]),exp=sheet([["ExpedienteID","PersonaID"],["EXP-1","P-1"]]);
 const ss={getSheetByName:name=>name==="DocumentosEstudiante"?docs:name==="ExpedientesEstudiantes"?exp:null};
 const fn=extractFunction(academic,"reconcileDocumentStorageIntegrity");
 const reconcile=new Function("SpreadsheetApp","SPREADSHEET_ID","getVerifiedAcademicIdentity_","getVerifiedAcademicDepartmentScope_",
  "assertResourceOwnershipForScope_","extractDriveFileId","getPrivateStudentDocumentFile_","verifyDocumentIntegritySha256","logStructuredEvent",
  fn+";return reconcileDocumentStorageIntegrity;")(
   {openById:()=>ss},"SS",()=>({authorized:true,userId:"DIR-1",role:"Director"}),()=>({authorized:true}),
   ()=>({authorized:true}),()=>"",()=>({file:{}}),(fileId,expectedHash)=>{
    return fileId==="FILE-BAD"?{status:"error",code:"DOCUMENT_HASH_MISMATCH"}:{status:"success",verified:true};
   },()=>{}
  );
 const result=reconcile({});
 assert.equal(result.status,"success");
 assert.equal(result.hashMismatchCount,1);
 assert.equal(result.hashMissingCount,1);
 assert.equal(result.orphanReferencesDetected,1);
 assert.equal(result.unverifiedHashDocuments[0].docId,"DOC-LEGACY");
 assert.equal(result.reconciliationReport.actionRecommended,"REVIEW_ORPHAN_DOCUMENTS");
});
