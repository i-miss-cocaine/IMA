"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}

function makeSheet(initialRows) {
  const rows = initialRows.map(row => row.slice());
  return {
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getLastRow: () => rows.length,
    appendRow: row => rows.push(row.slice()),
    getRange: (row, column) => ({
      setValue: value => { rows[row - 1][column - 1] = value; },
      setValues: values => { rows[row - 1] = values[0].slice(); }
    }),
    snapshot: () => rows.map(row => row.slice())
  };
}

function makeHarness(settings = {}) {
  const users = makeSheet([
    ["UserID","Nombre","Grado","Seccion","Email","PasswordHash","Rol","Telefono","NumeroLista","PersonaID","EstadoCuenta"],
    ["STU-1","Estudiante Uno","7","A","","","Estudiante","","1","PERSON-1","Activa"],
    ["STU-2","Estudiante Dos","8","B","","","Estudiante","","2","PERSON-2","Activa"]
  ]);
  const expedientes = makeSheet([
    ["ExpedienteID","PersonaID"], ["EXP-1","PERSON-1"], ["EXP-2","PERSON-2"]
  ]);
  const ownership = makeSheet([
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE"],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE"]
  ]);
  const logros = makeSheet([
    ["Fecha","UserId","Alumno","Juego","Asignatura","Puntaje","Nivel","Grado","XP"],
    ["2026-11-30","STU-1","Estudiante Uno","QuizPro","Matemáticas",80,"Básico","7",10],
    ["2026-11-30","STU-2","Estudiante Dos","QuizPro","Ciencias",90,"Básico","8",20]
  ]);
  const analytics = makeSheet([
    ["analyticsId","fecha","userId","quizId","gameId","gameName","asignatura","grado","nivel","preguntaId","respuestaSeleccionada","respuestaCorrecta","esCorrecta","tiempoRespuesta","tiempoBase","ratio","cambiosRespuesta","indiceConfianza","indiceAdivinacion","indiceDominio","totalXP"]
  ]);
  const profiles = makeSheet([
    ["profileId","userId","asignatura","tema","nivel","intentos","aciertos","porcentajeAciertos","indiceDominio","ultimaActualizacion"],
    ["PRF-1","STU-1","Matemáticas","__NIVEL_COMPLETO__","Básico",1,1,100,80,"2026-11-30"]
  ]);
  const leaderboard = makeSheet([
    ["leaderboardId","gameId","userId","nombreAlumno","grado","asignatura","mejorPuntuacion","indiceDominioPromedio","partidasJugadas","ultimaActualizacion"]
  ]);
  const sheets = {
    Usuarios: users, ExpedientesEstudiantes: expedientes, ResourceOwnership: ownership,
    Logros: logros, QuizProAnalytics: analytics, LearningProfile: profiles, GameLeaderboards: leaderboard
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  let lockHeld = false, lockReleases = 0, profileUpdates = 0, leaderboardUpdates = 0;
  const calls = { students: [], studentsByGrade: [], ownership: [] };
  const context = {
    SPREADSHEET_ID: "INST-DB",
    ANALYTICS_CONFIG: { CALIBRATION: { THRESHOLD: 10 } },
    getUserVerifiedRole: () => settings.role || "Estudiante",
    getIdentityInstitutionId_: () => settings.institutionId || "INST-1",
    assertRecordOwnership: (payload, type, id, operation) => {
      calls.ownership.push({ type, id, operation, lockHeld });
      if (!lockHeld) return { authorized: false, code: "RESOURCE_SCOPE_LOCK_REQUIRED" };
      const rows = ownership.snapshot().slice(1).filter(row =>
        row[1] === (settings.institutionId || "INST-1") &&
        row[2] === type && row[3] === id && row[5] === "ACTIVE"
      );
      if (rows.length !== 1) return { authorized: false, code: "RESOURCE_OWNERSHIP_UNVERIFIED" };
      return (settings.departmentIds || []).includes(rows[0][4])
        ? { authorized: true, institutionId: settings.institutionId || "INST-1", departmentId: rows[0][4] }
        : { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    },
    getGuardianStudents: () => settings.guardianResult || { status: "success", data: [] },
    hasExplicitGuardianDomainPermission_: (student, key) =>
      !!student && !!student.permisos && student.permisos[key] === true,
    getStudents: payload => {
      calls.students.push(payload);
      return settings.directoryResult || { status: "success", data: (settings.allowedStudentIds || ["STU-1"]).map(userId => ({ userId })) };
    },
    getStudentsByGradoSeccion: payload => {
      calls.studentsByGrade.push(payload);
      return settings.gradeDirectoryResult || { status: "success", data: (settings.allowedStudentIds || ["STU-1"]).map(userId => ({ userId })) };
    },
    getOrCreateSheet: (spreadsheet, name) => sheets[name],
    getStandardLevelName: value => String(value || ""),
    normalizeString: value => String(value || "").toLowerCase(),
    normalizeSubjectInBackend: value => String(value || "").toLowerCase(),
    updateLearningProfile: () => { profileUpdates++; },
    updateLeaderboard: () => { leaderboardUpdates++; },
    SpreadsheetApp: { openById: id => { assert.equal(id, "INST-DB"); return ss; } },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (settings.lockAvailable === false || lockHeld) return false;
          lockHeld = true;
          return true;
        },
        releaseLock: () => { lockHeld = false; lockReleases++; }
      })
    }
  };
  for (const name of [
    "resolveAuthorizationRequestStudentScope_", "resolveLearningActivityAccess_",
    "getGameStats", "saveGameResult", "recordAnalytics", "mergeGuestData"
  ]) vm.runInNewContext(extractFunction(source, name), context);
  return {
    context, sheets, calls,
    get lockReleases() { return lockReleases; },
    get profileUpdates() { return profileUpdates; },
    get leaderboardUpdates() { return leaderboardUpdates; },
    get lockHeld() { return lockHeld; }
  };
}

