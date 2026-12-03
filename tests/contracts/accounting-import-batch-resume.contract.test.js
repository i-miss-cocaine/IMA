"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8");
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "missing " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function hash(value) {
  const text = JSON.stringify(value);
  let result = 2166136261;
  for (let i = 0; i < text.length; i++) result = Math.imul(result ^ text.charCodeAt(i), 16777619);
  return (result >>> 0).toString(16).padStart(8, "0").repeat(8);
}
function load(names, extra) {
  const context = Object.assign({
    migrationHash_: hash,
    migrationStableJson_: JSON.stringify,
    Utilities: { getUuid: (() => { let id = 0; return () => "LEASE-" + (++id); })() },
    LockService: { getScriptLock: () => ({
      tryLock: () => true,
      releaseLock: () => {}
    }) }
  }, extra || {});
  names.forEach(name => vm.runInNewContext(extract(name), context));
  return context;
}
test("la clave de fila es determinista y está vinculada al executionId", () => {
  const c = load(["accountingImportBuildRowKey_"]);
  const row = { LegacyID: "A-1", Nombre: "Ana" };
  assert.equal(c.accountingImportBuildRowKey_("MIG-1-abc", row), c.accountingImportBuildRowKey_("MIG-1-abc", row));
  assert.notEqual(c.accountingImportBuildRowKey_("MIG-1-abc", row), c.accountingImportBuildRowKey_("MIG-2-def", row));
});
test("el tamaño de bloque está acotado entre 1 y 100 y usa 50 por defecto", () => {
  const c = load(["accountingImportNormalizeBatchSize_"]);
  assert.equal(c.accountingImportNormalizeBatchSize_(undefined), 50);
  assert.equal(c.accountingImportNormalizeBatchSize_(100), 100);
  assert.throws(() => c.accountingImportNormalizeBatchSize_(0), /IMPORT_BATCH_SIZE_INVALID/);
  assert.throws(() => c.accountingImportNormalizeBatchSize_(101), /IMPORT_BATCH_SIZE_INVALID/);
  assert.throws(() => c.accountingImportNormalizeBatchSize_(1.5), /IMPORT_BATCH_SIZE_INVALID/);
});
test("la clasificación separa fallos fatales, permanentes y reintentables", () => {
  const c = load(["accountingImportClassifyFailure_"]);
  assert.equal(c.accountingImportClassifyFailure_(new Error("AUTH_PERMISSION_DENIED")).fatal, true);
  assert.equal(c.accountingImportClassifyFailure_(new Error("ID_SEQUENCE_SCHEMA_MISMATCH")).permanent, true);
  assert.equal(c.accountingImportClassifyFailure_(new Error("NETWORK_TIMEOUT")).fatal, false);
  assert.equal(c.accountingImportClassifyFailure_(new Error("NETWORK_TIMEOUT")).permanent, false);
});
test("el resumen de 500 filas refleja exactamente 249 confirmadas y 251 pendientes", () => {
  const c = load(["accountingImportSummarizeRows_"]);
  const rows = Array.from({ length: 500 }, (_, index) => ({
    rowIndex: index, sourceRowNumber: index + 2,
    estado: index < 249 ? "completada" : "pendiente"
  }));
  const summary = c.accountingImportSummarizeRows_(rows);
  assert.equal(summary.total, 500);
  assert.equal(summary.completadas, 249);
  assert.equal(summary.registrosEscritos, 249);
  assert.equal(summary.pendientes, 251);
  assert.equal(summary.ultimoBloqueIndice, 248);
});
test("dos reanudaciones simultáneas no reclaman la misma fila mientras su lease siga vigente", () => {
  const headers = ["ExecutionID","InstitutionID","ActorUserID","FileHash","PreviewHash","ImportFingerprint",
    "RowIndex","SourceRowNumber","IdempotencyKey","Estado","TargetID","Attempts","LeaseToken","LeaseUntil",
    "LastError","NextRetryAt","PreparedJSON","SourceJSON","UpdatedAt"];
  const rows = [headers, ["MIG-1-abc","INST-1","DIR-1","f","p","fp",0,2,"key-1","pendiente","ID-1",0,"","", "", "", "{}", "{}", new Date()]];
  const sheet = {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getRange: (row, col, count, width) => ({ setValues: values => {
      for (let r = 0; r < count; r++) for (let c = 0; c < width; c++) rows[row - 1 + r][col - 1 + c] = values[r][c];
    }})
  };
  const c = load(["accountingImportEnsureDetailSheet_", "accountingWithImportLock_", "accountingImportClaimNextRow_"], {
    ACCOUNTING_IMPORT_DETAIL_HEADERS_: headers,
    accountingImportEnsureDetailSheet_: () => sheet
  });
  const first = c.accountingImportClaimNextRow_({}, "MIG-1-abc");
  const second = c.accountingImportClaimNextRow_({}, "MIG-1-abc");
  assert.equal(first.rowIndex, 0);
  assert.equal(second, null);
  assert.equal(rows[1][9], "procesando");
  assert.equal(rows[1][11], 1);
});
