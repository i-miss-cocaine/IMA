"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const headers=["Entidad","Prefijo","UltimoNumero","FechaActualizacion"];
function makeSheet(initialRows){
 const rows=initialRows.map(row=>row.slice());
 return {rows,getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),
  getRange:(row,column)=>({setValues:values=>{values.forEach((line,i)=>line.forEach((value,j)=>{rows[row-1+i][column-1+j]=value;}));}}),
  appendRow:row=>rows.push(row.slice())};
}
function harness(options={}){
 const state={events:[],lockCalls:0,releases:0,opens:0,inserts:0,flushes:0};
 let sheet=options.sheetRows===null?null:makeSheet(options.sheetRows||[headers,["Alumno","STU-",4,new Date("2026-01-01T00:00:00Z")]]);
 const ss={getSheetByName:name=>{state.events.push("getSheet:"+name);return name==="SecuenciasIDs"?sheet:null;},
  insertSheet:name=>{state.events.push("insertSheet:"+name);state.inserts++;sheet=makeSheet([]);return sheet;}};
 const context={SPREADSHEET_ID:"SS-1",LockService:{getScriptLock:()=>({tryLock:()=>{state.events.push("lock");state.lockCalls++;return options.lockAvailable!==false;},releaseLock:()=>{state.events.push("release");state.releases++;}})},
  SpreadsheetApp:{openById:()=>{state.events.push("open");state.opens++;return ss;},flush:()=>{state.events.push("flush");state.flushes++;}},
  state};
 vm.runInNewContext(extract("generateInstitutionalId"),context);
 vm.runInNewContext(extract("clearRequestAuthorizationContext_"),context);
 return context;
}
test("generateInstitutionalId queda declarado en ámbito global y no anidado en el finally anterior",()=>{
 const start=source.indexOf("function reopenAdmissionRequest(");
 const end=source.indexOf("// [TAREA-F5-001]",start);
 assert.ok(start>=0&&end>start);
 const context={};
 vm.runInNewContext(source.slice(start,end),context);
 assert.equal(typeof context.reopenAdmissionRequest,"function");
 assert.equal(typeof context.generateInstitutionalId,"function");
});
test("generateInstitutionalId ignora skipLock/isInternalCall del payload y bloquea antes de abrir Sheets",()=>{
 const c=harness();
 const first=c.generateInstitutionalId({entityType:"Alumno",prefix:"STU-",skipLock:true,isInternalCall:true});
 const second=c.generateInstitutionalId({entityType:"Alumno",prefix:"STU-",skipLock:true,isInternalCall:true});
 assert.equal(first.generatedId,"STU-000005");assert.equal(second.generatedId,"STU-000006");
 assert.equal(c.state.lockCalls,2);assert.equal(c.state.releases,2);
 assert.ok(c.state.events.indexOf("lock")<c.state.events.indexOf("open"));
});
test("generateInstitutionalId solo omite el lock cuando el llamador interno entrega lockAlreadyHeld",()=>{
 const c=harness();
 const result=c.generateInstitutionalId({entityType:"Alumno",prefix:"STU-"},true);
 assert.equal(result.generatedId,"STU-000005");assert.equal(c.state.lockCalls,0);assert.equal(c.state.releases,0);
 assert.equal(c.state.events[0],"open");
});
test("generateInstitutionalId crea SecuenciasIDs dentro del lock",()=>{
 const c=harness({sheetRows:null});
 const result=c.generateInstitutionalId({entityType:"Admision",prefix:"ADM-"});
 assert.equal(result.generatedId,"ADM-000001");assert.equal(c.state.inserts,1);
 assert.ok(c.state.events.indexOf("lock")<c.state.events.indexOf("open"));
 assert.ok(c.state.events.indexOf("lock")<c.state.events.indexOf("insertSheet:SecuenciasIDs"));
});
test("generateInstitutionalId falla antes de abrir Sheets cuando no adquiere el lock",()=>{
 const c=harness({lockAvailable:false});
 assert.throws(()=>c.generateInstitutionalId({entityType:"Alumno"}),/Servicio ocupado/);
 assert.equal(c.state.opens,0);assert.equal(c.state.inserts,0);assert.equal(c.state.releases,0);
});
test("generateInstitutionalId rechaza secuencias duplicadas, esquema inválido y prefijos contradictorios",()=>{
 const duplicated=harness({sheetRows:[headers,["Alumno","STU-",4,""],["Alumno","STU-",7,""]]});
 assert.throws(()=>duplicated.generateInstitutionalId({entityType:"Alumno",prefix:"STU-"}),/ID_SEQUENCE_AMBIGUOUS/);
 const malformed=harness({sheetRows:[["Entidad","UltimoNumero"],["Alumno",4]]});
 assert.throws(()=>malformed.generateInstitutionalId({entityType:"Alumno"}),/ID_SEQUENCE_SCHEMA_MISMATCH/);
 const prefixConflict=harness();
 assert.throws(()=>prefixConflict.generateInstitutionalId({entityType:"Alumno",prefix:"STD-"}),/ID_SEQUENCE_PREFIX_CONFLICT/);
});
test("clearRequestAuthorizationContext_ elimina los indicadores internos controlados por el cliente",()=>{
 const c=harness(),payload={skipLock:true,isInternalCall:true,_verifiedUserId:"spoof",_verifiedRole:"Director"};
 c.clearRequestAuthorizationContext_(payload);
 assert.equal(Object.hasOwn(payload,"skipLock"),false);assert.equal(Object.hasOwn(payload,"isInternalCall"),false);
 assert.equal(Object.hasOwn(payload,"_verifiedUserId"),false);assert.equal(Object.hasOwn(payload,"_verifiedRole"),false);
});
