"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}

const requestHeaders = ["SolicitudAutorizacionID","ActividadOPermiso","EstudianteID","TutorUserID","Detalles","FechaLimite","Estado","FechaRespuesta","RespuestaTutor","Metadata","FechaCreacion","CreadoPor"];
function makeHarness(options) {
  const settings = options || {};
  const rows = (settings.rows || []).map(row => row.slice());
  const adminRows = (settings.adminRows || []).map(row => row.slice());
  const decisionRows = (settings.workflowRows || []).map(row => row.slice());
  const signatureRows = (settings.signatureRows || []).map(row => row.slice());
  const writes = [];
  let auditAppendCalls = 0, integrityCalls = 0;
  const sheet = {
    getDataRange: () => ({ getValues: () => [requestHeaders].concat(rows.map(row => row.slice())) }),
    getLastRow: () => rows.length + 1,
    appendRow: row => { rows.push(row.slice()); writes.push({ type: "append", row: row.slice() }); },
    getRange: (row, column) => ({
      setValue: value => {
        rows[row - 2][column - 1] = value;
        writes.push({ type: "set", row, column, value });
      }
    })
  };
  const userRows = [
    ["UserID","Nombre","Rol","Email","Telefono","Estado","PersonaID","EstadoCuenta"],
    ["STU-1","Estudiante Uno","Estudiante","","","Activa","PERSON-1","Activa"],
    ["STU-2","Estudiante Dos","Estudiante","","","Activa","PERSON-2","Activa"],
    ["TUT-1","Tutor Uno","Padre","","","Activa","PERSON-T1","Activa"],
    ["TUT-2","Tutor Dos","Padre","","","Activa","PERSON-T2","Activa"]
  ];
  const expedienteRows = [
    ["ExpedienteID","PersonaID"],
    ["EXP-1","PERSON-1"],
    ["EXP-2","PERSON-2"]
  ];
  const ownershipRows = [
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE"],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-2","ACTIVE"]
  ].concat(settings.ownershipRows || []);
  const sheets = {
    SolicitudesAutorizacion: sheet,
    Usuarios: { getDataRange: () => ({ getValues: () => userRows }) },
    ExpedientesEstudiantes: { getDataRange: () => ({ getValues: () => expedienteRows }) },
    ResourceOwnership: { getDataRange: () => ({ getValues: () => ownershipRows }) },
    SolicitudesTramites: {
      getDataRange: () => ({ getValues: () => [
        ["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion"],
        ...adminRows.map(row => row.slice())
      ] }),
      getLastColumn: () => 11,
      appendRow: row => { adminRows.push(row.slice()); },
      getRange: (row, column, numRows, numColumns) => ({
        setValue: value => { adminRows[row - 2][column - 1] = value; writes.push({ type: "admin-set", row, column, value }); },
        setValues: values => { adminRows[row - 2] = values[0].slice(); writes.push({ type: "admin-setValues", row, values: values[0].slice() }); }
      })
    },
    RevisionesDecisionesTramite: {
      getDataRange: () => ({ getValues: () => [["DecisionID","SolicitudID","Etapa","RevisorID","Accion","Internas","Publicas","Fecha","x","HashPrevio","HashActual","Original","Motivo","Schema","Rol","Correlation","Source"], ...decisionRows.map(row => row.slice())] }),
      getLastRow: () => decisionRows.length + 1,
      appendRow: row => decisionRows.push(row.slice()),
      deleteRow: row => decisionRows.splice(row - 2, 1)
    },
    FirmasConformidades: {
      getDataRange: () => ({ getValues: () => [["FirmaID","SolicitudID","DocumentoID","FirmanteID","Rol","Tipo","Token","Fecha","IP","DocHash","SigHash","Version","Metodo","Tx"], ...signatureRows.map(row => row.slice())] })
    }
  };
  const ss = { getSheetByName: name => sheets[name] || null };
  let uuidCounter = 0, notificationCalls = 0, lockCalls = 0, attachmentCalls = 0;
  const context = {
    assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SPREADSHEET_ID: "SS-1",
    getUserVerifiedRole: () => settings.role || "NO_ACCESS",
    getIdentityInstitutionId_: () => settings.institutionId || "INST-1",
    SpreadsheetApp: { openById: () => ss, flush: () => {} },
    getOrCreateSheet: (spreadsheet, name) => sheets[name] || sheet,
    assertRecordOwnership: (payload, type, id, operation) => {
      if (typeof settings.ownership === "function") return settings.ownership(payload, type, id, operation);
      if (settings.ownership && settings.ownership[id]) return settings.ownership[id];
      return { authorized: true, institutionId: "INST-1", departmentId: id === "EXP-2" ? "DEP-2" : "DEP-1", resourceType: type, resourceId: id, operation };
    },
    ensureRequestAttachmentIntegritySchema_: () => ({ SolicitudID: 0, UserId: 1, EstudianteID: 2, TipoTramite: 3, Descripcion: 4, AdjuntoUrl: 5, Estado: 6, AsignadoA: 7, ObservacionesAdmin: 8, FechaSolicitud: 9, FechaResolucion: 10 }),
    ensureUserAbsenceRequestSchema_: () => ({ SolicitudID: 0, UserId: 1, EstudianteID: 2, TipoTramite: 3, Descripcion: 4, AdjuntoUrl: 5, Estado: 6, AsignadoA: 7, ObservacionesAdmin: 8, FechaSolicitud: 9, FechaResolucion: 10, JustificacionID: 11, FechaAfectada: 12, Periodo: 13, SesionIDsJSON: 14, SyncEstado: 15, MotivoJustificacion: 16, EvidenciaIDsJSON: 17, AdjuntoSHA256: 18, AdjuntoVersion: 19, AdjuntoSizeBytes: 20, AdjuntoMimeType: 21, AdjuntoFechaRecepcion: 22, AdjuntoIntegridadEstado: 23, FechasAfectadasJSON: 24 }),
    hasExplicitGuardianDomainPermission_: () => true,
    getInstitutionalDepartmentScope_: (payload, role) => settings.departmentScope ||
      (role === "Administrador" ? { status: "success", institutionWide: true, departmentIds: [] } : { status: "error", code: "ROLE_SCOPE_NOT_ASSIGNED" }),
    requestAttachmentHeaderMap_: () => ({}),
    resolveAbsenceReviewExpedienteId_: () => ({ status: "success", expedienteId: "EXP-1" }),
    createPrivateRequestAttachmentWithIntegrity_: () => { attachmentCalls++; return null; },
    getGuardianStudents: payload => {
      const role = settings.role || "NO_ACCESS";
      const guardianId = ["Padre","Tutor","Responsable"].indexOf(role) !== -1
        ? payload._verifiedUserId
        : (payload.userIdResponsable || payload.userId || payload._verifiedUserId);
      const links = (settings.guardianLinks || {})[guardianId] || [];
      return { status: "success", data: links };
    },
    LockService: { getScriptLock: () => ({
      tryLock: () => { lockCalls++; return settings.lockAvailable !== false; },
      releaseLock: () => {},
      waitLock: () => { lockCalls++; if (settings.lockAvailable === false) throw new Error("LOCK_BUSY"); }
    }) },
    Utilities: { getUuid: () => "uuid-" + (++uuidCounter) },
    ensureWorkflowDecisionAuditSchema_: sheet => sheet,
    verifyWorkflowDecisionAuditChain: () => { integrityCalls++; return { cadenaValida: true, totalDecisionesAuditadas: decisionRows.length, inconsistencias: [], advertencias: [] }; },
    appendWorkflowDecisionAuditEvent_: (sheet, row, actorId) => {
      auditAppendCalls++;
      decisionRows.push(row.slice());
      return { rowNumber: decisionRows.length + 1, hashActual: "hash-actual", checkpointBefore: { updatedBy: actorId } };
    },
    saveWorkflowDecisionAuditCheckpoint_: () => {},
    verifyWorkflowDecisionAuditRows_: rows => rows,
    dispatchWorkflowStatusNotification_: () => ({ status: "success" }),
    normalizeWorkflowDecisionAuditDate_: value => new Date(value).toISOString(),
    logStructuredEvent: () => { if (settings.auditFails) throw new Error("AUDIT_DOWN"); },
    sendMultiChannelNotification: () => { notificationCalls++; }
  };
  const names = [
    "resolveAuthorizationRequestStudentScope_",
    "resolveAdministrativeRequestScope_",
    "updateRequestStatus",
    "processWorkflowDecision",
    "getWorkflowHistory",
    "getAuthorizationRequestGuardianLinks_",
    "isAuthorizationRequestGuardianLinked_",
    "resolveVerifiedRequestSubmitter_",
    "getAdministrativeRequests",
    "submitAdministrativeRequest",
    "submitInstitutionalFormRequest",
    "submitStudentAbsenceJustification",
    "submitAuthorizationRequest",
    "getAuthorizationRequests",
    "respondToAuthorizationRequest"
  ];
  vm.runInNewContext(names.map(name => extractFunction(source, name)).join("\n\n"), context);
  return { context, rows, writes, sheet, get notificationCalls() { return notificationCalls; }, get lockCalls() { return lockCalls; }, get attachmentCalls() { return attachmentCalls; }, get auditAppendCalls() { return auditAppendCalls; }, get integrityCalls() { return integrityCalls; }, get adminRows() { return adminRows; }, get decisionRows() { return decisionRows; } };
}

