"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const sources = {
  USER: fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8"),
  ACADEMIC: fs.readFileSync(path.join(__dirname, "../../backend/academic-service/Code.gs"), "utf8"),
  ACCOUNTING: fs.readFileSync(path.join(__dirname, "../../backend/accounting-service/Code.gs"), "utf8"),
  TASK: fs.readFileSync(path.join(__dirname, "../../backend/task-service/Code.gs"), "utf8"),
  EXAM: fs.readFileSync(path.join(__dirname, "../../backend/exam-service/Code.gs"), "utf8")
};

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /^function\s+[A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function clearUntrustedContext(payload) {
  [
    "__identityVerified", "_verifiedUserId", "_verifiedRole", "_verifiedMembershipId",
    "_verifiedInstitutionId", "_verifiedDepartmentId", "_verifiedSessionId",
    "_verifiedClaims", "_delegatedFrom", "_delegationId", "_executorUserId",
    "_imaVerifiedAcademicIdentity", "_imaVerifiedDepartmentScope",
    "__imaVerifiedAccountingIdentity"
  ].forEach(key => delete payload[key]);
  return payload;
}

function runEndpoint(service, action, options) {
  options = options || {};
  const state = {
    authCalls: 0,
    authAction: null,
    authPayload: null,
    handlerCalls: 0,
    handlerPayload: null
  };
  const context = {
    apiResponseCorrelationId_: () => "CORR-E2E-153",
    textResponse: value => value,
    logStructuredEvent: () => {},
    sanitizePayloadForLog: () => ({ safe: true }),
    clearRequestAuthorizationContext_: clearUntrustedContext,
    validateRolePermission: (receivedAction, payload) => {
      state.authCalls++;
      state.authAction = receivedAction;
      state.authPayload = payload;
      return { authorized: false, role: "Estudiante", code: "AUTH_PERMISSION_DENIED" };
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: value => ({ text: value, setMimeType() { return this; } })
    }
  };
  Object.assign(context, options.context || {});
  const handlerName = options.handlerName;
  if (handlerName) {
    context[handlerName] = payload => {
      state.handlerCalls++;
      state.handlerPayload = payload;
      return options.handlerResult;
    };
  }
  vm.runInNewContext(extractFunction(sources[service], "doPost"), context);
  const payload = Object.assign({
    _verifiedUserId: "VICTIM-USER",
    _verifiedRole: "Administrador",
    _verifiedInstitutionId: "VICTIM-INST",
    _verifiedDepartmentId: "VICTIM-DEP",
    __identityVerified: true,
    expedienteId: "EXP-OTHER"
  }, options.payload || {});
  const response = context.doPost({
    postData: {
      contents: JSON.stringify({ action, payload })
    }
  });
  if (response && typeof response.text === "string") {
    return { response: JSON.parse(response.text), state };
  }
  return { response, state };
}

for (const entry of [
  ["USER", "getDepartmentReferenceGrants", "getDepartmentReferenceGrants"],
  ["ACADEMIC", "getStudentDocuments", "getStudentDocuments"],
  ["TASK", "getStudentTasks", "getStudentTasks"],
  ["EXAM", "getStudentExams", "getStudentExams"]
]) {
  test(entry[0] + " doPost rechaza petición directa sin permiso antes de ejecutar el handler", () => {
    const result = runEndpoint(entry[0], entry[1], {
      handlerName: entry[2],
      handlerResult: { status: "success" }
    });
    assert.equal(result.response.status, "error");
    assert.equal(result.response.code, "AUTH_PERMISSION_DENIED");
    assert.equal(result.state.authCalls, 1);
    assert.equal(result.state.authAction, entry[1]);
    assert.equal(result.state.handlerCalls, 0);
    assert.equal(result.state.authPayload._verifiedUserId, undefined);
    assert.equal(result.state.authPayload._verifiedRole, undefined);
    assert.equal(result.state.authPayload._verifiedInstitutionId, undefined);
  });
}

test("ACCOUNTING doPost propaga la denegación de ámbito del handler de documentos", () => {
  const result = runEndpoint("ACCOUNTING", "getEmployeeDocuments", {
    handlerName: "getEmployeeDocuments",
    handlerResult: { status: "error", code: "RESOURCE_SCOPE_DENIED" },
    payload: { __imaVerifiedAccountingIdentity: { userId: "VICTIM-USER" } }
  });
  assert.equal(result.response.status, "error");
  assert.equal(result.response.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(result.state.authCalls, 0);
  assert.equal(result.state.handlerCalls, 1);
  assert.equal(result.state.handlerPayload.__imaVerifiedAccountingIdentity, undefined);
  assert.equal(result.state.handlerPayload.correlationId, "CORR-E2E-153");
});
