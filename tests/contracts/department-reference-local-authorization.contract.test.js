"use strict";

// Contratos de reutilización del contexto autenticado y del Spreadsheet ya abierto.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const accountingSource=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
const academicSource=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extractFunction(source,name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function makeSheet(rows,options={}){const data=rows.map(row=>row.slice());return{
 getLastRow:()=>data.length,getLastColumn:()=>data[0]?data[0].length:0,
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
 appendRow:row=>{if(options.failAppend)throw Error("AUDIT_APPEND_FAILED");data.push(row.slice());},
 rows:()=>data.map(row=>row.slice())
};}
const grantHeaders=["InstitutionID","GrantID","ResourceType","ResourceID","OwnerDepartmentID","TargetDepartmentID","AllowedFieldsJSON","AllowedDocumentIDsJSON","AuthorizedBy","AuthorizedAt","ValidFrom","ExpiresAt","Status","RevokedAt","RevokedBy"];
const logHeaders=["ID","Timestamp","Servicio","Función","Severidad","CódigoError","Mensaje","DatosPayload","RolUsuario"];
function harness(service,options={}){
 const isAcademic=service==="ACADEMIC",resourceType=isAcademic?"EXPEDIENTE_ESTUDIANTE":"EXPEDIENTE_LABORAL";
 const allowedFields=isAcademic?["tipoDocumento","fechaRecepcion","estadoRevision"]:["categoriaDoc","fechaCarga","estadoVisibilidad"];
 const ownershipHeaders=isAcademic?["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"]:["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
 const ownershipRows=[ownershipHeaders,["OWN-1","INST-1",resourceType,"RES-1","DEP-A","ACTIVE","OWNER",new Date("2026-01-01"),new Date("2026-01-01")]];
 if(options.duplicateOwner)ownershipRows.push(["OWN-2","INST-1",resourceType,"RES-1","DEP-A","ACTIVE","OWNER",new Date(),new Date()]);
 const configRows=options.policy?[["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"],["POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL",options.policy,"Activo","ADMIN",new Date()]]:[["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"]];
 const grantRows=options.grant?[grantHeaders,["INST-1","GRANT-1",resourceType,"RES-1","DEP-A","DEP-B",JSON.stringify(options.grantFields||allowedFields),JSON.stringify(["DOC-1"]),"ADMIN",new Date("2026-01-01"),new Date("2026-01-01"),options.expired?new Date("2025-01-01"):new Date("2027-01-01"),options.revoked?"REVOKED":"ACTIVE",options.revoked?new Date("2026-06-01"):"",options.revoked?"ADMIN":""]]:[grantHeaders];
 const sheets={
  ResourceOwnership:makeSheet(ownershipRows),
  ConfiguracionInstitucional:makeSheet(configRows),
  DepartmentReferenceGrants:makeSheet(grantRows),
  LogsSistema:makeSheet([logHeaders],{failAppend:options.failAudit})
 };
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{sheets[name]=makeSheet([logHeaders]);return sheets[name];}};
 const actor={authorized:true,userId:"USER-1",role:"Director",membershipId:"MEM-1",institutionId:"INST-1"};
 const scope={valid:true,authorized:true,userId:"USER-1",role:"Director",membershipId:"MEM-1",institutionId:"INST-1",departmentIds:options.multiDept?["DEP-A","DEP-B"]:(options.sameDept?["DEP-A"]:["DEP-B"]),activeDepartmentId:options.sameDept?"DEP-A":options.noActive?"": "DEP-B",institutionWide:options.institutionWide===true};
 const state={remoteCalls:0,lockAttempts:0,lockReleases:0,identityCalls:0,scopeCalls:0,permissionCalls:0,spreadsheetOpenCalls:0};
 const context={
  SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>{state.spreadsheetOpenCalls++;return ss;}},
  Utilities:{getUuid:()=>"UUID-AUDIT-1"},
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockAttempts++;return options.lockAvailable!==false;},releaseLock:()=>{state.lockReleases++;}})},
  getDynamicPermissionsForRole:()=>{state.permissionCalls++;return options.permission!==false;},
  getVerifiedAccountingIdentity_:()=>{state.identityCalls++;return actor;},getVerifiedAccountingDepartmentScope_:()=>{state.scopeCalls++;return scope;},
  getVerifiedAcademicIdentity_:()=>{state.identityCalls++;return actor;},getVerifiedAcademicDepartmentScope_:()=>{state.scopeCalls++;return scope;},
  requestAccountingUserAuthorization_:()=>{state.remoteCalls++;throw Error("REMOTE_AUTH_FORBIDDEN");},
  UrlFetchApp:{fetch:()=>{state.remoteCalls++;throw Error("REMOTE_AUTH_FORBIDDEN");}},
  ACADEMIC_RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  sheets,state,actor,scope,ss
 };
 const source=isAcademic?academicSource:accountingSource;
 const authName=isAcademic?"authorizeAcademicDepartmentReferenceRead_":"authorizeAccountingDepartmentReferenceRead_";
 const auth=extractFunction(source,authName);
 const helperStart=source.indexOf("const LOCAL_DEPARTMENT_REFERENCE_POLICY_KEY_");
 assert.notEqual(helperStart,-1);
 const helpers=source.slice(helperStart);
 vm.runInNewContext(auth+"\n"+helpers,context);
 context.invoke=()=>isAcademic
  ?context.authorizeAcademicDepartmentReferenceRead_({},resourceType,"RES-1",allowedFields,["DOC-1"])
  :context.authorizeAccountingDepartmentReferenceRead_({},"RES-1",allowedFields,["DOC-1"]);
 context.invokeWithContext=(verifiedContext)=>isAcademic
  ?context.authorizeAcademicDepartmentReferenceRead_({},resourceType,"RES-1",allowedFields,["DOC-1"],verifiedContext)
  :context.authorizeAccountingDepartmentReferenceRead_({},"RES-1",allowedFields,["DOC-1"],verifiedContext);
 return context;
}
for(const service of ["ACCOUNTING","ACADEMIC"]){
 test(service+" local reference denies cross-department access under the default strict policy and audits it",()=>{
  const h=harness(service),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"CROSS_DEPARTMENT_BLOCKED");
  assert.equal(h.sheets.LogsSistema.rows().length,2);assert.equal(h.state.remoteCalls,0);
 });
 test(service+" local reference allows same-department access without a grant",()=>{
  const h=harness(service,{sameDept:true}),result=h.invoke();
  assert.equal(result.status,"success");assert.equal(result.code,"SAME_DEPARTMENT_ALLOWED");
  assert.equal(result.auditEventId,"LOG-UUID-AUDIT-1");assert.equal(result.grantId,"");assert.equal(h.state.remoteCalls,0);
 });
 test(service+" local reference allows only an active exact read-only grant",()=>{
  const h=harness(service,{policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true}),result=h.invoke();
  assert.equal(result.status,"success");assert.equal(result.code,"DEPARTMENT_REFERENCE_ALLOWED");
  assert.equal(result.grantId,"GRANT-1");assert.deepEqual(result.approvedDocumentIds,["DOC-1"]);assert.equal(h.state.remoteCalls,0);
 });
 test(service+" local reference denies a revoked grant immediately",()=>{
  const h=harness(service,{policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true,revoked:true}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_GRANT_INVALID");
 });
 test(service+" local reference denies an expired grant",()=>{
  const h=harness(service,{policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true,expired:true}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_GRANT_OUT_OF_WINDOW");
 });
 test(service+" local reference denies fields outside the approved allowlist",()=>{
  const allowed=service==="ACADEMIC"?["tipoDocumento","fechaRecepcion","estadoRevision"]:["categoriaDoc","fechaCarga","estadoVisibilidad"];
  const h=harness(service,{policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true,grantFields:allowed.slice(0,2)});
  const fields=allowed;
  const result=service==="ACADEMIC"?h.authorizeAcademicDepartmentReferenceRead_({}, "EXPEDIENTE_ESTUDIANTE","RES-1",fields,["DOC-1"]):h.authorizeAccountingDepartmentReferenceRead_({},"RES-1",fields,["DOC-1"]);
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_SCOPE_EXCEEDED");
 });
 test(service+" local reference denies ambiguous ownership",()=>{
  const h=harness(service,{duplicateOwner:true,policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"RESOURCE_OWNERSHIP_AMBIGUOUS");
 });
 test(service+" local reference denies missing active department when scope has several departments",()=>{
  const h=harness(service,{multiDept:true,noActive:true,policy:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",grant:true}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"ACTIVE_DEPARTMENT_REQUIRED");
 });
 test(service+" local reference fails closed when audit cannot be persisted",()=>{
  const h=harness(service,{sameDept:true,failAudit:true}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_AUDIT_PERSIST_FAILED");
 });

 test(service+" local reference serializes authorization with grant mutations and releases the lock",()=>{
  const h=harness(service,{sameDept:true}),result=h.invoke();
  assert.equal(result.status,"success");assert.equal(h.state.lockAttempts,1);assert.equal(h.state.lockReleases,1);
 });
 test(service+" local reference fails closed when the shared grant lock is unavailable",()=>{
  const h=harness(service,{sameDept:true,lockAvailable:false}),result=h.invoke();
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_GRANT_LOCK_TIMEOUT");
  assert.equal(h.state.lockAttempts,1);assert.equal(h.state.lockReleases,0);
  assert.equal(h.sheets.LogsSistema.rows().length,1);
 });
}


test("ACCOUNTING reuses the caller lock, actor and scope without duplicate permission checks",()=>{
 const h=harness("ACCOUNTING",{sameDept:true});
 const result=h.authorizeAccountingDepartmentReferenceRead_({}, "RES-1",
  ["categoriaDoc"],["DOC-1"],{actor:h.actor,scope:h.scope,lockAlreadyHeld:true});
 assert.equal(result.status,"success",JSON.stringify(result));
 assert.equal(h.state.lockAttempts,0);assert.equal(h.state.lockReleases,0);
 assert.equal(h.state.identityCalls,0);assert.equal(h.state.scopeCalls,0);
 assert.equal(h.state.permissionCalls,1);
});
test("document reference callers reuse verified identity and avoid nested ACCOUNTING lock",()=>{
 const fn=extractFunction(accountingSource,"getEmployeeDocuments");
 assert.equal((fn.match(/getVerifiedAccountingIdentity_\(/g)||[]).length,1);
 assert.doesNotMatch(fn,/revalidateAccountingIdentityAfterLock_/);
 assert.match(fn,/lockAlreadyHeld:true/);
 assert.match(fn,/var referenceActor = referenceAccess\._verifiedActor \|\| actor/);
 const academic=extractFunction(academicSource,"getStudentDocuments");
 const referenceBranch=academic.slice(academic.indexOf("const referenceAccess ="),academic.indexOf("const rows = documentSheet.getDataRange().getValues().slice(1);"));
 assert.match(referenceBranch,/referenceAccess\._verifiedActor/);
 assert.doesNotMatch(referenceBranch,/getVerifiedAcademicIdentity_\(/);
});


test("ACCOUNTING y ACADEMIC reutilizan spreadsheet, actor y scope entregados por el caller",()=>{
 for(const service of ["ACCOUNTING","ACADEMIC"]){
  const h=harness(service,{sameDept:true});
  const result=h.invokeWithContext({spreadsheet:h.ss,actor:h.actor,scope:h.scope,lockAlreadyHeld:service==="ACCOUNTING"});
  assert.equal(result.status,"success",service+":"+JSON.stringify(result));
  assert.equal(h.state.spreadsheetOpenCalls,0,service);
  assert.equal(h.state.identityCalls,0,service);
  assert.equal(h.state.scopeCalls,0,service);
  assert.equal(h.state.permissionCalls,1,service);
  assert.equal(result._verifiedActor.userId,"USER-1",service);
  assert.equal(result.departmentId,"DEP-A",service);
  if(service==="ACCOUNTING"){assert.equal(h.state.lockAttempts,0);assert.equal(h.state.lockReleases,0);}
  else {assert.equal(h.state.lockAttempts,1);assert.equal(h.state.lockReleases,1);}
 }
});

test("consumidores pasan el spreadsheet abierto y el contexto cacheado sin repetir identidad",()=>{
 const accountingFn=extractFunction(accountingSource,"getEmployeeDocuments");
 assert.equal((accountingFn.match(/getVerifiedAccountingIdentity_\(/g)||[]).length,1);
 assert.equal((accountingFn.match(/validateRolePermission\(/g)||[]).length,1);
 assert.match(accountingFn,/lockAlreadyHeld:true,spreadsheet:ss/);
 assert.match(accountingFn,/referenceAccess\._verifiedActor \|\| actor/);
 const academicFn=extractFunction(academicSource,"getStudentDocuments");
 const branch=academicFn.slice(academicFn.indexOf("const referenceAccess ="),academicFn.indexOf("const rows = documentSheet.getDataRange().getValues().slice(1);"));
 assert.match(branch,/spreadsheet:ss/);
 assert.match(branch,/request\._imaVerifiedAcademicIdentity/);
 assert.match(branch,/request\._imaVerifiedDepartmentScope/);
 assert.match(branch,/referenceAccess\._verifiedActor/);
 const academicHelper=extractFunction(academicSource,"authorizeAcademicDepartmentReferenceRead_");
 assert.equal((academicHelper.match(/getDynamicPermissionsForRole\(/g)||[]).length,1);
});
