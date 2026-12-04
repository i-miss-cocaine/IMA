### Logs y retención
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412:
  - getCentralizedLogs:2363-2385 devuelve dos sampleLogs y resolveLogId solo simula resolución.
  - executeOperationalCommand:2388-2415 valida allowlist, pero no ejecuta handlers ni persiste resultados.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f:
  - purgeStructuredLogs:7967-7990 elimina todas las filas de LogsSistema sin corte/confirmación/protección.
  - getRetentionPolicies/saveRetentionPolicy/executeDataRetentionPolicyCheck:2120-2270; el motor purga BitacoraEventos de forma parcial y contabiliza archivo legal sin archivarlo; purgeStructuredLogs ignora las políticas.
  - runSystemMaintenance no existe aunque js/api.js y js/developer.js lo invocan.
- js/developer.js SHA 6fa4c4bd9be580c974b1fbede4f0cf79485dc331: consulta USER/getStructuredLogs; no tiene resolución persistente ni cola de comandos.
- developer-dashboard.html SHA 2b69f1bf7ffbbe4902e81de14d6315cedb035a1e: filtros y botón de mantenimiento, sin confirmación de purga ni estados de cola.

### Hallazgos y tareas
- H1 P0: logs centrales simulados y resolución no persistente.
- H2 P0: purga total de LogsSistema, sin protección ni confirmación.
- H3 P1: catálogo cerrado, pero handlers simulados.
- H4 P0: no existe cola, cancelación, estados ni runSystemMaintenance.
- H5 P0: no hay idempotencia ni permisos por comando.
- H6 P1: no hay auditoría persistente de ejecución.
- H7 P1: dashboard incompleto.
- Se amplían AUD-NG-145, AUD-NG-082, AUD-NG-086 y AUD-NG-083; no se crean IDs globales duplicados.
- Tareas canónicas F6-010-A01..A06 pendientes; F6-035 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron purgas, cambios de políticas, mantenimiento, comandos ni pruebas productivas.


## C1.228 - TAREA-F6-011 / TAREA-F6-036: respaldos y recuperación por área

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-011.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-036.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** 8c5ac21347def05c729a9eb498f90152fe1ec968.

### Ruta de backup/restore
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - dispatcher:690-715 registra createSystemBackup/listSystemBackups/verifyBackupIntegrity/restoreSystemBackup/reconcileRestoredDataIntegrity.
  - previewBackupRestoreImpact:3174-3220 verifica checksum y cuenta filas; no simula en entorno aislado.
  - computeSimpleHash:12254-12262 es hash aritmético 32-bit; getBackupFolder:12265-12270 usa raíz Drive global.
  - createSystemBackup:12274-12320 exporta todas las hojas del SPREADSHEET_ID ACADEMIC, sin serviceId/areaId.
  - listSystemBackups:12321-12346 enumera archivos y omite checksum/servicio/alcance/estado.
  - verifyBackupIntegrity:12347-12405 acepta cualquier checksum no vacío y no invalida enlaces Drive rotos.
  - restoreSystemBackup:12406-12462 no invoca verify/preview, limpia hojas y escribe sin lock/rollback.
  - reconcileRestoredDataIntegrity:12463-12504 solo inspecciona CalificacionesEstudiantes e HistorialAcademico y no bloquea.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: no implementa createSpreadsheetBackup/getBackupsList/restoreSpreadsheetBackup.
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412 y backend/accounting-service/Code.gs SHA 38b979d41596b85e888b4a7060b37bbac0840a28: no implementan backup/restore por servicio.
- No se encontraron ScriptApp.newTrigger/timeBased en ACADEMIC/USER/DEVELOPER/ACCOUNTING.

### Frontend
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746: previewAndVerifyBackupRestore:2170-2190; gestor:2680-2800. Restore envía confirmationCode, no confirmed/confirmCode; preview no es obligatorio.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: wrappers createBackup/getBackupsList/restoreBackup/runMaintenance:285-310 llaman acciones USER inexistentes o createSpreadsheetBackup no implementada.
- js/developer.js SHA 6fa4c4bd9be580c974b1fbede4f0cf79485dc331: loadBackupsList:306-334 muestra backup mock EXITOSO; render/handlers 336-480 esperan DTO distinto al backend.
- developer-dashboard.html SHA 2b69f1bf7ffbbe4902e81de14d6315cedb035a1e: selector 330-365 solo USER/ACADEMIC.

