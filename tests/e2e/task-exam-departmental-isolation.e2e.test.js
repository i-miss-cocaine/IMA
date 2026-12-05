"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const OWNERSHIP_HEADERS = ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"];

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing production function " + name);
  const next = /^function\s+[A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows) {
  const data = rows.map(row => row.slice());
  return {
    getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    getRange(row, col, rowCount, columnCount) {
      return {
        getValues: () => data.slice(row - 1, row - 1 + (rowCount || 1))
          .map(item => item.slice(col - 1, col - 1 + (columnCount || item.length))),
        setValues(values) {
          values.forEach((value, offset) => {
            const index = row - 1 + offset;
            while (data.length <= index) data.push([]);
            value.forEach((cell, column) => { data[index][col - 1 + column] = cell; });
          });
        },
        setValue(value) { if (!data[row - 1]) data[row - 1] = []; data[row - 1][col - 1] = value; }
      };
    },
    appendRow(row) { data.push(row.slice()); },
    deleteRow(row) { data.splice(row - 1, 1); },
    rows: () => data.map(row => row.slice())
  };
}

function outputValue(value) {
  return { content: JSON.stringify(value), setMimeType() { return this; } };
}
function unwrap(value) { return value && typeof value.content === "string" ? JSON.parse(value.content) : value; }

function taskHarness(actor, ownershipRows) {
  const tables = {
    Usuarios: [
      ["UserID", "Nombre", "Grado", "Seccion", "", "", "Rol"],
      ["STU-A", "Alumno A", "7", "A", "", "", "Estudiante"],
      ["STU-B", "Alumno B", "7", "A", "", "", "Estudiante"]
    ],
    ExpedientesEstudiantes: [
      ["ExpedienteID", "UserID"],
      ["EXP-A", "STU-A"],
      ["EXP-B", "STU-B"]
    ],
    ResourceOwnership: ownershipRows,
    Tareas: [
      ["TareaID", "Tipo", "Titulo", "Descripcion", "Parcial", "Asignatura", "Grado", "Seccion", "FechaLimite", "TareaOriginalID", "ProfesorID", "Estado", "Puntaje", "ArchivoUrl", "FechaDisponible", "TipoRecurso"],
      ["TASK-A", "Tarea", "Tarea privada A", "", "P1", "Matemáticas", "7", "A", "", "", "TEACH-A", "Activa", 100, "", "", "Tarea"],
      ["TASK-B", "Tarea", "Tarea privada B", "", "P1", "Matemáticas", "7", "A", "", "", "TEACH-B", "Activa", 100, "", "", "Tarea"]
    ],
    Entregas: [["EntregaID", "TareaID", "EstudianteID", "Fecha", "FileID", "Calificacion", "Estado", "Comentario", "MimeType"]]
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, makeSheet(rows)]));
  const ss = { getSheetByName: name => sheets[name] || null };
  const source = fs.readFileSync(path.join(ROOT, "backend/task-service/Code.gs"), "utf8");
  const code = [
    extractFunction(source, "doPost"),
    extractFunction(source, "getStudentTasks"),
    extractFunction(source, "updateTask"),
    extractFunction(source, "deleteTask"),
    extractFunction(source, "assertTaskServiceTeacherCanManageTask"),
    extractFunction(source, "getTaskServiceUserProfile"),
    extractFunction(source, "getTaskServiceStudentDepartmentScope_"),
    extractFunction(source, "getTaskServiceResourceOwnershipSnapshot_"),
    extractFunction(source, "assertTaskServiceResourceOwnership_")
  ].join("\n");
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    TASK_RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    TASK_RESOURCE_OWNERSHIP_REQUEST_CACHE_: new WeakMap(),
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => key === "IMA_INSTITUTION_ID" ? "INST-1" : null }) },
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return true; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    getSheetOrThrow: (spreadsheet, name) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error("SHEET_NOT_FOUND:" + name);
      return sheet;
    },
    normalizeString: value => String(value || "").trim().toLowerCase(),
    isInTeacherList: (section, list) => String(list || "").split(",").map(value => value.trim()).includes(String(section || "").trim()),
    isTaskServiceAdministrativeRole: role => ["Administrador", "Dirección", "Secretaría"].includes(role),
    getVerifiedTaskIdentity_: () => Object.assign({ authorized: true }, actor),
    getVerifiedTaskDepartmentScope_: () => ({
      authorized: true, userId: actor.userId, role: actor.role, institutionId: "INST-1",
      departmentIds: ["DEP-A"], institutionWide: false
    }),
    validateRolePermission: () => ({ authorized: true, role: actor.role }),
    clearRequestAuthorizationContext_: payload => {
      ["_verifiedUserId", "_verifiedRole", "_verifiedInstitutionId", "_verifiedDepartmentId",
        "_imaVerifiedTaskIdentity", "_imaVerifiedSessionClaims"].forEach(key => { if (payload) delete payload[key]; });
    },
    ContentService: { MimeType: { JSON: "application/json" }, createTextOutput: value => ({ content: value, setMimeType() { return this; } }) },
    Logger: { log: () => {} },
    logDebug: () => {},
    textResponse: value => value,
    ss,
    sheets
  };
  vm.runInNewContext(code, context, { timeout: 3000 });
  return { context, sheets };
}

