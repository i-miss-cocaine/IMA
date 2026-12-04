"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function studentFileHarness(role){const tables={
 ExpedientesEstudiantes:sheet([["ExpedienteID","PersonaID","CodigoInstitucional","FechaNacimiento","Nacionalidad","Direccion","Foto","Estado","FechaCreacion","","Observaciones"],["EXP-1","PERSON-1","CODE-1","2008-01-01","Honduras","Street 123","https://photo.invalid","Activo","2026-01-01","","Private expediente notes"]]),
 Usuarios:sheet([["UserID","Nombre","","","Email","Telefono","","","Identificacion"],["STU-1","Student Full Name","","","student@example.invalid","555-1000","","","ID-STUDENT"]]),
 Matriculas:sheet([["MatriculaID","Fecha","UserId","Alumno","Grado","Seccion","Periodo","Tipo","Estado","BecaDescuento","Observaciones"],["MAT-1","2026-01-01","STU-1","Student Full Name","7","A","2026","Regular","Activa","Beca 50%","Private enrollment note"]]),
 RelacionesEstudianteTutor:sheet([["RelacionID","ExpedienteID","ResponsableID","Parentesco","Legal","Emergency","Financial","PickUp","Portal"],["REL-1","EXP-1","TUT-1","Madre",true,true,true,true,true]]),
 ResponsablesTutores:sheet([["ResponsableID","Codigo","Nombres","Apellidos","Identificacion","Telefono","Email"],["TUT-1","T-1","Parent","Name","ID-TUTOR","555-2000","parent@example.invalid"]]),
 DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","","","FechaRecepcion","","EstadoRevision"],["DOC-1","EXP-1","","PartidaNacimiento","sensitive_filename.pdf","","","2026-01-01","","Pendiente"]]),
 MovimientosEstudiante:sheet([["MovimientoID","ExpedienteID","","AnoLectivo","TipoMovimiento","GradoOrigen","SeccionOrigen","GradoDestino","SeccionDestino","FechaEfectiva","Motivo"],["MOV-1","EXP-1","","2026","Traslado","7","A","8","B","2026-01-02","Private movement reason"]])
 };
 const ss={getSheetByName:name=>tables[name]||null};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"AUD-1",role}),
  getStudentIdentityForPerson_:()=>({userId:"STU-1"}),
  assertStudentExpedienteScopeAccess_:()=>({authorized:true}),
  sanitizeStudentPhotoUrl_:value=>value};
 vm.runInNewContext(extract("getStudentFile"),context);return context;
}
test("Auditor recibe solo metadatos del expediente y no PII, tutores ni motivos confidenciales",()=>{
 const r=studentFileHarness("Auditor").getStudentFile({expedienteId:"EXP-1"});
 assert.equal(r.status,"success");
 const f=r.studentFile;
 assert.deepEqual(Object.keys(f).sort(),["codigoInstitucional","documents","enrollments","estadoExpediente","expedienteId","fechaCreacion","guardians","movements"].sort());
 assert.equal(f.expedienteId,"EXP-1");assert.equal(f.codigoInstitucional,"CODE-1");assert.equal(f.guardians.length,0);
 assert.equal(f.enrollments[0].grado,"7");assert.equal(f.documents[0].tipoDocumento,"PartidaNacimiento");
 const serialized=JSON.stringify(f);
 for(const secret of ["Student Full Name","student@example.invalid","555-1000","ID-STUDENT","Street 123","parent@example.invalid","ID-TUTOR","Private movement reason","Private enrollment note","sensitive_filename.pdf"])assert.equal(serialized.includes(secret),false,secret);
});
test("los roles no Auditor conservan el payload de expediente previo",()=>{
 const r=studentFileHarness("Director").getStudentFile({expedienteId:"EXP-1"});
 assert.equal(r.status,"success");assert.equal(r.studentFile.email,"student@example.invalid");
 assert.equal(r.studentFile.guardians[0].telefono,"555-2000");
 assert.equal(r.studentFile.movements[0].motivo,"Private movement reason");
});
function documentsHarness(role,access=true){const tables={
 DocumentosEstudiante:sheet([["DocumentoID","ExpedienteID","SolicitudID","TipoDocumento","NombreArchivo","DriveFileID","","FechaRecepcion","FechaVencimiento","EstadoRevision","SubidoPor","ValidadoPor","Observaciones","VersionDocumento","","","ImportBatchID","DocumentoReferenciaID"],
  ["DOC-1","EXP-1","","PartidaNacimiento","sensitive_filename.pdf","DRIVE-ID","","2026-01-01","2027-01-01","Pendiente","UPLOADER-ID","VALIDATOR-ID","Private document note","v1","","","BATCH-ID","REFERENCE-ID"]]),
 HistorialVersionesDocumentos:sheet([["VersionID","DocumentoID","NombreArchivo","DriveFileId","DriveUrl","FechaCreacion","ArchivadoPor","MotivoArchivado","FechaArchivado","VersionDocumento","SHA256"],
  ["VER-1","DOC-1","sensitive_filename.pdf","DRIVE-ID","https://drive.invalid/file","2026-01-01","UPLOADER-ID","Private archive reason","2026-01-02","v1","secret-hash"]])
 };
 const ss={getSheetByName:name=>tables[name]||null};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"AUD-1",role:"Auditor",institutionId:"INST-1"}),assertDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),assertStudentRequestScopeAccess_:request=>{request._verifiedRole=role;return{authorized:access};}};
 vm.runInNewContext(extract("getStudentDocuments"),context);return context;
}
test("Auditor recibe metadatos documentales y de versión sin nombres, usuarios, referencias ni datos internos",()=>{
 const r=documentsHarness("Auditor").getStudentDocuments({expedienteId:"EXP-1"});
 assert.equal(r.status,"success");assert.equal(r.documents.length,1);
 const d=r.documents[0];
 assert.deepEqual(Object.keys(d).sort(),["documentoId","expedienteId","solicitudId","tipoDocumento","fechaRecepcion","fechaVencimiento","estadoRevision","tieneArchivo","versionDocumento","totalVersionesPrevias","historialVersiones"].sort());
 assert.deepEqual(Object.keys(d.historialVersiones[0]).sort(),["versionId","documentoId","fechaCreacion","fechaArchivado","versionDocumento"].sort());
 const serialized=JSON.stringify(d);
 for(const secret of ["sensitive_filename.pdf","UPLOADER-ID","VALIDATOR-ID","Private document note","Private archive reason","secret-hash","DRIVE-ID","REFERENCE-ID","BATCH-ID","https://drive.invalid"])assert.equal(serialized.includes(secret),false,secret);
});
test("Auditor no puede usar referencias interdepartamentales desde getStudentDocuments",()=>{
 const r=documentsHarness("Auditor",false).getStudentDocuments({expedienteId:"EXP-OTHER",referenceRequestedFields:["tipoDocumento"],referenceDocumentIds:["DOC-1"]});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SCOPE_DENIED");
});
function pendingHarness(role){const ss={getSheetByName:name=>name==="ExencionesDocumentales"?sheet([["ExencionID","ExpedienteID","SolicitudID","TipoDocumento","Motivo","OtorgadoPor","Fecha"],["EX-1","EXP-1","","PartidaNacimiento","Sensitive exemption reason","DIRECTOR-ID","2026-01-01"]]):null};
 const context={SPREADSHEET_ID:"SS-SYNTH",SpreadsheetApp:{openById:()=>ss},assertStudentRequestScopeAccess_:request=>{request._verifiedRole=role;return{authorized:true};},
  getStudentDocuments:()=>({status:"success",documents:[{tipoDocumento:"PartidaNacimiento",estadoRevision:"Pendiente",fechaVencimiento:""}]})};
 vm.runInNewContext(extract("getPendingDocumentsReport"),context);return context;}
test("Auditor consulta exenciones sin motivo ni identidad de quien las otorgó",()=>{
 const r=pendingHarness("Auditor").getPendingDocumentsReport({expedienteId:"EXP-1"});
 assert.equal(r.status,"success");assert.deepEqual(Object.keys(r.report.exencionesOtorgadas[0]).sort(),["exencionId","tipoDocumento","fecha"].sort());
 assert.equal(JSON.stringify(r.report).includes("Sensitive exemption reason"),false);assert.equal(JSON.stringify(r.report).includes("DIRECTOR-ID"),false);
});
test("los roles no Auditor conservan los detalles de exenciones existentes",()=>{
 const r=pendingHarness("Director").getPendingDocumentsReport({expedienteId:"EXP-1"});
 assert.equal(r.status,"success");assert.equal(r.report.exencionesOtorgadas[0].motivo,"Sensitive exemption reason");
 assert.equal(r.report.exencionesOtorgadas[0].otorgadoPor,"DIRECTOR-ID");
});
