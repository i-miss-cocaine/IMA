"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const academic=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
const secretary=fs.readFileSync(path.join(__dirname,"../../js/secretary.js"),"utf8");
function extract(name){const start=academic.indexOf("function "+name+"(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(academic);return academic.slice(start,m?m.index:academic.length);}
function sheet(rows){return{getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};}
test("getAdmissionRequests incluye el departamento verificado de cada solicitud",()=>{
 const ss={getSheetByName:()=>sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","DNI","Nacimiento","Responsable","Tel","Email","Estado","Canal","Obs","Exp"],["REQ-1",new Date(),"2026","1er Grado","Ana","López","ID-1","","Tutor","","","Recibida","Web","","EXP-1"]])};
 const ctx={SPREADSHEET_ID:"SS",validateRolePermission:()=>({authorized:true}),getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"DIR-1",role:"Director"}),
  SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],membershipId:""}),
  getOrCreateSheet:()=>ss.getSheetByName("SolicitudesAdmision"),assertAcademicAdmissionRequestScopeAccess_:()=>({authorized:true,departmentId:"DEP-A"}),
  persistAcademicDepartmentScopeAudit_:()=>true,normalizeString:v=>String(v||"").toLowerCase()};
 vm.runInNewContext(extract("getAdmissionRequests"),ctx);
 const r=ctx.getAdmissionRequests({fetchAll:true});
 assert.equal(r.status,"success");assert.equal(r.requests[0].departmentId,"DEP-A");
});
test("getAdmissionRequests falla cerrado si no puede resolver el departamento propietario",()=>{
 const ss={getSheetByName:()=>sheet([["SolicitudID","Fecha","Ano","Grado","Nombres","Apellidos","DNI","Nacimiento","Responsable","Tel","Email","Estado","Canal","Obs","Exp"],["REQ-1",new Date(),"2026","1er Grado","Ana","López","ID-1","","Tutor","","","Recibida","Web","","EXP-1"]])};
 const ctx={SPREADSHEET_ID:"SS",validateRolePermission:()=>({authorized:true}),getVerifiedAcademicIdentity_:()=>({authorized:true,userId:"DIR-1",role:"Director"}),
  SpreadsheetApp:{openById:()=>ss},getVerifiedAcademicDepartmentScope_:()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],membershipId:""}),
  getOrCreateSheet:()=>ss.getSheetByName("SolicitudesAdmision"),assertAcademicAdmissionRequestScopeAccess_:(()=>{let calls=0;return()=>++calls===1?{authorized:true,departmentId:"DEP-A"}:{authorized:false,code:"RESOURCE_OWNERSHIP_NOT_REGISTERED"};})(),
  persistAcademicDepartmentScopeAudit_:()=>true,normalizeString:v=>String(v||"").toLowerCase()};
 vm.runInNewContext(extract("getAdmissionRequests"),ctx);
 const r=ctx.getAdmissionRequests({fetchAll:true});
 assert.equal(r.status,"error");assert.equal(r.code,"RESOURCE_SCOPE_DENIED");
});
test("secretary UI sends the verified request department and consumes capacity response aliases",()=>{
 assert.match(secretary,/loadAdmissionCapacityStatus\(found\.anolectivo, found\.gradoSolicitado, found\.departmentId\)/);
 assert.match(secretary,/checkEnrollmentCapacity', \{ anolectivo, grado, departmentId \}/);
 assert.match(academic,/inscritosActuales: currentEnrolled/);
 assert.match(academic,/plazasReservadas: reservedSlots/);
 assert.match(academic,/cuposDisponibles: Math\.max\(0, capacidadMaxima - totalOcupados\)/);
});
