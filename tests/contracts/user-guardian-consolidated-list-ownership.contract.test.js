"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extract(name) {
  const matches = [...source.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))];
  assert.equal(matches.length, 1, name + " debe tener una declaración canónica");
  const start = matches[0].index;
  const next = /^function [A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
const expedienteRows = [["ExpedienteID", "PersonaID"], ["EXP-1", "PERSON-1"]];
const relationRows = [
  ["RelacionID", "ExpedienteID", "ResponsableID", "TipoParentesco", "Estado", "FechaInicio", "FechaFin", "VerificadaPor", "PermisosJSON"],
  ["REL-1", "EXP-1", "GUARD-1", "Madre", "Verificada", "", "", "STAFF-1", "{}"]
];
const userHeaders = ["UserID", "Nombre", "Email", "Telefono", "Identificacion", "EstadoPersona", "Rol", "Extra1", "Extra2", "PersonaID", "EstadoCuenta"];
const userRows = [
  userHeaders,
  ["STU-1", "Estudiante", "", "", "", "", "Estudiante", "", "", "PERSON-1", "Activo"],
  ["GUARD-1", "Tutora", "", "", "", "", "Tutor", "", "", "PERSON-2", "Activo"]
];
function harness(options = {}) {
  const reads = [];
  let ownershipChecked = false;
  const sheets = {
    ExpedientesEstudiantes: { getDataRange: () => ({ getValues: () => expedienteRows }) },
    Usuarios: { getDataRange: () => ({ getValues: () => userRows }) },
    RelacionesFamiliares: { getDataRange: () => ({ getValues: () => relationRows }) }
  };
  const context = {
    SPREADSHEET_ID: "SS-1",
    getUserVerifiedRole: request => request._verifiedRole || "Estudiante",
    getDynamicPermissionsForRole: () => true,
    getInstitutionalDepartmentScope_: request => ({ status: "success", authorized: true, userId: request._verifiedUserId, institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false }),
    ownershipCalls: [],
    assertRecordOwnership: (...args) => {
      context.ownershipCalls.push(args);
      ownershipChecked = true;
      return options.ownershipAllowed === false
        ? { authorized: false, code: "RESOURCE_SCOPE_DENIED" }
        : { authorized: true, code: "RESOURCE_SCOPE_ALLOWED" };
    },
    SpreadsheetApp: {
      openById: () => ({
        getSheetByName(name) {
          reads.push(name);
          if (name === "ExpedientesEstudiantes" && !ownershipChecked) throw new Error("No debe leer expedientes antes de ownership");
          if (options.denyOwnership && name === "Usuarios") throw new Error("No debe leer Usuarios antes de ownership");
          return sheets[name] || null;
        }
      })
    }
  };
  vm.runInNewContext(extract("getStudentGuardianConsolidatedList"), context);
  context.reads = reads;
  return context;
}
test("el estudiante no consulta relaciones familiares si el expediente carece de ownership autorizado", () => {
  const h = harness({ ownershipAllowed: false, denyOwnership: true });
  const result = h.getStudentGuardianConsolidatedList({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", expedienteId: "EXP-1"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.ownershipCalls.length, 1);
  assert.deepEqual(h.ownershipCalls[0].slice(1), ["EXPEDIENTE_ESTUDIANTE", "EXP-1", "READ"]);
  assert.equal(h.reads.includes("Usuarios"), false);
  assert.equal(h.reads.includes("RelacionesFamiliares"), false);
});
test("el estudiante consulta tutores de su expediente propio solo tras ownership autorizado", () => {
  const h = harness();
  const result = h.getStudentGuardianConsolidatedList({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", expedienteId: "EXP-1"
  });
  assert.equal(result.status, "success");
  assert.equal(result.totalTutores, 1);
  assert.equal(result.tutores[0].tutorUserId, "GUARD-1");
  assert.equal(h.ownershipCalls.length, 1);
});
test("el estudiante no consulta tutores de un expediente con PersonaID ajeno", () => {
  const h = harness();
  const badRows = userRows.map(row => row.slice());
  badRows[1][9] = "PERSON-OTHER";
  h.SpreadsheetApp = { openById: () => ({ getSheetByName(name) {
    if (name === "ExpedientesEstudiantes") return { getDataRange: () => ({ getValues: () => expedienteRows }) };
    if (name === "Usuarios") return { getDataRange: () => ({ getValues: () => badRows }) };
    if (name === "RelacionesFamiliares") return { getDataRange: () => ({ getValues: () => relationRows }) };
    return null;
  }})};
  const result = h.getStudentGuardianConsolidatedList({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", expedienteId: "EXP-1"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.ownershipCalls.length, 1);
});

test("el ownership se verifica antes de leer la fila del expediente",()=>{
 const h=harness({ownershipAllowed:false});
 const result=h.getStudentGuardianConsolidatedList({
  _verifiedUserId:"STU-1",_verifiedRole:"Estudiante",expedienteId:"EXP-1"
 });
 assert.equal(result.code,"RESOURCE_NOT_FOUND");
 assert.equal(h.reads.includes("ExpedientesEstudiantes"),false);
 assert.equal(h.ownershipCalls.length,1);
});
