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

test("importMappingProfileContext usa una identidad y permisos locales", () => {
  let identityCalls = 0, permissionCalls = 0;
  const actor = { authorized:true, userId:"U-1", role:"Director", membershipId:"MEM-1", institutionId:"INST-1" };
  const context = {
    getVerifiedAccountingIdentity_(payload) { identityCalls++; return actor; },
    getDynamicPermissionsForRole(role, module, action, institutionId) {
      permissionCalls++;
      assert.equal(role, "Director"); assert.equal(module, "ACCOUNTING");
      assert.equal(action, "importDataWithColumnMapping"); assert.equal(institutionId, "INST-1");
      return true;
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "INST-1" }) }
  };
  run(accountingSource, ["importMappingProfileContext_"], context);
  const result = context.importMappingProfileContext_({ sessionToken:"SESSION" });
  assert.equal(result.actor.userId, "U-1");
  assert.equal(result.institutionId, "INST-1");
  assert.equal(identityCalls, 1);
  assert.equal(permissionCalls, 1);
  assert.doesNotMatch(extractFunction(accountingSource, "importMappingProfileContext_"), /requestAccountingUserAuthorization_|accountingHasInstitutionalImportPermission_/);
});

test("applyTrustedAccountingMigrationWrite usa una identidad y permisos locales", () => {
  const actor = { authorized:true, userId:"U-1", role:"Director", membershipId:"MEM-1", institutionId:"INST-1" };
  let identityCalls = 0, permissionCalls = 0;
  const context = {
    MIGRATION_WRITER_SCHEMAS_: { empleado: { headers:["EmpleadoID","Nombre"], sheet:"Empleados" } },
    getVerifiedAccountingIdentity_(input) { identityCalls++; return actor; },
    getDynamicPermissionsForRole(role, module, action, institutionId) {
      permissionCalls++;
      assert.equal(role, "Director"); assert.equal(module, "ACCOUNTING");
      assert.equal(action, "importDataWithColumnMapping"); assert.equal(institutionId, "INST-1");
      return true;
    }
  };
  run(accountingSource, ["applyTrustedAccountingMigrationWrite_"], context);
  assert.throws(() => context.applyTrustedAccountingMigrationWrite_({
    tipoEntidad:"empleado", idNuevoPlataforma:"EMP-1", idempotencyKey:"IDEMP-1",
    sessionToken:"SESSION", institutionId:"INST-1", datos:{ CampoNoPermitido:"X" }
  }), /MIGRATION_FIELD_NOT_ALLOWED/);
  assert.equal(identityCalls, 1);
  assert.equal(permissionCalls, 1);
  assert.doesNotMatch(extractFunction(accountingSource, "applyTrustedAccountingMigrationWrite_"), /requestAccountingUserAuthorization_|accountingHasInstitutionalImportPermission_/);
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

test("buildImportPreview verifica identidad una vez y consulta permisos localmente", () => {
  const helper = extractFunction(accountingSource, "buildImportPreview_");
  assert.match(helper, /getVerifiedAccountingIdentity_\(input\)/);
  assert.match(helper, /getDynamicPermissionsForRole\(auth\.role, "ACCOUNTING", "importDataWithColumnMapping", auth\.institutionId\)/);
  assert.doesNotMatch(helper, /requestAccountingUserAuthorization_|accountingHasInstitutionalImportPermission_/);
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


test("getEmployeeResourceAccessIndex reutiliza el actor verificado para cada comprobación de ownership",()=>{
 const actor={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1"};
 const rows=[
  ["ExpedienteID","UserId"],
  ["EXP-1","EMP-1"],
  ["EXP-2","EMP-2"]
 ];
 let identityCalls=0;
 const scopedActors=[];
 const context={
  getVerifiedAccountingIdentity_:()=>{identityCalls++;throw new Error("No debe volver a resolver identidad");},
  assertEmployeeExpedienteScopeAccess_:(payload,ss,id,verified)=>{scopedActors.push(verified);return{authorized:true,departmentId:"DEP-1"};}
 };
 run(accountingSource,["getEmployeeResourceAccessIndex_"],context);
 const ss={getSheetByName:name=>name==="ExpedientesLaborales"?{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})}:null};
 const result=context.getEmployeeResourceAccessIndex_({sessionToken:"SESSION"},ss,actor);
 assert.equal(result.valid,true);
 assert.deepEqual(Object.keys(result.byUserId).sort(),["EMP-1","EMP-2"]);
 assert.equal(identityCalls,0);
 assert.equal(scopedActors.length,2);
 assert.ok(scopedActors.every(value=>value===actor));
});

function vacationWriteContext(options={}){
 const initial=options.initialActor||{authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1",membershipId:"MEM-1"};
 const changed=options.changedActor||initial;
 const actors=[initial,changed];
 const stats={identityCalls:0,permissionCalls:0,opens:0,scopeCalls:0,snapshotCalls:0,releases:0};
 const context={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>actors[Math.min(stats.identityCalls++,actors.length-1)],
  normalizeVacationRole_:role=>String(role||"").toLowerCase(),
  validateRolePermission:()=>{
   const i=stats.permissionCalls++;
   return{authorized:options.permissionSequence?!!options.permissionSequence[Math.min(i,options.permissionSequence.length-1)]:true,code:"ROLE_PERMISSION_DENIED"};
  },
  resolveVacationEmployeeAccess_:()=>{stats.scopeCalls++;return{authorized:true,expedienteId:"EXP-1"};},
  SpreadsheetApp:{openById:()=>{stats.opens++;return{};}},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{stats.releases++;}})},
  getVacationSheetSnapshot_:()=>{stats.snapshotCalls++;return{valid:true,rows:[],sheet:{appendRow:()=>{throw new Error("No debe escribir");}},headers:[]};},
  getStats:()=>stats
 };
 run(accountingSource,["submitVacationRequestCore_"],context);
 return context;
}
test("submitVacationRequestCore refresca identidad bajo lock y rechaza un actor cambiado antes de leer solicitudes",()=>{
 const changed={authorized:true,userId:"EMP-2",role:"Empleado",institutionId:"INST-1",membershipId:"MEM-2"};
 const ctx=vacationWriteContext({changedActor:changed});
 const result=ctx.submitVacationRequestCore_({sessionToken:"SESSION",expedienteId:"EXP-1",fechaInicio:"2026-12-02",fechaFin:"2026-12-03"},["empleado"],"submitLeaveVacationRequest");
 assert.equal(result.code,"VERIFIED_IDENTITY_CHANGED");
 assert.equal(ctx.getStats().identityCalls,2);
 assert.equal(ctx.getStats().permissionCalls,1);
 assert.equal(ctx.getStats().snapshotCalls,0);
 assert.equal(ctx.getStats().releases,1);
});
test("submitVacationRequestCore detiene la escritura si el permiso se revoca bajo lock",()=>{
 const ctx=vacationWriteContext({permissionSequence:[true,false]});
 const result=ctx.submitVacationRequestCore_({sessionToken:"SESSION",expedienteId:"EXP-1",fechaInicio:"2026-12-02",fechaFin:"2026-12-03"},["empleado"],"submitLeaveVacationRequest");
 assert.equal(result.code,"ROLE_PERMISSION_DENIED");
 assert.equal(ctx.getStats().identityCalls,2);
 assert.equal(ctx.getStats().permissionCalls,2);
 assert.equal(ctx.getStats().snapshotCalls,0);
 assert.equal(ctx.getStats().releases,1);
});