function examHarness(actor, ownershipRows) {
  const tables = {
    Usuarios: [
      ["UserID", "Nombre", "Grado", "Seccion", "Email", "", "Rol"],
      ["STU-A", "Alumno A", "7", "A", "a@example.test", "", "Estudiante"],
      ["STU-B", "Alumno B", "7", "A", "b@example.test", "", "Estudiante"]
    ],
    ExpedientesEstudiantes: [["ExpedienteID", "UserID"], ["EXP-A", "STU-A"], ["EXP-B", "STU-B"]],
    ResourceOwnership: ownershipRows,
    Examenes: [
      ["ExamenID", "Titulo", "Asignatura", "Grado", "Seccion", "FechaLimite", "Duracion", "Estado", "ProfesorID", "Parcial"],
      ["EX-A", "Examen privado A", "Matemáticas", "7", "A", "", 60, "Activo", "TEACH-A", "P1"],
      ["EX-B", "Examen privado B", "Matemáticas", "7", "A", "", 60, "Activo", "TEACH-B", "P1"]
    ],
    PreguntasExamen: [["PreguntaID", "ExamenID", "Texto"], ["Q-B", "EX-B", "Pregunta B"]],
    EntregasExamen: [["EntregaID", "ExamenID", "EstudianteID", "Fecha", "Respuestas", "Calificacion", "Estado", "Comentario"]]
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, makeSheet(rows)]));
  const ss = { getSheetByName: name => sheets[name] || null };
  const source = fs.readFileSync(path.join(ROOT, "backend/exam-service/Code.gs"), "utf8");
  const code = [
    extractFunction(source, "doPost"),
    extractFunction(source, "getStudentExams"),
    extractFunction(source, "submitExam"),
    extractFunction(source, "submitExamUnlocked_"),
    extractFunction(source, "withAuthorizedExamRead_"),
    extractFunction(source, "getAuthorizedExamReadContext_"),
    extractFunction(source, "getExamReadContext_"),
    extractFunction(source, "getStudentExamsUnlocked_"),
    extractFunction(source, "getExamStudentProfile_"),
    extractFunction(source, "getExamStudentResourceScope_"),
    extractFunction(source, "assertExamResourceOwnershipForScope_"),
    extractFunction(source, "isExamAssignedToStudent_"),
    extractFunction(source, "getVerifiedExamIdentity_"),
    extractFunction(source, "getRequestSessionToken_")
  ].join("\n");
  const state = { permissionCalls: 0, sessionClaimsCalls: 0, clearCalls: 0, lockAttempts: 0, lockReleases: 0 };
  const context = {
    SERVICE_CONTRACT_VERSION: "test",
    SPREADSHEET_ID: "SS-1",
    EXAM_RESOURCE_OWNERSHIP_HEADERS_: OWNERSHIP_HEADERS,
    EXAM_RESOURCE_OWNERSHIP_REQUEST_CACHE_: new WeakMap(),
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return true; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    getSheetOrThrow: (spreadsheet, name) => {
      const sheet = spreadsheet.getSheetByName(name);
      if (!sheet) throw new Error("SHEET_NOT_FOUND:" + name);
      return sheet;
    },
    getRequestSessionToken_: payload => String(payload && payload.sessionToken || ""),
    getVerifiedRequestSessionClaims_: payload => {
      const token = String(payload && payload.sessionToken || "");
      if (!token) return null;
      if (payload._imaVerifiedSessionToken === token && payload._imaVerifiedSessionClaims) {
        return payload._imaVerifiedSessionClaims;
      }
      state.sessionClaimsCalls++;
      const claims = { userId: actor.userId, role: actor.role, institutionId: "INST-1" };
      payload._imaVerifiedSessionToken = token;
      payload._imaVerifiedSessionClaims = claims;
      return claims;
    },
    getPermissionMatrixInstitutionId_: () => "INST-1",
    getVerifiedExamDepartmentScope_: () => ({
      authorized: true, userId: actor.userId, role: actor.role, institutionId: "INST-1",
      departmentIds: ["DEP-A"], institutionWide: false
    }),
    getCachedRequestAuthorization_: (action, payload) => {
      const cache = payload && payload._imaAuthorizationCache;
      const token = String(payload && payload.sessionToken || "");
      if (!cache || !token || cache.token !== token || !cache.actions ||
          !Object.prototype.hasOwnProperty.call(cache.actions, action)) return null;
      return { authorized: true, role: cache.actions[action] };
    },
    cacheRequestAuthorization_: (action, payload, role) => {
      const token = String(payload && payload.sessionToken || "");
      if (!token || !payload) return;
      const cache = payload._imaAuthorizationCache && payload._imaAuthorizationCache.token === token
        ? payload._imaAuthorizationCache : { token, actions: {} };
      cache.actions[action] = role || actor.role;
      payload._imaAuthorizationCache = cache;
    },
    validateRolePermission: (action, payload) => {
      const cached = context.getCachedRequestAuthorization_(action, payload);
      if (cached) return cached;
      state.permissionCalls++;
      context.cacheRequestAuthorization_(action, payload, actor.role);
      return { authorized: true, role: actor.role };
    },
    clearRequestAuthorizationContext_: payload => {
      state.clearCalls++;
      ["_verifiedUserId", "_verifiedRole", "_verifiedInstitutionId", "_verifiedDepartmentId",
        "_imaVerifiedExamIdentity", "_imaVerifiedSessionClaims", "_imaVerifiedSessionToken",
        "_imaAuthorizationCache"].forEach(key => { if (payload) delete payload[key]; });
    },
    getSaceExamSourceRevisionLocked_: () => "REV-1",
    isInTeacherList: (section, list) => String(list || "").split(",").map(value => value.trim()).includes(String(section || "").trim()),
    textResponse: outputValue,
    logDebug: () => {},
    ss,
    sheets
  };
  vm.runInNewContext(code, context, { timeout: 3000 });
  return { context, sheets, state };
}