const linkedTutor = {
  "TUT-1": [{ studentUserId: "STU-1", expedienteEstudianteId: "EXP-1" }],
  "TUT-2": [{ studentUserId: "STU-2", expedienteEstudianteId: "EXP-2" }]
};

test("USER no confía en _verifiedRole ni authRole enviados por el cliente", () => {
  const h = makeHarness({ role: "NO_ACCESS" });
  const result = h.context.getAuthorizationRequests({
    _verifiedRole: "Padre", authRole: "Padre", _verifiedUserId: "TUT-1",
    tutorUserId: "TUT-1"
  });
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(result.solicitudes, undefined);
});

test("un tutor no puede ampliar su lectura manipulando tutorUserId ni ver solicitudes de otro estudiante", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [
      ["AUT-1","Excursión","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"],
      ["AUT-2","Permiso","STU-2","TUT-2","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]
    ],
    guardianLinks: linkedTutor
  });
  const result = h.context.getAuthorizationRequests({
    _verifiedUserId: "TUT-1", tutorUserId: "TUT-1", estudianteId: "STU-2"
  });
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.solicitudes, item => item.solicitudAutorizacionId), []);
  const own = h.context.getAuthorizationRequests({ _verifiedUserId: "TUT-1", tutorUserId: "TUT-1" });
  assert.deepEqual(Array.from(own.solicitudes, item => item.solicitudAutorizacionId), ["AUT-1"]);
});

