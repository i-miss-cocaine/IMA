"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const SOURCES = {
  USER: fs.readFileSync(path.join(ROOT, "backend/user-service/Code.gs"), "utf8"),
  ACADEMIC: fs.readFileSync(path.join(ROOT, "backend/academic-service/Code.gs"), "utf8"),
  ACCOUNTING: fs.readFileSync(path.join(ROOT, "backend/accounting-service/Code.gs"), "utf8")
};

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /^function\s+[A-Za-z0-9_$]+\s*\(/gm;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}

function makeSheet(rows) {
  const data = rows.map(row => row.slice());
  return {
    getLastRow: () => data.length,
    getLastColumn: () => data[0] ? data[0].length : 0,
    getDataRange: () => ({ getValues: () => data.map(row => row.slice()) }),
    getRange(row, col, rowCount, columnCount) {
      return {
        getValues: () => data.slice(row - 1, row - 1 + (rowCount || 1))
          .map(value => value.slice(col - 1, col - 1 + (columnCount || value.length))),
        setValues(values) {
          for (let i = 0; i < values.length; i++) {
            const target = row - 1 + i;
            while (data.length <= target) data.push([]);
            for (let j = 0; j < values[i].length; j++) data[target][col - 1 + j] = values[i][j];
          }
        }
      };
    },
    appendRow(row) { data.push(row.slice()); },
    deleteRow(row) { data.splice(row - 1, 1); },
    rows: () => data.map(row => row.slice())
  };
}

const LOG_HEADERS = ["ID", "Timestamp", "Servicio", "Función", "Severidad", "CódigoError", "Mensaje", "DatosPayload", "RolUsuario"];
const GRANT_HEADERS = ["InstitutionID", "GrantID", "ResourceType", "ResourceID", "OwnerDepartmentID", "TargetDepartmentID",
  "AllowedFieldsJSON", "AllowedDocumentIDsJSON", "AuthorizedBy", "AuthorizedAt", "ValidFrom", "ExpiresAt", "Status", "RevokedAt", "RevokedBy"];
const ASSIGNMENT_HEADERS = ["AsignacionAmbitoID", "UserID", "RoleID", "ScopeType", "ScopeValues", "Estado", "CreadoPor",
  "FechaCreacion", "FechaInicio", "FechaFin", "EsSuplente", "SuplenteDeUserID", "InstitutionID", "MembershipID"];

