"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

const academic = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

const helperStart = academic.indexOf("function computeBackupSha256_(");
const helperEnd = academic.indexOf("\nfunction getBackupFolder()", helperStart);
assert.notEqual(helperStart, -1);
assert.notEqual(helperEnd, -1);
const backupHelpers = academic.slice(helperStart, helperEnd);

function makeSheet(name, initialRows, writes) {
  let rows = (initialRows || []).map(row => row.slice());
  return {
    getName: () => name,
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getLastRow: () => rows.length,
    getLastColumn: () => rows.length ? rows[0].length : 0,
    appendRow(row) {
      rows.push(row.slice());
      writes.push({ sheet: name, type: "appendRow" });
    },
    getRange(row, column, rowCount, columnCount) {
      return {
        setValues(values) {
          writes.push({ sheet: name, type: "setValues" });
          for (let r = 0; r < values.length; r++) {
            const targetRow = row - 1 + r;
            while (rows.length <= targetRow) rows.push([]);
            for (let c = 0; c < values[r].length; c++) rows[targetRow][column - 1 + c] = values[r][c];
          }
        },
        setValue(value) {
          writes.push({ sheet: name, type: "setValue" });
          while (rows.length < row) rows.push([]);
          rows[row - 1][column - 1] = value;
        }
      };
    },
    clearContents() {
      writes.push({ sheet: name, type: "clearContents" });
      rows = [];
    },
    _rows: () => rows.map(row => row.slice())
  };
}

function makeSpreadsheet(initialSheets, writes) {
  const sheets = Object.assign({}, initialSheets || {});
  return {
    getSheetByName(name) { return sheets[name] || null; },
    insertSheet(name) {
      if (sheets[name]) throw new Error("SHEET_ALREADY_EXISTS");
      sheets[name] = makeSheet(name, [], writes);
      return sheets[name];
    },
    getSheets() { return Object.keys(sheets).map(name => sheets[name]); },
    _sheets: sheets
  };
}

function makeRuntime(options = {}) {
  const writes = [];
  const logs = [];
  const files = options.files || {};
  const ss = options.ss || makeSpreadsheet(options.sheets || {}, writes);
  let uuid = 0;
  const context = {
    SPREADSHEET_ID: "SS-1",
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA-256" },
      computeDigest(_algorithm, value) {
        return Array.from(crypto.createHash("sha256").update(String(value), "utf8").digest())
          .map(byte => byte > 127 ? byte - 256 : byte);
      },
      getUuid: () => "uuid-" + (++uuid)
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: key => Object.prototype.hasOwnProperty.call(options.properties || {}, key)
          ? options.properties[key] : null
      })
    },
    SpreadsheetApp: { openById: () => ss, flush() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    DriveApp: {
      getFileById(id) {
        if (!files[id]) throw new Error("FILE_NOT_FOUND:" + id);
        return files[id];
      }
    },
    logStructuredEvent: (...args) => logs.push(args),
    reconcileRestoredDataIntegrity: () => ({
      status: "success",
      reporte: { registrosInconsistentes: 0, referenciasHuerfanasDetectadas: 0 }
    })
  };
  vm.runInNewContext(extractFunction(academic, "migrationHash_"), context);
  vm.runInNewContext(extractFunction(academic, "computeSimpleHash"), context);
  vm.runInNewContext(backupHelpers, context);
  return { context, ss, writes, logs, files };
}

function makeBackup(context, sheets, spreadsheetId = "SS-1", legacy = false) {
  const data = {
    metadata: {
      timestamp: "2026-12-03T10:00:00.000Z",
      spreadsheetId,
      createdById: "operator-1",
      createdByRole: "Administrador",
      version: "v8.4.0"
    },
    sheets
  };
  if (!legacy) data.metadata.checksumAlgorithm = "SHA-256";
  const serialized = JSON.stringify(data);
  data.metadata.checksum = legacy ? context.computeSimpleHash(serialized) : context.computeBackupSha256_(serialized);
  return { data, content: JSON.stringify(data) };
}

