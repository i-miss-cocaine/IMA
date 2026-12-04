"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");

function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows) {
  const values = rows.map(row => row.slice());
  return {
    getLastRow: () => values.length,
    getLastColumn: () => values[0] ? values[0].length : 0,
    getDataRange: () => ({ getValues: () => values.map(row => row.slice()) }),
    getRange: (row, column, rowCount = 1, columnCount = 1) => ({
      getValues: () => values.slice(row - 1, row - 1 + rowCount)
        .map(item => item.slice(column - 1, column - 1 + columnCount)),
      setValues: matrix => {
        assert.equal(matrix.length, rowCount);
        assert.ok(matrix.every(item => item.length === columnCount));
        matrix.forEach((item, offset) => {
          const index = row - 1 + offset;
          if (index === values.length) values.push(item.slice());
          else values[index] = item.slice();
        });
      }
    }),
    setCell: (row, column, value) => { values[row - 1][column - 1] = value; },
    snapshot: () => values.map(row => row.slice())
  };
}

const assignmentHeaders = ["AsignacionID", "OfertaID", "DocenteUserId", "Estado", "FechaInicio", "FechaFin"];
const offerHeaders = ["OfertaID", "AnoID", "Grado", "Seccion", "AsignaturaID", "Estado"];
const enrollmentHeaders = ["MatriculaID", "UserId", "Alumno", "Grado", "Seccion", "Periodo", "Estado", "FechaInicio", "FechaFin"];
const periodHeaders = ["PeriodoID", "AnoID", "Nombre", "FechaInicio", "FechaFin", "Estado"];
const sessionHeaders = ["SesionID", "Fecha", "Grado", "Seccion", "AsignaturaID", "DocenteUserId", "HoraInicio", "HoraFin"];
const attendanceHeaders = ["SesionID", "UserId", "EstadoAsistencia", "JustificacionID"];
const justificationHeaders = [
  "JustificacionID", "FechaAfectada", "FechasAfectadasJSON", "Periodo", "UserId", "SesionIDsJSON",
  "EstadoRevision", "ObservacionesPublicas", "AdjuntoUrl", "AdjuntoSHA256", "AdjuntoVersion",
  "AdjuntoSizeBytes", "AdjuntoMimeType", "AdjuntoFechaRecepcion", "AdjuntoIntegridadEstado"
];
const ackHeaders = [
  "ConstanciaID", "JustificacionID", "DocenteUserId", "SesionID", "TipoConstancia",
  "FechaConocimiento", "HashRegistro", "Estado", "CorrelationID"
];

