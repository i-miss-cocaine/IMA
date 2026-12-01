"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function makeEnvironment(options = {}) {
  const users = [
    ["UserID","Nombre","","","Email","","Rol","","DNI","PersonaID","EstadoCuenta","NumeroLista"],
    ["STU-1","Ana López","Primero","A","ana@example.test","","Estudiante","","1234567890123","P-1","Activa","1"],
    ["STU-2","Luis Pérez","Primero","A","luis@example.test","","Estudiante","","9876543210987","P-2","Activa","2"],
    ["EMP-1","Empleado Uno","","","staff1@example.test","","Profesor","","","P-3","Activa",""],
    ["EMP-2","Empleado Dos","","","staff2@example.test","","Profesor","","","P-4","Activa",""]
  ];
  const ownership = [
    ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE","SYS","2026-01-01",""],
    ["OWN-3","INST-1","EXPEDIENTE_LABORAL","EMP-EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-4","INST-1","EXPEDIENTE_LABORAL","EMP-EXP-2","DEP-2","ACTIVE","SYS","2026-01-01",""]
  ];
  if (options.ownershipRows) ownership.splice(0, ownership.length, ...options.ownershipRows);
  const tables = {
    ResourceOwnership: ownership,
    ExpedientesEstudiantes: [
      ["ExpedienteID","UserID","CodigoInstitucional"],
      ["EXP-1","STU-1","COD-1"],["EXP-2","STU-2","COD-2"]
    ],
    ExpedientesLaborales: [
      ["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"],
      ["EMP-EXP-1","P-3","EMP-1","Profesor","DEP-1","","","","Activo",""],
      ["EMP-EXP-2","P-4","EMP-2","Profesor","DEP-2","","","","Activo",""]
    ],
    Usuarios: users
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) })
  }]));
  const context = {
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: ownershipHeaders,
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    getSheetOrThrow: (ss, name) => {
      if (!sheets[name]) throw new Error("SHEET_NOT_FOUND");
      return sheets[name];
    },
    validateRolePermission: () => ({ authorized: true }),
    getUserVerifiedRole: payload => { payload._verifiedUserId = options.actorId || "EMP-1"; return options.role || "Profesor"; },
    getUserContextScope: () => ({
      status: "success", authorized: true, userId: options.actorId || "EMP-1",
      institutionId: "INST-1", departmentIds: options.departmentIds || ["DEP-1"],
      institutionWide: options.institutionWide === true
    }),
    getDynamicPermissionsForRole: () => true,
    getIdentityInstitutionId_: () => "INST-1",
    getGuardianStudents: () => ({ status: "success", data: [{
      studentUserId:"STU-1",userId:"STU-1",expedienteEstudianteId:"EXP-1",
      permisos:{permisoAcademico:true}
    }] }),
    normalizeString: value => String(value || "").toLowerCase()
  };
  for (const name of ["getDepartmentScopedUserIds_", "hasExplicitGuardianDomainPermission_", "getAuthorizedUserStudentIds_", "getStudents", "getStudentsByGradoSeccion", "getUserInfo"]) {
    vm.runInNewContext(extractFunction(source, name), context);
  }
  return context;
}

test("getStudents y getStudentsByGradoSeccion limitan resultados al departamento activo", () => {
  const context = makeEnvironment();
  const all = context.getStudents({ sessionToken: "SESSION" });
  assert.equal(all.status, "success");
  assert.deepEqual(Array.from(all.data, row => row.userId), ["STU-1"]);
  const byGrade = context.getStudentsByGradoSeccion({ sessionToken: "SESSION", grado: "Primero", seccion: "A" });
  assert.equal(byGrade.status, "success");
  assert.deepEqual(Array.from(byGrade.data, row => row.userId), ["STU-1"]);
});

test("getUserInfo no permite consultar por ID un usuario de otro departamento", () => {
  const context = makeEnvironment();
  const own = context.getUserInfo({ sessionToken: "SESSION", userId: "STU-1" });
  assert.equal(own.data.userId, "STU-1");
  assert.throws(() => context.getUserInfo({ sessionToken: "SESSION", userId: "STU-2" }), /Usuario no encontrado/);
  assert.throws(() => context.getUserInfo({ sessionToken: "SESSION", userId: "EMP-2" }), /Usuario no encontrado/);
});

test("el ámbito institucional explícito permite consultar perfiles de otros departamentos", () => {
  const context = makeEnvironment({ role: "Director", institutionWide: true, departmentIds: [] });
  const result = context.getUserInfo({ sessionToken: "SESSION", userId: "STU-2" });
  assert.equal(result.data.userId, "STU-2");
  const students = context.getStudents({ sessionToken: "SESSION" });
  assert.deepEqual(Array.from(students.data, row => row.userId), ["STU-1", "STU-2"]);
});

test("los usuarios estudiantes y tutores conservan su acceso propio o vinculado", () => {
  const student = makeEnvironment({ role: "Estudiante", actorId: "STU-1" });
  const self = student.getUserInfo({ sessionToken: "SESSION", userId: "STU-2" });
  assert.equal(self.data.userId, "STU-1");
  const guardian = makeEnvironment({ role: "Padre", actorId: "PAR-1" });
  const linked = guardian.getUserInfo({ sessionToken: "SESSION", userId: "STU-1" });
  assert.equal(linked.data.userId, "STU-1");
  assert.throws(() => guardian.getUserInfo({ sessionToken: "SESSION", userId: "STU-2" }), /Acceso denegado/);
});

test("la ausencia o ambigüedad de ResourceOwnership no amplía el directorio", () => {
  const noOwnership = makeEnvironment({ ownershipRows: [ownershipHeaders] });
  const result = noOwnership.getStudents({ sessionToken: "SESSION" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 0);
  const duplicateOwnership = makeEnvironment({ ownershipRows: [ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""]] });
  const duplicateResult = duplicateOwnership.getStudents({ sessionToken: "SESSION" });
  assert.equal(duplicateResult.status, "success");
  assert.equal(duplicateResult.data.length, 0);
});


test("el ámbito institucional no omite la propiedad activa del perfil consultado", () => {
  const rows = [
    ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-3","INST-1","EXPEDIENTE_LABORAL","EMP-EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""]
  ];
  const context = makeEnvironment({ institutionWide:true, ownershipRows:rows });
  assert.throws(() => context.getUserInfo({ userId:"STU-2" }), /Usuario no encontrado/);
});
