"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), crypto=require("node:crypto");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
const ui=fs.readFileSync(path.join(__dirname,"../../js/institutional-forms.js"),"utf8");
const studentHtml=fs.readFileSync(path.join(__dirname,"../../student-dashboard.html"),"utf8");
const secretaryHtml=fs.readFileSync(path.join(__dirname,"../../dashboard-secretaria.html"),"utf8");
function extract(code,name){const start=code.indexOf("function "+name+"(");assert.notEqual(start,-1,"Falta "+name);const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;const match=next.exec(code);return code.slice(start,match?match.index:code.length);}
function context(names,extra){const ctx=Object.assign({assertUserDocumentOperationPermission_:()=>({authorized:true,decision:{source:"TEST_STUB"}}),validateRolePermission:(action,request)=>{request._verifiedUserId="SEC-1";return{authorized:true};}},extra||{});const dependencies=names.includes("registerPhysicalFormReception")?["revalidateSignatureActionAfterLock_"]:[];vm.runInNewContext(dependencies.concat(names).map(n=>extract(source,n)).join("\n"),ctx);return ctx;}

test("modalidades configurables no habilitan recepción física por defecto",()=>{
 const c=context(["normalizeInstitutionalFormMode_","institutionalFormModeAllows_"]);
 assert.equal(c.normalizeInstitutionalFormMode_(undefined),"SOLO_ONLINE");
 assert.equal(c.normalizeInstitutionalFormMode_("SOLO_FISICA"),"SOLO_FISICA");
 assert.equal(c.normalizeInstitutionalFormMode_(["SOLO_ONLINE","SOLO_FISICA"]),"HIBRIDA_ONLINE_Y_FISICA");
 assert.equal(c.institutionalFormModeAllows_("SOLO_FISICA","ONLINE"),false);
 assert.equal(c.institutionalFormModeAllows_("SOLO_FISICA","FISICA"),true);
 assert.equal(c.institutionalFormModeAllows_("SOLO_ONLINE","FISICA"),false);
 assert.equal(c.institutionalFormModeAllows_("HIBRIDA_ONLINE_Y_FISICA","ONLINE"),true);
 assert.equal(c.institutionalFormModeAllows_("HIBRIDA_ONLINE_Y_FISICA","FISICA"),true);
 assert.throws(()=>c.normalizeInstitutionalFormMode_("UNKNOWN"),/FORM_MODALITY_INVALID/);
});

test("el PDF imprimible omite respuestas y valores por defecto y mantiene espacios manuales",()=>{
 const c=context(["escapeInstitutionalFormHtml_","buildInstitutionalBlankFormHtml_"]);
 const html=c.buildInstitutionalBlankFormHtml_({titulo:"Solicitud",codigoFormulario:"FRM-1",departamento:"Secretaría",version:"1.0",instruccionesFisicas:"Entregar en ventanilla.",advertenciaLegal:"La información debe ser veraz.",requisitosDocumentalesJSON:'["Identidad"]'},
  {secciones:[{titulo:"Datos personales",campos:[
   {id:"nombre",label:"Nombre completo",type:"text",required:true,value:"DATO PRIVADO",defaultValue:"BORRADOR"},
   {id:"motivo",label:"Motivo",type:"textarea",rows:4,respuesta:"RESPUESTA PRIVADA"},
   {id:"tipo",label:"Tipo",type:"checkbox",options:["A","B"]},{id:"firma",label:"Firma",type:"signature"}]}]});
 assert.match(html,/NEW GENERATION BILINGUAL SCHOOL AND INSTITUTE/);
 assert.match(html,/Nombre completo/); assert.match(html,/Firma y nombre completo/);
 assert.match(html,/@page/); assert.match(html,/break-inside:avoid/); assert.match(html,/page-break-before:always/); assert.match(html,/grayscale\(100%\)/); assert.match(html,/Entregar en ventanilla/);assert.match(html,/Advertencia legal/);assert.match(html,/La información debe ser veraz/);
 assert.doesNotMatch(html,/DATO PRIVADO|BORRADOR|RESPUESTA PRIVADA/);
});

