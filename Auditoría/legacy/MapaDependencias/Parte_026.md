### Reconciliación, sin duplicar IDs
- AUD-NG-002 se amplía con las rutas públicas TASK y el uso de authRole/client fileId.
- AUD-NG-217/TASK-496 y AUD-NG-222/TASK-502 se amplían con el ámbito docente de TASK y los scopes opcionales/fail-open.
- AUD-NG-003/AUD-NG-004: claims obligatorios y secreto HMAC.
- AUD-NG-005/AUD-NG-160: propagación de revocación, cambio de rol y cachés.
- AUD-NG-145: persistencia de intentos rechazados y escaladas.
- AUD-NG-159: logoutUser público con userId/sessionId de cliente.
- AUD-NG-221/TASK-501: matriz dinámica ignora módulo/ámbito.

### Tareas ejecutables derivadas
- TASK-636 (P0): retirar acciones sensibles de bypasses públicos/allowlists; vincular identidad/rol a claims; validar propiedad de tareas, profesor, aula, borradores y archivos; restringir getAutomationRules.
- TASK-496 (P0), TASK-501 (P1) y TASK-502 (P1) siguen pendientes y se amplían; no crear duplicados.
- AUD-NG-003/004/005/145/159/160 mantienen sus alcances de expiración, secreto, revocación, bitácora, logout y rol vigente.
- TASK-633, TASK-634 y TASK-635 derivados de IMP-25 se incorporan al backlog.

### Límites
Inspección estática/manual y Git/blob; no se ejecutaron requests HTTP, Apps Script, Script Properties, cuentas reales ni recursos productivos. No se puede confirmar desde el repositorio si AUTH_TOKEN_SECRET está configurado en cada deployment.


---

## F8-Task02 / TAREA-MOD-01 — Inventario y dependencias del repositorio (C1.262)

### Evidencia estructural
- Árbol Git de `NG_beta_0.0.0.1_work`: 974 archivos versionados; 100 HTML, 1 HTM, 24 JS, 6 CSS, 6 GS, 27 JSON, 359 PNG, 125 JPG y 65 PDF.
- `docs/architecture/repository-inventory.md` (40 líneas) enumera solo un subconjunto de páginas, módulos JS, servicios y recursos.
- Rutas existentes omitidas como elementos concretos del inventario: `III_BTP_A/dw_II/DOM.html` y `II_BTP_A/Informatica_Aplicada_I/estilos.css`.
- `docs/architecture/routing-and-paths.md` declara que todos los HTML cargan scripts/CSS sin 404, pero no adjunta matriz de rutas ni evidencia por archivo.
- `tests/regression/modular-dashboard-suite.js` (61 líneas) comprueba un conjunto fijo de archivos y cadenas; no acredita cobertura de todos los HTML/recursos ni ausencia de ciclos/globales.

### Hallazgos
- AUD-NG-281: inventario incompleto (ALTO/P1).
- AUD-NG-282: mapa y afirmaciones de rutas sin cobertura integral verificable (ALTO/P1).
- AUD-NG-283: falta de evidencia de análisis integral de duplicaciones, globales y ciclos (MEDIO/P2; no implica que se haya confirmado un ciclo).

### Tareas ejecutables derivadas
- TASK-637 (P1): completar el inventario de todos los archivos versionados.
- TASK-638 (P1): trazar dependencias estáticas/dinámicas y contratos por archivo.
- TASK-639 (P2): revisar manualmente duplicaciones, símbolos globales, ciclos y acoplamientos.

### Punto de entrada y límites
- Existe `index.html` en la raíz; `index.htm` no existe. No se renombró ni modificó el punto de entrada.
- Dictamen: CA-MOD-101 NO CUMPLE; CA-MOD-102 PARCIAL. La auditoría no declara descartados duplicados/ciclos; TASK-639 queda pendiente.


---

## F8-Task03 / TAREA-MOD-04 — Auditoría de rutas y dependencias (C1.263)

### Rutas/recursos con destino ausente
- `developer-dashboard.html:9` → `css/custom.css` (no existe en árbol).
- `pseudocode.html:10–11` → `IMA-Logo.png` (no existe en raíz ni como `imagenes/IMA-Logo.png`).
- `sw.js:11` → `./css/styles.css` (no existe; existe `css/style.css`). `cache.addAll(ASSETS)` en línea 26 consume la lista completa.
- `js/teacher.js:2831` → `migrated_questions.json`; línea 2883 → `migration_stats.json`. Ambos faltan en la raíz del árbol. El botón de migración está en `teacher-dashboard.html`.