function makeFile(id, content, name = id + ".json") {
  return {
    getId: () => id,
    getName: () => name,
    getBlob: () => ({ getDataAsString: () => content }),
    getUrl: () => "https://drive.invalid/" + id,
    getSize: () => content.length,
    getDateCreated: () => new Date("2026-12-03T10:00:00.000Z"),
    isTrashed: () => false
  };
}

function simulationHeaders() {
  return ["SimulationID", "BackupFileID", "BackupFileName", "CreatedAt", "CreatedByID", "CreatedByRole",
    "SelectedDatasetsJSON", "ImpactJSON", "ImpactHash", "SimulationHash", "Status", "ExpiresAt",
    "PreRestoreBackupFileID", "ResultJSON"];
}

function createSimulationRow(context, fileId, backupData, selected, impactHash, status = "PREVIEWED") {
  const simulationId = "RESTORE-SIM-TEST";
  const createdAt = new Date(Date.now() - 60000).toISOString();
  const createdBy = "operator-1";
  const createdRole = "Administrador";
  const expiresAt = new Date(Date.now() + 86400000).toISOString();
  const checksum = backupData.metadata.checksum;
  const material = { simulationId, fileId, checksum, selectedDatasets: selected, impactHash, createdAt, createdBy, expiresAt };
  const simulationHash = context.computeBackupSha256_(JSON.stringify(material));
  return {
    simulationId,
    simulationHash,
    row: [simulationId, fileId, fileId + ".json", createdAt, createdBy, createdRole,
      JSON.stringify(selected), "[]", impactHash, simulationHash, status, expiresAt, "", ""]
  };
}

test("backup SHA-256 validation rejects tampering and legacy checksums for restore", () => {
  const runtime = makeRuntime();
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  });
  const valid = runtime.context.backupValidateContent_(backup.content);
  assert.equal(valid.isValid, true);
  assert.equal(valid.sha256Verified, true);
  assert.equal(valid.restoreEligible, true);

  const tampered = JSON.parse(backup.content);
  tampered.sheets.Matriculas[1][1] = "U-2";
  const invalid = runtime.context.backupValidateContent_(JSON.stringify(tampered));
  assert.equal(invalid.isValid, false);
  assert.equal(invalid.code, "BACKUP_CHECKSUM_MISMATCH");

  const legacy = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  }, "SS-1", true);
  const legacyResult = runtime.context.backupValidateContent_(legacy.content);
  assert.equal(legacyResult.isValid, true);
  assert.equal(legacyResult.legacyChecksum, true);
  assert.equal(legacyResult.restoreEligible, false);
});

test("backup validation rejects a backup belonging to another institution spreadsheet", () => {
  const runtime = makeRuntime();
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  }, "OTHER-SPREADSHEET");
  const result = runtime.context.backupValidateContent_(backup.content);
  assert.equal(result.isValid, false);
  assert.equal(result.code, "BACKUP_SPREADSHEET_MISMATCH");
});

test("dataset diff counts identical, backup-only, live-only and modified rows without writes", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [
      ["MatriculaID", "UserId", "Estado"],
      ["M-1", "U-1", "Activa"],
      ["M-3", "U-1", "Activa"],
      ["M-4", "U-1", "Activa"]
    ], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [
      ["MatriculaID", "UserId", "Estado"],
      ["M-1", "U-1", "Activa"],
      ["M-2", "U-1", "Activa"],
      ["M-3", "U-1", "Pendiente"]
    ]
  });
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const dataset = impact.datasets.find(item => item.key === "Matriculas");
  assert.equal(impact.canRestore, true);
  assert.equal(dataset.identical, 1);
  assert.equal(dataset.onlyInBackup, 1);
  assert.equal(dataset.onlyInLive, 1);
  assert.equal(dataset.modified, 1);
  assert.equal(impact.recoveryCount, 1);
  assert.equal(impact.dataLossCount, 2);
  assert.equal(impact.overwriteCount, 1);
  assert.equal(impact.brokenDependencies.length, 0);
  assert.equal(writes.length, 0);
});

