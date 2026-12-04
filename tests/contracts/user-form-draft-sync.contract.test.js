"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "backend/user-service/Code.gs"), "utf8");
const ui = fs.readFileSync(path.join(root, "js/institutional-forms.js"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
const constStart = source.indexOf("const DIAS_EXPIRACION_BORRADORES =");
const constEnd = source.indexOf("];", constStart) + 2;
assert.ok(constStart >= 0 && constEnd > constStart, "Falta el esquema de borradores");
const declarations = source.slice(constStart, constEnd);

function makeSheet(rows) {
  return {
    rows: rows || [],
    getLastRow() { return this.rows.length; },
    getLastColumn() { return this.rows.reduce((max, row) => Math.max(max, row.length), 0); },
    getDataRange() { const self = this; return { getValues: () => self.rows.map(row => row.slice()) }; },
    getRange(row, col, rowCount, colCount) {
      const self = this;
      return {
        getValues() {
          return self.rows.slice(row - 1, row - 1 + (rowCount || 1))
            .map(item => item.slice(col - 1, col - 1 + (colCount || 1)));
        },
        setValue(value) {
          while (self.rows.length < row) self.rows.push([]);
          while (self.rows[row - 1].length < col) self.rows[row - 1].push("");
          self.rows[row - 1][col - 1] = value;
        },
        setValues(values) {
          values.forEach((value, offset) => { self.rows[row - 1 + offset] = value.slice(); });
        }
      };
    },
    appendRow(row) { this.rows.push(row.slice()); },
    deleteRow(row) { this.rows.splice(row - 1, 1); }
  };
}
function buildContext(sheet, actorId) {
  let uuid = 0, cleaned = 0;
  const ss = { getSheetByName(name) { return name === "BorradoresTramites" ? sheet : null; } };
  const ctx = {
    SPREADSHEET_ID: "TEST-SS",
    DIAS_EXPIRACION_BORRADORES: 30,
    SpreadsheetApp: { openById: () => ss },
    getOrCreateSheet: () => sheet,
    getUserVerifiedRole: () => "Estudiante",
    resolveVerifiedRequestSubmitter_: p => ({
      userId: actorId || p._verifiedUserId,
      estudianteId: p.estudianteId || actorId || p._verifiedUserId,
      role: "Estudiante"
    }),
    getInstitutionalFormSnapshot_: (spreadsheet, formId, version) => ({
      status: "success", estado: "publicado", formId, version: version || "1.0",
      modalidadesPermitidas: "HIBRIDA_ONLINE_Y_FISICA"
    }),
    institutionalFormModeAllows_: () => true,
    createPrivateRequestAttachmentWithIntegrity_: (data, name) => ({
      fileId: "FILE-ID-00000001", mimeType: "application/pdf", sizeBytes: 4,
      sha256: "a".repeat(64), receivedAt: new Date().toISOString()
    }),
    cleanupFormDraftAttachments_: items => { cleaned += items.length; },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { getUuid: () => "UUID-" + (++uuid) },
    logStructuredEvent() {},
    enqueueDriveRecovery_() {},
    Date,
    JSON,
    Math,
    isFinite
  };
  const names = [
    "ensureFormDraftSchema_", "getFormDraftRetentionDays_", "parseFormDraftAttachments_",
    "cleanupFormDraftAttachments_", "formDraftRecord_", "findFormDraftRow_",
    "purgeExpiredFormDrafts_", "getFormDraftSubmission", "saveFormDraftSubmission",
    "discardFormDraft", "resolveDraftConcurrencyConflict"
  ];
  vm.runInNewContext(declarations + "\n" + names.map(name => extractFunction(source, name)).join("\n"), ctx);
  ctx.cleaned = () => cleaned;
  return ctx;
}

test("crea un borrador con el esquema requerido y versionado inicial", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const result = c.saveFormDraftSubmission({
    _verifiedUserId: "STU-1", estudianteId: "STU-1", formId: "FORM-1",
    versionFormulario: "1.0", respuestasJSON: { nombre: "Ana" }, idempotencyKey: "IDEM-1"
  });
  assert.equal(result.status, "success");
  assert.equal(result.draft.versionEdicion, 1);
  assert.equal(result.draft.estadoBorrador, "Borrador");
  assert.equal(result.draft.formId, "FORM-1");
  assert.deepEqual(JSON.parse(result.draft.respuestasJSON), { nombre: "Ana" });
  for (const field of ["draftId","formId","versionFormulario","userId","estudianteId","respuestasJSON",
    "adjuntosTemporalesJSON","fechaCreacion","fechaUltimaModificacion","estadoBorrador",
    "versionEdicion","fechaUltimoGuardadoConfirmado"]) {
    assert.ok(sheet.rows[0].includes(field), "Falta columna " + field);
  }
});

test("actualiza con compare-and-swap y rechaza una versión obsoleta sin sobrescribir", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const first = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1", versionFormulario:"1.0",
    respuestasJSON:{nombre:"Ana"}, idempotencyKey:"IDEM-2"
  });
  const updated = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1", versionFormulario:"1.0",
    draftId:first.draft.draftId, versionEdicion:1, respuestasJSON:{nombre:"Bea"}
  });
  assert.equal(updated.status, "success");
  assert.equal(updated.draft.versionEdicion, 2);
  const stale = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1", versionFormulario:"1.0",
    draftId:first.draft.draftId, versionEdicion:1, respuestasJSON:{nombre:"Malicioso"}
  });
  assert.equal(stale.code, "DRAFT_CONFLICT");
  assert.equal(stale.draft.versionEdicion, 2);
  assert.deepEqual(JSON.parse(sheet.rows[1][sheet.rows[0].indexOf("respuestasJSON")]), {nombre:"Bea"});
});

