"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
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
function makeContext(role, userId) {
  const employeeRows = [
    ["ExpedienteID","UserId"],
    ["EXP-PROF","PROF-1"],
    ["EXP-OTHER","EMP-2"]
  ];
  const documentRows = [
    ["DocumentoID","ExpedienteID","CategoriaDoc","TituloDocumento","ArchivoUrl","FechaCarga","CargadoPor","EstadoVisibilidad","Observaciones"],
    ["DOC-PROF","EXP-PROF","Contrato","Contrato propio","https://drive.google.com/file/d/FILE-PROF/view","2026-01-01","PROF-1","Privado",""],
    ["DOC-OTHER","EXP-OTHER","Contrato","Contrato ajeno","https://drive.google.com/file/d/FILE-OTHER/view","2026-01-01","EMP-2","Privado",""]
  ];
  const ownershipRows = [
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"],
    ["OWN-1","INST-1","EXPEDIENTE_LABORAL","EXP-PROF","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_LABORAL","EXP-OTHER","DEP-B","ACTIVE","SYS","2026-01-01",""]
  ];
  const sheets = {
    DocumentosLaborales: sheet(documentRows),
    ExpedientesLaborales: sheet(employeeRows),
    ResourceOwnership: sheet(ownershipRows)
  };
  let scopeReads = 0;
  const stats = { identityCalls:0, lockAttempts:0, releases:0, spreadsheetReads:0 };
  const actor = { authorized:true, userId, role, institutionId:"INST-1" };
  const context = {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAccountingIdentity_: () => { stats.identityCalls++; return actor; },
    assertDocumentOperationPermission_: () => ({authorized:true,decision:{source:"TEST_STUB"}}),
    LockService: { getScriptLock: () => ({ tryLock: () => { stats.lockAttempts++; return true; }, releaseLock: () => { stats.releases++; } }) },
    getDynamicPermissionsForRole: () => true,
    getVerifiedAccountingDepartmentScope_: () => {
      scopeReads++;
      return { valid:true, userId, roleId:role, institutionId:"INST-1", departmentIds:["DEP-A"], institutionWide:false };
    },
    assertEmployeeExpedienteScopeAccess_: (payload, ss, id, actor, scope, employeeSnapshot, ownershipSnapshot) => {
      const employee = employeeSnapshot.values.slice(1).find(row => row[employeeSnapshot.expedienteIndex] === id);
      if (!employee) return { authorized:false, code:"RESOURCE_NOT_FOUND" };
      if (["empleado","profesor"].includes(String(actor.role).toLowerCase())) {
        return { authorized:employee[employeeSnapshot.userIndex] === actor.userId, code:"RESOURCE_SCOPE_DENIED" };
      }
      const owner = ownershipSnapshot.ownershipRows.slice(1).find(row => row[3] === id && row[5] === "ACTIVE");
      return { authorized:!!owner && owner[4] === "DEP-A" && scope && scope.valid === true };
    },
    enforcePrivateEmployeeDocumentFile_: () => true,
    SpreadsheetApp: { openById: () => { stats.spreadsheetReads++; return { getSheetByName: name => sheets[name] || null }; } }
  };
  vm.runInNewContext(extractFunction(source, "normalizeVacationRole_") + "\n" + extractFunction(source, "validateRolePermission") + "\n" + extractFunction(source, "getEmployeeDocuments"), context);
  return { context, getScopeReads: () => scopeReads, stats };
}

test("Profesor consulta solo su propio expediente laboral cuando no especifica expedienteId", () => {
  const { context, getScopeReads } = makeContext("Profesor", "PROF-1");
  const result = context.getEmployeeDocuments({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.documentos, item => item.documentoId), ["DOC-PROF"]);
  assert.equal(getScopeReads(), 0, "El rol Profesor no debe activar el listado administrativo por departamento");
});

test("Empleado conserva acceso propio y no recibe documentos de otros empleados", () => {
  const { context, getScopeReads } = makeContext("Empleado", "PROF-1");
  const result = context.getEmployeeDocuments({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.documentos, item => item.documentoId), ["DOC-PROF"]);
  assert.equal(getScopeReads(), 0);
});

test("Dirección conserva el listado limitado por ResourceOwnership y ámbito departamental", () => {
  const { context, getScopeReads } = makeContext("Director", "DIR-1");
  const result = context.getEmployeeDocuments({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.documentos, item => item.documentoId), ["DOC-PROF"]);
  assert.deepEqual(Array.from(result.documentos, item => item.expedienteId), ["EXP-PROF"]);
});


test("getEmployeeDocuments revalida permiso después del lock antes de leer documentos",()=>{
  const {context,stats}=makeContext("Director","DIR-1");
  let checks=0;
  context.validateRolePermission=()=>({authorized:++checks===1});
  const result=context.getEmployeeDocuments({});
  assert.equal(result.code,"ROLE_PERMISSION_DENIED");
  assert.equal(checks,2);
  assert.equal(stats.spreadsheetReads,0);
  assert.equal(stats.releases,1);
});
test("getEmployeeDocuments revalida la identidad y no consulta hojas si cambia el actor",()=>{
  const {context,stats}=makeContext("Director","DIR-1");
  let checks=0;
  context.getVerifiedAccountingIdentity_=()=>++checks===1
    ?{authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1"}
    :{authorized:true,userId:"DIR-2",role:"Director",institutionId:"INST-1"};
  context.validateRolePermission=()=>({authorized:true});
  const result=context.getEmployeeDocuments({});
  assert.equal(result.code,"VERIFIED_IDENTITY_CHANGED");
  assert.equal(stats.spreadsheetReads,0);
  assert.equal(stats.releases,1);
});
test("getEmployeeDocuments no lee hojas si el lock está ocupado",()=>{
  const {context,stats}=makeContext("Director","DIR-1");
  context.LockService={getScriptLock:()=>({tryLock:()=>{stats.lockAttempts++;return false;},releaseLock:()=>{stats.releases++;}})};
  const result=context.getEmployeeDocuments({});
  assert.equal(result.code,"LOCK_TIMEOUT");
  assert.equal(stats.spreadsheetReads,0);
  assert.equal(stats.releases,0);
});
