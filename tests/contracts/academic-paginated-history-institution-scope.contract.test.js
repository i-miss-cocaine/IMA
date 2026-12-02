"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function harness(options={}){const state={reads:[],creates:0};const ss={getSheetByName:name=>{state.reads.push(name);return options.sheet||null;}};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>options.identity===false?{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}:{authorized:true,userId:"DIR-A",role:"Director"},
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",departmentIds:[],institutionWide:true},
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 vm.runInNewContext(extract("getPaginatedAcademicHistory"),context);return{context,state};}
test("el historial paginado devuelve página vacía si falta la hoja y no la crea",()=>{
 const h=harness(),r=h.context.getPaginatedAcademicHistory({page:1,pageSize:15});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data),[]);
 assert.equal(r.pagination.totalRecords,0);assert.deepEqual(h.state.reads,["HistorialAcademico"]);assert.equal(h.state.creates,0);
});
test("el historial paginado permite solo alcance institucional y conserva filtros/paginación",()=>{
 const headers=["HistorialID","EstudianteNombre","AsignaturaNombre","Grado","Seccion","NotaFinal","PeriodoLectivo","Estado"];
 const h=harness({sheet:sheet([headers,["H-1","Ana","Matemática","7","A",90,"2026","Aprobado"],["H-2","Eva","Ciencias","8","B",80,"2026","Aprobado"]])});
 const r=h.context.getPaginatedAcademicHistory({page:1,pageSize:1,searchQuery:"ana",sortBy:"notaFinal",sortOrder:"DESC"});
 assert.equal(r.status,"success");assert.equal(r.pagination.totalRecords,1);assert.equal(r.data.length,1);assert.equal(r.data[0].historialId,"H-1");assert.equal(h.state.creates,0);
});
test("el alcance departamental o una identidad inválida se rechazan antes de leer historial",()=>{
 const scoped=harness({scope:{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false}});
 const denied=scoped.context.getPaginatedAcademicHistory({});
 assert.equal(denied.status,"error");assert.equal(denied.code,"RESOURCE_SCOPE_DENIED");assert.deepEqual(scoped.state.reads,[]);
 const unauth=harness({identity:false}),unauthResult=unauth.context.getPaginatedAcademicHistory({});
 assert.equal(unauthResult.status,"error");assert.deepEqual(unauth.state.reads,[]);
});
