"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "backend/user-service/Code.gs"), "utf8");
const ui = fs.readFileSync(path.join(root, "js/legacy-document-inventory.js"), "utf8");
const page = fs.readFileSync(path.join(root, "inventario-documental.html"), "utf8");

function extractFunction(code, name) {
  const start = code.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(code);
  return code.slice(start, match ? match.index : code.length);
}
function makeSheet(name, rows) {
  return {
    getName: () => name,
    getDataRange: () => ({ getValues: () => rows.map(row => row.slice()) }),
    getLastRow: () => rows.length,
    getLastColumn: () => rows.reduce((max, row) => Math.max(max, row.length), 0),
    getRange: (row, col, rowCount, colCount) => ({
      getValues: () => rows.slice(row - 1, row - 1 + rowCount).map(item => item.slice(col - 1, col - 1 + colCount)),
      setValues: values => { values.forEach((value, offset) => { rows[row - 1 + offset] = value.slice(); }); },
      setValue: value => { if (!rows[row - 1]) rows[row - 1] = []; rows[row - 1][col - 1] = value; }
    }),
    appendRow: row => rows.push(row.slice()),
    deleteRow: row => rows.splice(row - 1, 1)
  };
}
function buildWriterEnvironment(options = {}) {
  const headers = ["DocumentoId","DepartamentoPropietario","AreaResponsable","NombreArchivoOriginal",
    "DescripcionProposito","FormatoSoporte","UbicacionOrigen","ResponsableDocumento","CantidadRegistrosPaginas",
    "FrecuenciaUso","FechaCreacionPeriodo","NivelConfidencialidad","EstadoConservacion","CategoriaDocumental",
    "EstadoDigitalizacion","ExpedienteRelacionadoId","ObservacionesHistoricas","FechaRegistro","UsuarioRegistro",
    "InstitutionID","SubcategoriaDocumental","ClaveOrigen","HashSHA256"];
  const historyHeaders = ["EventoId","DocumentoId","InstitutionID","DepartamentoPropietario","Accion",
    "Campo","ValorAnterior","ValorNuevo","ActorUserId","ActorRole","FechaCambio","CorrelationId"];
  const departments = [["deptId","nombre","jefaturaUserId","estado","fechaCreacion"],
    ["DEP-1","Secretaría","","ACTIVO",new Date()],["DEP-2","Contabilidad","","ACTIVO",new Date()],
    ["DEP-X","Inactivo","","INACTIVO",new Date()]];
  const sheets = {
    CatalogoDepartamentos: makeSheet("CatalogoDepartamentos", departments),
    InventarioDocumentalLegado: makeSheet("InventarioDocumentalLegado", [headers]),
    HistorialInventarioDocumentalLegado: makeSheet("HistorialInventarioDocumentalLegado", [historyHeaders])
  };
  let opened = 0, released = 0, accessCalls = 0, sequence = 0;
  const access = options.access || { status:"success", actorId:"USER-1", role:"Secretaría",
    institutionId:"INST-1", departmentIds:["DEP-1"], institutionWide:false };
  const context = {
    assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),
    SPREADSHEET_ID:"SS-1",
    LEGACY_DOCUMENT_INVENTORY_HEADERS_:headers,
    LEGACY_DOCUMENT_INVENTORY_HISTORY_HEADERS_:historyHeaders,
    LEGACY_DOCUMENT_INVENTORY_CATEGORIES_:["REGISTROS_DE_DATOS","PLANTILLAS","DOCUMENTOS_HISTORICOS"],
    LEGACY_DOCUMENT_INVENTORY_STATES_:["Inventariado","Pendiente_Revision","Pendiente_Digitalizacion","En_Proceso_Importacion","Importado","Pendiente_Validacion","Validado","Requiere_Correccion","Archivado","Excluido_Migracion"],
    LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{released++;}})},
    SpreadsheetApp:{openById:()=>{opened++;return {
      getSheetByName:name=>sheets[name]||null,
      insertSheet:name=>{sheets[name]=makeSheet(name,[]);return sheets[name];}
    };}},
    Utilities:{getUuid:()=> "UUID-"+(++sequence)},
    getLegacyDocumentInventoryAccessContext_:()=>{accessCalls++;return options.accessAtCall ? options.accessAtCall(accessCalls) : access;},
    getLegacyDocumentDepartmentInfo_:(ss,id)=> id==="DEP-1"||id==="DEP-2" ? {status:"success",departmentId:id,name:id} : {status:"error",code:"DEPARTMENT_NOT_FOUND"},
    logStructuredEvent:()=>{},
    assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}})
  };
  const functions = [
    "validateLegacyDocumentInventorySheet_","ensureLegacyDocumentInventorySheet_","ensureLegacyDocumentInventoryHistorySheet_",
    "appendLegacyDocumentInventoryHistory_","legacyDocumentInventorySafeCell_","legacyDocumentInventoryRowToObject_",
    "normalizeLegacyDocumentInventoryRecord_","registerLegacyDocumentInventory"
  ];
  vm.runInNewContext(functions.map(name=>extractFunction(source,name)).join("\n"),context);
  return {context,sheets,headers,historyHeaders,stats:()=>({opened,released,accessCalls})};
}
function validRecord(overrides = {}) {
  return Object.assign({
    areaResponsable:"Archivo general", nombreArchivoOriginal:"Actas 2020",
    descripcionProposito:"Actas históricas de reuniones", formatoSoporte:"FISICO",
    ubicacionOrigen:"Archivo central / estante A", responsableDocumento:"Secretaría",
    cantidadRegistrosPaginas:12, frecuenciaUso:"Eventual", fechaCreacionPeriodo:"2020",
    nivelConfidencialidad:"Interno", estadoConservacion:"Bueno",
    categoriaDocumental:"DOCUMENTOS_HISTORICOS", estadoDigitalizacion:"Inventariado",
    expedienteRelacionadoId:"", observacionesHistoricas:"", subcategoriaDocumental:"Actas",
    claveOrigen:"ARCHIVO-ACTAS-2020"
  },overrides);
}

