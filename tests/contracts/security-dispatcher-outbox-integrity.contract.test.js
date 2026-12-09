"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = relative => fs.readFileSync(path.join(__dirname, "../..", relative), "utf8");
const user = read("backend/user-service/Code.gs");
const academic = read("backend/academic-service/Code.gs");
const task = read("backend/task-service/Code.gs");

function actionCatalog(source) {
  const start = source.indexOf("const PERMISSION_MATRIX_ACTION_CATALOG_=");
  const end = source.indexOf(";\n", start);
  assert.ok(start >= 0 && end > start, "permission action catalog must be parseable");
  return JSON.parse(source.slice(start + "const PERMISSION_MATRIX_ACTION_CATALOG_=".length, end));
}

function dispatcherCalls(source) {
  return [...source.matchAll(/case\s+"([^"]+)"\s*:\s*(?:result|response)\s*=\s*([A-Za-z_$][\w$]*)\s*\(\s*payload\s*\)/g)]
    .map(match => ({ action: match[1], handler: match[2] }));
}

test("all direct dispatcher cases in USER, ACADEMIC and TASK have function handlers", () => {
  for (const [service, source] of [["USER", user], ["ACADEMIC", academic], ["TASK", task]]) {
    const missing = dispatcherCalls(source).filter(({ handler }) =>
      !new RegExp("function\\s+" + handler + "\\s*\\(").test(source));
    assert.deepEqual(missing, [], service + " dispatcher has missing handlers");
  }
});

test("security event endpoints require verified identity, institutional scope and bounded roles", () => {
  for (const [name, action] of [
    ["dispatchSecurityEvent", "dispatchSecurityEvent"],
    ["processSecurityEventQueue", "processSecurityEventQueue"],
    ["getSecurityEventsQueue", "getSecurityEventsQueue"],
    ["purgeSecurityCaches", "purgeSecurityCaches"]
  ]) {
    assert.match(user, new RegExp("function\\s+" + name + "\\(payload\\)"));
    assert.match(user, new RegExp('case "' + action + '"'));
    assert.match(user, new RegExp('getVerifiedUserActionContext_\\(payload, "' + action + '"\\)'));
  }
  for (const name of ["processSecurityEventQueue","getSecurityEventsQueue"]) {
    const start = user.indexOf("function " + name + "(payload)");
    const end = user.indexOf("\nfunction ", start + 10);
    const body = user.slice(start, end);
    assert.match(body, /\["Administrador","Director"\]/);
    assert.doesNotMatch(body, /\["Administrador","Desarrollador","Dirección"\]/);
    assert.match(body, /getInstitutionalDepartmentScope_/);
  }
});

