"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(name){const start=source.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const m=next.exec(source);return source.slice(start,m?m.index:source.length);}
function sheet(rows,options={}){let data=rows.map(r=>r.slice()),writes=0;function fail(mode){writes++;const configured=options.failWrites&&options.failWrites[writes];if(configured==="before")throw Error("SCHEDULE_SHEET_WRITE_FAILED_"+writes);return configured;}return{
 getLastRow:()=>data.length,getLastColumn:()=>data[0]?data[0].length:0,
 getDataRange:()=>({getValues:()=>data.map(r=>r.slice())}),
 appendRow:r=>{const mode=fail();data.push(r.slice());if(mode==="after")throw Error("SCHEDULE_SHEET_WRITE_ACK_LOST_"+writes);},
 getRange:(row,col,nr,nc)=>({setValue:v=>{if(!data[row-1])data[row-1]=[];data[row-1][col-1]=v;},setValues:values=>{const mode=fail();for(let i=0;i<nr;i++){if(!data[row-1+i])data[row-1+i]=[];for(let j=0;j<nc;j++)data[row-1+i][col-1+j]=values[i][j];}if(mode==="after")throw Error("SCHEDULE_SHEET_WRITE_ACK_LOST_"+writes);}}),
 deleteRow:row=>{const mode=fail();data.splice(row-1,1);if(mode==="after")throw Error("SCHEDULE_SHEET_DELETE_ACK_LOST_"+writes);},
 rows:()=>data.map(r=>r.slice())
};}
const offerHeaders=["OfertaID","AnoID","SedeID","Grado","Seccion","AsignaturaID","PlanID","Modalidad","CapacidadMax","Estado","CodigoClase","PeriodoID"];
const scheduleHeaders=["HorarioID","OfertaID","DiaSemana","HoraInicio","HoraFin","AulaCodigo","DocenteUserId","Estado","UltimaModificacion"];
function context(opts={}){
 const state={identityCalls:0,scopeCalls:0,lockCalls:0,scheduleReads:0};
 const sheets={HorariosClase:sheet([scheduleHeaders]),DepartamentosAcademicos:sheet([["DepartamentoID","Nombre","JefeUserID","Estado"],["DEP-A","A","DIR","Activo"],["DEP-B","B","DIR","Activo"]]),AsignacionesDocentes:sheet([["AsignacionID","OfertaID","DocenteUserId","RolDocente","FechaInicio","FechaFin","Estado"],["ASG-A","OFE-A","T-A","Titular","","","Activo"],["ASG-B","OFE-B","T-B","Titular","","","Activo"]]),SedesAulas:sheet([["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],["S1","E1","ROOM-A","Aula A",30,"Normal","Activo"],["S1","E1","ROOM-B","Aula B",30,"Normal","Activo"]]),ResourceOwnership:sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"]])};
 Object.assign(sheets,opts.sheets||{});
 const offers=opts.offers||[{ofertaId:"OFE-A",departmentId:"DEP-A",materia:"Matemáticas",anoId:"2026",grado:"7",seccion:"A",capacidadMax:30,estado:"Activa"},{ofertaId:"OFE-B",departmentId:"DEP-B",materia:"Ciencias",anoId:"2026",grado:"8",seccion:"B",capacidadMax:30,estado:"Activa"}];
 const ctx={SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({getSheetByName:n=>{if(n==="HorariosClase")state.scheduleReads++;return sheets[n]||null;}})},getOrCreateSheet:(ss,n)=>sheets[n]||(sheets[n]=sheet([])),LockService:{getScriptLock:()=>({tryLock:()=>{state.lockCalls++;return opts.locked!==false;},releaseLock:()=>{ctx.released=(ctx.released||0)+1;state.releases=(state.releases||0)+1;}})},Utilities:{getUuid:()=>"UUID-1234-5678"},getVerifiedAcademicIdentity_:()=>{state.identityCalls++;return opts.actorSequence?opts.actorSequence[Math.min(state.identityCalls-1,opts.actorSequence.length-1)]:opts.actor||{authorized:true,userId:"DIR-1",role:"Director"};},getVerifiedAcademicDepartmentScope_:()=>{state.scopeCalls++;return opts.scopeSequence?opts.scopeSequence[Math.min(state.scopeCalls-1,opts.scopeSequence.length-1)]:opts.scope||{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false};},getAcademicOfferDepartmentIndex_:()=>opts.index||{authorized:true,offers,byId:Object.fromEntries(offers.map(o=>[o.ofertaId,o]))},validateRolePermission:()=>({authorized:opts.permission!==false}),academicDepartmentScopeAllows_:(scope,id)=>!!scope&&scope.authorized===true&&!!scope.institutionId&&(scope.institutionWide===true||(scope.departmentIds||[]).includes(id)),isAcademicOfferActive:s=>["activa","activo"].includes(String(s||"").toLowerCase()),getAcademicTeacherAssignedOfferIds_:()=>({authorized:true,offerIds:{"OFE-A":true}}),checkScheduleConflict:opts.conflict||(()=>({hasConflict:false})),logStructuredEvent:()=>{},assertResourceOwnershipForScope_:(ss,scope,type,id)=>{const rows=sheets.ResourceOwnership.rows().slice(1),matches=rows.filter(r=>r[1]===scope.institutionId&&r[2]===type&&r[3]===id&&r[5]==="ACTIVE");if(matches.length!==1)return{authorized:false,code:matches.length?"RESOURCE_OWNERSHIP_AMBIGUOUS":"RESOURCE_OWNERSHIP_UNVERIFIED"};const departmentId=String(matches[0][4]||"").trim();return departmentId&&(scope.institutionWide===true||(scope.departmentIds||[]).some(value=>String(value||"").trim()===departmentId))?{authorized:true,departmentId}:{authorized:false,code:"RESOURCE_SCOPE_DENIED"};}};
 vm.runInNewContext(["getAcademicScheduleColumnMap_","createClassSchedule","deleteClassSchedule","exportBulkClassSchedules","importBulkClassSchedules","publishClassSchedules","getAcademicScheduleVersionScopeContext_","filterAcademicScheduleVersionBlocks_","getScheduleVersions","compareScheduleVersions","restoreScheduleVersion","getDepartmentAcademicPlanning","getPlanningQualityAndOccupancyReport","assertAcademicAdmissionRequestScopeAccess_"].map(extract).join("\n"),ctx);
 ctx.sheets=sheets;ctx.state=state;return ctx;
}
test("createClassSchedule rechaza identidad ausente y no escribe",()=>{const c=context({actor:{authorized:false}});assert.throws(()=>c.createClassSchedule({ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}),/VERIFIED_IDENTITY_REQUIRED/);assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("createClassSchedule impide crear horario para oferta de otro departamento",()=>{const c=context();assert.throws(()=>c.createClassSchedule({ofertaId:"OFE-B",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}),/RESOURCE_SCOPE_DENIED/);assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("createClassSchedule crea dentro del departamento y libera el lock",()=>{const c=context();const r=c.createClassSchedule({ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"});assert.equal(r.status,"success");assert.equal(c.sheets.HorariosClase.rows()[1][1],"OFE-A");assert.equal(c.released,1);});
test("deleteClassSchedule no desactiva horario de otro departamento",()=>{const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-B","OFE-B","Lunes","08:00","09:00","ROOM-B","T-B","Activo",""]])}});assert.throws(()=>c.deleteClassSchedule({horarioId:"SCH-B"}),/RESOURCE_SCOPE_DENIED/);assert.equal(c.sheets.HorariosClase.rows()[1][7],"Activo");});
test("deleteClassSchedule desactiva solo horario del ámbito",()=>{const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});assert.equal(c.deleteClassSchedule({horarioId:"SCH-A"}).status,"success");assert.equal(c.sheets.HorariosClase.rows()[1][7],"Inactivo");});
test("deleteClassSchedule falla cerrado ante ID ambiguo",()=>{const row=["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""];const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,row,row])}});assert.throws(()=>c.deleteClassSchedule({horarioId:"SCH-A"}),/SCHEDULE_ID_AMBIGUOUS/);});
test("importBulkClassSchedules no escribe filas de otro departamento",()=>{const c=context();const r=c.importBulkClassSchedules({filas:[{horarioId:"NEW-B",ofertaId:"OFE-B",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]});assert.equal(r.status,"warning");assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("importBulkClassSchedules valida todo el lote antes de escribir y detecta solapamiento interno",()=>{const c=context();const r=c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00",aulaCodigo:"ROOM-A"},{horarioId:"N2",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:30",horaFin:"09:30",aulaCodigo:"ROOM-A"}]});assert.equal(r.status,"warning");assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("importBulkClassSchedules escribe lote autorizado después de validar",()=>{const c=context();const r=c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]});assert.equal(r.status,"success");assert.equal(c.sheets.HorariosClase.rows().length,2);assert.equal(c.sheets.HorariosClase.rows()[1][1],"OFE-A");});

test("importBulkClassSchedules revierte las escrituras anteriores si falla una escritura posterior",()=>{
 const previous=["OLD","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Activo","OLD-TS"];
 const scheduleSheet=sheet([scheduleHeaders,previous],{failWrites:{2:"before"}});
 const c=context({sheets:{HorariosClase:scheduleSheet}});
 assert.throws(()=>c.importBulkClassSchedules({filas:[
  {horarioId:"OLD",ofertaId:"OFE-A",diaSemana:"Martes",horaInicio:"10:00",horaFin:"11:00"},
  {horarioId:"NEW",ofertaId:"OFE-A",diaSemana:"Miércoles",horaInicio:"11:00",horaFin:"12:00"}
 ]}),/SCHEDULE_SHEET_WRITE_FAILED_2/);
 const rows=scheduleSheet.rows();
 assert.equal(rows.length,2);assert.deepEqual(rows[1],previous);
});
test("importBulkClassSchedules reconcilia un append con ACK perdido sin duplicar ni revertir el lote",()=>{
 const scheduleSheet=sheet([scheduleHeaders],{failWrites:{2:"after"}});
 const c=context({sheets:{HorariosClase:scheduleSheet}});
 const result=c.importBulkClassSchedules({filas:[
  {horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"},
  {horarioId:"N2",ofertaId:"OFE-A",diaSemana:"Martes",horaInicio:"09:00",horaFin:"10:00"}
 ]});
 assert.equal(result.status,"success");assert.equal(scheduleSheet.rows().length,3);
 assert.equal(scheduleSheet.rows()[1][0],"N1");assert.equal(scheduleSheet.rows()[2][0],"N2");
});
test("importBulkClassSchedules conserva columnas adicionales y respeta el orden real del esquema",()=>{
 const reordered=["OfertaID","HorarioID","DiaSemana","HoraInicio","HoraFin","AulaCodigo","DocenteUserId","Estado","UltimaModificacion","Notas"];
 const scheduleSheet=sheet([reordered]);
 const c=context({sheets:{HorariosClase:scheduleSheet}});
 const result=c.importBulkClassSchedules({filas:[{horarioId:"R1",ofertaId:"OFE-A",diaSemana:"Jueves",horaInicio:"08:00",horaFin:"09:00"}]});
 assert.equal(result.status,"success");
 const row=scheduleSheet.rows()[1];
 assert.equal(row[0],"OFE-A");assert.equal(row[1],"R1");assert.equal(row[2],"Jueves");assert.equal(row[9],"");
});
test("importBulkClassSchedules informa rollback incompleto y no oculta la fila que no pudo restaurar",()=>{
 const previous=["OLD","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Activo","OLD-TS"];
 const scheduleSheet=sheet([scheduleHeaders,previous],{failWrites:{2:"before",3:"before"}});
 const c=context({sheets:{HorariosClase:scheduleSheet}});
 assert.throws(()=>c.importBulkClassSchedules({filas:[
  {horarioId:"OLD",ofertaId:"OFE-A",diaSemana:"Martes",horaInicio:"10:00",horaFin:"11:00"},
  {horarioId:"NEW",ofertaId:"OFE-A",diaSemana:"Miércoles",horaInicio:"11:00",horaFin:"12:00"}
 ]}),/SCHEDULE_IMPORT_ROLLBACK_INCOMPLETE/);
 assert.equal(scheduleSheet.rows().length,2);assert.equal(scheduleSheet.rows()[1][2],"Martes");
});

test("getDepartmentAcademicPlanning filtra departamentos, ofertas y asignaciones",()=>{const c=context();const r=c.getDepartmentAcademicPlanning({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data.departamentos,d=>d.departamentoId),["DEP-A"]);assert.deepEqual(Array.from(r.data.vacantes,o=>o.ofertaId),[]);assert.deepEqual(Array.from(r.data.asignaciones,a=>a.ofertaId),["OFE-A"]);});
test("getDepartmentAcademicPlanning deniega filtro de departamento ajeno",()=>{const c=context();assert.equal(c.getDepartmentAcademicPlanning({departamentoId:"DEP-B"}).code,"RESOURCE_SCOPE_DENIED");});
test("reporte de ocupación incluye solo aulas con ownership único del tenant y departamento",()=>{const ownership=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN-A","INST-1","AULA","ROOM-A","DEP-A","ACTIVE"],["OWN-B","INST-1","AULA","ROOM-B","DEP-B","ACTIVE"]]);const c=context({sheets:{ResourceOwnership:ownership,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""],["B","OFE-B","Lunes","09:00","10:00","ROOM-B","T-B","Activo",""]])}});const r=c.getPlanningQualityAndOccupancyReport({});assert.equal(r.status,"success");assert.equal(r.report.indicadores.totalBloques,1);assert.deepEqual(Array.from(r.report.aulasOcupacion,x=>x.codigo),["ROOM-A"]);});
test("solicitud de admisión sin ownership no se autoriza ni con alcance institucional global",()=>{const c=context({scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true}});const r=c.assertAcademicAdmissionRequestScopeAccess_( {getSheetByName:n=>c.sheets[n]||null}, c.getVerifiedAcademicDepartmentScope_(), "ADM-1", {}, "READ");assert.equal(r.authorized,false);});
test("solicitud de admisión con ownership de otro tenant se deniega",()=>{const ownership=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN","INST-2","SOLICITUD_ADMISION","ADM-1","DEP-A","ACTIVE"]]);const c=context({scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true},sheets:{ResourceOwnership:ownership}});const ss={getSheetByName:n=>c.sheets[n]||null};const r=c.assertAcademicAdmissionRequestScopeAccess_(ss,c.getVerifiedAcademicDepartmentScope_(),"ADM-1",{},"READ");assert.equal(r.authorized,false);});

// Scope regression contract for schedule mutations and admission tenant ownership.

test("createClassSchedule falla sin mutar si no adquiere el lock",()=>{const c=context({locked:false});assert.throws(()=>c.createClassSchedule({ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}),/SCHEDULE_LOCK_TIMEOUT/);assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("deleteClassSchedule falla sin desactivar cuando el lock está ocupado",()=>{const c=context({locked:false,sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});assert.throws(()=>c.deleteClassSchedule({horarioId:"SCH-A"}),/SCHEDULE_LOCK_TIMEOUT/);assert.equal(c.sheets.HorariosClase.rows()[1][7],"Activo");});
test("importBulkClassSchedules falla sin escribir cuando el lock está ocupado",()=>{const c=context({locked:false});assert.throws(()=>c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]}),/SCHEDULE_IMPORT_LOCK_TIMEOUT/);assert.equal(c.sheets.HorariosClase.rows().length,1);});
test("importBulkClassSchedules rechaza IDs duplicados dentro del lote sin escrituras parciales",()=>{const c=context();const row={horarioId:"DUP",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"};const r=c.importBulkClassSchedules({filas:[row,row]});assert.equal(r.status,"warning");assert.equal(c.sheets.HorariosClase.rows().length,1);assert.equal(r.conflictos[0].reason,"DUPLICATE_IMPORT_ID");});
test("solicitud de admisión con ownership activo del tenant y departamento puede consultarse",()=>{const own=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN","INST-1","SOLICITUD_ADMISION","ADM-OK","DEP-A","ACTIVE"]]);const c=context({sheets:{ResourceOwnership:own}});const ss={getSheetByName:n=>c.sheets[n]||null};const r=c.assertAcademicAdmissionRequestScopeAccess_(ss,c.getVerifiedAcademicDepartmentScope_(),"ADM-OK",{},"READ");assert.equal(r.authorized,true);});

// Lock and tenant-boundary regression cases are included in this contract.


test("publishClassSchedules exige permiso e identidad verificados antes de publicar",()=>{
 const deniedPermission=context({permission:false,sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""]])}});
 assert.equal(deniedPermission.publishClassSchedules({}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(deniedPermission.sheets.HorariosClase.rows()[1][7],"Borrador");
 const deniedIdentity=context({actor:{authorized:false},sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""]])}});
 assert.equal(deniedIdentity.publishClassSchedules({}).code,"VERIFIED_IDENTITY_REQUIRED");
 assert.equal(deniedIdentity.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("publishClassSchedules publica solo borradores del departamento y limita la instantánea",()=>{
 const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,
  ["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""],
  ["SCH-B","OFE-B","Martes","09:00","10:00","ROOM-B","T-B","Borrador",""]])}});
 const result=c.publishClassSchedules({authUserId:"ATTACKER",authRole:"Administrador"});
 assert.equal(result.status,"success");
 assert.equal(result.publishedCount,1);
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Activo");
 assert.equal(c.sheets.HorariosClase.rows()[2][7],"Borrador");
 const version=c.sheets.VersionesHorarios.rows()[0];
 assert.equal(version[5],"DIR-1");
 assert.match(version[4],/SCH-A/);
 assert.doesNotMatch(version[4],/SCH-B/);
});
test("publishClassSchedules rechaza filtros de oferta con tipo inválido",()=>{
 const c=context();
 assert.equal(c.publishClassSchedules({ofertaIds:"OFE-A"}).code,"SCHEDULE_OFFER_FILTER_INVALID");
 assert.equal(c.sheets.HorariosClase.rows().length,1);
});
test("publishClassSchedules no activa ofertas inactivas",()=>{
 const offers=[{ofertaId:"OFE-A",departmentId:"DEP-A",materia:"Matemáticas",anoId:"2026",estado:"Inactiva"}];
 const c=context({offers,sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""]])}});
 const result=c.publishClassSchedules({});
 assert.equal(result.status,"success");
 assert.equal(result.publishedCount,0);
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("publishClassSchedules rechaza un filtro explícito de oferta fuera del ámbito",()=>{
 const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,["SCH-B","OFE-B","Lunes","08:00","09:00","ROOM-B","T-B","Borrador",""]])}});
 const result=c.publishClassSchedules({ofertaIds:["OFE-B"]});
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("publishClassSchedules filtra por el año de la oferta, no por subcadena del ID",()=>{
 const offers=[
  {ofertaId:"OFE-2026-A",departmentId:"DEP-A",anoId:"2026",estado:"Activa"},
  {ofertaId:"OFE-2027-A",departmentId:"DEP-A",anoId:"2027",estado:"Activa"}
 ];
 const c=context({scope:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A","DEP-B"],institutionWide:false},offers,
  sheets:{HorariosClase:sheet([scheduleHeaders,
   ["SCH-26","OFE-2026-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""],
   ["SCH-27","OFE-2027-A","Martes","09:00","10:00","ROOM-B","T-B","Borrador",""]])}});
 const result=c.publishClassSchedules({anoLectivo:"2027"});
 assert.equal(result.status,"success");
 assert.equal(result.publishedCount,1);
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
 assert.equal(c.sheets.HorariosClase.rows()[2][7],"Activo");
});
test("publishClassSchedules excluye ofertas sin propiedad verificable",()=>{
 const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,
  ["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""],
  ["SCH-X","OFE-UNKNOWN","Martes","09:00","10:00","ROOM-B","T-B","Borrador",""]])}});
 const result=c.publishClassSchedules({});
 assert.equal(result.status,"success");
 assert.equal(result.publishedCount,1);
 assert.equal(c.sheets.HorariosClase.rows()[2][7],"Borrador");
});
test("publishClassSchedules rechaza IDs ambiguos sin escrituras parciales",()=>{
 const row=["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""];
 const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,row,row])}});
 const result=c.publishClassSchedules({});
 assert.equal(result.code,"SCHEDULE_ID_AMBIGUOUS");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
 assert.equal(c.sheets.HorariosClase.rows()[2][7],"Borrador");
});
test("publishClassSchedules no escribe si hay conflictos o el lock está ocupado",()=>{
 const row=["SCH-A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Borrador",""];
 const conflict=context({conflict:()=>({hasConflict:true,reason:"ROOM_CONFLICT"}),sheets:{HorariosClase:sheet([scheduleHeaders,row])}});
 assert.equal(conflict.publishClassSchedules({}).code,"SCHEDULE_CONFLICTS_FOUND");
 assert.equal(conflict.sheets.HorariosClase.rows()[1][7],"Borrador");
 const locked=context({locked:false,sheets:{HorariosClase:sheet([scheduleHeaders,row])}});
 assert.equal(locked.publishClassSchedules({}).code,"SCHEDULE_PUBLISH_LOCK_TIMEOUT");
 assert.equal(locked.sheets.HorariosClase.rows()[1][7],"Borrador");
});


