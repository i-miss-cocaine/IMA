"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/accounting-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const actor={authorized:true,userId:"HR-1",role:"RecursosHumanos",institutionId:"INST-1",membershipId:"MEM-1"};
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())})};}
function makeContext(options={}){
 const stats={identityCalls:0,permissionCalls:0,permissionActions:[],opens:0,accessCalls:0,ownershipCalls:0};
 const spreadsheet={
  getSheetByName:name=>{
   if(name==="CotizacionesCompra")return sheet([["CotizacionID","SolicitudID"]]);
   if(name==="DetalleCotizacionesCompra")return sheet([["DetalleID","CotizacionID"]]);
   if(name==="ProveedoresActivos")return sheet([["ProveedorID"]]);
   if(name==="ActasAdjudicacionCompra")return sheet([["ActaID","SolicitudID"]]);
   if(name==="CatalogoCursosCapacitacion")return sheet([["CursoID"],["COURSE-1"]]);
   if(name==="InscripcionesCapacitacion")return sheet([["InscripcionID","X","UserId","X","Estado"],["ENR-1","","EMP-1","","Finalizado"]]);
   if(name==="ExpedientesLaborales")return sheet([["ExpedienteID","UserId"],["EXP-1","EMP-1"]]);
   if(name==="ResourceOwnership")return sheet([["OwnershipID"]]);
   return null;
  }
 };
 const ctx={
  SPREADSHEET_ID:"SS-1",
  getVerifiedAccountingIdentity_:()=>{stats.identityCalls++;return actor;},
  validateRolePermission:(verified,action)=>{stats.permissionCalls++;stats.permissionActions.push(action);return{authorized:options.permission!==false,code:"ROLE_PERMISSION_DENIED"};},
  purchaseQuotationAccess_:(input,ss,write,verified)=>{
   stats.accessCalls++;
   return{authorized:true,actor:verified,role:"recursoshumanos",scope:{valid:true,departmentIds:["DEP-A"],institutionWide:false}};
  },
  purchaseQuotationRequest_:()=>({solicitudId:"REQ-1",departmentId:"DEP-A",centroCosto:"CC-A",items:[]}),
  getOrCreateSheet:()=>sheet([["CotizacionID","SolicitudID","ProveedorID","FechaRecepcion","VigenciaOferta","PrecioTotal","PlazoEntregaDias","CondicionesPago","DocumentoAdjuntoUrl","EstadoSelection","Observaciones"],["QUOTE-1","REQ-1","SUP-1","2026-11-30","2026-12-31",100,5,"30 días","", "Pendiente",""]]),
  SpreadsheetApp:{openById:()=>{stats.opens++;return spreadsheet;}},
  normalizeVacationRole_:value=>String(value||"").trim().toLowerCase(),
  getVerifiedAccountingDepartmentScope_:()=>({valid:true,departmentIds:["DEP-A"],institutionWide:false}),
  assertResourceOwnershipForScope_:()=>{stats.ownershipCalls++;return{authorized:true};},
  getStats:()=>stats
 };
 return ctx;
}
for(const name of ["getPurchaseQuotations","getPurchaseQuotationMatrix","getTrainingAnalyticsReport"]){
 test(name+" exige permiso dinámico antes de abrir hojas o resolver recursos",()=>{
  const ctx=makeContext({permission:false});
  vm.runInNewContext(extract(name),ctx);
  const result=ctx[name]({solicitudId:"REQ-1"});
  assert.equal(result.code,"ROLE_PERMISSION_DENIED");
  assert.deepEqual(ctx.getStats().permissionActions,[name]);
  assert.equal(ctx.getStats().opens,0);
  assert.equal(ctx.getStats().accessCalls,0);
 });
}
test("getPurchaseQuotations conserva el listado cuando el permiso exacto está concedido",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extract("getPurchaseQuotations"),ctx);
 const result=ctx.getPurchaseQuotations({solicitudId:"REQ-1"});
 assert.equal(result.status,"success");
 assert.equal(result.cotizaciones.length,1);
 assert.equal(result.cotizaciones[0].cotizacionId,"QUOTE-1");
 assert.deepEqual(ctx.getStats().permissionActions,["getPurchaseQuotations"]);
 assert.equal(ctx.getStats().identityCalls,1);
 assert.equal(ctx.getStats().opens,1);
 assert.equal(ctx.getStats().accessCalls,1);
});
test("getPurchaseQuotationMatrix conserva la matriz cuando el permiso exacto está concedido",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extract("getPurchaseQuotationMatrix"),ctx);
 const result=ctx.getPurchaseQuotationMatrix({solicitudId:"REQ-1"});
 assert.equal(result.status,"success");
 assert.equal(result.solicitudId,"REQ-1");
 assert.equal(result.totalCotizaciones,0);
 assert.deepEqual(ctx.getStats().permissionActions,["getPurchaseQuotationMatrix"]);
 assert.equal(ctx.getStats().identityCalls,1);
 assert.equal(ctx.getStats().opens,1);
 assert.equal(ctx.getStats().accessCalls,1);
});
test("getTrainingAnalyticsReport conserva el agregado dentro del ownership del ámbito",()=>{
 const ctx=makeContext();
 vm.runInNewContext(extract("getTrainingAnalyticsReport"),ctx);
 const result=ctx.getTrainingAnalyticsReport({});
 assert.equal(result.status,"success");
 assert.equal(result.data.totalCursos,1);
 assert.equal(result.data.totalInscripciones,1);
 assert.equal(result.data.completados,1);
 assert.deepEqual(ctx.getStats().permissionActions,["getTrainingAnalyticsReport"]);
 assert.equal(ctx.getStats().identityCalls,1);
 assert.equal(ctx.getStats().opens,1);
 assert.equal(ctx.getStats().ownershipCalls,1);
});