test("la descarga PDF deniega modalidad física deshabilitada antes de renderizar",()=>{
 let renders=0;
 const c=context(["getFormBlankTemplatePdf"],{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",modalidadesPermitidas:"SOLO_ONLINE"}),
  institutionalFormModeAllows_:()=>false,HtmlService:{createHtmlOutput:()=>{renders++;return{getAs:()=>({getBytes:()=>[37,80,68,70,45]})};}},
  MimeType:{PDF:"application/pdf"},Utilities:{base64Encode:()=>"JVBERi0="}});
 const result=c.getFormBlankTemplatePdf({_verifiedUserId:"STU-1",_verifiedRole:"Estudiante",formId:"FORM-1"});
 assert.equal(result.code,"PHYSICAL_MODALITY_DISABLED");assert.equal(renders,0);
});

test("la descarga entrega PDF firmado por MIME y respeta la versión solicitada",()=>{
 let rendered="";
 const form={status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",codigoFormulario:"FRM-1",titulo:"Solicitud",
  departamento:"Secretaría",modalidadesPermitidas:"HIBRIDA_ONLINE_Y_FISICA",definicionJSON:'{"campos":[{"id":"x","label":"Nombre","value":"NO"}]}',
  instruccionesFisicas:"Entregar.",requisitosDocumentalesJSON:"[]"};
 const c=context(["getFormBlankTemplatePdf","parseInstitutionalFormDefinition_","buildInstitutionalBlankFormHtml_","escapeInstitutionalFormHtml_"],
  {SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},getInstitutionalFormSnapshot_:(ss,id,version)=>{assert.equal(version,"1.0");return form;},
   institutionalFormModeAllows_:()=>true,HtmlService:{createHtmlOutput:html=>{rendered=html;return{getAs:()=>({getBytes:()=>[37,80,68,70,45,49]})};}},
   MimeType:{PDF:"application/pdf"},Utilities:{base64Encode:bytes=>Buffer.from(bytes).toString("base64")}});
 const result=c.getFormBlankTemplatePdf({_verifiedUserId:"STU-1",_verifiedRole:"Estudiante",formId:"FORM-1",version:"1.0"});
 assert.equal(result.status,"success");assert.equal(result.mimeType,"application/pdf");assert.match(result.fileName,/FRM-1-v1\.0\.pdf/);
 assert.equal(result.pdfBase64,"JVBERi0x");assert.match(rendered,/Nombre/);assert.doesNotMatch(rendered,/"value":"NO"/);
});

test("la consulta de formularios no modifica el esquema ni muestra borradores a estudiantes",()=>{
 const headers=["FormID","CodigoFormulario","Titulo","Descripcion","Departamento","DefinicionJSON","Estado","Version","RequiereFirma","PlantillaDocumentoId","FechaCreacion","CreadoPor"];
 const rows=[headers,["FORM-1","FRM-1","Solicitud","Desc","Secretaría","[]","publicado","1.0","NO","","",""],["FORM-2","FRM-2","Borrador","Desc","Secretaría","[]","borrador","1.0","NO","","",""]];
 let writes=0;const sheet={getLastRow:()=>rows.length,getLastColumn:()=>headers.length,getRange:()=>({getValues:()=>[headers.slice()],setValue:()=>writes++}),getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())})};
 const c=context(["getInstitutionalForms","normalizeInstitutionalFormMode_"],{SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet})}});
 const result=c.getInstitutionalForms({_verifiedUserId:"STU-1",_verifiedRole:"Estudiante"});
 assert.equal(result.status,"success");assert.equal(result.formularios.length,1);assert.equal(result.formularios[0].modalidadesPermitidas,"SOLO_ONLINE");assert.equal(writes,0);
});

test("recepción física deniega formulario no habilitado sin crear archivos",()=>{
 let creates=0;
 const c=context(["registerPhysicalFormReception"],{getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",modalidadesPermitidas:"SOLO_ONLINE"}),
  institutionalFormModeAllows_:()=>false,createPrivateRequestAttachmentWithIntegrity_:()=>{creates++;return null;}});
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",personaPresenta:"Persona",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.code,"PHYSICAL_MODALITY_DISABLED");assert.equal(creates,0);
});