test("el personal solo consulta solicitudes cuyo expediente tiene ownership en su ámbito", () => {
  const h = makeHarness({
    role: "Director",
    rows: [
      ["AUT-1","Excursión","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"],
      ["AUT-2","Permiso","STU-2","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]
    ],
    ownership: {
      "EXP-1": { authorized: true, institutionId: "INST-1", departmentId: "DEP-1" },
      "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" }
    }
  });
  const result = h.context.getAuthorizationRequests({ _verifiedUserId: "DIR-1" });
  assert.deepEqual(Array.from(result.solicitudes, item => item.solicitudAutorizacionId), ["AUT-1"]);
});

test("las lecturas vencidas no mutan filas como efecto lateral", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [["AUT-1","Excursión","STU-1","TODOS","{}","2000-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]],
    guardianLinks: linkedTutor
  });
  const result = h.context.getAuthorizationRequests({ _verifiedUserId: "TUT-1" });
  assert.equal(result.solicitudes[0].estado, "Vencido");
  assert.equal(h.writes.length, 0);
});

test("un tutor no puede responder una solicitud asignada a otro tutor", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [["AUT-1","Excursión","STU-1","TUT-2","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]],
    guardianLinks: linkedTutor
  });
  const result = h.context.respondToAuthorizationRequest({
    _verifiedUserId: "TUT-1", solicitudAutorizacionId: "AUT-1", respuesta: "Aceptado"
  });
  assert.equal(result.code, "AUTH_PERMISSION_DENIED");
  assert.equal(h.rows[0][6], "Pendiente");
  assert.equal(h.writes.length, 0);
});

test("una solicitud TODOS solo puede responderla un tutor con vínculo activo al estudiante", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [["AUT-1","Excursión","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]],
    guardianLinks: { "TUT-2": [{ studentUserId: "STU-2", expedienteEstudianteId: "EXP-2" }] }
  });
  const result = h.context.respondToAuthorizationRequest({
    _verifiedUserId: "TUT-2", solicitudAutorizacionId: "AUT-1", respuesta: "Aceptado"
  });
  assert.equal(result.code, "RESOURCE_NOT_FOUND");
  assert.equal(h.rows[0][6], "Pendiente");
});