function createHarness(service) {
  const academic = service === "ACADEMIC";
  const resourceType = academic ? "EXPEDIENTE_ESTUDIANTE" : "EXPEDIENTE_LABORAL";
  const ownershipHeaders = academic
    ? ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "CreatedBy", "CreatedAt", "UpdatedAt"]
    : ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"];
  const configHeaders = academic
    ? ["Parametro", "Valor", "Estado", "ActualizadoPor", "ActualizadoEn"]
    : ["Clave", "Valor", "Estado", "ActualizadoPor", "ActualizadoEn"];

  const sheets = {
    ResourceOwnership: makeSheet([ownershipHeaders,
      ["OWN-1", "INST-1", resourceType, "EXP-1", "DEP-A", "ACTIVE", "OWNER", "2026-01-01", "2026-01-01"]]),
    ConfiguracionInstitucional: makeSheet([configHeaders]),
    AsignacionesAmbitosRoles: makeSheet([ASSIGNMENT_HEADERS,
      ["ASG-1", "USER-X", "Director", "DEPARTAMENTO", '["DEP-B"]', "ACTIVO", "ADMIN", "2026-01-01", "", "", false, "", "INST-1", "MEM-X"]]),
    LogsSistema: makeSheet([LOG_HEADERS])
  };

  if (academic) {
    sheets.ExpedientesEstudiantes = makeSheet([["ExpedienteID", "UserID"], ["EXP-1", "STUDENT-OWNER"]]);
    sheets.DocumentosEstudiante = makeSheet([
      ["DocumentoID", "ExpedienteID", "SolicitudID", "TipoDocumento", "NombreArchivo", "DriveFileId", "DriveUrl",
        "FechaRecepcion", "FechaVencimiento", "EstadoRevision", "SubidoPor", "ValidadoPor", "Observaciones",
        "VersionDocumento", "SHA256", "HashLegacy", "ImportBatchID", "DocumentoReferenciaID", "Sensibilidad"],
      ["DOC-1", "EXP-1", "SOL-1", "Acta", "Acta privada.pdf", "FILE-PRIVATE", "https://drive.invalid/private",
        "2026-01-01", "2026-02-01", "Validado", "OWNER", "VALIDATOR", "Nota privada", "1", "", "", "", "", "CONFIDENCIAL"]
    ]);
  } else {
    sheets.ExpedientesLaborales = makeSheet([["ExpedienteID", "UserId"], ["EXP-1", "EMPLOYEE-OWNER"]]);
    sheets.DocumentosLaborales = makeSheet([
      ["DocumentoID", "ExpedienteID", "CategoriaDoc", "TituloDocumento", "ArchivoUrl", "FechaCarga", "CargadoPor",
        "EstadoVisibilidad", "Observaciones"],
      ["DOC-1", "EXP-1", "Contrato", "Contrato privado", "FILE-PRIVATE", "2026-01-01", "OWNER", "Privado", "Nota privada"]
    ]);
  }

  const adminActor = { authorized: true, userId: "ADMIN-1", role: "Director", institutionId: "INST-1", membershipId: "MEM-ADMIN" };
  const readerActor = { authorized: true, userId: "READER-1", role: "Director", institutionId: "INST-1", membershipId: "MEM-READER" };
  const adminScope = academic
    ? { authorized: true, valid: true, userId: adminActor.userId, role: adminActor.role, institutionId: "INST-1", membershipId: "MEM-ADMIN", institutionWide: true, departmentIds: ["DEP-A", "DEP-B"] }
    : { authorized: true, valid: true, userId: adminActor.userId, role: adminActor.role, institutionId: "INST-1", membershipId: "MEM-ADMIN", institutionWide: true, departmentIds: ["DEP-A", "DEP-B"] };
  const readerScope = { authorized: true, valid: true, userId: readerActor.userId, role: readerActor.role, institutionId: "INST-1",
    membershipId: "MEM-READER", institutionWide: false, departmentIds: ["DEP-B"], activeDepartmentId: "DEP-B" };
  const actorFor = payload => String(payload && payload.sessionToken || "") === "ADMIN" ? adminActor : readerActor;
  const scopeFor = payload => String(payload && payload.sessionToken || "") === "ADMIN" ? adminScope : readerScope;
  let uuidSequence = 0;
  const state = { lockAttempts: 0, lockReleases: 0, spreadsheetOpens: 0, permissionChecks: 0, documentPermissionChecks: 0, logs: [], handlerResults: [], handlerErrors: [] };

  const context = {
    SPREADSHEET_ID: "SS-1",
    apiResponseCorrelationId_: () => "CORR-REFERENCE-E2E",
    textResponse: value => ({ content: JSON.stringify(value) }),
    sanitizePayloadForLog: () => "[sanitized]",
    logStructuredEvent: function(){ state.logs.push(Array.from(arguments)); },
    clearRequestAuthorizationContext_(payload) {
      if (!payload || typeof payload !== "object") return;
      ["_verifiedUserId", "_verifiedRole", "_verifiedMembershipId", "_verifiedInstitutionId",
        "_imaVerifiedAcademicIdentity", "_imaVerifiedDepartmentScope", "__imaVerifiedAccountingIdentity"].forEach(key => delete payload[key]);
    },
    validateRolePermission(action, payload, request) {
      const input = request && typeof request === "object" ? request : payload && typeof payload === "object" ? payload : null;
      const actor = action && typeof action === "object" && action.authorized === true ? action : actorFor(input);
      if (input) {
        input._verifiedUserId = actor.userId;
        input._verifiedRole = actor.role;
        if (academic) {
          input._imaVerifiedAcademicIdentity = { actor };
          input._imaVerifiedDepartmentScope = { scope: scopeFor(input) };
        }
      }
      return { authorized: true, role: actor.role };
    },
    getVerifiedAcademicIdentity_: payload => actorFor(payload),
    getVerifiedAcademicDepartmentScope_: payload => scopeFor(payload),
    getVerifiedAccountingIdentity_: payload => actorFor(payload),
    getVerifiedAccountingDepartmentScope_: payload => scopeFor(payload),
    getRequestPermissionAction_: action => action,
    getCachedRequestAuthorization_: () => null,
    getDynamicPermissionsForRole: () => { state.permissionChecks++; return true; },
    assertDocumentOperationPermission_: () => { state.documentPermissionChecks++; return { authorized: true, decision: { source: "E2E_FIXTURE" } }; },
    assertStudentRequestScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    assertEmployeeExpedienteScopeAccess_: () => ({ authorized: false, code: "RESOURCE_SCOPE_DENIED" }),
    LockService: { getScriptLock: () => ({
      tryLock: () => { state.lockAttempts++; return true; },
      releaseLock: () => { state.lockReleases++; }
    }) },
    SpreadsheetApp: { openById: () => { state.spreadsheetOpens++; return ss; } },
    Utilities: { getUuid: () => "E2E-GRANT-" + (++uuidSequence) },
    ACADEMIC_RESOURCE_OWNERSHIP_HEADERS_: ownershipHeaders,
    sheets,
    state
  };
  const ss = {
    getSheetByName: name => sheets[name] || null,
    insertSheet(name) {
      const headers = name === "DepartmentReferenceGrants" ? GRANT_HEADERS
        : name === "LogsSistema" ? LOG_HEADERS : [];
      sheets[name] = makeSheet(headers.length ? [headers] : []);
      return sheets[name];
    }
  };
  context.SpreadsheetApp.openById = () => { state.spreadsheetOpens++; return ss; };

  const source = SOURCES[service];
  const marker = source.indexOf("const LOCAL_DEPARTMENT_REFERENCE_POLICY_KEY_");
  assert.notEqual(marker, -1, "Falta el bloque local de referencias en " + service);
  const consumerName = academic ? "getStudentDocuments" : "getEmployeeDocuments";
  const ownershipConstant = academic
    ? "const ACADEMIC_RESOURCE_OWNERSHIP_HEADERS_ = " + JSON.stringify(ownershipHeaders) + ";\n"
    : "";
  const authorizationName = academic ? "authorizeAcademicDepartmentReferenceRead_" : "authorizeAccountingDepartmentReferenceRead_";
  const code = source.slice(marker) + "\n" + extractFunction(source, authorizationName) + "\n" + extractFunction(source, consumerName) + "\n" + extractFunction(source, "doPost");
  vm.runInNewContext(code, context, { timeout: 3000 });
  const originalAudit = context.appendLocalDepartmentReferenceAuditEvent_;
  state.auditErrors = [];
  context.appendLocalDepartmentReferenceAuditEvent_ = function() {
    try { return originalAudit.apply(this, arguments); }
    catch (error) { state.auditErrors.push(String(error && error.message || error)); throw error; }
  };
  const originalConsumer = context[consumerName];
  context[consumerName] = function() {
    try {
      const result = originalConsumer.apply(this, arguments);
      state.handlerResults.push(result);
      return result;
    } catch (error) {
      state.handlerErrors.push(String(error && (error.stack || error.message) || error));
      throw error;
    }
  };
  return { context, state, sheets, actorFor, scopeFor, academic };
}

