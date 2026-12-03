"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const accounting = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
const academic = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
const user = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const ui = fs.readFileSync(path.join(__dirname, "../../js/accounting.js"), "utf8");
function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function loadPlan() {
  const context = { migrationStableJson_: value => JSON.stringify(value) };
  vm.runInNewContext(extract(accounting, "migrationRollbackBuildFieldPlan_"), context);
  return context.migrationRollbackBuildFieldPlan_;
}
test("UPDATE restores imported fields while preserving unrelated later edits", () => {
  const build = loadPlan();
  const plan = build("UPDATE", ["STU-1", "old", "same"], ["STU-1", "new", "same"],
    ["STU-1", "new", "later"], ["ExpedienteID", "Nacionalidad", "Observaciones"], [], [], true);
  assert.equal(plan.canCompensate, true);
  assert.deepEqual(Array.from(plan.safeFields), ["Nacionalidad"]);
  assert.equal(plan.conflicts.length, 0);
});
test("UPDATE does not overwrite a field changed by a later import even when its value matches", () => {
  const build = loadPlan();
  const plan = build("UPDATE", ["STU-1", "old"], ["STU-1", "new"], ["STU-1", "new"],
    ["ExpedienteID", "Nacionalidad"], ["Nacionalidad"], [], true);
  assert.equal(plan.canCompensate, false);
  assert.equal(plan.conflicts[0].code, "MIGRATION_ROLLBACK_LATER_FIELD_CHANGE");
});
test("INSERT is blocked when a dependent enrollment/payment/document exists", () => {
  const build = loadPlan();
  const plan = build("INSERT", null, ["STU-1", "PERSON-1"], ["STU-1", "PERSON-1"],
    ["ExpedienteID", "PersonaID"], [], [{ sheet: "Matriculas", rowNumber: 4 }], true);
  assert.equal(plan.canCompensate, false);
  assert.equal(plan.conflicts[0].code, "MIGRATION_ROLLBACK_DEPENDENCY_BLOCKED");
});
test("INSERT is blocked when a subsequent import touched the same record", () => {
  const build = loadPlan();
  const plan = build("INSERT", null, ["CUR-1", "Math"], ["CUR-1", "Math"],
    ["CursoID", "NombreCurso"], ["NombreCurso"], [], true);
  assert.equal(plan.canCompensate, false);
  assert.equal(plan.conflicts[0].code, "MIGRATION_ROLLBACK_LATER_WRITE_DETECTED");
});
test("rollback refuses to proceed when dependency scanning is unavailable", () => {
  const build = loadPlan();
  const plan = build("UPDATE", ["STU-1", "old"], ["STU-1", "new"], ["STU-1", "new"],
    ["ExpedienteID", "Nacionalidad"], [], [], false);
  assert.equal(plan.canCompensate, false);
  assert.equal(plan.conflicts[0].code, "MIGRATION_ROLLBACK_DEPENDENCY_SCAN_UNVERIFIED");
});
test("detail ledger adds immutable before/after snapshots before row writes", () => {
  assert.match(accounting, /"SnapshotBeforeJSON","SnapshotAfterJSON","ChangedFieldsJSON"/);
  assert.match(accounting, /accountingImportBuildRollbackSnapshot_\(schema, row, existingTarget\)/);
  assert.match(accounting, /SnapshotAt/);
  assert.match(accounting, /RollbackConflictsJSON/);
});
test("legacy detail schema is extended by appending columns without replacing rows", () => {
  const fn = extract(accounting, "accountingImportEnsureDetailSheet_");
  assert.match(fn, /headers\.length < ACCOUNTING_IMPORT_DETAIL_HEADERS_\.length/);
  assert.match(fn, /setValues\(\[ACCOUNTING_IMPORT_DETAIL_HEADERS_\.slice\(\)\]\)/);
  assert.match(fn, /IMPORT_DETAIL_SCHEMA_MISMATCH/);
});
test("preview and execution require admin/director, formal reason, and explicit confirmation", () => {
  assert.match(accounting, /function validateImportRollbackFeasibility\(payload\)/);
  assert.match(accounting, /\["Administrador", "Director"\]\.indexOf/);
  assert.match(accounting, /function previewImportRollbackImpact\(payload\)/);
  assert.match(accounting, /function revertDataImportBatch\(payload\)/);
  assert.match(accounting, /reason\.length < 10/);
  assert.match(accounting, /input\.confirmar !== true && input\.confirm !== true/);
  assert.match(accounting, /AuditoriaReversiones/);
});
test("owner compensators support preview-only and selective field restoration", () => {
  assert.match(accounting, /if \(input\.previewOnly === true\)/);
  assert.match(academic, /if \(input\.previewOnly === true\)/);
  assert.match(accounting, /PARTIALLY_COMPENSATED/);
  assert.match(academic, /PARTIALLY_COMPENSATED/);
});
test("student dependency scan includes linked UserIds without exposing person data", () => {
  assert.match(user, /linkedUserIdsVerified/);
  assert.match(user, /usersByPersona/);
  assert.match(accounting, /prepared\.dependencyIdsVerified/);
  assert.match(academic, /migrationRollbackFindDependencies_/);
});
test("UI exposes preview and explicit rollback confirmation with a formal reason", () => {
  assert.match(ui, /migration-import-rollback-preview/);
  assert.match(ui, /migration-import-rollback-confirm/);
  assert.match(ui, /window\.prompt/);
  assert.match(ui, /operation: "previewRollback"/);
  assert.match(ui, /operation: "revert"/);
});
test("rollback routes are scoped under the existing import action", () => {
  assert.match(accounting, /importOperation === "previewrollback"/);
  assert.match(accounting, /importOperation === "revert"/);
});
