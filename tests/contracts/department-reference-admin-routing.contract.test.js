"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../js/department-reference-admin.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"../../dashboard-direccion.html"),"utf8");
function harness(service){
 const calls=[],select={value:service,addEventListener:()=>{}};
 const window={fetchApi:(...args)=>{calls.push(args);return Promise.resolve(args[1]==="getDepartmentReferencePolicy"?{status:"success",value:"BLOQUEO_TOTAL_CROSS_DEPARTAMENTO",institutionId:"INST-1"}:{status:"success",data:[]});}};
 const document={readyState:"loading",addEventListener:()=>{},getElementById:id=>id==="department-reference-service"?select:null};
 vm.runInNewContext(source,{window,document,Promise,Object,Array,String,Date,Error});
 return{admin:window.DepartmentReferenceAdmin,calls,select};
}
test("el recurso laboral se enruta a ACCOUNTING y los recursos estudiantiles a ACADEMIC",()=>{
 const h=harness("ACCOUNTING");
 assert.equal(h.admin.resolveServiceForResourceType("EXPEDIENTE_LABORAL"),"ACCOUNTING");
 assert.equal(h.admin.resolveServiceForResourceType("EXPEDIENTE_ESTUDIANTE"),"ACADEMIC");
 assert.equal(h.admin.resolveServiceForResourceType("SOLICITUD_ADMISION"),"ACADEMIC");
 assert.throws(()=>h.admin.resolveServiceForResourceType("RECURSO_DESCONOCIDO"));
});
test("la consulta de política y concesiones usa el servicio propietario seleccionado, nunca USER",async()=>{
 const h=harness("ACADEMIC");
 assert.equal(await h.admin.load(),true);
 assert.deepEqual(h.calls.map(call=>call.slice(0,2)),[["ACADEMIC","getDepartmentReferencePolicy"],["ACADEMIC","getDepartmentReferenceGrants"]]);
 assert.ok(h.calls.every(call=>call[0]!=="USER"));
});
test("la interfaz expone el selector de servicio y explica que ownership se valida localmente",()=>{
 assert.match(html,/id="department-reference-service"/);
 assert.match(html,/cada servicio desde su propia sesión y datos locales/);
 assert.doesNotMatch(source,/fetchApi\("USER"/);
});

test("la creación rechaza un tipo de recurso que pertenece a otro servicio",async()=>{
 const h=harness("ACCOUNTING");
 await assert.rejects(h.admin.api("createDepartmentReferenceGrant",{resourceType:"EXPEDIENTE_ESTUDIANTE"}),/no pertenece al servicio seleccionado/);
 assert.equal(h.calls.length,0);
 await h.admin.api("createDepartmentReferenceGrant",{resourceType:"EXPEDIENTE_LABORAL"});
 assert.equal(h.calls[0][0],"ACCOUNTING");
});