test("la consulta de departamentos solo devuelve los activos dentro del ámbito de sesión", () => {
  const rows = [["deptId","nombre","jefaturaUserId","estado","fechaCreacion"],
    ["DEP-1","Secretaría","","ACTIVO",""],["DEP-2","Contabilidad","","ACTIVO",""],["DEP-3","Docencia","","INACTIVO",""]];
  const fn = extractFunction(source,"getLegacyDocumentInventoryDepartments_");
  const run = new Function(fn+"; return getLegacyDocumentInventoryDepartments_;")();
  const ss = {getSheetByName:()=>({getDataRange:()=>({getValues:()=>rows})})};
  const result = run(ss,{institutionWide:false,departmentIds:["DEP-2"]});
  assert.deepEqual(JSON.parse(JSON.stringify(result.departments)),[{departmentId:"DEP-2",name:"Contabilidad"}]);
  const global = run(ss,{institutionWide:true,departmentIds:[]});
  assert.equal(global.departments.length,2);
});

test("el catálogo departamental ambiguo o con esquema incorrecto falla cerrado", () => {
  const fn = extractFunction(source,"getLegacyDocumentInventoryDepartments_");
  const run = new Function(fn+"; return getLegacyDocumentInventoryDepartments_;")();
  const duplicate = [["deptId","nombre","jefaturaUserId","estado","fechaCreacion"],
    ["DEP-1","Secretaría","","ACTIVO",""],["DEP-1","Secretaría 2","","ACTIVO",""]];
  const dup = run({getSheetByName:()=>({getDataRange:()=>({getValues:()=>duplicate})})},{institutionWide:true,departmentIds:[]});
  assert.equal(dup.status,"error");
  assert.equal(dup.code,"DEPARTMENT_CATALOG_AMBIGUOUS");
  const bad = run({getSheetByName:()=>({getDataRange:()=>({getValues:()=>[["id","name"]]})})},{institutionWide:true,departmentIds:[]});
  assert.equal(bad.code,"DEPARTMENT_CATALOG_SCHEMA_MISMATCH");
});