test("timeout del lock revierte archivo creado y no registra evidencia ni solicitud",()=>{
 let rollbacks=0,evidenceWrites=0,rowWrites=0;
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion"];
 const sheet={getDataRange:()=>({getValues:()=>[headers]}),getLastColumn:()=>headers.length,getLastRow:()=>1,appendRow:()=>rowWrites++};
 const map=Object.fromEntries(headers.map((h,i)=>[h,i]));
 const c=context(["registerPhysicalFormReception"],{getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:"SOLO_FISICA"}),
  institutionalFormModeAllows_:()=>true,getOrCreateSheet:()=>sheet,ensureRequestAttachmentIntegritySchema_:()=>map,ensurePhysicalRequestMetadataSchema_:()=>map,
  createPrivateRequestAttachmentWithIntegrity_:()=>({file:{getId:()=>"FILE-1"},fileId:"FILE-1",sha256:"a".repeat(64),sizeBytes:4,mimeType:"application/pdf"}),
  rollbackPrivateAttachment_:()=>rollbacks++,registerDocumentEvidence_:()=>evidenceWrites++,
  LockService:{getScriptLock:()=>({waitLock:()=>{throw Error("LOCK_BUSY");},releaseLock:()=>{}})},Utilities:{getUuid:()=>"UUID-1"}});
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",personaPresenta:"Persona",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.code,"PHYSICAL_RECEPTION_LOCK_TIMEOUT");assert.equal(rollbacks,1);assert.equal(evidenceWrites,0);assert.equal(rowWrites,0);
});

test("la recepción revalida publicación y modalidad física bajo el lock después de cargar adjuntos",()=>{
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID","VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion","PersonaPresenta","FuncionarioReceptor","FechaRecepcionFisica","DocumentosEntregadosJSON","ObservacionesIniciales","IdempotencyKey","IdempotencyKeysJSON"];
 const map=Object.fromEntries(headers.map((h,i)=>[h,i])), rows=[headers];
 const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getLastColumn:()=>headers.length,getLastRow:()=>rows.length,appendRow:r=>rows.push(r.slice())};
 let snapshots=0,rollbacks=0,evidenceWrites=0,releases=0;
 const c=context(["registerPhysicalFormReception"],{
  getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>{snapshots++;return {status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:snapshots===1?"SOLO_FISICA":"SOLO_ONLINE"};},
  institutionalFormModeAllows_:mode=>mode==="SOLO_FISICA",getOrCreateSheet:()=>sheet,
  ensureRequestAttachmentIntegritySchema_:()=>map,ensurePhysicalRequestMetadataSchema_:()=>map,
  createPrivateRequestAttachmentWithIntegrity_:()=>({file:{getId:()=>"FILE-1"},fileId:"FILE-1",sha256:"a".repeat(64),sizeBytes:4,mimeType:"application/pdf"}),
  rollbackPrivateAttachment_:()=>rollbacks++,registerDocumentEvidence_:()=>evidenceWrites++,
  LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>releases++})},Utilities:{getUuid:()=>"UUID-1"}
 });
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",personaPresenta:"Persona",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.code,"PHYSICAL_MODALITY_DISABLED");assert.equal(snapshots,2);
 assert.equal(rollbacks,1);assert.equal(evidenceWrites,0);assert.equal(rows.length,1);assert.equal(releases,1);
});

test("la recepción revalida ownership del estudiante bajo el lock antes de registrar evidencia",()=>{
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID","VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion","PersonaPresenta","FuncionarioReceptor","FechaRecepcionFisica","DocumentosEntregadosJSON","ObservacionesIniciales","IdempotencyKey","IdempotencyKeysJSON"];
 const map=Object.fromEntries(headers.map((h,i)=>[h,i])), rows=[headers];
 const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getLastColumn:()=>headers.length,getLastRow:()=>rows.length,appendRow:r=>rows.push(r.slice())};
 let scopeChecks=0,rollbacks=0,evidenceWrites=0,releases=0;
 const c=context(["registerPhysicalFormReception"],{
  getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:"SOLO_FISICA"}),
  institutionalFormModeAllows_:()=>true,resolveAuthorizationRequestStudentScope_:()=>{scopeChecks++;return scopeChecks===1?{authorized:true,studentUserId:"STU-1",expedienteId:"EXP-1"}:{authorized:false,code:"RESOURCE_SCOPE_DENIED"};},
  getOrCreateSheet:()=>sheet,ensureRequestAttachmentIntegritySchema_:()=>map,ensurePhysicalRequestMetadataSchema_:()=>map,
  createPrivateRequestAttachmentWithIntegrity_:()=>({file:{getId:()=>"FILE-1"},fileId:"FILE-1",sha256:"a".repeat(64),sizeBytes:4,mimeType:"application/pdf"}),
  rollbackPrivateAttachment_:()=>rollbacks++,registerDocumentEvidence_:()=>evidenceWrites++,
  LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>releases++})},Utilities:{getUuid:()=>"UUID-1"}
 });
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",estudianteId:"STU-1",personaPresenta:"Persona",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.code,"RESOURCE_SCOPE_DENIED");assert.equal(scopeChecks,2);
 assert.equal(rollbacks,1);assert.equal(evidenceWrites,0);assert.equal(rows.length,1);assert.equal(releases,1);
});

