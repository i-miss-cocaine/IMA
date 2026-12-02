"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
const data=[["EventoID","AnoID","Nombre","TipoDia","FechaInicio","FechaFin","Visibilidad","Estado","AulaCodigo","RecursosReservados","GruposAfectados","ResponsableUserId","Descripcion"],
 ["E-ALL","2026","General","Academico","","","Todos","Activo","","","","",""],
 ["E-TEACH","2026","Docentes","Academico","","","Profesor","Activo","","","","",""],
 ["E-DIR","2026","Dirección","Academico","","","Director","Activo","","","","",""],
 ["E-OTHER","2026","Estudiantes","Academico","","","Estudiante","Activo","","","","",""]];
function context(actor,exists=true){let opened=0;const sheet={getDataRange:()=>({getValues:()=>data})};const c={SPREADSHEET_ID:"SS",getVerifiedAcademicIdentity_:()=>actor,SpreadsheetApp:{openById:()=>({getSheetByName:()=>{opened++;return exists?sheet:null;}})},opened:()=>opened};vm.runInNewContext(extract("getAcademicCalendar"),c);return c;}
test("getAcademicCalendar exige identidad verificada antes de leer el calendario",()=>{const c=context({authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}),r=c.getAcademicCalendar({visibilidadRol:"Administrador"});assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(c.opened(),0);});
test("un profesor no puede suplantar visibilidad de Administrador desde el payload",()=>{const c=context({authorized:true,userId:"T-1",role:"Profesor"}),r=c.getAcademicCalendar({visibilidadRol:"Administrador"});assert.deepEqual(r.data.map(x=>x.eventoId),["E-ALL","E-TEACH"]);});
test("la visibilidad predeterminada usa el rol autenticado y no revela eventos de otros roles",()=>{const c=context({authorized:true,userId:"S-1",role:"Estudiante"}),r=c.getAcademicCalendar({});assert.deepEqual(r.data.map(x=>x.eventoId),["E-ALL","E-OTHER"]);});
test("Director y Administrador conservan la vista institucional amplia",()=>{const c=context({authorized:true,userId:"D-1",role:"Director"}),r=c.getAcademicCalendar({visibilidadRol:"Estudiante"});assert.equal(r.data.length,4);});
test("un calendario ausente devuelve lista vacía sin crear hojas",()=>{const c=context({authorized:true,userId:"T-1",role:"Profesor"},false),r=c.getAcademicCalendar({});assert.equal(r.status,"success");assert.equal(r.data.length,0);assert.equal(c.opened(),1);});
