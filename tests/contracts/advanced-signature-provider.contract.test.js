"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function load(names, context) {
  context.assertUserDocumentOperationPermission_ = context.assertUserDocumentOperationPermission_ || (() => ({authorized:true,decision:{source:"TEST_STUB"}}));
  vm.runInNewContext(names.map(extractFunction).join("\n"), context);
  return context;
}
function providerSheet(rows) {
  return {
    getLastRow: () => rows.length,
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) })
  };
}
const headers = ["ProveedorID","NombreProveedor","EndpointURL","ApiKeyLegacy","TipoMecanismo",
  "PoliticaSelladoTiempo","FormatoCertificado","Estado","ConfiguracionJSON","FechaActualizacion","ActualizadoPor"];
const row = (overrides = {}) => {
  const values = ["PSC-HN-01","Proveedor de firma","https://firma.example.hn/api","","FirmaAvanzadaCualificada",
    "Habilitado","X.509_v3","Activo","{}","2026-11-27T00:00:00Z","ADMIN-1"];
  for (const [key, value] of Object.entries(overrides)) values[key] = value;
  return values;
}
test("el proveedor de firma exige ID, configuración única, endpoint HTTPS y estado activo", () => {
  const context = load(["assertAdvancedSignatureProviderActive_"], {});
  const sheet = providerSheet([headers, row()]);
  const ss = { getSheetByName: () => sheet };
  assert.equal(context.assertAdvancedSignatureProviderActive_(ss, "PSC-HN-01"), "PSC-HN-01");
  const portSheet = providerSheet([headers, row({2:"https://signing.example.hn:8443/api/signatures"})]);
  assert.equal(context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => portSheet }, "PSC-HN-01"), "PSC-HN-01");
  assert.throws(() => context.assertAdvancedSignatureProviderActive_(ss, ""), /SIGNATURE_PROVIDER_ID_REQUIRED/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_(ss, "../PSC"), /SIGNATURE_PROVIDER_ID_INVALID/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => null }, "PSC-HN-01"), /SIGNATURE_PROVIDER_NOT_CONFIGURED/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row(), row()]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_CONFIGURATION_AMBIGUOUS/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers.map((value, index) => index === 2 ? "Endpoint" : value), row()]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_CONFIGURATION_SCHEMA_MISMATCH/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({1:""})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_NOT_CONFIGURED/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({2:""})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({2:"http://firma.example.hn/api"})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({2:"https://user:pass@firma.example.hn/api"})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({2:"https://firma.example.hn/api?api_key=secret"})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.throws(() => context.assertAdvancedSignatureProviderActive_({ getSheetByName: () => providerSheet([headers, row({7:"Inactivo"})]) }, "PSC-HN-01"), /SIGNATURE_PROVIDER_INACTIVE/);
});

test("createAdvancedSignatureRequest no crea transacción con proveedor activo pero sin endpoint configurado", () => {
  const rows = [headers, row({2:""})];
  let transactionSheetCreated = false, released = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    validateRolePermission: () => ({ authorized: true }),
    getUserVerifiedRole: payload => { payload._verifiedUserId = "ACTOR-1"; return "Administrador"; },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => { released++; } }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => providerSheet(rows) }) },
    assertAdvancedSignatureDocumentScope_: () => ({ authorized: true, documentId: "DOC-1", solicitudId: "SOL-1",
      driveFileId: "FILE-1", documentVersion: "1.0", storedDocumentHash: "a".repeat(64), fileName: "doc.pdf",
      departmentId: "DEP-1" }),
    assertAdvancedSignatureSignerScope_: () => ({ authorized: true, userId: "SIGNER-1", nombre: "Firmante", email: "firmante@example.hn" }),
    getOrCreateSheet: () => { transactionSheetCreated = true; throw new Error("No debe crear transacción"); }
  };
  load(["assertAdvancedSignatureProviderActive_", "revalidateSignatureActionAfterLock_", "createAdvancedSignatureRequest"], context);
  assert.throws(() => context.createAdvancedSignatureRequest({
    documentoId: "DOC-1", solicitudId: "SOL-1", firmanteId: "SIGNER-1", proveedorId: "PSC-HN-01"
  }), /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.equal(transactionSheetCreated, false);
  assert.equal(released, 1);
});

