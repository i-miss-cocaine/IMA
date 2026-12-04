"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
function extract(name) {
  const matches = [...source.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))];
  assert.equal(matches.length, 1, name + " debe tener una declaración canónica");
  const start = matches[0].index;
  const next = /^function [A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeNewsHarness(role, contexts, rows) {
  const sheet = { getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }) };
  const spreadsheet = { getSheetByName: name => name === "NoticiasPortal" ? sheet : null };
  const context = {
    SPREADSHEET_ID:"INST-1",
    getUserVerifiedRole: () => role,
    getVerifiedAudienceContexts: () => contexts,
    validateRolePermission: () => ({ authorized:true }),
    SpreadsheetApp: { openById: () => spreadsheet },
    logStructuredEvent: () => {},
    getOrCreateSheet: () => { throw new Error("getNews no debe crear hojas durante una lectura"); }
  };
  vm.runInNewContext(extract("isVerifiedAudienceMatch"), context);
  vm.runInNewContext(extract("getNews"), context);
  return context;
}
const newsRows = [
  ["id","fecha","hora","titulo","contenido","imagen","categoria","grado","seccion","inicio","fin","estado"],
  ["N-G","2026-12-04","09:00","General","G","","General","Todos","Todas","","","Activa"],
  ["N-7A","2026-12-04","08:00","Séptimo A","A","","General","7","A","","","Activa"],
  ["N-8B","2026-12-04","07:00","Octavo B","B","","General","8","B","","","Activa"],
  ["N-OFF","2026-12-04","06:00","Inactiva","X","","General","Todos","Todas","","","Inactiva"],
  ["N-OLD","2026-12-04","05:00","Vencida","X","","General","Todos","Todas","","2026-12-03","Activa"],
  ["N-BAD","2026-12-04","04:00","Fecha inválida","X","","General","Todos","Todas","no-es-fecha","","Activa"]
];
test("getNews anónimo solo devuelve noticias generales, activas y vigentes", () => {
  const h = makeNewsHarness("NO_ACCESS", [], newsRows);
  const result = h.getNews({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.noticias, item => item.noticiaId), ["N-G"]);
  assert.deepEqual(Array.from(result.data, item => item.noticiaId), ["N-G"]);
});
test("Desarrollador y Secretaría no omiten la audiencia por rol ni por includeAll", () => {
  for (const role of ["Desarrollador","Secretaría","Secretaria"]) {
    const h = makeNewsHarness(role, [{ grado:"7", seccion:"A" }], newsRows);
    const result = h.getNews({ _verifiedUserId:"STAFF-1", includeAll:true });
    assert.deepEqual(Array.from(result.data, item => item.noticiaId), ["N-G","N-7A"], role);
  }
});
test("Director conserva acceso privilegiado solo cuando su rol verificado lo permite", () => {
  const h = makeNewsHarness("Director", [], newsRows);
  const normal = h.getNews({ _verifiedUserId:"DIR-1" });
  const all = h.getNews({ _verifiedUserId:"DIR-1", includeAll:true });
  assert.equal(normal.data.some(item => item.noticiaId === "N-OFF"), false);
  assert.equal(all.data.some(item => item.noticiaId === "N-OFF"), true);
  assert.equal(all.data.some(item => item.noticiaId === "N-BAD"), false);
});
test("getNews falla cerrado cuando no puede resolver el contexto autenticado", () => {
  const h = makeNewsHarness("Profesor", null, newsRows);
  h.getVerifiedAudienceContexts = () => { throw new Error("context unavailable"); };
  const result = h.getNews({ _verifiedUserId:"TEACH-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NEWS_AUDIENCE_CONTEXT_UNAVAILABLE");
});
test("getNews devuelve el alias data requerido por searchGlobalOmnibox y no crea hojas", () => {
  const h = makeNewsHarness("NO_ACCESS", [], newsRows);
  const result = h.getNews({});
  assert.equal(result.data, result.noticias);
});
test("la firma de idempotencia ignora credenciales no confiables pero conserva identidad verificada", () => {
  const h = {};
  vm.runInNewContext(extract("getIdempotencyPayloadSignature"), h);
  const a = h.getIdempotencyPayloadSignature({ action:"save", value:1, authRole:"Administrador", _verifiedRole:"Director", _verifiedUserId:"USR-A", idempotencyToken:"A" });
  const b = h.getIdempotencyPayloadSignature({ action:"save", value:1, authRole:"Profesor", _verifiedRole:"Director", _verifiedUserId:"USR-A", idempotencyToken:"B" });
  const otherUser = h.getIdempotencyPayloadSignature({ action:"save", value:1, _verifiedRole:"Director", _verifiedUserId:"USR-B" });
  const otherRole = h.getIdempotencyPayloadSignature({ action:"save", value:1, _verifiedRole:"Secretaría", _verifiedUserId:"USR-A" });
  assert.equal(a, b);
  assert.notEqual(a, otherUser);
  assert.notEqual(a, otherRole);
});
test("la justificación de ausencia tiene un solo handler y revalida identidad/ámbito dentro del lock", () => {
  const handler = extract("submitStudentAbsenceJustification");
  const lockAt = handler.indexOf("submitLock.waitLock(10000)");
  const revalidateAt = handler.indexOf("const lockedSubmitter = resolveVerifiedRequestSubmitter_");
  const rowReadAt = handler.indexOf("var rows = sheet.getDataRange().getValues()", revalidateAt);
  assert.ok(lockAt >= 0 && revalidateAt > lockAt && rowReadAt > revalidateAt);
  assert.match(handler, /REQUEST_SUBMITTER_SCOPE_CHANGED/);
});

test("los helpers de ausencia mantienen una sola declaración canónica", () => {
  for (const name of [
    "submitStudentAbsenceJustification", "ensureUserAbsenceRequestSchema_",
    "callAcademicAbsenceService_", "getStudentAbsenceJustifications",
    "resolveAbsenceReviewExpedienteId_", "reviewAbsenceJustification"
  ]) {
    const count = [...source.matchAll(new RegExp("^function " + name + "\\s*\\(", "gm"))].length;
    assert.equal(count, 1, name + " no debe estar duplicada");
  }
});

test("la justificación de ausencia rechaza un cambio de submitter mientras espera el lock de escritura", () => {
  let resolveCalls = 0;
  let lockReleases = 0;
  let appendCalls = 0;
  const sheet = {
    getDataRange: () => ({ getValues: () => [["SolicitudID","UserId","EstudianteID"]] }),
    appendRow: () => { appendCalls++; },
    getLastColumn: () => 3
  };
  const context = {
    SPREADSHEET_ID:"INST-1",
    resolveVerifiedRequestSubmitter_: () => {
      resolveCalls++;
      return resolveCalls === 1
        ? { userId:"USR-A", estudianteId:"STU-A", role:"Estudiante" }
        : { userId:"USR-B", estudianteId:"STU-B", role:"Estudiante" };
    },
    LockService: { getScriptLock: () => ({
      waitLock: () => {},
      releaseLock: () => { lockReleases++; }
    }) },
    SpreadsheetApp: { openById: () => ({}) },
    getOrCreateSheet: () => sheet,
    ensureUserAbsenceRequestSchema_: () => ({
      EstudianteID:2, FechaAfectada:13, FechasAfectadasJSON:14,
      Periodo:15, JustificacionID:12
    })
  };
  vm.runInNewContext(extract("submitStudentAbsenceJustification"), context);
  assert.throws(() => context.submitStudentAbsenceJustification({
    estudianteId:"STU-A", fechaAusencia:"2026-12-04", periodo:"2026",
    motivo:"Reposo médico"
  }), /REQUEST_SUBMITTER_SCOPE_CHANGED/);
  assert.equal(resolveCalls, 2);
  assert.equal(lockReleases, 2);
  assert.equal(appendCalls, 0);
});




test("getStudentAbsenceJustifications conserva identidad y contexto verificados al delegar la lectura", () => {
  let forwarded = null;
  const context = {
    getUserVerifiedRole: () => "Estudiante",
    getAdministrativeRequests: request => {
      forwarded = request;
      return { status:"success", data:[
        { tipoTramite:"Justificación de Ausencia", solicitudId:"ABS-1" },
        { tipoTramite:"Otro", solicitudId:"OTHER-1" }
      ] };
    }
  };
  vm.runInNewContext(extract("getStudentAbsenceJustifications"), context);
  const request = {
    _verifiedUserId:"STU-1", _verifiedRole:"Estudiante", sessionToken:"SESSION-1",
    userId:"FORGED-USER", estudianteId:"FORGED-STUDENT", requestTrace:"TRACE-1"
  };
  const result = context.getStudentAbsenceJustifications(request);
  assert.equal(result.status, "success");
  assert.equal(result.justificantes.length, 1);
  assert.equal(forwarded._verifiedUserId, "STU-1");
  assert.equal(forwarded._verifiedRole, "Estudiante");
  assert.equal(forwarded.userId, "STU-1");
  assert.equal(forwarded.estudianteId, "STU-1");
  assert.equal(forwarded.requestTrace, "TRACE-1");
});

test("getStudentAbsenceJustifications conserva el vínculo verificado al consultar como tutor", () => {
  let forwarded = null;
  const context = {
    getUserVerifiedRole: () => "Tutor",
    getAdministrativeRequests: request => {
      forwarded = request;
      return { status:"success", data:[] };
    }
  };
  vm.runInNewContext(extract("getStudentAbsenceJustifications"), context);
  const request = {
    _verifiedUserId:"TUTOR-1", _verifiedRole:"Tutor", sessionToken:"SESSION-2",
    _verifiedGuardianStudent:{ studentUserId:"STU-7", expedienteEstudianteId:"EXP-7" },
    userId:"FORGED", estudianteId:"FORGED"
  };
  const result = context.getStudentAbsenceJustifications(request);
  assert.equal(result.status, "success");
  assert.equal(forwarded._verifiedUserId, "TUTOR-1");
  assert.equal(forwarded.userId, "TUTOR-1");
  assert.equal(forwarded.estudianteId, "STU-7");
  assert.equal(forwarded._verifiedGuardianStudent.studentUserId, "STU-7");
});

test("reviewAbsenceJustification revalida la sesión bajo lock antes de leer o mutar", () => {
  let roleCalls = 0, lockReleases = 0, spreadsheetCalls = 0;
  const context = {
    getUserVerifiedRole: () => (++roleCalls === 1 ? "Director" : "Subdirector"),
    validateRolePermission: () => ({ authorized:true }),
    LockService: { getScriptLock: () => ({ waitLock:() => {}, releaseLock:() => { lockReleases++; } }) },
    SpreadsheetApp: { openById:() => { spreadsheetCalls++; throw new Error("No debe abrirse tras cambio de sesión"); } },
    logStructuredEvent:() => {}
  };
  vm.runInNewContext(extract("reviewAbsenceJustification"), context);
  const result = context.reviewAbsenceJustification({
    _verifiedUserId:"DIR-1", solicitudId:"ABS-1", nuevoEstado:"Rechazada"
  });
  assert.equal(result.code, "SESSION_CHANGED");
  assert.equal(roleCalls, 2);
  assert.equal(spreadsheetCalls, 0);
  assert.equal(lockReleases, 1);
});

test("reviewAbsenceJustification revalida permisos dinámicos bajo lock", () => {
  let permissionCalls = 0, lockReleases = 0, spreadsheetCalls = 0;
  const context = {
    getUserVerifiedRole: () => "Director",
    validateRolePermission: () => ({ authorized:++permissionCalls === 1 }),
    LockService: { getScriptLock: () => ({ waitLock:() => {}, releaseLock:() => { lockReleases++; } }) },
    SpreadsheetApp: { openById:() => { spreadsheetCalls++; throw new Error("No debe abrirse tras revocación"); } },
    logStructuredEvent:() => {}
  };
  vm.runInNewContext(extract("reviewAbsenceJustification"), context);
  const result = context.reviewAbsenceJustification({
    _verifiedUserId:"DIR-1", solicitudId:"ABS-1", nuevoEstado:"Rechazada"
  });
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(permissionCalls, 2);
  assert.equal(spreadsheetCalls, 0);
  assert.equal(lockReleases, 1);
});
