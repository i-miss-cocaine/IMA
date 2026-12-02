"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(){const start=source.indexOf("function getAttendanceConfig(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function harness(rows){
 const state={creates:0,reads:0};const s=rows?sheet(rows):null;
 const ss={getSheetByName:name=>{assert.equal(name,"ConfiguracionAcademica");state.reads++;return s;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract(),context);return{context,state};
}
test("getAttendanceConfig devuelve valores por defecto sin crear ConfiguracionAcademica ausente",()=>{
 const h=harness(null),r=h.context.getAttendanceConfig({});
 assert.equal(r.status,"success");assert.equal(r.config.modalidad,"DiariaYPorClase");
 assert.deepEqual(Array.from(r.config.codigosPermitidos),["Presente","Ausente","Tardanza","Justificada","SalidaAnticipada","Exento"]);
 assert.equal(r.config.minutosTardanzaLimite,15);assert.equal(r.config.porcentajeAsistenciaMinimo,85);
 assert.equal(r.config.requiereAprobacionJustificacion,true);assert.equal(h.state.creates,0);
});
test("getAttendanceConfig conserva lectura de valores configurados existentes",()=>{
 const h=harness([["Clave","Valor"],["CONFIG_ASISTENCIA_MODALIDAD","PorClase"],["CONFIG_ASISTENCIA_CODIGOS",'["Presente","Ausente"]'],["CONFIG_ASISTENCIA_MINUTOS_TARDANZA","10"],["CONFIG_ASISTENCIA_PORCENTAJE_MIN","90"],["CONFIG_ASISTENCIA_REQUIERE_APROBACION","false"]]);
 const r=h.context.getAttendanceConfig({});
 assert.equal(r.status,"success");assert.equal(r.config.modalidad,"PorClase");
 assert.deepEqual(Array.from(r.config.codigosPermitidos),["Presente","Ausente"]);
 assert.equal(r.config.minutosTardanzaLimite,10);assert.equal(r.config.porcentajeAsistenciaMinimo,90);
 assert.equal(r.config.requiereAprobacionJustificacion,false);assert.equal(h.state.creates,0);
});
test("getAttendanceConfig conserva defaults ante JSON de códigos inválido sin mutar la hoja",()=>{
 const h=harness([["Clave","Valor"],["CONFIG_ASISTENCIA_CODIGOS","{invalid"]]);
 const r=h.context.getAttendanceConfig({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.config.codigosPermitidos),["Presente","Ausente","Tardanza","Justificada","SalidaAnticipada","Exento"]);
 assert.equal(h.state.creates,0);
});
