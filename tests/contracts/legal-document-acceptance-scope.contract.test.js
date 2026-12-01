const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(text, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp("function\\s+" + escaped + "\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}", "m"));
  assert.ok(match, "No se encontró " + name);
  return match[0];
}

function makeHarness(settings = {}) {
  let headers = settings.headers ? settings.headers.slice() : null;
  const rows = (settings.rows || []).map(row => row.slice());
  const users = settings.users || [["UserID","Nombre"],["STU-1","Estudiante"],["STU-2","Otro"]];
  const sheet = {
    getDataRange: () => ({ getValues: () => headers ? [headers.slice(), ...rows.map(row => row.slice())] : [] }),
    getRange: () => ({ setValues: values => { headers = values[0].slice(); } }),
    appendRow: row => { rows.push(row.slice()); if (appendHook) appendHook(row.slice()); },
    getLastRow: () => headers ? rows.length + 1 : 0
  };
  const usersSheet = { getDataRange: () => ({ getValues: () => users.map(row => row.slice()) }) };
  let acceptanceReads = 0;
  const permissionCalls = [];
  const ss = {
    getSheetByName: name => {
      if (name === "AceptacionesPoliticas") { acceptanceReads++; return sheet; }
      return name === "Users" ? usersSheet : null;
    }
  };
  let uuid = 0, releases = 0, identityVerifications = 0, lockHeld = false, appendHook = null;
  const context = {
    SPREADSHEET_ID: "INST-DB",
    getUserVerifiedRole: payload => {
      if (payload && payload.__identityVerified === true && payload._verifiedUserId) return payload._verifiedRole;
      identityVerifications++;
      payload._verifiedUserId = settings.actorId || "STU-1";
      payload._verifiedInstitutionId = settings.claimedInstitutionId || "INST-1";
      payload._verifiedRole = settings.role || "Estudiante";
      payload._verifiedClaims = {
        userId: payload._verifiedUserId, role: payload._verifiedRole,
        institutionId: payload._verifiedInstitutionId
      };
      payload.__identityVerified = true;
      return payload._verifiedRole;
    },
    getIdentityInstitutionId_: () => "INST-1",
    getInstitutionalDepartmentScope_: () => settings.globalScope || { status: "error", code: "ROLE_SCOPE_NOT_ASSIGNED" },
    getUserContextScope: () => settings.userScope || { status: "error", code: "ROLE_SCOPE_NOT_ASSIGNED" },
    getUserRoleMembershipState_: () => settings.membershipState || { hasRecords: false, memberships: [] },
    validateRolePermission: (action) => { permissionCalls.push(action); return { authorized: settings.permission !== false, code: "ROLE_PERMISSION_DENIED" }; },
    SpreadsheetApp: { openById: () => ss },
    getOrCreateSheet: () => sheet,
    LockService: { getScriptLock: () => ({
      tryLock: () => {
        if (settings.lockAvailable === false || lockHeld) return false;
        lockHeld = true;
        return true;
      },
      releaseLock: () => { lockHeld = false; releases++; }
    }) },
    Utilities: { getUuid: () => "UUID-" + (++uuid) },
    logStructuredEvent: () => {}
  };
  for (const name of [
    "getLegalDocumentVersions",
    "getLegalDocumentAcceptanceAccessContext_",
    "acceptLegalDocument",
    "getLegalDocumentAcceptances",
    "getLegacyDocumentInventoryAccessContext_"
  ]) {
    vm.runInNewContext(extractFunction(source, name), context);
  }
  return {
    context, rows,
    get releases() { return releases; },
    get identityVerifications() { return identityVerifications; },
    get permissionCalls() { return permissionCalls.slice(); },
    get acceptanceReads() { return acceptanceReads; },
    setAppendHook(callback) { appendHook = callback; }
  };
}

test("la aceptación legal usa la identidad autenticada y es idempotente", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante" });
  const payload = { userId: "STU-1", documentId: "DOC-COND-USO", version: "v1.0-2026" };
  const first = h.context.acceptLegalDocument(payload);
  assert.equal(first.status, "success");
  assert.equal(h.rows.length, 1);
  assert.equal(h.rows[0][1], "STU-1");
  assert.equal(h.rows[0][2], "DOC-COND-USO");
  assert.equal(h.rows[0][6], "ACEPTADO");
  const second = h.context.acceptLegalDocument(payload);
  assert.equal(second.status, "success");
  assert.equal(second.idempotent, true);
  assert.equal(h.rows.length, 1);
  assert.equal(h.releases, 2);
});

