"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function sheet(rows) { return { getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) }; }
function makeContext(options = {}) {
  const tables = {
    Usuarios: [
      ["UserID","Nombre","","","","","Rol","","","PersonaID","Estado"],
      ["PAR-1","Padre Uno","","","","","Padre","","","P-PAR","Activo"],
      ["STU-1","Ana","","","","","Estudiante","","","P-1","Activa"],
      ["STU-2","Luis","","","","","Estudiante","","","P-2","Activa"]
    ],
    RelacionesFamiliares: [["RelacionID","ExpedienteID","TutorUserID","Estado","PermisosJSON"]],
    ExpedientesEstudiantes: [
      ["ExpedienteID","PersonaID"],["EXP-1","P-1"],["EXP-2","P-2"]
    ],
    ServiciosInscripciones: [
      ["InscripcionID","ActividadID","EstudianteUserID","ResponsableUserID","Fecha","Estado","CargoID","Monto","Transporte","Notas","Posicion"],
      ["INS-1","ACT-1","STU-1","PAR-1","2026-01-01","Pendiente","","100","{}","",""],
      ["INS-2","ACT-2","STU-2","PAR-1","2026-01-02","Pendiente","","200","{}","",""]
    ],
    CargosEstudiante: [["CargoID","","","","","","","Estado"]]
  };
  const sheets = Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, sheet(rows)]));
  const context = {
    SPREADSHEET_ID: "SS-1",
    extracurricularRoleKey_: value => String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, ""),
    getVerifiedAcademicIdentity_: payload => ({ authorized:true, userId:"PAR-1", role:"Padre" }),
    extracurricularGuardianStudentUserIds_: () => ["STU-1","STU-2"],
    getStudentPersonIdForUser_: (ss, userId) => ({ "STU-1":"P-1", "STU-2":"P-2" })[userId] || "",
    assertStudentExpedienteScopeAccess_: (payload, ss, expSheet, row) => ({
      authorized: options.allowedExpediente ? options.allowedExpediente === row[0] : row[0] === "EXP-1"
    }),
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) }
  };
  vm.runInNewContext(extractFunction(source, "getStudentExtracurricularEnrollments"), context);
  return context;
}
test("el tutor solo ve inscripciones extracurriculares de hijos con expediente y ownership autorizados", () => {
  const context = makeContext();
  const result = context.getStudentExtracurricularEnrollments({ _verifiedRole:"Padre", _verifiedUserId:"PAR-1", sessionToken:"SESSION" });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.children, child => child.userId), ["STU-1"]);
  assert.deepEqual(Array.from(result.enrollments, item => item.estudianteUserId), ["STU-1"]);
});
test("el tutor no obtiene inscripciones si no se puede verificar ownership del expediente", () => {
  const context = makeContext({ allowedExpediente:"NONE" });
  const result = context.getStudentExtracurricularEnrollments({ _verifiedRole:"Padre", _verifiedUserId:"PAR-1", sessionToken:"SESSION" });
  assert.equal(result.status, "success");
  assert.equal(result.children.length, 0);
  assert.equal(result.enrollments.length, 0);
});
