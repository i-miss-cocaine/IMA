"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const ownershipHeaders=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function makeSheet(rows){
 return {getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),getLastRow:()=>rows.length,
  appendRow:row=>rows.push(row.slice()),rows:()=>rows.map(row=>row.slice())};
}
function makeEnv(actor,options={}){
 const users=makeSheet([["UserID","Nombre","Email","Telefono","Campo4","Campo5","Rol","Campo7","Campo8","Campo9","Estado"],
  ["STU-A","Ana","","","","","Estudiante","","","","Activo"],
  ["STU-B","Beto","","","","","Estudiante","","","","Activo"],
  ["PROF-A","Docente","","","","","Profesor","","","","Activo"],
  ["PARENT-A","Responsable","","","","","Padre","","","","Activo"]]);
 const expedientes=makeSheet([["ExpedienteID","UserID","CodigoInstitucional"],
  ["EXP-A","STU-A","COD-A"],["EXP-B","STU-B","COD-B"]]);
 const ownership=makeSheet([ownershipHeaders,
  ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
  ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""]]);
 const formativeRows=[["ID","UserID","Dominio","CriterioID","CalificacionValor","ObservacionObjetiva","Contexto","AutorID","VisibilidadBoletin","FechaRegistro"],
  ["EVA-A","STU-A","Academico","C-1",90,"Observación A","Rutinario","PROF-A",true,"2026-12-01T10:00:00Z"],
  ["EVA-B","STU-B","Academico","C-1",80,"Observación B","Rutinario","PROF-B",true,"2026-12-01T10:00:00Z"],
  ["EVA-DUP","STU-A","Academico","C-2",70,"Duplicada 1","Rutinario","PROF-A",true,"2026-12-01T10:00:00Z"],
  ["EVA-DUP","STU-B","Academico","C-2",60,"Duplicada 2","Rutinario","PROF-B",true,"2026-12-01T10:00:00Z"]];
 const supportRows=[["PlanID","UserID","SituacionMeliorar","ObjetivosJSON","ResponsableID","FechaInicio","FechaRevision","Estado"],
  ["PLAN-A","STU-A","Seguimiento","[]","PROF-A","2026-12-01","","Activo"],
  ["PLAN-B","STU-B","Seguimiento","[]","PROF-B","2026-12-01","","Activo"],
  ["PLAN-DUP","STU-A","Duplicado 1","[]","PROF-A","2026-12-01","","Activo"],
  ["PLAN-DUP","STU-B","Duplicado 2","[]","PROF-B","2026-12-01","","Activo"]];
 if(options.noDuplicates){
  formativeRows.splice(3,2);
  supportRows.splice(3,2);
 }
 const sheets={Usuarios:users,ExpedientesEstudiantes:expedientes,ResourceOwnership:ownership,
  EvaluacionesFormativas:makeSheet(formativeRows),PlanesAcompanamiento:makeSheet(supportRows)};
 const ss={getSheetByName:name=>sheets[name]||null};
 const scope=actor.role==="Director"?{status:"success",authorized:true,userId:actor.userId,institutionId:"INST-1",departmentIds:[],institutionWide:true}:
  {status:"success",authorized:true,userId:actor.userId,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
 let permissionCalls=0;
 const context={
  SPREADSHEET_ID:"SS-1",RESOURCE_OWNERSHIP_HEADERS_:ownershipHeaders,
  getUserVerifiedRole:request=>{request._verifiedUserId=actor.userId;return actor.role;},
  getIdentityInstitutionId_:()=>"INST-1",
  getUserContextScope:()=>scope,
  getDepartmentScopedUserIds_:(request,spreadsheet,requestedScope)=>{const studentUserIds=requestedScope.institutionWide?{"STU-A":true,"STU-B":true}:{"STU-A":true};return {authorized:true,userIds:studentUserIds,studentUserIds,employeeUserIds:{}};},
  getGuardianStudents:()=>({status:"success",data:[
   {userId:"STU-A",studentUserId:"STU-A",expedienteEstudianteId:"EXP-A",permisos:{permisoAcademico:options.guardianPermission!==false}},
   {userId:"STU-B",studentUserId:"STU-B",expedienteEstudianteId:"EXP-B",permisos:{permisoAcademico:false}}
  ]}),
  validateRolePermission:(action,request)=>{
   if(request)request._verifiedUserId=actor.userId;
   permissionCalls++;
   const isWrite=String(action).startsWith("save");
   const authorized=options.denyWrites?!isWrite:
    (options.revokeDuringLock&&isWrite&&permissionCalls>1?false:true);
   return {authorized};
  },
  normalizeString:value=>String(value||"").trim().toLowerCase(),
  SpreadsheetApp:{openById:()=>ss},
  getSheetOrThrow:(spreadsheet,name)=>spreadsheet.getSheetByName(name),
  getOrCreateSheet:(spreadsheet,name)=>{if(!sheets[name])sheets[name]=makeSheet([]);return sheets[name];},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  Utilities:{getUuid:()=>"UUID-1234"},
  ss,sheets,getPermissionCalls:()=>permissionCalls
 };
 const code=extract("hasExplicitGuardianDomainPermission_")+"\n"+
  extract("getAuthorizedUserStudentIds_")+"\n"+
  extract("getFormativeEvaluations")+"\n"+extract("saveFormativeEvaluation")+"\n"+
  extract("getSupportPlans")+"\n"+extract("saveSupportPlan")+"\n"+extract("getUserInfo");
 vm.runInNewContext(code,context);
 return context;
}
test("estudiante solo lee sus evaluaciones formativas y no puede suplantar userId",()=>{
 const own=makeEnv({userId:"STU-A",role:"Estudiante"});
 const result=own.getFormativeEvaluations({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.data,row=>row.evaluacionId),["EVA-A"]);
 const spoof=own.getFormativeEvaluations({userId:"STU-B"});
 assert.equal(spoof.status,"error");
 assert.deepEqual(Array.from(spoof.data),[]);
});
test("responsable solo lee planes con permiso académico explícito y ownership activo",()=>{
 const guardian=makeEnv({userId:"PARENT-A",role:"Padre"});
 const result=guardian.getSupportPlans({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.data,row=>row.planId),["PLAN-A"]);
});
test("docente solo consulta evaluaciones y planes de estudiantes de su departamento",()=>{
 const teacher=makeEnv({userId:"PROF-A",role:"Profesor"});
 assert.deepEqual(Array.from(teacher.getFormativeEvaluations({}).data,row=>row.userId),["STU-A"]);
 assert.deepEqual(Array.from(teacher.getSupportPlans({}).data,row=>row.userId),["STU-A"]);
});
test("escrituras formativas y planes exigen permiso, ownership y registran al actor verificado",()=>{
 const teacher=makeEnv({userId:"PROF-A",role:"Profesor"},{noDuplicates:true});
 const saved=teacher.saveFormativeEvaluation({userId:"STU-A",dominio:"Academico",calificacionValor:0,autorId:"SPOOF"});
 assert.equal(saved.status,"success");
 const formative=teacher.sheets.EvaluacionesFormativas.rows().at(-1);
 assert.equal(formative[1],"STU-A");
 assert.equal(formative[7],"PROF-A");
 assert.equal(formative[4],0);
 const beforeDenied=teacher.sheets.PlanesAcompanamiento.rows().length;
 const denied=teacher.saveSupportPlan({userId:"STU-B",situacionMeliorar:"Plan",responsableId:"SPOOF"});
 assert.equal(denied.status,"error");
 assert.equal(teacher.sheets.PlanesAcompanamiento.rows().length,beforeDenied);
 const plan=teacher.saveSupportPlan({userId:"STU-A",planId:"PLAN-NEW",situacionMeliorar:"Plan",objetivos:[{objetivo:"A"}]});
 assert.equal(plan.status,"success");
 assert.equal(teacher.sheets.PlanesAcompanamiento.rows().at(-1)[4],"PROF-A");
});
test("el permiso denegado impide que un estudiante escriba evaluaciones o planes",()=>{
 const student=makeEnv({userId:"STU-A",role:"Estudiante"},{denyWrites:true,noDuplicates:true});
 assert.equal(student.saveFormativeEvaluation({userId:"STU-A",dominio:"Academico",calificacionValor:90}).status,"error");
 assert.equal(student.saveSupportPlan({userId:"STU-A",situacionMeliorar:"Plan"}).status,"error");
 assert.equal(student.sheets.EvaluacionesFormativas.rows().length,3);
 assert.equal(student.sheets.PlanesAcompanamiento.rows().length,3);
});