function taskOwnership(overrides = []) {
  return [
    OWNERSHIP_HEADERS,
    ["OWN-EXP-A", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-EXP-B", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-B", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-TASK-A", "INST-1", "TAREA", "TASK-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-TASK-B", "INST-1", "TAREA", "TASK-B", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""],
    ...overrides
  ];
}
function examOwnership(overrides = []) {
  return [
    OWNERSHIP_HEADERS,
    ["OWN-EXP-A", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-EXP-B", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-B", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-EX-A", "INST-1", "EXAMEN", "EX-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""],
    ["OWN-EX-B", "INST-1", "EXAMEN", "EX-B", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""],
    ...overrides
  ];
}
function call(harness, action, payload) {
  return unwrap(harness.context.doPost({ postData: { contents: JSON.stringify({ action, payload }) } }));
}

test("TASK doPost ignora studentId/userId falsificados y devuelve solo tareas del estudiante autenticado", () => {
  const h = taskHarness({ userId: "STU-A", role: "Estudiante" }, taskOwnership());
  const result = call(h, "getStudentTasks", {
    sessionToken: "AUTHENTICATED-A", studentId: "STU-B", userId: "STU-B", departmentId: "DEP-B",
    _verifiedUserId: "STU-B", _verifiedRole: "Administrador"
  });
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(item => item.tareaId), ["TASK-A"]);
  assert.equal(JSON.stringify(result).includes("Tarea privada B"), false);
});

test("TASK deniega ownership de tarea ajena y no expone títulos de DEP-B", () => {
  const rows = taskOwnership().filter(row => !(row[2] === "TAREA" && row[3] === "TASK-A"));
  const h = taskHarness({ userId: "STU-A", role: "Estudiante" }, rows);
  const result = call(h, "getStudentTasks", { sessionToken: "AUTHENTICATED-A", tareaId: "TASK-B", studentId: "STU-A" });
  assert.equal(result.status, "success");
  assert.deepEqual(result.data, []);
  assert.equal(JSON.stringify(result).includes("Tarea privada B"), false);
});

test("TASK scope de expediente con ownership de otra institución falla cerrado sin listar tareas", () => {
  const rows = taskOwnership().map(row => row[2] === "EXPEDIENTE_ESTUDIANTE" && row[3] === "EXP-A"
    ? [row[0], "INST-2", row[2], row[3], "DEP-A", row[5], row[6], row[7], row[8]] : row);
  const h = taskHarness({ userId: "STU-A", role: "Estudiante" }, rows);
  const result = call(h, "getStudentTasks", { sessionToken: "AUTHENTICATED-A", studentId: "STU-B", departmentId: "DEP-B" });
  assert.equal(result.status, "error");
  assert.equal(JSON.stringify(result).includes("Tarea privada"), false);
});

