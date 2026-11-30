"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/task-service/Code.gs"), "utf8");
const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function sheet(rows) {
  const copy = rows.map(row => row.slice());
  return { getLastRow: () => copy.length, getDataRange: () => ({ getValues: () => copy.map(row => row.slice()) }) };
}
function makeContext(options = {}) {
  const student = options.studentId || "STU-1";
  const role = options.role || "Estudiante";
  const actorId = options.actorId || (role === "Padre" ? "PAR-1" : (role === "Profesor" ? "EMP-1" : student));
  const department = options.department || "DEP-1";
  const tables = {
    Usuarios: [
      ["UserID","Nombre","Grado","Seccion","","","Rol"],
      [student,"Ana","Primero","A","","","Estudiante"],
      ["STU-2","Luis","Segundo","B","","","Estudiante"],
      ["PAR-1","Padre","","","","","Padre"],
      ["EMP-1","Docente","","","","","Profesor"]
    ],
    ExpedientesEstudiantes: [
      ["ExpedienteID","UserID"],
      ["EXP-1",student],
      ["EXP-2","STU-2"]
    ],
    RelacionesFamiliares: [
      ["RelacionID","ExpedienteID","TutorUserID","","Estado","FechaInicio","FechaFin","","PermisosJSON"],
      ["REL-1","EXP-1","PAR-1","","ACTIVA","","","","{\"permisoAcademico\":true}"]
    ],
    ResourceOwnership: [
      ownershipHeaders,
      ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1",department,"ACTIVE","SYS","2026-01-01",""],
      ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE","SYS","2026-01-01",""],
      ["OWN-3","INST-1","TAREA","TASK-1",department,"ACTIVE","SYS","2026-01-01",""],
      ["OWN-4","INST-1","TAREA","TASK-2","DEP-2","ACTIVE","SYS","2026-01-01",""]
    ]
  };
  if (options.ownershipRows) tables.ResourceOwnership = options.ownershipRows;
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, sheet(rows)]));
  const context = {
    TASK_RESOURCE_OWNERSHIP_HEADERS_: ownershipHeaders,
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "INST-1" }) },
    normalizeString: value => String(value || "").toLowerCase(),
    getVerifiedTaskIdentity_: payload => payload && payload.identity || { authorized: true, userId: actorId, role },
    getTaskServiceGuardianStudentIds: guardianId => guardianId === "PAR-1" && options.guardianLinked !== false ? [student] : [],
    getTaskServiceResourceOwnershipSnapshot_: () => {
      const data = sheets.ResourceOwnership.getDataRange().getValues();
      return data.length > 1 ? { authorized: true, data } : { authorized: false, code: "RESOURCE_OWNERSHIP_NOT_CONFIGURED" };
    },
    isTaskServiceAdministrativeRole: value => ["Administrador","Dirección","Secretaría"].includes(value),
    getVerifiedTaskDepartmentScope_: (payload, ss, actor) => options.staffScope || {
      authorized: true, userId: actorId, role, institutionId: "INST-1",
      departmentIds: options.staffDepartments || ["DEP-1"], institutionWide: options.institutionWide === true
    },
    getTaskServiceUserProfile: userId => ({ userId, nombre: "Ana", grado: userId === "STU-2" ? "Segundo" : "Primero", seccion: userId === "STU-2" ? "B" : "A" }),
    isInTeacherList: (section, list) => String(list).split(",").map(x => x.trim()).includes(section),
    assertTaskServiceResourceOwnership_: (payload, type, id, operation, ss, identity, scope) => {
      if (!scope || !scope.authorized) return { authorized: false };
      const rows = sheets.ResourceOwnership.getDataRange().getValues().slice(1).filter(row =>
        row[1] === scope.institutionId && row[2] === type && row[3] === id && row[5] === "ACTIVE");
      if (rows.length !== 1) return { authorized: false };
      return { authorized: scope.institutionWide === true || scope.departmentIds.includes(rows[0][4]) };
    },
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) }
  };
  vm.runInNewContext(extractFunction(source, "getTaskServiceStudentDepartmentScope_"), context);
  vm.runInNewContext(extractFunction(source, "assertTaskServiceStudentCanAccessTask"), context);
  return { context, sheets, actorId, role, student, department };
}

test("el estudiante resuelve su departamento desde su expediente y ResourceOwnership", () => {
  const { context, sheets, actorId, role, student } = makeContext();
  const payload = { identity: { authorized: true, userId: actorId, role } };
  const scope = context.getTaskServiceStudentDepartmentScope_(payload, { getSheetByName: name => sheets[name] }, student, payload.identity, null);
  assert.equal(scope.authorized, true);
  assert.equal(scope.institutionId, "INST-1");
  assert.deepEqual(Array.from(scope.departmentIds), ["DEP-1"]);
  assert.equal(scope.expedienteId, "EXP-1");
});

test("un tutor solo obtiene ámbito de estudiantes con relación académica vigente", () => {
  const linked = makeContext({ role: "Padre", actorId: "PAR-1" });
  const payload = { identity: { authorized: true, userId: "PAR-1", role: "Padre" } };
  const ss = { getSheetByName: name => linked.sheets[name] };
  const scope = linked.context.getTaskServiceStudentDepartmentScope_(payload, ss, "STU-1", payload.identity, null);
  assert.equal(scope.authorized, true);
  const unlinked = makeContext({ role: "Padre", actorId: "PAR-1", guardianLinked: false });
  const denied = unlinked.context.getTaskServiceStudentDepartmentScope_(payload, { getSheetByName: name => unlinked.sheets[name] }, "STU-1", payload.identity, null);
  assert.equal(denied.authorized, false);
});