test("la autorización de cada escritura se evalúa una vez y el contexto se reutiliza bajo lock",()=>{
 const formative=makeEnv({userId:"PROF-A",role:"Profesor"},{noDuplicates:true,revokeDuringLock:true});
 const formativeResult=formative.saveFormativeEvaluation({userId:"STU-A",dominio:"Academico",calificacionValor:90});
 assert.equal(formativeResult.status,"success");
 assert.equal(formative.getPermissionCalls(),1);
 assert.equal(formative.sheets.EvaluacionesFormativas.rows().length,4);
 const support=makeEnv({userId:"PROF-A",role:"Profesor"},{noDuplicates:true,revokeDuringLock:true});
 const supportResult=support.saveSupportPlan({userId:"STU-A",situacionMeliorar:"Seguimiento"});
 assert.equal(supportResult.status,"success");
 assert.equal(support.getPermissionCalls(),1);
 assert.equal(support.sheets.PlanesAcompanamiento.rows().length,4);
});

test("getUserInfo exige permiso académico explícito y ownership del expediente al responsable",()=>{
 const allowed=makeEnv({userId:"PARENT-A",role:"Padre"});
 const profile=allowed.getUserInfo({userId:"STU-A",sessionToken:"TOKEN"});
 assert.equal(profile.status,"success");
 assert.equal(profile.data.userId,"STU-A");
 const legacy=makeEnv({userId:"PARENT-A",role:"Padre"},{guardianPermission:false});
 assert.throws(()=>legacy.getUserInfo({userId:"STU-A",sessionToken:"TOKEN"}),/Acceso denegado/);
 const noOwnership=makeEnv({userId:"PARENT-A",role:"Padre"});
 noOwnership.sheets.ResourceOwnership=makeSheet([ownershipHeaders]);
 assert.throws(()=>noOwnership.getUserInfo({userId:"STU-A",sessionToken:"TOKEN"}),/Acceso denegado/);
});
