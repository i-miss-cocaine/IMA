"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
function extract(name) {
  const matches = [...source.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))];
  assert.equal(matches.length, 1, name + " debe tener una declaración canónica");
  const start = matches[0].index;
  const next = /^function [A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeIdempotencyHarness() {
  const values = new Map();
  const cache = {
    get: key => values.has(key) ? values.get(key) : null,
    put: (key, value) => values.set(key, value),
    remove: key => values.delete(key)
  };
  const context = { CacheService: { getScriptCache: () => cache }, console: { warn: () => {} } };
  const names = [
    "normalizeIdempotencyValue_", "sanitizeIdempotencyPayload_",
    "isLegacyIdempotencyPayloadSignatureCompatible_", "getIdempotencyPayloadSignature",
    "checkAndRegisterIdempotencyKey", "saveIdempotentResult"
  ];
  vm.runInNewContext(names.map(extract).join("\n"), context);
  return { context, cache };
}

const justificationHeaders = [
  "JustificacionID","UserId","FechaAfectada","FechasAfectadasJSON","EvidenciaIDsJSON","Periodo",
  "MotivoDeclarado","AdjuntoUrl","AdjuntoSHA256","AdjuntoVersion","AdjuntoSizeBytes","AdjuntoMimeType",
  "AdjuntoFechaRecepcion","AdjuntoIntegridadEstado","PresentadoPor","EstadoRevision","RevisadoPor",
  "ObservacionesAdmin","FechaResolucion","SolicitudID","SesionIDsJSON","SesionIDsSolicitadasJSON",
  "AlcanceAprobacion","DecisionHistoryJSON","SyncEstado","UltimoError","CreadoPorUserId","ActualizadoEn"
];

function makeSheet(headers, rows, state) {
  const sheet = { headers, rows: rows.map(row => row.slice()) };
  sheet.getDataRange = () => ({
    getValues: () => {
      if (state && state.requireLock) assert.equal(state.locked, true, "La deduplicación debe ocurrir bajo ScriptLock");
      return [headers.slice(), ...sheet.rows].map(row => row.slice());
    }
  });
  sheet.getLastColumn = () => headers.length;
  sheet.getLastRow = () => sheet.rows.length + 1;
  sheet.appendRow = row => sheet.rows.push(row.slice());
  return sheet;
}

function makeAbsenceHarness(existingRecords = []) {
  const state = { locked: false, requireLock: true, lockCalls: 0, releases: 0, sessionResolveCalls: 0 };
  const headers = justificationHeaders;
  const index = Object.fromEntries(headers.map((name, i) => [name, i]));
  const rows = existingRecords.map(record => {
    const row = new Array(headers.length).fill("");
    Object.keys(record).forEach(key => { if (index[key] !== undefined) row[index[key]] = record[key]; });
    return row;
  });
  const justSheet = makeSheet(headers, rows, state);
  const attendanceHeaders = ["SesionID","UserId","EstadoAsistencia","JustificacionID"];
  const attendanceSheet = makeSheet(attendanceHeaders, [], state);
  const sheets = { JustificacionesAsistencia: justSheet, RegistrosAsistencia: attendanceSheet };
  const ss = { getSheetByName: name => sheets[name] || null };
  const context = {
    SPREADSHEET_ID: "SYNTHETIC-ONLY",
    Utilities: { getUuid: () => "UUID-TEST-12345678" },
    ABSENCE_JUSTIFICATION_HEADERS_: headers,
    ABSENCE_ATTENDANCE_HEADERS_: attendanceHeaders,
    Utilities: { getUuid: () => "12345678-1234-1234-1234-123456789abc" },
    LockService: { getScriptLock: () => ({
      waitLock: () => { state.lockCalls++; state.locked = true; },
      releaseLock: () => { state.releases++; state.locked = false; }
    }) },
    advanceSaceAcademicSourceRevisionLocked_: () => { assert.equal(state.locked, true); },
    SpreadsheetApp: { openById: () => ss },
    getOrCreateSheet: (spreadsheet, name) => sheets[name],
    absenceSheetMap_: (sheet, required) => Object.fromEntries(required.map(name => [name, sheet.headers.indexOf(name)])),
    absenceDateKey_: value => {
      if (value instanceof Date) return isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
      const raw = String(value || "").trim();
      const match = raw.match(/^\d{4}-\d{2}-\d{2}/);
      return match ? match[0] : "";
    },
    absenceResolvePeriod_: () => "PERIOD-1",
    absenceResolveSessionsForDates_: () => { state.sessionResolveCalls++; return ["SESSION-NEW"]; },
    absenceUpdateRequestProjection_: () => {}
  };
  vm.runInNewContext([
    extract("createCanonicalAbsenceJustificationUnlocked_"),
    extract("createCanonicalAbsenceJustification_"),
    extract("submitAttendanceJustification")
  ].join("\n"), context);
  return { context, state, justSheet };
}

function existingRecord(overrides = {}) {
  return Object.assign({
    JustificacionID: "JUST-EXISTING-12345678",
    UserId: "STU-1",
    FechaAfectada: "2026-12-04",
    FechasAfectadasJSON: JSON.stringify(["2026-12-04"]),
    EvidenciaIDsJSON: "[]",
    Periodo: "PERIOD-1",
    MotivoDeclarado: "Motivo de ausencia",
    AdjuntoUrl: "",
    AdjuntoSHA256: "",
    AdjuntoVersion: "",
    AdjuntoSizeBytes: "",
    AdjuntoMimeType: "",
    AdjuntoFechaRecepcion: "",
    EstadoRevision: "Pendiente",
    SesionIDsJSON: JSON.stringify(["SESSION-1"])
  }, overrides);
}

function payload(overrides = {}) {
  return Object.assign({
    justificacionId: "JUST-NEW-12345678",
    solicitudId: "JUST-NEW-12345678",
    studentId: "STU-1",
    fechaAfectada: "2026-12-04",
    fechasAfectadas: ["2026-12-04"],
    periodo: "PERIOD-1",
    motivoDeclarado: "Motivo de ausencia",
    actorId: "STU-1",
    actorRole: "Estudiante"
  }, overrides);
}

test("ACADEMIC firma payloads v2 con canonicalización recursiva y ámbito de identidad verificada", () => {
  const h = makeIdempotencyHarness();
  const a = h.context.getIdempotencyPayloadSignature({
    action: "save", value: { nested: { b: 2, a: 1 }, list: [1, 2] },
    authRole: "Director", authUserId: "CLIENT-A", sessionToken: "OLD",
    _verifiedRole: "Director", _verifiedUserId: "USR-1", _verifiedInstitutionId: "INST-1", idempotencyToken: "A"
  });
  const b = h.context.getIdempotencyPayloadSignature({
    action: "save", value: { list: [1, 2], nested: { a: 1, b: 2 } },
    authRole: "Profesor", authUserId: "CLIENT-B", sessionToken: "NEW",
    _verifiedRole: "Director", _verifiedUserId: "USR-1", _verifiedInstitutionId: "INST-1", idempotencyToken: "B"
  });
  const otherActor = h.context.getIdempotencyPayloadSignature({
    action: "save", value: { list: [1, 2], nested: { a: 1, b: 2 } },
    _verifiedRole: "Director", _verifiedUserId: "USR-2", _verifiedInstitutionId: "INST-1"
  });
  const otherArrayOrder = h.context.getIdempotencyPayloadSignature({
    action: "save", value: { list: [2, 1], nested: { a: 1, b: 2 } },
    _verifiedRole: "Director", _verifiedUserId: "USR-1", _verifiedInstitutionId: "INST-1"
  });
  assert.equal(a, b);
  assert.notEqual(a, otherActor);
  assert.notEqual(a, otherArrayOrder);
  assert.match(a, /^v2:/);
  assert.equal(h.context.getIdempotencyPayloadSignature([]), "");
});

test("ACADEMIC acepta caché legacy compatible y guarda nuevos resultados como v2", () => {
  const h = makeIdempotencyHarness();
  const oldPayload = {
    action: "create", value: { nested: { b: 2, a: 1 } }, authRole: "Director",
    authUserId: "CLIENT-A", sessionToken: "OLD", _verifiedRole: "Director",
    _verifiedUserId: "USR-1", idempotencyToken: "TOKEN-1"
  };
  const legacyCopy = {};
  Object.keys(oldPayload).sort().forEach(key => {
    if (["idempotencyToken", "idempotencyKey", "requestId", "timestamp", "authRole"].indexOf(key) === -1) {
      legacyCopy[key] = oldPayload[key];
    }
  });
  h.cache.put("IDEM_create_TOKEN-1", JSON.stringify({ signature: JSON.stringify(legacyCopy), result: { status: "success", recordId: "REC-1" } }));
  const retry = Object.assign({}, oldPayload, {
    value: { nested: { a: 1, b: 2 } }, authRole: "Profesor",
    authUserId: "CLIENT-B", sessionToken: "NEW"
  });
  const cached = h.context.checkAndRegisterIdempotencyKey("create", retry);
  assert.equal(cached.cachedIdempotentResult, true);
  assert.equal(cached.recordId, "REC-1");
  h.context.saveIdempotentResult("create", retry, { status: "success", recordId: "REC-2" });
  const saved = JSON.parse(h.cache.get("IDEM_create_TOKEN-1"));
  assert.equal(saved.signatureVersion, 2);
  assert.match(saved.signature, /^v2:/);
});

test("el endpoint ACADEMIC reutiliza una justificación activa idéntica bajo lock", () => {
  const h = makeAbsenceHarness([existingRecord()]);
  const result = h.context.submitAttendanceJustification({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante",
    fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo de ausencia"
  });
  assert.equal(result.status, "success");
  assert.equal(result.data.justificacionId, "JUST-EXISTING-12345678");
  assert.equal(h.state.lockCalls, 1);
  assert.equal(h.state.releases, 1);
  assert.equal(h.state.sessionResolveCalls, 0);
  assert.equal(h.justSheet.rows.length, 1);
});

test("la ruta interservicio no adopta un ID canónico distinto al de la solicitud USER", () => {
  const h = makeAbsenceHarness([existingRecord()]);
  const result = h.context.createCanonicalAbsenceJustification_(payload());
  assert.equal(result.status, "error");
  assert.equal(result.code, "ABSENCE_JUSTIFICATION_DUPLICATE_EXISTS");
  assert.equal(h.justSheet.rows.length, 1);
});

test("un contenido distinto para estudiante, fechas y período activos produce conflicto", () => {
  const h = makeAbsenceHarness([existingRecord()]);
  const result = h.context.submitAttendanceJustification({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante",
    fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo diferente"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "IDEMPOTENCY_CONFLICT");
  assert.equal(h.justSheet.rows.length, 1);
});

test("los duplicados canónicos ambiguos fallan cerrados", () => {
  const h = makeAbsenceHarness([existingRecord(), existingRecord({ JustificacionID: "JUST-OTHER-12345678" })]);
  const result = h.context.submitAttendanceJustification({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante",
    fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo de ausencia"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "ABSENCE_JUSTIFICATION_RECORD_AMBIGUOUS");
  assert.equal(h.justSheet.rows.length, 2);
});

test("una justificación Rechazada o Cancelada no bloquea una nueva solicitud", () => {
  for (const state of ["Rechazada", "Cancelada"]) {
    const h = makeAbsenceHarness([existingRecord({ EstadoRevision: state })]);
    const result = h.context.submitAttendanceJustification({
      _verifiedUserId: "STU-1", _verifiedRole: "Estudiante",
      fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo de ausencia"
    });
    assert.equal(result.status, "success", state);
    assert.notEqual(result.data.justificacionId, "JUST-EXISTING-12345678", state);
    assert.equal(h.justSheet.rows.length, 2, state);
  }
});


test("la entrada directa rechaza docentes y tutores sin estudiante explícito", () => {
  const h = makeAbsenceHarness();
  const teacher = h.context.submitAttendanceJustification({
    _verifiedUserId: "TEACH-1", _verifiedRole: "Profesor", userId: "STU-1",
    fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo"
  });
  const guardian = h.context.submitAttendanceJustification({
    _verifiedUserId: "TUTOR-1", _verifiedRole: "Tutor",
    fechaAfectada: "2026-12-04", periodo: "PERIOD-1", motivoDeclarado: "Motivo"
  });
  assert.equal(teacher.code, "ABSENCE_SUBMISSION_ROLE_NOT_ALLOWED");
  assert.equal(guardian.code, "GUARDIAN_STUDENT_REQUIRED");
  assert.equal(h.justSheet.rows.length, 0);
  assert.equal(h.state.lockCalls, 0);
});

test("un reintento con el mismo ID conserva la misma justificación", () => {
  const h = makeAbsenceHarness();
  const first = h.context.createCanonicalAbsenceJustification_(payload());
  const retry = h.context.createCanonicalAbsenceJustification_(payload());
  assert.equal(first.status, "success");
  assert.equal(retry.status, "success");
  assert.equal(retry.idempotent, true);
  assert.equal(retry.data.justificacionId, "JUST-NEW-12345678");
  assert.equal(h.justSheet.rows.length, 1);
});
