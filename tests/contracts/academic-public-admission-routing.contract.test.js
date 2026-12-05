"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");

function extractFunction(name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start,-1,"Missing function: " + name);
  const end = source.indexOf("\nfunction ",start + 10);
  return source.slice(start,end === -1 ? source.length : end);
}

function load(names,context) {
  vm.runInNewContext(names.map(extractFunction).join("\n"),context);
  return context;
}

function makeSheet(rows,options) {
  options = options || {};
  return {
    rows: rows.map(row => row.slice()),
    getLastRow() { return this.rows.length; },
    getLastColumn() { return this.rows.reduce((max,row) => Math.max(max,row.length),0); },
    getDataRange() { return { getValues:() => this.rows.map(row => row.slice()) }; },
    getRange(row,column,numRows,numColumns) {
      const self = this, height = numRows || 1, width = numColumns || 1;
      return {
        getValues() {
          return self.rows.slice(row - 1,row - 1 + height).map(line => line.slice(column - 1,column - 1 + width));
        },
        setValue(value) {
          while (self.rows.length < row) self.rows.push([]);
          while (self.rows[row - 1].length < column) self.rows[row - 1].push("");
          self.rows[row - 1][column - 1] = value;
        },
        setValues(values) {
          values.forEach((line,lineIndex) => {
            while (self.rows.length < row + lineIndex) self.rows.push([]);
            line.forEach((value,columnIndex) => {
              while (self.rows[row - 1 + lineIndex].length < column + columnIndex) self.rows[row - 1 + lineIndex].push("");
              self.rows[row - 1 + lineIndex][column - 1 + columnIndex] = value;
            });
          });
        }
      };
    },
    appendRow(row) {
      if (options.failAppend) throw new Error("APPEND_FAILED");
      this.rows.push(row.slice());
    }
  };
}

function makeSpreadsheet(initial) {
  const sheets = Object.assign({},initial || {});
  return {
    sheets,
    getSheetByName(name) { return sheets[name] || null; },
    insertSheet(name) {
      if (sheets[name]) throw new Error("SHEET_EXISTS");
      sheets[name] = makeSheet([]);
      return sheets[name];
    }
  };
}

function departmentSheet(state) {
  return makeSheet([
    ["DepartamentoID","Nombre","JefeUserID","Estado"],
    ["DEP-A","Departamento A","HEAD-A",state || "Activo"],
    ["DEP-B","Departamento B","HEAD-B","Activo"]
  ]);
}

function routingValue(routes) { return JSON.stringify(routes); }
function parameterSheet(value,extraRows) {
  return makeSheet([
    ["Clave","Nombre","Valor","TipoDato","Ambito","Estado"],
    ["ADMISSION_DEPARTMENT_ROUTING","Enrutamiento departamental de admisiones",value,"JSON","Global","Activo"]
  ].concat(extraRows || []));
}
function route(departmentId,grade,year,state) {
  return {anolectivo:year || "2027",gradoSolicitado:grade || "Décimo",departmentId:departmentId || "DEP-A",estado:state || "Activo"};
}
function normalize(value) {
  return String(value || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
}
function baseContext(ss) {
  return {
    SPREADSHEET_ID:"SHEET-1",
    ADMISSION_DEPARTMENT_ROUTING_PARAMETER_KEY_:"ADMISSION_DEPARTMENT_ROUTING",
    ADMISSION_DEPARTMENT_ROUTING_HEADERS_:["Clave","Nombre","Valor","TipoDato","Ambito","Estado"],
    ACADEMIC_RESOURCE_OWNERSHIP_HEADERS_:["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"],
    SpreadsheetApp:{openById:() => ss,flush:() => {}},
    PropertiesService:{getScriptProperties:() => ({getProperty:key => key === "IMA_INSTITUTION_ID" ? "INST-1" : ""})},
    Utilities:{getUuid:() => "OWN-1"},
    normalizeString:normalize,
    normalizeInstitutionalCatalogStatus_:value => ["activo","vigente","active","enabled"].includes(normalize(value)),
    LockService:{getScriptLock:() => ({tryLock:() => true,releaseLock:() => {}})}
  };
}

test("routing público resuelve un mapeo institucional único y validado",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")]))
  });
  const ctx = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(ss));
  const result = ctx.getPublicAdmissionDepartmentRouting_(ss,"2027","Décimo");
  assert.equal(result.authorized,true);
  assert.equal(result.institutionId,"INST-1");
  assert.equal(result.departmentId,"DEP-A");
});