test("el reintento con la misma clave idempotente no crea un segundo borrador", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const payload = {_verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Ana"}, idempotencyKey:"IDEM-REPLAY"};
  const first = c.saveFormDraftSubmission(payload);
  const replay = c.saveFormDraftSubmission(Object.assign({}, payload, {respuestasJSON:{nombre:"Ana editada"}}));
  assert.equal(replay.status, "success");
  assert.equal(replay.idempotentReplay, true);
  assert.equal(replay.draft.draftId, first.draft.draftId);
  assert.equal(sheet.rows.length, 2);
  assert.deepEqual(JSON.parse(replay.draft.respuestasJSON), {nombre:"Ana"});
});

test("un usuario distinto no puede recuperar un draftId ajeno", () => {
  const sheet = makeSheet([]);
  const owner = buildContext(sheet, "STU-1");
  const created = owner.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Privado"}, idempotencyKey:"IDEM-OWNER"
  });
  const attacker = buildContext(sheet, "STU-2");
  const result = attacker.getFormDraftSubmission({
    _verifiedUserId:"STU-2", estudianteId:"STU-2", draftId:created.draft.draftId
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
});

test("descartar requiere propietario y versión vigente y conserva la fila auditada", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const created = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Ana"}, idempotencyKey:"IDEM-DISCARD"
  });
  const stale = c.discardFormDraft({_verifiedUserId:"STU-1", draftId:created.draft.draftId, versionEdicion:0});
  assert.equal(stale.code, "DRAFT_CONFLICT");
  const discarded = c.discardFormDraft({_verifiedUserId:"STU-1", draftId:created.draft.draftId, versionEdicion:1});
  assert.equal(discarded.status, "success");
  assert.equal(sheet.rows.length, 2);
  assert.equal(sheet.rows[1][sheet.rows[0].indexOf("estadoBorrador")], "Descartado");
});

test("la resolución KEEP_SERVER devuelve el estado autoritativo sin modificarlo", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const created = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Servidor"}, idempotencyKey:"IDEM-RESOLVE"
  });
  const result = c.resolveDraftConcurrencyConflict({
    _verifiedUserId:"STU-1", _verifiedRole:"Estudiante", __identityVerified:true,
    estudianteId:"STU-1", draftId:created.draft.draftId, strategy:"KEEP_SERVER"
  });
  assert.equal(result.status, "success");
  assert.equal(result.resolved, true);
  assert.deepEqual(JSON.parse(result.draft.respuestasJSON), {nombre:"Servidor"});
  assert.equal(result.draft.versionEdicion, 1);
});

test("los metadatos de adjuntos temporales inválidos fallan cerrados", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  assert.throws(() => c.parseFormDraftAttachments_('[{"fileId":"fake","sha256":"bad"}]'), /FORM_DRAFT_ATTACHMENTS_INVALID/);
});

