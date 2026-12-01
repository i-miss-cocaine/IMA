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

const profileHeaders = [
  "profileId", "userId", "asignatura", "tema", "nivel", "intentos",
  "aciertos", "porcentajeAciertos", "indiceDominio", "ultimaActualizacion"
];

function makeHarness(settings = {}) {
  const userRows = [
    ["UserID", "Nombre", "Grado", "Seccion", "Email", "Password", "Rol", "Telefono", "NumeroLista", "PersonaID", "EstadoCuenta"],
    ["STU-1", "Estudiante Uno", "7", "A", "", "", "Estudiante", "", "", "PERSON-1", "Activa"],
    ["STU-2", "Estudiante Dos", "7", "B", "", "", "Estudiante", "", "", "PERSON-2", "Activa"]
  ];
  const expedienteRows = [
    ["ExpedienteID", "PersonaID"],
    ["EXP-1", "PERSON-1"],
    ["EXP-2", "PERSON-2"]
  ];
  const ownershipRows = [
    ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status"],
    ["OWN-1", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-1", "DEP-1", "ACTIVE"],
    ["OWN-2", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-2", "DEP-2", "ACTIVE"]
  ].concat(settings.ownershipRows || []);
  const profileRows = settings.profileRows || [
    profileHeaders,
    ["PRF-1", "STU-1", "Matemáticas", "Fracciones", "Básico", 4, 3, 75, 82, "2026-11-30"],
    ["PRF-2", "STU-2", "Ciencias", "Energía", "Básico", 2, 1, 50, 61, "2026-11-30"]
  ];
  let profileReads = 0, spreadsheetOpens = 0, guardianCalls = 0, lockHeld = false, lockReleases = 0;
  const ownershipCalls = [];
  const profileSheet = settings.profileSheetMissing ? null : {
    getLastRow: () => profileRows.length,
    getDataRange: () => {
      profileReads++;
      return { getValues: () => profileRows.map(row => row.slice()) };
    }
  };
  const sheets = {
    Usuarios: { getDataRange: () => ({ getValues: () => userRows.map(row => row.slice()) }) },
    ExpedientesEstudiantes: { getDataRange: () => ({ getValues: () => expedienteRows.map(row => row.slice()) }) },
    ResourceOwnership: { getDataRange: () => ({ getValues: () => ownershipRows.map(row => row.slice()) }) },
    LearningProfile: profileSheet
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: () => settings.role || "Profesor",
    getIdentityInstitutionId_: () => settings.institutionId || "INST-1",
    assertRecordOwnership: (payload, type, id, operation) => {
      ownershipCalls.push({ type, id, operation });
      if (settings.requireLockForOwnership && !lockHeld) return { authorized: false, code: "RESOURCE_SCOPE_LOCK_REQUIRED" };
      const matches = ownershipRows.slice(1).filter(row =>
        row[1] === (settings.institutionId || "INST-1") &&
        row[2] === type && row[3] === id && row[5] === "ACTIVE"
      );
      if (matches.length !== 1) return { authorized: false, code: "RESOURCE_OWNERSHIP_UNVERIFIED" };
      const allowed = (settings.departmentIds || []).indexOf(matches[0][4]) !== -1;
      return allowed
        ? { authorized: true, institutionId: settings.institutionId || "INST-1", departmentId: matches[0][4] }
        : { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    },
    getGuardianStudents: () => {
      guardianCalls++;
      return settings.guardianResult || { status: "success", data: [] };
    },
    hasExplicitGuardianDomainPermission_: (student, key) =>
      !!student && !!student.permisos && student.permisos[key] === true,
    SpreadsheetApp: {
      openById: id => {
        spreadsheetOpens++;
        assert.equal(id, "INST-DB");
        return ss;
      }
    },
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
  vm.runInNewContext(extractFunction(source, "resolveAuthorizationRequestStudentScope_"), context);
  vm.runInNewContext(extractFunction(source, "resolveLearningActivityAccess_"), context);
  vm.runInNewContext(extractFunction(source, "getLearningProfile"), context);
  return {
    context, ownershipCalls,
    get profileReads() { return profileReads; },
    get spreadsheetOpens() { return spreadsheetOpens; },
    get guardianCalls() { return guardianCalls; },
    get lockReleases() { return lockReleases; }
  };
}

test("un estudiante solo consulta su propio perfil de aprendizaje", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.getLearningProfile({ _verifiedUserId: "STU-1", userId: "STU-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(result.data[0].asignatura, "Matemáticas");
  assert.equal(h.profileReads, 1);
});

test("la suplantación de userId no revela el perfil de otro estudiante", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.getLearningProfile({ _verifiedUserId: "STU-1", userId: "STU-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.profileReads, 0);
});

test("un docente solo consulta perfiles de expedientes dentro de su departamento", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"] });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TEACH-1", userId: "STU-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.deepEqual(h.ownershipCalls, [{ type: "EXPEDIENTE_ESTUDIANTE", id: "EXP-1", operation: "READ" }]);
});

test("un docente no puede consultar el perfil de un estudiante de otro departamento", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"] });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TEACH-1", userId: "STU-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.profileReads, 0);
  assert.equal(h.ownershipCalls.length, 1);
});

test("el acceso institucional de Administrador sigue limitado a ownership del tenant", () => {
  const h = makeHarness({ role: "Administrador" });
  const allowed = h.context.getLearningProfile({ _verifiedUserId: "ADMIN-1", userId: "STU-1" });
  assert.equal(allowed.status, "success");
  const missing = makeHarness({ role: "Administrador", institutionId: "INST-2" });
  const denied = missing.context.getLearningProfile({ _verifiedUserId: "ADMIN-1", userId: "STU-1" });
  assert.equal(denied.status, "error");
  assert.equal(denied.code, "RESOURCE_NOT_FOUND");
});

test("un tutor necesita vínculo vigente y permiso académico explícito", () => {
  const h = makeHarness({
    role: "Tutor",
    guardianResult: { status: "success", data: [{
      studentUserId: "STU-1", expedienteEstudianteId: "EXP-1",
      permisos: { permisoAcademico: true }
    }] }
  });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TUT-1", userId: "STU-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
  assert.equal(h.guardianCalls, 1);
});

test("un tutor sin permiso académico explícito recibe una respuesta no reveladora", () => {
  const h = makeHarness({
    role: "Tutor",
    guardianResult: { status: "success", data: [{
      studentUserId: "STU-1", expedienteEstudianteId: "EXP-1",
      permisos: { permisoAcademico: false }
    }] }
  });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TUT-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.profileReads, 0);
});

test("una relación ambigua de tutor no permite consultar el perfil", () => {
  const h = makeHarness({
    role: "Tutor",
    guardianResult: { status: "success", data: [
      { studentUserId: "STU-1", expedienteEstudianteId: "EXP-1", permisos: { permisoAcademico: true } },
      { studentUserId: "STU-1", expedienteEstudianteId: "EXP-1", permisos: { permisoAcademico: true } }
    ] }
  });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TUT-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.profileReads, 0);
});

test("una hoja de perfiles ausente devuelve lista vacía sin crearla", () => {
  const h = makeHarness({ role: "Estudiante", profileSheetMissing: true });
  const result = h.context.getLearningProfile({ _verifiedUserId: "STU-1", userId: "STU-1" });
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 0);
  assert.equal(h.profileReads, 0);
});

test("un esquema de perfiles desconocido falla cerrado", () => {
  const h = makeHarness({
    role: "Estudiante",
    profileRows: [["profileId", "userId", "unexpected"], ["PRF-1", "STU-1", "x"]]
  });
  const result = h.context.getLearningProfile({ _verifiedUserId: "STU-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "LEARNING_PROFILE_SCHEMA_INVALID");
});

test("una identidad ausente no abre la hoja institucional", () => {
  const h = makeHarness({ role: "Estudiante" });
  const result = h.context.getLearningProfile({ userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "VERIFIED_IDENTITY_REQUIRED");
  assert.equal(h.spreadsheetOpens, 0);
});


test("un vínculo de tutor con estudiante y expediente discordantes no autoriza el perfil", () => {
  const h = makeHarness({
    role: "Tutor",
    guardianResult: { status: "success", data: [{
      studentUserId: "STU-1", expedienteEstudianteId: "EXP-2",
      permisos: { permisoAcademico: true }
    }] }
  });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TUT-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.profileReads, 0);
});


test("la lectura verifica ownership mientras conserva el lock y luego lo libera", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"], requireLockForOwnership: true });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TEACH-1", userId: "STU-1" });
  assert.equal(result.status, "success");
  assert.equal(h.lockReleases, 1);
});

test("la lectura no revela el perfil si otro proceso conserva el lock de ownership", () => {
  const h = makeHarness({ role: "Profesor", departmentIds: ["DEP-1"], lockAvailable: false });
  const result = h.context.getLearningProfile({ _verifiedUserId: "TEACH-1", userId: "STU-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_SCOPE_LOCK_TIMEOUT");
  assert.equal(h.profileReads, 0);
  assert.equal(h.lockReleases, 0);
});
