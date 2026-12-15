"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
const OWNERSHIP_HEADERS = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];

function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeSheet(rows) {
  const data = rows.map(row => row.slice());
  return {
    getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    rows: () => data.map(row => row.slice())
  };
}
function makeHarness(actor, scope, overrides = {}) {
  const tables = {
    Usuarios: [
      ["UserID","Nombre","Grado","Seccion","Email","PasswordHash","Rol","Telefono","NumeroLista","PersonaID","EstadoCuenta"],
      ["STU-A","Ana A","7","A","a@example.test","","Estudiante","","1","P-A","Activa"],
      ["STU-B","Bruno B","8","B","b@example.test","","Estudiante","","2","P-B","Activa"],
      ["TEACH-A","Docente A","","","teacher@example.test","","Profesor","","","P-TA","Activa"],
      ["DIR-1","Director","","","director@example.test","","Director","","","P-DIR","Activa"]
    ],
    ExpedientesEstudiantes: [
      ["ExpedienteID","UserID","CodigoInstitucional"],
      ["EXP-A","STU-A","COD-A"],
      ["EXP-B","STU-B","COD-B"]
    ],
    ExpedientesLaborales: [
      ["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"],
      ["EMP-TA","P-TA","TEACH-A","Profesor","DEP-A","","","","Activo",""],
      ["EMP-DIR","P-DIR","DIR-1","Director","","","","","Activo",""]
    ],
    ResourceOwnership: [
      OWNERSHIP_HEADERS,
      ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
      ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
      ["OWN-TA","INST-1","EXPEDIENTE_LABORAL","EMP-TA","DEP-A","ACTIVE","SYS","2026-01-01",""],
      ["OWN-DIR","INST-1","EXPEDIENTE_LABORAL","EMP-DIR","DEP-A","ACTIVE","SYS","2026-01-01",""]
    ]
  };
  if (overrides.ownershipRows) tables.ResourceOwnership = overrides.ownershipRows;
  if (overrides.userRows) tables.Usuarios = overrides.userRows;
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, makeSheet(rows)]));
  const ss = { getSheetByName: name => sheets[name] || null };
  const state = { permissionCalls: [], verifiedActions: [], handlerResourceOpens: 0 };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); state.handlerResourceOpens++; return ss; } },
    validateRolePermission: (action, payload) => {
      state.permissionCalls.push({ action, payload: Object.assign({}, payload) });
      return { authorized: true, role: actor.role };
    },
    getVerifiedUserActionContext_: (payload, action) => {
      state.verifiedActions.push(action);
      if (!payload || payload.sessionToken !== "SESSION-VALID") return { authorized: false, code: "SESSION_INVALID" };
      const request = Object.assign({}, payload, { _verifiedUserId: actor.userId });
      return { authorized: true, request, role: actor.role, userId: actor.userId };
    },
    _getUserContextScope_: () => ({
      status: "success", authorized: true, userId: actor.userId,
      institutionId: "INST-1", departmentIds: scope.departmentIds || [],
      institutionWide: scope.institutionWide === true
    }),
    getDynamicPermissionsForRole: () => true,
    getIdentityInstitutionId_: () => "INST-1",
    getSheetOrThrow: (spreadsheet, name) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error("SHEET_NOT_FOUND:" + name);
      return sheet;
    },
    normalizeString: value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(),
    getScopedActiveStudentRows_: undefined,
    logStructuredEvent: () => {},
    sanitizePayloadForLog: () => "[sanitized]",
    textResponse: value => value,
    checkAndRegisterIdempotencyKey: () => null
  };
  vm.runInNewContext([
    extractFunction("doPost"),
    extractFunction("getDepartmentScopedUserIds_"),
    extractFunction("getScopedActiveStudentRows_"),
    extractFunction("getStudents"),
    extractFunction("getStudentsByGradoSeccion"),
    extractFunction("getUserInfo")
  ].join("\n"), context, { timeout: 3000 });
  return { context, state, sheets };
}
function call(harness, action, payload = {}) {
  return harness.context.doPost({ postData: { contents: JSON.stringify({
    action, payload: Object.assign({
      sessionToken: "SESSION-VALID",
      _verifiedUserId: "STU-B",
      _verifiedRole: "Administrador",
      _verifiedInstitutionId: "INST-2",
      _verifiedDepartmentId: "DEP-B"
    }, payload)
  }) } });
}

test("USER doPost lista estudiantes solo del departamento del actor aunque el payload falsifique identidad y departamento", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"] });
  const result = call(h, "getStudents");
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.userId), ["STU-A"]);
  assert.equal(h.state.permissionCalls.length, 1);
  assert.equal(h.state.permissionCalls[0].payload._verifiedUserId, undefined);
  assert.equal(h.state.permissionCalls[0].payload._verifiedRole, undefined);
  assert.equal(h.state.verifiedActions[0], "getStudents");
});

test("USER doPost filtra getStudentsByGradoSeccion por el mismo ownership departamental", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"] });
  const result = call(h, "getStudentsByGradoSeccion", { grado: "7", seccion: "A" });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.userId), ["STU-A"]);
});

test("USER doPost impide consultar por ID un estudiante de otro departamento", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"] });
  const result = call(h, "getUserInfo", { userId: "STU-B" });
  assert.equal(result.status, "error");
  assert.equal(JSON.stringify(result).includes("b@example.test"), false);
  assert.equal(JSON.stringify(result).includes("Bruno B"), false);
});

test("USER doPost permite el directorio institucional solo con scope institucional explícito", () => {
  const h = makeHarness({ userId: "DIR-1", role: "Director" }, { departmentIds: [], institutionWide: true });
  const result = call(h, "getStudents");
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.userId), ["STU-A", "STU-B"]);
});

test("USER doPost excluye ownership duplicado en lugar de elegir un departamento arbitrario", () => {
  const rows = [
    OWNERSHIP_HEADERS,
    ["OWN-A1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-A2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-B","ACTIVE","SYS","2026-01-02",""],
    ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""]
  ];
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"] }, { ownershipRows: rows });
  const result = call(h, "getStudents");
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, row => row.userId), []);
});