### Hallazgos y trazabilidad
- H1 P0: checksum no criptográfico y bypass Boolean(storedChecksum).
- H2 P0: restore destructivo sin verificación previa/compatibilidad, clear() de hojas y sin lock/rollback.
- H3 P0: backup global ACADEMIC, sin serviceId/areaId, ACL ni storage aislado.
- H4 P1: no hay catálogo central de backup con checksum/estado/alcance.
- H5 P1: no hay programación, retención, rotación ni capacidad.
- H6 P1: preview no simula ni bloquea referencias rotas.
- H7 P1: contrato frontend/backend incompatible y mocks.
- H8 P1: reconciliación referencial incompleta y no obligatoria.
- H9 P2: sin pruebas específicas ni runbook.
- Se amplían AUD-NG-146, AUD-NG-011 y AUD-NG-086; no se crean IDs globales duplicados.
- Tareas canónicas F6-011-A01..A06 pendientes; F6-036 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP, triggers, Drive/Sheets productivas, restauraciones, concurrencia, E2E ni simulación aislada.


## Auditoría F6-012 / F6-037 - Seguridad, aislamiento y permisos (2026-11-07)

**Sesión:** IMA-AUDIT-20261107-2055Z-01 | **HEAD inspeccionado:** 813feb3285747cd73ed6f159e9125559ec45ce0e | **Dictamen:** NO CUMPLE.

### Identidad y sesión
- USER generateSessionToken (1065-1083) emite un solo claim role; loginUser (2479-2535) usa Usuarios[6]. auth.js (146-159, 227-239) omite sessionToken y api.js (11-48) no lo transmite.
- USER PUBLIC_ACTIONS (922-928) contiene logoutUser; logoutUser (2456-2474) acepta userId/sessionId del payload y llama revokeUserSession (2318-2333), que escribe marcadores sin verificar propiedad.
- DEVELOPER doPost (145-175) acepta authRole sin token; ROLE_PERMISSIONS (27) da wildcard a Administrador. verifySessionToken (115-143) no exige exp ni comprueba revocación/estado. getAuthTokenSecret (41-51) tiene fallback derivado de constante versionada.
- DEVELOPER manageUserMultiRolePermissions (2585-2596) solo devuelve roles/áreas recibidos, sin persistencia ni enforcement.

### Microservicios e IDOR
- TASK PUBLIC_ACTIONS (85-89) contiene getStudentTasks/getAllTasks; getStudentTasks (613-690) acepta userId/grado/seccion de payload sin claim; getAllTasks (1177-1203) lista globalmente.
- EXAM PUBLIC_ACTIONS (75-78) contiene getStudentExams/getAllExams; getStudentExams (1057-1103) depende de identidad/curso del payload; getAllExams (609-632) lista globalmente.
- EXAM getExamResult (1105-1170) recupera por entregaExamenId y devuelve respuestas correctas/calificación sin ownership check; el rol Estudiante tiene permiso estático.
- ACADEMIC validateContextualAccess (465-523) aplica scopes solo si llegan scopeType/requestedValue; catches vacíos permiten continuar. Coordinador solo se verifica si llega areaId. ACCOUNTING/TASK/EXAM comprueban campos de identidad limitados y no scopes universales.

### Multirol, ámbitos, revocación y comandos
- USER assignRoleScope (9117-9181) guarda ámbitos, no múltiples roles efectivos; no valida roleId contra CatalogoRolesInternos. getUserScopeConfig/validateRoleScopeAccess (9183-9251) no son guard transversal; getInternalRoleAssignments (9767-9807) no integra claims.
- USER createPerson/linkPersonAccount (1663-1705) no demuestra restricción de unicidad Persona-Cuenta.
- USER revokeUserSession (2318-2333) y savePermissionMatrix (1934-1978) invalidan cachés solo en USER. Otros servicios tienen CacheService de script propio. ACADEMIC purgeSecurityCaches (3702-3740) elimina revoked_session_ al recibir sessionId. DEVELOPER no verifica revocación.
- DEVELOPER executeOperationalCommand (2388-2414) valida allowlist pero no permiso por comando/ámbito/recurso; respuesta sintética. USER tiene logger que enmascara claves sensibles en payload, pero la atribución de actor no deriva siempre de claims.

