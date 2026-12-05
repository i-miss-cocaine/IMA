"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const accountingSource=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
const academicSource=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extractFunction(source,name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function makeSheet(rows,options={}){const data=rows.map(row=>row.slice());return{
 getLastRow:()=>data.length,getLastColumn:()=>data[0]?data[0].length:0,
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),
 appendRow:row=>{if(options.failAppend)throw Error("SHEET_APPEND_FAILED");data.push(row.slice());},
 getRange:(row,col,nr,nc)=>({setValues:values=>{if(options.failSetValues)throw Error("SHEET_SETVALUES_FAILED");for(let i=0;i<values.length;i++)for(let j=0;j<values[i].length;j++)data[row-1+i][col-1+j]=values[i][j];}}),
 deleteRow:row=>data.splice(row-1,1),rows:()=>data.map(row=>row.slice())
};}
const logHeaders=["ID","Timestamp","Servicio","Función","Severidad","CódigoError","Mensaje","DatosPayload","RolUsuario"];
const grantHeaders=["InstitutionID","GrantID","ResourceType","ResourceID","OwnerDepartmentID","TargetDepartmentID","AllowedFieldsJSON","AllowedDocumentIDsJSON","AuthorizedBy","AuthorizedAt","ValidFrom","ExpiresAt","Status","RevokedAt","RevokedBy"];
const assignmentHeaders=["AsignacionAmbitoID","UserID","RoleID","ScopeType","ScopeValues","Estado","CreadoPor","FechaCreacion","FechaInicio","FechaFin","EsSuplente","SuplenteDeUserID","InstitutionID","MembershipID"];
function harness(service,options={}){
 const academic=service==="ACADEMIC",resourceType=academic?"EXPEDIENTE_ESTUDIANTE":"EXPEDIENTE_LABORAL";
 const ownershipHeaders=academic?["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"]:["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
 const configHeader=academic?"Parametro":"Clave";
 const ownership=makeSheet([ownershipHeaders,["OWN-1","INST-1",resourceType,"RES-1","DEP-A","ACTIVE","OWNER",new Date("2026-01-01"),new Date("2026-01-01")]]);
 const config=makeSheet([[configHeader,"Valor","Estado","ActualizadoPor","ActualizadoEn"]]);
 const assignments=makeSheet([assignmentHeaders,["ASG-1","USER-X","Director","DEPARTAMENTO",'["DEP-B"]',"ACTIVO","ADMIN",new Date("2026-01-01"),"","",false,"","INST-1","MEM-X"]]);
 const logs=makeSheet([logHeaders]);
 const sheets={ResourceOwnership:ownership,ConfiguracionInstitucional:config,AsignacionesAmbitosRoles:assignments,LogsSistema:logs};
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{sheets[name]=makeSheet([name==="DepartmentReferenceGrants"?grantHeaders:logHeaders]);return sheets[name];}};
 const actor={authorized:true,userId:"ADMIN-1",role:"Director",institutionId:"INST-1",membershipId:"MEM-1"};
 const scope={valid:true,authorized:true,userId:"ADMIN-1",role:"Director",institutionId:"INST-1",membershipId:"MEM-1",institutionWide:true,departmentIds:["DEP-A","DEP-B"]};
 const state={uuid:0,releases:0,permissionCalls:[],identityCalls:0,revalidations:0,clearCalls:0};
 const context={
  SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  LockService:{getScriptLock:()=>({tryLock:()=>options.lockAvailable!==false,releaseLock:()=>{state.releases++;}})},
  Utilities:{getUuid:()=> "UUID-"+(++state.uuid)},
  getDynamicPermissionsForRole:(...args)=>{const index=state.permissionCalls.length;state.permissionCalls.push(args);return Array.isArray(options.permissionSequence)&&index<options.permissionSequence.length?options.permissionSequence[index]===true:options.permission!==false;},
  getCachedRequestAuthorization_:()=>null,getRequestPermissionAction_:action=>action,
  getVerifiedAccountingIdentity_:()=>{state.identityCalls++;return actor;},getVerifiedAccountingDepartmentScope_:()=>scope,
  revalidateAccountingIdentityAfterLock_:()=>{state.revalidations++;return options.identityChanged?{authorized:false,code:"VERIFIED_IDENTITY_CHANGED"}:actor;},
  getVerifiedAcademicIdentity_:()=>{state.identityCalls++;return options.identityChanged&&state.identityCalls>1?Object.assign({},actor,{userId:"OTHER-USER"}):actor;},getVerifiedAcademicDepartmentScope_:()=>scope,
  clearRequestAuthorizationContext_:()=>{state.clearCalls++;},
  ACADEMIC_RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  state,sheets,ss
 };
 const source=academic?academicSource:accountingSource;
 const helperStart=source.indexOf("const LOCAL_DEPARTMENT_REFERENCE_POLICY_KEY_");assert.notEqual(helperStart,-1);
 const helpers=source.slice(helperStart);
 vm.runInNewContext(helpers,context);
 return context;
}
for(const service of ["ACCOUNTING","ACADEMIC"]){
 const resourceType=service==="ACADEMIC"?"EXPEDIENTE_ESTUDIANTE":"EXPEDIENTE_LABORAL";
 const allowedFields=service==="ACADEMIC"?["tipoDocumento","fechaRecepcion","estadoRevision"]:["categoriaDoc","fechaCarga","estadoVisibilidad"];
 const createPayload={resourceType,resourceId:"RES-1",targetDepartmentId:"DEP-B",allowedFields,allowedDocumentIds:["DOC-1"],validFrom:"2026-01-01T00:00:00.000Z",expiresAt:"2027-01-01T00:00:00.000Z"};
 test(service+" policy reads strict default and can be changed locally",()=>{
  const h=harness(service);
  const before=h.getDepartmentReferencePolicy({});
  assert.equal(before.status,"success");assert.equal(before.value,"BLOQUEO_TOTAL_CROSS_DEPARTAMENTO");
  const changed=h.setDepartmentReferencePolicy({value:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL"});
  assert.equal(changed.status,"success");assert.equal(changed.value,"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL");
  assert.equal(h.getDepartmentReferencePolicy({}).value,"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL");
  assert.equal(h.state.releases,1);
 });
 test(service+" creates a local grant with exact owner, target and allowlists",()=>{
  const h=harness(service),result=h.createDepartmentReferenceGrant(createPayload);
  assert.equal(result.status,"success");assert.equal(result.grantStatus,"ACTIVE");assert.match(result.grantId,/^DRG-/);
  if(service==="ACCOUNTING")assert.ok(h.state.permissionCalls.some(args=>args[0]==="Director"&&args[1]==="ACCOUNTING"&&args[2]==="createDepartmentReferenceGrant"&&args[3]==="INST-1"));
  else assert.ok(h.state.permissionCalls.some(args=>args[0]==="Director"&&args[1]==="createDepartmentReferenceGrant"));
  const sheet=h.sheets.DepartmentReferenceGrants;
  assert.equal(sheet.rows().length,2);assert.equal(sheet.rows()[1][4],"DEP-A");assert.equal(sheet.rows()[1][5],"DEP-B");
  assert.deepEqual(JSON.parse(sheet.rows()[1][6]),allowedFields);assert.deepEqual(JSON.parse(sheet.rows()[1][7]),["DOC-1"]);
 });
 test(service+" lists only grants belonging to the local institution and supports filters",()=>{
  const h=harness(service);h.createDepartmentReferenceGrant(createPayload);
  const result=h.getDepartmentReferenceGrants({resourceId:"RES-1"});
  assert.equal(result.status,"success");assert.equal(result.data.length,1);assert.equal(result.data[0].resourceId,"RES-1");
  assert.equal(h.getDepartmentReferenceGrants({resourceId:"OTHER"}).data.length,0);
 });
 test(service+" revokes a local grant immediately and idempotently",()=>{
  const h=harness(service),created=h.createDepartmentReferenceGrant(createPayload);
  const revoked=h.revokeDepartmentReferenceGrant({grantId:created.grantId});
  assert.equal(revoked.status,"success");assert.equal(revoked.grantStatus,"REVOKED");
  assert.equal(h.sheets.DepartmentReferenceGrants.rows()[1][12],"REVOKED");
  const repeated=h.revokeDepartmentReferenceGrant({grantId:created.grantId});
  assert.equal(repeated.status,"success");assert.equal(repeated.unchanged,true);
 });
 test(service+" denies a grant when the target department is not active",()=>{
  const h=harness(service);h.sheets.AsignacionesAmbitosRoles=makeSheet([assignmentHeaders]);
  const result=h.createDepartmentReferenceGrant(createPayload);
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_TARGET_NOT_ACTIVE");
  assert.equal(h.sheets.DepartmentReferenceGrants,undefined);
 });
 test(service+" denies wildcard allowlists",()=>{
  const h=harness(service),payload=Object.assign({},createPayload,{allowedDocumentIds:["*"]});
  const result=h.createDepartmentReferenceGrant(payload);
  assert.equal(result.status,"error");assert.equal(result.code,"DEPARTMENT_REFERENCE_GRANT_REQUEST_INVALID");
 });
 test(service+" denies a resource without a unique active owner",()=>{
  const h=harness(service);h.sheets.ResourceOwnership=makeSheet([h.sheets.ResourceOwnership.rows()[0]]);
  const result=h.createDepartmentReferenceGrant(createPayload);
  assert.equal(result.status,"error");assert.equal(result.code,"RESOURCE_OWNERSHIP_UNVERIFIED");
 });
 test(service+" fails closed when lock or institutional permission is unavailable",()=>{
  const locked=harness(service,{lockAvailable:false}),lockResult=locked.createDepartmentReferenceGrant(createPayload);
  assert.equal(lockResult.status,"error");assert.equal(lockResult.code,"DEPARTMENT_REFERENCE_GRANT_LOCK_TIMEOUT");
  const denied=harness(service,{permission:false}),permissionResult=denied.createDepartmentReferenceGrant(createPayload);
  assert.equal(permissionResult.status,"error");assert.equal(permissionResult.code,"AUTH_PERMISSION_DENIED");
 });
 test(service+" validates identity once for the grant operation",()=>{
  const h=harness(service,{identityChanged:true}),result=h.createDepartmentReferenceGrant(createPayload);
  assert.equal(result.status,"success");
  assert.equal(h.state.identityCalls,1);
  assert.equal(h.state.revalidations,0);
  assert.equal(h.state.clearCalls,0);
  assert.equal(h.state.releases,1);
 });
 test(service+" checks policy permission once within the operation",()=>{
  const h=harness(service,{permissionSequence:[true,false]});
  const result=h.setDepartmentReferencePolicy({value:"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL"});
  assert.equal(result.status,"success");
  assert.equal(result.value,"PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL");
  assert.equal(h.state.permissionCalls.length,1);assert.equal(h.state.releases,1);
 });
 test(service+" checks grant-list permission once within the operation",()=>{
  const h=harness(service,{permissionSequence:[true,false]});
  const result=h.getDepartmentReferenceGrants({});
  assert.equal(result.status,"success");
  assert.equal(h.state.permissionCalls.length,1);assert.equal(h.state.releases,1);
 });
 test(service+" checks grant-creation permission once within the operation",()=>{
  const h=harness(service,{permissionSequence:[true,false]});
  const result=h.createDepartmentReferenceGrant(createPayload);
  assert.equal(result.status,"success");
  assert.equal(h.state.permissionCalls.length,1);assert.equal(h.state.releases,1);
 });
 test(service+" checks grant-revocation permission once within the operation",()=>{
  const h=harness(service,{permissionSequence:[true,false]});
  h.sheets.DepartmentReferenceGrants=makeSheet([grantHeaders,["INST-1","DRG-1",resourceType,"RES-1","DEP-A","DEP-B",JSON.stringify(allowedFields),JSON.stringify(["DOC-1"]),"ADMIN-1","2026-01-01T00:00:00.000Z","2026-01-01T00:00:00.000Z","2027-01-01T00:00:00.000Z","ACTIVE","",""]]);
  const result=h.revokeDepartmentReferenceGrant({grantId:"DRG-1"});
  assert.equal(result.status,"success");assert.equal(result.grantStatus,"REVOKED");
  assert.equal(h.sheets.DepartmentReferenceGrants.rows()[1][12],"REVOKED");
  assert.equal(h.state.permissionCalls.length,1);assert.equal(h.state.releases,1);
 });

}

test("los helpers administrativos locales no fuerzan una segunda verificación de identidad",()=>{
 for(const source of [academicSource,accountingSource]){
  assert.doesNotMatch(source,/function revalidateLocalDepartmentReferenceAdmin_\(/);
  const helper=extractFunction(source,"requireLocalDepartmentReferenceAdmin_");
  assert.doesNotMatch(helper,/clearRequestAuthorizationContext_|delete input\.__imaVerifiedAccountingIdentity/);
 }
});
