"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function run(source, names, context) {
  vm.runInNewContext(names.map(name => extractFunction(source, name)).join("\n"), context);
  return context;
}
const accountingSource = read("backend/accounting-service/Code.gs");

test("ACCOUNTING reutiliza la identidad verificada dentro de una misma petición", () => {
  let verificationCalls = 0;
  const payload = { sessionToken: "SESSION" };
  const context = {
    requestAccountingUserAuthorization_: () => {
      verificationCalls++;
      return { status: "success", authorized: true, userId: "U-1", role: "Director",
        membershipId: "MEM-1", institutionId: "INST-1" };
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "INST-1" }) }
  };
  run(accountingSource, ["getVerifiedAccountingIdentity_"], context);
  const first = context.getVerifiedAccountingIdentity_(payload);
  const second = context.getVerifiedAccountingIdentity_(payload);
  assert.equal(first.authorized, true);
  assert.equal(second.userId, "U-1");
  assert.equal(verificationCalls, 1);
});

test("importMappingProfileContext combina identidad y permiso en una sola llamada USER", () => {
  const calls = [];
  const context = {
    requestAccountingUserAuthorization_(action, payload) {
      calls.push({ action, payload });
      return { status:"success", authorized:true, importPermissionVerified:true,
        userId:"U-1", role:"Director", membershipId:"MEM-1", institutionId:"INST-1" };
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "INST-1" }) }
  };
  run(accountingSource, ["importMappingProfileContext_"], context);
  const result = context.importMappingProfileContext_({ sessionToken:"SESSION" });
  assert.equal(result.actor.userId, "U-1");
  assert.equal(result.institutionId, "INST-1");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].action, "authorizeAccountingImport");
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0].payload)), { sessionToken:"SESSION" });
  assert.doesNotMatch(extractFunction(accountingSource, "importMappingProfileContext_"), /getVerifiedAccountingIdentity_|accountingHasInstitutionalImportPermission_/);
});

test("applyTrustedAccountingMigrationWrite combina identidad y permiso en una sola llamada USER", () => {
  const calls = [];
  const context = {
    MIGRATION_WRITER_SCHEMAS_: { empleado: { headers: ["EmpleadoID", "Nombre"], sheet: "Empleados" } },
    requestAccountingUserAuthorization_(action, payload) {
      calls.push({ action, payload });
      return { status: "success", authorized: true, importPermissionVerified: true,
        userId: "U-1", role: "Director", membershipId: "MEM-1", institutionId: "INST-1" };
    },
    getVerifiedAccountingIdentity_() { throw new Error("No debe hacer una segunda verificación de sesión"); },
    accountingHasInstitutionalImportPermission_() { throw new Error("No debe hacer una segunda consulta de permiso"); }
  };
  run(accountingSource, ["applyTrustedAccountingMigrationWrite_"], context);
  assert.throws(() => context.applyTrustedAccountingMigrationWrite_({
    tipoEntidad: "empleado", idNuevoPlataforma: "EMP-1", idempotencyKey: "IDEMP-1",
    sessionToken: "SESSION", institutionId: "INST-1", datos: { CampoNoPermitido: "X" }
  }), /MIGRATION_FIELD_NOT_ALLOWED/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].action, "authorizeAccountingImport");
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0].payload)), { sessionToken: "SESSION" });
});

test("getVerifiedDepartmentScopeForSession reutiliza actor ya autorizado sin consultar USER", () => {
  const actor = { authorized:true, userId:"U-1", role:"Director", membershipId:"MEM-1", institutionId:"INST-1" };
  const context = { getVerifiedAccountingIdentity_: () => { throw new Error("No debe consultar USER"); } };
  run(accountingSource, ["getVerifiedDepartmentScopeForSession_"], context);
  const result = context.getVerifiedDepartmentScopeForSession_({ sessionToken:"SESSION" }, actor);
  assert.equal(result.valid, true);
  assert.equal(result.userId, "U-1");
  assert.equal(result.institutionId, "INST-1");
});

test("buildImportPreview solicita identidad y permiso de importación en una sola llamada USER", () => {
  const helper = extractFunction(accountingSource, "buildImportPreview_");
  assert.match(helper, /requestAccountingUserAuthorization_\("authorizeAccountingImport"/);
  assert.doesNotMatch(helper, /getVerifiedAccountingIdentity_|accountingHasInstitutionalImportPermission_/);
  assert.match(helper, /importPermissionVerified:\s*true/);
});

test("la comprobación de expedientes reutiliza actor, ámbito y snapshots sin volver a consultar hojas", () => {
  const resourceRows = [
    ["ExpedienteID", "UserId"],
    ["EXP-1", "U-1"]
  ];
  const ownershipRows = [
    ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"],
    ["OWN-1", "INST-1", "EXPEDIENTE_LABORAL", "EXP-1", "DEP-1", "ACTIVE", "HR-1", "", ""]
  ];
  let identityCalls = 0, scopeCalls = 0, sheetReads = 0;
  const context = {
    getVerifiedAccountingIdentity_: () => { identityCalls++; throw new Error("No debe revalidar la identidad"); },
    getVerifiedAccountingDepartmentScope_: () => { scopeCalls++; throw new Error("No debe reconstruir el ámbito"); }
  };
  run(accountingSource, ["assertResourceOwnershipForScope_", "assertEmployeeExpedienteScopeAccess_"], context);
  const result = context.assertEmployeeExpedienteScopeAccess_(
    { sessionToken: "SESSION" },
    { getSheetByName: () => { sheetReads++; throw new Error("No debe releer hojas"); } },
    "EXP-1",
    { authorized: true, userId: "U-2", role: "Director" },
    { valid: true, authorized: true, institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false },
    { values: resourceRows, expedienteIndex: 0, userIndex: 1 },
    { resourceRows, ownershipRows }
  );
  assert.equal(result.authorized, true);
  assert.equal(result.departmentId, "DEP-1");
  assert.equal(identityCalls, 0);
  assert.equal(scopeCalls, 0);
  assert.equal(sheetReads, 0);
});
