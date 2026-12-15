"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function harness(options = {}) {
  const state = { writes: 0, deleted: 0, releases: 0, uuidCalls: 0 };
  const users = [
    ["UserId", "Nombre", "Grado", "Seccion", "Email", "PasswordHash", "Rol", "Telefono",
      "NumeroLista", "PersonaID", "EstadoCuenta", "FechaCreacion", "UltimoAcceso"],
    ["USER-9", "Ana Pérez", "7", "B", "ana@example.edu", "HASH-XYZ", "Profesor",
      "99999999", "12", "PERSONA-9", "Inactiva", "2020-01-01T00:00:00Z", "2020-02-01T00:00:00Z"]
  ];
  const userSheet = {
    getDataRange: () => ({ getValues: () => users.map(row => row.slice()) }),
    getRange: (row, col, count, width) => ({
      getValues: () => {
        if (options.reactivateDuringRead) users[row - 1][10] = "Activa";
        return [users[row - 1].slice()];
      },
      setValues: values => { state.writes++; users[row - 1] = values[0].slice(); }
    })
  };
  const ss = { getSheetByName: name => name === "Usuarios" ? userSheet : null };
  const context = {
    SERVICE_CONTRACT_VERSION: "test", SPREADSHEET_ID: "SS-1", ROLE_PERMISSIONS: {},
    getVerifiedUserActionContext_: () => ({ authorized: true,
      request: { confirmed: true, confirmationCode: "RUN_RETENTION_MAINTENANCE",
        preMaintenanceBackupFileId: "BACKUP-1" }, userId: "ADMIN-1", role: "Administrador" }),
    getInstitutionalDepartmentScope_: () => ({ status: "success", institutionWide: true }),
    validatePreMaintenanceBackup_: () => ({ status: "success", fileId: "BACKUP-1",
      fileName: "backup.zip", checksum: "sha256", sheetRowCounts: {} }),
    getRetentionPoliciesData_: () => [{ categoria: "INACTIVE_USERS", diasRetencion: 1,
      accion: "ANONYMIZE", preservacionLegal: false }],
    SpreadsheetApp: { openById: () => ss },
    Utilities: { getUuid: () => { state.uuidCalls++; return "UUID-ANON-1"; } },
    validateRolePermission: () => ({ authorized: true, role: "Administrador" }),
    checkAndRegisterIdempotencyKey: () => null,
    LockService: { getScriptLock: () => ({
      tryLock: () => true, releaseLock: () => { state.releases++; }
    }) },
    logStructuredEvent: () => {},
    textResponse: value => value, sanitizePayloadForLog: () => "safe"
  };
  vm.runInNewContext([extract("doPost"), extract("executeDataRetentionPolicyCheck")].join("\n"),
    context, { timeout: 3000 });
  return { context, state, users };
}
function invoke(h) {
  return h.context.doPost({ postData: { contents: JSON.stringify({
    action: "executeDataRetentionPolicyCheck", payload: { confirmed: true,
      confirmationCode: "RUN_RETENTION_MAINTENANCE", preMaintenanceBackupFileId: "BACKUP-1" }
  }) } });
}

test("la anonimización elimina PII, enlaces personales y hash de contraseña", () => {
  const h = harness();
  const result = invoke(h);
  const row = h.users[1];
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsAnonymized, 1);
  assert.equal(row[1], "Usuario Anonimizado");
  assert.equal(row[2], "");
  assert.equal(row[3], "");
  assert.match(row[4], /^anon_USER-9@example\.invalid$/);
  assert.equal(row[5], "");
  assert.equal(row[7], "");
  assert.equal(row[8], "");
  assert.equal(row[9], "");
  assert.equal(row[6], "Profesor");
  assert.equal(row[10], "Inactiva");
  assert.equal(row[11], "2020-01-01T00:00:00Z");
  assert.equal(row[12], "2020-02-01T00:00:00Z");
  assert.equal(h.state.writes, 1);
  assert.equal(h.state.uuidCalls, 1);
  assert.equal(h.state.releases, 1);
});

test("la revalidación inmediatamente antes de escribir evita anonimizar una cuenta reactivada", () => {
  const h = harness({ reactivateDuringRead: true });
  const result = invoke(h);
  assert.equal(result.status, "success");
  assert.equal(result.metrics.itemsAnonymized, 0);
  assert.equal(h.users[1][10], "Activa");
  assert.equal(h.state.writes, 0);
  assert.equal(h.state.releases, 1);
});

test("la anonimización es idempotente y no vuelve a rotar el identificador ficticio", () => {
  const h = harness();
  const first = invoke(h);
  const email = h.users[1][4];
  const second = invoke(h);
  assert.equal(first.metrics.itemsAnonymized, 1);
  assert.equal(second.metrics.itemsAnonymized, 0);
  assert.equal(h.users[1][4], email);
  assert.equal(h.state.writes, 1);
  assert.equal(h.state.uuidCalls, 1);
});