test("dos respuestas serializadas no pueden sobrescribir la primera decisión", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [["AUT-1","Excursión","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"]],
    guardianLinks: linkedTutor
  });
  const payload = { _verifiedUserId: "TUT-1", solicitudAutorizacionId: "AUT-1", respuesta: "Aceptado" };
  const first = h.context.respondToAuthorizationRequest(payload);
  const second = h.context.respondToAuthorizationRequest({ ...payload, respuesta: "Rechazado" });
  assert.equal(first.status, "success");
  assert.equal(second.code, "INVALID_STATE");
  assert.equal(h.rows[0][6], "Aceptado");
  assert.equal(h.writes.filter(write => write.column === 7).length, 1);
});

test("la respuesta rechaza IDs de solicitud duplicados sin modificar filas", () => {
  const h = makeHarness({
    role: "Padre",
    rows: [
      ["AUT-1","Excursión","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-01T00:00:00Z","STAFF-1"],
      ["AUT-1","Permiso","STU-1","TODOS","{}","2099-01-01","Pendiente","","","PlataformaWeb","2026-01-02T00:00:00Z","STAFF-1"]
    ],
    guardianLinks: linkedTutor
  });
  const result = h.context.respondToAuthorizationRequest({
    _verifiedUserId: "TUT-1", solicitudAutorizacionId: "AUT-1", respuesta: "Aceptado"
  });
  assert.equal(result.code, "RESOURCE_REFERENCE_AMBIGUOUS");
  assert.equal(h.writes.length, 0);
});

test("una creación no puede asignarse a un tutor sin vínculo activo con el estudiante", () => {
  const h = makeHarness({ role: "Director", guardianLinks: linkedTutor });
  const result = h.context.submitAuthorizationRequest({
    _verifiedUserId: "DIR-1", actividadOPermiso: "Excursión", estudianteId: "STU-1", tutorUserId: "TUT-2"
  });
  assert.equal(result.code, "GUARDIAN_STUDENT_SCOPE_DENIED");
  assert.equal(h.rows.length, 0);
  assert.equal(h.notificationCalls, 0);
});

test("la creación valida ownership, normaliza el estudiante y notifica solo al tutor vinculado", () => {
  const h = makeHarness({ role: "Director", guardianLinks: linkedTutor });
  const result = h.context.submitAuthorizationRequest({
    _verifiedUserId: "DIR-1", actividadOPermiso: "Excursión", estudianteId: "STU-1", tutorUserId: "TUT-1",
    detalles: { destino: "Museo" }, fechaLimite: "2099-01-01"
  });
  assert.equal(result.status, "success");
  assert.equal(h.rows.length, 1);
  assert.equal(h.rows[0][2], "STU-1");
  assert.equal(h.rows[0][3], "TUT-1");
  assert.equal(h.rows[0][11], "DIR-1");
  assert.equal(h.notificationCalls, 1);
});

test("la creación falla cerrada si el lock está ocupado", () => {
  const h = makeHarness({ role: "Director", lockAvailable: false });
  const result = h.context.submitAuthorizationRequest({
    _verifiedUserId: "DIR-1", actividadOPermiso: "Excursión", estudianteId: "STU-1", tutorUserId: "TODOS"
  });
  assert.equal(result.code, "AUTHORIZATION_REQUEST_SERVICE_BUSY");
  assert.equal(h.rows.length, 0);
});

