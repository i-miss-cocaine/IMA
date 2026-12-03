"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../..");
const accounting = fs.readFileSync(path.join(root, "backend/accounting-service/Code.gs"), "utf8");
const academic = fs.readFileSync(path.join(root, "backend/academic-service/Code.gs"), "utf8");
const user = fs.readFileSync(path.join(root, "backend/user-service/Code.gs"), "utf8");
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


test("la validación binaria rechaza archivos vacíos, truncados, MIME discordante y contenido activo", () => {
  const fn = extractFunction(academic,"validateFileBinaryIntegrity");
  const validate = new Function(fn+";return validateFileBinaryIntegrity;")();
  const pdfPrefix = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n";
  const xrefOffset = Buffer.byteLength(pdfPrefix,"utf8");
  const pdf = pdfPrefix + "xref\n0 1\n0000000000 65535 f \ntrailer\n<< /Size 1 >>\nstartxref\n" + xrefOffset + "\n%%EOF";
  const encoded = Buffer.from(pdf,"utf8").toString("base64");
  const valid = validate(encoded,"evidencia.pdf",{allowedExtensions:[".pdf"]});
  assert.equal(valid.valid,true);
  assert.equal(valid.detectedFormat,"pdf");
  assert.throws(()=>validate("","evidencia.pdf"),/FILE_MISSING|EMPTY_FILE_REJECTED/);
  assert.throws(()=>validate(Buffer.from("%PDF-1.4\ntruncated","utf8").toString("base64"),"evidencia.pdf"),/PDF_STRUCTURE_INVALID/);
  assert.throws(()=>validate("data:image/png;base64,"+encoded,"evidencia.pdf"),/FILE_MIME_MISMATCH/);
  assert.throws(()=>validate(Buffer.from(pdf+"\n/JavaScript","utf8").toString("base64"),"evidencia.pdf"),/PDF_ACTIVE_CONTENT_NOT_ALLOWED/);
  assert.throws(()=>validate(encoded,"evidencia.xlsx"),/OPENXML_ZIP_INVALID/);
});

test("el clasificador PDF del servicio separa páginas vectoriales, escaneadas, mixtas y vacías", () => {
  const start = academic.indexOf("function classifyPdfDocumentPages_(rawBytes)");
  const end = academic.indexOf("function extractPdfTextWithOcr_",start);
  assert.notEqual(start,-1);
  assert.notEqual(end,-1);
  const fn = academic.slice(start,end);
  const classify = new Function(fn+";return classifyPdfDocumentPages_;")();
  const objects = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R 5 0 R 7 0 R 9 0 R] /Count 4 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /Contents 4 0 R >> endobj",
    "4 0 obj << /Length 20 >> stream\n0 0 m 10 10 l S\nendstream endobj",
    "5 0 obj << /Type /Page /Parent 2 0 R /Contents 6 0 R >> endobj",
    "6 0 obj << /Length 30 >> stream\nBI /W 1 /H 1 /BPC 8 /CS /G ID x EI\nendstream endobj",
    "7 0 obj << /Type /Page /Parent 2 0 R /Contents 8 0 R >> endobj",
    "8 0 obj << /Length 40 >> stream\nBT /F1 12 Tf (Texto) Tj ET BI /W 1 /H 1 /BPC 8 /CS /G ID x EI\nendstream endobj",
    "9 0 obj << /Type /Page /Parent 2 0 R >> endobj"
  ].join("\n");
  const result = classify(Buffer.from(objects,"utf8"));
  assert.equal(result.verified,true);
  assert.equal(result.pageCount,4);
  assert.deepEqual(result.summary,{vectorial:1,escaneada:1,mixta:1,vacia:1,noAnalizada:0});
  assert.deepEqual(result.pages.map(page=>page.classification),["VECTORIAL","ESCANEADA","MIXTA","VACIA"]);
  assert.equal(result.requiresOcr,true);
  const encrypted = classify(Buffer.from(objects.replace("/Type /Catalog","/Type /Catalog /Encrypt 99 0 R"),"utf8"));
  assert.equal(encrypted.verified,false);
  assert.equal(encrypted.reason,"PDF_ENCRYPTED");
});


test("el preflight excluye referencias huérfanas sin descartar filas relacionadas válidas", () => {
  const studentSchema = { service:"ACADEMIC", sheet:"ExpedientesEstudiantes",
    headers:["ExpedienteID","PersonaID","CodigoInstitucional"] };
  const env = buildPreviewContext({
    MIGRATION_OWNER_SCHEMAS_: { estudiante: studentSchema },
    resolveAccountingIdentityFromSnapshot_: (snapshot, source, entity, legacyId) => ({
      valid:true, idNuevoPlataforma:legacyId === "PER-1" ? "PERSON-1" : "PERSON-2"
    }),
    buildAccountingRelatedPersonExistenceSnapshot_: () => ({
      verified:true, service:"USER", institutionId:"INST-1", existingTargetIds:["PERSON-1"], targetRows:[]
    })
  });
  const result = env.build(basePayload({
    tipoEntidad:"estudiante", destinoModulo:"ACADEMIC",
    columnaMapeo:{identificador:"LegacyID",campos:{PersonaID:"PersonaLegada"}},
    filasData:[
      {LegacyID:"LEG-1",PersonaLegada:"PER-1"},
      {LegacyID:"LEG-2",PersonaLegada:"PER-2"}
    ]
  }));
  assert.equal(result.status,"success");
  assert.equal(result.validForImport,false);
  assert.equal(result.validForPartialImport,true);
  assert.equal(result.filasValidas,1);
  assert.equal(result.preparedRows[0].PersonaID,"PERSON-1");
  assert.ok(result.errores.some(item=>item.codigo==="ORPHANED_REFERENCE"));
});


