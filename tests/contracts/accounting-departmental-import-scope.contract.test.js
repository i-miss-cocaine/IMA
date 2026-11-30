"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
const snapshotHeaders = ["ImportBatchID","SnapshotID","RowID","InstitutionID","Domain","DepartmentID","Status","VerifiedBy","VerifiedAt","SnapshotVersion"];

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function makeContext(options = {}) {
  let lastContract = null, snapshotReads = 0;
  const rows = options.snapshotRows || [
    snapshotHeaders,
    ["BATCH-1","SNAP-1","ROW-1","INST-1","ACCOUNTING","DEP-A","VERIFIED","U-ADMIN","2026-11-29","1"],
    ["BATCH-1","SNAP-1","ROW-2","INST-1","ACCOUNTING","DEP-B","VERIFIED","U-ADMIN","2026-11-29","1"]
  ];
  const sheet = { getDataRange: () => ({ getValues: () => { snapshotReads++; return rows.map(row => row.slice()); } }) };
  const spreadsheet = { getSheetByName: name => name === "AsignacionesImportacionDepartamental" ? sheet : null };
  const context = {
    ACCOUNTING_IMPORT_ROW_DEPARTMENT_SNAPSHOT_HEADERS_: snapshotHeaders,
    getVerifiedAccountingDepartmentScope_: () => options.scope || ({
      valid:true, institutionWide:false, institutionId:"INST-1", userId:"U-1", roleId:"Contador",
      membershipId:"MEM-A", departmentIds:["DEP-A"], allDepartmentIds:["DEP-A","DEP-B"]
    }),
    accountingHasInstitutionalImportPermission_: () => options.importPermission !== false,
    validateDepartmentalImportScope_: input => { lastContract = input; return options.contractValid === false
      ? { valid:false, code:"DEPARTMENTAL_IMPORT_SCOPE_INVALID" } : { valid:true }; },
    getSheetByName: () => null,
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => {
      if (name !== "AsignacionesImportacionDepartamental") return null;
      return { getDataRange: () => ({ getValues: () => { snapshotReads++; return rows.map(row => row.slice()); } }) };
    }})}
  };
  for (const name of ["resolveAccountingImportRowDepartmentSnapshot_", "buildAccountingDepartmentalImportPreflight_"]) {
    vm.runInNewContext(extractFunction(source, name), context);
  }
  context.getLastContract = () => lastContract;
  context.getSnapshotReads = () => snapshotReads;
  context.getSpreadsheet = () => spreadsheet;
  return context;
}

test("preflight reutiliza identidad y permiso ya autorizados sin segunda llamada USER", () => {
  const scope = { valid:true, institutionWide:false, institutionId:"INST-1", userId:"U-1", roleId:"Contador",
    membershipId:"MEM-A", departmentIds:["DEP-A"], allDepartmentIds:["DEP-A","DEP-B"] };
  const context = makeContext({ scope });
  const actor = { authorized:true, userId:"U-1", role:"Contador", membershipId:"MEM-A", institutionId:"INST-1" };
  context.getVerifiedAccountingDepartmentScope_ = (payload, ss, identityOverride) => {
    assert.strictEqual(identityOverride, actor);
    return scope;
  };
  context.accountingHasInstitutionalImportPermission_ = () => { throw new Error("No debe consultar USER otra vez"); };
  const payload = { tipoEntidad:"empleado", activeDepartmentId:"DEP-A", sessionToken:"SESSION",
    filasData:[{RowID:"ROW-1",Nombre:"Ana"}] };
  const result = context.buildAccountingDepartmentalImportPreflight_(
    payload, context.getSpreadsheet(), { departmentScoped:true },
    { actor, importPermissionVerified:true }
  );
  assert.equal(result.valid, true);
  assert.equal(result.departmentId, "DEP-A");
});

test("la importación departamental asigna el departamento activo y rechaza mezcla", () => {
  const context = makeContext();
  const payload = { tipoEntidad:"empleado", activeDepartmentId:"DEP-A", sessionToken:"SESSION",
    filasData:[{RowID:"ROW-1",Nombre:"Ana"},{RowID:"ROW-2",Departamento:"DEP-A",Nombre:"Luis"}] };
  const result = context.buildAccountingDepartmentalImportPreflight_(payload, context.getSpreadsheet(), { departmentScoped:true });
  assert.equal(result.valid, true);
  assert.equal(result.departmentId, "DEP-A");
  assert.deepEqual(Array.from(result.rows, row => row.Departamento), ["DEP-A","DEP-A"]);
  assert.equal(context.getLastContract().actorContext.institutionWide, false);
  const mixed = context.buildAccountingDepartmentalImportPreflight_({
    ...payload, filasData:[{RowID:"ROW-1",Departamento:"DEP-B"}]
  }, context.getSpreadsheet(), { departmentScoped:true });
  assert.equal(mixed.valid, false);
  assert.equal(mixed.code, "DEPARTMENT_IMPORT_MIXED_DEPARTMENTS");
  const unknown = context.buildAccountingDepartmentalImportPreflight_({
    ...payload, filasData:[{RowID:"ROW-1",Departamento:"DEP-UNKNOWN"}]
  }, context.getSpreadsheet(), { departmentScoped:true });
  assert.equal(unknown.valid, false);
  assert.equal(unknown.code, "DEPARTMENT_IMPORT_DEPARTMENT_UNKNOWN");
});

