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
test("revalidateAccountingIdentityAfterLock elimina el caché antes de consultar identidad",()=>{
 const payload={sessionToken:"SESSION",__imaVerifiedAccountingIdentity:{userId:"OLD"}};
 const actor={authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1",membershipId:"MEM-1"};
 let calls=0;
 const context={getVerifiedAccountingIdentity_:request=>{calls++;assert.equal(request.__imaVerifiedAccountingIdentity,undefined);return actor;}};
 vm.runInNewContext(extract("revalidateAccountingIdentityAfterLock_"),context);
 const result=context.revalidateAccountingIdentityAfterLock_(payload,actor);
 assert.equal(result,actor);
 assert.equal(calls,1);
});
test("revalidateAccountingIdentityAfterLock detecta cambios de usuario, rol, institución y membresía",()=>{
 const expected={authorized:true,userId:"EMP-1",role:"Empleado",institutionId:"INST-1",membershipId:"MEM-1"};
 for(const changed of [
  {...expected,userId:"EMP-2"},
  {...expected,role:"Director"},
  {...expected,institutionId:"INST-2"},
  {...expected,membershipId:"MEM-2"}
 ]){
  const context={getVerifiedAccountingIdentity_:()=>changed};
  vm.runInNewContext(extract("revalidateAccountingIdentityAfterLock_"),context);
  const result=context.revalidateAccountingIdentityAfterLock_({sessionToken:"SESSION"},expected);
  assert.equal(result.authorized,false);
  assert.equal(result.code,"VERIFIED_IDENTITY_CHANGED");
 }
});
test("revalidateAccountingIdentityAfterLock falla cerrado si la sesión ya no es válida",()=>{
 const context={getVerifiedAccountingIdentity_:()=>({authorized:false,code:"SESSION_REVOKED"})};
 vm.runInNewContext(extract("revalidateAccountingIdentityAfterLock_"),context);
 const result=context.revalidateAccountingIdentityAfterLock_({sessionToken:"SESSION"},{userId:"EMP-1"});
 assert.equal(result.authorized,false);
 assert.equal(result.code,"SESSION_REVOKED");
});
for(const name of ["uploadEmployeeDocument","generateSchoolDocument","verifySchoolDocumentByCUV","uploadPaymentVoucher","getPaymentVouchers","revokeLegacyPaymentVoucherPublicLinks","getPaymentVoucherFile","reviewPaymentVoucher"]){
 test(name+" refresca la identidad después de adquirir el lock",()=>{
  const fn=extract(name);
  const lockIndex=fn.indexOf("lock.tryLock");
  const refreshIndex=fn.indexOf("revalidateAccountingIdentityAfterLock_");
  assert.ok(lockIndex>=0,"La operación debe conservar su lock");
  assert.ok(refreshIndex>lockIndex,"La identidad debe refrescarse después del lock");
 });
}
test("getEmployeeDocumentFile reutiliza identidad y permiso validados antes del lock",()=>{
 const fn=extract("getEmployeeDocumentFile");
 const lockIndex=fn.indexOf("lock.tryLock");
 assert.ok(lockIndex>=0,"La descarga debe conservar su lock");
 assert.doesNotMatch(fn,/revalidateAccountingIdentityAfterLock_/);
 assert.equal((fn.match(/validateRolePermission\\(/g)||[]).length,1,"El permiso se evalúa una sola vez por solicitud");
});

test("uploadEmployeeDocument reutiliza el actor fresco para validar ownership",()=>{
 const fn=extract("uploadEmployeeDocument");
 assert.match(fn,/assertEmployeeExpedienteScopeAccess_\(\s*input\s*,\s*ss\s*,\s*expedienteId\s*,\s*refreshedActor\s*\)/);
});


for(const name of ["reviewVacationRequest","recordMedicalLeave","submitAttendanceCorrection","reviewAttendanceCorrection","requestEmployeeLoanAdvance","approveEmployeeLoanAdvance","manageEmployeeLoanAdvance","manageAssetItem","assignAssetCustody","returnAssetCustody","recordAccountingJournalEntry"]){
 test(name+" invalida identidad cacheada después de adquirir el lock",()=>{
  const fn=extract(name);
  const lockIndex=Math.max(fn.indexOf("lock.tryLock"),fn.indexOf("lock.waitLock"));
  const refreshIndex=fn.indexOf("revalidateAccountingIdentityAfterLock_");
  assert.ok(lockIndex>=0,"La operación debe conservar el lock");
  assert.ok(refreshIndex>lockIndex,"La identidad debe refrescarse después del lock");
 });
}


test("getTransportEfficiencyMetrics invalida identidad cacheada después de adquirir el lock",()=>{
 const fn=extract("getTransportEfficiencyMetrics");
 const lockIndex=fn.indexOf("lock.tryLock");
 const refreshIndex=fn.indexOf("revalidateAccountingIdentityAfterLock_(data, actor)");
 assert.ok(lockIndex>=0,"La analítica debe conservar el lock de lectura");
 assert.ok(refreshIndex>lockIndex,"La identidad debe refrescarse después de esperar el lock");
 assert.match(fn,/validateRolePermission\(lockedActor,\s*"getTransportEfficiencyMetrics"\)/);
 assert.match(fn,/transportManagementReadScope_\(data,\s*ss,\s*lockedActor,\s*scope\)/);
});