function fixture(overrides = {}) {
  const teacherId = overrides.teacherId || "TEACHER-1";
  const period = overrides.period || ["PERIOD-26", "YEAR-26", "2026", "2026-01-01", "2026-12-31", "Activo"];
  const assignment = overrides.assignment || ["ASSIGN-1", "OFFER-1", teacherId, "Activo", "2026-01-01", ""];
  const offer = overrides.offer || ["OFFER-1", "YEAR-26", "7", "A", "MATH", "Activa"];
  const enrollment = overrides.enrollment || ["ENROLL-1", "STUDENT-1", "Ana", "7", "A", "YEAR-26", "Activo", "2026-01-01", ""];
  const sessions = overrides.sessions || [
    ["SESSION-1", "2026-10-20", "7", "A", "MATH", teacherId, "07:00", "07:45"]
  ];
  const attendance = overrides.attendance || sessions.map(row => [row[0], "STUDENT-1", "Ausente", "JUST-1"]);
  const dates = overrides.dates || sessions.map(row => row[1]);
  const justification = overrides.justification || [
    "JUST-1", dates[0], JSON.stringify(dates), "PERIOD-26", "STUDENT-1",
    JSON.stringify(sessions.map(row => row[0])), "Aprobada", "Observación pública",
    "", "", "", "", "", "", ""
  ];
  const ackSheet = overrides.ackSheet || null;
  const sheets = {
    AsignacionesDocentes: makeSheet([assignmentHeaders, assignment]),
    OfertaAcademica: makeSheet([offerHeaders, offer]),
    Matriculas: makeSheet([enrollmentHeaders, enrollment]),
    PeriodosAcademicos: makeSheet([periodHeaders, period]),
    SesionesAsistencia: makeSheet([sessionHeaders, ...sessions]),
    RegistrosAsistencia: makeSheet([attendanceHeaders, ...attendance]),
    JustificacionesAsistencia: makeSheet([justificationHeaders, justification]),
    ConstanciasConocimientoDocente: ackSheet
  };
  const state = { audit: [], lockCount: 0, releaseCount: 0, uuid: 0, identityCalls: 0 };
  const ss = { getSheetByName: name => sheets[name] || null };
  const actor = overrides.actor || { authorized: true, userId: teacherId, role: "Profesor" };
  const offerIndex = Object.fromEntries(offerHeaders.map((name, index) => [name, index]));
  const context = {
    SPREADSHEET_ID: "SYNTHETIC-ONLY",
    ABSENCE_JUSTIFICATION_HEADERS_: justificationHeaders,
    TEACHER_JUSTIFICATION_ACK_HEADERS_: ackHeaders,
    SpreadsheetApp: { openById: () => ss },
    getVerifiedAcademicIdentity_: () => {
      state.identityCalls++;
      if (overrides.revokeAssignmentOnIdentityCall === state.identityCalls) {
        sheets.AsignacionesDocentes.setCell(2, 4, "Revocada");
      }
      return actor;
    },
    getAcademicOfferColumnMap: () => ({
      ofertaId: offerIndex.OfertaID, anoId: offerIndex.AnoID, grado: offerIndex.Grado,
      seccion: offerIndex.Seccion, asignaturaId: offerIndex.AsignaturaID, estado: offerIndex.Estado
    }),
    getAcademicOfferValue: (row, map, key, fallback) => map[key] === undefined ? fallback : row[map[key]],
    absenceDateKey_: value => {
      if (value instanceof Date) return value.toISOString().slice(0, 10);
      const text = String(value || "").trim();
      const match = text.match(/^\d{4}-\d{2}-\d{2}/);
      return match ? match[0] : "";
    },
    absenceSheetMap_: (sheet, required) => {
      const headers = sheet.getDataRange().getValues()[0];
      return Object.fromEntries(required.map(name => [name, headers.indexOf(name)]));
    },
    teacherJustificationEvidencePolicy_: () => "SOLO_DICTAMEN_SECRETARIA",
    teacherJustificationEvidenceMetadataValid_: () => false,
    logTeacherJustificationAccessEvent_: (...args) => state.audit.push(args),
    teacherJustificationSha256_: () => "a".repeat(64),
    Utilities: { getUuid: () => "UUID-" + (++state.uuid) },
    LockService: { getScriptLock: () => ({
      waitLock: () => { state.lockCount++; },
      releaseLock: () => { state.releaseCount++; }
    }) },
    getOrCreateSheet: (spreadsheet, name) => {
      if (!sheets[name]) sheets[name] = makeSheet([ackHeaders]);
      return sheets[name];
    },
    __sheets: sheets,
    __state: state
  };
  const names = [
    "teacherJustificationNormalizeRole_",
    "teacherJustificationActiveState_",
    "teacherJustificationHistoricalState_",
    "teacherJustificationAccessState_",
    "teacherJustificationHeaderMap_",
    "validateTeacherJustificationSelectors_",
    "teacherJustificationAssignmentAllowsDate_",
    "resolveTeacherJustificationScope_",
    "acknowledgeTeacherStudentJustification"
  ];
  vm.runInNewContext(names.map(extract).join("\n"), context);
  return context;
}

test("la consulta real limita resultados al docente, oferta, período, matrícula y sesiones autorizadas", () => {
  const context = fixture();
  const result = context.resolveTeacherJustificationScope_({}, "");
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].estudianteNombre, "Ana");
  assert.deepEqual(Array.from(result.data[0].sesiones, item => item.sesionId), ["SESSION-1"]);
  assert.equal(result.data[0].observacionesPublicas, "Observación pública");
  assert.equal("observacionesAdmin" in result.data[0], false);
});

test("la consulta real conserva el historial cuando período, oferta, asignación y matrícula están cerrados", () => {
  const context = fixture({
    period: ["PERIOD-25", "YEAR-25", "2025", "2025-01-01", "2025-12-31", "Cerrado"],
    assignment: ["ASSIGN-OLD", "OFFER-1", "TEACHER-1", "Inactiva", "2025-01-01", "2025-12-31"],
    offer: ["OFFER-1", "YEAR-25", "7", "A", "MATH", "Cerrada"],
    enrollment: ["ENROLL-OLD", "STUDENT-1", "Ana", "7", "A", "YEAR-25", "Inactiva", "2025-01-01", "2025-12-31"],
    sessions: [["SESSION-OLD", "2025-05-15", "7", "A", "MATH", "TEACHER-1", "07:00", "07:45"]],
    dates: ["2025-05-15"],
    justification: [
      "JUST-1", "2025-05-15", JSON.stringify(["2025-05-15"]), "PERIOD-25", "STUDENT-1",
      JSON.stringify(["SESSION-OLD"]), "Aprobada", "Histórico", "", "", "", "", "", "", ""
    ]
  });
  const result = context.resolveTeacherJustificationScope_({}, "");
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].sesiones[0].sesionId, "SESSION-OLD");
});

