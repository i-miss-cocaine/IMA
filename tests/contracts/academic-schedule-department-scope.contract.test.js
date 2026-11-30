"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extractFunction(code,name){const start=code.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(code);return code.slice(start,match?match.index:code.length);}
function makeSheet(rows){const copy=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>copy.map(row=>row.slice())}),getLastRow:()=>copy.length,getLastColumn:()=>copy.length?copy[0].length:0};}
const offerHeaders=["OfertaID","AnoID","SedeID","Grado","Seccion","AsignaturaID","PlanID","Modalidad","CapacidadMax","Estado","CodigoClase","PeriodoID"];
const scheduleHeaders=["HorarioID","OfertaID","DiaSemana","HoraInicio","HoraFin","AulaCodigo","DocenteUserId","Estado"];
const offerRows=[offerHeaders,["OFE-A","2026","S1","7","A","ASIG-A","PLAN-A","Presencial",30,"Activa","7A","PER-1"],["OFE-B","2026","S1","8","B","ASIG-B","PLAN-B","Presencial",30,"Activa","8B","PER-1"],["OFE-NO-OWNER","2026","S1","9","C","ASIG-X","PLAN-X","Presencial",30,"Activa","9C","PER-1"]];
const subjects=[{asignaturaId:"ASIG-A",departmentId:"DEP-A",nombreOficial:"Matemáticas"},{asignaturaId:"ASIG-B",departmentId:"DEP-B",nombreOficial:"Ciencias"},{asignaturaId:"ASIG-X",departmentId:"",nombreOficial:"Sin departamento"}];
const departments=[{departmentId:"DEP-A",isActive:true},{departmentId:"DEP-B",isActive:true}];
const assignmentHeaders=["AsignacionID","OfertaID","DocenteUserId","RolDocente","FechaInicio","FechaFin","Estado","AutorizadoPor","Motivo"];
const assignmentRows=[assignmentHeaders,["ASG-1","OFE-A","TEACHER-1","Titular","","","Activo","DIR-1",""],["ASG-2","OFE-B","TEACHER-2","Titular","","","Activo","DIR-1",""]];
const scheduleRows=[scheduleHeaders,["SCH-A","OFE-A","Lunes","08:00","09:00","AULA-A","TEACHER-1","Activo"],["SCH-B","OFE-B","Martes","09:00","10:00","AULA-B","TEACHER-2","Activo"],["SCH-X","OFE-NO-OWNER","Miércoles","10:00","11:00","AULA-X","TEACHER-1","Activo"]];
function makeContext(options={}){const sheets={OfertaAcademica:makeSheet(options.offerRows||offerRows),CatalogoAsignaturas:makeSheet([["AsignaturaID","NombreOficial","Codigo","AreaAcademica","Estado"],["ASIG-A","Matemáticas","MAT","Ciencias","Activo"]]),AreasCurricularesExtensiones:makeSheet([["AreaID","Nombre","Codigo","DepartamentoID","Estado"],["AREA-A","Ciencias","CIEN","DEP-A","Activo"]]),DepartamentosAcademicos:makeSheet([["DepartamentoID","Nombre","JefeUserID","Estado"],["DEP-A","Ciencias","DIR-1","Activo"],["DEP-B","Humanidades","DIR-1","Activo"]]),HorariosClase:makeSheet(options.scheduleRows||scheduleRows),AsignacionesDocentes:makeSheet(options.assignmentRows||assignmentRows)};let subjectReads=0;if(options.emptySubjectSheet)sheets.CatalogoAsignaturas=makeSheet([]);if(options.noAreaSheet)delete sheets.AreasCurricularesExtensiones;const logs=[];const ctx={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>({getSheetByName:n=>sheets[n]||null})},getVerifiedAcademicIdentity_:()=>({authorized:true,userId:options.userId||"DIR-1",role:options.role||"Director"}),getVerifiedAcademicDepartmentScope_:()=>options.scope||({authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}),getAcademicOfferColumnMap:()=>({ofertaId:0,anoId:1,sedeId:2,grado:3,seccion:4,asignaturaId:5,planId:6,modalidad:7,capacidadMax:8,estado:9,codigoClase:10,periodoId:11}),getInstitutionalAreaRecords_:()=>[],getInstitutionalSubjectRecords_:()=>{subjectReads++;return options.subjects||subjects;},getInstitutionalDepartmentRecords_:()=>options.departments||departments,logStructuredEvent:(...args)=>logs.push(args),logs,getSubjectReadCount:()=>subjectReads};vm.runInNewContext(["getAcademicOfferValue","getAcademicOfferDepartmentIndex_","academicDepartmentScopeAllows_","getAcademicTeacherAssignedOfferIds_","getAcademicScheduleColumnMap_","getAcademicOffers","getClassSchedules","exportBulkClassSchedules"].map(n=>extractFunction(source,n)).join("\n"),ctx);return ctx;}
test("getAcademicOffers limita ofertas al departamento verificado y excluye ofertas sin propietario",()=>{const c=makeContext(),r=c.getAcademicOffers({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),["OFE-A"]);});
test("el alcance institucional explícito puede consultar ofertas de todos los departamentos del tenant",()=>{const c=makeContext({scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true}}),r=c.getAcademicOffers({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),["OFE-A","OFE-B"]);});
test("un docente solo consulta ofertas con asignación activa vinculada a su identidad firmada",()=>{const c=makeContext({role:"Profesor",userId:"TEACHER-1",scope:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}}),r=c.getAcademicOffers({docenteUserId:"TEACHER-2"});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),["OFE-A"]);});
test("getClassSchedules limita el listado departamental y no revela horarios de otro departamento",()=>{const c=makeContext(),r=c.getClassSchedules({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.horarioId),["SCH-A"]);assert.equal(r.data[0].grado,"7");assert.equal(r.data[0].seccion,"A");});
test("un docente no puede suplantar otro userId al consultar horarios",()=>{const c=makeContext({role:"Profesor",userId:"TEACHER-1",scope:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}}),r=c.getClassSchedules({docenteUserId:"TEACHER-2"});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.horarioId),["SCH-A"]);});
test("el endpoint administrativo de horarios rechaza roles de autoservicio estudiantil",()=>{const c=makeContext({role:"Estudiante",userId:"STU-1"}),r=c.getClassSchedules({});assert.equal(r.status,"error");assert.equal(r.code,"ACADEMIC_SCHEDULE_ENDPOINT_NOT_ALLOWED");});
test("exportBulkClassSchedules exporta únicamente horarios dentro del ámbito y registra la exportación",()=>{const c=makeContext(),r=c.exportBulkClassSchedules({});assert.equal(r.status,"success");assert.equal(r.totalRecords,1);assert.match(r.csvData,/SCH-A/);assert.doesNotMatch(r.csvData,/SCH-B|SCH-X/);assert.equal(c.logs.length,1);assert.equal(c.logs[0][3],"ACADEMIC_SCHEDULES_EXPORTED");});
test("el export institucional incluye otros departamentos solo con alcance global verificado",()=>{const c=makeContext({scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true}}),r=c.exportBulkClassSchedules({});assert.equal(r.status,"success");assert.equal(r.totalRecords,2);});
test("el acceso falla cerrado cuando el ámbito no está verificado",()=>{const c=makeContext({scope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED",institutionId:"INST-1",departmentIds:[],institutionWide:false}});assert.equal(c.getAcademicOffers({}).status,"error");assert.equal(c.getClassSchedules({}).status,"error");assert.equal(c.exportBulkClassSchedules({}).status,"error");});
test("los IDs de oferta duplicados no pueden autorizar ni listar horarios",()=>{const duplicated=offerRows.concat([offerRows[1].slice()]),c=makeContext({offerRows:duplicated}),r=c.getClassSchedules({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.horarioId),[]);});

test("asignaciones docentes activas duplicadas no habilitan la oferta",()=>{
 const duplicated=assignmentRows.concat([["ASG-3","OFE-A","TEACHER-1","Titular","","","Activo","DIR-1",""]]);
 const c=makeContext({role:"Profesor",userId:"TEACHER-1",assignmentRows:duplicated,scope:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}});
 const r=c.getAcademicOffers({});assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),[]);
});
test("una asignación docente vencida no habilita la oferta",()=>{
 const expired=[assignmentHeaders,["ASG-1","OFE-A","TEACHER-1","Titular","","2000-01-01","Activo","DIR-1",""]];
 const c=makeContext({role:"Profesor",userId:"TEACHER-1",assignmentRows:expired,scope:{authorized:true,institutionId:"INST-1",departmentIds:["DEP-A"],institutionWide:false}});
 assert.deepEqual(Array.from(c.getAcademicOffers({}).data,x=>x.ofertaId),[]);
});
test("IDs de horario duplicados se excluyen del listado",()=>{
 const duplicated=scheduleRows.concat([scheduleRows[1].slice()]);
 const c=makeContext({scheduleRows:duplicated,scope:{authorized:true,institutionId:"INST-1",departmentIds:[],institutionWide:true}}),r=c.getClassSchedules({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.horarioId),["SCH-B"]);
});
test("un catálogo vacío no se inicializa como efecto secundario de una consulta",()=>{
 const c=makeContext({emptySubjectSheet:true}),r=c.getAcademicOffers({});
 assert.equal(r.status,"error");assert.equal(c.getSubjectReadCount(),0);
});
test("los resultados se recalculan al cambiar el ámbito y no reutilizan caché transversal",()=>{
 const c=makeContext();assert.deepEqual(Array.from(c.getAcademicOffers({}).data,x=>x.ofertaId),["OFE-A"]);
 c.getVerifiedAcademicDepartmentScope_=()=>({authorized:true,institutionId:"INST-1",departmentIds:["DEP-B"],institutionWide:false});
 assert.deepEqual(Array.from(c.getAcademicOffers({}).data,x=>x.ofertaId),["OFE-B"]);
});
test("el rol docente no puede ejecutar la exportación reservada a Dirección",()=>{
 const c=makeContext({role:"Profesor",userId:"TEACHER-1"}),r=c.exportBulkClassSchedules({});
 assert.equal(r.status,"error");assert.equal(r.code,"ROLE_PERMISSION_DENIED");
});

test("la exportación neutraliza celdas CSV que podrían ejecutar fórmulas",()=>{
 const malicious=[scheduleHeaders,["SCH-F","OFE-A","Lunes","08:00","09:00",'=HYPERLINK("https://example.invalid","x")',"TEACHER-1","Activo"]];
 const c=makeContext({scheduleRows:malicious}),r=c.exportBulkClassSchedules({});
 assert.equal(r.status,"success");assert.equal(r.totalRecords,1);
 assert.equal(r.csvData.includes("\"'=HYPERLINK"),true);
 assert.equal(r.csvData.includes('""https://example.invalid""'),true);
});

test("las ofertas con departamento explícito no dependen de un catálogo de áreas inexistente",()=>{
 const c=makeContext({noAreaSheet:true}),r=c.getAcademicOffers({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),["OFE-A"]);
});
test("un catálogo de asignaturas con IDs duplicados no puede resolver propietario",()=>{
 const duplicated=subjects.concat([subjects[0]]),c=makeContext({subjects:duplicated}),r=c.getAcademicOffers({});
 assert.equal(r.status,"success");assert.deepEqual(Array.from(r.data,x=>x.ofertaId),[]);
});