test("routing público falla cerrado si falta el mapeo o el parámetro está duplicado",() => {
  const noConfig = makeSpreadsheet({DepartamentosAcademicos:departmentSheet()});
  const ctx1 = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(noConfig));
  assert.equal(ctx1.getPublicAdmissionDepartmentRouting_(noConfig,"2027","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_NOT_CONFIGURED");
  const duplicateConfig = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")]),[
      ["ADMISSION_DEPARTMENT_ROUTING","Duplicado",routingValue([route("DEP-B")]),"JSON","Global","Activo"]
    ])
  });
  const ctx2 = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(duplicateConfig));
  assert.equal(ctx2.getPublicAdmissionDepartmentRouting_(duplicateConfig,"2027","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_AMBIGUOUS");
});

test("routing público rechaza rutas ambiguas, departamentos inactivos e identificadores inexistentes",() => {
  const duplicate = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A"),route("DEP-B")]))
  });
  const ctx1 = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(duplicate));
  assert.equal(ctx1.getPublicAdmissionDepartmentRouting_(duplicate,"2027","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_AMBIGUOUS");
  const inactive = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet("Inactivo"),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")]))
  });
  const ctx2 = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(inactive));
  assert.equal(ctx2.getPublicAdmissionDepartmentRouting_(inactive,"2027","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_DEPARTMENT_INVALID");
  const unknown = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-X")]))
  });
  const ctx3 = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(unknown));
  assert.equal(ctx3.getPublicAdmissionDepartmentRouting_(unknown,"2027","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_DEPARTMENT_INVALID");
});

test("routing público exige coincidencia exacta de año y grado",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A","Décimo","2027")]))
  });
  const ctx = load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_"],baseContext(ss));
  assert.equal(ctx.getPublicAdmissionDepartmentRouting_(ss,"2028","Décimo").code,"ADMISSION_DEPARTMENT_ROUTING_NOT_FOUND");
  assert.equal(ctx.getPublicAdmissionDepartmentRouting_(ss,"2027","Undécimo").code,"ADMISSION_DEPARTMENT_ROUTING_NOT_FOUND");
});

test("registro de ownership público crea una sola referencia y bloquea cualquier historial previo",() => {
  const ss = makeSpreadsheet({});
  const ctx = load(["registerPublicAdmissionOwnership_"],baseContext(ss));
  const created = ctx.registerPublicAdmissionOwnership_(ss,"INST-1","ADM-2027-0001","DEP-A");
  assert.equal(created.authorized,true);
  const rows = ss.getSheetByName("ResourceOwnership").getDataRange().getValues();
  assert.deepEqual(Array.from(rows[1]),["OWN-1","INST-1","SOLICITUD_ADMISION","ADM-2027-0001","DEP-A","ACTIVE","SYSTEM_PUBLIC_ADMISSION",rows[1][7],rows[1][8]]);
  assert.equal(ctx.registerPublicAdmissionOwnership_(ss,"INST-1","ADM-2027-0001","DEP-A").code,"RESOURCE_OWNERSHIP_CONFLICT");
  assert.equal(ss.getSheetByName("ResourceOwnership").getLastRow(),2);
});