test("la creación de firma no usa un proveedor predeterminado ni omite la validación activa", () => {
  const fn = extractFunction("createAdvancedSignatureRequest");
  assert.match(fn, /assertAdvancedSignatureProviderActive_\(ss, proveedorId\)/);
  assert.doesNotMatch(fn, /PSC-HN-DEFAULT|proveedorId\s*\|\|\s*["'][^"']+["']/);
  const helper = extractFunction("assertAdvancedSignatureProviderActive_");
  assert.match(helper, /SIGNATURE_PROVIDER_ENDPOINT_INVALID/);
  assert.match(helper, /SIGNATURE_PROVIDER_INACTIVE/);
});


test("la conformidad manual exige que el firmante autenticado tenga ámbito de firma", () => {
  let signerChecks = 0, fileReads = 0, released = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    validateRolePermission: () => ({ authorized: true }),
    getUserVerifiedRole: payload => { payload._verifiedUserId = "ACTOR-1"; return "Director"; },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => { released++; } }) },
    SpreadsheetApp: { openById: () => ({}) },
    assertAdvancedSignatureDocumentScope_: () => ({
      authorized: true, userId: "ACTOR-1", role: "Director", documentId: "DOC-1",
      solicitudId: "SOL-1", driveFileId: "FILE-1", documentVersion: "v1",
      storedDocumentHash: "a".repeat(64), fileName: "documento.pdf",
      departmentId: "DEP-1", institutionId: "INST-1", expedienteId: "EXP-1"
    }),
    assertAdvancedSignatureSignerScope_: (ss, access, signerId, payload) => {
      signerChecks++;
      assert.equal(signerId, "ACTOR-1");
      return { authorized: false, code: "SIGNATURE_SIGNER_SCOPE_DENIED" };
    },
    DriveApp: { getFileById: () => { fileReads++; throw new Error("No debe leer Drive"); } }
  };
  load(["revalidateSignatureActionAfterLock_", "registerDocumentSignature"], context);
  assert.throws(() => context.registerDocumentSignature({
    _verifiedUserId: "ACTOR-1", documentoId: "DOC-1", solicitudId: "SOL-1"
  }), /SIGNATURE_SIGNER_SCOPE_DENIED/);
  assert.equal(signerChecks, 1);
  assert.equal(fileReads, 0);
  assert.equal(released, 1);
});

test("la identidad del firmante no puede sustituirse aunque el helper devuelva otro usuario", () => {
  const context = {
    SPREADSHEET_ID: "SS-1",
    validateRolePermission: () => ({ authorized: true }),
    getUserVerifiedRole: payload => { payload._verifiedUserId = "ACTOR-1"; return "Director"; },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    SpreadsheetApp: { openById: () => ({}) },
    assertAdvancedSignatureDocumentScope_: () => ({
      authorized: true, userId: "ACTOR-1", role: "Director", documentId: "DOC-1",
      solicitudId: "SOL-1", driveFileId: "FILE-1", documentVersion: "v1",
      storedDocumentHash: "a".repeat(64), fileName: "documento.pdf",
      departmentId: "DEP-1", institutionId: "INST-1", expedienteId: "EXP-1"
    }),
    assertAdvancedSignatureSignerScope_: () => ({ authorized: true, userId: "OTHER-USER" }),
    DriveApp: { getFileById: () => { throw new Error("No debe leer Drive"); } }
  };
  load(["revalidateSignatureActionAfterLock_", "registerDocumentSignature"], context);
  assert.throws(() => context.registerDocumentSignature({
    _verifiedUserId: "ACTOR-1", documentoId: "DOC-1", solicitudId: "SOL-1"
  }), /SIGNATURE_SIGNER_SCOPE_DENIED/);
});

