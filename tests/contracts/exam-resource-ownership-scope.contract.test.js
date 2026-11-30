"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/exam-service/Code.gs"),"utf8");
const headers=["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status","RegisteredBy","CreatedAt","UpdatedAt"];
function extractFunction(code,name){const start=code.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(code);return code.slice(start,m?m.index:code.length);}
function run(rows,scope){const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};const ctx={EXAM_RESOURCE_OWNERSHIP_REQUEST_CACHE_:new WeakMap(),EXAM_RESOURCE_OWNERSHIP_HEADERS_:headers,ss:{getSheetByName:n=>n==="ResourceOwnership"?sheet:null}};vm.runInNewContext(extractFunction(source,"assertExamResourceOwnershipForScope_"),ctx);return ctx.assertExamResourceOwnershipForScope_(ctx.ss,scope,"EXAMEN","EX-1","READ",{});}
const scope={authorized:true,userId:"DIR-1",role:"Director",institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};
test("ownership EXAM válido autoriza el departamento propietario",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).authorized,true);});
test("ownership EXAM de otro departamento se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-B","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_SCOPE_DENIED");});
test("ownership EXAM de otro tenant se deniega",()=>{const rows=[headers,["OWN-1","INST-2","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_UNVERIFIED");});
test("ownership EXAM duplicado se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-01",""],["OWN-2","INST-1","EXAMEN","EX-1","DEP-A","ACTIVE","SYS","2026-01-02",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_AMBIGUOUS");});
test("ownership EXAM inactivo se deniega",()=>{const rows=[headers,["OWN-1","INST-1","EXAMEN","EX-1","DEP-A","REVOKED","SYS","2026-01-01",""]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_UNVERIFIED");});
test("schema de ownership incompatible falla cerrado",()=>{const rows=[["InstitutionID","ResourceType","ResourceID"],["INST-1","EXAMEN","EX-1"]];assert.equal(run(rows,scope).code,"RESOURCE_OWNERSHIP_SCHEMA_INVALID");});