test("registro público no modifica un ledger de ownership con esquema incompatible",() => {
  const ss = makeSpreadsheet({ResourceOwnership:makeSheet([["OwnershipID","InstitutionID","ResourceID"]])});
  const ctx = load(["registerPublicAdmissionOwnership_"],baseContext(ss));
  const result = ctx.registerPublicAdmissionOwnership_(ss,"INST-1","ADM-1","DEP-A");
  assert.equal(result.authorized,false);
  assert.equal(result.code,"RESOURCE_OWNERSHIP_SCHEMA_MISMATCH");
  assert.equal(ss.getSheetByName("ResourceOwnership").getLastRow(),1);
});

test("compensación de intake revoca ownership sin borrar historial",() => {
  const ss = makeSpreadsheet({ResourceOwnership:makeSheet([
    ["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","CreatedBy","CreatedAt","UpdatedAt"],
    ["OWN-1","INST-1","SOLICITUD_ADMISION","ADM-1","DEP-A","ACTIVE","SYSTEM_PUBLIC_ADMISSION",new Date(),new Date()]
  ])});
  const ctx = load(["revokePublicAdmissionOwnership_"],baseContext(ss));
  assert.equal(ctx.revokePublicAdmissionOwnership_(ss,"OWN-1"),true);
  const rows = ss.getSheetByName("ResourceOwnership").getDataRange().getValues();
  assert.equal(rows[1][5],"REVOKED");
  assert.equal(ss.getSheetByName("ResourceOwnership").getLastRow(),2);
});

test("guardar routing exige ámbito institucional y revalida permiso después del lock",() => {
  const ss = makeSpreadsheet({DepartamentosAcademicos:departmentSheet()});
  let permissionCalls = 0, releases = 0;
  const ctx = Object.assign(baseContext(ss),{
    validateRolePermission:() => { permissionCalls++; return {authorized:true}; },
    getVerifiedAcademicIdentity_:() => ({authorized:true,userId:"ADMIN-1",role:"Director"}),
    getVerifiedAcademicDepartmentScope_:() => ({authorized:true,institutionWide:true,institutionId:"INST-1",departmentIds:[],role:"Director"}),
    clearRequestAuthorizationContext_:() => {},
    LockService:{getScriptLock:() => ({tryLock:() => true,releaseLock:() => {releases++;}})}
  });
  load(["validateAdmissionDepartmentRoutingConfig_","saveAdmissionDepartmentRoutingParam_"],ctx);
  const result = ctx.saveAdmissionDepartmentRoutingParam_({clave:"ADMISSION_DEPARTMENT_ROUTING",valor:routingValue([route("DEP-A")])});
  assert.equal(result.status,"success");
  assert.equal(permissionCalls,2);
  assert.equal(releases,1);
  const rows = ss.getSheetByName("InstitucionParametros").getDataRange().getValues();
  assert.equal(rows[1][0],"ADMISSION_DEPARTMENT_ROUTING");
  assert.equal(rows[1][3],"JSON");
  assert.equal(rows[1][4],"Global");
});

