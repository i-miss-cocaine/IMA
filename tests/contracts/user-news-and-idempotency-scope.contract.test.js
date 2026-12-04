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
function makeIdempotencyHarness() {
  const values = new Map(), ttls = new Map();
  let lockAvailable = true, lockReleases = 0;
  const cache = {
    get: key => values.has(key) ? values.get(key) : null,
    put: (key, value, ttl) => { values.set(key, value); ttls.set(key, ttl); },
    remove: key => { values.delete(key); ttls.delete(key); }
  };
  const context = {
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock:() => lockAvailable, releaseLock:() => { lockReleases++; } }) },
    logStructuredEvent:() => {}, console:{ warn:() => {} }
  };
  for (const name of [
    "normalizeIdempotencyValue_", "sanitizeIdempotencyPayload_", "getLegacyIdempotencyPayloadSignature_",
    "isLegacyIdempotencyPayloadSignatureCompatible_", "getIdempotencyPayloadSignature",
    "checkAndRegisterIdempotencyKey", "saveIdempotentResult", "clearIdempotencyReservation_"
  ]) vm.runInNewContext(extract(name), context);
  return { context, cache, values, ttls, setLockAvailable:value => { lockAvailable=value; }, getLockReleases:() => lockReleases };
}

const newsRows = [
  ["id","fecha","hora","titulo","contenido","imagen","categoria","grado","seccion","inicio","fin","estado"],
  ["N-G","2026-12-04","09:00","General","G","","General","Todos","Todas","","","Activa"],
  ["N-7A","2026-12-04","08:00","Séptimo A","A","","General","7","A","","","Activa"],
  ["N-8B","2026-12-04","07:00","Octavo B","B","","General","8","B","","","Activa"],
  ["N-OFF","2026-12-04","06:00","Inactiva","X","","General","Todos","Todas","","","Inactiva"],
  ["N-OLD","2026-12-04","05:00","Vencida","X","","General","Todos","Todas","","2026-12-03","Activa"],
  ["N-BAD","2026-12-04","04:00","Fecha inválida","X","","General","Todos","Todas","no-es-fecha","","Activa"],
  ["N-ALL-STUDENTS","2026-12-04","03:00","Solo estudiantes","X","","General","Todos los estudiantes","Todas las secciones","","","Activa"],
  ["N-BAD-PUB","fecha-invalida","02:00","Publicación inválida","X","","General","Todos","Todas","","","Activa"]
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
  assert.equal(all.data.some(item => item.noticiaId === "N-BAD-PUB"), false);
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
test("la firma idempotente canonicaliza objetos anidados y excluye credenciales no confiables", () => {
  const h = makeIdempotencyHarness();
  const a = h.context.getIdempotencyPayloadSignature({
    action:"save", value:{ nested:{ b:2, a:1 }, list:[1,2] },
    authRole:"Administrador", authUserId:"CLIENT-A", sessionToken:"SESSION-A",
    _verifiedRole:"Director", _verifiedUserId:"USR-A", _verifiedInstitutionId:"INST-1", idempotencyToken:"TOKEN-A"
  });
  const b = h.context.getIdempotencyPayloadSignature({
    action:"save", value:{ list:[1,2], nested:{ a:1, b:2 } },
    authRole:"Profesor", authUserId:"CLIENT-B", sessionToken:"SESSION-B",
    _verifiedRole:"Director", _verifiedUserId:"USR-A", _verifiedInstitutionId:"INST-1", idempotencyToken:"TOKEN-B"
  });
  const otherUser = h.context.getIdempotencyPayloadSignature({
    action:"save", value:{ list:[1,2], nested:{ a:1, b:2 } },
    _verifiedRole:"Director", _verifiedUserId:"USR-B", _verifiedInstitutionId:"INST-1"
  });
  const otherRole = h.context.getIdempotencyPayloadSignature({
    action:"save", value:{ list:[1,2], nested:{ a:1, b:2 } },
    _verifiedRole:"Secretaría", _verifiedUserId:"USR-A", _verifiedInstitutionId:"INST-1"
  });
  const otherArrayOrder = h.context.getIdempotencyPayloadSignature({
    action:"save", value:{ list:[2,1], nested:{ a:1, b:2 } },
    _verifiedRole:"Director", _verifiedUserId:"USR-A", _verifiedInstitutionId:"INST-1"
  });
  assert.equal(a, b);
  assert.notEqual(a, otherUser);
  assert.notEqual(a, otherRole);
  assert.notEqual(a, otherArrayOrder);
  assert.match(a, /^v2:/);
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


test("la reserva idempotente impide dos ejecuciones simultáneas con la misma clave", () => {
  const h = makeIdempotencyHarness();
  const payload = { action:"write", value:1, _verifiedUserId:"USR-A", _verifiedRole:"Director", idempotencyToken:"TOKEN-1" };
  assert.equal(h.context.checkAndRegisterIdempotencyKey("write", payload), null);
  const key = "IDEM_USER_write_TOKEN-1";
  const reservation = JSON.parse(h.cache.get(key));
  assert.equal(reservation.state, "PROCESSING");
  assert.equal(reservation.signatureVersion, 2);
  const concurrent = h.context.checkAndRegisterIdempotencyKey("write", payload);
  assert.equal(concurrent.code, "IDEMPOTENCY_IN_PROGRESS");
  const mismatch = h.context.checkAndRegisterIdempotencyKey("write", Object.assign({}, payload, { value:2 }));
  assert.equal(mismatch.code, "IDEMPOTENCY_KEY_PAYLOAD_MISMATCH");
  h.context.saveIdempotentResult("write", payload, { status:"success", recordId:"REC-1" });
  const cached = h.context.checkAndRegisterIdempotencyKey("write", payload);
  assert.equal(cached.cachedIdempotentResult, true);
  assert.equal(cached.recordId, "REC-1");
  assert.equal(JSON.parse(h.cache.get(key)).signatureVersion, 2);
});

test("una reserva fallida se libera para permitir un reintento seguro", () => {
  const h = makeIdempotencyHarness();
  const payload = { value:1, _verifiedUserId:"USR-A", _verifiedRole:"Director", idempotencyToken:"TOKEN-2" };
  assert.equal(h.context.checkAndRegisterIdempotencyKey("write", payload), null);
  assert.equal(h.context.clearIdempotencyReservation_("write", payload), true);
  assert.equal(h.cache.get("IDEM_USER_write_TOKEN-2"), null);
  assert.equal(h.context.checkAndRegisterIdempotencyKey("write", payload), null);
});

test("el motor reconoce caché heredada sin permitir cambios de identidad o datos", () => {
  const h = makeIdempotencyHarness();
  const original = { value:{ b:2, a:1 }, sessionToken:"OLD-SESSION", authUserId:"CLIENT-A", authRole:"Director",
    _verifiedUserId:"USR-A", _verifiedRole:"Director", idempotencyToken:"TOKEN-3" };
  const legacySignature = h.context.getLegacyIdempotencyPayloadSignature_(original);
  h.cache.put("IDEM_USER_write_TOKEN-3", JSON.stringify({ signature:legacySignature, result:{ status:"success", recordId:"REC-OLD" } }), 21600);
  const retry = Object.assign({}, original, { value:{ a:1, b:2 }, sessionToken:"NEW-SESSION", authUserId:"CLIENT-B", authRole:"Profesor" });
  const cached = h.context.checkAndRegisterIdempotencyKey("write", retry);
  assert.equal(cached.cachedIdempotentResult, true);
  assert.equal(cached.recordId, "REC-OLD");
});

test("la reserva idempotente falla cerrado si el lock no está disponible y recupera reservas obsoletas", () => {
  const h = makeIdempotencyHarness();
  const payload = { value:1, _verifiedUserId:"USR-A", _verifiedRole:"Director", idempotencyToken:"TOKEN-4" };
  h.setLockAvailable(false);
  assert.equal(h.context.checkAndRegisterIdempotencyKey("write", payload).code, "IDEMPOTENCY_LOCK_UNAVAILABLE");
  h.setLockAvailable(true);
  const signature = h.context.getIdempotencyPayloadSignature(payload);
  const key = "IDEM_USER_write_TOKEN-4";
  h.cache.put(key, JSON.stringify({ signatureVersion:2, signature, state:"PROCESSING", startedAt:Date.now()-600001 }), 900);
  assert.equal(h.context.checkAndRegisterIdempotencyKey("write", payload), null);
  assert.ok(JSON.parse(h.cache.get(key)).startedAt > Date.now()-1000);
});


test("getNews anónimo no trata 'Todos los estudiantes' como audiencia general", () => {
  const h = makeNewsHarness("NO_ACCESS", [], newsRows);
  const result = h.getNews({});
  const ids = Array.from(result.data, item => item.noticiaId);
  assert.equal(ids.includes("N-ALL-STUDENTS"), false);
  assert.equal(ids.includes("N-BAD-PUB"), false);
});


test("reviewAbsenceJustification revalida el identificador verificado del actor bajo lock", () => {
  let idReads = 0, lockReleases = 0, spreadsheetCalls = 0;
  const payload = { solicitudId:"ABS-2", nuevoEstado:"Rechazada" };
  Object.defineProperty(payload, "_verifiedUserId", { get:() => (++idReads === 1 ? "DIR-1" : "DIR-2") });
  const context = {
    getUserVerifiedRole:() => "Director",
    validateRolePermission:() => ({ authorized:true }),
    LockService:{ getScriptLock:() => ({ waitLock:() => {}, releaseLock:() => { lockReleases++; } }) },
    SpreadsheetApp:{ openById:() => { spreadsheetCalls++; throw new Error("No debe abrirse tras cambio de actor"); } },
    logStructuredEvent:() => {}
  };
  vm.runInNewContext(extract("reviewAbsenceJustification"), context);
  const result = context.reviewAbsenceJustification(payload);
  assert.equal(result.code, "SESSION_CHANGED");
  assert.equal(idReads, 2);
  assert.equal(spreadsheetCalls, 0);
  assert.equal(lockReleases, 1);
});
