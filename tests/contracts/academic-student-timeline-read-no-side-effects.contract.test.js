"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function harness(options={}){
 const state={createSheetCalls:0},ss={getSheetByName:()=>null};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>options.identity===false?{authorized:false}:{authorized:true,userId:"DIR-1",role:"Director"},
  getStudentFile:()=>({status:"success",studentFile:{expedienteId:"EXP-A",codigoInstitucional:"COD-A",estadoExpediente:"Activo",enrollments:[],movements:[],documents:[]}}),
  getOrCreateSheet:()=>{state.createSheetCalls++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract("getStudentTimeline"),context);return context;
}
test("getStudentTimeline no crea hojas de auditoría o fusiones ausentes durante lectura",()=>{
 const h=harness(),r=h.getStudentTimeline({expedienteId:"EXP-A"});
 assert.equal(r.status,"success");assert.equal(r.totalEventos,0);assert.equal(h.state.createSheetCalls,0);
});
test("getStudentTimeline falla cerrado cuando la identidad verificada no está disponible",()=>{
 const h=harness({identity:false}),r=h.getStudentTimeline({expedienteId:"EXP-A"});
 assert.equal(r.status,"error");assert.equal(h.state.createSheetCalls,0);
});
