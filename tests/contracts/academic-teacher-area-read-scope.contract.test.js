"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const assignmentRows=[["AsignacionID","DocenteID","NombreDocente","AreaID","NombreArea","Tipo","Titular","Suplente","Inicio","Fin","Estado","Motivo","AsignadoPor"],
 ["AS-1","TEACHER-A","Alice","AREA-A","Area A","Titular","Sí","No","2026-01-01","","Activo","Reason A","STAFF-A"],
 ["AS-2","TEACHER-B","Bob","AREA-B","Area B","Titular","No","No","2026-01-01","","Activo","Reason B","STAFF-B"]];
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function harness(options={}){const state={reads:[],creates:0};const assignmentSheet=options.missing?null:sheet(assignmentRows);
 const areaSheet=options.areaCatalogMissing?null:sheet([["AreaID","Nombre","DepartamentoID"],["AREA-A","Area A","DEP-A"],["AREA-B","Area B","DEP-B"]]);
 const ss={getSheetByName:name=>{state.reads.push(name);if(name==="DocentesAreasAcademicas")return assignmentSheet;if(name==="AreasCurricularesExtensiones")return areaSheet;return null;}};
 const actor=options.actor||{authorized:true,userId:"DIR-A",role:"Director"};
 const scope=options.scope||{authorized:true,institutionId:"INST-A",departmentIds:["DEP-A"],institutionWide:false};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>actor,getVerifiedAcademicDepartmentScope_:()=>scope,
  getVerifiedAcademicCoordinatorAreaIds_:payload=>{assert.equal(payload._verifiedUserId,actor.userId);assert.equal(payload._verifiedRole,"Coordinador");return options.coordinatorScope||{authorized:true,areaIds:["AREA-A"]};},
  getInstitutionalAreaRecords_:()=>[{areaId:"AREA-A",departmentId:"DEP-A"},{areaId:"AREA-B",departmentId:"DEP-B"}],
  getOrCreateSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 vm.runInNewContext([extract("getVerifiedAcademicAreaReadScope_"),extract("getTeachersByAcademicArea"),extract("getAcademicAreasByTeacher")].join("\n"),context);
 return{context,state};}
test("Coordinador solo consulta docentes de sus áreas verificadas",()=>{
 const h=harness({actor:{authorized:true,userId:"COORD-A",role:"Coordinador"}});
 const allowed=h.context.getTeachersByAcademicArea({areaId:"AREA-A"});
 assert.equal(allowed.status,"success");assert.equal(allowed.totalIntegrantes,1);
 const denied=h.context.getTeachersByAcademicArea({areaId:"AREA-B"});
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
test("Director con alcance departamental solo consulta áreas de sus departamentos",()=>{
 const h=harness(),allowed=h.context.getTeachersByAcademicArea({areaId:"AREA-A"}),denied=h.context.getTeachersByAcademicArea({areaId:"AREA-B"});
 assert.equal(allowed.status,"success");assert.equal(allowed.totalIntegrantes,1);
 assert.equal(denied.status,"error");assert.equal(denied.code,"NOT_FOUND");assert.equal(h.state.creates,0);
});
test("la consulta de áreas por docente filtra por áreas del coordinador",()=>{
 const h=harness({actor:{authorized:true,userId:"COORD-A",role:"Coordinador"}});
 const r=h.context.getAcademicAreasByTeacher({docenteId:"TEACHER-B",soloActivas:false});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data),[]);
});
test("la consulta de áreas por docente filtra por departamentos del actor",()=>{
 const h=harness(),a=h.context.getAcademicAreasByTeacher({docenteId:"TEACHER-A"}),b=h.context.getAcademicAreasByTeacher({docenteId:"TEACHER-B"});
 assert.equal(a.status,"success");assert.equal(a.totalAreas,1);assert.equal(a.data[0].areaId,"AREA-A");
 assert.equal(b.status,"success");assert.equal(b.totalAreas,0);
});
test("alcance institucional verificado puede consultar cualquier área",()=>{
 const h=harness({scope:{authorized:true,institutionId:"INST-A",departmentIds:[],institutionWide:true}});
 const r=h.context.getTeachersByAcademicArea({areaId:"AREA-B"});
 assert.equal(r.status,"success");assert.equal(r.totalIntegrantes,1);
});
test("hoja de asignaciones ausente devuelve vacío sin crearla e identidad inválida falla antes de leer",()=>{
 const missing=harness({missing:true}),empty=missing.context.getAcademicAreasByTeacher({docenteId:"TEACHER-A"});
 assert.equal(empty.status,"success");assert.deepEqual(Array.from(empty.data),[]);assert.equal(missing.state.creates,0);
 const denied=harness({actor:{authorized:false,userId:"",role:""}});
 const result=denied.context.getTeachersByAcademicArea({areaId:"AREA-A"});
 assert.equal(result.status,"error");assert.deepEqual(denied.state.reads,[]);
});
