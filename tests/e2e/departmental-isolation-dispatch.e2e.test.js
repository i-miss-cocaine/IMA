const assert = require("node:assert/strict");
const { test } = require("node:test");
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

function dispatch(service, action, handlerName, handlerResult) {
  const source = fs.readFileSync(path.join(ROOT, SOURCES[service]), "utf8");
  const doPostSource = extractFunction(source, "doPost");
  const state = { authCalls: 0, handlerCalls: 0, resourceCalls: 0, clearCalls: 0, logCalls: 0 };
  const context = {
    SERVICE_CONTRACT_VERSION: "contract-test",
    apiResponseCorrelationId_: () => "corr-contract-test",
    textResponse: value => value,
    validateRolePermission: () => {
      state.authCalls++;
      return { authorized: false, role: "ROLE_DENIED" };
    },
    clearRequestAuthorizationContext_: () => { state.clearCalls++; },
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
    [handlerName]: () => {
      state.handlerCalls++;
      return handlerResult || { status: "success" };
    }
  };
  vm.runInNewContext(doPostSource, context, { timeout: 1000 });
  const output = context.doPost({
    postData: {
      contents: JSON.stringify({ action, payload: {} })
    }
  });
  return { state, response: unwrap(output) };
}

for (const item of [
  { service: "USER", action: "getStudents", handler: "getStudents" },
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
  });
}

test("ACCOUNTING propaga RESOURCE_SCOPE_DENIED del handler sin ejecutar operaciones adicionales", () => {
  const result = dispatch(
    "ACCOUNTING",
    "getEmployeeDocuments",
    "getEmployeeDocuments",
    { status: "error", code: "RESOURCE_SCOPE_DENIED" }
  );
  assert.equal(result.response.status, "error");
  assert.equal(result.response.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(result.state.authCalls, 0);
  assert.equal(result.state.handlerCalls, 1);
  assert.equal(result.state.resourceCalls, 0);
});
