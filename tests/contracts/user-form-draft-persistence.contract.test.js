"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const backend = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const ui = fs.readFileSync(path.join(__dirname, "../../js/institutional-forms.js"), "utf8");

function extract(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing function " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function makeSheet(headers) {
  const rows = [headers.slice()];
  return {
    rows, getLastRow: () => rows.length, getLastColumn: () => rows[0].length,
    appendRow: row => rows.push(row.slice()),
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getRange(row, col, rowCount, colCount) {
      return {
        getValues: () => rows.slice(row - 1, row - 1 + (rowCount || 1)).map(item => item.slice(col - 1, col - 1 + (colCount || 1))),
        setValue: value => { rows[row - 1][col - 1] = value; },
        setValues: values => values.forEach((item, index) => { rows[row - 1 + index] = item.slice(); })
      };
    }
  };
}
function draftHarness() {
  const headers = ["draftId","formId","versionFormulario","userId","estudianteId","respuestasJSON",
    "adjuntosTemporalesJSON","fechaCreacion","fechaUltimaModificacion","estadoBorrador",
    "versionEdicion","fechaUltimoGuardadoConfirmado","IdempotencyKey","SolicitudID"];
  const sheet = makeSheet(headers);
  let uuid = 0;
  const ss = { getSheetByName: name => name === "BorradoresTramites" ? sheet : null };
  const context = {
    FORM_DRAFT_HEADERS_: headers,
    getUserVerifiedRole: () => "Estudiante",
    resolveVerifiedRequestSubmitter_: () => ({ userId: "STU-1", estudianteId: "STU-1" }),
    SpreadsheetApp: { openById: () => ss }, SPREADSHEET_ID: "TEST",
    getInstitutionalFormSnapshot_: () => ({ status: "success", estado: "publicado", version: "1.0", modalidadesPermitidas: "SOLO_ONLINE" }),
    institutionalFormModeAllows_: () => true,
    createPrivateRequestAttachmentWithIntegrity_: () => { throw new Error("No attachment expected"); },
    cleanupFormDraftAttachments_: () => {}, purgeExpiredFormDrafts_: () => {},
    getOrCreateSheet: () => sheet,
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    Utilities: { getUuid: () => "UUID-" + (++uuid) }, console
  };
  vm.runInNewContext([
    "ensureFormDraftSchema_", "parseFormDraftAttachments_", "formDraftRecord_",
    "findFormDraftRow_", "saveFormDraftSubmission"
  ].map(name => extract(backend, name)).join("\n"), context);
  return { context, sheet };
}

test("dos pestañas que crean el mismo formulario no generan dos borradores activos", () => {
  const h = draftHarness();
  const first = h.context.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", respuestasJSON: { nombre: "A" }, idempotencyKey: "TAB-A"
  });
  assert.equal(first.status, "success");
  assert.equal(h.sheet.rows.length, 2);
  const second = h.context.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", respuestasJSON: { nombre: "B" }, idempotencyKey: "TAB-B"
  });
  assert.equal(second.status, "error");
  assert.equal(second.code, "DRAFT_CONFLICT");
  assert.equal(second.draft.draftId, first.draft.draftId);
  assert.equal(h.sheet.rows.length, 2);
});

test("la misma clave de creación recupera idempotentemente el borrador sin duplicarlo", () => {
  const h = draftHarness();
  const payload = {
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", respuestasJSON: { nombre: "A" }, idempotencyKey: "RETRY-1"
  };
  const first = h.context.saveFormDraftSubmission(payload);
  const replay = h.context.saveFormDraftSubmission(payload);
  assert.equal(first.status, "success");
  assert.equal(replay.status, "success");
  assert.equal(replay.idempotentReplay, true);
  assert.equal(replay.draft.draftId, first.draft.draftId);
  assert.equal(h.sheet.rows.length, 2);
});

