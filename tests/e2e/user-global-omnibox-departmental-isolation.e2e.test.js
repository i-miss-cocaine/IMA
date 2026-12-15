"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ROOT = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8");
const OWNERSHIP_HEADERS = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function sheet(rows) {
  const data = rows.map(row => row.slice());
  return { getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }), rows: () => data.map(row => row.slice()) };
}
function makeHarness(actor, scope, options = {}) {
  const tables = {
    ExpedientesEstudiantes: [
      ["ExpedienteID","UserID","CodigoInstitucional","FechaNacimiento","","Grado","Seccion","Estado","AnoLectivo"],
      ["EXP-A","STU-A","COD-A","2009-01-01","","7","A","Activo","2026"],
      ["EXP-B","STU-B","COD-B","2010-02-02","","8","B","Activo","2026"]
    ],
    Matriculas: [
      ["MatriculaID","","UserID","","Grado","Seccion","AnoLectivo"],
      ["MAT-A","","STU-A","","7","A","2026"],
      ["MAT-B","","STU-B","","8","B","2026"]
    ],
    Usuarios: [
      ["UserID","Nombre","","","Email","Telefono","Rol","","DNI","PersonaID","Estado"],
      ["STU-A","Ana Lopez","","","ana@example.test","999123456","Estudiante","","1234567890123","PER-A","Activa"],
      ["STU-B","Beto Cruz","","","beto@example.test","999000000","Estudiante","","0000000000000","PER-B","Activa"],
      ["DIR-1","Director Uno","","","director@example.test","","Director","","","","Activa"]
    ],
    ResourceOwnership: options.ownership || [
      OWNERSHIP_HEADERS,
      ["OWN-A","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
      ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""]
    ]
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, sheet(rows)]));
  const ss = { getSheetByName: name => sheets[name] || null };
  const state = { opens: 0, permissionCalls: [], verifiedActions: [] };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); state.opens++; return ss; } },
    apiResponseCorrelationId_: () => "corr-omnibox-e2e",
    textResponse: value => value,
    logStructuredEvent: () => {},
    validateRolePermission: (action, payload) => {
      state.permissionCalls.push({ action, payload: Object.assign({}, payload) });
      return { authorized: true, role: actor.role };
    },
    getSignedUserRequestContext_: payload => {
      state.verifiedActions.push("searchGlobalOmnibox");
      if (!payload || payload.sessionToken !== "SESSION-VALID") return { authorized: false, code: "SESSION_INVALID" };
      return { authorized: true, request: Object.assign({}, payload, {
        _verifiedUserId: actor.userId, _verifiedRole: actor.role
      }), userId: actor.userId, role: actor.role };
    },
    getUserVerifiedRole: payload => payload && payload._verifiedRole || "NO_ACCESS",
    getDynamicPermissionsForRole: () => options.permission !== false,
    _getUserContextScope_: () => Object.assign({
      status: "success", authorized: true, userId: actor.userId, institutionId: "INST-1",
      departmentIds: scope.departmentIds || [], institutionWide: scope.institutionWide === true
    }, scope),
    getNews: () => ({ status: "success", data: [] }),
    getAdministrativeRequests: () => ({ status: "success", data: [] }),
    normalizeString: value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(),
    logStructuredEvent: () => {},
    state, sheets
  };
  vm.runInNewContext([
    extract("doPost"),
    extract("searchGlobalOmnibox"),
    extract("getDepartmentScopedUserIds_")
  ].join("\n"), context, { timeout: 3000 });
  return { context, state, sheets };
}
function call(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "searchGlobalOmnibox",
    payload: Object.assign({
      sessionToken: "SESSION-VALID", query: "COD-B",
      _verifiedUserId: "STU-B", _verifiedRole: "Administrador",
      _verifiedInstitutionId: "INST-2", _verifiedDepartmentId: "DEP-B"
    }, payload)
  }) } });
}
test("USER doPost omnibox no revela expedientes de otro departamento aunque se consulte código exacto", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"], institutionWide: false });
  const result = call(h);
  assert.equal(result.status, "success");
  assert.equal(result.results.some(item => item.expedienteId === "EXP-B"), false);
  assert.equal(JSON.stringify(result).includes("Beto Cruz"), false);
  assert.equal(h.state.permissionCalls[0].payload._verifiedUserId, undefined);
});
test("USER doPost omnibox devuelve expediente del departamento autorizado", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"], institutionWide: false });
  const result = call(h, { query: "COD-A" });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.results, item => item.expedienteId), ["EXP-A"]);
});
test("USER doPost omnibox permite búsqueda institucional solo con scope institucional verificado", () => {
  const h = makeHarness({ userId: "DIR-1", role: "Director" }, { departmentIds: [], institutionWide: true });
  const result = call(h, { query: "Beto" });
  assert.equal(result.status, "success");
  assert.equal(result.results.some(item => item.expedienteId === "EXP-B"), true);
});
test("USER doPost omnibox deniega si falta permiso explícito antes de abrir hojas", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"], institutionWide: false }, { permission: false });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.state.opens, 0);
});
test("USER doPost omnibox excluye ownership duplicado y no elige un departamento arbitrario", () => {
  const h = makeHarness({ userId: "TEACH-A", role: "Profesor" }, { departmentIds: ["DEP-A"], institutionWide: false }, {
    ownership: [
      OWNERSHIP_HEADERS,
      ["OWN-A1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
      ["OWN-A2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-A","DEP-B","ACTIVE","SYS","2026-01-02",""],
      ["OWN-B","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""]
    ]
  });
  const result = call(h, { query: "COD-A" });
  assert.equal(result.status, "success");
  assert.equal(result.results.some(item => item.expedienteId === "EXP-A"), false);
});