test("la importación institucional transversal requiere permiso y snapshot por fila verificado", () => {
  const scope = { valid:true, institutionWide:true, institutionId:"INST-1", userId:"U-ADMIN", roleId:"Director",
    membershipId:"MEM-GLOBAL", departmentIds:[], allDepartmentIds:["DEP-A","DEP-B"] };
  const context = makeContext({ scope });
  const payload = { tipoEntidad:"empleado", importBatchId:"BATCH-1", sessionToken:"SESSION",
    filasData:[{RowID:"ROW-1",Nombre:"Ana"},{RowID:"ROW-2",Nombre:"Luis"}] };
  const result = context.buildAccountingDepartmentalImportPreflight_(payload, context.getSpreadsheet(), { departmentScoped:true });
  assert.equal(result.valid, true);
  assert.equal(result.institutionWide, true);
  assert.deepEqual(Array.from(result.departmentIds), ["DEP-A","DEP-B"]);
  assert.deepEqual(Array.from(result.rows, row => row.Departamento), ["DEP-A","DEP-B"]);
  const contract = context.getLastContract();
  assert.equal(contract.actorContext.institutionWideAuthorized, true);
  assert.equal(contract.rowDepartmentSnapshotVerified, true);
  assert.equal(Array.from(contract.rowDepartmentAssignments).length, 2);
});

test("un ámbito institucional sin permiso explícito no consulta el snapshot ni importa", () => {
  const scope = { valid:true, institutionWide:true, institutionId:"INST-1", userId:"U-ADMIN", roleId:"Director",
    membershipId:"MEM-GLOBAL", departmentIds:[], allDepartmentIds:["DEP-A","DEP-B"] };
  const context = makeContext({ scope, importPermission:false });
  const result = context.buildAccountingDepartmentalImportPreflight_({
    tipoEntidad:"empleado", importBatchId:"BATCH-1", sessionToken:"SESSION",
    filasData:[{RowID:"ROW-1"},{RowID:"ROW-2"}]
  }, context.getSpreadsheet(), { departmentScoped:true });
  assert.equal(result.valid, false);
  assert.equal(result.code, "DEPARTMENT_IMPORT_INSTITUTION_WIDE_UNAUTHORIZED");
  assert.equal(context.getSnapshotReads(), 0);
});

test("snapshot institucional rechaza tenant, dominio, filas o destinos inconsistentes", () => {
  const actor = { institutionId:"INST-1" };
  const payload = { importBatchId:"BATCH-1", filasData:[{RowID:"ROW-1"},{RowID:"ROW-2"}] };
  const wrongTenant = makeContext({ snapshotRows:[snapshotHeaders,
    ["BATCH-1","SNAP-1","ROW-1","INST-2","ACCOUNTING","DEP-A","VERIFIED","U","2026-11-29","1"],
    ["BATCH-1","SNAP-1","ROW-2","INST-2","ACCOUNTING","DEP-B","VERIFIED","U","2026-11-29","1"]] });
  assert.equal(wrongTenant.resolveAccountingImportRowDepartmentSnapshot_(payload, wrongTenant.getSpreadsheet(), actor).code, "DEPARTMENT_IMPORT_TENANT_MISMATCH");
  const wrongDomain = makeContext({ snapshotRows:[snapshotHeaders,
    ["BATCH-1","SNAP-1","ROW-1","INST-1","USER","DEP-A","VERIFIED","U","2026-11-29","1"],
    ["BATCH-1","SNAP-1","ROW-2","INST-1","USER","DEP-B","VERIFIED","U","2026-11-29","1"]] });
  assert.equal(wrongDomain.resolveAccountingImportRowDepartmentSnapshot_(payload, wrongDomain.getSpreadsheet(), actor).code, "DEPARTMENT_IMPORT_ROW_SNAPSHOT_UNVERIFIED");
  const incomplete = makeContext({ snapshotRows:[snapshotHeaders,
    ["BATCH-1","SNAP-1","ROW-1","INST-1","ACCOUNTING","DEP-A","VERIFIED","U","2026-11-29","1"]] });
  assert.equal(incomplete.resolveAccountingImportRowDepartmentSnapshot_(payload, incomplete.getSpreadsheet(), actor).code, "DEPARTMENT_IMPORT_ROW_SNAPSHOT_INCOMPLETE");
  const mismatch = makeContext();
  const mismatchResult = mismatch.resolveAccountingImportRowDepartmentSnapshot_({
    importBatchId:"BATCH-1", filasData:[{RowID:"ROW-1",Departamento:"DEP-B"},{RowID:"ROW-2"}]
  }, mismatch.getSpreadsheet(), actor);
  assert.equal(mismatchResult.code, "DEPARTMENT_IMPORT_ROW_TARGET_MISMATCH");
});

test("los esquemas no departamentales no heredan un bloqueo de importación por departamento", () => {
  const context = makeContext({ scope:{ valid:false } });
  const result = context.buildAccountingDepartmentalImportPreflight_({
    tipoEntidad:"curso", filasData:[{RowID:"ROW-1"}]
  }, {}, { departmentScoped:false });
  assert.equal(result.valid, true);
  assert.equal(result.applicable, false);
});