test("la repetición de una recepción física devuelve el mismo trámite sin volver a cargar archivos",()=>{
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID","VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion","PersonaPresenta","FuncionarioReceptor","FechaRecepcionFisica","DocumentosEntregadosJSON","ObservacionesIniciales","IdempotencyKey","IdempotencyKeysJSON"];
 const prior=["SOL-FIS-1","","","Solicitud","Recepción","FILE-1","Enviada","Secretaría","","2026-12-03T10:00:00Z","","FORM-1","1.0","[]","FISICA","Persona","SEC-1","2026-12-03T10:00:00Z",'[{"evidenciaId":"EVD-1"}]',"","KEY-1",'["KEY-1"]'];
 const map=Object.fromEntries(headers.map((h,i)=>[h,i]));
 const sheet={getDataRange:()=>({getValues:()=>[headers,prior]}),getLastColumn:()=>headers.length,getLastRow:()=>2};
 let uploads=0;
 const c=context(["registerPhysicalFormReception"],{getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",
  SpreadsheetApp:{openById:()=>({})},getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",modalidadesPermitidas:"SOLO_FISICA"}),
  institutionalFormModeAllows_:()=>true,getOrCreateSheet:()=>sheet,ensureRequestAttachmentIntegritySchema_:()=>map,
  ensurePhysicalRequestMetadataSchema_:()=>map,createPrivateRequestAttachmentWithIntegrity_:()=>{uploads++;return null;}});
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",personaPresenta:"Persona",
  idempotencyKey:"KEY-1",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.status,"success");assert.equal(result.solicitudId,"SOL-FIS-1");assert.equal(result.idempotentReplay,true);assert.deepEqual(Array.from(result.documentos),["EVD-1"]);assert.equal(uploads,0);
});

test("dos recepciones concurrentes con la misma clave no duplican trámite ni evidencia",()=>{
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID","VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion","PersonaPresenta","FuncionarioReceptor","FechaRecepcionFisica","DocumentosEntregadosJSON","ObservacionesIniciales","IdempotencyKey","IdempotencyKeysJSON"];
 const map=Object.fromEntries(headers.map((h,i)=>[h,i]));
 const rows=[headers];
 const prior=new Array(headers.length).fill("");
 prior[map.SolicitudID]="SOL-FIS-EXISTENTE";prior[map.FormID]="FORM-1";prior[map.VersionFormulario]="1.0";
 prior[map.ModalidadPresentacion]="FISICA";prior[map.FechaRecepcionFisica]="2026-12-03T10:00:00Z";
 prior[map.DocumentosEntregadosJSON]='[{"evidenciaId":"EVD-EXISTENTE"}]';
 prior[map.IdempotencyKey]="RACE-KEY";prior[map.IdempotencyKeysJSON]='["RACE-KEY"]';
 let rollbacks=0,evidenceWrites=0,requestWrites=0,uuid=0;
 const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getLastColumn:()=>headers.length,getLastRow:()=>rows.length,appendRow:r=>{requestWrites++;rows.push(r.slice());}};
 const c=context(["registerPhysicalFormReception"],{
  getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:"SOLO_FISICA"}),
  institutionalFormModeAllows_:()=>true,getOrCreateSheet:()=>sheet,ensureRequestAttachmentIntegritySchema_:()=>map,
  ensurePhysicalRequestMetadataSchema_:()=>map,
  createPrivateRequestAttachmentWithIntegrity_:()=>({file:{getId:()=>"FILE-NEW"},fileId:"FILE-NEW",sha256:"b".repeat(64),sizeBytes:4,mimeType:"application/pdf"}),
  rollbackPrivateAttachment_:()=>rollbacks++,registerDocumentEvidence_:()=>evidenceWrites++,
  LockService:{getScriptLock:()=>({waitLock:()=>{rows.push(prior.slice());},releaseLock:()=>{}})},
  Utilities:{getUuid:()=>"UUID-"+(++uuid)}
 });
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",
  personaPresenta:"Persona",idempotencyKey:"RACE-KEY",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.status,"success");assert.equal(result.idempotentReplay,true);
 assert.equal(result.solicitudId,"SOL-FIS-EXISTENTE");assert.equal(rollbacks,1);
 assert.equal(evidenceWrites,0);assert.equal(requestWrites,0);assert.equal(rows.length,2);
});

