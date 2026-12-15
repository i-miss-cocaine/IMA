"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
const OWN=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function extract(name){const s=source.indexOf("function "+name+"(");assert.notEqual(s,-1);const r=/\nfunction [A-Za-z0-9_$]+\s*\(/g;r.lastIndex=s+10;const m=r.exec(source);return source.slice(s,m?m.index:source.length);}
function sheet(rows,onRead){const data=rows.map(x=>x.slice());return{getLastRow:()=>data.length,getDataRange:()=>({getValues:()=>{onRead&&onRead();return data.map(x=>x.slice());}})};}
function harness(actor,scope,permissions){
 const today=new Date().toISOString().slice(0,10),state={locks:0,logReads:0,matrixReads:0};
 const data={
 MatrizPermisosRoles:[["Rol","Modulo","Accion","Permitido","Ambito"],...permissions],
 Usuarios:[["UserID","Nombre","Grado","Seccion","Email","PasswordHash","Rol","Telefono","NumeroLista","PersonaID","EstadoCuenta"],["STU-A","Estudiante A","7","A","","","Estudiante","","1","P-A","Activa"],["STU-B","Estudiante B","8","B","","","Estudiante","","2","P-B","Activa"],[actor.userId,"Actor","","","","",actor.role,"","","P-ACTOR","Activa"]],
 ExpedientesEstudiantes:[["ExpedienteID","UserID"],["EXP-A","STU-A"],["EXP-B","STU-B"]],
 ResourceOwnership:[OWN,["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""]],
 Logros:[["Fecha","UserId","Alumno","Juego","Asignatura","Puntaje","Nivel","Grado","XP","InstitutionID"],[today,"STU-A","Estudiante A","QuizPro","Matemáticas",90,"Básico","7",20,"INST-1"],[today,"STU-B","Estudiante B","QuizPro","Ciencias",95,"Básico","8",30,"INST-1"]]
 };
 const sheets=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,sheet(v,()=>{if(k==="Logros")state.logReads++;if(k==="MatrizPermisosRoles")state.matrixReads++;})]));
 const ss={getSheetByName:n=>sheets[n]||null},cache={get:()=>null,put:()=>{}};
 const c={SERVICE_CONTRACT_VERSION:"test",SPREADSHEET_ID:"SS-1",ROLE_PERMISSIONS:{},PERMISSION_MATRIX_MODULES_:["USER","ACADEMIC","ACCOUNTING","TASK","EXAM"],RESOURCE_OWNERSHIP_HEADERS_:OWN,
 getSecurityVersion_:()=>7,CacheService:{getScriptCache:()=>cache},apiResponseCorrelationId_:()=>"corr-global-top",textResponse:x=>x,logStructuredEvent:()=>{},sanitizePayloadForLog:()=>"safe",
 validateRolePermission:()=>({authorized:true,role:actor.role}),
 getSignedUserRequestContext_:p=>({authorized:true,request:Object.assign({},p,{_verifiedUserId:actor.userId,_verifiedRole:actor.role}),userId:actor.userId,role:actor.role}),
 getUserVerifiedRole:p=>p&&p._verifiedRole||"NO_ACCESS",getIdentityInstitutionId_:()=>"INST-1",
 _getUserContextScope_:()=>({status:"success",authorized:true,userId:actor.userId,role:actor.role,institutionId:"INST-1",departmentIds:scope.departmentIds||[],institutionWide:scope.institutionWide===true}),
 normalizeString:x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),
 normalizeSubjectInBackend:x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),
 SpreadsheetApp:{openById:id=>{assert.equal(id,"SS-1");return ss;}},
 LockService:{getScriptLock:()=>({tryLock:()=>{state.locks++;return true;},releaseLock:()=>{}})},state};
 vm.runInNewContext(["doPost","getDynamicPermissionsForRole","getInstitutionalDepartmentScope_","getDepartmentScopedUserIds_","getScopedActiveStudentRows_","getGlobalTop"].map(n=>extract(n)).join("\n"),c,{timeout:3000});
 return{c,state};
}
function invoke(h){return h.c.doPost({postData:{contents:JSON.stringify({action:"getGlobalTop",payload:{sessionToken:"VALID",gameId:"QuizPro",_verifiedUserId:"STU-B",_verifiedRole:"Administrador"}})}});}
test("Administrador con permiso explícito obtiene ranking institucional mediante doPost",()=>{const h=harness({userId:"ADMIN-1",role:"Administrador"},{institutionWide:true},[["Administrador","USER","getGlobalTop",true,"INST-1"]]);const r=invoke(h);assert.equal(r.status,"success");assert.equal(r.scopeType,"INSTITUTION");assert.equal(r.global.length,2);assert.equal(h.state.logReads,1);});
test("Profesor con permiso explícito obtiene solo ranking departamental",()=>{const h=harness({userId:"TEACH-A",role:"Profesor"},{departmentIds:["DEP-A"]},[["Profesor","USER","getGlobalTop",true,"INST-1"]]);const r=invoke(h);assert.equal(r.status,"success");assert.equal(r.scopeType,"DEPARTMENT");assert.equal(r.global.length,1);assert.equal(r.global[0].nombre,"Estudiante A");});
test("ausencia de permiso deniega antes del lock y de leer Logros",()=>{const h=harness({userId:"TEACH-A",role:"Profesor"},{departmentIds:["DEP-A"]},[]);const r=invoke(h);assert.equal(r.status,"error");assert.equal(r.code,"AUTH_PERMISSION_DENIED");assert.equal(h.state.locks,0);assert.equal(h.state.logReads,0);});
test("scope Global se reserva a Desarrollador",()=>{const n=harness({userId:"TEACH-A",role:"Profesor"},{departmentIds:["DEP-A"]},[["Profesor","USER","getGlobalTop",true,"Global"]]);assert.equal(invoke(n).code,"AUTH_PERMISSION_DENIED");assert.equal(n.state.locks,0);const d=harness({userId:"DEV-1",role:"Desarrollador"},{institutionWide:true},[["Desarrollador","USER","getGlobalTop",true,"Global"]]);const r=invoke(d);assert.equal(r.status,"success");assert.equal(r.scopeType,"INSTITUTION");});
