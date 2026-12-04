"use strict";
// TASK-139 regression coverage: tenant scoping, atomic sheet creation, row-ID compensation and UI parity.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,"../..");
const paths={USER:"backend/user-service/Code.gs",ACADEMIC:"backend/academic-service/Code.gs",ACCOUNTING:"backend/accounting-service/Code.gs",DEVELOPER:"backend/developer-service/Code.gs"};
const dashboardHtml=fs.readFileSync(path.join(root,"developer-dashboard.html"),"utf8");
const dashboardJs=fs.readFileSync(path.join(root,"js/developer.js"),"utf8");
const institutionalAdminHtml=fs.readFileSync(path.join(root,"dashboard-direccion.html"),"utf8");
const documentPermissionAdminJs=fs.readFileSync(path.join(root,"js/document-permission-admin.js"),"utf8");
const RH=["RuleID","InstitutionID","Service","Role","UserID","Operation","Category","Sensitivity","DepartmentID","Relationship","DocumentID","Effect","RuleType","AllowInheritance","InheritedOperationsJSON","StartsAt","ExpiresAt","Reason","Status","CreatedBy","CreatedAt","UpdatedBy","UpdatedAt","RevokedBy","RevokedAt"];
const CH=["InstitutionID","ConfigKey","ConfigValue","UpdatedBy","UpdatedAt"];
const AH=["AuditID","RuleID","InstitutionID","Service","Action","ActorID","ActorRole","Operation","TargetRole","TargetUserID","Category","Sensitivity","DepartmentID","Relationship","DocumentID","PreviousEffect","NewEffect","Reason","ExpiresAt","EventAt"];
const OPS=["READ_METADATA","READ_HISTORY","PREVIEW_CONTENT","DOWNLOAD_ORIGINAL","DOWNLOAD_DERIVATIVE","UPLOAD","REPLACE","RESTORE","EDIT_METADATA","CLASSIFY","APPROVE","SIGN","SHARE","REVOKE_ACCESS","ARCHIVE","REQUEST_DISPOSITION","AUTHORIZE_DISPOSITION","DELETE"];
function source(s){return fs.readFileSync(path.join(root,paths[s]),"utf8");}
function extract(s,n){const i=s.indexOf("function "+n+"(");assert.notEqual(i,-1,"missing "+n);const r=/\nfunction [A-Za-z0-9_$]+\s*\(/g;r.lastIndex=i+10;const m=r.exec(s);return s.slice(i,m?m.index:s.length);}
function extractVar(s,n){const start=s.indexOf("var "+n+" =");assert.notEqual(start,-1,"missing "+n);const open=s.indexOf("{",start);let depth=0;for(let i=open;i<s.length;i++){if(s[i]==="{")depth++;else if(s[i]==="}"){depth--;if(depth===0){const end=s.indexOf(";",i);assert.notEqual(end,-1,"unterminated "+n);return s.slice(start,end+1);}}}throw new Error("unterminated "+n);}
function sheet(v){return{getLastRow:()=>v.length,getLastColumn:()=>v.length?Math.max(...v.map(row=>row.length)):0,getRange:(r,c,n,w)=>({getValues:()=>v.slice(r-1,r-1+(n||1)).map(x=>x.slice(c-1,c-1+(w||1))),setValue:value=>{if(!v[r-1])v[r-1]=[];v[r-1][c-1]=value;},setValues:values=>values.forEach((row,i)=>{const target=v[r-1+i]||[];row.forEach((value,j)=>target[c-1+j]=value);v[r-1+i]=target;})}),getDataRange:()=>({getValues:()=>v}),appendRow:row=>v.push(row.slice()),rows:v};}
function row(over={}){const o={RuleID:"R1",InstitutionID:"I1",Service:"ACADEMIC",Role:"Docente",UserID:"*",Operation:"READ_METADATA",Category:"*",Sensitivity:"*",DepartmentID:"*",Relationship:"*",DocumentID:"*",Effect:"ALLOW",RuleType:"STANDARD",AllowInheritance:false,InheritedOperationsJSON:"[]",StartsAt:"",ExpiresAt:"",Reason:"",Status:"ACTIVA",CreatedBy:"A",CreatedAt:"",UpdatedBy:"A",UpdatedAt:"",RevokedBy:"",RevokedAt:""};Object.assign(o,over);return RH.map(k=>o[k]);}
function engine(s,configs,rules,configHeaders=CH){const src=source(s),names=["documentPermissionConfigSchema_","documentPermissionConfigStorageKey_","findDocumentPermissionConfigRow_","getDocumentPermissionConfigValue_","setDocumentPermissionConfigValue_","getDocumentPermissionPolicy_","getDocumentPermissionMigrationState_","normalizeDocumentPermissionValue_","parseDocumentPermissionInheritedOperations_","documentPermissionDimensionMatches_","documentPermissionRuleSpecificity_","documentPermissionRequiresSpecificRule_","logDocumentPermissionDenial_","evaluateDocumentPermission_","assertDocumentOperationPermission_"];const code=['var DOCUMENT_PERMISSION_RULE_HEADERS_='+JSON.stringify(RH)+';','var DOCUMENT_PERMISSION_CONFIG_HEADERS_='+JSON.stringify(CH)+';','var DOCUMENT_PERMISSION_OPERATIONS_='+JSON.stringify(OPS)+';','var DOCUMENT_PERMISSION_SERVICES_=["USER","ACADEMIC","ACCOUNTING"];','var DOCUMENT_PERMISSION_POLICY_KEY_="POLITICA_HERENCIA_PERMISOS_DOCUMENTALES";','var DOCUMENT_PERMISSION_POLICY_STRICT_="ESTRICTA_SIN_HERENCIA";','var DOCUMENT_PERMISSION_POLICY_EXPLICIT_="HERENCIA_JERARQUICA_EXPRESA";','var DOCUMENT_PERMISSION_MIGRATION_PREFIX_="MIGRACION_PERMISOS_DOCUMENTALES_";',extractVar(src,"DOCUMENT_PERMISSION_LEGACY_ACTION_MAP_"),extractVar(src,"DOCUMENT_PERMISSION_LEGACY_PERMISSION_ACTION_MAP_"),...names.map(n=>extract(src,n))].join("\n");const c=sheet([configHeaders,...(configs||[])]),m=sheet([RH,...rules]),x={validateRolePermission:()=>({authorized:false}),__logs:[]};x.logStructuredEvent=(...args)=>x.__logs.push(args);x.ss={getSheetByName:n=>n==="ConfiguracionInstitucional"?c:n==="MatrizPermisosDocumentales"?m:null};vm.runInNewContext(code,x);return x;}
const ctx={institutionId:"I1",service:"ACADEMIC",userId:"U1",role:"Docente",category:"MEDICA",sensitivity:"RESTRINGIDO",departmentId:"D1",relationship:"SELF",documentId:"DOC1"};
test("TASK-139 mantiene 18 operaciones atómicas",()=>assert.equal(OPS.length,18));
test("la política estricta no hereda descarga desde metadatos",()=>{const x=engine("ACADEMIC",[["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","A",""]],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",AllowInheritance:true,InheritedOperationsJSON:'["DOWNLOAD_ORIGINAL"]'})]);assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL").allowed,false);});
test("DENY explícito prevalece sobre ALLOW general",()=>{const x=engine("ACADEMIC",[["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","A",""]],[row({RuleID:"A",Category:"MEDICA",Sensitivity:"RESTRINGIDO"}),row({RuleID:"D",Effect:"DENY",Category:"MEDICA",Sensitivity:"RESTRINGIDO"})]);const d=x.evaluateDocumentPermission_(x.ss,ctx,"READ_METADATA");assert.equal(d.allowed,false);assert.equal(d.source,"EXPLICIT_DENY");});
test("herencia solo con política expresa y operación declarada",()=>{const x=engine("ACADEMIC",[["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","A",""],["I1","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","HERENCIA_JERARQUICA_EXPRESA","A",""]],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",AllowInheritance:true,InheritedOperationsJSON:'["DOWNLOAD_ORIGINAL"]'})]);const d=x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL");assert.equal(d.allowed,true);assert.equal(d.inherited,true);});
test("excepción temporal expirada deniega",()=>{const x=engine("ACADEMIC",[["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","A",""]],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"DOWNLOAD_ORIGINAL",RuleType:"TEMPORARY",ExpiresAt:"2000-01-01T00:00:00Z"})]);assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL").allowed,false);});
test("revocación surte efecto en la siguiente evaluación",()=>{const x=engine("ACADEMIC",[["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","A",""]],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"DOWNLOAD_ORIGINAL"})]);assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL").allowed,true);x.ss.getSheetByName("MatrizPermisosDocumentales").getDataRange().getValues()[1][18]="REVOCADA";assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL").allowed,false);});
for(const s of ["USER","ACADEMIC","ACCOUNTING"])test(s+" transición legacy requiere RBAC y no permite bypass",()=>{const x=engine(s,null,[]);x.evaluateDocumentPermission_=()=>({allowed:null,legacyFallback:true,source:"LEGACY_RBAC_TRANSITION"});if(s==="ACCOUNTING")x.validateRolePermission=(a,n,p)=>({authorized:!!a&&a.authorized&&n==="getEmployeeDocuments"&&p.ok});else x.validateRolePermission=(n,p)=>({authorized:n==="getStudentDocuments"&&p.ok});const base={institutionId:"I1",service:s,userId:"U1",role:"Docente"};assert.equal(x.assertDocumentOperationPermission_(x.ss,base,"READ_METADATA").authorized,false);assert.equal(x.assertDocumentOperationPermission_(x.ss,Object.assign({},base,{legacyAction:s==="ACCOUNTING"?"getEmployeeDocuments":"getStudentDocuments",payload:{ok:true},actor:{authorized:true}}),"READ_METADATA").authorized,true);});
test("identidad académica incluye institución verificada y falla cerrada si falta",()=>{const fn=extract(source("ACADEMIC"),"getVerifiedAcademicIdentity_"),x={getRequestSessionToken_:()=>"T",getVerifiedRequestSessionClaims_:()=>({userId:"U",role:"Docente",institutionId:"I1"})};vm.runInNewContext(fn,x);assert.equal(x.getVerifiedAcademicIdentity_({}).institutionId,"I1");const y={getRequestSessionToken_:()=>"T",getVerifiedRequestSessionClaims_:()=>({userId:"U",role:"Docente"})};vm.runInNewContext(fn,y);assert.equal(y.getVerifiedAcademicIdentity_({}).authorized,false);const z={getRequestSessionToken_:()=>"T",getVerifiedRequestSessionClaims_:()=>({userId:"U",role:"Docente"}),getPermissionMatrixInstitutionId_:()=>"INST-CONFIG"};vm.runInNewContext(fn,z);const configured=z.getVerifiedAcademicIdentity_({});assert.equal(configured.authorized,true);assert.equal(configured.institutionId,"INST-CONFIG");});
test("operaciones académicas y contables adjuntan acción legacy estática",()=>{const a=source("ACADEMIC"),c=source("ACCOUNTING");for(const [s,n] of [["ACADEMIC","getStudentDocuments"],["ACADEMIC","getStudentDocumentFile_"],["ACADEMIC","restoreDocumentVersion"],["ACADEMIC","updateDocumentStatus"],["ACADEMIC","uploadStudentDocument"],["ACCOUNTING","getEmployeeDocuments"],["ACCOUNTING","getEmployeeDocumentFile"],["ACCOUNTING","uploadEmployeeDocument"],["ACCOUNTING","uploadPaymentVoucher"],["ACCOUNTING","getPaymentVouchers"],["ACCOUNTING","getPaymentVoucherFile"],["ACCOUNTING","reviewPaymentVoucher"]]){const b=extract(s==="ACADEMIC"?a:c,n);assert.match(b,/assertDocumentOperationPermission_/);assert.match(b,/legacyAction\s*:/);}});
test("USER transmite acción legacy al motor y aplica permisos a operaciones documentales",()=>{const u=source("USER");assert.match(u,/legacyAction:String\(r\.legacyAction\|\|""\)\.trim\(\)/);for(const [n,act] of [["getAdministrativeRequestAttachment","getAdministrativeRequestAttachment"],["registerDepartmentalDocumentDelivery","registerDepartmentalDocumentDelivery"],["getMyDocumentDeliveries","getMyDocumentDeliveries"],["openDepartmentalDocumentDelivery","openDepartmentalDocumentDelivery"],["revokeDepartmentalDocumentDeliveryLink","revokeDepartmentalDocumentDeliveryLink"],["getAdministrativeRequests","getAdministrativeRequests"],["updateRequestStatus","updateRequestStatus"],["registerPhysicalFormReception","registerPhysicalFormReception"],["processWorkflowDecision","processWorkflowDecision"],["registerDocumentSignature","registerDocumentSignature"],["getLegacyDocumentInventory","getLegacyDocumentInventory"],["registerLegacyDocumentInventory","registerLegacyDocumentInventory"]]){const body=extract(u,n);if(n==="getAdministrativeRequestAttachment"){assert.match(body,/legacyAction:attachmentLegacyAction/);assert.match(body,/var attachmentLegacyAction = payload && payload.verifyOnly === true \? "verifyDocumentEvidenceIntegrity" : "getAdministrativeRequestAttachment"/);}else if(n==="getAdministrativeRequests"){assert.match(body,/var permissionLegacyAction = String\(request\._documentPermissionLegacyAction \|\| "getAdministrativeRequests"\)/);assert.match(body,/legacyAction:permissionLegacyAction/);}else assert.match(body,new RegExp('legacyAction:"'+act+'"'));}});