test("el snapshot de versión anterior conserva definición y metadatos",()=>{
 const fh=["FormID","CodigoFormulario","Titulo","Descripcion","Departamento","DefinicionJSON","Estado","Version","RequiereFirma","PlantillaDocumentoId","FechaCreacion","CreadoPor","ModalidadesPermitidas","InstruccionesFisicas","RequisitosDocumentalesJSON"];
 const fr=["FORM-1","FRM-1","Título nuevo","Desc nueva","Secretaría",'{"campos":[{"id":"new"}]}',"publicado","2.0","NO","","","","SOLO_FISICA","Nueva","[]"];
 const vh=["FormID","Version","DefinicionJSON","ModalidadesPermitidas","InstruccionesFisicas","RequisitosDocumentalesJSON","FechaPublicacion","CreadoPor","HashDefinicion","Titulo","CodigoFormulario","Descripcion","Departamento"];
 const vr=["FORM-1","1.0",'{"campos":[{"id":"old"}]}',"SOLO_ONLINE","Antigua","[]","2026-01-01","USR","hash","Título antiguo","FRM-1","Desc antigua","Secretaría"];
 const sheet=(h,r)=>({getLastRow:()=>2,getLastColumn:()=>h.length,getRange:()=>({getValues:()=>[h.slice()]}),getDataRange:()=>({getValues:()=>[h.slice(),r.slice()]})});
 const ss={getSheetByName:n=>n==="FormulariosInstitucionales"?sheet(fh,fr):n==="FormulariosInstitucionalesVersiones"?sheet(vh,vr):null};
 const c=context(["getInstitutionalFormSnapshot_","normalizeInstitutionalFormMode_"],{institutionalFormDefinitionHash_:()=> "hash"});
 const result=c.getInstitutionalFormSnapshot_(ss,"FORM-1","1.0");
 assert.equal(result.titulo,"Título antiguo");assert.equal(result.modalidadesPermitidas,"SOLO_ONLINE");assert.equal(result.definicionJSON,'{"campos":[{"id":"old"}]}');
});

test("un snapshot alterado se bloquea antes de generar o radicar un formulario",()=>{
 const fh=["FormID","CodigoFormulario","Titulo","Descripcion","Departamento","DefinicionJSON","Estado","Version"];
 const fr=["FORM-1","FRM-1","Título","Desc","Secretaría","[]","publicado","1.0"];
 const vh=["FormID","Version","DefinicionJSON","ModalidadesPermitidas","InstruccionesFisicas","RequisitosDocumentalesJSON","FechaPublicacion","CreadoPor","HashDefinicion","Titulo","CodigoFormulario","Descripcion","Departamento"];
 const vr=["FORM-1","1.0","[]","SOLO_FISICA","Instrucción","[]","2026-01-01","USR","hash-equivocado","Título","FRM-1","Desc","Secretaría"];
 const sheet=(h,r)=>({getLastRow:()=>2,getLastColumn:()=>h.length,getRange:()=>({getValues:()=>[h.slice()]}),getDataRange:()=>({getValues:()=>[h.slice(),r.slice()]})});
 const ss={getSheetByName:n=>n==="FormulariosInstitucionales"?sheet(fh,fr):n==="FormulariosInstitucionalesVersiones"?sheet(vh,vr):null};
 const c=context(["getInstitutionalFormSnapshot_","normalizeInstitutionalFormMode_"],{institutionalFormDefinitionHash_:()=> "hash-correcto"});
 const result=c.getInstitutionalFormSnapshot_(ss,"FORM-1","1.0");
 assert.equal(result.code,"FORM_VERSION_INTEGRITY_FAILED");
});