test("la versión de edición actúa como compare-and-swap para dos sesiones", () => {
  const h = draftHarness();
  const first = h.context.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", respuestasJSON: { nombre: "A" }, idempotencyKey: "CREATE-1"
  });
  const update = h.context.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", draftId: first.draft.draftId, versionEdicion: first.draft.versionEdicion,
    respuestasJSON: { nombre: "B" }, idempotencyKey: "CREATE-1"
  });
  const stale = h.context.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", formId: "FORM-1",
    versionFormulario: "1.0", draftId: first.draft.draftId, versionEdicion: first.draft.versionEdicion,
    respuestasJSON: { nombre: "C" }, idempotencyKey: "CREATE-1"
  });
  assert.equal(update.status, "success");
  assert.equal(update.draft.versionEdicion, first.draft.versionEdicion + 1);
  assert.equal(stale.code, "DRAFT_CONFLICT");
  assert.equal(stale.draft.respuestasJSON, JSON.stringify({ nombre: "B" }));
  assert.equal(h.sheet.rows.length, 2);
});

test("doPost excluye saveFormDraftSubmission del caché genérico porque usa idempotencia de dominio y CAS", () => {
  const doPost = extract(backend, "doPost");
  assert.match(doPost, /action !== "saveFormDraftSubmission"/);
  assert.match(doPost, /if \(idempotencyContext\)/);
  assert.match(doPost, /saveIdempotentResult\(idempotencyContext\.action, idempotencyContext\.payload, result, idempotencyContext\.signature\)/);
  assert.match(doPost, /clearIdempotencyReservation_\(idempotencyContext\.action/);
  assert.doesNotMatch(doPost, /checkAndRegisterIdempotencyKey\(action, payload\)/);
});

test("la interfaz serializa autoguardados y el envío espera la escritura pendiente", () => {
  assert.match(ui, /var savePromise = null/);
  assert.match(ui, /if \(savePromise\) \{/);
  assert.match(ui, /return saveDraft\(includeFiles\)/);
  assert.match(ui, /Guardando borrador en el servidor/);
  assert.match(ui, /await saveDraft\(true\)/);
});

test("el borrador se recupera por propietario y la conversión conserva el estado terminal", () => {
  const read = extract(backend, "getFormDraftSubmission");
  const submit = extract(backend, "submitInstitutionalFormRequest");
  assert.match(read, /row\[map\.userId\].*actorId/);
  assert.match(read, /row\[map\.estudianteId\].*submitter\.estudianteId/);
  assert.match(submit, /lockedDraftState !== "Borrador"/);
  assert.match(submit, /"Enviando"/);
  assert.match(submit, /"Convertido"/);
  assert.match(submit, /findDraftSubmissionById_/);
});

test("un borrador ajeno se oculta como no encontrado al consultar por identificador", () => {
  const headers = ["draftId","formId","versionFormulario","userId","estudianteId","respuestasJSON",
    "adjuntosTemporalesJSON","fechaCreacion","fechaUltimaModificacion","estadoBorrador",
    "versionEdicion","fechaUltimoGuardadoConfirmado","IdempotencyKey","SolicitudID"];
  const row = ["DFT-OTHER","FORM-1","1.0","STU-2","STU-2",'{"private":"data"}',"[]",
    "2026-12-04T10:00:00.000Z","2026-12-04T10:00:00.000Z","Borrador",1,
    "2026-12-04T10:00:00.000Z","KEY-2",""];
  const sheet = makeSheet(headers);
  sheet.rows.push(row);
  const context = {
    FORM_DRAFT_HEADERS_: headers,
    getUserVerifiedRole: () => "Estudiante",
    resolveVerifiedRequestSubmitter_: () => ({ userId: "STU-1", estudianteId: "STU-1" }),
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }) },
    SPREADSHEET_ID: "TEST",
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    purgeExpiredFormDrafts_: () => {}
  };
  vm.runInNewContext([
    "ensureFormDraftSchema_", "parseFormDraftAttachments_", "formDraftRecord_",
    "findFormDraftRow_", "getFormDraftSubmission"
  ].map(name => extract(backend, name)).join(String.fromCharCode(10)), context);
  const result = context.getFormDraftSubmission({
    _verifiedUserId: "STU-1", _verifiedRole: "Estudiante", estudianteId: "STU-1", draftId: "DFT-OTHER"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(Object.prototype.hasOwnProperty.call(result, "draft"), false);
});


test("un autoguardado concurrente no borra anexos ni respuestas modificados durante la subida", () => {
  assert.match(ui, /currentFiles\.every\(function\(file, index\) \{ return file === selectedFiles\[index\]; \}\)/);
  assert.match(ui, /JSON\.stringify\(collectAnswers\(\)\) === JSON\.stringify\(answers\)/);
});
