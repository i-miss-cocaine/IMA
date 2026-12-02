"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());const state={setValue:0};return{
 getLastColumn:()=>data[0]?data[0].length:0,
 getRange:(r,c,nr,nc)=>({getValues:()=>Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(data[r-1+i]||[])[c-1+j])),setValue:value=>{state.setValue++;if(!data[r-1])data[r-1]=[];data[r-1][c-1]=value;}}),
 getDataRange:()=>({getValues:()=>data.map(row=>row.slice())}),state
};}
function harness(options={}){
 const sheets=Object.assign({},options.sheets||{}),state={inserted:0,opened:0};
 const ss={getSheetByName:name=>sheets[name]||null,insertSheet:name=>{state.inserted++;return(sheets[name]=sheet([]));}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>{state.opened++;return ss;}},
  isValidOpaqueAdmissionAccessToken:token=>options.valid!==false&&!!token,
  hashOpaqueAdmissionAccessToken:()=> "HASH",
  getOrCreateSheet:(spreadsheet,name)=>{state.inserted++;throw Error("READ_MUST_NOT_CREATE_SHEET");},state};
 vm.runInNewContext(["getExistingAdmissionTokenColumn_","getAdmissionDraft","getPublicAdmissionStatus"].map(extract).join("\n"),context);
 return{context,sheets,state};
}
test("las consultas con hoja ausente devuelven no encontrado sin crearla",()=>{
 const h=harness(),draft=h.context.getAdmissionDraft({draftAccessToken:"opaque"}),status=h.context.getPublicAdmissionStatus({accessToken:"opaque"});
 assert.equal(draft.found,false);assert.equal(status.found,false);assert.equal(h.state.inserted,0);
});
test("las consultas con encabezado de token ausente no migran el esquema durante lectura",()=>{
 const h=harness({sheets:{
  BorradoresAdmision:sheet([["BorradorID","Fecha","Usuario","PayloadJSON","Creado","Actualizado","Estado"]]),
  SolicitudesAdmision:sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","Identificacion","Nacimiento","Responsable","Telefono","Email","Estado"]])
 }});
 assert.equal(h.context.getAdmissionDraft({draftAccessToken:"opaque"}).found,false);
 assert.equal(h.context.getPublicAdmissionStatus({accessToken:"opaque"}).found,false);
 assert.equal(h.sheets.BorradoresAdmision.state.setValue,0);
 assert.equal(h.sheets.SolicitudesAdmision.state.setValue,0);
 assert.equal(h.state.inserted,0);
});
test("las consultas leen una única coincidencia existente sin modificar las hojas",()=>{
 const h=harness({sheets:{
  BorradoresAdmision:sheet([["BorradorID","Fecha","Usuario","PayloadJSON","Creado","Actualizado","Estado","AccessTokenHash"],["BOR-1","2026-11-01","USR-1","{\"campo\":\"valor\"}","","2026-11-02","Borrador","HASH"]]),
  SolicitudesAdmision:sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","Identificacion","Nacimiento","Responsable","Telefono","Email","Estado","Canal","Notas","PublicAccessTokenHash"],["ADM-1","2026-11-01","2026","7","Ana","Uno","","","","","","Enviada","","","HASH"]])
 }});
 const draft=h.context.getAdmissionDraft({draftAccessToken:"opaque"}),status=h.context.getPublicAdmissionStatus({accessToken:"opaque"});
 assert.equal(draft.found,true);assert.equal(draft.borradorId,"BOR-1");assert.deepEqual(Object.assign({},draft.draftData),{campo:"valor"});
 assert.equal(status.found,true);assert.equal(status.request.solicitudId,"ADM-1");
 assert.equal(h.state.inserted,0);
});
test("las coincidencias duplicadas de un token no seleccionan un registro arbitrario",()=>{
 const h=harness({sheets:{
  BorradoresAdmision:sheet([["BorradorID","Fecha","Usuario","PayloadJSON","Creado","Actualizado","Estado","AccessTokenHash"],["BOR-1","","","{}","","","Borrador","HASH"],["BOR-2","","","{}","","","Borrador","HASH"]]),
  SolicitudesAdmision:sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","Identificacion","Nacimiento","Responsable","Telefono","Email","Estado","Canal","Notas","PublicAccessTokenHash"],["ADM-1","","","","","","","","","","","","","","HASH"],["ADM-2","","","","","","","","","","","","","","HASH"]])
 }});
 assert.equal(h.context.getAdmissionDraft({draftAccessToken:"opaque"}).found,false);
 assert.equal(h.context.getPublicAdmissionStatus({accessToken:"opaque"}).found,false);
 assert.equal(h.state.inserted,0);
});
