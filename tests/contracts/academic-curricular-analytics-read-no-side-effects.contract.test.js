"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/academic-service/Code.gs"),"utf8");
function extract(){const start=source.indexOf("function getCurricularAnalyticsReport(");assert.notEqual(start,-1);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(source);return source.slice(start,match?match.index:source.length);}
function sheet(rows){const data=rows.map(row=>row.slice());return{getDataRange:()=>({getValues:()=>data.map(row=>row.slice())})};}
const headers=["ID","EvaluacionID","UserID","NotaObtenida","PuntajePonderado","EsBorrador","EsPublicada","Observaciones","FechaRegistro","AnoID","PeriodoID","Grado","Seccion","Asignatura","InstitutionID","ContextKey"];
function gradeRow(id,userId,score,grade,section){
 const row=[id,"E-"+id,userId,score,score,false,true,"",new Date("2026-01-01T00:00:00Z"),"2026","P1",grade,section,"MAT-"+grade,"INST-A",""];
 row[15]=JSON.stringify([row[14],row[9],row[10],row[11],row[12],row[13],row[1],row[2]].map(v=>String(v==null?"":v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase()));
 return row;
}
function harness(options={}){
 const sheets={};if(options.gradeRows)sheets.CalificacionesEstudiantes=sheet([headers,...options.gradeRows]);
 if(options.catalogs){sheets.AreasCurricularesExtensiones=sheet([["AreaID","Nombre","Codigo","DepartamentoID","Estado"]]);sheets.CatalogoAsignaturas=sheet([["AsignaturaID","NombreOficial","Codigo","AreaAcademica","AreaID","DepartamentoID","ProgramaID","Estado"]]);}
 const state={reads:[],creates:0,areaHelperCalls:0,subjectHelperCalls:0};
 const ss={getSheetByName:name=>{state.reads.push(name);return sheets[name]||null;},insertSheet:()=>{state.creates++;throw Error("READ_MUST_NOT_CREATE_SHEET");}};
 const context={SPREADSHEET_ID:"SS-1",SpreadsheetApp:{openById:()=>ss},
  getVerifiedAcademicIdentity_:()=>options.actor||{authorized:true,userId:"DIR-1",role:"Director"},
  getVerifiedAcademicDepartmentScope_:()=>options.scope||{authorized:true,institutionId:"INST-A",institutionWide:true,departmentIds:[]},
  getAcademicScopedStudentIdentityIndex_:()=>options.index||{authorized:true,userIds:new Set(options.allowedUserIds||["STU-A"])},
  getInstitutionalAreaRecords_:()=>{state.areaHelperCalls++;return[];},
  getInstitutionalSubjectRecords_:()=>{state.subjectHelperCalls++;return[];},state};
 vm.runInNewContext(extract(),context);return{context,state,sheets};
}
test("informe curricular devuelve métricas vacías sin crear libro de calificaciones ausente",()=>{
 const h=harness(),r=h.context.getCurricularAnalyticsReport({});
 assert.equal(r.status,"success");assert.equal(r.data.metrics.totalEvaluaciones,0);
 assert.equal(r.data.metrics.evaluadasCount,0);assert.equal(h.state.creates,0);
 assert.equal(h.state.areaHelperCalls,0);assert.equal(h.state.subjectHelperCalls,0);
});
test("informe curricular limita notas a estudiantes del índice de ownership",()=>{
 const h=harness({gradeRows:[gradeRow("G-A","STU-A",95,"7","A"),gradeRow("G-B","STU-B",40,"8","B")],allowedUserIds:["STU-A"]});
 const r=h.context.getCurricularAnalyticsReport({});
 assert.equal(r.status,"success");assert.equal(r.data.metrics.totalEvaluaciones,1);
 assert.equal(r.data.metrics.evaluadasCount,1);assert.equal(r.data.metrics.promedioConsolidado,95);
 assert.equal(r.data.outOfScopeRowsExcluded,1);assert.equal(h.state.creates,0);
});
test("filtros de catálogo con catálogos ausentes no crean hojas ni leen datos incompletos",()=>{
 const h=harness({gradeRows:[gradeRow("G-A","STU-A",95,"7","A")],allowedUserIds:["STU-A"]});
 const r=h.context.getCurricularAnalyticsReport({area:"Ciencias"});
 assert.equal(r.status,"success");assert.equal(r.data.metrics.totalEvaluaciones,0);
 assert.equal(r.data.unmatchedCatalogRows,1);assert.equal(h.state.creates,0);
 assert.equal(h.state.areaHelperCalls,0);assert.equal(h.state.subjectHelperCalls,0);
});
test("informe curricular falla cerrado antes de leer notas si identidad o alcance no son válidos",()=>{
 const identity=harness({actor:{authorized:false,code:"VERIFIED_IDENTITY_REQUIRED"}}),ri=identity.context.getCurricularAnalyticsReport({});
 assert.equal(ri.code,"VERIFIED_IDENTITY_REQUIRED");assert.equal(identity.state.reads.length,0);
 const scope=harness({scope:{authorized:false,code:"DEPARTMENT_SCOPE_NOT_ASSIGNED"}}),rs=scope.context.getCurricularAnalyticsReport({});
 assert.equal(rs.code,"DEPARTMENT_SCOPE_NOT_ASSIGNED");assert.equal(scope.state.reads.length,0);
});