test("los alias de bandeja y despacho conservan la operación documental canónica",()=>{
 const user=source("USER");
 assert.match(user,/getMyDepartmentalOutbox:\["READ_METADATA"\]/);
 assert.match(user,/sendInstitutionalDispatch:\["SHARE"\]/);
 assert.match(user,/sendInstitutionalDispatchBatch:\["SHARE"\]/);
 assert.match(user,/getMyDepartmentalOutbox:"getDepartmentalOutbox"/);
 assert.match(user,/sendInstitutionalDispatch:"registerDepartmentalDocumentDelivery"/);
});

test("la interfaz administrativa expone matriz por rol, simulación y edición segura de reglas",()=>{
 assert.match(institutionalAdminHtml,/id="document-permission-summary-head"/);
 assert.match(institutionalAdminHtml,/id="document-permission-rule-id"/);
 assert.match(documentPermissionAdminJs,/renderDocumentPermissionSummary\(services,roles,operations,response\.rules\)/);
 assert.match(documentPermissionAdminJs,/edit\.addEventListener\('click'/);
 assert.match(documentPermissionAdminJs,/ruleId:docPermValue\('document-permission-rule-id'\)/);
 assert.match(documentPermissionAdminJs,/fetchApi\('USER','saveDocumentPermissionRule',rule\)/);
});


test("los inicializadores de matriz y auditoría toleran creación concurrente sin duplicar encabezados",()=>{
 const src=source("USER");
 const code=['var DOCUMENT_PERMISSION_RULE_HEADERS_='+JSON.stringify(RH)+';','var DOCUMENT_PERMISSION_AUDIT_HEADERS_='+JSON.stringify(AH)+';',extract(src,"ensureDocumentPermissionMatrixSheet_"),extract(src,"ensureDocumentPermissionAuditSheet_")].join("\n");
 const sheets={};
 const makeSheet=()=>{let rows=[];return{getLastRow:()=>rows.length,getRange:(r,c,n,w)=>({getValues:()=>rows.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w)),setValues:values=>values.forEach((row,i)=>{const target=rows[r-1+i]||[];row.forEach((value,j)=>target[c-1+j]=value);rows[r-1+i]=target;})}),getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};};
 const race={MatrizPermisosDocumentales:true,HistorialPermisosDocumentales:true};
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{if(race[name]){race[name]=false;sheets[name]=makeSheet();throw new Error("SHEET_CREATED_CONCURRENTLY");}if(sheets[name])throw new Error("SHEET_ALREADY_EXISTS");return(sheets[name]=makeSheet());}};
 const x={};vm.runInNewContext(code,x);
 const matrix=x.ensureDocumentPermissionMatrixSheet_(ss),matrixAgain=x.ensureDocumentPermissionMatrixSheet_(ss);
 const audit=x.ensureDocumentPermissionAuditSheet_(ss),auditAgain=x.ensureDocumentPermissionAuditSheet_(ss);
 assert.equal(matrix.getLastRow(),1);assert.equal(matrixAgain.getLastRow(),1);
 assert.equal(audit.getLastRow(),1);assert.equal(auditAgain.getLastRow(),1);
 assert.equal(JSON.stringify(matrix.getDataRange().getValues()[0]),JSON.stringify(RH));
 assert.equal(JSON.stringify(audit.getDataRange().getValues()[0]),JSON.stringify(AH));
});

