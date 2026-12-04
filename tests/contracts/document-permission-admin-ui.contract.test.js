"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"../..");
const dir=fs.readFileSync(path.join(root,"dashboard-direccion.html"),"utf8");
const dev=fs.readFileSync(path.join(root,"developer-dashboard.html"),"utf8");
const adminJs=fs.readFileSync(path.join(root,"js/document-permission-admin.js"),"utf8");
const devJs=fs.readFileSync(path.join(root,"js/developer.js"),"utf8");
test("Dirección monta la matriz y carga el controlador después de api.js",()=>{
 assert.match(dir,/id="document-permission-matrix-section"/);
 assert.ok(dir.indexOf('src="js/api.js')<dir.indexOf('src="js/document-permission-admin.js'));
 assert.match(dir,/href="#document-permission-matrix-section"/);
});
test("solo Director y Administrador reciben el controlador institucional",()=>{
 assert.match(adminJs,/currentUser\.sessionToken/);
 assert.match(adminJs,/\['Administrador','Director'\]/);
 assert.match(adminJs,/fetchApi\('USER','getDocumentPermissionMatrix'/);
 assert.match(adminJs,/fetchApi\('USER','saveDocumentPermissionRule'/);
 assert.match(adminJs,/fetchApi\('USER','revokeDocumentPermissionRule'/);
 assert.match(adminJs,/fetchApi\('USER','getEffectiveDocumentPermissions'/);
 assert.doesNotMatch(adminJs,/Desarrollador/);
});
test("la consola Desarrollador conserva diagnóstico de solo lectura y no reglas institucionales",()=>{
 assert.doesNotMatch(dev,/id="document-permission-matrix-section"/);
 assert.match(dev,/id="document-permission-diagnostics-section"/);
 assert.match(devJs,/fetchApi\('DEVELOPER','runDocumentPermissionMatrixRegressionSuite'/);
 assert.doesNotMatch(devJs,/fetchApi\('USER','getDocumentPermissionMatrix'/);
 assert.doesNotMatch(devJs,/fetchApi\('USER','saveDocumentPermissionRule'/);
});