test("el helper rechaza ownership de otro tenant y ownership ambiguo", () => {
  const h = makeHarness({ role: "Director" });
  const mismatch = h.context.resolveAuthorizationRequestStudentScope_({
    _verifiedUserId: "DIR-1", _verifiedInstitutionId: "INST-2"
  }, h.context.SpreadsheetApp.openById("SS-1"), "STU-1", "READ");
  assert.equal(mismatch.authorized, false);
  assert.equal(mismatch.code, "ROLE_MEMBERSHIP_INSTITUTION_MISMATCH");
  const duplicate = makeHarness({
    role: "Director",
    ownershipRows: [["OWN-DUP","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-1","ACTIVE"]]
  });
  const result = duplicate.context.resolveAuthorizationRequestStudentScope_({
    _verifiedUserId: "DIR-1"
  }, duplicate.context.SpreadsheetApp.openById("SS-1"), "STU-1", "READ");
  assert.equal(result.authorized, false);
  assert.equal(result.code, "RESOURCE_OWNERSHIP_AMBIGUOUS");
});
test("la creación revalida ownership bajo el lock antes de persistir", () => {
  let calls = 0;
  const h = makeHarness({
    role: "Director",
    ownership: () => {
      calls++;
      return calls === 1
        ? { authorized: true, institutionId: "INST-1", departmentId: "DEP-1" }
        : { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    }
  });
  const result = h.context.submitAuthorizationRequest({
    _verifiedUserId: "DIR-1", actividadOPermiso: "Excursión", estudianteId: "STU-1", tutorUserId: "TODOS"
  });
  assert.equal(calls, 2);
  assert.equal(result.code, "RESOURCE_SCOPE_DENIED");
  assert.equal(h.rows.length, 0);
});

test("la consulta no devuelve datos si no puede serializar la lectura con cambios de ownership", () => {
  const h = makeHarness({ role: "Padre", lockAvailable: false, guardianLinks: linkedTutor });
  const result = h.context.getAuthorizationRequests({ _verifiedUserId: "TUT-1" });
  assert.equal(result.code, "AUTHORIZATION_REQUEST_SERVICE_BUSY");
  assert.equal(result.solicitudes, undefined);
});


test("el submitter staff no puede crear trámites para estudiantes fuera de su departamento", () => {
  const h = makeHarness({
    role: "Director",
    ownership: { "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } }
  });
  assert.throws(() => h.context.resolveVerifiedRequestSubmitter_({
    _verifiedUserId: "DIR-1"
  }, "STU-2", false, "permisoDocumental"), /RESOURCE_SCOPE_DENIED/);
});

test("el submitter staff normaliza y valida el estudiante dentro de su ámbito", () => {
  const h = makeHarness({ role: "Director" });
  const submitter = h.context.resolveVerifiedRequestSubmitter_({
    _verifiedUserId: "DIR-1"
  }, "EXP-1", true, "permisoAsistencia");
  assert.equal(submitter.userId, "DIR-1");
  assert.equal(submitter.estudianteId, "STU-1");
});

test("el submitter tutor conserva permiso de dominio y valida ownership del tenant", () => {
  const h = makeHarness({ role: "Padre", guardianLinks: linkedTutor });
  const submitter = h.context.resolveVerifiedRequestSubmitter_({
    _verifiedUserId: "TUT-1", sessionToken: "signed"
  }, "STU-1", true, "permisoDocumental");
  assert.equal(submitter.estudianteId, "STU-1");
  const denied = makeHarness({ role: "Padre", guardianLinks: linkedTutor, institutionId: "INST-2" });
  assert.throws(() => denied.context.resolveVerifiedRequestSubmitter_({
    _verifiedUserId: "TUT-1", sessionToken: "signed"
  }, "STU-1", true, "permisoDocumental"), /RESOURCE_OWNERSHIP_UNVERIFIED/);
});

test("las solicitudes administrativas del tutor se limitan a estudiantes con vínculo vigente", () => {
  const h = makeHarness({
    role: "Padre",
    guardianLinks: linkedTutor,
    adminRows: [
      ["TRAM-1","TUT-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""],
      ["TRAM-2","TUT-1","STU-2","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]
    ]
  });
  const result = h.context.getAdministrativeRequests({ _verifiedUserId: "TUT-1" });
  assert.deepEqual(Array.from(result.data, row => row.solicitudId), ["TRAM-1"]);
});

test("trámites, formularios y justificantes rechazan ownership inválido antes de crear adjuntos", () => {
  const h = makeHarness({
    role: "Director",
    ownership: { "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } }
  });
  assert.throws(() => h.context.submitAdministrativeRequest({
    _verifiedUserId: "DIR-1", estudianteId: "STU-2", tipoTramite: "Constancia", descripcion: "Solicitud"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.throws(() => h.context.submitInstitutionalFormRequest({
    _verifiedUserId: "DIR-1", estudianteId: "STU-2", tipoTramite: "Permiso", formId: "F1"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.throws(() => h.context.submitStudentAbsenceJustification({
    _verifiedUserId: "DIR-1", estudianteId: "STU-2", fechasAusencia: ["2026-11-01"], motivo: "Justificación"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(h.attachmentCalls, 0);
});

test("un cambio de ownership entre preflight y persistencia bloquea el trámite", () => {
  let calls = 0;
  const h = makeHarness({
    role: "Director",
    ownership: () => {
      calls++;
      return calls === 1
        ? { authorized: true, institutionId: "INST-1", departmentId: "DEP-1" }
        : { authorized: false, code: "RESOURCE_SCOPE_DENIED" };
    }
  });
  assert.throws(() => h.context.submitAdministrativeRequest({
    _verifiedUserId: "DIR-1", estudianteId: "STU-1", tipoTramite: "Constancia", descripcion: "Solicitud"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(calls, 2);
  assert.equal(h.attachmentCalls, 1);
  assert.equal(h.context.SpreadsheetApp.openById("SS-1").getSheetByName("SolicitudesTramites").getDataRange().getValues().length, 1);
});


test("un administrador puede operar sobre expedientes de su institución sin saltar el límite de tenant", () => {
  const h = makeHarness({ role: "Administrador", ownership: () => { throw new Error("Admin bypass should not call department ownership"); } });
  const scope = h.context.resolveAuthorizationRequestStudentScope_({
    _verifiedUserId: "ADMIN-1"
  }, h.context.SpreadsheetApp.openById("SS-1"), "STU-2", "UPDATE");
  assert.equal(scope.authorized, true);
  const wrongTenant = h.context.resolveAuthorizationRequestStudentScope_({
    _verifiedUserId: "ADMIN-1", _verifiedInstitutionId: "INST-2"
  }, h.context.SpreadsheetApp.openById("SS-1"), "STU-2", "UPDATE");
  assert.equal(wrongTenant.authorized, false);
  assert.equal(wrongTenant.code, "ROLE_MEMBERSHIP_INSTITUTION_MISMATCH");
});

test("updateRequestStatus rechaza cambios fuera del ámbito y evita IDs duplicados", () => {
  const denied = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-2","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    ownership: { "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } }
  });
  assert.throws(() => denied.context.updateRequestStatus({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", nuevoEstado: "En Revisión"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(denied.adminRows[0][6], "Enviada");
  const duplicate = makeHarness({
    role: "Director",
    adminRows: [
      ["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""],
      ["TRAM-1","STAFF-2","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-02T00:00:00Z",""]
    ]
  });
  assert.throws(() => duplicate.context.updateRequestStatus({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", nuevoEstado: "En Revisión"
  }), /SOLICITUD_AMBIGUOUS/);
  assert.equal(duplicate.writes.length, 0);
});

test("updateRequestStatus no permite aprobar o rechazar sin la cadena canónica de workflow", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]]
  });
  assert.throws(() => h.context.updateRequestStatus({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", nuevoEstado: "Aprobada"
  }), /WORKFLOW_DECISION_REQUIRES_CANONICAL_WORKFLOW/);
  assert.equal(h.adminRows[0][6], "Enviada");
});

test("processWorkflowDecision rechaza expedientes fuera de ámbito antes de escribir auditoría", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-2","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    ownership: { "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } }
  });
  assert.throws(() => h.context.processWorkflowDecision({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", accionDecision: "APROBADO", etapaNombre: "Dirección"
  }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(h.auditAppendCalls, 0);
  assert.equal(h.adminRows[0][6], "Enviada");
});

test("processWorkflowDecision usa la etapa asignada en servidor, no la etapa enviada por cliente", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]]
  });
  const result = h.context.processWorkflowDecision({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", accionDecision: "APROBADO",
    etapaNombre: "Dirección/Comité", correlationId: "CORR-1"
  });
  assert.equal(result.status, "success");
  assert.equal(result.etapaResuelta, "Secretaría");
  assert.equal(h.decisionRows[0][2], "Secretaría");
  assert.equal(h.adminRows[0][6], "Aprobada");
});

test("getWorkflowHistory bloquea historial y firmas de expedientes fuera de ámbito", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-2","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    ownership: { "EXP-2": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } },
    workflowRows: [["DEC-1","TRAM-1","Secretaría","DIR-2","APROBADO","","", "2026-01-01T00:00:00Z"]],
    signatureRows: [["SIG-1","TRAM-1","DOC-1","DIR-2","Director","Conformidad","token","2026-01-01T00:00:00Z"]]
  });
  assert.throws(() => h.context.getWorkflowHistory({ _verifiedUserId: "DIR-1", solicitudId: "TRAM-1" }), /RESOURCE_SCOPE_DENIED/);
  assert.equal(h.integrityCalls, 0);
});

test("getWorkflowHistory devuelve historial solo después de validar ownership", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    workflowRows: [["DEC-1","TRAM-1","Secretaría","DIR-2","APROBADO","","", "2026-01-01T00:00:00Z"]],
    signatureRows: [["SIG-1","TRAM-1","DOC-1","DIR-2","Director","Conformidad","token","2026-01-01T00:00:00Z"]]
  });
  const result = h.context.getWorkflowHistory({ _verifiedUserId: "DIR-1", solicitudId: "TRAM-1" });
  assert.equal(result.status, "success");
  assert.equal(result.historialDecisiones.length, 1);
  assert.equal(result.firmas.length, 1);
  assert.equal(result.firmas[0].tokenVerificacion, undefined);
  assert.equal(result.firmas[0].ipOrigen, undefined);
  assert.equal(h.integrityCalls, 1);
});

test("getWorkflowHistory no revela notas internas a tutores", () => {
  const h = makeHarness({
    role: "Padre",
    adminRows: [["TRAM-1","TUT-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    guardianLinks: linkedTutor
  });
  assert.throws(() => h.context.getWorkflowHistory({ _verifiedUserId: "TUT-1", solicitudId: "TRAM-1" }), /AUTH_PERMISSION_DENIED/);
});


test("el bypass institucional de Administrador sigue limitado al tenant verificado", () => {
  const h = makeHarness({
    role: "Administrador",
    adminRows: [["TRAM-1","STAFF-1","","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]]
  });
  const denied = h.context.resolveAdministrativeRequestScope_({
    _verifiedUserId: "ADMIN-1", _verifiedInstitutionId: "INST-2"
  }, h.context.SpreadsheetApp.openById("SS-1"), "TRAM-1", h.adminRows[0], "UPDATE");
  assert.equal(denied.authorized, false);
  assert.equal(denied.code, "ROLE_MEMBERSHIP_INSTITUTION_MISMATCH");
});

test("un rol departamental no puede reasignar solicitudes a otro departamento", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]]
  });
  assert.throws(() => h.context.updateRequestStatus({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", nuevoEstado: "En Revisión", asignadoA: "Dirección/Comité"
  }), /DEPARTMENT_ASSIGNMENT_CHANGE_REQUIRES_INSTITUTION_WIDE_SCOPE/);
  assert.equal(h.adminRows[0][7], "Secretaría");
});

test("processWorkflowDecision rechaza IDs duplicados sin añadir decisiones", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [
      ["TRAM-1","STAFF-1","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""],
      ["TRAM-1","STAFF-2","STU-1","Permiso","detalle","","Enviada","Secretaría","","2026-01-02T00:00:00Z",""]
    ]
  });
  assert.throws(() => h.context.processWorkflowDecision({
    _verifiedUserId: "DIR-1", solicitudId: "TRAM-1", accionDecision: "APROBADO"
  }), /SOLICITUD_AMBIGUOUS/);
  assert.equal(h.auditAppendCalls, 0);
});

