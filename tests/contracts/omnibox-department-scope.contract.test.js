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
function sheet(rows) {
  const copy = rows.map(row => row.slice());
  return { getDataRange: () => ({ getValues: () => copy.map(row => row.slice()) }) };
}
function makeContext(options = {}) {
  const rows = {
    ExpedientesEstudiantes: [
      ["ExpedienteID","UserID","CodigoInstitucional","","","Grado","Seccion","Estado","AnoLectivo"],
      ["EXP-1","STU-1","COD-1","","","Primero","A","Activo","2026"],
      ["EXP-2","STU-2","COD-2","","","Segundo","B","Activo","2026"]
    ],
    Matriculas: [
      ["MatriculaID","","UserID","","Grado","Seccion","Periodo"],
      ["MAT-1","","STU-1","","Primero","A","2026"],
      ["MAT-2","","STU-2","","Segundo","B","2026"]
    ],
    Usuarios: [
      ["UserID","Nombre","","","Email","","Rol","","DNI"],
      ["STU-1","Ana López","","","ana@example.test","","Estudiante","","1234567890123"],
      ["STU-2","Luis Pérez","","","luis@example.test","","Estudiante","","9876543210987"],
      ["EMP-1","Empleado Uno","","","staff@example.test","","Profesor","",""],
      ["ADMIN-1","Nombre Privado","","","root@example.test","","Administrador","",""]
    ],
    ExpedientesLaborales: [
      ["ExpedienteID","UserId"],
      ["EMP-EXP-1","EMP-1"],
      ["ADMIN-EXP-1","ADMIN-1"]
    ],
    ResourceOwnership: [
      ownershipHeaders,
      ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
      ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE","SYS","2026-01-01",""],
      ["OWN-3","INST-1","EXPEDIENTE_LABORAL","EMP-EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""],
      ["OWN-4","INST-1","EXPEDIENTE_LABORAL","ADMIN-EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""]
    ]
  };
  if (options.ownershipRows) rows.ResourceOwnership = options.ownershipRows;
  const sheets = Object.fromEntries(Object.entries(rows).map(([name, values]) => [name, sheet(values)]));
  const context = {
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: ownershipHeaders,
    normalizeString: value => String(value || "").toLowerCase(),
    getUserVerifiedRole: payload => { payload._verifiedUserId = "EMP-1"; return options.role || "Profesor"; },
    getDynamicPermissionsForRole: (role, action) => {
      if (action === "searchGlobalOmnibox") return options.searchPermission !== false;
      if (action === "getStudentDocuments") return options.studentPermission !== false;
      if (action === "getUserInfo") return options.userPermission === true;
      if (action === "getAdministrativeRequests") return options.requestPermission === true;
      return false;
    },
    getUserContextScope: () => ({
      status: "success", authorized: true, userId: "EMP-1", role: options.role || "Profesor",
      institutionId: "INST-1", departmentIds: options.departmentIds || ["DEP-1"],
      institutionWide: options.institutionWide === true
    }),
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    getNews: () => ({ status: "success", data: [{ noticiaId: "NWS-1", titulo: "Aviso Ana", contenido: "Información general" }] }),
    getAdministrativeRequests: payload => {
      assert.equal(payload.userId, "");
      assert.equal(payload.estudianteId, "");
      return { status: "success", data: [{ solicitudId: "SOL-1", tipoTramite: "Ausencia", descripcion: "Solicitud Ana" }] };
    },
    logStructuredEvent: () => {}
  };
  vm.runInNewContext(extractFunction(source, "getDepartmentScopedUserIds_"), context);
  vm.runInNewContext(extractFunction(source, "searchGlobalOmnibox"), context);
  return context;
}

test("Omnibox filtra expedientes por ResourceOwnership y omite directorio global en ámbitos departamentales", () => {
  const context = makeContext({ requestPermission: true });
  const result = context.searchGlobalOmnibox({ query: "Ana" });
  assert.equal(result.status, "success");
  const ids = result.results.map(item => item.expedienteId).filter(Boolean);
  assert.equal(ids.length, 1);
  assert.equal(ids[0], "EXP-1");
  assert.equal(result.results.some(item => item.expedienteId === "EXP-2"), false);
  assert.equal(result.results.some(item => item.type === "user"), false);
  assert.equal(result.results.some(item => item.id === "SOL-1"), true);
  assert.equal(result.results.some(item => item.id === "NWS-1"), true);
  const student = result.results.find(item => item.expedienteId === "EXP-1");
  assert.match(student.subtitle, /1234\*\*\*\*23/);
});

test("Omnibox permite búsqueda institucional solo con ámbito global y permisos explícitos por entidad", () => {
  const context = makeContext({ role: "Director", institutionWide: true, departmentIds: [], userPermission: true, requestPermission: true });
  const result = context.searchGlobalOmnibox({ query: "", filterEstado: "Activo" });
  assert.equal(result.status, "success");
  assert.equal(result.results.some(item => item.expedienteId === "EXP-2"), true);
  assert.equal(result.results.some(item => item.type === "user" && item.id === "EMP-1"), true);
  const student = result.results.find(item => item.expedienteId === "EXP-1");
  assert.match(student.subtitle, /1234567890123/);
});

test("Omnibox falla cerrado ante ownership ausente, duplicado o esquema incompatible", () => {
  const missing = makeContext({ ownershipRows: [ownershipHeaders] });
  const missingResult = missing.searchGlobalOmnibox({ query: "Ana" });
  assert.equal(missingResult.results.some(item => item.expedienteId), false);
  const duplicateRows = [ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""]];
  const duplicate = makeContext({ ownershipRows: duplicateRows });
  const duplicateResult = duplicate.searchGlobalOmnibox({ query: "Ana" });
  assert.equal(duplicateResult.results.some(item => item.expedienteId), false);
  const invalidSchema = makeContext({ ownershipRows: [["InstitutionID","ResourceID"],["INST-1","EXP-1"]] });
  const invalidResult = invalidSchema.searchGlobalOmnibox({ query: "Ana" });
  assert.equal(invalidResult.results.some(item => item.expedienteId), false);
});

test("validateRolePermission exige permiso dinámico searchGlobalOmnibox", () => {
  const validate = extractFunction(source, "validateRolePermission");
  const context = {
    PUBLIC_ACTIONS: [],
    getUserVerifiedRole: () => "Profesor",
    getDynamicPermissionsForRole: (role, action) => action === "searchGlobalOmnibox"
  };
  vm.runInNewContext(validate, context);
  const allowed = context.validateRolePermission("searchGlobalOmnibox", { _verifiedUserId: "EMP-1" });
  assert.equal(allowed.authorized, true);
  context.getDynamicPermissionsForRole = () => false;
  const denied = context.validateRolePermission("searchGlobalOmnibox", { _verifiedUserId: "EMP-1" });
  assert.equal(denied.authorized, false);
});


test("Omnibox no enumera perfiles sin ownership activo bajo alcance institucional", () => {
  const ownershipRows = [
    ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE","SYS","2026-01-01",""],
    ["OWN-3","INST-1","EXPEDIENTE_LABORAL","EMP-EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""],
    ["OWN-4","INST-1","EXPEDIENTE_LABORAL","ADMIN-EXP-1","DEP-2","ACTIVE","SYS","2026-01-01",""]
  ];
  const context = makeContext({ role:"Director", institutionWide:true, departmentIds:[], userPermission:true, ownershipRows });
  const result = context.searchGlobalOmnibox({ query:"Luis" });
  assert.equal(result.status, "success");
  assert.equal(result.results.some(item => item.type === "user" && item.id === "STU-2"), false);
});

test("Omnibox conserva la redacción de perfiles administradores en búsqueda global", () => {
  const context = makeContext({ role:"Director", institutionWide:true, departmentIds:[], userPermission:true });
  const byName = context.searchGlobalOmnibox({ query:"Administrador del Sistema" });
  const admin = byName.results.find(item => item.type === "user" && item.id === "ADMIN-1");
  assert.equal(!!admin, true);
  assert.equal(admin.title, "Administrador del Sistema");
  assert.equal(admin.subtitle.includes("root@example.test"), false);
  assert.equal(admin.subtitle.includes("***PROTEGIDO***"), true);
  const byEmail = context.searchGlobalOmnibox({ query:"root@example.test" });
  assert.equal(byEmail.results.some(item => item.type === "user" && item.id === "ADMIN-1"), false);
});