function callEndpoint(harness, action, payload) {
  const output = harness.context.doPost({
    postData: { contents: JSON.stringify({ action, payload: Object.assign({ sessionToken: "ADMIN" }, payload || {}) }) }
  });
  return output && typeof output.content === "string" ? JSON.parse(output.content) : output;
}

for (const service of ["ACADEMIC", "ACCOUNTING"]) {
  test(service + " completa grant → metadata autorizada → revoke → lectura denegada por doPost", () => {
    const h = createHarness(service);
    const academic = service === "ACADEMIC";
    const resourceType = academic ? "EXPEDIENTE_ESTUDIANTE" : "EXPEDIENTE_LABORAL";
    const allowedFields = academic ? ["tipoDocumento", "fechaRecepcion", "estadoRevision"] : ["categoriaDoc", "fechaCarga", "estadoVisibilidad"];
    const readAction = academic ? "getStudentDocuments" : "getEmployeeDocuments";
    const readPayload = academic
      ? { sessionToken: "READER", expedienteId: "EXP-1", referenceRequestedFields: allowedFields, referenceDocumentIds: ["DOC-1"] }
      : { sessionToken: "READER", expedienteId: "EXP-1", referenceRequestedFields: allowedFields, referenceDocumentIds: ["DOC-1"] };

    const policy = callEndpoint(h, "setDepartmentReferencePolicy", {
      value: "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL"
    });
    assert.equal(policy.status, "success", service + " policy: " + JSON.stringify(policy));

    const created = callEndpoint(h, "createDepartmentReferenceGrant", {
      resourceType, resourceId: "EXP-1", targetDepartmentId: "DEP-B",
      allowedFields, allowedDocumentIds: ["DOC-1"],
      validFrom: "2026-01-01T00:00:00.000Z", expiresAt: "2027-01-01T00:00:00.000Z"
    });
    assert.equal(created.status, "success", service + " create: " + JSON.stringify(created) + " auditErrors=" + JSON.stringify(h.state.auditErrors));
    assert.equal(created.grantStatus, "ACTIVE");

    const beforeRevoke = callEndpoint(h, readAction, readPayload);
    assert.equal(beforeRevoke.status, "success", service + " read: " + JSON.stringify(beforeRevoke) + " logs=" + JSON.stringify(h.state.logs) + " handlerResults=" + JSON.stringify(h.state.handlerResults) + " handlerErrors=" + JSON.stringify(h.state.handlerErrors));
    assert.equal(beforeRevoke.referenceOnly, true);
    const documents = academic ? beforeRevoke.documents : beforeRevoke.documentos;
    assert.equal(documents.length, 1);
    assert.equal(documents[0].documentoId, "DOC-1");
    if (academic) {
      assert.deepEqual(Object.keys(documents[0]).sort(), ["documentoId", "estadoRevision", "fechaRecepcion", "tipoDocumento"].sort());
    } else {
      assert.deepEqual(Object.keys(documents[0]).sort(), ["documentoId", "categoriaDoc", "fechaCarga", "estadoVisibilidad"].sort());
    }
    assert.equal(JSON.stringify(beforeRevoke).includes("Acta privada.pdf"), false);
    assert.equal(JSON.stringify(beforeRevoke).includes("Contrato privado"), false);
    assert.equal(JSON.stringify(beforeRevoke).includes("FILE-PRIVATE"), false);
    assert.equal(JSON.stringify(beforeRevoke).includes("Nota privada"), false);

    const revoked = callEndpoint(h, "revokeDepartmentReferenceGrant", { grantId: created.grantId });
    assert.equal(revoked.status, "success", service + " revoke: " + JSON.stringify(revoked));
    assert.equal(revoked.grantStatus, "REVOKED");

    const afterRevoke = callEndpoint(h, readAction, readPayload);
    assert.equal(afterRevoke.status, "error");
    assert.ok(["RESOURCE_SCOPE_DENIED", "RESOURCE_NOT_FOUND"].includes(afterRevoke.code), service + " after revoke: " + JSON.stringify(afterRevoke));
    assert.equal(JSON.stringify(afterRevoke).includes("DOC-1"), false);
    assert.equal(h.sheets.DepartmentReferenceGrants.rows()[1][12], "REVOKED");
    assert.ok(h.state.lockReleases > 0);
    assert.ok(h.state.documentPermissionChecks > 0);
  });
}


