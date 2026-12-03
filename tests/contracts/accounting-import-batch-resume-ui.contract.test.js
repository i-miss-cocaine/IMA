"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../../js/accounting.js"), "utf8");
test("la UI conserva el identificador de ejecución y ofrece reanudación", () => {
  assert.match(source, /MIGRATION_IMPORT_EXECUTION_STORAGE_KEY/);
  assert.match(source, /fetchApi\("ACCOUNTING", "importDataWithColumnMapping", \{ operation: "resume"/);
  assert.match(source, /migrationImportBatchPending/);
  assert.match(source, /migration-import-resume/);
});
test("la UI muestra progreso confirmado y no presenta una ejecución parcial como completada", () => {
  assert.match(source, /response\.estado === "completed"/);
  assert.match(source, /renderMigrationImportBatchProgress_/);
  assert.match(source, /response\.registrosEscritos/);
  assert.doesNotMatch(source, /Importación completada\. Registros insertados\/actualizados:/);
});
test("la UI permite descargar las filas fallidas mediante el endpoint autorizado", () => {
  assert.match(source, /fetchApi\("ACCOUNTING", "importDataWithColumnMapping", \{ operation: "exportErrors"/);
  assert.match(source, /response\.csv/);
  assert.match(source, /migration-import-download-errors/);
});
test("cada nueva confirmación crea y persiste un executionId antes de enviar la petición", () => {
  assert.match(source, /createMigrationImportExecutionId_\(\)/);
  assert.match(source, /ejecucionId: migrationImportExecutionId/);
  assert.match(source, /sessionStorage\.setItem\(MIGRATION_IMPORT_EXECUTION_STORAGE_KEY/);
});
