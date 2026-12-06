"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const departmentScope={status:"success",institutionWide:false,departmentIds:["DEP-A"]},institutionScope={status:"success",institutionWide:true,departmentIds:[],institutionId:"INST-1"};
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};}
function context(options={}){const state={scopeCalls:0,openCalls:0,reads:0};const sheets={
 BitacoraEventos:sheet([["ID","Fecha","Tipo","UserID","Rol","Modulo","Accion","Resultado","Detalles","CorrelationID"],["EV-1","2026-12-01T10:00:00Z","LOGIN","USER-1","Director","USER","LOGIN","OK","Ingreso","CORR-1"]]),
 BitacoraTraceability:sheet([["CorrelationID","Origen","Destino","Accion","Estado","Duracion","Error","Fecha"]]),
 Usuarios:sheet([["UserID","Nombre","Email","Telefono","EmailContacto","Fecha","Rol","Estado","InstitutionID","PersonaID","EstadoCuenta","X","UltimoAcceso"],["USER-1","Persona 1","","","user@example.test","","Director","","INST-1","","Activa","","2026-11-30"]])};
 const ss={getSheetByName:n=>{state.reads++;return sheets[n]||null;}};
 return{SPREADSHEET_ID:"SS-1",getUserVerifiedRole:()=>options.role===null?"NO_ACCESS":options.role||"Director",
 getInstitutionalDepartmentScope_:()=>{state.scopeCalls++;if(options.scopeError)throw Error(options.scopeError);return options.scope||departmentScope;},getDynamicPermissionsForRole:()=>true,
 SpreadsheetApp:{openById:()=>{state.openCalls++;return ss;}},getSheetOrThrow:(s,n)=>{const v=s.getSheetByName(n);if(!v)throw Error("SHEET_NOT_FOUND");return v;},
 getSecurityDelegations:()=>({status:"success",delegations:[]}),logStructuredEvent:()=>{},state};}
const helper=extract("getVerifiedInstitutionWideAuditContext_");
test("el contexto de auditoría rechaza identidad ausente",()=>{const c=context({role:null});vm.runInNewContext(helper,c);const r=c.getVerifiedInstitutionWideAuditContext_({});assert.equal(r.authorized,false);assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");});
test("el contexto de auditoría falla cerrado si el alcance no está configurado",()=>{const c=context({scopeError:"ROLE_SCOPE_NOT_INITIALIZED"});vm.runInNewContext(helper,c);const r=c.getVerifiedInstitutionWideAuditContext_({});assert.equal(r.authorized,false);assert.equal(r.code,"ROLE_SCOPE_NOT_INITIALIZED");});
test("el contexto de auditoría deniega un ámbito departamental",()=>{const c=context();vm.runInNewContext(helper,c);const r=c.getVerifiedInstitutionWideAuditContext_({});assert.equal(r.authorized,false);assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");});
test("getPaginatedAuditLogReport no lee bitácoras en ámbito departamental",()=>{const c=context();vm.runInNewContext(helper+"\n"+extract("getPaginatedAuditLogReport"),c);const r=c.getPaginatedAuditLogReport({});assert.equal(r.status,"error");assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");assert.equal(c.state.openCalls,0);assert.equal(c.state.reads,0);});
test("getPaginatedAuditLogReport conserva lectura con ámbito institucional",()=>{const c=context({scope:institutionScope});vm.runInNewContext(helper+"\n"+extract("getPaginatedAuditLogReport"),c);const r=c.getPaginatedAuditLogReport({});assert.equal(r.status,"success");assert.equal(r.items.length,1);assert.equal(r.items[0].id,"EV-1");});
test("generatePrivilegeAndAccountAuditReport no expone usuarios en ámbito departamental",()=>{const c=context();vm.runInNewContext(helper+"\n"+extract("generatePrivilegeAndAccountAuditReport"),c);const r=c.generatePrivilegeAndAccountAuditReport({});assert.equal(r.status,"error");assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");assert.equal(c.state.openCalls,0);assert.equal(c.state.reads,0);});
test("generatePrivilegeAndAccountAuditReport permite inventario global con ámbito institucional",()=>{const c=context({scope:institutionScope});vm.runInNewContext(helper+"\n"+extract("generatePrivilegeAndAccountAuditReport"),c);const r=c.generatePrivilegeAndAccountAuditReport({});assert.equal(r.status,"success");assert.equal(r.resumen.totalCuentasRegistradas,1);assert.equal(r.cuentasPrivilegiadas[0].userId,"USER-1");});
