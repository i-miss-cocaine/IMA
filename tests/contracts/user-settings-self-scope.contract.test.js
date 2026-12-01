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
function makeSheet(rows){
 return {getDataRange:()=>({getValues:()=>rows.map(row=>row.slice())}),getLastRow:()=>rows.length,
  appendRow:row=>rows.push(row.slice()),getRange:(row,col)=>({setValues:values=>{
   for(let i=0;i<values.length;i++)for(let j=0;j<values[i].length;j++)rows[row-1+i][col-1+j]=values[i][j];
  }}),rows:()=>rows.map(row=>row.slice())};
}
function makeEnv(actor,options={}){
 const preferenceRows=[["PreferenciaID","UserID","CategoriasJSON","InAppEnabled","ExternalChannelPreference","Frequency","UpdatedAt","UpdatedBy"],
  ["PREF-A","STU-A",'{"academico":false,"mensajes":true}',true,"NINGUNO","INMEDIATA","2026-01-01","STU-A"],
  ["PREF-B","STU-B",'{"academico":true}',true,"NINGUNO","DIARIA","2026-01-01","STU-B"]];
 if(options.duplicate)preferenceRows.push(["PREF-A2","STU-A",'{}',true,"NINGUNO","INMEDIATA","","STU-A"]);
 const preferences=makeSheet(preferenceRows);
 const users=makeSheet([["UserID","Nombre","Campo2","Campo3","Campo4","Campo5","Rol","Campo7","Campo8","Campo9","Estado"],
  ["STU-A","Ana","","","","","Estudiante","","","","Activo"],
  ["STU-B","Beto","","","","","Director","","","","Activo"]]);
 const sheets={PreferenciasNotificacion:preferences,Usuarios:users};
 let verifyCalls=0;
 const context={
  SPREADSHEET_ID:"SS-1",
  getUserVerifiedRole:request=>{
   verifyCalls++;
   if(options.revokeDuringLock&&verifyCalls>1)return "NO_ACCESS";
   request._verifiedUserId=actor.userId;
   return actor.role;
  },
  SpreadsheetApp:{openById:()=>({getSheetByName:name=>sheets[name]||null})},
  getOrCreateSheet:(ss,name)=>sheets[name],
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  Utilities:{getUuid:()=>"UUID-1234"},
  Logger:{log:()=>{}},
  sheets,preferences,getVerifyCalls:()=>verifyCalls
 };
 vm.runInNewContext(extract("getUserSettings")+"\n"+extract("saveUserSettings")+"\n"+extract("getUserDynamicDashboardConfig"),context);
 return context;
}
test("getUserSettings solo permite leer las preferencias de la identidad verificada",()=>{
 const user=makeEnv({userId:"STU-A",role:"Estudiante"});
 const own=user.getUserSettings({userId:"STU-A"});
 assert.equal(own.status,"success");
 assert.equal(own.data.userId,"STU-A");
 assert.equal(own.data.categories.academico,false);
 assert.equal(user.getUserSettings({userId:"STU-B"}).code,"USER_SETTINGS_SCOPE_DENIED");
});
test("saveUserSettings ignora currentUser del cliente y solo modifica la fila propia",()=>{
 const user=makeEnv({userId:"STU-A",role:"Estudiante"});
 const denied=user.saveUserSettings({userId:"STU-B",currentUser:{userId:"STU-A"},preferences:{inAppEnabled:false}});
 assert.equal(denied.code,"USER_SETTINGS_SCOPE_DENIED");
 const saved=user.saveUserSettings({currentUser:{userId:"STU-B"},preferences:{categories:{mensajes:false},inAppEnabled:false}});
 assert.equal(saved.status,"success");
 const rows=user.preferences.rows();
 assert.equal(rows[1][1],"STU-A");
 assert.equal(rows[1][3],false);
 assert.equal(rows[1][7],"STU-A");
 assert.equal(rows[2][1],"STU-B");
});
test("la configuración dinámica del dashboard no permite enumerar roles de otros usuarios",()=>{
 const user=makeEnv({userId:"STU-A",role:"Estudiante"});
 assert.equal(user.getUserDynamicDashboardConfig({userId:"STU-B"}).code,"USER_SETTINGS_SCOPE_DENIED");
 const own=user.getUserDynamicDashboardConfig({});
 assert.equal(own.status,"success");
 assert.equal(own.userId,"STU-A");
 assert.equal(own.rolPrincipal,"Estudiante");
});
test("las preferencias duplicadas fallan cerradas y no se sobrescriben arbitrariamente",()=>{
 const user=makeEnv({userId:"STU-A",role:"Estudiante"},{duplicate:true});
 assert.equal(user.getUserSettings({}).code,"USER_SETTINGS_AMBIGUOUS");
 const before=user.preferences.rows().length;
 assert.equal(user.saveUserSettings({preferences:{inAppEnabled:false}}).code,"USER_SETTINGS_AMBIGUOUS");
 assert.equal(user.preferences.rows().length,before);
});
test("la identidad se vuelve a verificar dentro del bloqueo antes de guardar preferencias",()=>{
 const user=makeEnv({userId:"STU-A",role:"Estudiante"},{revokeDuringLock:true});
 const before=user.preferences.rows().length;
 const result=user.saveUserSettings({preferences:{inAppEnabled:false}});
 assert.equal(result.code,"VERIFIED_IDENTITY_REQUIRED");
 assert.equal(user.preferences.rows().length,before);
});
