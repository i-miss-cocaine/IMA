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
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows, onRead) {
  return { getDataRange: () => { if (onRead) onRead(); return { getValues: () => rows.map(row => row.slice()) }; } };
}

function makeHarness(settings = {}) {
  let reads = 0, lockHeld = false, lockReleases = 0;
  const users = makeSheet([
    ["UserID","Nombre","Grado","Seccion","Email","PasswordHash","Rol","Telefono","NumeroLista","PersonaID","EstadoCuenta"],
    ["STU-1","Estudiante Uno","7","A","","","Estudiante","","1","PERSON-1","Activa"],
    ["STU-2","Estudiante Dos","8","B","","","Estudiante","","2","PERSON-2","Activa"]
  ]);
  const expedientes = makeSheet([["ExpedienteID","PersonaID"],["EXP-1","PERSON-1"],["EXP-2","PERSON-2"]]);
  const ownership = makeSheet([
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE"],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE"]
  ]);
  const logros = makeSheet([
    ["Fecha","UserId","Alumno","Juego","Asignatura","Puntaje","Nivel","Grado","XP"],
    ["2026-11-30","STU-1","Estudiante Uno","QuizPro","Matemáticas",90,"Básico","7",20],
    ["2026-11-30","STU-2","Estudiante Dos","QuizPro","Ciencias",95,"Básico","8",30]
  ], () => { reads++; });
  const ss = { getSheetByName: name => ({
    Usuarios: users, ExpedientesEstudiantes: expedientes, ResourceOwnership: ownership, Logros: logros
  })[name] || null };
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: () => settings.role || "Estudiante",
    getDynamicPermissionsForRole: () => settings.permission !== false,
    getIdentityInstitutionId_: () => "INST-1",
    getInstitutionalDepartmentScope_: () => settings.scope || {
      status: "success", authorized: true, userId: "TEACH-1",
      institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false
    },
    assertRecordOwnership: (payload, type, id) => {
      if (!lockHeld) return { authorized: false, code: "LOCK_REQUIRED" };
      return id === "EXP-1" ? { authorized: true, departmentId: "DEP-1" } : { authorized: false };
    },
    resolveAuthorizationRequestStudentScope_: undefined,
    resolveLearningActivityAccess_: undefined,
    getDepartmentScopedUserIds_: (payload, spreadsheet, scope) => {
      if (!scope || scope.status !== "success" || scope.authorized !== true || scope.userId !== payload._verifiedUserId) {
        return { authorized: false, userIds: {} };
      }
      const allowed = scope.institutionWide ? ["STU-1","STU-2"] :
        (scope.departmentIds || []).includes("DEP-1") ? ["STU-1"] : [];
      const studentUserIds = Object.fromEntries(allowed.map(id => [id, true]));
      return { authorized: true, userIds: studentUserIds, studentUserIds, employeeUserIds: {} };
    },
    normalizeString: value => String(value || "").toLowerCase(),
    normalizeSubjectInBackend: value => String(value || "").toLowerCase(),
    SpreadsheetApp: { openById: id => { assert.equal(id, "INST-DB"); return ss; } },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          if (settings.lockAvailable === false || lockHeld) return false;
          lockHeld = true; return true;
        },
        releaseLock: () => { lockHeld = false; lockReleases++; }
      })
    }
  };
  vm.runInNewContext(extractFunction(source, "resolveAuthorizationRequestStudentScope_"), context);
  vm.runInNewContext(extractFunction(source, "resolveLearningActivityAccess_"), context);
  vm.runInNewContext(extractFunction(source, "getGlobalTop"), context);
  return { context, get reads() { return reads; }, get lockReleases() { return lockReleases; } };
}

test("el ranking de un estudiante queda limitado a su departamento", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.getGlobalTop({ _verifiedUserId: "STU-1", gameId: "QuizPro" });
  assert.equal(result.status, "success");
  assert.equal(result.scopeType, "DEPARTMENT");
  assert.equal(result.global.length, 1);
  assert.equal(result.global[0].nombre, "Estudiante Uno");
  assert.equal(result.global.some(item => item.nombre === "Estudiante Dos"), false);
});

test("el ranking de un docente respeta su ámbito departamental", () => {
  const h = makeHarness({ role: "Profesor", scope: {
    status: "success", authorized: true, userId: "TEACH-1",
    institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false
  } });
  const result = h.context.getGlobalTop({ _verifiedUserId: "TEACH-1", gameId: "QuizPro" });
  assert.equal(result.status, "success");
  assert.equal(result.global.length, 1);
  assert.equal(result.global[0].nombre, "Estudiante Uno");
});

test("solo un ámbito institucional completo recibe el ranking global institucional", () => {
  const h = makeHarness({ role: "Administrador", scope: {
    status: "success", authorized: true, userId: "ADMIN-1",
    institutionId: "INST-1", departmentIds: [], institutionWide: true
  } });
  const result = h.context.getGlobalTop({ _verifiedUserId: "ADMIN-1", gameId: "QuizPro" });
  assert.equal(result.status, "success");
  assert.equal(result.scopeType, "INSTITUTION");
  assert.equal(result.global.length, 2);
});

test("el ranking no consulta datos si no puede adquirir el bloqueo", () => {
  const h = makeHarness({ role: "Estudiante", lockAvailable: false });
  const result = h.context.getGlobalTop({ _verifiedUserId: "STU-1", gameId: "QuizPro" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_LOCK_TIMEOUT");
  assert.equal(h.reads, 0);
  assert.equal(h.lockReleases, 0);
});

test("el ranking exige identidad verificada", () => {
  const h = makeHarness({ role: "NO_ACCESS" });
  const result = h.context.getGlobalTop({ gameId: "QuizPro" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "VERIFIED_IDENTITY_REQUIRED");
});

test("el XP se agrega en una sola pasada sin volver a filtrar el historial por usuario", () => {
  const h = makeHarness({ role: "Administrador", scope: {
    status: "success", authorized: true, userId: "ADMIN-1",
    institutionId: "INST-1", departmentIds: [], institutionWide: true
  } });
  const result = h.context.getGlobalTop({ _verifiedUserId: "ADMIN-1", gameId: "QuizPro" });
  assert.equal(result.status, "success");
  assert.equal(result.global.find(item => item.nombre === "Estudiante Uno").xp, 20);
  assert.equal(result.global.find(item => item.nombre === "Estudiante Dos").xp, 30);
  const body = extractFunction(source, "getGlobalTop");
  assert.match(body, /userXPById\[userId\]\s*=\s*\(userXPById\[userId\]\s*\|\|\s*0\)/);
  assert.match(body, /var userXP = userXPById\[userId\] \|\| 0/);
  assert.doesNotMatch(body, /logRows\.filter\s*\(/);
});
