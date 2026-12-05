"use strict";

// Simula la carrera entre el fast path de caché y la adquisición del lock.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");

function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing function: " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeHarness(checkResults, options) {
  options = options || {};
  const state = { locked: false, lockCalls: 0, releaseCalls: 0, checks: [] };
  const context = {
    SPREADSHEET_ID: "SYNTHETIC-ONLY",
    checkAndRegisterIdempotencyKey(action, payload) {
      state.checks.push({ action, payload, locked: state.locked });
      return checkResults.shift() || null;
    },
    LockService: {
      getScriptLock() {
        return {
          tryLock() {
            state.lockCalls++;
            if (options.lockGranted === false) return false;
            state.locked = true;
            return true;
          },
          releaseLock() {
            state.releaseCalls++;
            state.locked = false;
          }
        };
      }
    },
    SpreadsheetApp: {
      openById() {
        state.openedSpreadsheet = true;
        if (options.throwWhenBusinessStarts) throw new Error("BUSINESS_BODY_REACHED");
        throw new Error("Unexpected spreadsheet access in idempotency test");
      }
    }
  };
  vm.runInNewContext(extractFunction("createAdmissionRequest"), context);
  return { context, state };
}

const payload = {
  nombresAspirante: "Ana",
  apellidosAspirante: "Prueba",
  gradoSolicitado: "7",
  anolectivo: "2026",
  idempotencyToken: "IDEM-LOCK-TEST"
};

test("el fast path devuelve caché antes de adquirir ScriptLock", () => {
  const cached = { status: "success", solicitudId: "ADM-CACHED", cachedIdempotentResult: true };
  const h = makeHarness([cached]);
  const result = h.context.createAdmissionRequest(payload);
  assert.equal(result.solicitudId, "ADM-CACHED");
  assert.equal(h.state.checks.length, 1);
  assert.equal(h.state.lockCalls, 0);
  assert.equal(h.state.releaseCalls, 0);
});

test("revalida la clave bajo lock si otra ejecución terminó durante la espera", () => {
  const cached = { status: "success", solicitudId: "ADM-CACHED", cachedIdempotentResult: true };
  const h = makeHarness([null, cached]);
  const result = h.context.createAdmissionRequest(payload);
  assert.equal(result.solicitudId, "ADM-CACHED");
  assert.equal(h.state.checks.length, 2);
  assert.equal(h.state.checks[0].locked, false);
  assert.equal(h.state.checks[1].locked, true);
  assert.equal(h.state.checks[0].action, "createAdmissionRequest_v2");
  assert.equal(h.state.checks[1].action, "createAdmissionRequest_v2");
  assert.equal(h.state.checks[0].payload, h.state.checks[1].payload);
  assert.equal(h.state.openedSpreadsheet, undefined);
  assert.equal(h.state.releaseCalls, 1);
  assert.equal(h.state.locked, false);
});

test("si el segundo check no encuentra resultado, continúa al cuerpo de negocio bajo lock", () => {
  const h = makeHarness([null, null], { throwWhenBusinessStarts: true });
  assert.throws(() => h.context.createAdmissionRequest(payload), /BUSINESS_BODY_REACHED/);
  assert.equal(h.state.checks.length, 2);
  assert.equal(h.state.checks[1].locked, true);
  assert.equal(h.state.releaseCalls, 1);
  assert.equal(h.state.locked, false);
});

test("el resultado idempotente se guarda antes de liberar el lock", () => {
  const body = extractFunction("createAdmissionRequest");
  assert.ok(body.indexOf("saveIdempotentResult(") > body.indexOf("const lockedCachedResult"));
  assert.ok(body.indexOf("saveIdempotentResult(") < body.lastIndexOf("lock.releaseLock()"));
  assert.equal(body.split("checkAndRegisterIdempotencyKey(").length - 1, 2);
});
