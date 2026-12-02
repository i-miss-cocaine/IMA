"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function context(role){return{getUserVerifiedRole:()=>role,getInstitutionalReportCatalog:()=>({status:"success",catalog:[
 {id:"REP-ACAD-01",rolesPermitidos:["Profesor","Director"]},{id:"REP-CONT-01",rolesPermitidos:["Director","Contador"]}
 ]}),logStructuredEvent:()=>{},SpreadsheetApp:{openById:()=>{throw Error("legacy sheet read must not occur");}}};}
test("generateInstitutionalReport dirige el informe académico al servicio propietario sin leer hojas USER",()=>{
 const c=context("Profesor");vm.runInNewContext(extract("generateInstitutionalReport"),c);
 const r=c.generateInstitutionalReport({reportId:"REP-ACAD-01",requesterRole:"Director"});
 assert.equal(r.status,"error");assert.equal(r.code,"REPORT_SOURCE_SERVICE_REQUIRED");assert.equal(r.sourceService,"ACADEMIC");assert.equal(r.sourceAction,"getCurricularAnalyticsReport");
});
test("generateInstitutionalReport dirige comprobantes al servicio ACCOUNTING",()=>{
 const c=context("Director");vm.runInNewContext(extract("generateInstitutionalReport"),c);
 const r=c.generateInstitutionalReport({reportId:"REP-CONT-01"});
 assert.equal(r.code,"REPORT_SOURCE_SERVICE_REQUIRED");assert.equal(r.sourceService,"ACCOUNTING");assert.equal(r.sourceAction,"getPaymentVouchers");
});
test("generateInstitutionalReport rechaza un informe que no pertenece al catálogo del rol verificado",()=>{
 const c=context("Profesor");vm.runInNewContext(extract("generateInstitutionalReport"),c);
 const r=c.generateInstitutionalReport({reportId:"REP-CONT-01",requesterRole:"Director"});
 assert.equal(r.status,"error");assert.equal(r.code,"REPORT_NOT_AUTHORIZED");
});
test("generateInstitutionalReport no permite rol suministrado por cliente sin sesión verificada",()=>{
 const c=context("NO_ACCESS");vm.runInNewContext(extract("generateInstitutionalReport"),c);
 const r=c.generateInstitutionalReport({reportId:"REP-ACAD-01",requesterRole:"Director"});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");
});
test("generateInstitutionalReport no genera filas ficticias para informes sin implementación",()=>{
 const c=context("Director");vm.runInNewContext(extract("generateInstitutionalReport"),c);
 const r=c.generateInstitutionalReport({reportId:"REP-OTHER"});
 assert.equal(r.status,"error");assert.equal(r.code,"REPORT_NOT_AUTHORIZED");
});

function extractCatalog(){const start=source.indexOf("function getInstitutionalReportCatalog(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
test("el catálogo de comprobantes solo ofrece roles admitidos por el servicio ACCOUNTING",()=>{
 const run=role=>{const c={getUserVerifiedRole:()=>role};vm.runInNewContext(extractCatalog(),c);return c.getInstitutionalReportCatalog({}).catalog||[];};
 assert.equal(run("Contador").some(item=>item.id==="REP-CONT-01"),false);
 assert.equal(run("Director").some(item=>item.id==="REP-CONT-01"),true);
 assert.equal(run("Subdirector").some(item=>item.id==="REP-CONT-01"),true);
});
test("el catálogo no describe la lista de comprobantes como un estado de resultados consolidado",()=>{
 const c={getUserVerifiedRole:()=>"Director"};vm.runInNewContext(extractCatalog(),c);
 const report=c.getInstitutionalReportCatalog({}).catalog.find(item=>item.id==="REP-CONT-01");
 assert.equal(report.title,"Comprobantes de pago registrados");
 assert.match(report.description,/no constituye un estado de resultados consolidado/);
});