test("el validador OpenXML verifica partes DOCX y cuenta párrafos, tablas, controles y campos", () => {
  const fn = extractFunction(academic,"validateOpenXmlPackageStructure_");
  const xml = {
    "[Content_Types].xml":"<Types/>",
    "word/document.xml":"<document/>",
    "word/_rels/document.xml.rels":"<Relationships/>"
  };
  const blobs = Object.keys(xml).map(name => ({
    getName:()=>name,
    getBytes:()=>Array.from(Buffer.from(xml[name],"utf8")),
    getDataAsString:()=>xml[name]
  }));
  function node(name,children=[],attributes={}) {
    return {getName:()=>name,getChildren:()=>children,getAttribute:key=>
      Object.prototype.hasOwnProperty.call(attributes,key)?{getValue:()=>attributes[key]}:null};
  }
  const parse = source => {
    if(source.indexOf("<document")===0) return {getRootElement:()=>node("document",[
      node("p"),node("tbl"),node("sdt",[node("ffData"),node("fldChar")])
    ])};
    if(source.indexOf("<Relationships")===0) return {getRootElement:()=>node("Relationships")};
    return {getRootElement:()=>node("Types")};
  };
  const Utilities = {newBlob:value=>value,unzip:()=>blobs};
  const XmlService = {parse:parse};
  const validate = new Function("Utilities","XmlService",fn+";return validateOpenXmlPackageStructure_;")(Utilities,XmlService);
  const entries = Object.fromEntries(blobs.map(blob=>[blob.getName(),{size:blob.getBytes().length}]));
  const result = validate([], "docx", entries, 10000);
  assert.equal(result.verified,true);
  assert.equal(result.paragraphs,1);
  assert.equal(result.tables,1);
  assert.equal(result.contentControls,1);
  assert.equal(result.formFields,2);
  assert.equal(result.relationshipsVerified,true);
  const externalXml = Object.assign({},xml,{"word/_rels/document.xml.rels":"<Relationships external/>"});
  const externalBlobs = Object.keys(externalXml).map(name=>({
    getName:()=>name,getBytes:()=>Array.from(Buffer.from(externalXml[name],"utf8")),
    getDataAsString:()=>externalXml[name]
  }));
  const externalValidate = new Function("Utilities","XmlService",fn+";return validateOpenXmlPackageStructure_;")(
    {newBlob:value=>value,unzip:()=>externalBlobs},
    {parse:source=>source.indexOf("external")>=0
      ? {getRootElement:()=>node("Relationships",[node("Relationship",[],{TargetMode:"External"})])}
      : parse(source)}
  );
  const externalEntries = Object.fromEntries(externalBlobs.map(blob=>[blob.getName(),{size:blob.getBytes().length}]));
  assert.throws(()=>externalValidate([],"docx",externalEntries,10000),/OPENXML_EXTERNAL_RELATIONSHIP_NOT_ALLOWED/);
});



test("los tres servicios rechazan DOCX/XLSX cuando la validación XML no está disponible", () => {
  function zipStore(files) {
    const localParts = [], centralParts = [];
    let offset = 0;
    const u16 = value => { const b=Buffer.alloc(2); b.writeUInt16LE(value); return b; };
    const u32 = value => { const b=Buffer.alloc(4); b.writeUInt32LE(value); return b; };
    for (const [name,content] of Object.entries(files)) {
      const nameBytes=Buffer.from(name,"utf8"), data=Buffer.from(content,"utf8");
      const local=Buffer.concat([
        u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(0),
        u32(data.length),u32(data.length),u16(nameBytes.length),u16(0),nameBytes,data
      ]);
      const central=Buffer.concat([
        u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(0),
        u32(data.length),u32(data.length),u16(nameBytes.length),u16(0),u16(0),
        u16(0),u16(0),u32(0),u32(offset),nameBytes
      ]);
      localParts.push(local);centralParts.push(central);offset+=local.length;
    }
    const central=Buffer.concat(centralParts), local=Buffer.concat(localParts);
    const eocd=Buffer.concat([
      u32(0x06054b50),u16(0),u16(0),u16(centralParts.length),u16(centralParts.length),
      u32(central.length),u32(local.length),u16(0)
    ]);
    return Buffer.concat([local,central,eocd]);
  }
  const archive=zipStore({
    "[Content_Types].xml":"<Types/>",
    "word/document.xml":"<document/>"
  }).toString("base64");
  const Utilities={base64Decode:value=>Buffer.from(value,"base64")};
  for(const source of [academic,accounting,user]){
    const openXml=extractFunction(source,"validateOpenXmlPackageStructure_");
    const validator=extractFunction(source,"validateFileBinaryIntegrity");
    const validate=new Function("Utilities",openXml+"\\n"+validator+";return validateFileBinaryIntegrity;")(Utilities);
    assert.throws(()=>validate(archive,"documento.docx"),/OPENXML_XML_VALIDATION_UNAVAILABLE/);
    assert.match(validator,/OPENXML_XML_VALIDATION_UNAVAILABLE/);
  }
});
