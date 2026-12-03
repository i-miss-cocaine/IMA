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


test("USER-owned migration rollback preview is non-destructive and checks dependencies", () => {
  const schema = { sheet: "Personas", headers: ["PersonaID", "Nombres", "Apellidos"] };
  const after = ["PER-1", "Ana", "Lopez"];
  const mutations = [];
  function sheet(name, rows) {
    return {
      getName: () => name,
      getDataRange: () => ({ getValues: () => rows }),
      getRange: () => ({
        setValue: value => mutations.push(["setValue", name, value]),
        setValues: values => mutations.push(["setValues", name, values])
      }),
      deleteRow: row => mutations.push(["deleteRow", name, row])
    };
  }
  const journalRows = [
    ["IdempotencyKey", "TipoEntidad", "IdNuevoPlataforma", "PayloadJSON", "Estado", "Accion", "FilaAnteriorJSON", "FilaNuevaJSON", "Fecha", "CorrelationId"],
    ["user-key", "persona", "PER-1", "{}", "APPLIED", "INSERT", "", JSON.stringify(after), new Date(), ""]
  ];
  const target = sheet("Personas", [schema.headers, after]);
  const journal = sheet("MigracionEscrituras", journalRows);
  const dependent = sheet("Matriculas", [["MetadataJSON"], ["{malformed"]]);
  const ss = {
    getSheetByName: name => ({ Personas: target, MigracionEscrituras: journal }[name] || null),
    getSheets: () => [target, journal, dependent]
  };
  const context = {
    SPREADSHEET_ID: "test",
    MIGRATION_WRITER_SCHEMAS_: { persona: schema },
    MIGRATION_WRITER_JOURNAL_HEADERS_: journalRows[0],
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { openById: () => ss },
    ensureMigrationWriterSheet_: (spreadsheet, name) => spreadsheet.getSheetByName(name)
  };
  vm.runInNewContext(extract(user, "migrationStableJson_"), context);
  vm.runInNewContext(extract(user, "migrationEncodeSnapshot_"), context);
  vm.runInNewContext(extract(user, "migrationDecodeSnapshot_"), context);
  const helperStart = user.indexOf("function migrationRollbackContainsIdentifier_(");
  const helperEnd = user.indexOf("\n\nfunction identityTargetExists_", helperStart);
  assert.notEqual(helperStart, -1);
  assert.notEqual(helperEnd, -1);
  vm.runInNewContext(user.slice(helperStart, helperEnd), context);
  const result = context.compensateTrustedMigrationWrite_({ idempotencyKey: "user-key", previewOnly: true });
  assert.equal(result.status, "success");
  assert.equal(result.preview, true);
  assert.equal(result.canCompensate, false);
  assert.equal(result.dependencyScanVerified, false);
  assert.deepEqual(mutations, []);
});

test("rollback access permits a different institution Director or Administrator, but not other roles", () => {
  const auditRow = Array(13).fill("");
  auditRow[10] = "preview-hash";
  auditRow[11] = "original-uploader";
  auditRow[12] = "file-hash";
  const rows = [{ institutionId: "INST-1", actorUserId: "original-uploader",
    fileHash: "file-hash", previewHash: "preview-hash", fingerprint: "fingerprint" }];
  const context = {
    getVerifiedAccountingIdentity_: () => ({ authorized: true, userId: "director-2", institutionId: "INST-1", role: "Director" }),
    getDynamicPermissionsForRole: () => true,
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => key === "IMA_INSTITUTION_ID" ? "INST-1" : "" }) },
    accountingImportReadBatchRows_: () => rows,
    accountingImportReadAuditMetadata_: () => ({ row: auditRow, metadata: { batch: { fingerprint: "fingerprint", totalFilas: 1 } } })
  };
  vm.runInNewContext(extract(accounting, "accountingImportVerifyBatchAccess_"), context);
  const allowed = context.accountingImportVerifyBatchAccess_({}, {}, "MIG-12345678", true);
  assert.equal(allowed.error, undefined);
  const denied = context.accountingImportVerifyBatchAccess_({}, {}, "MIG-12345678", false);
  assert.equal(denied.error.code, "IMPORT_BATCH_NOT_FOUND");
});

test("rollback compensators reject ambiguous duplicate target identifiers", () => {
  assert.match(accounting, /MIGRATION_COMPENSATION_TARGET_AMBIGUOUS/);
  assert.match(academic, /MIGRATION_COMPENSATION_TARGET_AMBIGUOUS/);
  assert.match(user, /MIGRATION_COMPENSATION_TARGET_AMBIGUOUS/);
});

test("dependency scans fail closed when a candidate JSON field is malformed", () => {
  assert.match(accounting, /catch \(ignoredJson\) \{ verified = false; \}/);
  assert.match(academic, /catch \(ignoredJson\) \{ verified = false; \}/);
  assert.match(user, /catch \(ignoredJson\) \{ verified = false; \}/);
});

test("rollback verification allows institutional operators without weakening normal resume ownership", () => {
  assert.match(accounting, /allowInstitutionalOperator === true/);
  assert.match(accounting, /accountingImportVerifyBatchAccess_\(ss, input, executionId, true\)/);
  assert.match(accounting, /!institutionalOperator && row\.actorUserId !== String\(actor\.userId\)/);
});


test("USER-owned rollback preview leaves a safely reversible INSERT untouched", () => {
  const schema = { sheet: "Personas", headers: ["PersonaID", "Nombres", "Apellidos"] };
  const after = ["PER-2", "Luis", "Diaz"];
  const mutations = [];
  function makeSheet(name, rows) {
    return {
      getName: () => name,
      getDataRange: () => ({ getValues: () => rows }),
      getRange: () => ({ setValue: value => mutations.push(["setValue", name, value]),
        setValues: values => mutations.push(["setValues", name, values]) }),
      deleteRow: row => mutations.push(["deleteRow", name, row])
    };
  }
  const journalRows = [
    ["IdempotencyKey", "TipoEntidad", "IdNuevoPlataforma", "PayloadJSON", "Estado", "Accion", "FilaAnteriorJSON", "FilaNuevaJSON", "Fecha", "CorrelationId"],
    ["user-key-2", "persona", "PER-2", "{}", "APPLIED", "INSERT", "", JSON.stringify(after), new Date(), ""]
  ];
  const target = makeSheet("Personas", [schema.headers, after]);
  const journal = makeSheet("MigracionEscrituras", journalRows);
  const ss = { getSheetByName: name => ({ Personas: target, MigracionEscrituras: journal }[name] || null),
    getSheets: () => [target, journal] };
  const context = {
    SPREADSHEET_ID: "test", MIGRATION_WRITER_SCHEMAS_: { persona: schema },
    MIGRATION_WRITER_JOURNAL_HEADERS_: journalRows[0],
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { openById: () => ss },
    ensureMigrationWriterSheet_: (spreadsheet, name) => spreadsheet.getSheetByName(name)
  };
  ["migrationStableJson_", "migrationEncodeSnapshot_", "migrationDecodeSnapshot_"].forEach(name =>
    vm.runInNewContext(extract(user, name), context));
  const start = user.indexOf("function migrationRollbackContainsIdentifier_(");
  const end = user.indexOf("\n\nfunction identityTargetExists_", start);
  vm.runInNewContext(user.slice(start, end), context);
  const result = context.compensateTrustedMigrationWrite_({ idempotencyKey: "user-key-2", previewOnly: true });
  assert.equal(result.status, "success");
  assert.equal(result.preview, true);
  assert.equal(result.canCompensate, true);
  assert.deepEqual(mutations, []);
});