test("getGameStats limita la consulta de estudiante a su propia identidad", () => {
  const h = makeHarness({ role: "Estudiante" });
  const own = h.context.getGameStats({ _verifiedUserId: "STU-1", userId: "STU-1" });
  assert.equal(own.status, "success");
  assert.equal(own.allHistory.length, 1);
  assert.equal(own.allHistory[0][1], "STU-1");
  const spoofed = h.context.getGameStats({ _verifiedUserId: "STU-1", userId: "STU-2" });
  assert.equal(spoofed.status, "error");
  assert.equal(spoofed.code, "RESOURCE_NOT_FOUND");
});

test("getGameStats de docente filtra por estudiantes del ámbito y conserva el contexto autenticado", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"], allowedStudentIds: ["STU-1"] });
  const result = h.context.getGameStats({ _verifiedUserId: "TEACH-1", grado: "7", seccion: "A" });
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(row => row[1]), ["STU-1"]);
  assert.equal(h.calls.studentsByGrade[0]._verifiedUserId, "TEACH-1");
  assert.equal(h.calls.studentsByGrade[0].grado, "7");
});

test("getGameStats sin filtros no devuelve todos los logros: usa el directorio departamental", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"], allowedStudentIds: ["STU-1"] });
  const result = h.context.getGameStats({ _verifiedUserId: "TEACH-1" });
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(row => row[1]), ["STU-1"]);
  assert.equal(h.calls.students.length, 1);
});

