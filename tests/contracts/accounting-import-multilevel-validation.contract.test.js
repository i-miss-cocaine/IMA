"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../..");
const accounting = fs.readFileSync(path.join(root, "backend/accounting-service/Code.gs"), "utf8");
const academic = fs.readFileSync(path.join(root, "backend/academic-service/Code.gs"), "utf8");
const teacher = fs.readFileSync(path.join(root, "js/teacher.js"), "utf8");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Falta " + name);
  const next = /\nfunction [A-Za-z0-9_$]+\s*\(/g;
  next.lastIndex = start + 10;
  const match = next.exec(source);
  return source.slice(start, match ? match.index : source.length);
}
function buildPreviewContext(overrides = {}) {
  const schema = { service:"ACCOUNTING", sheet:"Cursos", headers:["CursoID","NombreCurso","Categoria"] };
  const defaults = {
    getVerifiedAccountingIdentity_: () => ({authorized:true,userId:"USER-1",role:"Director",institutionId:"INST-1"}),
    getDynamicPermissionsForRole: () => true,
    PropertiesService: {getScriptProperties:()=>({getProperty:()=> "INST-1"})},
    validateImportWorkbookBinary_: () => ({valid:true,fileHash:"a".repeat(64),sizeBytes:100}),
    SpreadsheetApp: {openById:()=>({})},
    buildAccountingDepartmentalImportPreflight_: (input)=>({valid:true,applicable:false,rows:input.filasData}),
    requestAccountingIdentityMapSnapshot_: () => ({status:"success",verified:true,institutionId:"INST-1",entries:[],uniquenessViolations:[]}),
    resolveAccountingIdentityFromSnapshot_: () => ({valid:true,idNuevoPlataforma:"CUR-1"}),
    buildAccountingRelatedPersonExistenceSnapshot_: () => ({verified:true,service:"NOT_REQUIRED",institutionId:"INST-1",existingTargetIds:[],targetRows:[]}),
    migrationDuplicateKeyDefinitions_: () => [],
    normalizeMigrationNaturalKey_: () => "",
    buildMigrationTargetExistenceSnapshot_: () => ({verified:true,service:"ACCOUNTING",sheet:"Cursos",institutionId:"INST-1",
      idField:"CursoID",existingTargetIds:[],targetRows:[],duplicateMatches:[],referenceErrors:[]}),
    migrationHash_: () => "preview-hash",
    migrationStableJson_: value => JSON.stringify(value),
    MIGRATION_OWNER_SCHEMAS_: {curso:schema}, SPREADSHEET_ID:"SS-1"
  };
  const context = Object.assign(defaults, overrides);
  const code = [
    extractFunction(accounting,"migrationImportRequiredFields_"),
    extractFunction(accounting,"isValidMigrationDateValue_"),
    extractFunction(accounting,"buildImportPreview_")
  ].join("\n");
  const build = new Function(...Object.keys(context), code + "\nreturn buildImportPreview_;")(...Object.values(context));
  return {build,context};
}
function basePayload(overrides = {}) {
  return Object.assign({
    nombreArchivo:"cursos.xlsx",fileDataBase64:"QUJDRA==",mimeTypeArchivo:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sessionToken:"signed-session",sistemaOrigen:"Sistema legado",tipoEntidad:"curso",destinoModulo:"ACCOUNTING",
    columnaMapeo:{identificador:"LegacyID",campos:{NombreCurso:"Nombre"}},
    filasData:[{LegacyID:"LEG-1",Nombre:"Matemáticas"}],
    analisisEstructural:{selectedSheet:"Cursos",visibleSheetCount:1,dataRowNumbers:[2]}
  },overrides);
}

