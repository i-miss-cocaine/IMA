"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const institution={authorized:true,role:"Director",userId:"DIR-1"},department={authorized:false,code:"INSTITUTION_SCOPE_REQUIRED"};
function sheet(rows){return{rows,getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getRange:(row,col)=>({setValue:value=>{rows[row-1][col-1]=value;}})};}
function context(options={}){
 const state={scopeCalls:0,openCalls:0,lockCalls:0,releases:0,writes:0};
 const users=sheet([["UserID"],["USER-1"]]),delegations=sheet([["DelegacionID","Delegante","Delegado","X","X","X","X","Estado"],["DEL-1","MISSING","USER-1","","","","","Activa"]]);
 const affiliations=sheet([["AdscripcionID","UserID","X","X","X","X","Estado"],["ADS-1","MISSING","","","","","Activa"]]);
 const ss={getSheetByName:name=>({Usuarios:users,DelegacionesSeguridad:delegations,HistorialAdscripciones:affiliations}[name]||null)};
 const locks={waitLock:()=>{state.lockCalls++;if(options.lockError)throw Error("LOCK_TIMEOUT");},releaseLock:()=>{state.releases++;}};
 let scopeCall=0;
 return{SPREADSHEET_ID:"SS-1",getUserVerifiedRole:()=> "Director",
  getInstitutionalDepartmentScope_:()=>{state.scopeCalls++;scopeCall++;if(options.scopeSequence)return options.scopeSequence[Math.min(scopeCall-1,options.scopeSequence.length-1)];return options.scope||{status:"success",institutionWide:true};},
  getVerifiedInstitutionWideAuditContext_:null,
  SpreadsheetApp:{openById:()=>{state.openCalls++;return ss;}},
  LockService:{getScriptLock:()=>locks},
  auditIdentityMappingConsistency_:()=>[],
  logStructuredEvent:()=>{},
  state,users,delegations,affiliations};
}
const helper=extract("getVerifiedInstitutionWideAuditContext_");
test("auditoría de identidades deniega ámbito departamental antes de abrir hojas",()=>{
 const c=context({scope:{status:"success",institutionWide:false}});vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:true});assert.equal(r.status,"error");assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(c.state.openCalls,0);assert.equal(c.state.lockCalls,0);assert.equal(c.state.writes,0);
});
test("auditoría de solo lectura exige alcance institucional y no adquiere lock",()=>{
 const c=context();vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:false});assert.equal(r.status,"success");
 assert.equal(r.resumen.inconsistenciasDetectadas,2);assert.equal(r.resumen.inconsistenciasCorregidas,0);
 assert.equal(c.state.lockCalls,0);assert.equal(c.state.releases,0);
});
test("autoFix requiere boolean true, bloquea la operación y corrige solo filas huérfanas",()=>{
 const c=context();vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:true});assert.equal(r.status,"success");
 assert.equal(r.resumen.inconsistenciasCorregidas,2);assert.equal(c.delegations.rows[1][7],"Revocada");assert.equal(c.affiliations.rows[1][6],"Inactiva");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("autoFix no se activa por una cadena enviada por el cliente",()=>{
 const c=context();vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:"true"});assert.equal(r.status,"success");
 assert.equal(r.resumen.modoAutoCorreccion,false);assert.equal(r.resumen.inconsistenciasCorregidas,0);assert.equal(c.state.lockCalls,0);
});
test("la pérdida de alcance después del lock cancela la corrección sin abrir hojas",()=>{
 const c=context({scopeSequence:[{status:"success",institutionWide:true},department]});vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:true});assert.equal(r.status,"error");assert.equal(r.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);assert.equal(c.state.openCalls,0);
});
test("un lock ocupado impide toda lectura y escritura de autoFix",()=>{
 const c=context({lockError:true});vm.runInNewContext(helper+"\n"+extract("auditAndReconcileIdentityInconsistencies"),c);
 const r=c.auditAndReconcileIdentityInconsistencies({autoFix:true});assert.equal(r.status,"error");assert.equal(r.code,"IDENTITY_RECONCILIATION_LOCK_TIMEOUT");
 assert.equal(c.state.openCalls,0);assert.equal(c.state.releases,0);
});