test("el personal solo consulta estudiantes cuyo departamento intersecta su ámbito verificado", () => {
  const allowed = makeContext({ role: "Profesor", actorId: "EMP-1", staffDepartments: ["DEP-1"] });
  const payload = { identity: { authorized: true, userId: "EMP-1", role: "Profesor" } };
  const ss = { getSheetByName: name => allowed.sheets[name] };
  const staffScope = allowed.context.getVerifiedTaskDepartmentScope_(payload, ss, payload.identity);
  const scope = allowed.context.getTaskServiceStudentDepartmentScope_(payload, ss, "STU-1", payload.identity, staffScope);
  assert.equal(scope.authorized, true);
  const denied = makeContext({ role: "Profesor", actorId: "EMP-1", staffDepartments: ["DEP-2"] });
  const deniedSS = { getSheetByName: name => denied.sheets[name] };
  const deniedScope = denied.context.getTaskServiceStudentDepartmentScope_(payload, deniedSS, "STU-1", payload.identity,
    denied.context.getVerifiedTaskDepartmentScope_(payload, deniedSS, payload.identity));
  assert.equal(deniedScope.authorized, false);
});

test("la propiedad estudiantil ausente, duplicada o de otro tenant falla cerrada", () => {
  const headers = ownershipHeaders;
  const missing = makeContext({ ownershipRows: [headers] });
  const payload = { identity: { authorized: true, userId: "STU-1", role: "Estudiante" } };
  const missingScope = missing.context.getTaskServiceStudentDepartmentScope_(payload, { getSheetByName: name => missing.sheets[name] }, "STU-1", payload.identity, null);
  assert.equal(missingScope.authorized, false);
  const duplicateRows = [headers,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""]];
  const duplicate = makeContext({ ownershipRows: duplicateRows });
  const duplicateScope = duplicate.context.getTaskServiceStudentDepartmentScope_(payload, { getSheetByName: name => duplicate.sheets[name] }, "STU-1", payload.identity, null);
  assert.equal(duplicateScope.authorized, false);
  const foreignRows = [headers,
    ["OWN-1","INST-2","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""]];
  const foreign = makeContext({ ownershipRows: foreignRows });
  const foreignScope = foreign.context.getTaskServiceStudentDepartmentScope_(payload, { getSheetByName: name => foreign.sheets[name] }, "STU-1", payload.identity, null);
  assert.equal(foreignScope.authorized, false);
});

test("el guard de tareas recibe y valida la identidad y sesión original", () => {
  const { context, sheets } = makeContext();
  const payload = { identity: { authorized: true, userId: "STU-1", role: "Estudiante" } };
  const ss = { getSheetByName: name => sheets[name] };
  context.getTaskServiceStudentDepartmentScope_ = (request, spreadsheet, userId, actor) => {
    assert.equal(request, payload);
    assert.equal(actor.userId, "STU-1");
    return { authorized: true, userId: "STU-1", role: "Estudiante", institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false };
  };
  context.getTaskServiceUserProfile = () => ({ grado: "Primero", seccion: "A" });
  context.assertTaskServiceResourceOwnership_ = (request, type, id, operation, spreadsheet, actor, scope) => ({
    authorized: request === payload && type === "TAREA" && id === "TASK-1" && scope.departmentIds.includes("DEP-1")
  });
  context.getSheetOrThrow = (spreadsheet, name) => sheets[name];
  const task = ["TASK-1","Tarea","Título","","Parcial","Matemáticas","Primero","A"];
  const profile = context.assertTaskServiceStudentCanAccessTask(ss, "STU-1", task, payload, payload.identity);
  assert.equal(profile.grado, "Primero");
});


test("deleteFile exige metadatos únicos y revalida la propiedad departamental de la tarea", () => {
  const deleteFn = extractFunction(source, "deleteFile");
  assert.match(deleteFn, /getVerifiedTaskIdentity_\(payload\)/);
  assert.match(deleteFn, /metadataMatches\.length !== 1/);
  assert.match(deleteFn, /taskMatches\.length !== 1/);
  assert.match(deleteFn, /assertTaskServiceStudentCanAccessTask\(ss, actorId, taskMatches\[0\], payload, identity\)/);
});

test("el acceso a entregas rechaza IDs ambiguos de entrega o tarea", () => {
  const accessFn = extractFunction(source, "getTaskServiceSubmissionAccess_");
  assert.match(accessFn, /deliveryMatches\.length !== 1/);
  assert.match(accessFn, /taskMatches\.length !== 1/);
});

test("getStudentTasks omite tareas duplicadas y entregas ambiguas también para personal", () => {
  const tasksFn = extractFunction(source, "getStudentTasks");
  assert.match(tasksFn, /taskIdCounts\[taskId\] !== 1/);
  assert.match(tasksFn, /if \(matching\.length > 1\) return null/);
});


test("las mutaciones y derivaciones de tareas rechazan identificadores ambiguos", () => {
  const del = extractFunction(source,"deleteTask");
  const upd = extractFunction(source,"updateTask");
  const create = extractFunction(source,"createTask");
  assert.match(del,/matches\.length!==1/);
  assert.match(upd,/taskMatches\.length !== 1/);
  assert.match(create,/originalMatches\.length!==1/);
});

test("los créditos extra requieren una única tarea y entrega original verificable", () => {
  const accessFn = extractFunction(source,"assertTaskServiceStudentCanAccessTask");
  const listFn = extractFunction(source,"getStudentTasks");
  assert.match(accessFn,/originalMatches\.length !== 1/);
  assert.match(listFn,/originalTaskMatches\.length !== 1/);
  assert.match(listFn,/originalDeliveryMatches\.length !== 1/);
});