### Pruebas y reconciliación
- Suites: academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683; no incluyen escenarios auth/IDOR/RBAC/ABAC/revocación/F6-012/F6-037.
- No se encontraron archivos dedicados a seguridad/auth/permissions/IDOR en tests.
- Registros ampliados: AUD-NG-001, AUD-NG-002, AUD-NG-086, AUD-NG-145, AUD-NG-221/TASK-501, AUD-NG-222/TASK-502 y AUD-NG-225/TASK-505.
- Tareas canónicas: F6-012-A01..A07; F6-037 amplía los mismos IDs con CA-113..CA-120 y CA-161..CA-165. Ver informe F6-012.


## Versionado, migraciones y rollback - auditoría C1.230 (2026-11-07)

**Tareas:** F6-013 y ampliación F6-038. **Dictamen:** NO CUMPLE. **HEAD inspeccionado:** 27ad5d7e6f6b1f3c8bcf774cb6c93a7eea5fc2c9. **Sesión:** IMA-AUDIT-20261107-2111Z-01.

### Plano de control DEVELOPER
- ROLE_PERMISSIONS/doPost:23-207 expone acciones getServiceVersionChangelog, executeServiceVersionRollback y migrateSpreadsheetSchema, pero su presencia en dispatcher no demuestra su operación.
- recordProvisioningHistory:1286-1302 genera un objeto de historial en memoria; no persiste.
- provisionRoleSpreadsheet:1304-1348 genera un ID sintético 1SP_* y no crea un Spreadsheet real.
- migrateSpreadsheetSchema:1430-1474 solo inserta hojas inexistentes; no valida versión/headers, no lleva ledger, omite error de openById y puede devolver success sin cambios.
- validateMonolithDecompositionContracts:1799-1885 acepta contratos aportados en payload.
- validateStagedMigrationProgress:1967-2037 declara rollbackProcedureReady=true sin comprobarlo y marca etapas por respuestas superficiales.
- runModularAndDynamicDashboardsRegressionSuite:2040-2114 y runFullArchitectureIntegrationAndPerformanceSuite:2132-2206 no despliegan servicios ni prueban migraciones/rollback reales.
- getCentralConfigAndContractCatalog:2262-2285 solo lista acciones y asigna v8.4.0 estático a todos.
- validateServiceConfigDependencies:2286-2305 fuerza PASS mediante expresiones Boolean(... || true).
- getServiceVersionChangelog:2308-2322 devuelve v8.4.0/v2.1 y v8.3.0/v2.0 para cualquier serviceId.
- executeServiceVersionRollback:2325-2350 solo valida campos y confirmación; devuelve codeRestored/schemaRestored/dataIntegrityVerified=true sin ejecutar restauración.
- getCentralServiceRegistry:2415-2477 devuelve defaults v8.4.0/Activo y fallback success; registerServiceInstance:2479-2527 acepta endpoint vacío, Spreadsheet compartido y wildcard; updateServiceStatus:2531-2585 solo registra cambio de estado.

### Servicios y datos
- Versiones de cabecera: USER Code.gs:1-4 v8.2.0; ACADEMIC:1-4 v8.4.0; ACCOUNTING:1-4 v8.0.0; DEVELOPER:1-4 v8.4.0; TASK/EXAM sin versión declarada. Los doGet de servicios no exponen versión de código/esquema/configuración.
- js/config.js:213-242 contiene instrucciones manuales y SERVICE_URLS; 245-315 declara todos los servicios v8.4.0/ACTIVE con recursos ficticios. js/api.js:11-48 resuelve por SERVICE_URLS y no hace handshake de versión.
- ACADEMIC deployAcademicMicroserviceInstance:4494-4560 solo guarda metadatos; scriptId/driveFolderId opcionales, Spreadsheet compartido, PASS y Activo constantes. getAcademicMicroserviceDeployments:4650-4680 solo lee el registro.
- ACADEMIC executeCurricularMigration:3130-3165 no usa equivalenciasMap ni modifica datos; devuelve success en modo real con modificacionesEfectuadas=0.
- ACADEMIC reconcileRestoredDataIntegrity:12463-12512 solo revisa CalificacionesEstudiantes e HistorialAcademico, fija reconciliacionCompletada=true y no se invoca desde restoreSystemBackup. verifyBackupIntegrity:12347-12395 acepta cualquier checksum no vacío. F6-011-A01/A04 ya cubren el arreglo del checksum y la reconciliación referencial; se mantienen como dependencias de rollback/migración.
- ACADEMIC validateApiContractsTestSuite:3915-3958 solo prueba cuatro acciones locales y cuenta status:error como PASS.
- ACCOUNTING evaluateTransactionalStorageMigrationNeed:10304-10350 solo recomienda migración según métricas; no ejecuta migración.
- developer-dashboard.html y js/developer.js no contienen UI/handlers de changelog, versionado, migración ni rollback.