const versionHeaders=["VersionID","AnoLectivo","Descripcion","TotalBloques","BloquesJSON","CreadoPor","Timestamp"];
function versionRow(id,blocks){return[id,"2026","Matriz publicada",blocks.length,JSON.stringify(blocks),"STAFF-1","2026-11-30T12:00:00.000Z"];}
function block(id,offerId,start="08:00",day="Lunes"){return{horarioId:id,ofertaId:offerId,diaSemana:day,horaInicio:start,horaFin:"09:00",aulaCodigo:"ROOM-A",docenteUserId:"T-A",estado:"Activo"};}
test("las versiones de ofertas inactivas no se exponen ni se restauran",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-INACTIVE",[block("SCH-A","OFE-A")])]);
 const offers=[{ofertaId:"OFE-A",departmentId:"DEP-A",materia:"Matemáticas",anoId:"2026",estado:"Inactiva"}];
 const schedules=sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Borrador",""]]);
 const c=context({offers,sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 assert.deepEqual(Array.from(c.getScheduleVersions({}).data),[]);
 assert.equal(c.restoreScheduleVersion({versionId:"VER-INACTIVE",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"}).code,"RESOURCE_NOT_FOUND");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("getScheduleVersions muestra solo versiones con bloques del ámbito y no revela conteos ajenos",()=>{
 const versions=sheet([versionHeaders,
  versionRow("VER-MIX",[block("SCH-A","OFE-A"),block("SCH-B","OFE-B")]),
  versionRow("VER-B",[block("SCH-B","OFE-B")])]);
 const c=context({sheets:{VersionesHorarios:versions}});
 const result=c.getScheduleVersions({});
 assert.equal(result.status,"success");
 assert.deepEqual(Array.from(result.data.map(x=>x.versionId)),["VER-MIX"]);
 assert.equal(result.data[0].totalBloques,1);
 assert.equal(result.data[0].creadoPor,null);
});
test("compareScheduleVersions limita ambos snapshots a bloques visibles",()=>{
 const versions=sheet([versionHeaders,
  versionRow("VER-A",[block("SCH-A","OFE-A","08:00"),block("SCH-B","OFE-B","09:00")]),
  versionRow("VER-B",[block("SCH-A","OFE-A","08:30"),block("SCH-B","OFE-B","10:00")])]);
 const c=context({sheets:{VersionesHorarios:versions}});
 const result=c.compareScheduleVersions({versionIdA:"VER-A",versionIdB:"VER-B"});
 assert.equal(result.status,"success");
 assert.equal(result.diff.resumen.totalModificados,1);
 assert.equal(result.diff.modificados[0].id,"SCH-A");
 assert.equal(result.diff.modificados[0].versionB.horaInicio,"08:30");
});
test("compareScheduleVersions limita el estado vivo al departamento y no expone ofertas ajenas",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-A",[block("SCH-A","OFE-A","08:00")])]);
 const schedules=sheet([scheduleHeaders,
  ["SCH-A","OFE-A","Lunes","08:30","09:00","ROOM-A","T-A","Activo",""],
  ["SCH-B","OFE-B","Martes","09:00","10:00","ROOM-B","T-B","Activo",""]]);
 const c=context({sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 const result=c.compareScheduleVersions({versionIdA:"VER-A"});
 assert.equal(result.status,"success");
 assert.equal(result.diff.resumen.totalModificados,1);
 assert.deepEqual(Array.from(result.diff.modificados.map(x=>x.id)),["SCH-A"]);
});
test("restoreScheduleVersion restaura únicamente los bloques del departamento autorizado",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-MIX",[block("SCH-A","OFE-A","08:00"),block("SCH-B","OFE-B","09:00")])]);
 const schedules=sheet([scheduleHeaders,
  ["SCH-A","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Borrador",""],
  ["SCH-B","OFE-B","Martes","10:00","11:00","ROOM-B","T-B","Borrador",""]]);
 const c=context({sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 const result=c.restoreScheduleVersion({versionId:"VER-MIX",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"});
 assert.equal(result.status,"success");
 assert.equal(result.restoredCount,1);
 assert.equal(c.sheets.HorariosClase.rows()[1][3],"08:00");
 assert.equal(c.sheets.HorariosClase.rows()[2][3],"10:00");
 const latest=c.sheets.VersionesHorarios.rows().slice(-1)[0];
 assert.equal(latest[3],1);
 assert.doesNotMatch(latest[4],/SCH-B/);
 assert.equal(latest[5],"DIR-1");
});
test("restoreScheduleVersion rechaza versión fuera del ámbito sin modificar horarios",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-B",[block("SCH-B","OFE-B")])]);
 const schedules=sheet([scheduleHeaders,["SCH-B","OFE-B","Lunes","07:00","08:00","ROOM-B","T-B","Borrador",""]]);
 const c=context({sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 const result=c.restoreScheduleVersion({versionId:"VER-B",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"});
 assert.equal(result.code,"RESOURCE_NOT_FOUND");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("restoreScheduleVersion falla cerrado si el lock está ocupado",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-A",[block("SCH-A","OFE-A")])]);
 const schedules=sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Borrador",""]]);
 const c=context({locked:false,sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 const result=c.restoreScheduleVersion({versionId:"VER-A",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"});
 assert.equal(result.code,"SCHEDULE_RESTORE_LOCK_TIMEOUT");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("restoreScheduleVersion compensa cambios si falla la escritura de la nueva versión",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-A",[block("SCH-A","OFE-A")])]);
 versions.appendRow=()=>{throw Error("VERSION_WRITE_FAILED");};
 const schedules=sheet([scheduleHeaders,["SCH-A","OFE-A","Lunes","07:00","08:00","ROOM-A","T-A","Borrador",""]]);
 const c=context({sheets:{VersionesHorarios:versions,HorariosClase:schedules}});
 const result=c.restoreScheduleVersion({versionId:"VER-A",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"});
 assert.equal(result.code,"SCHEDULE_RESTORE_WRITE_FAILED");
 assert.equal(c.sheets.HorariosClase.rows()[1][3],"07:00");
 assert.equal(c.sheets.HorariosClase.rows()[1][7],"Borrador");
});
test("los endpoints de versiones exigen permiso de operación",()=>{
 const versions=sheet([versionHeaders,versionRow("VER-A",[block("SCH-A","OFE-A")])]);
 const c=context({permission:false,sheets:{VersionesHorarios:versions}});
 assert.equal(c.getScheduleVersions({}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(c.compareScheduleVersions({versionIdA:"VER-A"}).code,"ROLE_PERMISSION_DENIED");
 assert.equal(c.restoreScheduleVersion({versionId:"VER-A",codigoConfirmacion:"RESTORE-SCHEDULE-CONFIRMED"}).code,"ROLE_PERMISSION_DENIED");
});

test("reporte de ocupación excluye aulas sin ownership verificable",()=>{const c=context({sheets:{HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]]),SedesAulas:sheet([["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],["S1","E1","ROOM-A","Aula A",30,"Normal","Activo"]])}});const r=c.getPlanningQualityAndOccupancyReport({});assert.equal(r.status,"success");assert.equal(r.report.indicadores.totalBloques,0);assert.equal(r.report.aulasOcupacion.length,0);assert.doesNotMatch(r.report.csvData,/ROOM-A|Aula A/);});
test("reporte de ocupación excluye ownership de otro tenant y propiedad ambigua",()=>{const otherTenant=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN","INST-2","AULA","ROOM-A","DEP-A","ACTIVE"]]);const c1=context({sheets:{ResourceOwnership:otherTenant,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});assert.equal(c1.getPlanningQualityAndOccupancyReport({}).report.indicadores.totalBloques,0);const duplicate=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN-1","INST-1","AULA","ROOM-A","DEP-A","ACTIVE"],["OWN-2","INST-1","AULA","ROOM-A","DEP-B","ACTIVE"]]);const c2=context({sheets:{ResourceOwnership:duplicate,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});assert.equal(c2.getPlanningQualityAndOccupancyReport({}).report.indicadores.totalBloques,0);});
test("reporte de ocupación excluye códigos de aula duplicados en el catálogo",()=>{const ownership=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN","INST-1","AULA","ROOM-A","DEP-A","ACTIVE"]]);const rooms=sheet([["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],["S1","E1","ROOM-A","Aula A",30,"Normal","Activo"],["S1","E2","ROOM-A","Aula duplicada",20,"Normal","Activo"]]);const c=context({sheets:{ResourceOwnership:ownership,SedesAulas:rooms,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});assert.equal(c.getPlanningQualityAndOccupancyReport({}).report.indicadores.totalBloques,0);assert.equal(c.getPlanningQualityAndOccupancyReport({}).report.aulasOcupacion.length,0);});

test("reporte de ocupación conserva CSV multilínea y neutraliza celdas con fórmulas",()=>{
 const ownership=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN","INST-1","AULA","ROOM-A","DEP-A","ACTIVE"]]);
 const formulaName="=HYPERLINK('https://example.invalid')";
 const rooms=sheet([["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],["S1","E1","ROOM-A",formulaName,30,"Normal","Activo"]]);
 const c=context({sheets:{ResourceOwnership:ownership,SedesAulas:rooms,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""]])}});
 const csv=c.getPlanningQualityAndOccupancyReport({}).report.csvData;
 assert.ok(csv.includes(String.fromCharCode(10)));
 assert.equal(csv.includes(String.fromCharCode(92)+"n"),false);
 assert.ok(csv.includes("'=HYPERLINK"));
});

test("reporte institucional no asocia horarios con aulas propiedad de otro departamento",()=>{const ownership=sheet([["OwnershipID","InstitutionID","ResourceType","ResourceID","DepartmentID","Status"],["OWN-B","INST-1","AULA","ROOM-B","DEP-B","ACTIVE"]]);const rooms=sheet([["SedeID","Edificio","AulaCodigo","Nombre","Capacidad","Tipo","Estado"],["S1","E1","ROOM-B","Aula B",30,"Normal","Activo"]]);const scope={authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true};const c=context({scope,sheets:{ResourceOwnership:ownership,SedesAulas:rooms,HorariosClase:sheet([scheduleHeaders,["A","OFE-A","Lunes","08:00","09:00","ROOM-B","T-A","Activo",""]])}});const report=c.getPlanningQualityAndOccupancyReport({});assert.equal(report.report.indicadores.totalBloques,0);assert.equal(report.report.aulasOcupacion.length,0);});

test("exportBulkClassSchedules filtra por el año de la oferta y el departamento autorizado",()=>{
 const offers=[{ofertaId:"OFE-25",departmentId:"DEP-A",anoId:"2025",estado:"Activa"},{ofertaId:"OFE-26",departmentId:"DEP-A",anoId:"2026",estado:"Activa"}];
 const schedules=sheet([scheduleHeaders,["SCH-25","OFE-25","Lunes","08:00","09:00","ROOM-A","T-A","Activo",""],["SCH-26","OFE-26","Martes","09:00","10:00","ROOM-A","T-A","Activo",""]]);
 const c=context({offers,sheets:{HorariosClase:schedules}});
 const r=c.exportBulkClassSchedules({anoLectivo:"2026"});
 assert.equal(r.status,"success");assert.equal(r.totalRecords,1);assert.equal(r.schedules[0].horarioId,"SCH-26");
 assert.doesNotMatch(r.csvData,/SCH-25/);
});
test("importBulkClassSchedules verifica identidad y ámbito antes de adquirir lock",()=>{
 const c=context({scope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}});
 assert.throws(()=>c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]}),/DEPARTMENT_SCOPE_NOT_ASSIGNED/);
 assert.equal(c.state.lockCalls,0);assert.equal(c.sheets.HorariosClase.rows().length,1);
});
test("importBulkClassSchedules revalida identidad y ámbito bajo lock antes de escribir",()=>{
 const c=context({scopeSequence:[{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false},{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}]});
 assert.throws(()=>c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]}),/DEPARTMENT_SCOPE_NOT_ASSIGNED/);
 assert.equal(c.state.identityCalls,2);assert.equal(c.state.scopeCalls,2);assert.equal(c.state.lockCalls,1);assert.equal(c.released,1);
 assert.equal(c.sheets.HorariosClase.rows().length,1);
});
test("importBulkClassSchedules rechaza cambio de identidad después de adquirir lock",()=>{
 const c=context({actorSequence:[{authorized:true,userId:"DIR-1",role:"Director"},{authorized:true,userId:"OTHER",role:"Director"}]});
 assert.throws(()=>c.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]}),/SESSION_IDENTITY_CHANGED/);
 assert.equal(c.state.lockCalls,1);assert.equal(c.released,1);assert.equal(c.sheets.HorariosClase.rows().length,1);
});
test("importBulkClassSchedules rechaza un año lectivo que no coincide con la oferta",()=>{
 const c=context({offers:[{ofertaId:"OFE-A",departmentId:"DEP-A",anoId:"2025",estado:"Activa"}]});
 const r=c.importBulkClassSchedules({anoLectivo:"2026",filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"08:00",horaFin:"09:00"}]});
 assert.equal(r.status,"warning");assert.equal(r.conflictos[0].reason,"ACADEMIC_YEAR_MISMATCH");assert.equal(c.sheets.HorariosClase.rows().length,1);
});

test("importBulkClassSchedules rechaza horas fuera de rango y fin anterior al inicio",()=>{
 const c1=context();
 const invalid=c1.importBulkClassSchedules({filas:[{horarioId:"N1",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"25:00",horaFin:"26:00"}]});
 assert.equal(invalid.status,"warning");assert.equal(invalid.conflictos[0].reason,"SCHEDULE_TIME_INVALID");
 const c2=context();
 const reversed=c2.importBulkClassSchedules({filas:[{horarioId:"N2",ofertaId:"OFE-A",diaSemana:"Lunes",horaInicio:"09:00",horaFin:"08:00"}]});
 assert.equal(reversed.status,"warning");assert.equal(reversed.conflictos[0].reason,"SCHEDULE_TIME_INVALID");
});
