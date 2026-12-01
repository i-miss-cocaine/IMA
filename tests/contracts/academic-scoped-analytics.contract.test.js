"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const actor={authorized:true,userId:"STAFF-1",role:"Coordinador",institutionId:"INST-1"};
const scope={authorized:true,userId:"STAFF-1",role:"Coordinador",institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
const studentOwnershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),getLastRow:()=>rows.length,getLastColumn:()=>rows[0]?.length||0};}
function baseSheets(extra={}){
 const rows={
  ExpedientesEstudiantes:[["ExpedienteID","PersonaID","CodigoInstitucional"],["EXP-A","PERSON-A","STU-A"],["EXP-B","PERSON-B","STU-B"],["EXP-C","PERSON-C","STU-C"]],
  ResourceOwnership:[studentOwnershipHeaders,
   ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
   ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
   ["OWN-C","INST-2","EXPEDIENTE_ESTUDIANTE","EXP-C","DEP-A","ACTIVE","SYS","2026-01-01",""]],
  Usuarios:[["UserID","Email","Nombre","Apellido","Telefono","FechaCreacion","Rol","Estado","InstitutionID","PersonaID","EstadoUsuario"],
   ["USER-A","","A","","","","Estudiante","Activo","INST-1","PERSON-A","Activo"],
   ["USER-B","","B","","","","Estudiante","Activo","INST-1","PERSON-B","Activo"],
   ["USER-C","","C","","","","Estudiante","Activo","INST-2","PERSON-C","Activo"]]
 };
 Object.keys(extra).forEach(k=>rows[k]=extra[k]);
 return Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,Array.isArray(v)?sheet(v):v]));
}
function ownershipContext(extra={}){
 const sheets=baseSheets(extra);
 const ss={getSheetByName:name=>sheets[name]||null};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAcademicIdentity_:()=>actor,
  getVerifiedAcademicDepartmentScope_:()=>scope,
  SpreadsheetApp:{openById:()=>ss},
  getOrCreateSheet:(spreadsheet,name)=>spreadsheet.getSheetByName(name),
  isAcademicOfferActive:state=>["activa","active"].includes(String(state||"").toLowerCase()),
  Logger:{log:()=>{}},
  ss,sheets
 };
 return ctx;
}
const ownershipRuntime="var RESOURCE_OWNERSHIP_REQUEST_CACHE_=new WeakMap();\n"+
 extract("assertResourceOwnershipForScope_")+"\n"+
 extract("getStudentIdentityForPerson_")+"\n"+
 extract("getAcademicScopedStudentIdentityIndex_");
