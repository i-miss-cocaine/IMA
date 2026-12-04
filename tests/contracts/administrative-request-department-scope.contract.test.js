"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../../backend/user-service/Code.gs"), "utf8");
const ownershipHeaders = ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}

function makeSheet(rows) {
  const copy = rows.map(row => row.slice());
  return {
    getDataRange: () => ({ getValues: () => copy.map(row => row.slice()) }),
    getLastRow: () => copy.length,
    getLastColumn: () => copy.length ? copy[0].length : 0
  };
}

function makeContext(options = {}) {
  const rows = {
    SolicitudesTramites: [
      ["SolicitudID","UserID","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion"],
      ["SOL-1","STAFF-REQ","STU-1","Ausencia","Solicitud uno","","Enviada","Secretaría","","2026-01-01",""],
      ["SOL-2","STAFF-REQ","STU-2","Ausencia","Solicitud dos","","Enviada","Secretaría","","2026-01-02",""],
      ["SOL-3","STAFF-REQ","STU-3","Ausencia","Solicitud tres","","Enviada","Secretaría","","2026-01-03",""]
    ],
    Usuarios: [
      ["UserID","PersonaID","Rol","EstadoCuenta"],
      ["STU-1","PERSON-1","Estudiante","Activa"],
      ["STU-2","PERSON-2","Estudiante","Activa"],
      ["STU-3","PERSON-3","Estudiante","Activa"],
      ["STAFF-1","PERSON-S","Director","Activa"]
    ],
    ExpedientesEstudiantes: [
      ["ExpedienteID","PersonaID"],
      ["EXP-1","PERSON-1"],
      ["EXP-2","PERSON-2"],
      ["EXP-3","PERSON-3"]
    ],
    ResourceOwnership: options.ownershipRows || [
      ownershipHeaders,
      ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-A","ACTIVE","SYS","2026-01-01",""],
      ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-B","ACTIVE","SYS","2026-01-01",""]
    ]
  };
  const sheets = Object.fromEntries(Object.entries(rows).map(([name, data]) => [name, makeSheet(data)]));
  const context = {
    assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SPREADSHEET_ID: "SS-1",
    RESOURCE_OWNERSHIP_HEADERS_: ownershipHeaders,
    getUserVerifiedRole: payload => { payload._verifiedUserId = "STAFF-1"; return options.role || "Director"; },
    getUserContextScope: payload => ({
      status: "success",
      authorized: true,
      userId: "STAFF-1",
      role: options.role || "Director",
      institutionId: "INST-1",
      departmentIds: options.departmentIds || [],
      institutionWide: options.institutionWide === true
    }),
    SpreadsheetApp: { openById: () => ({ getSheetByName: name => sheets[name] || null }) },
    requestAttachmentHeaderMap_: () => ({})
  };
  for (const name of [
    "resolveAbsenceReviewExpedienteId_",
    "assertRecordOwnership",
    "getInstitutionalDepartmentScope_",
    "getAdministrativeRequests"
  ]) {
    vm.runInNewContext(extractFunction(source, name), context);
  }
  return context;
}

test("el alcance institucional incluye solicitudes solo con ownership activo, único y del mismo tenant", () => {
  const context = makeContext({ institutionWide: true });
  const result = context.getAdministrativeRequests({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, item => item.solicitudId), ["SOL-1", "SOL-2"]);
});

test("el alcance departamental limita solicitudes al departamento del actor", () => {
  const context = makeContext({ departmentIds: ["DEP-A"] });
  const result = context.getAdministrativeRequests({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, item => item.solicitudId), ["SOL-1"]);
});

test("ownership duplicado o de otro tenant no habilita solicitudes bajo alcance institucional", () => {
  const rows = [
    ownershipHeaders,
    ["OWN-1","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-A","ACTIVE","SYS","2026-01-01",""],
    ["OWN-2","INST-1","EXPEDIENTE_ESTUDIANTE","EXP-1","DEP-B","ACTIVE","SYS","2026-01-01",""],
    ["OWN-3","INST-2","EXPEDIENTE_ESTUDIANTE","EXP-2","DEP-B","ACTIVE","SYS","2026-01-01",""]
  ];
  const context = makeContext({ institutionWide: true, ownershipRows: rows });
  const result = context.getAdministrativeRequests({});
  assert.equal(result.status, "success");
  assert.deepEqual(Array.from(result.data, item => item.solicitudId), []);
});