### Mapa y documentación
- `js/config.js:734–746`: MODULE_ROUTING_DICTIONARY define diez rutas de home/login/dashboards; no representa todas las páginas y destinos existentes.
- `docs/architecture/routing-and-paths.md:25–28`: afirma ausencia de 404 en todos los HTML sin aportar evidencia HTTP/consola por página.
- `tests/regression/modular-dashboard-suite.js:1–61`: comprueba existencia de archivos y presencia de cadenas/funciones, no resolución real de todas las rutas ni instalación del Service Worker.

### Hallazgos y tareas ejecutables derivadas
- AUD-NG-284 (MEDIO): referencias a CSS/iconos inexistentes → TASK-640.
- AUD-NG-285 (ALTO): precache PWA con ruta CSS inexistente → TASK-641.
- AUD-NG-286 (ALTO): JSON del flujo de migración ausentes → TASK-642.
- AUD-NG-287 (MEDIO): diccionario/documentación de rutas sin cobertura integral → TASK-643.
- AUD-NG-288 (ALTO): falta evidencia de verificación de producción → TASK-644.

### Dictamen
- CA-MOD-107: NO CUMPLE.
- CA-MOD-108: NO CUMPLE.
- No se declaran respuestas HTTP 404 observadas ni pruebas runtime ejecutadas; las rutas se verificaron contra el árbol Git y los criterios de producción permanecen sin evidencia.


---

## F8-Task04 / TAREA-MOD-06 — Regresión modular y dashboards (C1.264)

### Dependencias y flujo inspeccionados
- `tests/regression/modular-dashboard-suite.js` (61 líneas): fs/path; ocho rutas, cadenas en config y nombres de funciones. No invoca la suite backend. `../../MapaDependencias.md` apunta a raíz y no existe; mapa real: `AUDITORIAS/MapaDependencias.md`.
- `backend/developer-service/Code.gs:24`: ROLE_PERMISSIONS, Administrador -> comodín.
- `backend/developer-service/Code.gs:115–142`: verifySessionToken sin revocación de usuario/sesión ni estado de cuenta.
- `backend/developer-service/Code.gs:145–174`: doPost acepta payload.authRole si no hay token y autoriza con ROLE_PERMISSIONS.
- `backend/developer-service/Code.gs:1638–1728`: configuración de espacios admite payload.spaceConfig y solo compara DIRECT_UNCONTROLLED_WRITE.
- `backend/developer-service/Code.gs:2040–2100`: cinco pruebas REG-01..REG-05; no prueban login, navegación, RBAC, IDOR, revocación, scopes ni procesos académicos.
- `backend/developer-service/Code.gs:2599–2615`: getServiceHealthDiagnostics retorna PASS constante.
- `backend/user-service/Code.gs:1083–1143`: sí comprueba revoked_user_, revoked_session_ y estado de cuenta.
- `js/api.js` y `js/auth.js`: dependencias frontend revisadas como contexto; no se prueban browser/DOM.

### Hallazgos y tareas derivadas
- AUD-NG-289 CRÍTICO: bypass RBAC por authRole → TASK-645.
- AUD-NG-290 ALTO: sesiones revocadas/inactivas aceptadas en DEVELOPER → TASK-646.
- AUD-NG-291 ALTO: no hay pruebas efectivas RBAC/IDOR/scopes/revocaciones → TASK-647.
- AUD-NG-292 ALTO: dashboard/ámbitos solo validan catálogo → TASK-647 y TASK-649.
- AUD-NG-293 ALTO: diagnóstico genérico en lugar de procesos académicos → TASK-648.
- AUD-NG-294 MEDIO: suite Node estática y ruta del mapa incorrecta → TASK-650.
- AUD-NG-295 MEDIO: status success incondicional → TASK-651.
- AUD-NG-296 ALTO: sin evidencia de ejecución integral → TASK-648 y TASK-649.

### Dictamen
- CA-MOD-110: NO CUMPLE.
- CA-MOD-111: NO CUMPLE.
- No se ejecutó Node/Apps Script/browser/HTTP; la ruta incorrecta se comprobó contra el árbol Git. El bypass se identificó por inspección, no por ataque en producción.


---

## F8-Task05 / TAREA-MOD-07 — Reorganización por etapas verificables (C1.265)