test("la aceptación legal rechaza suplantación de userId", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante" });
  const result = h.context.acceptLegalDocument({
    userId: "STU-2", documentId: "DOC-COND-USO", version: "v1.0-2026"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "LEGAL_ACCEPTANCE_IDENTITY_MISMATCH");
  assert.equal(h.rows.length, 0);
});

test("la aceptación legal solo admite documentos y versiones de la lista autorizada", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante" });
  assert.equal(h.context.acceptLegalDocument({
    documentId: "DOC-INVENTADO", version: "v1"
  }).code, "LEGAL_DOCUMENT_NOT_ALLOWED");
  assert.equal(h.context.acceptLegalDocument({
    documentId: "DOC-COND-USO", version: "v0.9"
  }).code, "LEGAL_DOCUMENT_VERSION_MISMATCH");
  assert.equal(h.rows.length, 0);
});

test("el historial de aceptación es propio por defecto y bloquea consultas cruzadas departamentales", () => {
  const h = makeHarness({
    actorId: "STAFF-1", role: "Director",
    rows: [["ACEPT-1","STU-2","DOC-COND-USO","v1.0-2026","Estudiante","2026-01-01T00:00:00Z","ACEPTADO"]],
    headers: ["AceptacionID","UserID","DocumentoID","Version","RolUsuario","FechaAceptacion","Estado"],
    globalScope: { status: "success", institutionWide: false, departmentIds: ["DEP-1"] }
  });
  const own = h.context.getLegalDocumentAcceptances({ userId: "STAFF-1" });
  assert.equal(own.status, "success");
  assert.equal(own.acceptances.length, 0);
  const denied = h.context.getLegalDocumentAcceptances({ userId: "STU-2" });
  assert.equal(denied.status, "error");
  assert.equal(denied.code, "LEGAL_ACCEPTANCE_CROSS_USER_SCOPE_DENIED");
});

test("el historial institucional requiere alcance global y verifica que el usuario pertenezca al tenant", () => {
  const h = makeHarness({
    actorId: "ADMIN-1", role: "Administrador",
    rows: [["ACEPT-1","STU-2","DOC-COND-USO","v1.0-2026","Estudiante","2026-01-01T00:00:00Z","ACEPTADO"]],
    headers: ["AceptacionID","UserID","DocumentoID","Version","RolUsuario","FechaAceptacion","Estado"],
    globalScope: { status: "success", institutionWide: true, departmentIds: [] }
  });
  const allowed = h.context.getLegalDocumentAcceptances({ userId: "STU-2" });
  assert.equal(allowed.status, "success");
  assert.equal(allowed.acceptances.length, 1);
  const missing = h.context.getLegalDocumentAcceptances({ userId: "OUTSIDE-TENANT" });
  assert.equal(missing.status, "error");
  assert.equal(missing.code, "LEGAL_ACCEPTANCE_TARGET_USER_UNVERIFIED");
});

test("un reclamo institucional de otro tenant bloquea el historial de aceptación", () => {
  const h = makeHarness({
    actorId: "ADMIN-1", role: "Administrador", claimedInstitutionId: "INST-2",
    globalScope: { status: "success", institutionWide: true, departmentIds: [] }
  });
  const result = h.context.getLegalDocumentAcceptances({ userId: "STU-2" });
  assert.equal(result.status, "error");
  assert.equal(result.code, "ROLE_MEMBERSHIP_INSTITUTION_MISMATCH");
});

test("el inventario documental permite al Administrador institucional sin exigir una asignación departamental individual", () => {
  const h = makeHarness({
    actorId: "ADMIN-1", role: "Administrador",
    globalScope: { status: "success", institutionWide: true, departmentIds: [] },
    userScope: null
  });
  h.context.getUserContextScope = () => { throw new Error("No debe exigir scope departamental individual"); };
  const result = h.context.getLegacyDocumentInventoryAccessContext_({
    _verifiedUserId: "ADMIN-1"
  }, "getLegacyDocumentInventory");
  assert.equal(result.status, "success");
  assert.equal(result.institutionWide, true);
  assert.equal(result.institutionId, "INST-1");
});

