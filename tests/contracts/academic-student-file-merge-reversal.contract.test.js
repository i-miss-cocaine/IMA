"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows){let data=rows.map(r=>r.slice());return{getLastRow:()=>data.length,getDataRange:()=>({getValues:()=>data.map(r=>r.slice())}),appendRow:r=>data.push(r.slice()),getRange:(row,col)=>({setValue:v=>{data[row-1][col-1]=v;}}),rows:()=>data.map(r=>r.slice())};}
function context(options={}){
 const state={identityCalls:0,scopeCalls:0,accessCalls:0,lockCalls:0,releases:0};
 const exp=sheet([["ExpedienteID","PersonaID","Codigo","","","","","EstadoExpediente","","","Observaciones"],["EXP-T","PERSON-1","T","","","","","Activo","","",""],["EXP-S",options.sourcePersonId||"PERSON-1","S","","","","","Activo","","",""]]);
 const docs=sheet([["DocumentoID","ExpedienteID"],["DOC-S","EXP-S"],["DOC-T","EXP-T"]]);
 const mov=sheet([["MovimientoID","ExpedienteID"],["MOV-S","EXP-S"],["MOV-T","EXP-T"]]);
 const merges=sheet(options.mergeRows||[]);
 const ss={getSheetByName:n=>({ExpedientesEstudiantes:exp,DocumentosEstudiante:docs,MovimientosEstudiante:mov,FusionesExpedientes:merges}[n]||null)};
 const actor={authorized:true,userId:"DIR-1",role:"Director"};
 const scopeSeq=options.scopeSequence||[options.scope||{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}];
 const accessSeq=options.accessSequence||[{authorized:true,departmentId:"DEP-A",accessType:"DEPARTMENT"},{authorized:true,departmentId:options.sourceDepartment||"DEP-A",accessType:"DEPARTMENT"},{authorized:true,departmentId:"DEP-A",accessType:"DEPARTMENT"},{authorized:true,departmentId:options.sourceDepartment||"DEP-A",accessType:"DEPARTMENT"}];
 return{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicIdentity_:()=>{state.identityCalls++;return options.actors?options.actors[Math.min(state.identityCalls-1,options.actors.length-1)]:actor;},
  getVerifiedAcademicDepartmentScope_:()=>{state.scopeCalls++;return scopeSeq[Math.min(state.scopeCalls-1,scopeSeq.length-1)];},
  assertStudentExpedienteScopeAccess_:()=>{state.accessCalls++;return options.accessSequence?accessSeq[Math.min(state.accessCalls-1,accessSeq.length-1)]:accessSeq[Math.min(state.accessCalls-1,accessSeq.length-1)];},
  getOrCreateSheet:(spreadsheet,n)=>({DocumentosEstudiante:docs,MovimientosEstudiante:mov,FusionesExpedientes:merges}[n]),
  LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return options.locked!==false;},releaseLock:()=>{state.releases++;}})},
  Utilities:{getUuid:()=>"UUID-1234"},logStructuredEvent:()=>{},state,exp,docs,mov,merges};
}
test("mergeStudentFiles rechaza expedientes de personas diferentes antes del lock",()=>{
 const c=context({sourcePersonId:"PERSON-2"});vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/EXPEDIENTE_PERSON_MISMATCH/);
 assert.equal(c.state.lockCalls,0);assert.equal(c.docs.rows()[1][1],"EXP-S");
});
test("mergeStudentFiles bloquea fusiones entre departamentos para ámbito parcial",()=>{
 const c=context({sourceDepartment:"DEP-B"});vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/CROSS_DEPARTMENT_MERGE_DENIED/);
 assert.equal(c.state.lockCalls,0);
});
test("mergeStudentFiles mueve solo filas de origen y registra IDs para reversión exacta",()=>{
 const c=context();vm.runInNewContext(extract("mergeStudentFiles"),c);
 const r=c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S",motivo:"Duplicado confirmado"});
 assert.equal(r.status,"success");assert.equal(r.movedDocuments,1);assert.equal(r.movedMovements,1);
 assert.equal(c.docs.rows()[1][1],"EXP-T");assert.equal(c.docs.rows()[2][1],"EXP-T");
 assert.equal(c.mov.rows()[1][1],"EXP-T");assert.equal(c.exp.rows()[2][7],"Fusionado");
 const log=c.merges.rows()[1];assert.deepEqual(JSON.parse(log[6]),["DOC-S"]);assert.deepEqual(JSON.parse(log[7]),["MOV-S"]);assert.equal(log[8],"ACTIVA");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("mergeStudentFiles no modifica datos si el lock no está disponible",()=>{
 const c=context({locked:false});vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/EXPEDIENTE_MERGE_LOCK_BUSY/);
 assert.equal(c.docs.rows()[1][1],"EXP-S");assert.equal(c.exp.rows()[2][7],"Activo");
});
test("unmergeStudentFiles rechaza fusiones antiguas sin evidencia de filas transferidas",()=>{
 const c=context({mergeRows:[["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha"]]});
 c.exp.getRange(3,8).setValue("Fusionado");
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",motivoJustificado:"Reversión autorizada"}),/MERGE_LEDGER_SCHEMA_INVALID/);
 assert.equal(c.state.lockCalls,0);assert.equal(c.exp.rows()[2][7],"Fusionado");
});
test("unmergeStudentFiles restaura únicamente IDs registrados y revierte el ledger",()=>{
 const c=context({mergeRows:[["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"],["FUS-1","EXP-T","EXP-S","Motivo","DIR-1",new Date().toISOString(),'["DOC-S"]','["MOV-S"]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");c.docs.getRange(2,2).setValue("EXP-T");c.mov.getRange(2,2).setValue("EXP-T");
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 const r=c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"});
 assert.equal(r.status,"success");assert.equal(r.restoredDocuments,1);assert.equal(r.restoredMovements,1);
 assert.equal(c.docs.rows()[1][1],"EXP-S");assert.equal(c.mov.rows()[1][1],"EXP-S");assert.equal(c.exp.rows()[2][7],"Activo");assert.equal(c.merges.rows()[1][8],"REVERTIDA");
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);
});
test("unmergeStudentFiles falla cerrado si un recurso transferido cambió desde la fusión",()=>{
 const c=context({mergeRows:[["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"],["FUS-1","EXP-T","EXP-S","Motivo","DIR-1",new Date().toISOString(),'["DOC-S"]','["MOV-S"]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");c.docs.getRange(2,2).setValue("EXP-OTHER");c.mov.getRange(2,2).setValue("EXP-T");
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"}),/MERGE_REVERSAL_STATE_CONFLICT/);
 assert.equal(c.mov.rows()[1][1],"EXP-T");assert.equal(c.exp.rows()[2][7],"Fusionado");
});
test("unmergeStudentFiles revalida ownership bajo lock antes de restaurar",()=>{
 const c=context({mergeRows:[["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"],["FUS-1","EXP-T","EXP-S","Motivo","DIR-1",new Date().toISOString(),'["DOC-S"]','["MOV-S"]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");c.docs.getRange(2,2).setValue("EXP-T");c.mov.getRange(2,2).setValue("EXP-T");
 const accessSeq=[{authorized:true,departmentId:"DEP-A"},{authorized:true,departmentId:"DEP-A"},{authorized:false,code:"RESOURCE_SCOPE_DENIED"}];
 c.assertStudentExpedienteScopeAccess_=()=>{c.state.accessCalls++;return accessSeq[Math.min(c.state.accessCalls-1,accessSeq.length-1)];};
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"}),/RESOURCE_NOT_FOUND/);
 assert.equal(c.state.lockCalls,1);assert.equal(c.state.releases,1);assert.equal(c.docs.rows()[1][1],"EXP-T");assert.equal(c.exp.rows()[2][7],"Fusionado");
});

test("mergeStudentFiles registra PREPARING antes de transferir y cancela si falla la escritura del ledger",()=>{
 const c=context();
 const original=c.merges.appendRow;
 let calls=0;
 c.merges.appendRow=row=>{calls++;original(row);if(calls===2)throw Error("LEDGER_WRITE_FAILED");};
 vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/LEDGER_WRITE_FAILED/);
 assert.equal(c.docs.rows()[1][1],"EXP-S");assert.equal(c.mov.rows()[1][1],"EXP-S");assert.equal(c.exp.rows()[2][7],"Activo");
 assert.equal(c.merges.rows()[1][8],"CANCELADA");assert.equal(c.state.releases,1);
});
test("unmergeStudentFiles rechaza evidencia duplicada sin adquirir lock",()=>{
 const header=["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"];
 const c=context({mergeRows:[header,["FUS-1","EXP-T","EXP-S","Motivo","DIR-1",new Date().toISOString(),'["DOC-S","DOC-S"]','[]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");c.docs.getRange(2,2).setValue("EXP-T");
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"}),/MERGE_REVERSAL_EVIDENCE_REQUIRED/);
 assert.equal(c.state.lockCalls,0);assert.equal(c.docs.rows()[1][1],"EXP-T");
});

test("mergeStudentFiles rechaza IDs de documentos duplicados fuera del expediente origen",()=>{
 const c=context();
 c.docs.appendRow(["DOC-S","EXP-T"]);
 vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/MERGE_TRANSFER_ID_AMBIGUOUS/);
 assert.equal(c.state.lockCalls,1);assert.equal(c.docs.rows()[1][1],"EXP-S");assert.equal(c.exp.rows()[2][7],"Activo");
});
test("unmergeStudentFiles rechaza un ledger que apunta al mismo expediente",()=>{
 const header=["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"];
 const c=context({mergeRows:[header,["FUS-1","EXP-S","EXP-S","Motivo","DIR-1",new Date().toISOString(),'[]','[]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"}),/MERGE_REVERSAL_EVIDENCE_REQUIRED/);
 assert.equal(c.state.lockCalls,0);
});
test("mergeStudentFiles conserva estado ROLLBACK_REQUIRED si no puede restaurar una fila",()=>{
 const c=context();
 const originalDocGetRange=c.docs.getRange.bind(c.docs);
 c.docs.getRange=(row,col)=>({setValue:value=>{
   if(value==="EXP-S")throw Error("DOCUMENT_ROLLBACK_FAILED");
   return originalDocGetRange(row,col).setValue(value);
 }});
 const originalMovementGetRange=c.mov.getRange.bind(c.mov);
 c.mov.getRange=(row,col)=>({setValue:value=>{
   if(value==="EXP-T")throw Error("MOVEMENT_WRITE_FAILED");
   return originalMovementGetRange(row,col).setValue(value);
 }});
 vm.runInNewContext(extract("mergeStudentFiles"),c);
 assert.throws(()=>c.mergeStudentFiles({targetExpedienteId:"EXP-T",sourceExpedienteId:"EXP-S"}),/MERGE_ROLLBACK_INCOMPLETE/);
 assert.equal(c.docs.rows()[1][1],"EXP-T");
 assert.equal(c.merges.rows()[1][8],"ROLLBACK_REQUIRED");
 assert.equal(c.state.releases,1);
});

test("unmergeStudentFiles conserva estado ROLLBACK_REQUIRED si falla la restauración inversa",()=>{
 const c=context({mergeRows:[["MergeID","TargetExpedienteID","SourceExpedienteID","Motivo","ActorUserID","Fecha","DocumentIDsJSON","MovementIDsJSON","Estado"],["FUS-1","EXP-T","EXP-S","Motivo","DIR-1",new Date().toISOString(),'["DOC-S"]','["MOV-S"]',"ACTIVA"]]});
 c.exp.getRange(3,8).setValue("Fusionado");c.docs.getRange(2,2).setValue("EXP-T");c.mov.getRange(2,2).setValue("EXP-T");
 const originalDocGetRange=c.docs.getRange.bind(c.docs);
 c.docs.getRange=(row,col)=>({setValue:value=>{
   if(value==="EXP-T")throw Error("DOCUMENT_ROLLBACK_FAILED");
   return originalDocGetRange(row,col).setValue(value);
 }});
 const originalMovementGetRange=c.mov.getRange.bind(c.mov);
 c.mov.getRange=(row,col)=>({setValue:value=>{
   if(value==="EXP-S")throw Error("MOVEMENT_RESTORE_FAILED");
   return originalMovementGetRange(row,col).setValue(value);
 }});
 vm.runInNewContext(extract("unmergeStudentFiles"),c);
 assert.throws(()=>c.unmergeStudentFiles({sourceExpedienteId:"EXP-S",mergeId:"FUS-1",motivoJustificado:"Reversión autorizada"}),/MERGE_ROLLBACK_INCOMPLETE/);
 assert.equal(c.docs.rows()[1][1],"EXP-S");
 assert.equal(c.merges.rows()[1][8],"ROLLBACK_REQUIRED");
 assert.equal(c.state.releases,1);
});