### Componentes y flujo inspeccionados
- docs/architecture/staged-migration-procedure.md: cinco etapas declaradas; no incluye etapa separada de módulos compartidos.
- backend/developer-service/Code.gs:1748–1796 getArchitectureAndDependencyMapReport usa una lista predeterminada de documentos y mapValid depende de que no esté vacía.
- backend/developer-service/Code.gs:1896–1964 validateModularFolderStructure compara cadenas de rutas con manifiesto; no consulta el árbol Git real.
- backend/developer-service/Code.gs:1967–2037 validateStagedMigrationProgress mapea el registro de servicios, catálogo documental, estructura declarativa, contratos y suite a estados de etapa.
- backend/developer-service/Code.gs:2325–2349 executeServiceVersionRollback valida parámetros/confirmación y devuelve flags de restauración true sin ejecutar operaciones de restauración.
- backend/developer-service/Code.gs:2415–2469 getCentralServiceRegistry retorna servicios predeterminados también ante hoja vacía o excepción.
- tests/regression/modular-dashboard-suite.js: aserciones estáticas de existencia de documento y presencia de nombre de función; no ejecuta migración/rollback.
- ChangesLogs.txt: entrada F8-Task05 del 2026-10-28 registra creación del documento, función y aserciones, no evidencia de ejecución.

### Hallazgos y tareas derivadas
- AUD-NG-297 ALTO: baseline/tag/checksums no verificados → TASK-652.
- AUD-NG-298 ALTO: verificación de etapas basada en catálogos/manifest estáticos → TASK-653.
- AUD-NG-299 CRÍTICO: rollback declarativo sin restauración → TASK-654.
- AUD-NG-300 ALTO: falta etapa de módulos compartidos y trazabilidad por hito → TASK-655 (ampliar TASK-650/TASK-651).

### Dictamen
- CA-MOD-112: NO CUMPLE.
- CA-MOD-113: NO CUMPLE.
- Referencia v8.4.0-baseline no encontrada; no se ejecutaron migración ni rollback; no se afirma verificación de producción.


---

## F8-Task06 / TAREA-F8-MANT-01 — Cuotas y almacenamiento Drive (C1.266)

### Componentes y relaciones inspeccionados
- backend/task-service/Code.gs:5–6 define SPREADSHEET_ID y DRIVE_FOLDER_ID.
- backend/task-service/Code.gs:29–62 logFileMetadata registra fileId/URL en MetadatosArchivos; RutaDrive recibe URL, no ruta verificable.
- backend/task-service/Code.gs:704–789 uploadFile crea archivos bajo DRIVE_FOLDER_ID/grado/sección/alumno/parcial/asignatura/tarea.
- backend/task-service/Code.gs:795–889 contiene la carga fragmentada antigua y su reconstrucción.
- backend/task-service/Code.gs:892–998 submitAssignment y saveSubmissionDraft registran entregas/versiones; guard de cuota solo en 99.5% y fail-open en error; no valida el archivo final.
- backend/task-service/Code.gs:1231–1247 getStudentFolder; 1249–1293 saveProject/Proyectos_PSeInt.
- backend/task-service/Code.gs:1455–1472 getOrCreateFolder.
- backend/task-service/Code.gs:1665–1695 createStudyMaterial registra URL/driveId sin validar archivo; teacher.js:1978–1987 puede enviar URL genérica.
- backend/task-service/Code.gs:1819–1916 initiateResumableUpload crea .temp_resumable_uploads.
- backend/task-service/Code.gs:1967–2060 uploadChunk efectiva; marca COMPLETED y devuelve success sin comprobar error de reconstructFileParts.
- backend/task-service/Code.gs:2062–2118 progreso/cancelación; 2120–2185 reconstrucción.
- backend/task-service/Code.gs:2299–2363 getDriveStorageQuotaMetricsReport; PUBLIC_ACTIONS:85–89 incluye la acción.
- js/student.js:2355–2410 carga segmentada; 2500–2585 confirma entrega según status success.
- js/teacher.js:1978–1994 publica material; js/api.js no contiene llamada específica al reporte de cuota.
- Árbol Git: 978 archivos; no appsscript.json ni documento AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md.

### Hallazgos y tareas derivadas
- AUD-NG-301 ALTO: métricas inexactas/fail-open → TASK-656.
- AUD-NG-302 ALTO: sin trigger periódico, histórico ni tendencia → TASK-657.
- AUD-NG-303 ALTO: umbrales hard-coded y sin alertas/eventos persistentes → TASK-658.
- AUD-NG-304 CRÍTICO: carga reanudable reporta éxito sin reconstrucción; posible pérdida de sesión anterior → TASK-659.
- AUD-NG-305 ALTO: temporales y partes huérfanas sin reconciliación → TASK-660.
- AUD-NG-306 MEDIO: endpoint público de métricas → ampliar TASK-636.