test("security event outbox schema and state transitions are durable", () => {
  for (const field of ["EventId","EventType","TargetUserId","AccountState","Status","Attempts","CreatedAt","UpdatedAt","Error"]) {
    assert.ok(user.includes('"' + field + '"'), "missing event field " + field);
  }
  for (const state of ["PREPARED","PENDING","PROCESSING","PROCESSED","FAILED","CANCELLED"]) {
    assert.ok(user.includes('"' + state + '"'), "missing event state " + state);
  }
  assert.match(user, /function prepareSecurityEventLocked_/);
  assert.match(user, /sheet\.appendRow\(\[eventId,eventType/);
  assert.match(user, /SpreadsheetApp\.flush\(\);\s*return \{eventId:eventId/);
  assert.match(user, /Date\.now\(\)-processingAt<600000/);
  assert.match(user, /Number\(current\[8\]\|\|0\)>=3/);
});

test("manageAccountState persists PREPARED before changing account state", () => {
  const start = user.indexOf("function manageAccountState(payload)");
  const end = user.indexOf("\n// ---------------------------------------------------------------------------\n// LÓGICA DE USUARIOS", start);
  assert.ok(start >= 0 && end > start);
  const body = user.slice(start, end);
  const prepare = body.indexOf("prepareSecurityEventLocked_(ss");
  const write = body.indexOf("sheet.getRange(idx + 1, 11).setValue(newState)");
  const version = body.indexOf("incrementSecurityVersionLocked_");
  const activate = body.indexOf("activateSecurityEventLocked_(prepared)");
  assert.ok(prepare >= 0 && write > prepare && version > write && activate > version);
});

test("failure before account persistence cancels the prepared event", () => {
  const start = user.indexOf("function manageAccountState(payload)");
  const end = user.indexOf("\n// ---------------------------------------------------------------------------\n// LÓGICA DE USUARIOS", start);
  const body = user.slice(start, end);
  assert.match(body, /if \(!accountWriteApplied\) \{\s*try \{ cancelSecurityEventLocked_\(prepared/);
  assert.match(body, /throw error;/);
});

test("failure after account persistence returns the event correlation instead of an untraceable error", () => {
  const start = user.indexOf("function manageAccountState(payload)");
  const end = user.indexOf("\n// ---------------------------------------------------------------------------\n// LÓGICA DE USUARIOS", start);
  const body = user.slice(start, end);
  assert.match(body, /else \{\s*\/\/ El estado ya se confirmó/);
  assert.match(body, /ACCOUNT_STATE_RESULT_UNKNOWN/);
  assert.match(body, /eventId:prepared\.eventId/);
  assert.match(body, /correlationId:prepared\.eventId/);
  assert.match(body, /eventStatus:"RECONCILIATION_REQUIRED"/);
});
test("prepared events are reconciled against authoritative account state", () => {
  const start = user.indexOf("function processSecurityEventQueue(payload)");
  const end = user.indexOf("\nfunction getSecurityEventsQueue(payload)", start);
  const worker = user.slice(start, end);
  assert.match(worker, /currentStatus==="PREPARED"/);
  assert.match(worker, /PREPARED_EVENT_NOT_CONFIRMED/);
  assert.match(worker, /currentStatus==="PROCESSING"/);
  assert.match(worker, /currentStatus==="FAILED"&&Number\(current\[8\]\|\|0\)>=3/);
  assert.match(worker, /setValues\(\[\["PROCESSING"/);
  assert.match(worker, /setValues\(\[\["FAILED"/);
  assert.match(worker, /setValues\(\[\["PROCESSED"/);
});

test("cache purge is implemented and permissioned in each owning service", () => {
  for (const [service, source] of [["USER", user], ["ACADEMIC", academic], ["TASK", task]]) {
    assert.match(source, /function purgeSecurityCaches\(payload\)/, service + " purge handler missing");
    assert.match(source, /case "purgeSecurityCaches"/, service + " purge route missing");
    assert.ok(source.includes('"purgeSecurityCaches"'), service + " purge permission missing");
  }
});

test("legacy institutional report route is a fail-closed USER compatibility guard", () => {
  assert.match(user, /function generateInstitutionalReport\(payload\)/);
  assert.match(user, /code: "REPORT_SOURCE_SERVICE_REQUIRED"/);
  const catalog = actionCatalog(user);
  assert.ok(catalog.USER.includes("generateInstitutionalReport"));
  assert.ok(!catalog.ACADEMIC.includes("generateInstitutionalReport"));
});

test("unsupported academic archive ZIP action is removed from TASK permissions and dispatch", () => {
  const catalog = actionCatalog(user);
  assert.ok(!catalog.TASK.includes("generateAcademicArchiveZip"));
  assert.doesNotMatch(task, /generateAcademicArchiveZip/);
  assert.doesNotMatch(user, /case "generateAcademicArchiveZip"/);
});

test("account-state and security event actions remain registered in USER permissions", () => {
  const catalog = actionCatalog(user);
  for (const action of ["manageAccountState","dispatchSecurityEvent","processSecurityEventQueue","getSecurityEventsQueue","purgeSecurityCaches","generateInstitutionalReport"]) {
    assert.ok(catalog.USER.includes(action), "missing USER permission catalog action " + action);
  }
});