test("el índice de estudiantes incluye solo ownership único del departamento e institución",()=>{
 const ctx=ownershipContext();
 vm.runInNewContext(ownershipRuntime,ctx);
 const result=ctx.getAcademicScopedStudentIdentityIndex_({},ctx.ss,scope);
 assert.equal(result.authorized,true);
 assert.deepEqual([...result.personIds],["PERSON-A"]);
 assert.deepEqual([...result.userIds],["USER-A"]);
 assert.deepEqual([...result.expedienteIds],["EXP-A"]);
});
test("el índice de estudiantes falla cerrado si falta ResourceOwnership",()=>{
 const ctx=ownershipContext({ResourceOwnership:null});
 vm.runInNewContext(ownershipRuntime,ctx);
 const result=ctx.getAcademicScopedStudentIdentityIndex_({},ctx.ss,scope);
 assert.equal(result.authorized,false);
 assert.equal(result.code,"RESOURCE_OWNERSHIP_NOT_CONFIGURED");
});
test("el informe curricular excluye calificaciones de otros departamentos, instituciones y alumnos no vinculados",()=>{
 const gradeHeaders=["ID","EvaluacionID","UserID","NotaObtenida","PuntajePonderado","EsBorrador","EsPublicada","Observaciones","FechaRegistro","AnoID","PeriodoID","Grado","Seccion","Asignatura","InstitutionID","ContextKey"];
 const grades=[gradeHeaders,
  ["G-A","E-A","USER-A",95,95,false,true,"","","2026","P1","7","A","MAT-1","INST-1",`["inst-1","2026","p1","7","a","mat-1","e-a","user-a"]`],
  ["G-B","E-B","USER-B",40,40,false,true,"","","2026","P1","7","B","MAT-1","INST-1",`["inst-1","2026","p1","7","b","mat-1","e-b","user-b"]`],
  ["G-C","E-C","USER-C",100,100,false,true,"","","2026","P1","7","C","MAT-1","INST-2",`["inst-2","2026","p1","7","c","mat-1","e-c","user-c"]`],
  ["G-X","E-X","UNKNOWN",0,0,false,true,"","","2026","P1","7","X","MAT-1","INST-1",`["inst-1","2026","p1","7","x","mat-1","e-x","unknown"]`],
  ["G-A2","E-A2","USER-A",20,20,false,true,"","","2026","P1","7","A","MAT-1","INST-2",`["inst-2","2026","p1","7","a","mat-1","e-a2","user-a"]`]];
 const ctx=ownershipContext({CalificacionesEstudiantes:grades});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getCurricularAnalyticsReport"),ctx);
 const result=ctx.getCurricularAnalyticsReport({});
 assert.equal(result.status,"success");
 assert.equal(result.data.metrics.totalEvaluaciones,1);
 assert.equal(result.data.metrics.evaluadasCount,1);
 assert.equal(result.data.metrics.promedioConsolidado,95);
 assert.equal(result.data.metrics.distribucion.excelente,1);
 assert.equal(result.data.outOfScopeRowsExcluded,4);
});
test("el informe curricular excluye filas legacy sin InstitutionID y ContextKey",()=>{
 const grades=[["ID","EvaluacionID","UserID","NotaObtenida","PuntajePonderado","EsBorrador","EsPublicada","Observaciones","FechaRegistro"],
  ["G-A","E-A","USER-A",95,95,false,true,"",""]];
 const ctx=ownershipContext({CalificacionesEstudiantes:grades});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getCurricularAnalyticsReport"),ctx);
 const result=ctx.getCurricularAnalyticsReport({});
 assert.equal(result.status,"success");
 assert.equal(result.data.metrics.totalEvaluaciones,0);
 assert.equal(result.data.legacyRowsExcluded,1);
});
test("el informe de capacidad corrige columnas de matrícula y limita ofertas, alumnos y aulas al departamento",()=>{
 const matHeaders=["MatriculaID","Fecha","UserID","Alumno","Grado","Seccion","Periodo","Tipo","Estado","BecaDescuento","Observaciones"];
 const ownership=baseSheets().ResourceOwnership.getDataRange().getValues();
 ownership.push(
  ["OWN-ROOM-A","INST-1","AULA","ROOM-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
  ["OWN-ROOM-B","INST-1","AULA","ROOM-B","DEP-B","ACTIVE","SYS","2026-01-01",""]);
 const extra={
  Matriculas:[matHeaders,
   ["MAT-A","","PERSON-A","A","7","A","2026","Regular","Activo",0,""],
   ["MAT-A-DUP","","PERSON-A","A","7","A","2026","Regular","Matriculada",0,""],
   ["MAT-B","","PERSON-B","B","8","B","2026","Regular","Activo",0,""]],
  ResourceOwnership:ownership,
  HorariosClase:[["HorarioID","OfertaID","DiaSemana","HoraInicio","HoraFin","AulaCodigo","DocenteUserID","Estado"],
   ["H-A","OF-A","Lunes","08:00","09:00","ROOM-A","DOC-A","Activo"],
   ["H-B","OF-B","Lunes","08:00","09:00","ROOM-B","DOC-B","Activo"]],
  SedesAulas:[["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],
   ["S1","E1","ROOM-A","Aula A",25,"Normal","Activo"],["S1","E1","ROOM-B","Aula B",40,"Normal","Activo"]]
 };
 const ctx=ownershipContext(extra);
 ctx.getAcademicOfferDepartmentIndex_=()=>({
  authorized:true,
  offers:[
   {ofertaId:"OF-A",departmentId:"DEP-A",anoId:"2026",grado:"7",seccion:"A",capacidadMax:20,estado:"Activa"},
   {ofertaId:"OF-B",departmentId:"DEP-B",anoId:"2026",grado:"8",seccion:"B",capacidadMax:20,estado:"Activa"}
  ],
  byId:{
   "OF-A":{ofertaId:"OF-A",departmentId:"DEP-A",grado:"7",seccion:"A",estado:"Activa"},
   "OF-B":{ofertaId:"OF-B",departmentId:"DEP-B",grado:"8",seccion:"B",estado:"Activa"}
  }
 });
 ctx.getAcademicScheduleColumnMap_=sheet=>({authorized:true,data:sheet.getDataRange().getValues(),map:{ofertaid:1,aulacodigo:5,estado:7}});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getSectionCapacityAnalyticsReport"),ctx);
 const result=ctx.getSectionCapacityAnalyticsReport({anolectivo:"2026"});
 assert.equal(result.status,"success");
 assert.equal(result.totalCount,1);
 assert.equal(result.reportes[0].grado,"7");
 assert.equal(result.reportes[0].matriculaActiva,1);
 assert.equal(result.reportes[0].aulasAsignadas,"ROOM-A");
 assert.equal(result.reportes[0].capacidadFisicaAula,25);
 assert.equal(result.reportes[0].aulasAlternativasCompatibles.length,0);
});
test("el informe de capacidad falla cerrado si el esquema de matrículas no identifica alumnos y período",()=>{
 const ctx=ownershipContext({Matriculas:[["MatriculaID","Grado"],["M-1","7"]]});
 ctx.getAcademicOfferDepartmentIndex_=()=>({authorized:true,offers:[],byId:{}});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getSectionCapacityAnalyticsReport"),ctx);
 const result=ctx.getSectionCapacityAnalyticsReport({anolectivo:"2026"});
 assert.equal(result.status,"error");
 assert.equal(result.code,"MATRICULA_SCHEMA_INVALID");
});

test("el reporte de capacidad falla cerrado si falta la hoja de matrículas",()=>{
 const ctx=ownershipContext();
 ctx.getAcademicOfferDepartmentIndex_=()=>({authorized:true,offers:[],byId:{}});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getSectionCapacityAnalyticsReport"),ctx);
 const result=ctx.getSectionCapacityAnalyticsReport({anolectivo:"2026"});
 assert.equal(result.status,"error");
 assert.equal(result.code,"MATRICULA_SHEET_NOT_FOUND");
});
test("el reporte de capacidad falla cerrado si falta la hoja de horarios",()=>{
 const headers=["MatriculaID","Fecha","UserID","Alumno","Grado","Seccion","Periodo","Tipo","Estado","BecaDescuento","Observaciones"];
 const ctx=ownershipContext({Matriculas:[headers]});
 ctx.getAcademicOfferDepartmentIndex_=()=>({authorized:true,offers:[],byId:{}});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getSectionCapacityAnalyticsReport"),ctx);
 const result=ctx.getSectionCapacityAnalyticsReport({anolectivo:"2026"});
 assert.equal(result.status,"error");
 assert.equal(result.code,"SCHEDULE_SHEET_NOT_FOUND");
});
test("getStorageQuotaMetricsReport deniega el agregado global a un ámbito departamental",()=>{
 let documentReads=0;
 const ctx=ownershipContext({DocumentosEstudiante:[["DocID","Nombre","Tipo","Fecha","Estado","Tamaño"],["DOC-1","A.pdf","PDF","","Activo",1024]]});
 const original=ctx.ss.getSheetByName;
 ctx.ss.getSheetByName=name=>{if(name==="DocumentosEstudiante")documentReads++;return original(name);};
 ctx.getOrCreateSheet=(ss,name)=>ss.getSheetByName(name);
 ctx.logStructuredEvent=()=>{};
 vm.runInNewContext(extract("getStorageQuotaMetricsReport"),ctx);
 const result=ctx.getStorageQuotaMetricsReport({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(documentReads,0);
});
test("getStorageQuotaMetricsReport permite el agregado solo con ámbito institucional",()=>{
 const ctx=ownershipContext({DocumentosEstudiante:[["DocID","Nombre","Tipo","Fecha","Estado","Tamaño"],["DOC-1","A.pdf","PDF","","Activo",1024]]});
 ctx.getVerifiedAcademicDepartmentScope_=()=>Object.assign({},scope,{institutionWide:true,departmentIds:[]});
 ctx.getOrCreateSheet=(ss,name)=>ss.getSheetByName(name);
 ctx.logStructuredEvent=()=>{};
 vm.runInNewContext(extract("getStorageQuotaMetricsReport"),ctx);
 const result=ctx.getStorageQuotaMetricsReport({});
 assert.equal(result.status,"success");
 assert.equal(result.metrics.totalDocuments,1);
 assert.equal(result.metrics.totalSizeBytes,1024);
});
test("el reporte consolidado de asistencia y convivencia deniega ámbitos departamentales antes de leer datos",()=>{
 let reads=0;
 const ss={getSheetByName:()=>{reads++;return null;}};
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAcademicIdentity_:()=>actor,
  getVerifiedAcademicDepartmentScope_:()=>scope,
  SpreadsheetApp:{openById:()=>ss}
 };
 vm.runInNewContext(extract("generateConsolidatedAttendanceAndCoexistenceReport"),ctx);
 const result=ctx.generateConsolidatedAttendanceAndCoexistenceReport({});
 assert.equal(result.status,"error");
 assert.equal(result.code,"INSTITUTION_SCOPE_REQUIRED");
 assert.equal(reads,0);
});
test("getStudentFile rechaza identidad inválida antes de abrir hojas",()=>{
 let opens=0;
 const ctx={
  getVerifiedAcademicIdentity_:()=>({authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}),
  SpreadsheetApp:{openById:()=>{opens++;throw Error("No debe abrir hojas");}}
 };
 vm.runInNewContext(extract("getStudentFile"),ctx);
 const result=ctx.getStudentFile({expedienteId:"EXP-A"});
 assert.equal(result.status,"error");
 assert.equal(result.code,"VERIFIED_IDENTITY_REQUIRED");
 assert.equal(opens,0);
});

test("el informe curricular excluye IDs de calificación duplicados y ContextKey ambiguos",()=>{
 const gradeHeaders=["ID","EvaluacionID","UserID","NotaObtenida","PuntajePonderado","EsBorrador","EsPublicada","Observaciones","FechaRegistro","AnoID","PeriodoID","Grado","Seccion","Asignatura","InstitutionID","ContextKey"];
 const contextKey=(evaluationId,userId)=>JSON.stringify(["INST-1","2026","P1","7","A","MAT-1",evaluationId,userId]
  .map(value=>String(value).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")));
 const grades=[gradeHeaders,
  ["G-A","E-A","USER-A",95,95,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-A","USER-A")],
  ["G-DUP","E-D1","USER-A",80,80,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-D1","USER-A")],
  ["G-DUP","E-D2","USER-A",100,100,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-D2","USER-A")],
  ["G-P1","E-P","USER-A",60,60,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-P","USER-A")],
  ["G-P2","E-P","USER-A",70,70,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-P","USER-A")],
  ["G-U","E-U","USER-A",85,85,false,true,"","","2026","P1","7","A","MAT-1","INST-1",contextKey("E-U","USER-A")]];
 const ctx=ownershipContext({CalificacionesEstudiantes:grades});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getCurricularAnalyticsReport"),ctx);
 const result=ctx.getCurricularAnalyticsReport({});
 assert.equal(result.status,"success");
 assert.equal(result.data.metrics.totalEvaluaciones,2);
 assert.equal(result.data.metrics.evaluadasCount,2);
 assert.equal(result.data.metrics.promedioConsolidado,90);
 assert.equal(result.data.duplicateRowsExcluded,4);
 assert.equal(result.data.invalidContextRowsExcluded,0);
});

test("el informe de capacidad separa departamentos con el mismo grado y sección",()=>{
 const matHeaders=["MatriculaID","Fecha","UserID","Alumno","Grado","Seccion","Periodo","Tipo","Estado","BecaDescuento","Observaciones"];
 const ownership=baseSheets().ResourceOwnership.getDataRange().getValues();
 ownership.push(
  ["OWN-ROOM-A","INST-1","AULA","ROOM-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
  ["OWN-ROOM-B","INST-1","AULA","ROOM-B","DEP-B","ACTIVE","SYS","2026-01-01",""]);
 const extra={
  Matriculas:[matHeaders,
   ["MAT-A","","PERSON-A","A","7","A","2026","Regular","Activo",0,""],
   ["MAT-B","","PERSON-B","B","7","A","2026","Regular","Activo",0,""],
   ["MAT-DUP-ID","","PERSON-A","A","7","A","2026","Regular","Activo",0,""],
   ["MAT-DUP-ID","","PERSON-B","B","7","A","2026","Regular","Activo",0,""]],
  ResourceOwnership:ownership,
  HorariosClase:[["HorarioID","OfertaID","DiaSemana","HoraInicio","HoraFin","AulaCodigo","DocenteUserID","Estado"],
   ["H-A","OF-A","Lunes","08:00","09:00","ROOM-A","DOC-A","Activo"],
   ["H-B","OF-B","Lunes","08:00","09:00","ROOM-B","DOC-B","Activo"]],
  SedesAulas:[["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],
   ["S1","E1","ROOM-A","Aula A",25,"Normal","Activo"],["S1","E1","ROOM-B","Aula B",40,"Normal","Activo"]]
 };
 const ctx=ownershipContext(extra);
 const director={authorized:true,userId:"DIRECTOR-1",role:"Director",institutionId:"INST-1"};
 const wideScope={authorized:true,userId:"DIRECTOR-1",role:"Director",institutionId:"INST-1",departmentIds:[],institutionWide:true};
 ctx.getVerifiedAcademicIdentity_=()=>director;
 ctx.getVerifiedAcademicDepartmentScope_=()=>wideScope;
 const offers=[
  {ofertaId:"OF-A",departmentId:"DEP-A",anoId:"2026",grado:"7",seccion:"A",capacidadMax:35,estado:"Activa"},
  {ofertaId:"OF-B",departmentId:"DEP-B",anoId:"2026",grado:"7",seccion:"A",capacidadMax:35,estado:"Activa"}
 ];
 ctx.getAcademicOfferDepartmentIndex_=()=>({authorized:true,offers,byId:Object.fromEntries(offers.map(item=>[item.ofertaId,item]))});
 ctx.getAcademicScheduleColumnMap_=sheet=>({authorized:true,data:sheet.getDataRange().getValues(),map:{ofertaid:1,aulacodigo:5,estado:7}});
 vm.runInNewContext(ownershipRuntime+"\n"+extract("getSectionCapacityAnalyticsReport"),ctx);
 const result=ctx.getSectionCapacityAnalyticsReport({anolectivo:"2026"});
 assert.equal(result.status,"success");
 assert.equal(result.totalCount,2);
 assert.deepEqual(Array.from(result.reportes,item=>item.departmentId),["DEP-A","DEP-B"]);
 assert.deepEqual(Array.from(result.reportes,item=>item.matriculaActiva),[1,1]);
 assert.deepEqual(Array.from(result.reportes,item=>item.aulasAsignadas),["ROOM-A","ROOM-B"]);
 assert.deepEqual(Array.from(result.reportes,item=>item.capacidadFisicaAula),[25,40]);
});