test("Administrador puede consultar documentos con ownership activo del tenant sin asignación departamental individual", () => {
  const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"];
  const ownershipRow = ["OWN-1","INST-1","DOCUMENTO_ESTUDIANTE","DOC-1","DEP-1","ACTIVE"];
  const documentHeaders = ["DocumentoID","ExpedienteID","SolicitudID","Tipo","NombreArchivo","DriveFileID","Estado","Fecha","x","x","x","x","x","Version","SHA256"];
  const documentRow = ["DOC-1","","","Constancia","documento.pdf","FILE-1","Activo","","","","","","","v1","a".repeat(64)];
  const sheets = {
    DocumentosEstudiante: { getLastRow: () => 2, getDataRange: () => ({ getValues: () => [documentHeaders, documentRow] }) },
    DocumentosEscolaresEmitidos: { getLastRow: () => 1, getDataRange: () => ({ getValues: () => [["DocumentoID"]] }) },
    ResourceOwnership: { getDataRange: () => ({ getValues: () => [ownershipHeaders, ownershipRow] }) }
  };
  const context = {
    getUserVerifiedRole: payload => { payload._verifiedUserId = "ADMIN-1"; payload._verifiedClaims = { userId: "ADMIN-1", role: "Administrador" }; return "Administrador"; },
    getIdentityInstitutionId_: () => "INST-1",
    getUserContextScope: () => { throw new Error("Administrador no debe requerir asignación departamental individual"); },
    assertRecordOwnership: () => { throw new Error("Administrador usa ownership institucional verificado"); }
  };
  load(["assertAdvancedSignatureDocumentScope_"], context);
  const access = context.assertAdvancedSignatureDocumentScope_({
    _verifiedUserId: "ADMIN-1", documentoId: "DOC-1"
  }, { getSheetByName: name => sheets[name] || null }, "DOC-1", "", "READ");
  assert.equal(access.authorized, true);
  assert.equal(access.institutionId, "INST-1");
  assert.equal(access.departmentId, "DEP-1");
  const wrongTenant = context.assertAdvancedSignatureDocumentScope_({
    _verifiedUserId: "ADMIN-1", _verifiedInstitutionId: "INST-2",
    _verifiedClaims: { userId: "ADMIN-1", role: "Administrador", institutionId: "INST-2" }
  }, { getSheetByName: name => sheets[name] || null }, "DOC-1", "", "READ");
  assert.equal(wrongTenant.authorized, false);
  assert.equal(wrongTenant.code, "ROLE_MEMBERSHIP_INSTITUTION_MISMATCH");
});

test("la configuración del proveedor de firma exige ámbito institucional amplio y tenant verificado", () => {
  const context = load(["assertInstitutionWideSignatureProviderAccess_"], {
    getUserVerifiedRole: payload => { payload._verifiedUserId = "DIR-1"; return "Director"; },
    getIdentityInstitutionId_: () => "INST-1",
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: false, departmentIds: ["DEP-1"] })
  });
  assert.throws(() => context.assertInstitutionWideSignatureProviderAccess_({ _verifiedUserId: "DIR-1" }),
    /SIGNATURE_PROVIDER_INSTITUTION_SCOPE_REQUIRED/);
  const admin = load(["assertInstitutionWideSignatureProviderAccess_"], {
    getUserVerifiedRole: payload => { payload._verifiedUserId = "ADMIN-1"; return "Administrador"; },
    getIdentityInstitutionId_: () => "INST-1",
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: true, departmentIds: [] })
  });
  assert.equal(admin.assertInstitutionWideSignatureProviderAccess_({ _verifiedUserId: "ADMIN-1" }).authorized, true);
  assert.throws(() => admin.assertInstitutionWideSignatureProviderAccess_({
    _verifiedUserId: "ADMIN-1", _verifiedInstitutionId: "INST-2"
  }), /ROLE_MEMBERSHIP_INSTITUTION_MISMATCH/);
});

test("configure/get de proveedor no exponen ni modifican configuración desde un ámbito departamental", () => {
  const context = {
    validateRolePermission: () => ({ authorized: true }),
    getUserVerifiedRole: payload => { payload._verifiedUserId = "DIR-1"; return "Director"; },
    getIdentityInstitutionId_: () => "INST-1",
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: false, departmentIds: ["DEP-1"] }),
    PropertiesService: { getScriptProperties: () => { throw new Error("No debe tocar propiedades"); } },
    SpreadsheetApp: { openById: () => { throw new Error("No debe leer configuración"); } }
  };
  load(["revalidateSignatureActionAfterLock_", "assertInstitutionWideSignatureProviderAccess_", "configureAdvancedSignatureProvider", "getAdvancedSignatureProviderConfig"], context);
  assert.throws(() => context.configureAdvancedSignatureProvider({ proveedorId: "PSC-1", nombreProveedor: "PSC" }),
    /SIGNATURE_PROVIDER_INSTITUTION_SCOPE_REQUIRED/);
  assert.throws(() => context.getAdvancedSignatureProviderConfig({}), /SIGNATURE_PROVIDER_INSTITUTION_SCOPE_REQUIRED/);
});


