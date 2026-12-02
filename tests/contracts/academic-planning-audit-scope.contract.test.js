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
const actor = { authorized: true, userId: "PROF-1", role: "Profesor" };
const departmentScope = { authorized: true, userId: "PROF-1", role: "Profesor", departmentIds: ["DEP-A"], institutionWide: false };
const institutionalScope = { authorized: true, userId: "DIR-1", role: "Director", departmentIds: [], institutionWide: true };
const historyHeaders = ["HistorialID", "Fecha", "EntidadTipo", "EntidadID", "Accion", "ValorAnteriorJSON", "ValorNuevoJSON", "UsuarioResponsable", "CorrelationID"];
function makeSheet(rows) {
  return { getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) };
}
function context(options = {}) {
  const rows = options.rows || [historyHeaders,
    ["H-1", "2026-12-01T10:00:00Z", "HorarioClase", "SCHEDULE-A", "UPDATE", "{\"student\":\"sensitive-old\"}", "{\"student\":\"sensitive-new\"}", "PROF-1", "CORR-1"],
    ["H-2", "2026-12-01T11:00:00Z", "Planificacion", "PLAN-B", "DELETE", "{\"secret\":true}", "{}", "PROF-2", "CORR-2"],
    ["H-3", "2026-12-01T12:00:00Z", "SolicitudAdmision", "REQ-C", "APPROVE", "{}", "{}", "PROF-3", "CORR-3"]];
  const state = { openCalls: 0, sheetReads: 0 };
  const sheet = options.sheet === null ? null : makeSheet(rows);
  const ss = { getSheetByName: () => { state.sheetReads++; return sheet; } };
  return {
    SPREADSHEET_ID: "SS-1",
    getVerifiedAcademicIdentity_: () => options.identity || actor,
    getVerifiedAcademicDepartmentScope_: () => options.scope || departmentScope,
    SpreadsheetApp: { openById: () => { state.openCalls++; return ss; } },
    state
  };
}

test("getAcademicPlanningAuditLogs limita al actor autenticado y redacta IDs y payloads para ámbito departamental", () => {
  const ctx = context();
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({});
  assert.equal(result.status, "success");
  assert.equal(result.totalCount, 1);
  assert.equal(result.logs[0].logId, "H-1");
  assert.equal(result.logs[0].usuarioActor, "PROF-1");
  assert.equal(result.logs[0].entidadId, "");
  assert.equal(result.logs[0].detallesPayload, "Cambio registrado");
  assert.equal(JSON.stringify(result).includes("sensitive-old"), false);
  assert.equal(JSON.stringify(result).includes("PLAN-B"), false);
});

test("getAcademicPlanningAuditLogs no permite ampliar el filtro de actor mediante parámetros del cliente", () => {
  const ctx = context();
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({ usuario: "PROF-2" });
  assert.equal(result.status, "success");
  assert.equal(result.totalCount, 0);
});

test("getAcademicPlanningAuditLogs conserva el acceso institucional y permite filtros de operación", () => {
  const ctx = context({ scope: institutionalScope, identity: { authorized: true, userId: "DIR-1", role: "Director" } });
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({ operacion: "UPDATE" });
  assert.equal(result.status, "success");
  assert.equal(result.totalCount, 1);
  assert.equal(result.logs[0].entidadId, "SCHEDULE-A");
});

test("getAcademicPlanningAuditLogs falla cerrado si el esquema no identifica ownership del actor", () => {
  const ctx = context({ rows: [["ID", "EntidadTipo", "EntidadID"], ["H-1", "HorarioClase", "SCHEDULE-A"]] });
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({});
  assert.equal(result.status, "error");
  assert.equal(result.code, "HISTORY_SCHEMA_MISMATCH");
  assert.equal(result.logs.length, 0);
});

test("getAcademicPlanningAuditLogs no abre la hoja si la identidad no está verificada", () => {
  const ctx = context({ identity: { authorized: false, code: "VERIFIED_IDENTITY_REQUIRED" } });
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({});
  assert.equal(result.status, "error");
  assert.equal(result.code, "VERIFIED_IDENTITY_REQUIRED");
  assert.equal(ctx.state.openCalls, 0);
});

test("getAcademicAuditLogs deniega ámbito departamental antes de leer la bitácora global", () => {
  const ctx = context();
  vm.runInNewContext(extract("getAcademicAuditLogs"), ctx);
  const result = ctx.getAcademicAuditLogs({});
  assert.equal(result.status, "error");
  assert.equal(result.code, "INSTITUTION_SCOPE_REQUIRED");
  assert.equal(ctx.state.sheetReads, 0);
});

test("getAcademicAuditLogs permite lectura solo con ámbito institucional verificado", () => {
  const ctx = context({ scope: institutionalScope, identity: { authorized: true, userId: "DIR-1", role: "Director" } });
  const logs = [["Fecha", "Servicio", "Funcion", "Severidad", "Evento", "Mensaje", "Metadata", "Rol"],
    ["2026-12-01T10:00:00Z", "ACADEMIC", "update", "INFO", "UPDATED", "Cambio", "{}", "Director"]];
  const ss = { getSheetByName: () => makeSheet(logs) };
  ctx.SpreadsheetApp.openById = () => ss;
  vm.runInNewContext(extract("getAcademicAuditLogs"), ctx);
  const result = ctx.getAcademicAuditLogs({});
  assert.equal(result.status, "success");
  assert.equal(result.data.length, 1);
});

test("getAcademicPlanningAuditLogs conserva una respuesta controlada ante fallos de lectura", () => {
  const ctx = context();
  ctx.SpreadsheetApp.openById = () => { throw new Error("simulated storage failure"); };
  vm.runInNewContext(extract("getAcademicPlanningAuditLogs"), ctx);
  const result = ctx.getAcademicPlanningAuditLogs({});
  assert.equal(result.status, "error");
  assert.equal(result.code, "AUDIT_LOG_READ_FAILED");
  assert.equal(result.logs.length, 0);
});
