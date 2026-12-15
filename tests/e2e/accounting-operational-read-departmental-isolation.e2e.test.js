"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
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
  return {
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    rows: () => data.map(row => row.slice())
  };
}
function makeHarness(options = {}) {
  const today = new Date().toISOString().split("T")[0];
  const employeeHeaders = ["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"];
  const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
  const employees = [employeeHeaders,
    ["EXP-A","PERSON-A","USER-A","Docente","DEP-A","CC-A","","","Activo",""],
    ["EXP-B","PERSON-B","USER-B","Docente","DEP-B","CC-B","","","Activo",""],
    ["EXP-C","PERSON-C","USER-C","Docente","DEP-A","CC-C","","","Activo",""]];
  const ownership = options.ownership || [ownershipHeaders,
    ["OWN-A","INST-1","EXPEDIENTE_LABORAL","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-B","INST-1","EXPEDIENTE_LABORAL","EXP-B","DEP-B","ACTIVE","SYS","2026-01-01",""],
    ["OWN-C","INST-2","EXPEDIENTE_LABORAL","EXP-C","DEP-A","ACTIVE","SYS","2026-01-01",""]];
  const sheets = {
    ExpedientesLaborales: sheet(options.employees || employees),
    ResourceOwnership: options.noOwnership ? null : sheet(ownership),
    SolicitudesVacaciones: sheet([["SolicitudID","ExpedienteID","Tipo","FechaInicio","FechaFin","DiasSolicitados","Estado","AprobadoPor","Observaciones"],
      ["VAC-A","EXP-A","Permiso","","",1,"PendienteAprobacion","",""],
      ["VAC-B","EXP-B","Permiso","","",1,"PendienteAprobacion","",""],
      ["VAC-C","EXP-C","Permiso","","",1,"PendienteAprobacion","", ""]]),
    DeduccionesAsistencia: sheet([["AsistenciaID","Fecha","EmpleadoId","EmpleadoNombre","HoraEntrada","HoraSalida","MinutosTardanza","EstadoAsistencia","Observaciones"],
      ["ATT-A",today,"USER-A","A","08:00","",0,"Presente",""],
      ["ATT-B",today,"USER-B","B","08:00","",0,"Presente",""],
      ["ATT-C",today,"USER-C","C","08:00","",0,"Presente",""]]),
    ContratosLaborales: sheet([["ContratoID","ExpedienteID","TipoContrato","FechaInicio","FechaFin","SalarioBase","Jornada","EstadoContrato","Observaciones"],
      ["CON-A","EXP-A","Permanente","","",100,"Completa","Activo",""],
      ["CON-B","EXP-B","Permanente","","",100,"Completa","Activo",""],
      ["CON-C","EXP-C","Permanente","","",100,"Completa","Activo",""]])
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const stats = { opens: 0, permissions: [], actorCalls: 0, scopeCalls: 0 };
  const actor = { authorized: true, userId: "HR-1", role: "RecursosHumanos", institutionId: "INST-1", membershipId: "MEM-1" };
  const scope = { valid: true, authorized: true, institutionId: "INST-1", departmentIds: ["DEP-A"], institutionWide: false };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    apiResponseCorrelationId_: () => "corr-accounting-e2e",
    textResponse: value => value,
    sanitizePayloadForLog: () => "[sanitized]",
    logStructuredEvent: () => {},
    getVerifiedAccountingIdentity_: () => { stats.actorCalls++; return actor; },
    validateRolePermission: (verifiedActor, action) => {
      stats.permissions.push(action);
      return { authorized: options.permission !== false, code: "ROLE_PERMISSION_DENIED" };
    },
    getVerifiedAccountingDepartmentScope_: () => { stats.scopeCalls++; return scope; },
    SpreadsheetApp: { openById: id => { assert.equal(id, "SS-1"); stats.opens++; return ss; } },
    stats
  };
  vm.runInNewContext(extract("doPost") + "\n" + extract("assertResourceOwnershipForScope_") + "\n" + extract("getAdvancedDashboardAnalytics"), context, { timeout: 3000 });
  return { context, stats, sheets };
}
function call(h, payload = {}) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "getAdvancedDashboardAnalytics",
    payload: Object.assign({ departmentId: "DEP-B", institutionId: "INST-2", userId: "USER-B" }, payload)
  }) } });
}

test("ACCOUNTING doPost limita métricas a empleados con ownership único del departamento y tenant", () => {
  const h = makeHarness();
  const result = call(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.personalActivoCount, 1);
  assert.equal(result.metrics.solicitudesPendientesCount, 1);
  assert.equal(result.metrics.asistenciaHoyPorcentaje, 100);
  assert.equal(result.metrics.contratosAVencerCount, 1);
  assert.deepEqual(h.stats.permissions, ["getAdvancedDashboardAnalytics"]);
  assert.equal(h.stats.opens, 1);
});

test("ACCOUNTING doPost exige permiso antes de abrir hojas", () => {
  const h = makeHarness({ permission: false });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "ROLE_PERMISSION_DENIED");
  assert.equal(h.stats.opens, 0);
});

test("ACCOUNTING doPost falla cerrado cuando ResourceOwnership no existe", () => {
  const h = makeHarness({ noOwnership: true });
  const result = call(h);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_OWNERSHIP_NOT_CONFIGURED");
});

test("ACCOUNTING doPost no cuenta ownership duplicado ni expediente ambiguo", () => {
  const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
  const employees = [
    ["ExpedienteID","PersonaId","UserId","Puesto","Departamento","CentroCosto","FechaIngreso","FechaSalida","EstadoLaboral","Observaciones"],
    ["EXP-A","PERSON-A","USER-A","Docente","DEP-A","CC-A","","","Activo",""],
    ["EXP-A","PERSON-A2","USER-A2","Docente","DEP-A","CC-A","","","Activo",""]
  ];
  const ownership = [ownershipHeaders,
    ["OWN-A1","INST-1","EXPEDIENTE_LABORAL","EXP-A","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-A2","INST-1","EXPEDIENTE_LABORAL","EXP-A","DEP-A","ACTIVE","SYS","2026-01-02",""]];
  const h = makeHarness({ employees, ownership });
  const result = call(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.personalActivoCount, 0);
  assert.equal(result.metrics.solicitudesPendientesCount, 0);
  assert.equal(result.metrics.asistenciaHoyPorcentaje, 100);
});

test("ACCOUNTING doPost ignora el tenant y departamento falsificados en el payload", () => {
  const h = makeHarness();
  const result = call(h, { institutionId: "INST-2", departmentId: "DEP-B" });
  assert.equal(result.status, "success");
  assert.equal(result.metrics.personalActivoCount, 1);
  assert.equal(result.metrics.solicitudesPendientesCount, 1);
});