### Dependencias, documentos y pruebas
- docs/architecture/staged-migration-procedure.md SHA 2b46af3095596fcd7a9744e4cc500b50b38a34f0 describe un procedimiento manual que llama al rollback, no una implementación ejecutable.
- docs/architecture/spreadsheets-schema.md SHA 0c8d5c4c2976d4b64949c693e66395896ce16246 está fechado 2025-05-24 y documenta estructuras, no migraciones/versiones operativas.
- manifest.json SHA 0caa5febfbd7fdbb88e9d174fa6623fb7daebb4e es PWA. No hay appsscript.json, .clasp.json ni workflows CI/CD en el árbol.
- tests/regression contiene solo academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683; no cubren F6-013/F6-038.
- Se amplían AUD-NG-011/077/078/081/174. Las tareas locales canónicas F6-013-A01..A07 están en el informe F6-013; F6-038 las referencia y amplía criterios.


## C1.231 - TAREA-F6-014 / TAREA-F6-039: configuración central y dependencias

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-014.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-039.md.  
**Dictamen:** ambas NO CUMPLEN; las marcas [X] históricas se conservan.  
**HEAD auditado:** 201373cd3b859eb1cc523eda920ab8a91e4af4ce.

### Registro, configuración y dependencias
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: getCentralConfigAndContractCatalog (2262-2285) es estático y parcial; validateServiceConfigDependencies (2286-2305) siempre declara PASS; getCentralServiceRegistry (2415-2472) usa defaults ficticios; registerServiceInstance (2473-2530) permite endpoint/recurso opcional y wildcard; updateServiceStatus (2531-2585) solo cambia estado e historial.
- getCentralSpreadsheetConfigRegistry (223+) consulta únicamente registros de Spreadsheet del control plane y admite datos desde payload cuando no encuentra filas; no resuelve configuración completa por servicio ni dependencias Drive/endpoint/contrato.
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc, líneas 224-335: SERVICE_URLS y SERVICE_REGISTRY hardcodeados; URLs marcadoras en ACCOUNTING/DEVELOPER; IDs Spreadsheet/Drive de ejemplo; versión v8.4.0 y ACTIVE fijos.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9, líneas 11-24: fetchApi usa SERVICE_URLS, no consulta SERVICE_REGISTRY ni getServiceDescriptor.
- developer-dashboard.html SHA 2b69f1bf7ffbbe4902e81de14d6315cedb035a1e y js/developer.js SHA 6fa4c4bd9be580c974b1fbede4f0cf79485dc331: no se localizó UI conectada al catálogo de configuración/dependencias.
- Los servicios conservan matrices ROLE_PERMISSIONS distribuidas; no se demuestra propagación de cambios de rol/área/coordinación desde una fuente central.

### Dictamen de criterios
- F6-014 CA-070..CA-073: NO CUMPLE.
- F6-039 CA-129, CA-130, CA-131, CA-133, CA-135 y CA-169: NO CUMPLE.
- F6-039 CA-132, CA-134 y CA-168: PARCIAL; existe historial de estado, bandera isFallback y catálogo de acciones, pero no historial/configuración/contratos completos ni consumo obligatorio.

### Reconciliación
- Se amplían AUD-NG-011/077/078/081/158/174. No se crean IDs globales duplicados.
- Tareas canónicas ampliadas: F6-004-A01/A02/A04/A05/A06; F6-007-A05; F6-008-A04/A05; F6-009-A02/A06. F6-039 comparte el bloque de F6-014.
- No se modificó código, configuración, tests, completadas.md, Pendientes.md, ChangesLogs.txt ni rama base.
- Pruebas estáticas/manuales ejecutadas; Apps Script, HTTP, OAuth, navegador, Drive/Sheets productivas y E2E no ejecutadas.



