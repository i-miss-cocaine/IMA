const test = require("node:test");
// End-to-end de dispatch público con claims de cliente falsificados.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const SOURCES = {
  USER: "backend/user-service/Code.gs",
  ACADEMIC: "backend/academic-service/Code.gs",
  ACCOUNTING: "backend/accounting-service/Code.gs",
  TASK: "backend/task-service/Code.gs",
  EXAM: "backend/exam-service/Code.gs"
};

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "No se encontró " + name);
  const end = source.indexOf("\nfunction ", start + 10);
  return source.slice(start, end < 0 ? source.length : end);
}

function unwrap(output) {
  if (output && typeof output.content === "string") return JSON.parse(output.content);
  if (typeof output === "string") return JSON.parse(output);
  return output;
}

function dispatch(service, action, handlerName, handlerResult, requestPayload) {
  const source = fs.readFileSync(path.join(ROOT, SOURCES[service]), "utf8");
  const doPostSource = extractFunction(source, "doPost");
  const state = { authCalls: 0, authPayload: null, authAction: null, handlerCalls: 0, handlerPayload: null, resourceCalls: 0, clearCalls: 0, logCalls: 0 };
  const context = {
    SERVICE_CONTRACT_VERSION: "contract-test",
    apiResponseCorrelationId_: () => "corr-contract-test",
    textResponse: value => value,
    validateRolePermission: (receivedAction, payload) => {
      state.authCalls++;
      state.authAction = receivedAction;
      state.authPayload = payload;
      return { authorized: false, role: "ROLE_DENIED" };
    },
    clearRequestAuthorizationContext_: payload => {
      state.clearCalls++;
      [
        "__identityVerified", "_verifiedUserId", "_verifiedRole", "_verifiedMembershipId",
        "_verifiedInstitutionId", "_verifiedDepartmentId", "_verifiedSessionId", "_verifiedClaims",
        "_delegatedFrom", "_delegationId", "_executorUserId",
        "_imaVerifiedAcademicIdentity", "_imaVerifiedDepartmentScope",
        "__imaVerifiedAccountingIdentity"
      ].forEach(key => { if (payload && typeof payload === "object") delete payload[key]; });
    },
    logStructuredEvent: () => { state.logCalls++; },
    sanitizePayloadForLog: () => "[payload sanitized]",
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: content => ({ content, setMimeType() { return this; } })
    },
    SpreadsheetApp: {
      openById() { state.resourceCalls++; throw new Error("SpreadsheetApp no debe ejecutarse"); },
      getActiveSpreadsheet() { state.resourceCalls++; throw new Error("SpreadsheetApp no debe ejecutarse"); }
    },
    DriveApp: {
      getFileById() { state.resourceCalls++; throw new Error("DriveApp no debe ejecutarse"); },
      getFolderById() { state.resourceCalls++; throw new Error("DriveApp no debe ejecutarse"); }
    },
    LockService: {
      getScriptLock() { state.resourceCalls++; throw new Error("LockService no debe ejecutarse"); }
    },
    [handlerName]: payload => {
      state.handlerCalls++;
      state.handlerPayload = payload;
      return handlerResult || { status: "success" };
    }
  };
  vm.runInNewContext(doPostSource, context, { timeout: 1000 });
  const output = context.doPost({
    postData: {
      contents: JSON.stringify({ action, payload: Object.assign({
        _verifiedUserId: "VICTIM-USER",
        _verifiedRole: "Administrador",
        _verifiedInstitutionId: "VICTIM-INST",
        _verifiedDepartmentId: "VICTIM-DEP",
        __identityVerified: true,
        _imaVerifiedAcademicIdentity: { actor: { userId: "VICTIM-USER" } },
        _imaVerifiedDepartmentScope: { scope: { departmentId: "VICTIM-DEP" } },
        __imaVerifiedAccountingIdentity: { userId: "VICTIM-USER" },
        expedienteId: "EXP-OTHER",
        departmentId: "VICTIM-DEP",
        searchTerm: "EXP-OTHER"
      }, requestPayload || {}) })
    }
  });
  return { state, response: unwrap(output) };
}

for (const item of [
  { service: "USER", action: "searchGlobalOmnibox", handler: "searchGlobalOmnibox" },
  { service: "ACADEMIC", action: "getStudentDocuments", handler: "getStudentDocuments" },
  { service: "TASK", action: "getStudentTasks", handler: "getStudentTasks" },
  { service: "EXAM", action: "getStudentExams", handler: "getStudentExams" }
]) {
  test(item.service + " rechaza en el router antes de invocar el handler o acceder a recursos", () => {
    const result = dispatch(item.service, item.action, item.handler);
    assert.equal(result.response.status, "error");
    assert.equal(result.response.code, "AUTH_PERMISSION_DENIED");
    assert.equal(result.state.authCalls, 1);
    assert.equal(result.state.handlerCalls, 0);
    assert.equal(result.state.resourceCalls, 0);
    assert.equal(result.state.authAction, item.action);
    assert.equal(result.state.authPayload._verifiedUserId, undefined);
    assert.equal(result.state.authPayload._verifiedRole, undefined);
    assert.equal(result.state.authPayload._verifiedInstitutionId, undefined);
    if (item.service !== "USER") {
      assert.equal(result.state.authPayload._imaVerifiedAcademicIdentity, undefined);
      assert.equal(result.state.authPayload._imaVerifiedDepartmentScope, undefined);
      assert.equal(result.state.authPayload.__imaVerifiedAccountingIdentity, undefined);
    }
    assert.equal(result.state.clearCalls, item.service === "USER" ? 0 : 1);
  });
}

test("ACCOUNTING propaga RESOURCE_SCOPE_DENIED del handler sin ejecutar operaciones adicionales", () => {
  const result = dispatch(
    "ACCOUNTING",
    "getEmployeeDocuments",
    "getEmployeeDocuments",
    { status: "error", code: "RESOURCE_SCOPE_DENIED" },
    { __imaVerifiedAccountingIdentity: { userId: "VICTIM-USER" }, expedienteId: "EXP-OTHER" }
  );
  assert.equal(result.response.status, "error");
  assert.equal(result.response.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(result.state.authCalls, 0);
  assert.equal(result.state.handlerCalls, 1);
  assert.equal(result.state.resourceCalls, 0);
  assert.equal(result.state.handlerPayload.__imaVerifiedAccountingIdentity, undefined);
  assert.equal(result.state.handlerPayload.correlationId, "corr-contract-test");
});
