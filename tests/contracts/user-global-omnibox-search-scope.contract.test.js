"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"];
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
function harness(options={}){
 const expRows=options.expRows||[["ExpedienteID","UserID","CodigoInstitucional","FechaNacimiento","","Grado","Seccion","Estado","AnoLectivo"],
  ["EXP-A","STU-A","COD-A","2009-01-01","","7","A","Activo","2026"]];
 const userRows=options.userRows||[["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],
  ["STU-A","Ana Lopez","","","ana@example.test","999123456","Estudiante","","1234567890123","PER-A","Activa"]];
 const matRows=options.matRows||[["MatriculaID","","UserID","","Grado","Seccion","AnoLectivo"]];
 const ownershipRows=options.ownershipRows||[ownershipHeaders,
  ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","",""]];
 const sheets={
  ExpedientesEstudiantes:sheet(expRows),
  Matriculas:sheet(matRows),
  Usuarios:sheet(userRows),
  ResourceOwnership:sheet(ownershipRows)
 };
 const ss={getSheetByName:name=>sheets[name]||null};
 const context={
  SPREADSHEET_ID:"SS-1",RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  normalizeString:value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),
  getUserVerifiedRole:payload=>payload&&payload._verifiedRole||"NO_ACCESS",
  getDynamicPermissionsForRole:()=>true,
  getUserContextScope:payload=>({status:"success",authorized:true,userId:payload._verifiedUserId,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}),
  getDepartmentScopedUserIds_:()=>({authorized:true,userIds:Object.create(null)}),
  getNews:()=>({status:"success",data:[]}),
  getAdministrativeRequests:()=>({status:"success",data:[]}),
  SpreadsheetApp:{openById:()=>ss},
  logStructuredEvent:()=>{},
  state:{},sheets
 };
 vm.runInNewContext(extract("searchGlobalOmnibox"),context);
 return context;
}
const request={query:"Ana",_verifiedUserId:"DIR-1",_verifiedRole:"Director"};
test("searchGlobalOmnibox excludes duplicated ExpedienteID records",()=>{
 const h=harness({expRows:[
  ["ExpedienteID","UserID","CodigoInstitucional","FechaNacimiento","","Grado","Seccion","Estado","AnoLectivo"],
  ["EXP-A","STU-A","COD-A","2009-01-01","","7","A","Activo","2026"],
  ["EXP-A","STU-A","COD-OTHER","2009-01-01","","7","A","Activo","2026"]
 ]});
 const result=h.searchGlobalOmnibox(request);
 assert.equal(result.status,"success");assert.equal(result.results.length,0);
});
test("searchGlobalOmnibox excludes duplicated UserID records instead of selecting arbitrary personal data",()=>{
 const h=harness({userRows:[
  ["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],
  ["STU-A","Ana Lopez","","","ana@example.test","999123456","Estudiante","","1234567890123","PER-A","Activa"],
  ["STU-A","Identidad ambigua","","","other@example.test","999000000","Estudiante","","0000000000000","PER-B","Activa"]
 ]});
 const result=h.searchGlobalOmnibox(request);
 assert.equal(result.status,"success");assert.equal(result.results.length,0);
});
test("searchGlobalOmnibox uses a unique matricula for the requested year",()=>{
 const h=harness({matRows:[
  ["MatriculaID","","UserID","","Grado","Seccion","AnoLectivo"],
  ["MAT-2025","","STU-A","","6","B","2025"],
  ["MAT-2024","","STU-A","","5","C","2024"]
 ]});
 const result=h.searchGlobalOmnibox({...request,filterAnoLectivo:"2025"});
 assert.equal(result.status,"success");assert.equal(result.results.length,1);
 assert.match(result.results[0].subtitle,/6 B \(2025\)/);
});
test("searchGlobalOmnibox does not choose an arbitrary matricula when multiple years exist",()=>{
 const h=harness({matRows:[
  ["MatriculaID","","UserID","","Grado","Seccion","AnoLectivo"],
  ["MAT-2025","","STU-A","","6","B","2025"],
  ["MAT-2024","","STU-A","","5","C","2024"]
 ]});
 const result=h.searchGlobalOmnibox(request);
 assert.equal(result.status,"success");assert.equal(result.results.length,1);
 assert.match(result.results[0].subtitle,/7 A \(2026\)/);
});

test("searchGlobalOmnibox no revela expedientes con ownership de otro departamento aunque se consulte su código exacto",()=>{
 const h=harness({
  expRows:[
   ["ExpedienteID","UserID","CodigoInstitucional","FechaNacimiento","","Grado","Seccion","Estado","AnoLectivo"],
   ["EXP-A","STU-A","COD-A","2009-01-01","","7","A","Activo","2026"],
   ["EXP-B","STU-B","COD-B","2010-02-02","","8","B","Activo","2026"]
  ],
  userRows:[
   ["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],
   ["STU-A","Ana Lopez","","","ana@example.test","999123456","Estudiante","","1234567890123","PER-A","Activa"],
   ["STU-B","Bea Cruz","","","bea@example.test","999000000","Estudiante","","0000000000000","PER-B","Activa"]
  ],
  ownershipRows:[
   ownershipHeaders,
   ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","",""],
   ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","",""]
  ]
 });
 const result=h.searchGlobalOmnibox({...request,query:"COD-B"});
 assert.equal(result.status,"success");
 assert.equal(result.results.some(item=>item.expedienteId==="EXP-B"),false);
});

test("searchGlobalOmnibox construye un índice de usuarios únicos y evita búsquedas lineales por expediente",()=>{
 const start=source.indexOf("function searchGlobalOmnibox(");
 const end=source.indexOf("\nfunction getLegalDocumentVersions(",start);
 const fn=source.slice(start,end);
 assert.match(fn,/const uniqueUserById = Object\.create\(null\)/);
 assert.match(fn,/userIdCounts\[id\] === 1\) uniqueUserById\[id\] = row/);
 assert.match(fn,/uniqueUserById\[studentUserId\]/);
 assert.doesNotMatch(fn,/uData\.find\(/);
});