test("EXAM doPost ignora studentId/userId falsificados y devuelve solo exámenes del actor", () => {
  const h = examHarness({ userId: "STU-A", role: "Estudiante" }, examOwnership());
  const result = call(h, "getStudentExams", {
    sessionToken: "AUTHENTICATED-A", studentId: "STU-B", userId: "STU-B", departmentId: "DEP-B",
    _verifiedUserId: "STU-B", _verifiedRole: "Administrador"
  });
  assert.equal(result.status, "success");
  assert.deepEqual(result.data.map(item => item.examenId), ["EX-A"]);
  assert.equal(JSON.stringify(result).includes("Examen privado B"), false);
});

test("EXAM deniega recurso de otro departamento, otro tenant, duplicado o inactivo", () => {
  const cases = [
    ["cross-department", [["OWN-X", "INST-1", "EXAMEN", "EX-A", "DEP-B", "ACTIVE", "SYS", "2026-01-01", ""]]],
    ["cross-tenant", [["OWN-X", "INST-2", "EXAMEN", "EX-A", "DEP-A", "ACTIVE", "SYS", "2026-01-01", ""]]],
    ["duplicate", [["OWN-X", "INST-1", "EXAMEN", "EX-A", "DEP-A", "ACTIVE", "SYS", "2026-01-02", ""], ["OWN-Y", "INST-1", "EXAMEN", "EX-A", "DEP-A", "ACTIVE", "SYS", "2026-01-03", ""]]],
    ["inactive", [["OWN-X", "INST-1", "EXAMEN", "EX-A", "DEP-A", "REVOKED", "SYS", "2026-01-02", ""]]]
  ];
  for (const [label, overrides] of cases) {
    const base = examOwnership().filter(row => !(row[2] === "EXAMEN" && row[3] === "EX-A"));
    const h = examHarness({ userId: "STU-A", role: "Estudiante" }, [...base, ...overrides]);
    const result = call(h, "getStudentExams", { sessionToken: "AUTHENTICATED-A", studentId: "STU-A" });
    assert.equal(result.status, "success", label);
    assert.deepEqual(result.data, [], label);
    assert.equal(JSON.stringify(result).includes("Examen privado A"), false, label);
  }
});

test("EXAM submitExam deniega examId de DEP-B sin escribir y reutiliza una sola autorización/identidad", () => {
  const h = examHarness({ userId: "STU-A", role: "Estudiante" }, examOwnership());
  const result = call(h, "submitExam", {
    sessionToken: "AUTHENTICATED-A",
    examenId: "EX-B",
    respuestas: [{ preguntaId: "Q-B", respuestaEstudiante: "respuesta" }]
  });
  assert.equal(result.status, "error");
  assert.equal(JSON.stringify(result).includes("Examen privado B"), false);
  assert.equal(h.sheets.EntregasExamen.rows().length, 1);
  assert.equal(h.state.permissionCalls, 1);
  assert.equal(h.state.sessionClaimsCalls, 1);
  assert.equal(h.state.clearCalls, 1);
  assert.equal(h.state.lockAttempts, 1, JSON.stringify({ result, state: h.state }));
  assert.equal(h.state.lockReleases, 1);
});

test("EXAM personal de DEP-A no puede consultar estudiante de DEP-B aunque falsifique departmentId", () => {
  const h = examHarness({ userId: "TEACH-A", role: "Profesor" }, examOwnership());
  const result = call(h, "getStudentExams", {
    sessionToken: "AUTHENTICATED-TEACH-A", studentId: "STU-B", departmentId: "DEP-B",
    _verifiedUserId: "STU-B", _verifiedRole: "Administrador"
  });
  assert.equal(result.status, "error");
  assert.equal(JSON.stringify(result).includes("Examen privado B"), false);
});


test("TASK updateTask/deleteTask rechazan IDs de otro departamento sin modificar ni eliminar registros", () => {
  const h = taskHarness({ userId: "DIR-A", role: "Dirección" }, taskOwnership());
  const before = h.sheets.Tareas.rows();
  const updated = call(h, "updateTask", { sessionToken: "AUTHENTICATED-DIR-A", tareaId: "TASK-B", titulo: "Título manipulado" });
  assert.equal(updated.status, "error");
  assert.equal(h.sheets.Tareas.rows()[2][2], before[2][2]);
  const deleted = call(h, "deleteTask", { sessionToken: "AUTHENTICATED-DIR-A", tareaId: "TASK-B" });
  assert.equal(deleted.status, "error");
  assert.deepEqual(h.sheets.Tareas.rows(), before);
});


test("TASK personal de DEP-A no puede listar tareas de estudiante de DEP-B aunque falsifique departmentId", () => {
  const h = taskHarness({ userId: "DIR-A", role: "Dirección" }, taskOwnership());
  const result = call(h, "getStudentTasks", {
    sessionToken: "AUTHENTICATED-DIR-A", studentId: "STU-B", userId: "STU-B", departmentId: "DEP-B"
  });
  assert.equal(result.status, "error");
  assert.equal(JSON.stringify(result).includes("Tarea privada B"), false);
});
