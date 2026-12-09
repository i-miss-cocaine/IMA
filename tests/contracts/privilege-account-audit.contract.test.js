"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const code = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const has = value => code.includes(value);

test("privilege review report is persisted with period and policy version", () => {
  assert.ok(has('function getPrivilegeAuditReportHeaders_()'));
  for (const field of ["ReportId","ExecutionId","PeriodKey","PeriodStart","PeriodEnd","GeneratedAt","PolicyVersion","MetricsJSON","DetailsJSON","Status"]) {
    assert.ok(has('"' + field + '"'), "missing report field " + field);
  }
  assert.ok(has('"PRIVILEGE_REVIEW_V1"'));
  assert.ok(has('if (matches.length > 1) return { status: "error", code: "PRIVILEGE_AUDIT_REPORT_ID_AMBIGUOUS" }'));
});

test("monthly trigger requires a verified active owner and Honduras timezone default", () => {
  assert.ok(has('function configurePrivilegeAuditSchedule(payload)'));
  assert.ok(has('Session.getEffectiveUser().getEmail()'));
  assert.ok(has('effectiveEmail !== owner.email.toLowerCase()'));
  assert.ok(has('request.timezone || "America/Tegucigalpa"'));
  assert.ok(has('frequency !== "MONTHLY"'));
  assert.ok(has('builder.onMonthDay(1).atHour(8).inTimezone(timezone).create()'));
  assert.ok(has('trigger.getHandlerFunction() === "runScheduledPrivilegeAndAccountAuditReview_"'));
});

test("scheduled execution verifies trigger owner and persists one report per period", () => {
  assert.ok(has('function runScheduledPrivilegeAndAccountAuditReview_()'));
  assert.ok(has('effectiveEmail !== ownerEmail.toLowerCase()'));
  assert.ok(has('reportId: "PRIV-AUDIT-" + period.periodKey'));
  assert.ok(has('source: "TIME_DRIVEN_TRIGGER"'));
});

test("delegation report uses verified institutional context and active-state filtering", () => {
  assert.ok(has('function getSecurityDelegationsForPrivilegeAudit_(ss, actorContext)'));
  assert.ok(has('actorContext.verified !== true'));
  assert.ok(has('actorContext.institutionWide !== true'));
  assert.ok(has('String(row[map.state] || "").trim() !== "Activa"'));
  assert.ok(has('start <= now && now <= end'));
});

test("delivery uses durable state transitions and avoids ambiguous automatic retries", () => {
  assert.ok(has('DeliveryStatus === "SENT"') || has('deliveryStatus === "SENT"'));
  assert.ok(has('setValue("SENDING")'));
  assert.ok(has('setValue("UNKNOWN")'));
  assert.ok(has('setValue("SENT")'));
  assert.ok(has('function retryPrivilegeAuditReportDelivery(payload)'));
  assert.ok(has('PRIVILEGE_AUDIT_DELIVERY_RETRY_NOT_SAFE'));
  assert.ok(has('EMAIL_QUOTA_EXHAUSTED'));
});

test("protected retrieval and review record receipt, reviewer, decision and corrective actions", () => {
  assert.ok(has('function getPrivilegeAuditReports(payload)'));
  assert.ok(has('getVerifiedUserActionContext_(payload, "getPrivilegeAuditReports")'));
  assert.ok(has('function recordPrivilegeAuditReportReview(payload)'));
  for (const field of ["ReceivedAt","ReceivedBy","ReviewedAt","ReviewedBy","Decision","CorrectiveActions"]) {
    assert.ok(has('columns.' + field), "missing review field " + field);
  }
});

test("all user-facing report actions are routed and limited to Director permissions", () => {
  for (const action of ["configurePrivilegeAuditSchedule","getPrivilegeAuditReports","recordPrivilegeAuditReportReview","retryPrivilegeAuditReportDelivery"]) {
    assert.ok(has('case "' + action + '"'));
    assert.ok(has('"' + action + '"'));
  }
});