test("el hash de versión cambia ante modalidad, identidad, firma o plantilla distinta",()=>{
 const c=context(["institutionalFormDefinitionHash_"],{computeDocumentSHA256:value=>crypto.createHash("sha256").update(String(value)).digest("hex")});
 const args=["[]","SOLO_ONLINE","","[]","Formulario","FRM-1","Descripción","Secretaría","NO",""];
 const base=c.institutionalFormDefinitionHash_.apply(null,args);
 for(const [index,value] of [[1,"SOLO_FISICA"],[4,"Otro título"],[8,"SI"],[9,"TPL-2"],[10,"Aviso legal"]]){
  const changed=args.slice();changed[index]=value;
  assert.notEqual(c.institutionalFormDefinitionHash_.apply(null,changed),base);
 }
});

test("los permisos de formularios usan identidad verificada y separan consulta de recepción física",()=>{
 const c=context(["validateRolePermission"],{PUBLIC_ACTIONS:[],getUserVerifiedRole:()=> "Estudiante"});
 const read=c.validateRolePermission("getFormBlankTemplatePdf",{_verifiedUserId:"STU-1"});
 const write=c.validateRolePermission("registerPhysicalFormReception",{_verifiedUserId:"STU-1"});
 assert.equal(read.authorized,true);assert.equal(write.authorized,false);
 const staff=context(["validateRolePermission"],{PUBLIC_ACTIONS:[],getUserVerifiedRole:()=> "Secretaría"});
 assert.equal(staff.validateRolePermission("registerPhysicalFormReception",{_verifiedUserId:"SEC-1"}).authorized,true);
 assert.equal(staff.validateRolePermission("registerPhysicalFormReception",{}).authorized,false);
});

test("la edición crea versiones inmutables y el hash incluye definición, modalidad e identidad",()=>{
 const save=extract(source,"saveInstitutionalForm"), append=extract(source,"appendInstitutionalFormVersion_"), hash=extract(source,"institutionalFormDefinitionHash_"), logo=extract(source,"getInstitutionalLogoDataUri_");
 assert.match(save,/appendInstitutionalFormVersion_/);assert.match(save,/FORM_VERSION_IMMUTABLE/);assert.match(save,/FORM_VERSION_MUST_INCREASE/);assert.match(save,/major \+ "\." \+ \(minor \+ 1\)/);
 assert.match(append,/HashDefinicion: hash/);assert.match(append,/Titulo:/);assert.match(append,/meta\.advertenciaLegal/);assert.match(hash,/mode/);assert.match(hash,/department/);assert.match(hash,/requiresSignature/);assert.match(hash,/templateId/);assert.match(hash,/legalWarning/);assert.match(logo,/FRONTEND_URL/);assert.match(logo,/imagenes\/new-generation-logo\.png/);assert.match(logo,/CacheService/);
});

test("la interfaz oculta modalidades no habilitadas y enruta acciones desde ambas pantallas",()=>{
 const submit=extract(source,"submitInstitutionalFormRequest"), dispatcher=extract(source,"doPost"), auth=extract(source,"validateRolePermission");
 assert.match(submit,/institutionalFormModeAllows_\(formSnapshot\.modalidadesPermitidas, "ONLINE"\)/);
 assert.match(dispatcher,/getFormBlankTemplatePdf/);assert.match(dispatcher,/registerPhysicalFormReception/);
 assert.match(auth,/formStaffRoles/);assert.match(auth,/formReadRoles/);
 assert.match(ui,/modeAllows\(form\.modalidadesPermitidas, "ONLINE"\)/);assert.match(ui,/modeAllows\(form\.modalidadesPermitidas, "FISICA"\)/);
 assert.match(ui,/getFormBlankTemplatePdf/);assert.match(ui,/registerPhysicalFormReception/);assert.match(ui,/dataset\.idempotencyKey/);assert.match(ui,/form\.elements\.version/);assert.match(ui,/advertenciaLegal/);
 assert.match(studentHtml,/js\/institutional-forms\.js/);assert.match(secretaryHtml,/js\/institutional-forms\.js/);
});