test("el validador binario recibe bytes Base64 reales, MIME y devuelve hash", () => {
  const start = accounting.indexOf("function validateImportWorkbookBinary_(payload)");
  const end = accounting.indexOf("\n\n// Restored payroll",start);
  const fn = accounting.slice(start,end);
  let received = null;
  const run = new Function("validateFileBinaryIntegrity","Utilities",fn+";return validateImportWorkbookBinary_;")(
    (data,name,options)=>{received={data,name,options};return {valid:true,byteLength:4,mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      openXmlStructure:{verified:true,format:"xlsx",expandedBytes:8}};},
    {base64Decode:value=>Buffer.from(value,"base64"),DigestAlgorithm:{SHA_256:"SHA-256"},
      computeDigest:()=>[0,1,2,3]}
  );
  const result = run({nombreArchivo:"cursos.xlsx",mimeTypeArchivo:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",fileDataBase64:"QUJDRA=="});
  assert.equal(result.valid,true);
  assert.equal(result.fileHash,"00010203");
  assert.equal(received.data,"QUJDRA==");
  assert.equal(received.name,"cursos.xlsx");
  assert.equal(received.options.allowedExtensions[0],".xlsx");
  assert.equal(run({nombreArchivo:"cursos.xlsx",fileDataBase64:""}).code,"IMPORT_FILE_INVALID");
  assert.equal(run({nombreArchivo:"cursos.xlsx",mimeTypeArchivo:"application/pdf",fileDataBase64:"QUJDRA=="}).code,"IMPORT_FILE_MIME_INVALID");
});

test("las fechas de importación se validan por calendario y no por normalización permisiva de Date", () => {
  const fn = extractFunction(accounting,"isValidMigrationDateValue_");
  const valid = new Function(fn+";return isValidMigrationDateValue_;")();
  assert.equal(valid("2026-02-28"),true);
  assert.equal(valid("31/12/2026"),true);
  assert.equal(valid("2026-02-28T10:30:00.000Z"),true);
  assert.equal(valid(new Date("2026-02-28T00:00:00.000Z")),true);
  assert.equal(valid("2026-02-30"),false);
  assert.equal(valid("31/13/2026"),false);
  assert.equal(valid("2026-02-28T25:00:00Z"),false);
  assert.equal(valid(45200),false);
  assert.equal(valid("fecha inválida"),false);
});

test("el preflight exige valores para campos obligatorios y conserva filas válidas en importación parcial", () => {
  const env = buildPreviewContext();
  const result = env.build(basePayload({filasData:[
    {LegacyID:"LEG-1",Nombre:"Matemáticas"},
    {LegacyID:"LEG-2",Nombre:""}
  ],analisisEstructural:{selectedSheet:"Cursos",visibleSheetCount:1,dataRowNumbers:[2,3]}}));
  assert.equal(result.status,"success");
  assert.equal(result.validForImport,false);
  assert.equal(result.validForPartialImport,true);
  assert.equal(result.filasValidas,1);
  assert.equal(result.errores.some(item=>item.codigo==="REQUIRED_FIELD_VALUE_MISSING"&&item.fila===3),true);
  assert.equal(result.preparedRows[0].NombreCurso,"Matemáticas");
});

test("el mapeo de un campo obligatorio ausente bloquea la importación parcial", () => {
  const env = buildPreviewContext();
  const result = env.build(basePayload({columnaMapeo:{identificador:"LegacyID",campos:{} }}));
  assert.equal(result.validForImport,false);
  assert.equal(result.validForPartialImport,false);
  assert.equal(result.errores.some(item=>item.codigo==="REQUIRED_FIELD_MAPPING_MISSING"),true);
});

test("el mapeo no puede introducir campos fuera del esquema propietario", () => {
  const env = buildPreviewContext();
  const result = env.build(basePayload({columnaMapeo:{identificador:"LegacyID",campos:{NombreCurso:"Nombre",CampoInventado:"Extra"}}}));
  assert.equal(result.validForPartialImport,false);
  assert.equal(result.errores.some(item=>item.codigo==="IMPORT_FIELD_MAPPING_INVALID"),true);
});

test("el endpoint de escritura exige confirmación booleana y bloquea strings truthy", () => {
  const start = accounting.indexOf("function importDataWithColumnMapping(payload)");
  const end = accounting.indexOf("  try {\n    var actor = getVerifiedAccountingIdentity_",start);
  const fn = accounting.slice(start,end) + "\n}";
  let opened = 0;
  const preview = {status:"success",previewHash:"hash",fileHash:"a".repeat(64),validForImport:false,validForPartialImport:true};
  const run = new Function("buildImportPreview_","SpreadsheetApp",fn+";return importDataWithColumnMapping;")(
    ()=>preview,{openById:()=>{opened++;return {};}}
  );
  const stringConfirm = run({previewConfirmed:"true",previewHash:"hash",allowPartialImport:true});
  assert.equal(stringConfirm.code,"IMPORT_PREVIEW_INVALID_OR_STALE");
  const stringPartial = run({previewConfirmed:true,previewHash:"hash",allowPartialImport:"true"});
  assert.equal(stringPartial.code,"IMPORT_PREVIEW_INVALID_OR_STALE");
  assert.equal(opened,0);
});

test("el constructor de payload Excel exige y envía el archivo binario y la fila de encabezados", () => {
  const start = teacher.indexOf("function buildExcelImportPreflightPayload_(config)");
  const end = teacher.indexOf("\n    window.buildExcelImportPreflightPayload",start);
  assert.notEqual(start,-1);
  assert.notEqual(end,-1);
  const fn = teacher.slice(start,end);
  const build = new Function("window",fn+";return buildExcelImportPreflightPayload_;")({});
  const config = {nombreArchivo:"cursos.xlsx",mimeTypeArchivo:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    fileDataBase64:"QUJDRA==",sistemaOrigen:"Legado",tipoEntidad:"curso",identificador:"LegacyID",
    campos:{NombreCurso:"Nombre"},filasData:[{LegacyID:"1",Nombre:"Curso"}],headerRowIndex:2,hojaSeleccionada:"Cursos"};
  const payload = build(config);
  assert.equal(payload.fileDataBase64,"QUJDRA==");
  assert.equal(payload.mimeTypeArchivo,config.mimeTypeArchivo);
  assert.equal(payload.headerRowIndex,2);
  assert.throws(()=>build(Object.assign({},config,{fileDataBase64:""})),/IMPORT_FILE_DATA_REQUIRED/);
});

test("el analizador Excel detecta encabezados duplicados, fórmulas sin caché, filas repetidas y celdas combinadas", () => {
  const start = teacher.indexOf("function analyzeExcelWorkbook(workbook, sheetName, headerRowIndex)");
  const end = teacher.indexOf("window.analyzeExcelWorkbook = analyzeExcelWorkbook;",start);
  const fn = teacher.slice(start,end);
  const analyze = new Function("XLSX","window","validateExcelFileEnvelope",fn+";return analyzeExcelWorkbook;")({
    utils:{sheet_to_json:()=>[
      ["LegacyID","Nombre","Nombre"],
      ["LEG-1","Ana","Ana"],
      ["LegacyID","Nombre","Nombre"],
      [null,null,null]
    ]}
  }, {}, function validateExcelFileEnvelope() {});
  const sheet = {"!ref":"A1:C5","!merges":[{s:{r:1,c:0},e:{r:1,c:1}}],"A3":{f:"1+1"}};
  const result = analyze({SheetNames:["Cursos","Oculta"],Workbook:{Sheets:[{name:"Cursos",Hidden:0},{name:"Oculta",Hidden:1}]},Sheets:{Cursos:sheet,Oculta:{}}},"Cursos",1);
  const codes = result.errors.map(item=>item.code);
  assert.ok(codes.includes("DUPLICATE_HEADERS"));
  assert.ok(codes.includes("FORMULAS_WITHOUT_CACHED_VALUES"));
  assert.ok(codes.includes("REPEATED_HEADER_ROWS"));
  assert.ok(result.warnings.some(item=>item.code==="HIDDEN_SHEETS_PRESENT"));
  assert.ok(result.warnings.some(item=>item.code==="MERGED_CELLS_PRESENT"));
  assert.ok(result.warnings.some(item=>item.code==="HEADER_ROW_SHIFTED"));
});

test("el clasificador PDF del navegador distingue texto, vectores, escaneo, mixto y páginas vacías", async () => {
  const start = teacher.indexOf("window.analyzePdfDocumentStructure = async function(pdfDocument)");
  const end = teacher.indexOf("\n    function renderPdfValidationSummary_",start);
  assert.notEqual(start,-1);
  const assignment = teacher.slice(start,end).replace(/;\s*$/, "");
  const window = {pdfjsLib:{OPS:{paintImageXObject:1,paintJpegXObject:2,paintInlineImageXObject:3,
    paintImageMaskXObject:4,paintImageMaskXObjectGroup:5,constructPath:6,stroke:7}}};
  const analyze = new Function("window",assignment+";return window.analyzePdfDocumentStructure;")(window);
  const pages = [
    {text:true,image:false,vector:false},{text:false,image:false,vector:true},
    {text:false,image:true,vector:false},{text:true,image:true,vector:false},{text:false,image:false,vector:false}
  ];
  const result = await analyze({numPages:pages.length,getPage:async n=>({
    getTextContent:async()=>({items:pages[n-1].text?[{str:"texto"}]:[]}),
    getOperatorList:async()=>({fnArray:[
      ...(pages[n-1].image?[1]:[]),...(pages[n-1].vector?[6,7]:[])
    ]})
  })});
  assert.equal(result.pageCount,5);
  assert.equal(result.textPages,1);
  assert.equal(result.vectorPages,1);
  assert.equal(result.scannedPages,1);
  assert.equal(result.mixedPages,1);
  assert.equal(result.emptyPages,1);
  assert.deepEqual(result.pages.map(item=>item.classification),["DIGITAL","VECTORIAL","ESCANEADO","MIXTO","VACIA"]);
});