test("el registro crea ID estable, registra actor y conserva historial al editar", () => {
  const env = buildWriterEnvironment();
  const created = env.context.registerLegacyDocumentInventory({departmentId:"DEP-1",record:validRecord()});
  assert.equal(created.status,"success");
  assert.equal(created.created,true);
  assert.equal(created.documentId,"LEG-UUID-1");
  const inventory = env.sheets.InventarioDocumentalLegado;
  const history = env.sheets.HistorialInventarioDocumentalLegado;
  assert.equal(inventory.getLastRow(),2);
  assert.equal(history.getLastRow(),2);
  const original = inventory.getDataRange().getValues()[1];
  assert.equal(original[18],"USER-1");
  assert.equal(original[19],"INST-1");
  const updated = env.context.registerLegacyDocumentInventory({documentId:created.documentId,departmentId:"DEP-1",
    record:validRecord({nombreArchivoOriginal:"Actas 2020 revisadas",estadoDigitalizacion:"Pendiente_Revision"})});
  assert.equal(updated.status,"success");
  assert.equal(updated.updated,true);
  const changed = inventory.getDataRange().getValues()[1];
  assert.equal(changed[0],created.documentId);
  assert.equal(changed[17].getTime(),original[17].getTime());
  assert.equal(changed[18],"USER-1");
  assert.equal(history.getLastRow(),4);
  assert.equal(history.getDataRange().getValues()[1][8],"USER-1");
});

test("la clave de origen duplicada y la edición con otro departamento se rechazan sin escritura", () => {
  const env = buildWriterEnvironment({access:{status:"success",actorId:"USER-1",role:"Director",
    institutionId:"INST-1",departmentIds:["DEP-1","DEP-2"],institutionWide:true}});
  const first = env.context.registerLegacyDocumentInventory({departmentId:"DEP-1",record:validRecord()});
  const before = env.sheets.InventarioDocumentalLegado.getDataRange().getValues();
  const duplicate = env.context.registerLegacyDocumentInventory({departmentId:"DEP-1",record:validRecord({nombreArchivoOriginal:"Copia",claveOrigen:"ARCHIVO-ACTAS-2020"})});
  assert.equal(duplicate.code,"LEGACY_DOCUMENT_ORIGIN_DUPLICATE");
  const move = env.context.registerLegacyDocumentInventory({documentId:first.documentId,departmentId:"DEP-2",record:validRecord()});
  assert.equal(move.code,"LEGACY_DOCUMENT_OWNER_IMMUTABLE");
  assert.deepEqual(env.sheets.InventarioDocumentalLegado.getDataRange().getValues(),before);
});

test("la revocación del ámbito después de adquirir el lock impide abrir Sheets y libera el lock", () => {
  const env = buildWriterEnvironment({accessAtCall:(call)=>call===1 ?
    {status:"success",actorId:"USER-1",role:"Secretaría",institutionId:"INST-1",departmentIds:["DEP-1"],institutionWide:false} :
    {status:"error",code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}});
  const result = env.context.registerLegacyDocumentInventory({departmentId:"DEP-1",record:validRecord()});
  assert.equal(result.code,"DEPARTMENT_SCOPE_NOT_ASSIGNED");
  assert.deepEqual(env.stats(),{opened:0,released:1,accessCalls:2});
});

test("un fallo al escribir el historial revierte el alta del inventario", () => {
  const env = buildWriterEnvironment();
  env.sheets.HistorialInventarioDocumentalLegado.appendRow = () => { throw new Error("HISTORY_WRITE_FAILED"); };
  const result = env.context.registerLegacyDocumentInventory({departmentId:"DEP-1",record:validRecord()});
  assert.equal(result.status,"error");
  assert.equal(env.sheets.InventarioDocumentalLegado.getLastRow(),1);
  assert.equal(env.sheets.HistorialInventarioDocumentalLegado.getLastRow(),1);
  assert.equal(env.stats().released,1);
});

test("la interfaz cubre registro, edición, filtros y exportación sin interpolar datos remotos en HTML", () => {
  for (const id of ["inv-department","inv-name","inv-purpose","inv-format","inv-origin","inv-responsible",
    "inv-confidentiality","inv-preservation","inv-category","inv-state","inv-origin-key",
    "filter-department","filter-category","filter-format","filter-state","filter-responsible","filter-period",
    "inventory-export","inventory-rows","inventory-form"]) assert.match(page,new RegExp('id="' + id + '"'));
  assert.match(ui,/registerLegacyDocumentInventory/);
  assert.match(ui,/getLegacyDocumentInventory/);
  assert.match(ui,/export:\s*true/);
  assert.match(ui,/cell\.textContent/);
  assert.match(ui,/requestSequence/);
  assert.doesNotMatch(ui,/innerHTML\s*=\s*['"]\s*\+/);
});