### Dictamen
- CA-F8-010: NO CUMPLE.
- CA-F8-011: NO CUMPLE.
- CA-F8-012: NO CUMPLE.
- No se ejecutaron triggers, Drive API, carga real ni pruebas de producción; no se modificó código ni se tocaron archivos Drive productivos.


---

## F8-Task07 / TAREA-AD-01 — Dashboards dinámicos por roles configurables (C1.267)

### Componentes y relaciones inspeccionados
- `app/html/dashboards/dynamic-dashboard.html` SHA 765a45e5666c24c430e841cb70c3d71d03cf9074: 50 líneas; estructura, grid y scripts; sin UI de alta/edición de roles ni rutas de módulos.
- `js/ui-common.js` SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: 5810–5872; loadDynamicDashboard solo consulta por userId y pinta tarjetas; “Acceder” es span sin destino.
- `backend/user-service/Code.gs` SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: 1146–1162 token obligatorio; 1253–1295 RBAC; 1863–1898 matriz rol+acción; 8968–9180 catálogos/responsabilidades/asignaciones; 9253–9304 dashboard de seis roles con fallback docente; 9631–9808 roles internos/asignaciones.
- `js/config.js` SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc: catálogos estáticos de capacidades, módulos y responsabilidades; contratos/rutas.
- `js/api.js` SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: 45–59 propaga requesterUserId/requesterRole, no token de sesión.
- `tests/regression/modular-dashboard-suite.js` SHA 0495e1d526a872c33310935a003a83d924d34683: 61 líneas, aserciones de presencia y cadenas, sin pruebas de comportamiento.
- Pendientes.md blob actual recuperado: 676a3f798715f0cdd7d4bc75768472545b8465ee, 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD.

### Hallazgos y tareas derivadas
- AUD-NG-191 ALTO: mapa rígido, fallback de Profesor y accesos decorativos → ampliar TASK-488.
- AUD-NG-225 ALTO: falta de UI de gestión integrada y dashboard desconectado de responsabilidades/asignaciones → ampliar TASK-505.
- AUD-NG-221 ALTO: matriz no aplica módulo/ámbito → ampliar TASK-501.
- AUD-NG-003 / TASK-636: falta propagación de token en la consulta dinámica → ampliar TASK-636.
- No se crean IDs nuevos para evitar duplicar causas ya registradas.

### Dictamen
- CA-AD-101: NO CUMPLE.
- CA-AD-102: NO CUMPLE.
- CA-AD-103: NO CUMPLE.
- No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task08 / TAREA-AD-02 — Catálogo central (C1.268)

### Dependencias inspeccionadas
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc: catálogos estáticos de capacidades, módulos y responsabilidades (1–72); contratos dinámicos (aprox. 755–803).
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: getCentralCapabilitiesCatalog (8928–8966), getInstitutionalResponsibilitiesCatalog (8968–9032), saveInstitutionalResponsibility (9034–9114), assignRoleScope (9116–9180), manageInternalRoleCatalog/getInternalRoleCatalog/getInternalRoleAssignments (9631–9808).
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: getCentralCapabilitiesCatalog (2224–2259), getCentralConfigAndContractCatalog (2262–2283), manageUserMultiRolePermissions (2584–2596).
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: 1–61; aserciones estáticas.
- USER/DEVELOPER duplican ocho capacidades y trece módulos; config.js vuelve a declarar los catálogos; la lista de responsabilidades del cliente tiene cinco entradas y el fallback backend tres.
- RESP_CONSULTA_ESTUDIANTIL referencia cuatro moduleId no definidos en MODULES_CATALOG; el mapa DYNAMIC_DASHBOARD_MODULE_CONTRACTS tiene seis contratos frente a trece módulos catalogados.
- La persistencia actual guarda módulos/capacidades como JSON dentro de cada fila de ResponsabilidadesInstitucionales, sin validación de referencias ni tablas de relaciones efectivas.
- manageUserMultiRolePermissions devuelve roles/áreas recibidos sin escritura; assignRoleScope no enlaza responsibilityId/capacities y upsert usa userId+scopeType.
- Historial anterior de saveInstitutionalResponsibility solo incluye name; rama activar/desactivar de manageInternalRoleCatalog actualiza estado y fecha, sin evento de auditoría.
- getInstitutionalResponsibilitiesCatalog devuelve tres defaults activos cuando no encuentra filas activas.
