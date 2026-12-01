"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
function extract(name){
 const start=source.indexOf("function "+name+"(");
 assert.notEqual(start,-1,"Falta "+name);
 const next=/\nfunction [A-Za-z0-9_$]+\s*\(/g;next.lastIndex=start+10;
 const match=next.exec(source);return source.slice(start,match?match.index:source.length);
}
const headers=["MensajeID","ConversacionID","RemitenteUserId","DestinatarioUserId","Asunto","Contenido","ContextoTipo","ContextoID","Adjuntos","Estado","FechaRegistro"];
function makeSheet(rows){
 return {getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),getLastRow:()=>rows.length,
  appendRow:row=>rows.push(row.slice()),getRange:(row,col)=>({setValue:value=>{rows[row-1][col-1]=value;}}),rows:()=>rows.map(row=>row.slice())};
}
function makeEnv(actor,options={}){
 const messages=makeSheet(options.rows||[headers,
  ["MSG-A","CONV-A","USER-A","USER-B","Directo","Mensaje A","GENERAL","N/A","[]","Enviado","2026-12-01T10:00:00Z"],
  ["MSG-B","CONV-B","USER-B","USER-C","Directo","Mensaje B","GENERAL","N/A","[]","Enviado","2026-12-01T10:00:00Z"],
  ["MSG-ALL","CONV-ALL","ADMIN","TODOS","Aviso","Aviso general","GENERAL","N/A","[]","Enviado","2026-12-01T10:00:00Z"]]);
 const ss={getSheetByName:name=>name==="MensajeriaInstitucional"?messages:null};
 let uuid=0,notifications=0;
 const scope={status:"success",authorized:true,userId:actor.userId,institutionId:"INST-1",
  departmentIds:actor.institutionWide?[]:["DEP-A"],institutionWide:actor.institutionWide===true};
 const context={
  SPREADSHEET_ID:"SS-1",
  validateRolePermission:()=>({authorized:true}),
  getUserVerifiedRole:request=>{request._verifiedUserId=actor.userId;return actor.role;},
  getUserContextScope:()=>scope,
  getDepartmentScopedUserIds_:()=>({authorized:true,userIds:actor.institutionWide?{"USER-A":true,"USER-B":true,"USER-C":true}:{"USER-A":true}}),
  getInstitutionalUserRecord_:(spreadsheet,userId)=>{
   if(["USER-A","USER-B","USER-C","ADMIN","TEACHER-A"].indexOf(userId)===-1)throw Error("USER_NOT_FOUND");
   return {userId:userId,status:"Activo"};
  },
  SpreadsheetApp:{openById:()=>ss},
  getOrCreateSheet:(spreadsheet,name)=>messages,
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  Utilities:{getUuid:()=> "UUID-"+(++uuid)},
  createUserNotificationForTrustedWorkflow_:()=>{notifications++;},
  logDebug:()=>{},
  ss,messages,getNotifications:()=>notifications
 };
 const code=extract("getVerifiedInstitutionalConversationActor_")+"\n"+
  extract("getInstitutionalConversations")+"\n"+extract("getConversationMessages")+"\n"+
  extract("sendInstitutionalMessage")+"\n"+extract("archiveInstitutionalConversation");
 vm.runInNewContext(code,context);
 return context;
}
test("las conversaciones y mensajes solo muestran participantes y avisos institucionales",()=>{
 const user=makeEnv({userId:"USER-A",role:"Estudiante"});
 const conversations=user.getInstitutionalConversations({});
 assert.equal(conversations.status,"success");
 assert.deepEqual(Array.from(conversations.conversaciones,row=>row.conversacionId),["CONV-A","CONV-ALL"]);
 assert.equal(user.getConversationMessages({conversacionId:"CONV-B"}).mensajes.length,0);
 assert.equal(user.getConversationMessages({conversacionId:"CONV-A"}).mensajes.length,1);
 assert.equal(user.getConversationMessages({conversacionId:"CONV-A",userId:"USER-B"}).code,"MESSAGE_USER_MISMATCH");
 assert.equal(user.getInstitutionalConversations({userId:"USER-B"}).code,"MESSAGE_USER_MISMATCH");
});
test("un usuario externo no puede enviar mensajes suplantando remitente ni archivando conversaciones ajenas",()=>{
 const user=makeEnv({userId:"USER-A",role:"Profesor"});
 const spoof=user.sendInstitutionalMessage({remitenteUserId:"USER-B",destinatarioUserId:"USER-A",contenido:"spoof"});
 assert.equal(spoof.code,"MESSAGE_SENDER_MISMATCH");
 const archive=user.archiveInstitutionalConversation({conversacionId:"CONV-B"});
 assert.equal(archive.code,"CONVERSATION_PARTICIPANT_REQUIRED");
 assert.equal(user.messages.rows()[2][9],"Enviado");
});
test("el envío directo valida destinatario departamental y serializa la escritura",()=>{
 const user=makeEnv({userId:"TEACHER-A",role:"Profesor"});
 const denied=user.sendInstitutionalMessage({destinatarioUserId:"USER-B",contenido:"Fuera de departamento"});
 assert.equal(denied.code,"MESSAGE_RECIPIENT_OUT_OF_SCOPE");
 assert.equal(user.messages.rows().length,4);
 const sent=user.sendInstitutionalMessage({destinatarioUserId:"USER-A",contenido:"Mensaje autorizado"});
 assert.equal(sent.status,"success");
 const row=user.messages.rows().at(-1);
 assert.equal(row[2],"TEACHER-A");
 assert.equal(row[3],"USER-A");
 assert.equal(row[9],"Enviado");
 assert.equal(user.getNotifications(),1);
});
test("los avisos TODOS requieren ámbito institucional y solo un participante autorizado los archiva",()=>{
 const teacher=makeEnv({userId:"TEACHER-A",role:"Profesor"});
 assert.equal(teacher.sendInstitutionalMessage({destinatarioUserId:"todos",contenido:"Aviso"}).code,"INSTITUTION_SCOPE_REQUIRED");
 const director=makeEnv({userId:"ADMIN",role:"Director",institutionWide:true});
 const sent=director.sendInstitutionalMessage({destinatarioUserId:"todos",contenido:"Aviso institucional"});
 assert.equal(sent.status,"success");
 assert.equal(director.messages.rows().at(-1)[3],"TODOS");
 const outsider=makeEnv({userId:"USER-C",role:"Estudiante"});
 assert.equal(outsider.archiveInstitutionalConversation({conversacionId:"CONV-ALL"}).code,"CONVERSATION_PARTICIPANT_REQUIRED");
 const admin=makeEnv({userId:"ADMIN",role:"Director",institutionWide:true});
 const archived=admin.archiveInstitutionalConversation({conversacionId:"CONV-ALL"});
 assert.equal(archived.status,"success");
 assert.equal(admin.messages.rows()[3][9],"Archivado");
});
test("los mensajes con identificadores duplicados se excluyen de las lecturas",()=>{
 const rows=[headers,
  ["MSG-DUP","CONV-A","USER-A","USER-B","A","Uno","GENERAL","N/A","[]","Enviado","2026-12-01"],
  ["MSG-DUP","CONV-A","USER-A","USER-B","A","Dos","GENERAL","N/A","[]","Enviado","2026-12-01"]];
 const user=makeEnv({userId:"USER-A",role:"Estudiante"},{rows});
 assert.equal(user.getConversationMessages({conversacionId:"CONV-A"}).mensajes.length,0);
 assert.equal(user.getInstitutionalConversations({}).conversaciones.length,0);
});