test("restore preview blocks broken foreign keys, duplicate IDs and incompatible schemas", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [
      ["MatriculaID", "UserId"], ["M-1", "U-1"]
    ], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const broken = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-2", "U-MISSING"]]
  });
  const dependencyImpact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: broken.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  assert.equal(dependencyImpact.canRestore, false);
  assert.equal(dependencyImpact.brokenDependencies[0].referenceId, "U-MISSING");

  const duplicate = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-1", "U-1"]]
  });
  const duplicateImpact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: duplicate.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  assert.equal(duplicateImpact.canRestore, false);
  assert.ok(duplicateImpact.blockedDatasets.includes("Matriculas"));

  const mismatch = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId", "NuevoCampo"], ["M-1", "U-1", "x"]]
  });
  const mismatchImpact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: mismatch.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  assert.equal(mismatchImpact.canRestore, false);
  assert.equal(mismatchImpact.datasets[0].schemaCompatible, false);
  assert.equal(writes.length, 0);
});

test("logical dataset selection expands Planillas to its real related sheets", () => {
  const runtime = makeRuntime();
  const backup = makeBackup(runtime.context, {
    PlanillasNomenclatura: [["PlanillaID", "PeriodoMes", "EmpleadoId"], ["PL-1", "2026-12", ""]],
    BoletasPago: [["BoletaID", "PlanillaID", "EmpleadoId"], ["B-1", "PL-1", ""]]
  });
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Planillas"], spreadsheet: runtime.ss
  });
  assert.equal(impact.canRestore, true);
  assert.deepEqual(Array.from(impact.selectedDatasets), ["PlanillasNomenclatura", "BoletasPago"]);
});

test("preview writes only the simulation ledger and leaves live datasets unchanged", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [["MatriculaID", "UserId"], ["M-1", "U-1"]], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-2", "U-1"]]
  });
  runtime.files.backup = makeFile("backup", backup.content);
  const result = runtime.context.previewBackupRestoreImpact({
    fileId: "backup", selectedDatasets: ["Matriculas"], _verifiedUserId: "operator-1", _verifiedRole: "Administrador"
  });
  assert.equal(result.status, "success");
  assert.equal(result.canRestore, true);
  assert.ok(result.simulationId);
  assert.ok(result.simulationHash);
  const simulationRows = ss.getSheetByName("SimulacionesRestauracion").getDataRange().getValues();
  assert.equal(simulationRows.length, 2);
  const persistedImpact = JSON.parse(simulationRows[1][7]);
  assert.equal(persistedImpact.impactHash, result.impact.impactHash);
  assert.equal(persistedImpact.backupChecksum, runtime.context.backupValidateContent_(backup.content).storedChecksum);
  assert.equal(persistedImpact.canRestore, true);
  assert.ok(Array.isArray(persistedImpact.brokenDependencies));
  assert.equal(writes.some(write => write.sheet === "Matriculas" || write.sheet === "Usuarios"), false);
  assert.equal(runtime.logs.length, 0);
});

test("restore requires explicit confirmation and a matching persisted simulation hash", () => {
  const runtime = makeRuntime();
  const missing = runtime.context.executeSelectiveRestoreWithIntegrity({ simulationId: "x" });
  assert.equal(missing.code, "RESTORE_CONFIRMATION_REQUIRED");
});

