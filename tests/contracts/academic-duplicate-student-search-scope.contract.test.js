"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),getLastRow:()=>data.length};}
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"];
function harness(options={}){
 const sheets={
  ExpedientesEstudiantes:sheet([
   ["ExpedienteID","PersonaID","CodigoInstitucional","FechaNacimiento","X","Grado","Seccion","Estado","AnoLectivo"],
   ["EXP-A","PER-A","COD-A","2009-01-01","","7","A","Activo","2026"],
   ["EXP-B","PER-B","COD-B","2009-02-02","","8","B","Activo","2026"]
  ]),
  SolicitudesAdmision:sheet([
   ["SolicitudID","","","","Nombres","Apellidos","Identificacion","FechaNacimiento","","Telefono","Email","Estado"],
   ["SOL-A","","","","Ana","Lopez","1234567890123","2009-01-01","","999123456","ana@example.test","Pendiente"],
   ["SOL-B","","","","Luis","Perez","9876543210987","2009-02-02","","999987654","luis@example.test","Pendiente"]
  ]),
  Usuarios:sheet([
   ["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],
   ["STU-A","Ana Lopez","","","ana@example.test","999123456","Estudiante","","1234567890123","PER-A","Activa"],
   ["STU-B","Luis Perez","","","luis@example.test","999987654","Estudiante","","9876543210987","PER-B","Activa"]
  ]),
  ResourceOwnership:sheet([
   ownershipHeaders,
   ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","",""],
   ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","",""],
   ["OWN-3","INST-1","SOLICITUD_ADMISION","SOL-A","DEP-A","ACTIVE","SYS","",""],
   ["OWN-4","INST-1","SOLICITUD_ADMISION","SOL-B","DEP-B","ACTIVE","SYS","",""]
  ])
 };
 if(options.missingSheets)options.missingSheets.forEach(name=>delete sheets[name]);
 const state={createSheetCalls:0};
 const ss={getSheetByName:name=>sheets[name]||null};
 const context={
  SPREADSHEET_ID:"SS-1",RESOURCE_OWNERSHIP_REQUEST_CACHE_:new WeakMap(),
  RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  SpreadsheetApp:{openById:()=>ss},
  validateRolePermission:()=>({authorized:true}),
  getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"DIR-1",role:"Director"}),
  getVerifiedAcademicDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:options.departmentIds||["DEP-A"],institutionWide:options.institutionWide===true}),
  normalizeString:value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),
  maskDni:value=>{const v=String(value||"");return v.length>6?v.slice(0,4)+"****"+v.slice(-2):v;},
  getOrCreateSheet:()=>{state.createSheetCalls++;throw Error("READ_MUST_NOT_CREATE_SHEET");},
  state
 };
 vm.runInNewContext(["getStudentIdentityForPerson_","assertResourceOwnershipForScope_","assertAcademicAdmissionRequestScopeAccess_","findDuplicateStudents"].map(extract).join("\n"),context);
 context.sheets=sheets;return context;
}
test("findDuplicateStudents solo devuelve expedientes y solicitudes con ownership del departamento activo",()=>{
 const h=harness(),result=h.findDuplicateStudents({nombres:"Ana",apellidos:"Lopez",identificacion:"1234567890123",email:"ana@example.test"});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.candidates,item=>item.id).sort(),["EXP-A","SOL-A"]);
 assert.equal(result.candidates.some(item=>item.id==="EXP-B"||item.id==="SOL-B"),false);
 assert.equal(result.candidates.find(item=>item.id==="EXP-A").identificacion,"1234****23");
 assert.equal(h.state.createSheetCalls,0);
});
test("findDuplicateStudents excluye usuarios con UserID ambiguo",()=>{
 const h=harness(),rows=h.sheets.Usuarios.getDataRange().getValues();
 rows.push(["STU-A","Identidad duplicada","","","otro@example.test","999000000","Estudiante","","0000000000000","PER-X","Activa"]);
 h.sheets.Usuarios=sheet(rows);
 const result=h.findDuplicateStudents({nombres:"Ana",apellidos:"Lopez",identificacion:"1234567890123",email:"ana@example.test"});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.candidates,item=>item.id),["SOL-A"]);
});
test("findDuplicateStudents excluye solicitudes con SolicitudID duplicado",()=>{
 const h=harness(),rows=h.sheets.SolicitudesAdmision.getDataRange().getValues();
 rows.push(rows[1].slice());
 h.sheets.SolicitudesAdmision=sheet(rows);
 const result=h.findDuplicateStudents({nombres:"Ana",apellidos:"Lopez",identificacion:"1234567890123",email:"ana@example.test"});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.candidates,item=>item.id),["EXP-A"]);
});
test("findDuplicateStudents no amplía el ámbito por ownership de otro departamento ni por payload",()=>{
 const h=harness();
 const result=h.findDuplicateStudents({nombres:"Luis",apellidos:"Perez",identificacion:"9876543210987",departamentoId:"DEP-B",institutionWide:true});
 assert.equal(result.status,"success");assert.equal(result.candidates.length,0);
 assert.equal(h.state.createSheetCalls,0);
});
test("findDuplicateStudents tolera hojas ausentes sin crearlas durante la lectura",()=>{
 const h=harness({missingSheets:["SolicitudesAdmision","ExpedientesEstudiantes"]});
 const result=h.findDuplicateStudents({nombres:"Ana",apellidos:"Lopez",identificacion:"1234567890123"});
 assert.equal(result.status,"success");assert.equal(result.candidates.length,0);
 assert.equal(h.state.createSheetCalls,0);
});
test("findDuplicateStudents falla cerrado ante identidad, permiso o scope no autorizado",()=>{
 const h=harness();
 h.validateRolePermission=()=>({authorized:false});
 assert.equal(h.findDuplicateStudents({identificacion:"1234567890123"}).status,"error");
 h.validateRolePermission=()=>({authorized:true});
 h.getVerifiedAcademicIdentity_=()=>({authorized:false});
 assert.equal(h.findDuplicateStudents({identificacion:"1234567890123"}).status,"error");
 h.getVerifiedAcademicIdentity_=()=>({authorized:true,userId:"DIR-1",role:"Director"});
 h.getVerifiedAcademicDepartmentScope_=()=>({authorized:false});
 assert.equal(h.findDuplicateStudents({identificacion:"1234567890123"}).status,"error");
});