test("la compensación de migraciones y escrituras localiza filas por identificador, no por último número de fila",()=>{
 for(const service of ["USER","ACADEMIC","ACCOUNTING"]){const src=source(service);assert.match(src,/function findDocumentPermissionConfigRow_\(/);assert.match(src,/function findDocumentPermissionMatrixRowById_\(/);assert.match(src,/function findDocumentPermissionAuditRowById_\(/);assert.match(extract(src,"migrateDocumentPermissionMatrixForService_"),/addedRuleIds/);assert.doesNotMatch(extract(src,"migrateDocumentPermissionMatrixForService_"),/addedRows/);}
 const user=source("USER");assert.match(extract(user,"saveDocumentPermissionRule"),/findDocumentPermissionMatrixRowById_/);assert.match(extract(user,"revokeDocumentPermissionRule"),/findDocumentPermissionAuditRowById_/);assert.match(extract(user,"setDocumentPermissionInheritancePolicy"),/findDocumentPermissionConfigRow_/);
});


test("las identidades verificadas no pueden administrar ni acceder a documentos de otra institución",()=>{
 const user=source("USER"),academic=source("ACADEMIC"),accounting=source("ACCOUNTING");
 const userContext={getUserVerifiedRole:()=>"Director",getIdentityInstitutionId_:()=>"INST-CONFIG",getPermissionMatrixInstitutionId_:()=>"INST-CONFIG",assertDocumentOperationPermission_:()=>({authorized:true})};
 vm.runInNewContext(extract(user,"assertUserDocumentOperationPermission_")+"\n"+extract(user,"getPermissionMatrixAdminContext_"),userContext);
 const userDecision=userContext.assertUserDocumentOperationPermission_({_verifiedUserId:"U1",_verifiedRole:"Director",_verifiedInstitutionId:"INST-OTHER"},"READ_METADATA",{});
 const adminDecision=userContext.getPermissionMatrixAdminContext_({_verifiedUserId:"U1",_verifiedRole:"Director",_verifiedInstitutionId:"INST-OTHER"});
 assert.equal(userDecision.authorized,false);assert.equal(userDecision.code,"DOCUMENT_PERMISSION_INSTITUTION_MISMATCH");
 assert.equal(adminDecision.authorized,false);assert.equal(adminDecision.code,"DOCUMENT_PERMISSION_INSTITUTION_MISMATCH");
 const academicContext={getRequestSessionToken_:()=>"T",getVerifiedRequestSessionClaims_:()=>({userId:"U1",role:"Docente",institutionId:"INST-OTHER"}),getPermissionMatrixInstitutionId_:()=>"INST-CONFIG"};
 vm.runInNewContext(extract(academic,"getVerifiedAcademicIdentity_"),academicContext);
 const academicDecision=academicContext.getVerifiedAcademicIdentity_({});
 assert.equal(academicDecision.authorized,false);assert.equal(academicDecision.code,"ACADEMIC_IDENTITY_INSTITUTION_MISMATCH");
 const accountingContext={PropertiesService:{getScriptProperties:()=>({getProperty:()=>"INST-CONFIG"})},requestAccountingUserAuthorization_:()=>({status:"success",authorized:true,userId:"U1",role:"Director",institutionId:"INST-OTHER"})};
 vm.runInNewContext(extract(accounting,"getVerifiedAccountingIdentity_"),accountingContext);
 const accountingDecision=accountingContext.getVerifiedAccountingIdentity_({sessionToken:"T"});
 assert.equal(accountingDecision.authorized,false);assert.equal(accountingDecision.code,"INSTITUTION_SCOPE_DENIED");
});


test("el diagnóstico de matriz del servicio Developer respeta la institución verificada",()=>{
 const developer=source("DEVELOPER"),code=extract(developer,"runDocumentPermissionMatrixRegressionSuite");
 const properties={getScriptProperties:()=>({getProperty:()=>"INST-A"})};
 const result=new Function("PropertiesService",code+"\nreturn runDocumentPermissionMatrixRegressionSuite({_verifiedInstitutionId:'INST-A',_verifiedClaims:{institutionId:'INST-B'}});")(properties);
 assert.equal(result.status,"error");assert.equal(result.code,"INSTITUTION_SCOPE_DENIED");
});

test("ConfiguracionInstitucional legado conserva su esquema y separa claves por institución",()=>{
 const legacyHeaders=["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"];
 const x=engine("USER",[],[],legacyHeaders);
 const write=x.setDocumentPermissionConfigValue_(x.ss,"INST-A","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","HERENCIA_JERARQUICA_EXPRESA","ADMIN-A");
 assert.equal(write.inserted,true);
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"INST-A","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES").value,"HERENCIA_JERARQUICA_EXPRESA");
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"INST-B","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES").value,"");
 const config=x.ss.getSheetByName("ConfiguracionInstitucional").rows;
 assert.deepEqual(config[0],legacyHeaders);
 assert.equal(config.length,2);
 assert.equal(config[1][0],"__IMA_DOCUMENT_PERMISSION__::INST-A::POLITICA_HERENCIA_PERMISOS_DOCUMENTALES");
 assert.equal(config[1][2],"ACTIVO");assert.equal(config[1][3],"ADMIN-A");
});
test("ConfiguracionInstitucional legado con InstitutionID permite actualización y conserva el tenant",()=>{
 const headers=["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn","InstitutionID"];
 const initial=["POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","ESTRICTA_SIN_HERENCIA","ACTIVO","ADMIN-OLD","2026-01-01","INST-A"];
 const x=engine("USER",[initial],[],headers);
 const write=x.setDocumentPermissionConfigValue_(x.ss,"INST-A","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","HERENCIA_JERARQUICA_EXPRESA","ADMIN-NEW");
 assert.equal(write.inserted,false);assert.equal(write.previous[1],"ESTRICTA_SIN_HERENCIA");
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"INST-A","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES").value,"HERENCIA_JERARQUICA_EXPRESA");
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"INST-B","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES").value,"");
 assert.equal(x.ss.getSheetByName("ConfiguracionInstitucional").rows[1][5],"INST-A");
 assert.equal(x.findDocumentPermissionConfigRow_(x.ss.getSheetByName("ConfiguracionInstitucional"),"INST-A","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES"),2);
});
test("ConfiguracionInstitucional rechaza duplicados e inactivos sin conceder valores",()=>{
 const headers=["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"];
 const key="__IMA_DOCUMENT_PERMISSION__::INST-A::MIGRACION_PERMISOS_DOCUMENTALES_USER_V1";
 const x=engine("USER",[[key,"COMPLETADA","INACTIVO","ADMIN","2026-01-01"]],[],headers);
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"INST-A","MIGRACION_PERMISOS_DOCUMENTALES_USER_V1").code,"DOCUMENT_PERMISSION_CONFIG_INACTIVE");
 const dup=engine("USER",[[key,"COMPLETADA","ACTIVO","ADMIN","2026-01-01"],[key,"COMPLETADA","ACTIVO","ADMIN","2026-01-02"]],[],headers);
 assert.equal(dup.getDocumentPermissionConfigValue_(dup.ss,"INST-A","MIGRACION_PERMISOS_DOCUMENTALES_USER_V1").code,"DOCUMENT_PERMISSION_CONFIG_AMBIGUOUS");
});
test("el diagnóstico Developer admite configuración institucional legado tenant-key-value",()=>{
 const developer=source("DEVELOPER"),code=extract(developer,"runDocumentPermissionMatrixRegressionSuite");
 const headers=["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"],prefix="__IMA_DOCUMENT_PERMISSION__::INST-A::";
 const configRows=[headers,[prefix+"POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","ESTRICTA_SIN_HERENCIA","ACTIVO","ADMIN","2026-12-04"],
  ...["USER","ACADEMIC","ACCOUNTING"].map(service=>[prefix+"MIGRACION_PERMISOS_DOCUMENTALES_"+service+"_V1","COMPLETADA","ACTIVO","ADMIN","2026-12-04"])];
 const makeSheet=rows=>({getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),getRange:(r,c,n,w)=>({getValues:()=>rows.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w))})});
 const sheets={MatrizPermisosDocumentales:makeSheet([RH]),HistorialPermisosDocumentales:makeSheet([AH]),ConfiguracionInstitucional:makeSheet(configRows)};
 const properties={getScriptProperties:()=>({getProperty:()=>"INST-A"})};
 const result=new Function("PropertiesService","SpreadsheetApp","SPREADSHEET_ID",code+"\nreturn runDocumentPermissionMatrixRegressionSuite({});")(properties,{openById:()=>({getSheetByName:name=>sheets[name]||null})},"SS");
 assert.equal(result.status,"success",JSON.stringify(result.errors));assert.deepEqual(result.errors,[]);assert.deepEqual(configRows[0],headers);
});