function createUserHarness() {
  const source = SOURCES.USER;
  const ownershipDeclaration = source.match(/^const RESOURCE_OWNERSHIP_HEADERS_ = .*;$/m);
  assert.ok(ownershipDeclaration, "USER debe declarar el esquema canónico ResourceOwnership");
  const policyHeaders = ["InstitutionID", "ConfigKey", "ConfigValue", "UpdatedBy", "UpdatedAt"];
  const grantHeaders = ["InstitutionID", "GrantID", "ResourceType", "ResourceID", "OwnerDepartmentID", "TargetDepartmentID",
    "AllowedFieldsJSON", "AllowedDocumentIDsJSON", "AuthorizedBy", "AuthorizedAt", "ValidFrom", "ExpiresAt", "Status", "RevokedAt", "RevokedBy"];
  const assignmentHeaders = ["AsignacionAmbitoID", "UserID", "RoleID", "ScopeType", "ScopeValues", "Estado", "CreadoPor",
    "FechaCreacion", "FechaInicio", "FechaFin", "EsSuplente", "SuplenteDeUserID", "InstitutionID", "MembershipID"];
  const sheets = {
    ResourceOwnership: makeSheet([["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status",
      "RegisteredBy", "CreatedAt", "UpdatedAt"], ["OWN-1", "INST-1", "EXPEDIENTE_ESTUDIANTE", "EXP-1", "DEP-A", "ACTIVE", "OWNER", "2026-01-01", "2026-01-01"]]),
    ConfiguracionInstitucional: makeSheet([policyHeaders,
      ["INST-1", "POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL", "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL", "ADMIN", "2026-01-01"]]),
    AsignacionesAmbitosRoles: makeSheet([assignmentHeaders,
      ["ASG-1", "USER-X", "Director", "DEPARTAMENTO", '["DEP-B"]', "ACTIVO", "ADMIN", "2026-01-01", "", "", false, "", "INST-1", "MEM-X"]]),
    LogsSistema: makeSheet([LOG_HEADERS])
  };
  let uuidSequence = 0;
  const ss = {
    getSheetByName: name => sheets[name] || null,
    insertSheet(name) {
      const headers = name === "DepartmentReferenceGrants" ? grantHeaders
        : name === "LogsSistema" ? LOG_HEADERS : [];
      sheets[name] = makeSheet(headers.length ? [headers] : []);
      return sheets[name];
    }
  };
  const actorFor = payload => String(payload && payload.sessionToken || "") === "ADMIN"
    ? { userId: "ADMIN-1", role: "Director", membershipId: "MEM-ADMIN", institutionId: "INST-1" }
    : { userId: "READER-1", role: "Director", membershipId: "MEM-READER", institutionId: "INST-1" };
  const scopeFor = payload => {
    const actor = actorFor(payload);
    const admin = actor.userId === "ADMIN-1";
    return {
      status: "success", authorized: true, userId: actor.userId, role: actor.role,
      membershipId: actor.membershipId, institutionId: "INST-1",
      institutionWide: admin, activeDepartmentId: admin ? "DEP-A" : "DEP-B",
      departmentIds: admin ? ["DEP-A", "DEP-B"] : ["DEP-B"],
      scopes: admin ? [{ scopeType: "INSTITUCION", scopeValues: ["INST-1"] }] : [{ scopeType: "DEPARTAMENTO", scopeValues: ["DEP-B"] }]
    };
  };
  const context = {
    SPREADSHEET_ID: "SS-USER",
    RESOURCE_OWNERSHIP_HEADERS_: ["OwnershipID", "InstitutionID", "ResourceType", "ResourceID", "DepartmentID", "Status", "RegisteredBy", "CreatedAt", "UpdatedAt"],
    DEPARTMENT_REFERENCE_POLICY_KEY_: "POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL",
    DEPARTMENT_REFERENCE_POLICY_STRICT_: "BLOQUEO_TOTAL_CROSS_DEPARTAMENTO",
    DEPARTMENT_REFERENCE_POLICY_READ_ONLY_: "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL",
    DEPARTMENT_REFERENCE_POLICY_HEADERS_: policyHeaders,
    DEPARTMENT_REFERENCE_GRANT_SHEET_: "DepartmentReferenceGrants",
    DEPARTMENT_REFERENCE_GRANT_HEADERS_: grantHeaders,
    DEPARTMENT_REFERENCE_GRANT_SCOPE_HEADERS_: assignmentHeaders,
    SpreadsheetApp: { openById: () => ss },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    Utilities: { getUuid: () => "USER-E2E-" + (++uuidSequence) },
    textResponse: value => ({ content: JSON.stringify(value) }),
    sanitizePayloadForLog: () => "[sanitized]",
    logStructuredEvent: function(){ state.logs.push(Array.from(arguments)); },
    getUserVerifiedRole(payload) {
      const actor = actorFor(payload);
      payload._verifiedUserId = actor.userId;
      payload._verifiedRole = actor.role;
      payload._verifiedClaims = actor;
      payload.__identityVerified = true;
      return actor.role;
    },
    validateRolePermission(action, payload) {
      const role = context.getUserVerifiedRole(payload);
      return { authorized: true, role, userId: payload._verifiedUserId };
    },
    getDynamicPermissionsForRole: () => true,
    getUserContextScope: payload => scopeFor(payload),
    checkAndRegisterIdempotencyKey: () => null,
    getIdempotencyPayloadSignature: () => "E2E-SIGNATURE",
    ss,
    sheets
  };
  const declarations = [
    ownershipDeclaration[0],
    'const DEPARTMENT_REFERENCE_POLICY_KEY_ = "POLITICA_ESTRICTA_AISLAMIENTO_DEPARTAMENTAL";',
    'const DEPARTMENT_REFERENCE_POLICY_STRICT_ = "BLOQUEO_TOTAL_CROSS_DEPARTAMENTO";',
    'const DEPARTMENT_REFERENCE_POLICY_READ_ONLY_ = "PERMITIR_REFERENCIA_SOLO_LECTURA_INTERDEPARTAMENTAL";',
    'const DEPARTMENT_REFERENCE_POLICY_HEADERS_ = ["InstitutionID", "ConfigKey", "ConfigValue", "UpdatedBy", "UpdatedAt"];',
    'const DEPARTMENT_REFERENCE_GRANT_SHEET_ = "DepartmentReferenceGrants";',
    'const DEPARTMENT_REFERENCE_GRANT_HEADERS_ = ["InstitutionID", "GrantID", "ResourceType", "ResourceID", "OwnerDepartmentID", "TargetDepartmentID", "AllowedFieldsJSON", "AllowedDocumentIDsJSON", "AuthorizedBy", "AuthorizedAt", "ValidFrom", "ExpiresAt", "Status", "RevokedAt", "RevokedBy"];',
    'const DEPARTMENT_REFERENCE_GRANT_SCOPE_HEADERS_ = ["AsignacionAmbitoID", "UserID", "RoleID", "ScopeType", "ScopeValues", "Estado", "CreadoPor", "FechaCreacion", "FechaInicio", "FechaFin", "EsSuplente", "SuplenteDeUserID", "InstitutionID", "MembershipID"];'
  ].join("\n");
  const names = ["getDepartmentReferencePolicy_", "ensureDepartmentReferencePolicySheet_", "appendDepartmentReferenceAuditEvent_",
    "ensureDepartmentReferenceGrantsSheet_", "parseDepartmentReferenceAllowlist_", "isDepartmentReferenceTargetActive_",
    "getDepartmentReferenceOwner_", "requireDepartmentReferenceGrantAdmin_", "createDepartmentReferenceGrant",
    "getDepartmentReferenceGrants", "revokeDepartmentReferenceGrant", "authorizeDepartmentReferenceRead",
    "evaluateDepartmentReferenceAccess_", "doPost"];
  vm.runInNewContext(declarations + "\n" + names.map(name => extractFunction(source, name)).join("\n"), context, { timeout: 3000 });
  return { context, sheets };
}