test("selective restore creates the pre-restore backup before applying and is idempotent", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [["MatriculaID", "UserId"], ["M-1", "U-1"]], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-2", "U-1"]]
  });
  runtime.files.backup = makeFile("backup", backup.content);
  const preBackup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  });
  runtime.files.pre = makeFile("pre", preBackup.content);
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const simulation = createSimulationRow(runtime.context, "backup", backup.data, ["Matriculas"], impact.impactHash);
  const simSheet = runtime.context.ensureBackupRestoreSimulationSheet_(ss);
  simSheet.appendRow(simulation.row);
  const calls = [];
  runtime.context.createSystemBackup = () => { calls.push("pre-backup"); return { status: "success", fileId: "pre" }; };
  runtime.context.backupApplyDatasets_ = () => { calls.push("apply"); return [{ key: "Matriculas" }]; };
  runtime.context.runBackupRestoreIntegritySuite_ = () => { calls.push("integrity"); return { isValid: true, failures: [] }; };
  const input = { simulationId: simulation.simulationId, simulationHash: simulation.simulationHash,
    confirmed: true, confirmCode: "RESTORE-CONFIRMED", _verifiedUserId: "operator-2", _verifiedRole: "Administrador" };
  const result = runtime.context.executeSelectiveRestoreWithIntegrity(input);
  assert.equal(result.status, "success");
  assert.deepEqual(calls.slice(0, 3), ["pre-backup", "apply", "integrity"]);
  assert.equal(simSheet.getDataRange().getValues()[1][10], "RESTORED");
  const repeated = runtime.context.executeSelectiveRestoreWithIntegrity(input);
  assert.equal(repeated.idempotent, true);
  assert.equal(calls.filter(call => call === "pre-backup").length, 1);
});

test("post-restore integrity failure restores the pre-restore snapshot", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [["MatriculaID", "UserId"], ["M-1", "U-1"]], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-2", "U-1"]]
  });
  const preBackup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  });
  runtime.files.backup = makeFile("backup", backup.content);
  runtime.files.pre = makeFile("pre", preBackup.content);
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const simulation = createSimulationRow(runtime.context, "backup", backup.data, ["Matriculas"], impact.impactHash);
  const simSheet = runtime.context.ensureBackupRestoreSimulationSheet_(ss);
  simSheet.appendRow(simulation.row);
  const applied = [];
  let integrityCalls = 0;
  runtime.context.createSystemBackup = () => ({ status: "success", fileId: "pre" });
  runtime.context.backupApplyDatasets_ = (_ss, data, selected, preserve) => {
    applied.push({ data, selected, preserve });
    return [];
  };
  runtime.context.runBackupRestoreIntegritySuite_ = () => ({ isValid: ++integrityCalls > 1, failures: [] });
  const result = runtime.context.executeSelectiveRestoreWithIntegrity({
    simulationId: simulation.simulationId, simulationHash: simulation.simulationHash,
    confirmed: true, confirmCode: "RESTORE-CONFIRMED", _verifiedUserId: "operator-2", _verifiedRole: "Administrador"
  });
  assert.equal(result.code, "RESTORE_FAILED_ROLLED_BACK");
  assert.equal(applied.length, 2);
  assert.equal(applied[1].preserve, false);
  assert.equal(applied[1].data.sheets.Matriculas[1][0], "M-1");
  assert.equal(simSheet.getDataRange().getValues()[1][10], "ROLLED_BACK");
});

test("historic grades are merged without overwriting or deleting live records when policy is enabled", () => {
  const writes = [];
  const grades = makeSheet("CalificacionesEstudiantes", [
    ["ID", "UserID", "NotaObtenida"],
    ["G-1", "U-1", 90],
    ["G-3", "U-3", 75]
  ], writes);
  const ss = makeSpreadsheet({ CalificacionesEstudiantes: grades }, writes);
  const runtime = makeRuntime({ ss });
  const backup = {
    sheets: {
      CalificacionesEstudiantes: [
        ["ID", "UserID", "NotaObtenida"],
        ["G-1", "U-1", 50],
        ["G-2", "U-2", 88]
      ]
    }
  };
  const result = runtime.context.backupApplyDatasets_(ss, backup, ["CalificacionesEstudiantes"], true);
  const rows = grades.getDataRange().getValues();
  assert.equal(result[0].preservedHistoricGrades, true);
  assert.equal(rows.find(row => row[0] === "G-1")[2], 90);
  assert.equal(rows.find(row => row[0] === "G-3")[2], 75);
  assert.equal(rows.find(row => row[0] === "G-2")[2], 88);
});