test("consulta de metadatos no concede descarga del binario",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","ADMIN",""];
 const x=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"READ_METADATA"})]);
 assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"READ_METADATA").allowed,true);
 const download=x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL");
 assert.equal(download.allowed,false);assert.equal(download.source,"DEFAULT_DENY");
});
test("vista previa no concede reemplazo y descarga no concede edición",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","ADMIN",""];
 const preview=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"PREVIEW_CONTENT"})]);
 assert.equal(preview.evaluateDocumentPermission_(preview.ss,ctx,"PREVIEW_CONTENT").allowed,true);
 assert.equal(preview.evaluateDocumentPermission_(preview.ss,ctx,"REPLACE").allowed,false);
 const download=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"DOWNLOAD_ORIGINAL"})]);
 assert.equal(download.evaluateDocumentPermission_(download.ss,ctx,"DOWNLOAD_ORIGINAL").allowed,true);
 assert.equal(download.evaluateDocumentPermission_(download.ss,ctx,"EDIT_METADATA").allowed,false);
 assert.equal(download.evaluateDocumentPermission_(download.ss,ctx,"REPLACE").allowed,false);
});
test("una excepción temporal vigente requiere motivo y conserva procedencia",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","ADMIN",""];
 const expiry=new Date(Date.now()+60000).toISOString();
 const x=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"DOWNLOAD_ORIGINAL",RuleType:"TEMPORARY",ExpiresAt:expiry,Reason:"Justificación aprobada"})]);
 const decision=x.evaluateDocumentPermission_(x.ss,ctx,"DOWNLOAD_ORIGINAL");
 assert.equal(decision.allowed,true);assert.equal(decision.source,"TEMPORARY_EXCEPTION");
 assert.equal(decision.ruleId,"R1");assert.equal(decision.expiresAt,expiry);
});
test("aprobar un documento no habilita la administración de la matriz",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","ADMIN",""];
 const x=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"APPROVE"})]);
 assert.equal(x.evaluateDocumentPermission_(x.ss,ctx,"APPROVE").allowed,true);
 x.getUserVerifiedRole=()=>"Docente";x.getPermissionMatrixInstitutionId_=()=>"I1";
 vm.runInNewContext(extract(source("USER"),"getPermissionMatrixAdminContext_")+"\n"+extract(source("USER"),"saveDocumentPermissionRule"),x);
 const result=x.saveDocumentPermissionRule({_verifiedUserId:"U1",rule:{service:"ACADEMIC",role:"Docente",operation:"APPROVE",effect:"ALLOW"}});
 assert.equal(result.status,"error");assert.equal(result.code,"PERMISSION_MATRIX_ADMIN_REQUIRED");
});
test("el backend deniega la descarga directa aunque el usuario tenga metadatos",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_ACADEMIC_V1","COMPLETADA","ADMIN",""];
 const x=engine("ACADEMIC",[marker],[row({Category:"MEDICA",Sensitivity:"RESTRINGIDO",Operation:"READ_METADATA"})]);
 x.validateRolePermission=()=>({authorized:true});
 const decision=x.assertDocumentOperationPermission_(x.ss,Object.assign({},ctx,{legacyAction:"getStudentDocuments",payload:{},actor:{authorized:true}}),"DOWNLOAD_ORIGINAL");
 assert.equal(decision.authorized,false);assert.equal(decision.code,"DOCUMENT_PERMISSION_DENIED");
});
test("la consulta efectiva expone las operaciones y la procedencia de cada decisión",()=>{
 const marker=["I1","MIGRACION_PERMISOS_DOCUMENTALES_USER_V1","COMPLETADA","ADMIN",""];
 const x=engine("USER",[marker],[row({Service:"USER",Operation:"READ_METADATA"})]);
 x.ROLE_PERMISSIONS={Docente:[]};x.getUserVerifiedRole=()=>"Administrador";
 x.getPermissionMatrixInstitutionId_=()=>"I1";x.SPREADSHEET_ID="SS";x.SpreadsheetApp={openById:()=>x.ss};
 vm.runInNewContext(extract(source("USER"),"getPermissionMatrixAdminContext_")+"\n"+extract(source("USER"),"getEffectiveDocumentPermissions"),x);
 const result=x.getEffectiveDocumentPermissions({_verifiedUserId:"ADMIN-1",service:"USER",userId:"U1",role:"Docente",documentId:"DOC-1"});
 assert.equal(result.status,"success");assert.equal(result.context.source,"ADMIN_PROVIDED_SIMULATION");
 const metadata=result.permissions.find(item=>item.operation==="READ_METADATA");
 const download=result.permissions.find(item=>item.operation==="DOWNLOAD_ORIGINAL");
 assert.equal(metadata.allowed,true);assert.equal(metadata.source,"EXPLICIT_ALLOW");assert.equal(metadata.ruleId,"R1");
 assert.equal(download.allowed,false);assert.equal(download.source,"DEFAULT_DENY");
});
test("revocar conserva la regla y añade auditoría con invalidación de seguridad",()=>{
 const body=extract(source("USER"),"revokeDocumentPermissionRule");
 assert.match(body,/next\[18\]="REVOCADA"/);
 assert.match(body,/auditSheet\.appendRow\(auditRecord\)/);
 assert.match(body,/incrementSecurityVersionLocked_/);
 assert.doesNotMatch(body,/sheet\.deleteRow\(/);
 assert.match(documentPermissionAdminJs,/fetchApi\('USER','revokeDocumentPermissionRule'/);
 assert.match(documentPermissionAdminJs,/fetchApi\('USER','getEffectiveDocumentPermissions'/);
});
test("la inicialización concurrente de ConfiguracionInstitucional reutiliza la hoja creada",()=>{
 const headers=["Clave","Valor","Estado","ActualizadoPor","ActualizadoEn"];
 const x=engine("USER",[],[],headers),original=x.ss.getSheetByName;
 let first=true;
 x.ss.getSheetByName=name=>{
  if(name==="ConfiguracionInstitucional"&&first){first=false;return null;}
  return original(name);
 };
 x.ss.insertSheet=()=>{throw new Error("SHEET_CREATED_CONCURRENTLY");};
 const result=x.setDocumentPermissionConfigValue_(x.ss,"I1","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES","ESTRICTA_SIN_HERENCIA","ADMIN");
 assert.equal(result.inserted,true);
 assert.equal(x.getDocumentPermissionConfigValue_(x.ss,"I1","POLITICA_HERENCIA_PERMISOS_DOCUMENTALES").value,"ESTRICTA_SIN_HERENCIA");
 assert.equal(x.ss.getSheetByName("ConfiguracionInstitucional").rows.length,2);
});

test("la matriz institucional vive en Dirección; Desarrollador conserva solo diagnóstico técnico",()=>{
 assert.doesNotMatch(dashboardHtml,/id="document-permission-matrix-section"/);
 assert.match(dashboardHtml,/id="document-permission-diagnostics-section"/);
 assert.match(institutionalAdminHtml,/id="document-permission-matrix-section"/);
 assert.match(institutionalAdminHtml,/js\/document-permission-admin\.js/);
 assert.match(documentPermissionAdminJs,/\['Administrador','Director'\]/);
 assert.match(documentPermissionAdminJs,/fetchApi\('USER','getDocumentPermissionMatrix'/);
 assert.doesNotMatch(dashboardJs,/fetchApi\('USER','getDocumentPermissionMatrix'/);
 assert.match(dashboardJs,/fetchApi\('DEVELOPER','runDocumentPermissionMatrixRegressionSuite'/);
 const userSource=source("USER");
 const directorStart=userSource.indexOf('"Director": ['),subdirectorStart=userSource.indexOf('"Subdirector":',directorStart);
 const directorBlock=userSource.slice(directorStart,subdirectorStart);
 assert.match(directorBlock,/getDocumentPermissionMatrix/);
 assert.match(directorBlock,/saveDocumentPermissionRule/);
 assert.match(directorBlock,/revokeDocumentPermissionRule/);
 const developerStart=userSource.indexOf('"Desarrollador": ['),developerEnd=userSource.indexOf('],',developerStart);
 const developerBlock=developerStart>=0?userSource.slice(developerStart,developerEnd+2):"";
 assert.doesNotMatch(developerBlock,/getDocumentPermissionMatrix|saveDocumentPermissionRule|revokeDocumentPermissionRule/);
});


for (const service of ["USER", "ACADEMIC", "ACCOUNTING"]) {
  const marker = ["I1", "MIGRACION_PERMISOS_DOCUMENTALES_" + service + "_V1", "COMPLETADA", "ADMIN", ""];
  const medicalContext = Object.assign({}, ctx, { service: service, category: "INCAPACIDAD_MEDICA", sensitivity: "RESTRINGIDO" });
  test(service + " deniega permisos wildcard o MIGRATED_RBAC para documentos médicos", () => {
    const migrated = engine(service, [marker], [row({ Service: service, RuleType: "MIGRATED_RBAC", Category: "*", Sensitivity: "*" })]);
    const broad = engine(service, [marker], [row({ Service: service, RuleType: "STANDARD", Category: "*", Sensitivity: "*" })]);
    assert.equal(migrated.evaluateDocumentPermission_(migrated.ss, medicalContext, "READ_METADATA").allowed, false);
    assert.equal(broad.evaluateDocumentPermission_(broad.ss, medicalContext, "READ_METADATA").allowed, false);
  });
  test(service + " permite documentos sensibles solo con categoría y sensibilidad explícitas", () => {
    const explicit = engine(service, [marker], [row({ Service: service, Category: "INCAPACIDAD_MEDICA", Sensitivity: "RESTRINGIDO" })]);
    assert.equal(explicit.evaluateDocumentPermission_(explicit.ss, medicalContext, "READ_METADATA").allowed, true);
    const missingSensitivity = engine(service, [marker], [row({ Service: service, Category: "INCAPACIDAD_MEDICA", Sensitivity: "*" })]);
    assert.equal(missingSensitivity.evaluateDocumentPermission_(missingSensitivity.ss, medicalContext, "READ_METADATA").allowed, false);
    const disciplinaryContext = Object.assign({}, medicalContext, { category: "MEDIDA_DISCIPLINARIA", sensitivity: "INTERNO" });
    const disciplinary = engine(service, [marker], [row({ Service: service, Category: "MEDIDA_DISCIPLINARIA", Sensitivity: "INTERNO" })]);
    assert.equal(disciplinary.evaluateDocumentPermission_(disciplinary.ss, disciplinaryContext, "READ_METADATA").allowed, true);
  });
  test(service + " bloquea fallback RBAC para documentos sensibles y audita la denegación", () => {
    const x = engine(service, null, []);
    x.validateRolePermission = service === "ACCOUNTING"
      ? (actor, action, payload) => ({ authorized: true })
      : (action, payload) => ({ authorized: true });
    const actor = { authorized: true, userId: "U1", role: "Docente", institutionId: "I1" };
    const result = x.assertDocumentOperationPermission_(x.ss, Object.assign({}, medicalContext, {
      actor: actor,
      legacyAction: service === "ACCOUNTING" ? "getEmployeeDocuments" : "getStudentDocuments",
      payload: { documentId: "DOC-9" }
    }), "DOWNLOAD_ORIGINAL");
    assert.equal(result.authorized, false);
    assert.equal(result.code, "SENSITIVE_DOCUMENT_EXPLICIT_PERMISSION_REQUIRED");
    assert.equal(x.__logs.length, 1);
    assert.equal(x.__logs[0][3], "DOCUMENT_ACCESS_DENIED");
    assert.equal(JSON.stringify(x.__logs[0][5]).includes("fileName"), false);
  });
  test(service + " conserva fallback RBAC para documentos no sensibles", () => {
    const x = engine(service, null, []);
    x.validateRolePermission = service === "ACCOUNTING"
      ? (actor, action, payload) => ({ authorized: true })
      : (action, payload) => ({ authorized: true });
    const actor = { authorized: true, userId: "U1", role: "Docente", institutionId: "I1" };
    const result = x.assertDocumentOperationPermission_(x.ss, Object.assign({}, medicalContext, {
      category: "CONTRATO", sensitivity: "INTERNO", actor: actor,
      legacyAction: service === "ACCOUNTING" ? "getEmployeeDocuments" : "getStudentDocuments",
      payload: { documentId: "DOC-10" }
    }), "READ_METADATA");
    assert.equal(result.authorized, true);
    assert.equal(x.__logs.length, 0);
  });
}