test("createAdvancedSignatureRequest revalida el permiso después de adquirir el lock",()=>{
 let checks=0,released=0,spreadsheetReads=0;
 const context={
  validateRolePermission:()=>({authorized:++checks===1}),
  getUserVerifiedRole:payload=>{payload._verifiedUserId="ACTOR-1";return "Administrador";},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{released++;}})},
  SpreadsheetApp:{openById:()=>{spreadsheetReads++;return{};}}
 };
 load(["revalidateSignatureActionAfterLock_","createAdvancedSignatureRequest"],context);
 assert.throws(()=>context.createAdvancedSignatureRequest({documentoId:"DOC-1",firmanteId:"SIGNER-1"}),/AUTH_PERMISSION_DENIED/);
 assert.equal(checks,2);
 assert.equal(spreadsheetReads,0);
 assert.equal(released,1);
});
test("configure/get de proveedor revalidan permiso y alcance institucional después del lock",()=>{
 for(const action of ["configureAdvancedSignatureProvider","getAdvancedSignatureProviderConfig"]){
  let checks=0,released=0,reads=0;
  const context={
   validateRolePermission:()=>({authorized:++checks===1}),
   validateAdvancedSignatureProviderConfigJSON_:()=>({}),
   getAdvancedSignatureProviderSecretPropertyKey_:()=> "SIGNATURE_SECRET_KEY",
   getUserVerifiedRole:payload=>{payload._verifiedUserId="ADMIN-1";return "Administrador";},
   getIdentityInstitutionId_:()=>"INST-1",
   getInstitutionalDepartmentScope_:()=>({status:"success",institutionWide:true,departmentIds:[]}),
   LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{released++;}})},
   PropertiesService:{getScriptProperties:()=>{reads++;throw Error("No debe leer secretos tras revocación");}},
   SpreadsheetApp:{openById:()=>{reads++;throw Error("No debe leer configuración tras revocación");}}
  };
  load(["revalidateSignatureActionAfterLock_","assertInstitutionWideSignatureProviderAccess_",action],context);
  if(action==="configureAdvancedSignatureProvider"){
   assert.throws(()=>context[action]({proveedorId:"PSC-1",nombreProveedor:"PSC"}),/AUTH_PERMISSION_DENIED/);
  }else{
   assert.throws(()=>context[action]({}),/AUTH_PERMISSION_DENIED/);
  }
  assert.equal(checks,2);
  assert.equal(reads,0);
  assert.equal(released,1);
 }
});
test("los flujos de firma manual, certificado y consulta de estado revalidan permiso bajo lock",()=>{
 const names=[
  ["registerDocumentSignature","registerDocumentSignature",/revalidateSignatureActionAfterLock_\("registerDocumentSignature"/],
  ["generateSignatureAuditCertificate","generateSignatureAuditCertificate",/revalidateSignatureActionAfterLock_\("generateSignatureAuditCertificate"/],
  ["createAdvancedSignatureRequest","createAdvancedSignatureRequest",/revalidateSignatureActionAfterLock_\("createAdvancedSignatureRequest"/],
  ["checkAdvancedSignatureStatus","checkAdvancedSignatureStatus",/revalidateSignatureActionAfterLock_\("checkAdvancedSignatureStatus"/]
 ];
 for(const [functionName,action,pattern] of names){
  assert.match(extractFunction(functionName),pattern);
 }
});

test("revalidateSignatureActionAfterLock descarta identidad cacheada y vuelve a verificar la sesión",()=>{
 let identityChecks=0,permissionChecks=0;
 const payload={sessionToken:"SIGNED-TOKEN",__identityVerified:true,_verifiedUserId:"ACTOR-1",_verifiedRole:"Administrador",_verifiedClaims:{userId:"ACTOR-1",role:"Administrador"}};
 const context={
  getUserVerifiedRole:p=>{identityChecks++;return p.__identityVerified===true?String(p._verifiedRole||"NO_ACCESS"):"NO_ACCESS";},
  validateRolePermission:(action,p)=>{permissionChecks++;return{authorized:context.getUserVerifiedRole(p)!=="NO_ACCESS"};}
 };
 load(["revalidateSignatureActionAfterLock_"],context);
 assert.throws(()=>context.revalidateSignatureActionAfterLock_("registerDocumentSignature",payload,"ACTOR-1","Administrador"),/AUTH_PERMISSION_DENIED/);
 assert.equal(identityChecks,1);
 assert.equal(permissionChecks,1);
 assert.equal(payload.__identityVerified,undefined);
 assert.equal(payload._verifiedUserId,undefined);
});

test("generateSignatureAuditCertificate evalúa READ_HISTORY con documento y departamento derivados del ownership",()=>{
 let scopeResolved=false,permissionResource=null,released=0;
 const signatureRows=[
  ["TransaccionID","SolicitudID","DocumentoID","FirmanteID","RolFirmante","Mecanismo","Referencia","Fecha","Estado","DocumentoHash","SignatureHash","VersionDocumento"],
  ["TX-1","SOL-1","DOC-REAL","SIGNER-1","Director","Manual","","2026-12-04T10:00:00Z","Pendiente","aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","sig","v1"]
 ];
 const sheet={
  getLastRow:()=>signatureRows.length,
  getRange:(row,col,count,width)=>({getValues:()=>signatureRows.slice(row-1,row-1+count).map(value=>value.slice(col-1,col-1+width))}),
  getDataRange:()=>({getValues:()=>[signatureRows[0]]})
 };
 const ss={getSheetByName:name=>name==="FirmasConformidades"?sheet:null};
 const context={
  SPREADSHEET_ID:"SS-1",
  validateRolePermission:()=>({authorized:true}),
  getUserVerifiedRole:payload=>{payload._verifiedUserId="ACTOR-1";return "Director";},
  revalidateSignatureActionAfterLock_:()=>{},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{released++;}})},
  SpreadsheetApp:{openById:()=>ss},
  assertAdvancedSignatureDocumentScope_:(payload,spreadsheet,documentId,requestId,operation)=>{
   assert.equal(documentId,"DOC-REAL");
   assert.equal(requestId,"SOL-1");
   assert.equal(operation,"READ");
   scopeResolved=true;
   return {authorized:true,documentId:"DOC-REAL",solicitudId:"SOL-1",departmentId:"DEP-OWNER",accessType:"INSTITUTION",
    documentVersion:"v1",storedDocumentHash:"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",role:"Director"};
  },
  assertUserDocumentOperationPermission_:(payload,operation,resource)=>{
   assert.equal(scopeResolved,true,"READ_HISTORY no debe evaluarse antes del ownership");
   permissionResource=resource;
   return {authorized:true,decision:{source:"TEST"}};
  },
  logStructuredEvent:()=>{}
 };
 load(["generateSignatureAuditCertificate"],context);
 assert.throws(()=>context.generateSignatureAuditCertificate({
  _verifiedUserId:"ACTOR-1",transactionId:"TX-1",departmentId:"DEP-FORGED"
 }),/NO_SIGNATURES_FOUND/);
 assert.equal(permissionResource.documentId,"DOC-REAL");
 assert.equal(permissionResource.departmentId,"DEP-OWNER");
 assert.equal(permissionResource.relationship,"INSTITUTION");
 assert.notEqual(permissionResource.departmentId,"DEP-FORGED");
 assert.equal(released,1);
});

test("createAdvancedSignatureRequest exige SIGN granular después de resolver ownership",()=>{
 const fn=extractFunction("createAdvancedSignatureRequest");
 const scopeAt=fn.indexOf("assertAdvancedSignatureDocumentScope_");
 const permissionAt=fn.indexOf('assertUserDocumentOperationPermission_(payload,"SIGN"');
 const signerAt=fn.indexOf("assertAdvancedSignatureSignerScope_");
 assert.ok(scopeAt>=0&&permissionAt>scopeAt&&signerAt>permissionAt);
 assert.match(fn,/documentId:String\(documentAccess\.documentId\|\|documentoId\)/);
 assert.match(fn,/departmentId:String\(documentAccess\.departmentId\|\|""\)/);
 assert.doesNotMatch(fn,/departmentId:String\(payload\.departmentId/);
});
test("checkAdvancedSignatureStatus exige READ_HISTORY del documento propietario antes de leer el detalle",()=>{
 const fn=extractFunction("checkAdvancedSignatureStatus");
 const scopeAt=fn.indexOf("assertAdvancedSignatureDocumentScope_");
 const permissionAt=fn.indexOf('assertUserDocumentOperationPermission_(payload,"READ_HISTORY"');
 const detailAt=fn.indexOf("getRange(rowNumber, 1, 1, 14)");
 assert.ok(scopeAt>=0&&permissionAt>scopeAt&&detailAt>permissionAt);
 assert.match(fn,/departmentId:String\(documentAccess\.departmentId\|\|""\)/);
 assert.doesNotMatch(fn,/departmentId:String\(payload\.departmentId/);
});
test("createAdvancedSignatureRequest deniega antes de resolver firmante o abrir Drive si falta SIGN granular",()=>{
 let signerReads=0,driveReads=0,permissionResource=null,released=0;
 const context={
  SPREADSHEET_ID:"SS-1",
  validateRolePermission:()=>({authorized:true}),
  getUserVerifiedRole:payload=>{payload._verifiedUserId="ACTOR-1";return "Director";},
  revalidateSignatureActionAfterLock_:()=>{},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{released++;}})},
  SpreadsheetApp:{openById:()=>({})},
  assertAdvancedSignatureDocumentScope_:(payload,ss,id,requestId,operation)=>({
   authorized:true,documentId:"DOC-1",solicitudId:"SOL-1",departmentId:"DEP-OWNER",
   documentSource:"DOCUMENTO_ESTUDIANTE",role:"Director",institutionId:"INST-1",accessType:"INSTITUTION"
  }),
  assertUserDocumentOperationPermission_:(payload,operation,resource)=>{
   assert.equal(operation,"SIGN");permissionResource=resource;return{authorized:false,code:"DOCUMENT_PERMISSION_DENIED"};
  },
  assertAdvancedSignatureSignerScope_:()=>{signerReads++;return{authorized:true,userId:"SIGNER-1"};},
  DriveApp:{getFileById:()=>{driveReads++;throw new Error("No debe abrir Drive");}}
 };
 load(["createAdvancedSignatureRequest"],context);
 assert.throws(()=>context.createAdvancedSignatureRequest({documentoId:"DOC-1",solicitudId:"SOL-1",firmanteId:"SIGNER-1",departmentId:"DEP-FORGED"}),/DOCUMENT_PERMISSION_DENIED/);
 assert.equal(permissionResource.documentId,"DOC-1");
 assert.equal(permissionResource.departmentId,"DEP-OWNER");
 assert.equal(permissionResource.relationship,"INSTITUTION");
 assert.equal(signerReads,0);
 assert.equal(driveReads,0);
 assert.equal(released,1);
});
test("checkAdvancedSignatureStatus deniega READ_HISTORY antes de leer datos de la transacción",()=>{
 let detailReads=0,permissionResource=null,released=0;
 const txSheet={
  getLastRow:()=>2,
  getRange:(row,col,count,width)=>({getValues:()=>{
   if(width===3)return [["TX-1","DOC-1","SOL-1"]];
   detailReads++;return [["TX-1","DOC-1","SOL-1"]];
  }})
 };
 const context={
  SPREADSHEET_ID:"SS-1",
  validateRolePermission:()=>({authorized:true}),
  getUserVerifiedRole:payload=>{payload._verifiedUserId="ACTOR-1";return "Director";},
  revalidateSignatureActionAfterLock_:()=>{},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{released++;}})},
  SpreadsheetApp:{openById:()=>({})},
  getOrCreateSheet:()=>txSheet,
  assertAdvancedSignatureDocumentScope_:()=>({authorized:true,documentId:"DOC-1",departmentId:"DEP-OWNER",accessType:"INSTITUTION"}),
  assertUserDocumentOperationPermission_:(payload,operation,resource)=>{
   assert.equal(operation,"READ_HISTORY");permissionResource=resource;return{authorized:false};
  }
 };
 load(["checkAdvancedSignatureStatus"],context);
 assert.throws(()=>context.checkAdvancedSignatureStatus({transaccionId:"TX-1",departmentId:"DEP-FORGED"}),/DOCUMENT_PERMISSION_DENIED/);
 assert.equal(permissionResource.documentId,"DOC-1");
 assert.equal(permissionResource.departmentId,"DEP-OWNER");
 assert.equal(permissionResource.relationship,"INSTITUTION");
 assert.equal(detailReads,0);
 assert.equal(released,1);
});

test("los permisos de firma reciben el tipo de relación derivado del ownership, incluido alcance institucional",()=>{
 const ownership=extractFunction("assertRecordOwnership");
 const documentScope=extractFunction("assertAdvancedSignatureDocumentScope_");
 assert.match(ownership,/accessType:\s*context\.institutionWide\s*===\s*true\s*\?\s*"INSTITUTION"\s*:\s*"DEPARTMENT"/);
 assert.match(documentScope,/accessType:ownership\.accessType/);
 for(const name of ["createAdvancedSignatureRequest","checkAdvancedSignatureStatus","generateSignatureAuditCertificate","registerDocumentSignature"]){
  const fn=extractFunction(name);
  assert.match(fn,/relationship:String\((?:documentAccess|access)\.accessType\|\|"DEPARTMENT"\)/,name);
 }
});