test("historic grade preview reports preserved live values as protected rather than data loss", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    CalificacionesEstudiantes: makeSheet("CalificacionesEstudiantes", [
      ["ID", "NotaObtenida"], ["G-1", 90], ["G-3", 75]
    ], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    CalificacionesEstudiantes: [["ID", "NotaObtenida"], ["G-1", 50], ["G-2", 88]]
  });
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Calificaciones"], spreadsheet: ss
  });
  const dataset = impact.datasets.find(item => item.key === "CalificacionesEstudiantes");
  assert.equal(impact.canRestore, true);
  assert.equal(dataset.preserveHistoricGrades, true);
  assert.equal(dataset.dataLossCount, 0);
  assert.equal(dataset.overwriteCount, 0);
  assert.equal(dataset.preservedLiveCount, 1);
  assert.equal(dataset.preservedModifiedCount, 1);
  assert.equal(impact.recoveryCount, 1);
});

test("execution invalidates a preview when live rows change after simulation", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [
      ["MatriculaID", "UserId", "Estado"], ["M-1", "U-1", "Activa"]
    ], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId", "Estado"], ["M-1", "U-1", "Activa"], ["M-2", "U-1", "Activa"]]
  });
  runtime.files.backup = makeFile("backup", backup.content);
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const simulation = createSimulationRow(runtime.context, "backup", backup.data, ["Matriculas"], impact.impactHash);
  const simSheet = runtime.context.ensureBackupRestoreSimulationSheet_(ss);
  simSheet.appendRow(simulation.row);
  ss.getSheetByName("Matriculas").getRange(2, 3, 1, 1).setValues([["Cerrada"]]);
  const result = runtime.context.executeSelectiveRestoreWithIntegrity({
    simulationId: simulation.simulationId, simulationHash: simulation.simulationHash,
    confirmed: true, confirmCode: "RESTORE-CONFIRMED", _verifiedUserId: "operator-2", _verifiedRole: "Administrador"
  });
  assert.equal(result.code, "RESTORE_PREVIEW_STALE");
  assert.equal(simSheet.getDataRange().getValues()[1][10], "STALE");
  assert.equal(runtime.logs.some(entry => entry[3] === "RESTORE_PREVIEW_STALE"), true);
});


test("selective restore blocks deletion of records referenced by an unselected live dataset", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [
      ["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-2", "U-1"]
    ], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes),
    CalificacionesEstudiantes: makeSheet("CalificacionesEstudiantes", [
      ["ID", "MatriculaID", "Nota"], ["G-1", "M-2", 85]
    ], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  });
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  assert.equal(impact.canRestore, false);
  assert.ok(impact.blockedDatasets.includes("Matriculas"));
  assert.ok(impact.brokenDependencies.some(item =>
    item.direction === "INBOUND" && item.targetDataset === "Matriculas" && item.referenceId === "M-2"
  ));
  assert.equal(writes.length, 0);
});


test("backup validation tolerates structurally empty optional sheets without making them restorable", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [["MatriculaID", "UserId"], ["M-1", "U-1"]], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]],
    OptionalEmptySheet: [[null]]
  });
  const validation = runtime.context.backupValidateContent_(backup.content);
  assert.equal(validation.isValid, true);
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: validation.parsed, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  assert.equal(impact.canRestore, true);
  assert.ok(impact.unknownSheets.includes("OptionalEmptySheet"));
});


