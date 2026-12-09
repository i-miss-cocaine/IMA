"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/exam-service/Code.gs"),"utf8");
const headers=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function extractFunction(code,name){const start=code.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(code);return code.slice(start,m?m.index:code.length);}
function run(rows,scope){const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};const ctx={EXAM_RESOURCE_OWNERSHIP_REQUEST_CACHE_:new WeakMap(),EXAM_RESOURCE_OWNERSHIP_HEADERS_:headers,ss:{getSheetByName:n=>n==="ResourceOwnership"?sheet:null}};vm.runInNewContext(extractFunction(source,"assertExamResourceOwnershipForScope_"),ctx);return ctx.assertExamResourceOwnershipForScope_(ctx.ss,scope,"EXAMEN","EX-1","READ",{});}
const scope={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
test("ownership EXAM válido autoriza el departamento propietario",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).authorized,true);});
test("el ámbito institucional explícito permite ownership válido de cualquier departamento",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-B","ACTIVE","SYS","2026-01-01",""]];const globalScope={authorized:true,userId:"ADMIN-1",role:"Administrador",institutionId:"INST-1",departmentIds:[],institutionWide:true};assert.equal(run(rows,globalScope).authorized,true);});
test("ownership EXAM de otro departamento se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-B","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_SCOPE_DENIED");});
test("ownership EXAM de otro tenant se deniega",()=>{const rows=[headers,["OWN-1","INST-2","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_UNVERIFIED");});
test("ownership EXAM duplicado se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""],["OWN-2","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-02",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_AMBIGUOUS");});
test("ownership EXAM inactivo se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","REVOKED","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_UNVERIFIED");});
test("schema de ownership incompatible falla cerrado",()=>{const rows=[["InstitutionID","ResourceType","ResourceID"],["INST-1","EXAMEN","EX-1"]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_SCHEMA_INVALID");});


test("el ámbito de un estudiante se deriva de su expediente y ownership activo único", () => {
  const context = {
    EXAM_RESOURCE_OWNERSHIP_HEADERS_: headers,
    getVerifiedRequestSessionClaims_: () => ({ userId: "STUDENT-1", role: "Estudiante", institutionId: "INST-1" }),
    getPermissionMatrixInstitutionId_: () => "INST-1"
  };
  const rows = [
    headers,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-A","ACTIVE","SYS","2026-01-01",""]
  ];
  const ss = {
    getSheetByName: name => name === "ExpedientesEstudiantes"
      ? { getDataRange: () => ({ getValues: () => [["ExpedienteID","UserID"],["EXP-1","STUDENT-1"]] }) }
      : name === "ResourceOwnership" ? { getDataRange: () => ({ getValues: () => rows }) } : null
  };
  vm.runInNewContext(extractFunction(source,"getExamStudentResourceScope_"),context);
  const result = context.getExamStudentResourceScope_({sessionToken:"signed"},ss,"STUDENT-1",
    {authorized:true,userId:"STUDENT-1",role:"Estudiante"});
  assert.equal(result.authorized,true);
  assert.equal(result.departmentIds[0],"DEP-A");
  assert.equal(result.expedienteId,"EXP-1");
});

test("el ámbito de estudiante deniega expedientes y ownership ambiguos o de otro tenant", () => {
  const context = {
    EXAM_RESOURCE_OWNERSHIP_HEADERS_: headers,
    getVerifiedRequestSessionClaims_: () => ({ userId: "STUDENT-1", role: "Estudiante", institutionId: "INST-1" }),
    getPermissionMatrixInstitutionId_: () => "INST-1"
  };
  const duplicateExpedientes = [["ExpedienteID","UserID"],["EXP-1","STUDENT-1"],["EXP-2","STUDENT-1"]];
  const ssDuplicate = {
    getSheetByName: name => name === "ExpedientesEstudiantes"
      ? { getDataRange: () => ({ getValues: () => duplicateExpedientes }) }
      : { getDataRange: () => ({ getValues: () => [headers] }) }
  };
  vm.runInNewContext(extractFunction(source,"getExamStudentResourceScope_"),context);
  const actor={authorized:true,userId:"STUDENT-1",role:"Estudiante"};
  assert.equal(context.getExamStudentResourceScope_({sessionToken:"signed"},ssDuplicate,"STUDENT-1",actor).code,
    "RESOURCE_OWNER_UNRESOLVED");
  const ssWrongTenant = {
    getSheetByName: name => name === "ExpedientesEstudiantes"
      ? { getDataRange: () => ({ getValues: () => [["ExpedienteID","UserID"],["EXP-1","STUDENT-1"]] }) }
      : { getDataRange: () => ({ getValues: () => [headers,["OWN","INST-2","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-A","ACTIVE","SYS","2026-01-01",""]] }) }
  };
  assert.equal(context.getExamStudentResourceScope_({sessionToken:"signed"},ssWrongTenant,"STUDENT-1",actor).code,
    "RESOURCE_OWNERSHIP_UNVERIFIED");
});

test("guardian accede a exámenes solo con relación vigente y ámbito del expediente del estudiante", () => {
  const actor={authorized:true,userId:"TUTOR-1",role:"Tutor"};
  const scope={authorized:true,userId:"TUTOR-1",role:"Tutor",institutionId:"INST-1",
    departmentIds:["DEP-A"],activeDepartmentId:"DEP-A",institutionWide:false};
  const context={
    EXAM_GUARDIAN_ROLES_: ["Padre", "Madre", "Tutor", "Responsable", "ResponsableFamiliar"],
    SPREADSHEET_ID:"SS-1",
    SpreadsheetApp:{openById:()=>({})},
    getVerifiedExamIdentity_:()=>actor,
    getExamStudentProfile_:()=>({userId:"STUDENT-1",grado:"7",seccion:"A",role:"Estudiante"}),
    getVerifiedGuardianStudentIds_:()=>["STUDENT-1"],
    getExamStudentResourceScope_:()=>scope,
    getVerifiedExamDepartmentScope_:()=>{throw new Error("Guardian no usa ámbito staff");}
  };
  vm.runInNewContext(extractFunction(source,"getExamReadContext_"),context);
  const result=context.getExamReadContext_({studentId:"STUDENT-1"},"STUDENT-1");
  assert.equal(result.guardianActor,true);
  assert.equal(result.scope.departmentIds[0],"DEP-A");
});

test("docente no consulta un estudiante fuera de su ámbito departamental", () => {
  const actor={authorized:true,userId:"TEACHER-1",role:"Profesor"};
  const staffScope={authorized:true,userId:"TEACHER-1",role:"Profesor",institutionId:"INST-1",
    departmentIds:["DEP-A"],institutionWide:false};
  const studentScope={authorized:true,userId:"TEACHER-1",role:"Profesor",institutionId:"INST-1",
    departmentIds:["DEP-B"],institutionWide:false};
  const context={
    EXAM_GUARDIAN_ROLES_: ["Padre", "Madre", "Tutor", "Responsable", "ResponsableFamiliar"],
    SPREADSHEET_ID:"SS-1",
    SpreadsheetApp:{openById:()=>({})},
    getVerifiedExamIdentity_:()=>actor,
    getExamStudentProfile_:()=>({userId:"STUDENT-2",grado:"7",seccion:"A",role:"Estudiante"}),
    getVerifiedExamDepartmentScope_:()=>staffScope,
    getExamStudentResourceScope_:()=>studentScope
  };
  vm.runInNewContext(extractFunction(source,"getExamReadContext_"),context);
  assert.throws(()=>context.getExamReadContext_({studentId:"STUDENT-2"},"STUDENT-2"),/RESOURCE_NOT_AVAILABLE/);
});


test("el roster de calificaciones excluye estudiantes de otros departamentos y expedientes sin ownership", () => {
  const studentScopes = {
    "STUDENT-A": { authorized: true, institutionId: "INST-1", activeDepartmentId: "DEP-A", departmentIds: ["DEP-A"] },
    "STUDENT-B": { authorized: true, institutionId: "INST-1", activeDepartmentId: "DEP-B", departmentIds: ["DEP-B"] },
    "STUDENT-C": { authorized: false, code: "RESOURCE_OWNERSHIP_UNVERIFIED" },
    "STUDENT-D": { authorized: true, institutionId: "INST-2", activeDepartmentId: "DEP-A", departmentIds: ["DEP-A"] }
  };
  const context = {
    normalizeString: value => String(value || "").trim().toLowerCase(),
    getExamStudentResourceScope_: (payload, ss, userId) => studentScopes[userId] || { authorized: false }
  };
  vm.runInNewContext(extractFunction(source, "getExamGradebookAuthorizedStudentRoster_"), context);
  const students = [
    ["STUDENT-A", "Alumno A", "7", "A", "a@example.test", "", "Estudiante"],
    ["STUDENT-B", "Alumno B", "7", "A", "b@example.test", "", "Estudiante"],
    ["STUDENT-C", "Alumno C", "7", "A", "c@example.test", "", "Estudiante"],
    ["STUDENT-D", "Alumno D", "7", "A", "d@example.test", "", "Estudiante"]
  ];
  const actor = { authorized: true, userId: "TEACHER-1", role: "Profesor" };
  const departmentScope = { authorized: true, institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false };
  const roster = context.getExamGradebookAuthorizedStudentRoster_({ sessionToken: "signed" }, {}, actor, departmentScope, students, "7", "A");
  assert.deepEqual(Object.keys(roster), ["STUDENT-A"]);
  const institutionScope = { authorized: true, institutionId: "INST-1", departmentIds: [], institutionWide: true };
  const globalRoster = context.getExamGradebookAuthorizedStudentRoster_({ sessionToken: "signed" }, {}, actor, institutionScope, students, "7", "A");
  assert.deepEqual(Object.keys(globalRoster).sort(), ["STUDENT-A", "STUDENT-B"]);
});

test("lectura y guardado del gradebook comparten el roster con ownership departamental", () => {
  assert.match(extractFunction(source, "getGradebookDataUnlocked_"), /getExamGradebookAuthorizedStudentRoster_/);
  assert.match(extractFunction(source, "getAuthorizedGradebookSaveContext_"), /getExamGradebookAuthorizedStudentRoster_/);
});

test("todos los roles familiares reconocidos comparten el mismo guard de relación vigente", () => {
  assert.match(source, /const EXAM_GUARDIAN_ROLES_ = \["Padre", "Madre", "Tutor", "Responsable", "ResponsableFamiliar"\]/);
  ["getExamReadContext_", "getStudentRecoveriesUnlocked_", "getGradeRectificationHistoryUnlocked_",
    "getStudentAcademicReportUnlocked_"].forEach(name => {
      assert.match(extractFunction(source, name), /EXAM_GUARDIAN_ROLES_/);
    });
});

test("docentes solo leen resultados y califican entregas de estudiantes asignados al examen", () => {
  assert.match(extractFunction(source, "getExamResultUnlocked_"),
    /!isExamAssignedToStudent_\(exam, profile\)/);
  assert.match(extractFunction(source, "getAuthorizedExamSubmissionMutationContext_"),
    /isExamAssignedToStudent_\(examContext\.exam\.row, studentProfile\)/);
});

test("las operaciones de evaluación docente requieren una asignación de oferta activa", () => {
  ["saveCompetencyCatalogItem", "getAuthorizedCompetencyEvaluationMutationContext_",
    "getCompetencyEvaluationsUnlocked_", "getGradebookDataUnlocked_",
    "getAuthorizedGradebookSaveContext_", "getAuthorizedEvaluationSetupCopyContext_",
    "getAuthorizedStudentRecoveryMutationContext_", "getAuthorizedPeriodGradebookClosureContext_",
    "getAuthorizedPeriodGradebookSubmissionContext_"].forEach(name => {
      assert.match(extractFunction(source, name), /assertActiveTeacherAssignmentForGroup_/);
    });
});

test("las mutaciones y lecturas docentes de un estudiante validan su ownership departamental", () => {
  ["getAuthorizedExamSubmissionMutationContext_", "getAuthorizedCompetencyEvaluationMutationContext_",
    "getCompetencyEvaluationsUnlocked_", "getAuthorizedStudentRecoveryMutationContext_"].forEach(name => {
      assert.match(extractFunction(source, name), /assertStudentInTeacherScope_/);
    });
  assert.match(extractFunction(source, "getAuthorizedPeriodGradebookClosureContext_"),
    /getExamGradebookAuthorizedStudentRoster_/);
});
