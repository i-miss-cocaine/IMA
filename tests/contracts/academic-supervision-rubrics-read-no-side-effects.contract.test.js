"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(){const start=source.indexOf("function getSupervisionRubrics(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const headers=["RubricaID","Nombre","NivelEducativo","AreaAcademica","CriteriosJSON","EscalaJSON","Estado","CreadoPor","FechaCreacion","FechaActualizacion"];
const rows=[headers,["R-A","Rúbrica A","Básica","AREA-A","[]","{}","Activa","DIR-A","2026-01-01","2026-01-02"],["R-B","Rúbrica B","Media","AREA-B","[]","{}","Activa","DIR-B","2026-01-01","2026-01-02"]];
function harness(options={}){
 const state={creates:0,reads:0},existing=options.rows===null?null:sheet(options.rows||rows);
 const ss={getSheetByName:name=>{assert.equal(name,"RubricasSupervision");state.reads++;return existing;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicCoordinatorAreaIds_:()=>options.scope||{authorized:true,areaIds:["AREA-A"]},
  resolveAcademicAreaIdForCoordinator_:(ss,area)=>options.resolvedArea||String(area||""),
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract(),context);return{context,state};
}
test("getSupervisionRubrics devuelve vacío sin crear hoja ausente",()=>{
 const h=harness({rows:null}),r=h.context.getSupervisionRubrics({_verifiedRole:"Director"});
 assert.equal(r.status,"success");assert.equal(r.totalRubricas,0);assert.equal(h.state.creates,0);
});
test("getSupervisionRubrics limita coordinador a sus áreas",()=>{
 const h=harness(),r=h.context.getSupervisionRubrics({_verifiedRole:"Coordinador"});
 assert.equal(r.status,"success");assert.equal(r.totalRubricas,1);assert.equal(r.rubricas[0].rubricaId,"R-A");
});
test("getSupervisionRubrics falla cerrado si el scope del coordinador no está disponible",()=>{
 const h=harness({scope:{authorized:false}}),r=h.context.getSupervisionRubrics({_verifiedRole:"Coordinador"});
 assert.equal(r.status,"error");assert.equal(r.code,"NOT_FOUND");assert.equal(h.state.reads,0);assert.equal(h.state.creates,0);
});