test("getGameStats rechaza un perfil de otro departamento aunque el cliente conozca su ID", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"] });
  const result = h.context.getGameStats({ _verifiedUserId: "TEACH-1", userId: "STU-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
});

test("getGameStats no revela datos cuando el bloqueo de ownership está ocupado", () => {
  const h = makeHarness({ role: "Estudiante", lockAvailable: false });
  const result = h.context.getGameStats({ _verifiedUserId: "STU-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_LOCK_TIMEOUT");
  assert.equal(h.lockReleases, 0);
});

test("saveGameResult rechaza la suplantación de otro estudiante sin escribir", () => {
  const h = makeHarness({ role: "Estudiante" });
  const before = h.sheets.Logros.snapshot();
  const result = h.context.saveGameResult({
    _verifiedUserId: "STU-1", userId: "STU-2", juego: "QuizPro", puntaje: 99, xpGanada: 99
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.deepEqual(h.sheets.Logros.snapshot(), before);
});

test("saveGameResult deriva nombre y grado del registro institucional y serializa la escritura", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.saveGameResult({
    _verifiedUserId: "STU-1", userId: "STU-1", nombreAlumno: "Falso", grado: "99",
    juego: "NuevoJuego", asignatura: "Matemáticas", nivel: "Básico", puntaje: 88, xpGanada: 5
  });
  assert.equal(result.status, "success");
  const row = h.sheets.Logros.snapshot().find(item => item[3] === "NuevoJuego");
  assert.equal(row[1], "STU-1");
  assert.equal(row[2], "Estudiante Uno");
  assert.equal(row[7], "7");
  assert.equal(h.lockReleases, 2);
});

test("recordAnalytics rechaza escrituras para otro estudiante", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.recordAnalytics({
    _verifiedUserId: "STU-1", userId: "STU-2", gameId: "QuizPro",
    asignatura: "Matemáticas", preguntaId: "Q-1", tiempoRespuesta: 1000, esCorrecta: true
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.sheets.QuizProAnalytics.snapshot().length, 1);
});

test("recordAnalytics persiste bajo el lock con userId y grado verificados", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.recordAnalytics({
    _verifiedUserId: "STU-1", userId: "STU-1", gameId: "QuizPro",
    asignatura: "Matemáticas", grado: "99", preguntaId: "Q-1",
    nivel: "Básico", tema: "Fracciones", tiempoRespuesta: 1000, esCorrecta: true
  });
  assert.equal(result.status, "success");
  const row = h.sheets.QuizProAnalytics.snapshot()[1];
  assert.equal(row[2], "STU-1");
  assert.equal(row[7], "7");
  assert.equal(h.profileUpdates, 2);
  assert.equal(h.leaderboardUpdates, 1);
  assert.equal(h.lockReleases, 1);
});

test("recordAnalytics no escribe si otro proceso conserva el lock", () => {
  const h = makeHarness({ role: "Estudiante", lockAvailable: false });
  const result = h.context.recordAnalytics({
    _verifiedUserId: "STU-1", userId: "STU-1", gameId: "QuizPro",
    asignatura: "Matemáticas", preguntaId: "Q-1", tiempoRespuesta: 1000, esCorrecta: true
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "LEARNING_ACTIVITY_LOCK_TIMEOUT");
  assert.equal(h.sheets.QuizProAnalytics.snapshot().length, 1);
});

test("mergeGuestData no permite importar historial a otra identidad", () => {
  const h = makeHarness({ role: "Estudiante" });
  const before = h.sheets.Logros.snapshot();
  const result = h.context.mergeGuestData({
    _verifiedUserId: "STU-1", userId: "STU-2", history: [{ data: { puntaje: 100, juego: "QuizPro" } }]
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.deepEqual(h.sheets.Logros.snapshot(), before);
});

test("mergeGuestData solo fusiona en la cuenta autenticada y conserva el aislamiento", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.mergeGuestData({
    _verifiedUserId: "STU-1", userId: "STU-1",
    history: [{ updated_at: "2026-11-30T12:00:00Z", data: {
      puntaje: 75, juego: "QuizPro", asignatura: "Matemáticas", nivel: "Básico",
      xpGanada: 3, preguntaId: "Q-GUEST", tiempoRespuesta: 900, esCorrecta: true
    } }]
  });
  assert.equal(result.status, "success");
  assert.equal(result.itemsMerged, 2);
  assert.equal(h.sheets.Logros.snapshot().some(row => row[1] === "STU-1" && row[3] === "QuizPro"), true);
  assert.equal(h.sheets.QuizProAnalytics.snapshot().some(row => row[2] === "STU-1" && row[9] === "Q-GUEST"), true);
  assert.equal(h.sheets.QuizProAnalytics.snapshot().some(row => row[2] === "STU-2"), false);
});
