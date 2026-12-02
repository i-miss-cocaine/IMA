"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),getLastRow:()=>data.length};}
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"];
function harness(options={}){
 const sheets={
  ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID","CodigoInstitucional","FechaNacimiento","","Grado","Seccion","Estado","FechaCreacion"],["EXP-A","PER-A","COD-A","2009-01-01","","7","A","Activo","2026-01-01"],["EXP-B","PER-B","COD-B","2009-02-02","","8","B","Activo","2026-01-02"]].concat(options.duplicatePerson?[["EXP-C","PER-A","COD-C","2009-03-03","","9","C","Activo","2026-01-03"]]:[])),
  Matriculas:sheet([["MatriculaID","","PersonaID","Alumno","Grado","Seccion","Periodo","Tipo","Estado"],["MAT-A","","STU-A","Ana","7","A","2026","Regular","Activa"],["MAT-B","","STU-B","Luis","8","B","2026","Regular","Activa"]]),
  MovimientosEstudiante:sheet([["MovimientoID","ExpedienteID","","Periodo","TipoMovimiento","GradoOrigen","SeccionOrigen","GradoDestino","SeccionDestino","FechaEfectiva","Motivo"],["MOV-A","EXP-A","","2026","REINGRESO","6","A","7","A","2026-01-01","Retorno"],["MOV-B","EXP-B","","2026","REINGRESO","7","B","8","B","2026-01-02","Retorno"]]),
  DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","","TipoDocumento","NombreArchivo","","","FechaRecepcion","FechaVencimiento","EstadoRevision"],["DOC-A","EXP-A","","Identidad","ana.pdf","","","2026-01-01","2026-12-31","EnRevision"],["DOC-B","EXP-B","","Identidad","luis.pdf","","","2026-01-01","2026-12-31","EnRevision"]]),
  Usuarios:sheet([["UserID","Nombre","","","Email","","Rol","","DNI","PersonaID","Estado"],["STU-A","Ana","","","ana-test","","Estudiante","","DNI-A","PER-A","Activa"],["STU-B","Luis","","","luis-test","","Estudiante","","DNI-B","PER-B","Activa"]]),
  ResourceOwnership:sheet([ownershipHeaders,["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","",""],["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","",""]].concat(options.duplicatePerson?[["OWN-C","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-C","DEP-B","ACTIVE","SYS","",""]]:[]))
 };
 if(options.missingSheets)options.missingSheets.forEach(name=>delete sheets[name]);
 const state={createSheetCalls:0},ss={getSheetByName:name=>sheets[name]||null};
 const context={SPREADSHEET_ID:"SS-1",RESOURCE_OWNERSHIP_REQUEST_CACHE_:new WeakMap(),RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  SpreadsheetApp:{openById:()=>ss},validateRolePermission:()=>({authorized:options.permission!==false}),
  getVerifiedAcademicIdentity_:()=>options.identity===false?{authorized:false}:{authorized:true,userId:"DIR-1",role:"Director"},
  getVerifiedAcademicDepartmentScope_:()=>options.scope===false?{authorized:false}:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false},
  getOrCreateSheet:()=>{state.createSheetCalls++;throw Error("READ_MUST_NOT_CREATE_SHEET");},logStructuredEvent:()=>{},state};
 vm.runInNewContext(["getStudentIdentityForPerson_","assertResourceOwnershipForScope_","getStudentFileAdministrativeReports"].map(extract).join("\n"),context);
 context.sheets=sheets;return context;
}
test("el reporte de estado de expedientes solo incluye recursos con ownership autorizado",()=>{const h=harness(),r=h.getStudentFileAdministrativeReports({reporteTipo:"ESTADO_EXPEDIENTES"});assert.equal(r.status,"success");assert.equal(r.totalRegistros,1);assert.equal(r.reporte[0].expedienteId,"EXP-A");assert.equal(h.state.createSheetCalls,0);});
test("el reporte de matrículas filtra personas por expedientes autorizados",()=>{const h=harness(),r=h.getStudentFileAdministrativeReports({reporteTipo:"MATRICULAS_POR_PERIODO",anoLectivo:"2026"});assert.equal(r.status,"success");assert.equal(r.totalRegistros,1);assert.equal(r.reporte[0].matriculaId,"MAT-A");assert.equal(h.state.createSheetCalls,0);});
test("el reporte de documentos pendientes filtra por expediente autorizado",()=>{const h=harness(),r=h.getStudentFileAdministrativeReports({reporteTipo:"DOCUMENTOS_PENDIENTES_VENCIDOS"});assert.equal(r.status,"success");assert.equal(r.totalRegistros,1);assert.equal(r.reporte[0].documentoId,"DOC-A");assert.equal(h.state.createSheetCalls,0);});
test("el reporte de movimientos filtra por expediente autorizado",()=>{const h=harness(),r=h.getStudentFileAdministrativeReports({reporteTipo:"REINCORPORACIONES_Y_MOVIMIENTOS"});assert.equal(r.status,"success");assert.equal(r.totalRegistros,1);assert.equal(r.reporte[0].movimientoId,"MOV-A");assert.equal(h.state.createSheetCalls,0);});
test("la lectura administrativa tolera hojas ausentes sin crearlas",()=>{const h=harness({missingSheets:["ExpedientesEstudiantes","Matriculas","MovimientosEstudiante","DocumentosEstudiante"]}),r=h.getStudentFileAdministrativeReports({reporteTipo:"ESTADO_EXPEDIENTES"});assert.equal(r.status,"success");assert.equal(r.totalRegistros,0);assert.equal(h.state.createSheetCalls,0);});
test("el reporte administrativo falla cerrado ante permiso, identidad o scope ausentes",()=>{assert.equal(harness({permission:false}).getStudentFileAdministrativeReports({}).status,"error");assert.equal(harness({identity:false}).getStudentFileAdministrativeReports({}).status,"error");assert.equal(harness({scope:false}).getStudentFileAdministrativeReports({}).status,"error");});

test("los reportes excluyen personas con expedientes duplicados y propietarios departamentales ambiguos",()=>{
 const h=harness({duplicatePerson:true}),result=h.getStudentFileAdministrativeReports({reporteTipo:"MATRICULAS_POR_PERIODO"});
 assert.equal(result.status,"success");assert.equal(result.totalRegistros,0);
});
