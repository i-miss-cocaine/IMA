"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),getLastRow:()=>data.length};}
function harness(options={}){
 const sheets={
  ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID","CodigoInstitucional","FechaNacimiento","Nacionalidad","Direccion","Foto","Estado","Creacion","Actualizacion","Notas"],["EXP-A","PER-A","COD-A","2009-01-01","HN","Direccion A","","Activo","2026-01-01","",""] ,["EXP-B","PER-B","COD-B","2009-02-02","HN","Direccion B","","Activo","2026-01-02","",""]]),
  Usuarios:sheet([["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],["STU-A","Ana Test","","","ana@example.invalid","5551111","Estudiante","","DNI-A","PER-A","Activa"],["STU-B","Luis Test","","","luis@example.invalid","5552222","Estudiante","","DNI-B","PER-B","Activa"]].concat(options.duplicateUserId?[["STU-A","Otra Persona","","","other@example.invalid","5559999","Estudiante","","DNI-X","PER-X","Activa"]]:[])),
  Matriculas:sheet([["MatriculaID","Fecha","UserId","Alumno","Grado","Seccion","Periodo","Tipo","Estado","BecaDescuento","Observaciones"],["MAT-A","2026-01-01","STU-A","Ana","7","A","2026","Regular","Activa","",""]]),
  RelacionesEstudianteTutor:sheet([["RelacionID","ExpedienteID","ResponsableID","Parentesco","Legal","Emergencia","Financiero","PickUp","Portal"],["REL-A","EXP-A","TUT-A","Madre",true,true,false,true,true]]),
  ResponsablesTutores:sheet([["ResponsableID","","Nombres","Apellidos","Identificacion","Telefono","Email"],["TUT-A","","Maria","Lopez","ID-T","5550000","tutor-test"]]),
  DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","","TipoDocumento","NombreArchivo","","","FechaRecepcion","","EstadoRevision"],["DOC-A","EXP-A","","Identidad","ana.pdf","","","2026-01-01","","EnRevision"]]),
  MovimientosEstudiante:sheet([["MovimientoID","ExpedienteID","","Periodo","TipoMovimiento","GradoOrigen","SeccionOrigen","GradoDestino","SeccionDestino","FechaEfectiva","Motivo"],["MOV-A","EXP-A","","2026","TRASLADO","6","A","7","A","2026-01-01","Motivo"]])
 };
 if(options.missingOptional)options.missingOptional.forEach(name=>delete sheets[name]);
 const state={createSheetCalls:0},ss={getSheetByName:name=>sheets[name]||null};
 const actor=options.studentActor?{authorized:true,userId:"STU-A",role:"Estudiante"}:{authorized:true,userId:"DIR-1",role:"Director"};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>actor,
  getStudentPersonIdForUser_:(sheet,userId)=>({ "STU-A":"PER-A","STU-B":"PER-B" }[String(userId||"").trim()]||""),
  getStudentIdentityForPerson_:(sheet,personId)=>({ "PER-A":{userId:"STU-A"},"PER-B":{userId:"STU-B"} }[String(personId||"").trim()]||null),
  assertStudentExpedienteScopeAccess_:(payload,spreadsheet,expSheet,row)=>options.scopeDenied||row[0]==="EXP-B"?{authorized:false,code:"RESOURCE_SCOPE_DENIED"}:{authorized:true},
  sanitizeStudentPhotoUrl_:()=>"",
  getOrCreateSheet:()=>{state.createSheetCalls++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(extract("getStudentFile"),context);context.sheets=sheets;return context;
}
test("getStudentFile acepta studentId del cliente y vincula matrículas por UserId real",()=>{
 const h=harness(),r=h.getStudentFile({studentId:"STU-A"});
 assert.equal(r.status,"success");assert.equal(r.studentFile.expedienteId,"EXP-A");
 assert.equal(r.studentFile.personaId,"PER-A");assert.equal(r.studentFile.userId,"STU-A");
 assert.equal(r.studentFile.nombreCompleto,"Ana Test");assert.equal(r.studentFile.identificacion,"DNI-A");
 assert.equal(r.studentFile.email,"ana@example.invalid");assert.equal(r.studentFile.enrollments.length,1);
 assert.equal(r.studentFile.enrollments[0].matriculaId,"MAT-A");assert.equal(h.state.createSheetCalls,0);
});
test("getStudentFile acepta PersonaID directa y rechaza selectores contradictorios",()=>{
 const h=harness(),ok=h.getStudentFile({personaId:"PER-A"});
 assert.equal(ok.status,"success");assert.equal(ok.studentFile.expedienteId,"EXP-A");
 const conflict=h.getStudentFile({studentId:"STU-A",expedienteId:"EXP-B"});
 assert.equal(conflict.code,"RESOURCE_SELECTOR_CONFLICT");
});
test("el estudiante autenticado no puede sustituir su identidad con studentId del payload",()=>{
 const h=harness({studentActor:true}),r=h.getStudentFile({studentId:"STU-B"});
 assert.equal(r.status,"success");assert.equal(r.studentFile.expedienteId,"EXP-A");
});
test("getStudentFile falla cerrado ante ownership denegado y no crea hojas auxiliares ausentes",()=>{
 const denied=harness({scopeDenied:true});
 assert.equal(denied.getStudentFile({studentId:"STU-A"}).status,"error");
 const missing=harness({missingOptional:["Matriculas","RelacionesEstudianteTutor","ResponsablesTutores","DocumentosEstudiante","MovimientosEstudiante"]});
 const result=missing.getStudentFile({studentId:"STU-A"});
 assert.equal(result.status,"success");assert.equal(result.studentFile.enrollments.length,0);
 assert.equal(result.studentFile.guardians.length,0);assert.equal(result.studentFile.documents.length,0);
 assert.equal(result.studentFile.movements.length,0);assert.equal(missing.state.createSheetCalls,0);
});
test("getStudentFile no crea expediente cuando la hoja propietaria no existe",()=>{
 const h=harness({missingOptional:["ExpedientesEstudiantes"]});
 const result=h.getStudentFile({studentId:"STU-A"});
 assert.equal(result.status,"error");assert.equal(result.code,"RESOURCE_NOT_FOUND");
 assert.equal(h.state.createSheetCalls,0);
});

test("el modal docente desempaqueta el studentFile del envelope versionado del servicio",()=>{
 const teacher=fs.readFileSync(path.join(__dirname,"../../js/teacher.js"),"utf8");
 assert.match(teacher,/response\.data\s*&&\s*response\.data\.studentFile\s*\?\s*response\.data\.studentFile\s*:\s*response\.data/);
});

test("la UI del expediente envía los identificadores y campos que esperan los endpoints ACADEMIC",()=>{
 const teacher=fs.readFileSync(path.join(__dirname,"../../js/teacher.js"),"utf8");
 assert.match(teacher,/getStudentGuardians', \{ expedienteId: currentStudentFile\.expedienteId \}/);
 assert.match(teacher,/getStudentDocuments', \{ expedienteId: currentStudentFile\.expedienteId \}/);
 assert.match(teacher,/getStudentTimeline', \{ expedienteId: currentStudentFile\.expedienteId \}/);
 assert.match(teacher,/expedienteId: currentStudentFile\.expedienteId,[\s\S]{0,180}fileData: event\.target\.result/);
 assert.match(teacher,/unlinkStudentGuardian', \{ relacionId: gId \}/);
 assert.match(teacher,/findDuplicateStudents',[\s\S]{0,360}nombres: currentStudentFile\.nombreCompleto/);
 assert.match(teacher,/res\.data\.candidates/);
 assert.match(teacher,/targetExpedienteId: currentStudentFile\.expedienteId/);
 assert.match(teacher,/sourceExpedienteId: targetId/);
});

test("la UI descarga documentos mediante token temporal y proxy autenticado",()=>{
 const teacher=fs.readFileSync(path.join(__dirname,"../../js/teacher.js"),"utf8");
 const secretary=fs.readFileSync(path.join(__dirname,"../../js/secretary.js"),"utf8");
 assert.match(teacher,/createStudentDocumentAccessToken',[\s\S]{0,240}documentoId: documentoId,[\s\S]{0,120}expedienteId: currentStudentFile\.expedienteId/);
 assert.match(teacher,/getSecureDocumentStream',[\s\S]{0,180}accessToken: tokenData\.accessToken/);
 assert.match(teacher,/atob\(file\.fileData\)/);
 assert.match(secretary,/createStudentDocumentAccessToken/);
 assert.match(secretary,/getSecureDocumentStream/);
 assert.doesNotMatch(teacher,/getStudentDocumentFile'/);
 assert.doesNotMatch(secretary,/getStudentDocumentFile'/);
 assert.doesNotMatch(teacher,/href=["'][^"']*(archivoUrl|driveUrl)/);
 assert.ok(teacher.includes("tokenResponse.data && typeof tokenResponse.data === 'object' ? tokenResponse.data : tokenResponse"));
 assert.ok(teacher.includes("fileResponse.data && typeof fileResponse.data === 'object' ? fileResponse.data : fileResponse"));
 assert.ok(secretary.includes("tokenResponse.data && typeof tokenResponse.data === 'object' ? tokenResponse.data : tokenResponse"));
 assert.ok(secretary.includes("streamResponse.data && typeof streamResponse.data === 'object' ? streamResponse.data : streamResponse"));
});

test("un UserID duplicado no vincula matrículas ni perfil arbitrario",()=>{
 const h=harness({duplicateUserId:true}),r=h.getStudentFile({expedienteId:"EXP-A"});
 assert.equal(r.status,"success");assert.equal(r.studentFile.userId,"");
 assert.equal(r.studentFile.nombreCompleto,"");assert.equal(r.studentFile.enrollments.length,0);
 assert.equal(h.state.createSheetCalls,0);
});