test("guardar routing rechaza usuarios departamentales y permisos revocados bajo lock",() => {
  const ss = makeSpreadsheet({DepartamentosAcademicos:departmentSheet()});
  const base = Object.assign(baseContext(ss),{
    validateRolePermission:() => ({authorized:true}),
    getVerifiedAcademicIdentity_:() => ({authorized:true,userId:"ADMIN-1",role:"Director"}),
    getVerifiedAcademicDepartmentScope_:() => ({authorized:true,institutionWide:false,institutionId:"INST-1",departmentIds:["DEP-A"],role:"Director"}),
    clearRequestAuthorizationContext_:() => {}
  });
  load(["validateAdmissionDepartmentRoutingConfig_","saveAdmissionDepartmentRoutingParam_"],base);
  assert.throws(() => base.saveAdmissionDepartmentRoutingParam_({clave:"ADMISSION_DEPARTMENT_ROUTING",valor:routingValue([route("DEP-A")])}),/INSTITUTIONAL_SCOPE_REQUIRED/);
  assert.equal(ss.getSheetByName("InstitucionParametros"),null);

  const ss2 = makeSpreadsheet({DepartamentosAcademicos:departmentSheet()});
  let calls = 0, released = 0;
  const revoked = Object.assign(baseContext(ss2),{
    validateRolePermission:() => ({authorized:++calls === 1}),
    getVerifiedAcademicIdentity_:() => ({authorized:true,userId:"ADMIN-1",role:"Director"}),
    getVerifiedAcademicDepartmentScope_:() => ({authorized:true,institutionWide:true,institutionId:"INST-1",departmentIds:[],role:"Director"}),
    clearRequestAuthorizationContext_:() => {},
    LockService:{getScriptLock:() => ({tryLock:() => true,releaseLock:() => {released++;}})}
  });
  load(["validateAdmissionDepartmentRoutingConfig_","saveAdmissionDepartmentRoutingParam_"],revoked);
  assert.throws(() => revoked.saveAdmissionDepartmentRoutingParam_({clave:"ADMISSION_DEPARTMENT_ROUTING",valor:routingValue([route("DEP-A")])}),/AUTH_PERMISSION_DENIED/);
  assert.equal(released,1);
  assert.equal(ss2.getSheetByName("InstitucionParametros"),null);
});

function admissionContext(ss,options) {
  options = options || {};
  const requestSheet = ss.getSheetByName("SolicitudesAdmision");
  const calls = {idempotency:[],idempotencyLocked:[],saved:[]};
  const lockState = {locked:false};
  const ctx = Object.assign(baseContext(ss),{
    checkAndRegisterIdempotencyKey:(action) => {calls.idempotency.push(action);calls.idempotencyLocked.push(lockState.locked);return null;},
    saveIdempotentResult:(action) => calls.saved.push(action),
    getOrCreateSheet:(spreadsheet,name) => spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name),
    ensureAdmissionTokenColumn:() => 16,
    normalizeHonduranIdentity_:value => String(value || "").trim(),
    normalizeHonduranIdentityForComparison_:value => String(value || "").trim(),
    generateInstitutionalId:() => options.generatedId === undefined ? {generatedId:"ADM-2027-0001"} : options.generatedId,
    generateOpaqueAdmissionAccessToken:() => "PUBLIC_TOKEN_1234567890",
    hashOpaqueAdmissionAccessToken:() => "HASHED_PUBLIC_TOKEN",
    logStructuredEvent:() => {},
    LockService:{getScriptLock:() => ({
      tryLock:() => {lockState.locked=true;return true;},
      releaseLock:() => {lockState.locked=false;}
    })}
  });
  return {ctx:ctx,calls:calls,requestSheet:requestSheet};
}

test("intake público registra ownership desde routing confiable e ignora departmentId del cliente",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")])),
    SolicitudesAdmision:makeSheet([["SolicitudID","Fecha","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID","PublicAccessTokenHash"]])
  });
  const setup = admissionContext(ss);
  load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_","registerPublicAdmissionOwnership_","revokePublicAdmissionOwnership_","createAdmissionRequest"],setup.ctx);
  const result = setup.ctx.createAdmissionRequest({anolectivo:"2027",gradoSolicitado:"Décimo",nombresAspirante:"Ana",apellidosAspirante:"Prueba",identificacion:"0801199000000",departmentId:"DEP-B"});
  assert.equal(result.status,"success");
  assert.deepEqual(setup.calls.idempotency,["createAdmissionRequest_v2","createAdmissionRequest_v2"]);
  assert.deepEqual(setup.calls.idempotencyLocked,[false,true]);
  assert.deepEqual(setup.calls.saved,["createAdmissionRequest_v2"]);
  const owner = ss.getSheetByName("ResourceOwnership").getDataRange().getValues()[1];
  assert.equal(owner[2],"SOLICITUD_ADMISION");
  assert.equal(owner[3],result.solicitudId);
  assert.equal(owner[4],"DEP-A");
  assert.equal(owner[5],"ACTIVE");
});