test("el ámbito de solicitudes sin estudiante exige ownership de la solicitud", () => {
  const h = makeHarness({
    role: "Director",
    adminRows: [["TRAM-1","STAFF-1","","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]],
    ownership: { "TRAM-1": { authorized: false, code: "RESOURCE_SCOPE_DENIED" } }
  });
  const scope = h.context.resolveAdministrativeRequestScope_({
    _verifiedUserId: "DIR-1"
  }, h.context.SpreadsheetApp.openById("SS-1"), "TRAM-1", h.adminRows[0], "READ");
  assert.equal(scope.authorized, false);
  assert.equal(scope.code, "RESOURCE_SCOPE_DENIED");
});

test("Administrador puede operar solicitudes institucionales sin estudiante solo dentro de su institución", () => {
  const h = makeHarness({
    role: "Administrador",
    adminRows: [["TRAM-1","STAFF-1","","Permiso","detalle","","Enviada","Secretaría","","2026-01-01T00:00:00Z",""]]
  });
  const scope = h.context.resolveAdministrativeRequestScope_({
    _verifiedUserId: "ADMIN-1"
  }, h.context.SpreadsheetApp.openById("SS-1"), "TRAM-1", h.adminRows[0], "UPDATE");
  assert.equal(scope.authorized, true);
  assert.equal(scope.institutionId, "INST-1");
});