test("la consulta real aplica el rango de asignación a cada fecha en una justificación multi-sesión", () => {
  const context = fixture({
    assignment: ["ASSIGN-1", "OFFER-1", "TEACHER-1", "Activo", "2026-01-01", "2026-10-20"],
    sessions: [
      ["SESSION-1", "2026-10-20", "7", "A", "MATH", "TEACHER-1", "07:00", "07:45"],
      ["SESSION-2", "2026-10-21", "7", "A", "MATH", "TEACHER-1", "07:00", "07:45"]
    ],
    dates: ["2026-10-20", "2026-10-21"],
    attendance: [
      ["SESSION-1", "STUDENT-1", "Ausente", "JUST-1"],
      ["SESSION-2", "STUDENT-1", "Ausente", "JUST-1"]
    ],
    justification: [
      "JUST-1", "2026-10-20", JSON.stringify(["2026-10-20", "2026-10-21"]), "PERIOD-26",
      "STUDENT-1", JSON.stringify(["SESSION-1", "SESSION-2"]), "Aprobada", "Pública", "", "", "", "", "", "", ""
    ]
  });
  const result = context.resolveTeacherJustificationScope_({}, "");
  assert.equal(result.data.length, 1);
  assert.deepEqual(Array.from(result.data[0].sesiones, item => item.sesionId), ["SESSION-1"]);
});

test("la consulta real excluye docente ajeno, matrícula retirada, asistencia presente y duplicados", () => {
  const cases = [
    fixture({ sessions: [["SESSION-1", "2026-10-20", "7", "A", "MATH", "TEACHER-2", "07:00", "07:45"]] }),
    fixture({ enrollment: ["ENROLL-1", "STUDENT-1", "Ana", "7", "A", "YEAR-26", "Retirada", "2026-01-01", ""] }),
    fixture({ attendance: [["SESSION-1", "STUDENT-1", "Presente", "JUST-1"]] }),
    fixture({ attendance: [
      ["SESSION-1", "STUDENT-1", "Ausente", "JUST-1"],
      ["SESSION-1", "STUDENT-1", "Ausente", "JUST-1"]
    ] })
  ];
  for (const context of cases) {
    const result = context.resolveTeacherJustificationScope_({}, "");
    assert.equal(result.status, "success");
    assert.equal(result.data.length, 0);
  }
});

test("la consulta real rechaza identidad suplantada y selectores arbitrarios", () => {
  const context = fixture();
  assert.equal(context.resolveTeacherJustificationScope_({ userId: "TEACHER-2" }, "").code, "TEACHER_SCOPE_IDENTITY_MISMATCH");
  assert.equal(context.resolveTeacherJustificationScope_({ studentId: "STUDENT-1" }, "").code, "TEACHER_SCOPE_SELECTOR_FORBIDDEN");
  assert.equal(context.resolveTeacherJustificationScope_({ justificacionId: "JUST-1" }, "").code, "TEACHER_SCOPE_SELECTOR_FORBIDDEN");
});

test("la constancia real es idempotente, agrupada y protegida por lock", () => {
  const ackSheet = makeSheet([ackHeaders]);
  const context = fixture({ ackSheet });
  const request = {
    _verifiedUserId: "TEACHER-1", _verifiedRole: "Profesor",
    justificacionId: "JUST-1", sesionIds: ["SESSION-1"], tipoConstancia: "CONOCIMIENTO"
  };
  const first = context.acknowledgeTeacherStudentJustification(request);
  const second = context.acknowledgeTeacherStudentJustification(request);
  assert.equal(first.status, "success");
  assert.equal(first.data.created, 1);
  assert.equal(second.status, "success");
  assert.equal(second.data.created, 0);
  assert.equal(second.data.alreadyRegistered, 1);
  assert.equal(ackSheet.snapshot().length, 2);
  assert.equal(context.__state.lockCount, 2);
  assert.equal(context.__state.releaseCount, 2);
});

test("la constancia revalida el ámbito bajo lock y no escribe si la asignación se revoca", () => {
  const ackSheet = makeSheet([ackHeaders]);
  const context = fixture({ ackSheet, revokeAssignmentOnIdentityCall: 2 });
  const request = {
    _verifiedUserId: "TEACHER-1", _verifiedRole: "Profesor",
    justificacionId: "JUST-1", sesionIds: ["SESSION-1"], tipoConstancia: "CONOCIMIENTO"
  };
  const result = context.acknowledgeTeacherStudentJustification(request);
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(ackSheet.snapshot().length, 1);
  assert.equal(context.__state.lockCount, 1);
  assert.equal(context.__state.releaseCount, 1);
});

test("la constancia rechaza sesiones fuera del ámbito antes de adquirir el lock", () => {
  const ackSheet = makeSheet([ackHeaders]);
  const context = fixture({ ackSheet });
  const result = context.acknowledgeTeacherStudentJustification({
    _verifiedUserId: "TEACHER-1", _verifiedRole: "Profesor",
    justificacionId: "JUST-1", sesionIds: ["SESSION-OTHER"], tipoConstancia: "CONOCIMIENTO"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "TEACHER_JUSTIFICATION_SESSION_SCOPE_DENIED");
  assert.equal(ackSheet.snapshot().length, 1);
  assert.equal(context.__state.lockCount, 0);
  assert.equal(context.__state.releaseCount, 0);
  assert.equal(context.__state.audit.length, 1);
});