test("la conversión de un borrador es atómica y un reintento devuelve la misma solicitud", () => {
  const draftHeaders = ["draftId","formId","versionFormulario","userId","estudianteId","respuestasJSON",
    "adjuntosTemporalesJSON","fechaCreacion","fechaUltimaModificacion","estadoBorrador",
    "versionEdicion","fechaUltimoGuardadoConfirmado","IdempotencyKey","SolicitudID"];
  const draftRow = ["DFT-TRM-1","FORM-1","1.0","STU-1","STU-1",'{"nombre":"Ana"}',"[]",
    new Date().toISOString(),new Date().toISOString(),"Borrador",1,new Date().toISOString(),"IDEM-SUBMIT",""];
  const draftSheet = makeSheet([draftHeaders,draftRow]);
  const requestHeaders = ["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl",
    "Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID",
    "VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion"];
  const requestSheet = makeSheet([requestHeaders]);
  const requestMap = Object.fromEntries(requestHeaders.map((name,index)=>[name,index]));
  const ss = { getSheetByName(name) { return name === "BorradoresTramites" ? draftSheet : null; } };
  const ctx = {
    SPREADSHEET_ID:"TEST-SS", SpreadsheetApp:{openById:()=>ss},
    assertUserDocumentOperationPermission_:()=>({authorized:true}),
    resolveVerifiedRequestSubmitter_:()=>({userId:"STU-1",estudianteId:"STU-1",role:"Estudiante"}),
    getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",
      titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:"SOLO_ONLINE"}),
    institutionalFormModeAllows_:()=>true,
    ensureFormDraftSchema_:()=>Object.fromEntries(draftHeaders.map((name,index)=>[name,index])),
    findFormDraftRow_:(rows,map,id)=>rows.findIndex((row,index)=>index>0&&row[map.draftId]===id),
    parseFormDraftAttachments_:()=>[],
    getOrCreateSheet:()=>requestSheet,
    ensureRequestAttachmentIntegritySchema_:()=>requestMap,
    ensurePhysicalRequestMetadataSchema_:()=>requestMap,
    setRequestAttachmentIntegrity_(){},
    registerDocumentEvidence_(){ throw new Error("No se esperaban adjuntos"); },
    rollbackDocumentEvidence_(){},
    rollbackPrivateAttachment_(){},
    cleanupFormDraftAttachments_(){},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    Utilities:{getUuid:()=>"REQUEST-UUID"},
    Date, JSON, Math
  };
  vm.runInNewContext(extractFunction(source,"submitInstitutionalFormRequest"),ctx);
  const payload = {_verifiedUserId:"STU-1",_verifiedRole:"Estudiante",__identityVerified:true,
    estudianteId:"STU-1",formId:"FORM-1",versionFormulario:"1.0",tipoTramite:"Solicitud",
    respuestasFormularioJSON:{nombre:"Ana"},draftId:"DFT-TRM-1",versionEdicion:1};
  const first = ctx.submitInstitutionalFormRequest(Object.assign({},payload));
  assert.equal(first.status,"success");
  assert.equal(draftSheet.rows[1][draftHeaders.indexOf("estadoBorrador")],"Convertido");
  assert.equal(draftSheet.rows[1][draftHeaders.indexOf("SolicitudID")],first.solicitudId);
  assert.equal(requestSheet.rows.length,2);
  const replay = ctx.submitInstitutionalFormRequest(Object.assign({},payload));
  assert.equal(replay.status,"success");
  assert.equal(replay.alreadySubmitted,true);
  assert.equal(replay.solicitudId,first.solicitudId);
  assert.equal(requestSheet.rows.length,2);
});


test("un segundo dispositivo de la misma cuenta recupera el borrador desde el backend", () => {
  const sharedSheet = makeSheet([]);
  const deviceA = buildContext(sharedSheet, "STU-1");
  const saved = deviceA.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Recuperable", motivo:"Solicitud"},
    idempotencyKey:"IDEM-CROSS-DEVICE"
  });
  const deviceB = buildContext(sharedSheet, "STU-1");
  const recovered = deviceB.getFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", draftId:saved.draft.draftId
  });
  assert.equal(recovered.status, "success");
  assert.deepEqual(JSON.parse(recovered.draft.respuestasJSON), {nombre:"Recuperable", motivo:"Solicitud"});
});

test("la expiración por defecto es de 30 días y conserva la fila como Expirado", () => {
  const sheet = makeSheet([]);
  const c = buildContext(sheet, "STU-1");
  const saved = c.saveFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", formId:"FORM-1",
    versionFormulario:"1.0", respuestasJSON:{nombre:"Antiguo"}, idempotencyKey:"IDEM-EXPIRY"
  });
  const dateColumn = sheet.rows[0].indexOf("fechaUltimaModificacion");
  sheet.rows[1][dateColumn] = new Date(Date.now() - 31 * 86400000).toISOString();
  const result = c.getFormDraftSubmission({
    _verifiedUserId:"STU-1", estudianteId:"STU-1", draftId:saved.draft.draftId
  });
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(sheet.rows[1][sheet.rows[0].indexOf("estadoBorrador")], "Expirado");
});

test("los cuatro endpoints están protegidos y conectados al despacho USER; UI conserva cambios offline", () => {
  for (const action of ["saveFormDraftSubmission","getFormDraftSubmission","discardFormDraft","resolveDraftConcurrencyConflict"]) {
    assert.ok(source.includes('case "' + action + '"'), "Falta despacho para " + action);
    assert.ok(source.includes('"' + action + '"'), "Falta autorización para " + action);
  }
  assert.match(ui, /localStorage\.setItem\(cacheKey/);
  assert.match(ui, /window\.indexedDB\.open\("IMAInstitutionalFormDrafts"/);
  assert.match(ui, /window\.addEventListener\("online", handleOnline\)/);
  assert.match(ui, /resolveDraftConcurrencyConflict/);
  assert.match(ui, /adjuntosTemporales/);
});