test("intake público no crea solicitudes ni ownership sin routing configurado",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    SolicitudesAdmision:makeSheet([["SolicitudID","Fecha","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID","PublicAccessTokenHash"]])
  });
  const setup = admissionContext(ss);
  load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_","registerPublicAdmissionOwnership_","revokePublicAdmissionOwnership_","createAdmissionRequest"],setup.ctx);
  assert.throws(() => setup.ctx.createAdmissionRequest({anolectivo:"2027",gradoSolicitado:"Décimo",nombresAspirante:"Ana",apellidosAspirante:"Prueba"}),/ADMISSION_DEPARTMENT_ROUTING_NOT_CONFIGURED/);
  assert.equal(ss.getSheetByName("SolicitudesAdmision").getLastRow(),1);
  assert.equal(ss.getSheetByName("ResourceOwnership"),null);
});

test("intake público falla cerrado si falla la generación atómica del ID",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")])),
    SolicitudesAdmision:makeSheet([["SolicitudID","Fecha","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID","PublicAccessTokenHash"]])
  });
  const setup = admissionContext(ss,{generatedId:null});
  load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_","registerPublicAdmissionOwnership_","revokePublicAdmissionOwnership_","createAdmissionRequest"],setup.ctx);
  assert.throws(() => setup.ctx.createAdmissionRequest({anolectivo:"2027",gradoSolicitado:"Décimo",nombresAspirante:"Ana",apellidosAspirante:"Prueba"}),/ADMISSION_ID_GENERATION_FAILED/);
  assert.equal(ss.getSheetByName("SolicitudesAdmision").getLastRow(),1);
  assert.equal(ss.getSheetByName("ResourceOwnership"),null);
});

test("fallo de persistencia revoca ownership provisional sin borrar historial",() => {
  const ss = makeSpreadsheet({
    DepartamentosAcademicos:departmentSheet(),
    InstitucionParametros:parameterSheet(routingValue([route("DEP-A")])),
    SolicitudesAdmision:makeSheet([["SolicitudID","Fecha","AnoLectivo","Grado","Nombres","Apellidos","Identificacion","FechaNacimiento","Responsable","Telefono","Email","Estado","Canal","Observaciones","ExpedienteID","PublicAccessTokenHash"]],{failAppend:true})
  });
  const setup = admissionContext(ss);
  load(["validateAdmissionDepartmentRoutingConfig_","getPublicAdmissionDepartmentRouting_","registerPublicAdmissionOwnership_","revokePublicAdmissionOwnership_","createAdmissionRequest"],setup.ctx);
  assert.throws(() => setup.ctx.createAdmissionRequest({anolectivo:"2027",gradoSolicitado:"Décimo",nombresAspirante:"Ana",apellidosAspirante:"Prueba"}),/ADMISSION_PERSISTENCE_FAILED/);
  const owner = ss.getSheetByName("ResourceOwnership").getDataRange().getValues()[1];
  assert.equal(owner[5],"REVOKED");
  assert.equal(ss.getSheetByName("ResourceOwnership").getLastRow(),2);
});

test("saveInstitutionParam delega la clave de routing al flujo institucional protegido",() => {
  let calls = 0;
  const ctx = {
    ADMISSION_DEPARTMENT_ROUTING_PARAMETER_KEY_:"ADMISSION_DEPARTMENT_ROUTING",
    saveAdmissionDepartmentRoutingParam_:payload => { calls++; return {status:"success",clave:payload.clave}; }
  };
  load(["saveInstitutionParam"],ctx);
  const result = ctx.saveInstitutionParam({clave:"ADMISSION_DEPARTMENT_ROUTING",valor:"[]"});
  assert.equal(result.status,"success");
  assert.equal(result.clave,"ADMISSION_DEPARTMENT_ROUTING");
  assert.equal(calls,1);
});
