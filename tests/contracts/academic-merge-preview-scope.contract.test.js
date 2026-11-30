"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8");
function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

test("la vista previa de fusión reutiliza sesión verificada y resuelve ambos expedientes por ID", () => {
  const calls = [];
  const context = {
    getStudentFile(request) {
      calls.push(request);
      if (request.sessionToken !== "SIGNED-SESSION") return { status: "error", code: "VERIFIED_IDENTITY_REQUIRED" };
      if (request.expedienteId === "EXP-OTHER") return { status: "error", code: "RESOURCE_SCOPE_DENIED" };
      return { status: "success", studentFile: {
        expedienteId: request.expedienteId, codigoInstitucional: request.expedienteId,
        estadoExpediente: "Activo", fechaNacimiento: "2010-01-01", nacionalidad: "HN",
        direccionResidencia: "Centro", enrollments: [], documents: [], guardians: []
      }};
    }
  };
  vm.runInNewContext(extractFunction(source, "getMergePreviewComparison"), context);
  const request = {
    sessionToken: "SIGNED-SESSION", targetExpedienteId: "EXP-A", sourceExpedienteId: "EXP-B",
    userId: "CLIENT-USER", codigoInstitucional: "CLIENT-CODE"
  };
  const result = context.getMergePreviewComparison(request);
  assert.equal(result.status, "success");
  assert.equal(calls.length, 2);
  assert.deepEqual(calls.map(call => call.expedienteId), ["EXP-A", "EXP-B"]);
  for (const call of calls) {
    assert.equal(call.sessionToken, "SIGNED-SESSION");
    assert.equal(call.userId, "");
    assert.equal(call.codigoInstitucional, "");
  }
});

test("la vista previa no devuelve comparación si uno de los expedientes está fuera del ámbito", () => {
  const context = {
    getStudentFile(request) {
      return request.expedienteId === "EXP-OTHER"
        ? { status: "error", code: "RESOURCE_SCOPE_DENIED" }
        : { status: "success", studentFile: { expedienteId: request.expedienteId, enrollments: [], documents: [], guardians: [] } };
    }
  };
  vm.runInNewContext(extractFunction(source, "getMergePreviewComparison"), context);
  assert.throws(() => context.getMergePreviewComparison({
    sessionToken: "SIGNED-SESSION", targetExpedienteId: "EXP-A", sourceExpedienteId: "EXP-OTHER"
  }), /no pudieron ser recuperados/);
});

test("la vista previa rechaza comparar un expediente consigo mismo", () => {
  const context = { getStudentFile: () => { throw new Error("No debe leer"); } };
  vm.runInNewContext(extractFunction(source, "getMergePreviewComparison"), context);
  assert.throws(() => context.getMergePreviewComparison({
    sessionToken: "SIGNED-SESSION", targetExpedienteId: "EXP-A", sourceExpedienteId: "EXP-A"
  }), /EXPEDIENTE_MERGE_TARGET_MUST_DIFFER/);
});
