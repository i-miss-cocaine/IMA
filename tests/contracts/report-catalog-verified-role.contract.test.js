"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const academic=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
const user=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(src,name){const start=src.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(src);return src.slice(start,m?m.index:src.length);}
test("ACADEMIC report catalog ignores requesterRole and uses the signed actor role",()=>{
 const ctx={getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"T-1",role:"Profesor"})};
 vm.runInNewContext(extract(academic,"getAcademicInstitutionalReportCatalog"),ctx);
 const r=ctx.getAcademicInstitutionalReportCatalog({requesterRole:"Director"});
 assert.equal(r.status,"success");assert.equal(r.userRole,"Profesor");
 assert.equal(r.catalog.some(item=>item.id==="REP-SEC-01"),false);
});
test("ACADEMIC report catalog rejects a spoofed role without verified identity",()=>{
 const ctx={getVerifiedAcademicIdentity_:()=>({authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"})};
 vm.runInNewContext(extract(academic,"getAcademicInstitutionalReportCatalog"),ctx);
 const r=ctx.getAcademicInstitutionalReportCatalog({requesterRole:"Director"});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");
});
test("USER report catalog ignores requesterRole and uses the verified session role",()=>{
 const ctx={getUserVerifiedRole:()=> "Profesor"};
 vm.runInNewContext(extract(user,"getInstitutionalReportCatalog"),ctx);
 const r=ctx.getInstitutionalReportCatalog({requesterRole:"Director"});
 assert.equal(r.status,"success");assert.equal(r.userRole,"Profesor");
 assert.equal(r.catalog.some(item=>item.id==="REP-CONT-01"),false);
});
test("USER report catalog does not fall back to a client-supplied role",()=>{
 const ctx={getUserVerifiedRole:()=> "NO_ACCESS"};
 vm.runInNewContext(extract(user,"getInstitutionalReportCatalog"),ctx);
 const r=ctx.getInstitutionalReportCatalog({requesterRole:"Director",authRole:"Director"});
 assert.equal(r.status,"error");assert.equal(r.code,"VERIFIED_IDENTITY_REQUIRED");
});
