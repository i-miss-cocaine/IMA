"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
function extract() {
  const start = source.indexOf("function saveSupervisionRubric(");
  assert.notEqual(start, -1);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
const headers = ["RubricaID","Nombre","NivelEducativo","AreaAcademica","CriteriosJSON","EscalaJSON","Estado","CreadoPor","FechaCreacion","FechaActualizacion"];
function makeSheet(rows, options, state) {
  const data = rows.map(row => row.slice());
  return {
    getLastColumn: () => headers.length,
    getLastRow: () => data.length,
    getDataRange: () => ({ getValues: () => { state.reads++; return data.map(row => row.slice()); } }),
    getRange: (row, col, count, width) => ({
      setValues: values => {
        state.writes++;
        if (options.failSetValuesBeforeOnce && !state.setFailureUsed) {
          state.setFailureUsed = true;
          throw Error("SETVALUES_FAILED_BEFORE_WRITE");
        }
        for (let i = 0; i < values.length; i++) data[row - 1 + i] = values[i].slice();
        if (options.failSetValuesAfterWrite && !state.setAfterFailureUsed) {
          state.setAfterFailureUsed = true;
          throw Error("SETVALUES_ACK_LOST");
        }
      }
    }),
    appendRow: row => {
      state.appends++;
      if (options.failAppendBeforeOnce && !state.appendFailureUsed) {
        state.appendFailureUsed = true;
        throw Error("APPEND_FAILED_BEFORE_WRITE");
      }
      data.push(row.slice());
      if (options.failAppendAfterWrite && !state.appendAfterFailureUsed) {
        state.appendAfterFailureUsed = true;
        throw Error("APPEND_ACK_LOST");
      }
    },
    rows: () => data.map(row => row.slice())
  };
}
function harness(options = {}) {
  const state = { opens: 0, sheetReads: 0, reads: 0, writes: 0, appends: 0, creates: 0, releases: 0, permissions: 0, setFailureUsed: false, setAfterFailureUsed: false, appendFailureUsed: false, appendAfterFailureUsed: false, uuid: 0 };
  const actor = options.actor || { authorized: true, userId: "USER-1", role: "Director" };
  let sheet = options.sheet === null ? null : makeSheet(options.rows || [headers], options, state);
  const ss = {
    getSheetByName: name => { state.sheetReads++; assert.equal(name, "RubricasSupervision"); return sheet; },
    insertSheet: name => { state.creates++; assert.equal(name, "RubricasSupervision"); sheet = makeSheet([headers], options, state); return sheet; }
  };
  const scope = options.scope || {
    authorized: true, actor: actor, scopeType: "DEPARTMENT", areaIds: new Set(options.areaIds || ["AREA-A"])
  };
  const context = {
    SPREADSHEET_ID: "SS-1",
    LockService: { getScriptLock: () => ({ tryLock: () => options.lockAvailable !== false, releaseLock: () => { state.releases++; } }) },
    clearRequestAuthorizationContext_: () => {},
    getVerifiedAcademicIdentity_: () => options.identity || actor,
    getDynamicPermissionsForRole: () => { state.permissions++; return options.permission !== false; },
    SpreadsheetApp: { openById: () => { state.opens++; return ss; } },
    getVerifiedAcademicAreaReadScope_: () => scope,
    resolveAcademicAreaIdForCoordinator_: (spreadsheet, area) => {
      const key = String(area || "").trim().toUpperCase();
      return key === "AREA-A" || key === "AREA-B" ? key : "";
    },
    getOrCreateSheet: (spreadsheet, name) => spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name),
    Utilities: { getUuid: () => "UUID-" + (++state.uuid) },
    logStructuredEvent: () => { if (options.logFails) throw Error("AUDIT_FAILED"); },
    state, ss
  };
  vm.runInNewContext(extract(), context);
  return { context, state, rows: () => sheet ? sheet.rows() : null };
}
const basePayload = { nombre: "Rúbrica de aula", nivelEducativo: "Básica", areaAcademica: "AREA-A", criterios: [{ id: "C1" }], escala: { Excelente: 4 } };
const existing = [headers, ["R-1","Anterior","Básica","AREA-A","[]","{}","Activa","USER-OLD","2026-01-01","2026-01-02"]];
test("crea rúbrica solo en área autorizada y usa el actor verificado", () => {
  const h = harness({ sheet: null });
  const result = h.context.saveSupervisionRubric(basePayload);
  assert.equal(result.status, "success");
  assert.equal(h.rows().length, 2);
  assert.equal(h.rows()[1][7], "USER-1");
  assert.equal(h.rows()[1][3], "AREA-A");
  assert.equal(h.state.creates, 1);
  assert.equal(h.state.releases, 1);
});
test("deniega área ajena antes de crear hoja", () => {
  const h = harness({ sheet: null });
  const result = h.context.saveSupervisionRubric({ ...basePayload, areaAcademica: "AREA-B" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOT_FOUND");
  assert.equal(h.state.creates, 0);
  assert.equal(h.rows(), null);
});
test("Coordinador queda limitado a las áreas verificadas", () => {
  const actor = { authorized: true, userId: "COORD-1", role: "Coordinador" };
  const h = harness({ sheet: null, actor, scope: { authorized: true, actor, scopeType: "COORDINATOR", areaIds: new Set(["AREA-A"]) } });
  const result = h.context.saveSupervisionRubric({ ...basePayload, areaAcademica: "AREA-B" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOT_FOUND");
  assert.equal(h.state.creates, 0);
});
test("solo el alcance institucional puede crear una rúbrica General", () => {
  const actor = { authorized: true, userId: "ADMIN-1", role: "Administrador" };
  const h = harness({ sheet: null, actor, scope: { authorized: true, actor, scopeType: "INSTITUTION", areaIds: null } });
  const result = h.context.saveSupervisionRubric({ ...basePayload, areaAcademica: "General" });
  assert.equal(result.status, "success");
  assert.equal(h.rows()[1][3], "General");
});
test("no actualiza una rúbrica cuyo área propietaria está fuera del ámbito", () => {
  const h = harness({ rows: [headers, ["R-1","Anterior","Básica","AREA-B","[]","{}","Activa","USER-OLD","2026-01-01","2026-01-02"]] });
  const result = h.context.saveSupervisionRubric({ ...basePayload, rubricaId: "R-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "NOT_FOUND");
  assert.equal(h.rows()[1][1], "Anterior");
  assert.equal(h.state.writes, 0);
});
test("rechaza IDs de rúbrica duplicados en lugar de modificar una fila arbitraria", () => {
  const h = harness({ rows: [headers, ...existing.slice(1), ...existing.slice(1)] });
  const result = h.context.saveSupervisionRubric({ ...basePayload, rubricaId: "R-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "SUPERVISION_RUBRIC_AMBIGUOUS");
  assert.equal(h.state.writes, 0);
});
test("un ID de actualización inexistente no crea una rúbrica nueva", () => {
  const h = harness({ rows: [headers] });
  const result = h.context.saveSupervisionRubric({ ...basePayload, rubricaId: "MISSING" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "SUPERVISION_RUBRIC_NOT_FOUND");
  assert.equal(h.rows().length, 1);
});
test("falla antes de abrir datos si no hay identidad, permiso o lock", () => {
  const noIdentity = harness({ identity: { authorized: false } });
  assert.equal(noIdentity.context.saveSupervisionRubric(basePayload).code, "VERIFIED_IDENTITY_REQUIRED");
  assert.equal(noIdentity.state.opens, 0);
  const noPermission = harness({ permission: false });
  assert.equal(noPermission.context.saveSupervisionRubric(basePayload).code, "AUTH_PERMISSION_DENIED");
  assert.equal(noPermission.state.opens, 0);
  const locked = harness({ lockAvailable: false });
  assert.equal(locked.context.saveSupervisionRubric(basePayload).code, "SUPERVISION_RUBRIC_LOCK_TIMEOUT");
  assert.equal(locked.state.opens, 0);
});
test("reconcilia append con ACK perdido sin duplicar ni descartar la rúbrica", () => {
  const h = harness({ sheet: null, failAppendAfterWrite: true });
  const result = h.context.saveSupervisionRubric(basePayload);
  assert.equal(result.status, "success");
  assert.equal(h.rows().length, 2);
  assert.equal(h.rows()[1][0], result.rubricaId);
});
test("reconcilia setValues persistido aunque se pierda el ACK", () => {
  const h = harness({ rows: existing, failSetValuesAfterWrite: true });
  const result = h.context.saveSupervisionRubric({ ...basePayload, rubricaId: "R-1" });
  assert.equal(result.status, "success");
  assert.equal(h.rows()[1][1], "Rúbrica de aula");
});
test("compensa un fallo previo a escritura y conserva la fila original", () => {
  const h = harness({ rows: existing, failSetValuesBeforeOnce: true });
  const result = h.context.saveSupervisionRubric({ ...basePayload, rubricaId: "R-1" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "SUPERVISION_RUBRIC_WRITE_FAILED");
  assert.equal(h.rows()[1][1], "Anterior");
});
test("informa si el registro de auditoría posterior no se pudo confirmar", () => {
  const h = harness({ sheet: null, logFails: true });
  const result = h.context.saveSupervisionRubric(basePayload);
  assert.equal(result.status, "success");
  assert.equal(result.auditCompletionRecorded, false);
});