test("restore refuses to write unless the pre-restore backup itself passes SHA-256 validation", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [["MatriculaID", "UserId"], ["M-1", "U-1"]], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"], ["M-2", "U-1"]]
  });
  const invalidPre = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId"], ["M-1", "U-1"]]
  });
  const tamperedPre = JSON.parse(invalidPre.content);
  tamperedPre.sheets.Matriculas[1][1] = "U-TAMPERED";
  runtime.files.backup = makeFile("backup", backup.content);
  runtime.files.pre = makeFile("pre", JSON.stringify(tamperedPre));
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const simulation = createSimulationRow(runtime.context, "backup", backup.data, ["Matriculas"], impact.impactHash);
  const simSheet = runtime.context.ensureBackupRestoreSimulationSheet_(ss);
  simSheet.appendRow(simulation.row);
  let applyCalls = 0;
  runtime.context.createSystemBackup = () => ({ status: "success", fileId: "pre" });
  runtime.context.backupApplyDatasets_ = () => { applyCalls++; return []; };
  const result = runtime.context.executeSelectiveRestoreWithIntegrity({
    simulationId: simulation.simulationId, simulationHash: simulation.simulationHash,
    confirmed: true, confirmCode: "RESTORE-CONFIRMED", _verifiedUserId: "operator-2", _verifiedRole: "Administrador"
  });
  assert.equal(result.code, "RESTORE_PRE_BACKUP_INVALID");
  assert.equal(applyCalls, 0);
  assert.equal(simSheet.getDataRange().getValues()[1][10], "PRE_BACKUP_INVALID");
});


test("diff rejects a backup that contains no supported restore datasets", () => {
  const runtime = makeRuntime();
  const backup = makeBackup(runtime.context, { UnknownOptionalSheet: [[null]] });
  const result = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, spreadsheet: runtime.ss
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "BACKUP_NO_SUPPORTED_DATASETS");
});


test("restore rechecks the live impact after the pre-backup to close the time-of-check window", () => {
  const writes = [];
  const ss = makeSpreadsheet({
    Matriculas: makeSheet("Matriculas", [
      ["MatriculaID", "UserId", "Estado"], ["M-1", "U-1", "Activa"]
    ], writes),
    Usuarios: makeSheet("Usuarios", [["UserId", "PersonaID"], ["U-1", "P-1"]], writes)
  }, writes);
  const runtime = makeRuntime({ ss });
  const backup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId", "Estado"], ["M-1", "U-1", "Activa"], ["M-2", "U-1", "Activa"]]
  });
  const preBackup = makeBackup(runtime.context, {
    Matriculas: [["MatriculaID", "UserId", "Estado"], ["M-1", "U-1", "Activa"]]
  });
  runtime.files.backup = makeFile("backup", backup.content);
  runtime.files.pre = makeFile("pre", preBackup.content);
  const impact = runtime.context.compareBackupDiffWithLiveSpreadsheet({
    backupData: backup.data, selectedDatasets: ["Matriculas"], spreadsheet: ss
  });
  const simulation = createSimulationRow(runtime.context, "backup", backup.data, ["Matriculas"], impact.impactHash);
  const simSheet = runtime.context.ensureBackupRestoreSimulationSheet_(ss);
  simSheet.appendRow(simulation.row);
  let applyCalls = 0;
  runtime.context.createSystemBackup = () => {
    ss.getSheetByName("Matriculas").getRange(2, 3, 1, 1).setValues([["Actualizada por otro proceso"]]);
    return { status: "success", fileId: "pre" };
  };
  runtime.context.backupApplyDatasets_ = () => { applyCalls++; return []; };
  const result = runtime.context.executeSelectiveRestoreWithIntegrity({
    simulationId: simulation.simulationId, simulationHash: simulation.simulationHash,
    confirmed: true, confirmCode: "RESTORE-CONFIRMED", _verifiedUserId: "operator-2", _verifiedRole: "Administrador"
  });
  assert.equal(result.code, "RESTORE_PREVIEW_STALE_AFTER_PREBACKUP");
  assert.equal(applyCalls, 0);
  assert.equal(simSheet.getDataRange().getValues()[1][10], "STALE_AFTER_PREBACKUP");
});