test("la recepción detecta si el estudiante vinculado cambia mientras espera el lock",()=>{
 const headers=["SolicitudID","UserId","EstudianteID","TipoTramite","Descripcion","AdjuntoUrl","Estado","AsignadoA","ObservacionesAdmin","FechaSolicitud","FechaResolucion","FormID","VersionFormulario","DefinicionFormularioJSON","ModalidadPresentacion","PersonaPresenta","FuncionarioReceptor","FechaRecepcionFisica","DocumentosEntregadosJSON","ObservacionesIniciales","IdempotencyKey","IdempotencyKeysJSON"];
 const map=Object.fromEntries(headers.map((h,i)=>[h,i])),prior=new Array(headers.length).fill("");
 prior[map.SolicitudID]="SOL-1";prior[map.UserId]="STU-1";prior[map.EstudianteID]="STU-1";prior[map.Estado]="Pendiente";prior[map.FormID]="FORM-1";prior[map.VersionFormulario]="1.0";
 const rows=[headers,prior],sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getLastColumn:()=>headers.length,getLastRow:()=>rows.length,appendRow:r=>rows.push(r.slice())};
 let rollbacks=0,evidenceWrites=0,releases=0,scopeChecks=0;
 const c=context(["registerPhysicalFormReception"],{
  getUserVerifiedRole:()=>"Secretaría",SPREADSHEET_ID:"SS",SpreadsheetApp:{openById:()=>({})},
  getInstitutionalFormSnapshot_:()=>({status:"success",estado:"publicado",formId:"FORM-1",version:"1.0",titulo:"Solicitud",definicionJSON:"[]",modalidadesPermitidas:"SOLO_FISICA"}),
  institutionalFormModeAllows_:()=>true,resolveAuthorizationRequestStudentScope_:()=>{scopeChecks++;return {authorized:true,studentUserId:"STU-1",expedienteId:"EXP-1"};},
  getOrCreateSheet:()=>sheet,ensureRequestAttachmentIntegritySchema_:()=>map,ensurePhysicalRequestMetadataSchema_:()=>map,
  createPrivateRequestAttachmentWithIntegrity_:()=>({file:{getId:()=>"FILE-1"},fileId:"FILE-1",sha256:"a".repeat(64),sizeBytes:4,mimeType:"application/pdf"}),
  rollbackPrivateAttachment_:()=>rollbacks++,registerDocumentEvidence_:()=>evidenceWrites++,
  LockService:{getScriptLock:()=>({waitLock:()=>{rows[1][map.EstudianteID]="";rows[1][map.UserId]="";},releaseLock:()=>releases++})},Utilities:{getUuid:()=>"UUID-1"}
 });
 const result=c.registerPhysicalFormReception({_verifiedUserId:"SEC-1",_verifiedRole:"Secretaría",formId:"FORM-1",solicitudId:"SOL-1",personaPresenta:"Persona",idempotencyKey:"K1",adjuntos:[{nombre:"scan.pdf",data:"data:application/pdf;base64,AA=="}]});
 assert.equal(result.code,"REQUEST_STUDENT_MISMATCH");assert.equal(scopeChecks,1);
 assert.equal(rollbacks,1);assert.equal(evidenceWrites,0);assert.equal(rows.length,2);assert.equal(releases,1);
});

test("la recepción física guarda anexos privados con hash, versión, receptor y fecha",()=>{
 const f=extract(source,"registerPhysicalFormReception");
 for(const pattern of [/createPrivateRequestAttachmentWithIntegrity_/ ,/registerDocumentEvidence_/,/DriveUrl: ""/,/SHA256:/,/VersionFormulario:/,/FuncionarioReceptor:/,/FechaRecepcionFisica:/,/PersonaPresenta:/,/IdempotencyKey:/,/REQUEST_FORM_VERSION_MISMATCH/]) assert.match(f,pattern);
});
