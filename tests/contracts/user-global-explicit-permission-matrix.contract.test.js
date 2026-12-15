"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function evaluatePermission(rows, role, moduleName, action, institutionId = "INST-1") {
  const sheet = {
    getLastRow: () => rows.length,
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) })
  };
  const cache = { get: () => null, put: () => {} };
  const context = {
    SPREADSHEET_ID: "SS-1",
    ROLE_PERMISSIONS: {},
    PERMISSION_MATRIX_MODULES_: ["USER", "ACADEMIC", "ACCOUNTING", "TASK", "EXAM"],
    getSecurityVersion_: () => 7,
    CacheService: { getScriptCache: () => cache },
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => name === "MatrizPermisosRoles" ? sheet : null }) }
  };
  vm.runInNewContext(extractFunction("getDynamicPermissionsForRole"), context);
  return context.getDynamicPermissionsForRole(role, moduleName, action, institutionId);
}
const headers = ["Rol", "Modulo", "Accion", "Permitido", "Ambito"];
test("la matriz permite una acción solo con permiso explícito en el tenant solicitado", () => {
  const rows = [headers, ["Director", "USER", "getGlobalTop", true, "INST-1"]];
  assert.equal(evaluatePermission(rows, "Director", "USER", "getGlobalTop"), true);
});
test("la ausencia de regla explícita no concede permiso", () => {
  const rows = [headers, ["Director", "USER", "getAuditReport", true, "INST-1"]];
  assert.equal(evaluatePermission(rows, "Director", "USER", "getGlobalTop"), null);
});
test("una regla explícita denegada o de otro tenant no concede permiso", () => {
  assert.equal(evaluatePermission([headers, ["Director", "USER", "getGlobalTop", false, "INST-1"]], "Director", "USER", "getGlobalTop"), false);
  assert.equal(evaluatePermission([headers, ["Director", "USER", "getGlobalTop", true, "INST-2"]], "Director", "USER", "getGlobalTop"), false);
});
test("el ámbito Global solo se admite para Desarrollador", () => {
  const rows = [headers, ["Desarrollador", "USER", "getGlobalTop", true, "Global"]];
  assert.equal(evaluatePermission(rows, "Desarrollador", "USER", "getGlobalTop"), true);
  assert.equal(evaluatePermission(rows, "Director", "USER", "getGlobalTop"), false);
});
test("reglas duplicadas o con ámbito ausente fallan cerradas", () => {
  const duplicate = [headers,
    ["Director", "USER", "getGlobalTop", true, "INST-1"],
    ["Director", "USER", "getGlobalTop", true, "INST-1"]];
  assert.equal(evaluatePermission(duplicate, "Director", "USER", "getGlobalTop"), false);
  assert.equal(evaluatePermission([headers, ["Director", "USER", "getGlobalTop", true, ""]], "Director", "USER", "getGlobalTop"), false);
});
test("getGlobalTop aplica el gate explícito antes de adquirir locks o abrir Sheets", () => {
  const body = extractFunction("getGlobalTop");
  const gate = body.indexOf('getDynamicPermissionsForRole(role, "getGlobalTop") !== true');
  const lock = body.indexOf("LockService.getScriptLock()");
  const open = body.indexOf("SpreadsheetApp.openById(SPREADSHEET_ID)");
  assert.ok(gate >= 0 && lock > gate && open > gate);
});