test("el inventario documental conserva el filtro por departamentos para roles no globales", () => {
  const h = makeHarness({
    actorId: "DIR-1", role: "Director",
    userScope: { status: "success", authorized: true, userId: "DIR-1", role: "Director",
      institutionId: "INST-1", departmentIds: ["DEP-1"], institutionWide: false }
  });
  const result = h.context.getLegacyDocumentInventoryAccessContext_({
    _verifiedUserId: "DIR-1"
  }, "getLegacyDocumentInventory");
  assert.equal(result.status, "success");
  assert.equal(result.institutionWide, false);
  assert.deepEqual(result.departmentIds, ["DEP-1"]);
});


test("la aceptación legal resuelve la identidad una sola vez por solicitud", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante" });
  const result = h.context.acceptLegalDocument({
    userId: "STU-1", documentId: "DOC-COND-USO", version: "v1.0-2026"
  });
  assert.equal(result.status, "success");
  assert.equal(h.identityVerifications, 1);
});

test("la aceptación legal rechaza concurrencia mientras otra escritura conserva el lock", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante" });
  const payload = { userId: "STU-1", documentId: "DOC-COND-USO", version: "v1.0-2026" };
  let concurrentResult = null;
  h.setAppendHook(() => {
    concurrentResult = h.context.acceptLegalDocument({ ...payload });
  });
  const first = h.context.acceptLegalDocument({ ...payload });
  assert.equal(first.status, "success");
  assert.equal(concurrentResult.code, "LEGAL_ACCEPTANCE_CONCURRENCY_LOCKED");
  assert.equal(h.rows.length, 1);
  assert.equal(h.releases, 1);
});

test("la aceptación legal no escribe ni libera un lock que no pudo adquirir", () => {
  const h = makeHarness({ actorId: "STU-1", role: "Estudiante", lockAvailable: false });
  const result = h.context.acceptLegalDocument({
    userId: "STU-1", documentId: "DOC-COND-USO", version: "v1.0-2026"
  });
  assert.equal(result.status, "error");
  assert.equal(result.code, "LEGAL_ACCEPTANCE_CONCURRENCY_LOCKED");
  assert.equal(h.rows.length, 0);
  assert.equal(h.releases, 0);
});


test("el historial de aceptación cross-user exige permiso dinámico antes de leer aceptaciones",()=>{
 const h=makeHarness({
  actorId:"ADMIN-1",role:"Administrador",permission:false,
  rows:[["ACEPT-1","STU-2","DOC-COND-USO","v1.0-2026","Estudiante","2026-01-01T00:00:00Z","ACEPTADO"]],
  headers:["AceptacionID","UserID","DocumentoID","Version","RolUsuario","FechaAceptacion","Estado"],
  globalScope:{status:"success",institutionWide:true,departmentIds:[]}
 });
 const result=h.context.getLegalDocumentAcceptances({userId:"STU-2"});
 assert.equal(result.status,"error");
 assert.equal(result.code,"LEGAL_ACCEPTANCE_CROSS_USER_SCOPE_DENIED");
 assert.deepEqual(h.permissionCalls,["getLegalDocumentAcceptances"]);
 assert.equal(h.acceptanceReads,0);
});
test("el historial propio de aceptación conserva el autoservicio sin permiso institucional cross-user",()=>{
 const h=makeHarness({
  actorId:"STU-1",role:"Estudiante",permission:false,
  rows:[["ACEPT-1","STU-1","DOC-COND-USO","v1.0-2026","Estudiante","2026-01-01T00:00:00Z","ACEPTADO"]],
  headers:["AceptacionID","UserID","DocumentoID","Version","RolUsuario","FechaAceptacion","Estado"]
 });
 const result=h.context.getLegalDocumentAcceptances({});
 assert.equal(result.status,"success");
 assert.equal(result.acceptances.length,1);
 assert.deepEqual(h.permissionCalls,[]);
 assert.equal(h.acceptanceReads,1);
});