test("USER completa grant → autorización de metadata → revoke → autorización denegada por doPost", () => {
  const h = createUserHarness();
  const call = (action, payload) => {
    const output = h.context.doPost({ postData: { contents: JSON.stringify({ action, payload: Object.assign({ sessionToken: "ADMIN" }, payload || {}) }) } });
    return output && typeof output.content === "string" ? JSON.parse(output.content) : output;
  };
  const created = call("createDepartmentReferenceGrant", {
    resourceType: "EXPEDIENTE_ESTUDIANTE", resourceId: "EXP-1", targetDepartmentId: "DEP-B",
    allowedFields: ["tipoDocumento"], allowedDocumentIds: ["DOC-1"],
    validFrom: "2026-01-01T00:00:00.000Z", expiresAt: "2027-01-01T00:00:00.000Z"
  });
  assert.equal(created.status, "success", JSON.stringify(created));
  const allowed = call("authorizeDepartmentReferenceRead", {
    sessionToken: "READER", resourceType: "EXPEDIENTE_ESTUDIANTE", resourceId: "EXP-1",
    requestedFields: ["tipoDocumento"], requestedDocumentIds: ["DOC-1"]
  });
  assert.equal(allowed.status, "success", JSON.stringify(allowed));
  assert.equal(allowed.authorized, true);
  assert.deepEqual(allowed.approvedFields, ["tipoDocumento"]);
  assert.deepEqual(allowed.approvedDocumentIds, ["DOC-1"]);
  const revoked = call("revokeDepartmentReferenceGrant", { grantId: created.grantId });
  assert.equal(revoked.status, "success", JSON.stringify(revoked));
  assert.equal(revoked.grantStatus, "REVOKED");
  const denied = call("authorizeDepartmentReferenceRead", {
    sessionToken: "READER", resourceType: "EXPEDIENTE_ESTUDIANTE", resourceId: "EXP-1",
    requestedFields: ["tipoDocumento"], requestedDocumentIds: ["DOC-1"]
  });
  assert.equal(denied.status, "error");
  assert.equal(denied.authorized, false);
  assert.equal(h.sheets.DepartmentReferenceGrants.rows()[1][12], "REVOKED");
});
