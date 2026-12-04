## C1.291 — TASK-638: cobertura HTML/HTM completa

**Cobertura:** 101/101 documentos (100 HTML y 1 HTM), todos versionados en el tree auditado. Se inspeccionaron y contrastaron las referencias locales de recursos, navegación, formularios y scripts contra el tree con resolución de rutas relativas desde el documento anfitrión. Informe: `Auditoría/AUDITORIA_TASK-638_C1.291.md`.

### Distribución de cobertura
- 28 páginas de aplicación/portales/dashboards/entrada y juegos (index.html, dynamic-dashboard y C1.289/C1.290).
- 21 páginas III_BTP_A.
- 8 páginas II_BTP_A/Informatica_Aplicada_I.
- 10 páginas II_BTP_A/Ofimatica_I.
- 14 páginas II_BTP_A/Programacion.
- 7 páginas II_BTP_A/analisis_diseno.
- 13 páginas Informatica_I.

### Hallazgos confirmados de rutas
- AUD-NG-351 MEDIO/P2: `developer-dashboard.html:9` referencia `css/custom.css`, inexistente en tree.
- AUD-NG-352 MEDIO/P2: `II_BTP_A/Ofimatica_I/hojas_calculo.html:378` referencia `../../imagenes/ordenamiento-y-filtrado.png`; existe `imagenes/ordenamiento-y-filtrado.PNG`, extensión con caso distinto.
- AUD-NG-353 MEDIO/P2: `pseudocode.html:10–11` referencia `IMA-Logo.png` para favicon y apple-touch-icon; archivo inexistente en raíz/tree.
- Las expresiones de plantilla son dinámicas; no se evalúan como archivos estáticos. Los fragmentos `juegos/perifericos.html` y `juegos/webmaster_quiz.html` se cargan por index-ui.js y resuelven recursos con el documento anfitrión; sus falsos positivos relativos se descartan.

### Estado de TASK-638
La capa HTML/HTM queda revisada estáticamente al 100%; no equivale a la auditoría global completa. Quedan 24 JS, 6 CSS, 6 GS, 27 JSON, recursos independientes y trazabilidad exhaustiva de endpoints, dispatchers, handlers, permisos y persistencia. No se ejecutaron pruebas runtime ni E2E. TASK-638 sigue En ejecución.

### Tareas derivadas
Ampliar TASK-674 para validar rutas ausentes, extensiones/caso y contexto de fragmentos; ampliar TASK-678 para integrar cobertura 101/101 y AUD-NG-351/352/353. No crear IDs duplicados.


---

## C1.292 — TASK-638: inventario JavaScript y dependencias runtime

**Cobertura:** 24/24 archivos JS del tree (21 scripts en js/, sw.js y dos suites tests/regression). Informe `Auditoría/AUDITORIA_TASK-638_C1.292.md`.

### Integración global
- No se detectaron declaraciones import/export. Los scripts clásicos exponen globals y propiedades window; el orden de carga y la existencia de globals son contratos implícitos.
- Cadena común: config.js (SERVICE_URLS, SERVICE_REGISTRY, GLOBAL_SCOPE, sanitizarHTMLTecnico) → persistence.js (PersistenceManager/IndexedDB v4) → api.js (fetchApi) → ui-common.js (UI/sesión/historial/Service Worker) → index-ui.js (navegación/recursos/juegos).
- Controladores: accounting.js (ACCOUNTING), secretary.js (ACADEMIC/USER), student.js (ACADEMIC/USER/ACCOUNTING/EXAM/TASK), teacher.js (ACADEMIC/ACCOUNTING/EXAM/TASK/USER), exam.js/results.js (EXAM y USER), auth.js/developer.js (USER), quizpro.js/games-adapter.js (USER).
- Juegos periféricos, destreza y webmaster no llaman fetchApi directamente; consumen globals/DOM/almacenamiento local. QuizPro carga el banco JSON dinámicamente desde js/Banco_Preguntas según grado/asignatura/nivel; la estructura está presente en tree.

### Service Worker
- ui-common.js:19 registra ./sw.js.
- sw.js:13 declara ./css/styles.css; tree solo contiene css/style.css.
- sw.js:28 ejecuta cache.addAll(ASSETS), por lo que la referencia 404 impide completar la precarga/instalación.
- **AUD-NG-354 MEDIO/P2:** ruta de caché CSS inexistente. Derivar TASK-674/TASK-678.

### Contrato de timeout
- api.js:209 checkMicroserviceHealth pasa {timeout:6000} a fetchApi.
- api.js:36 fija abort a 60.000 ms; fetchApi no lee options.timeout.
- **AUD-NG-355 MEDIO/P2:** timeout solicitado ignorado. Derivar TASK-678 y traza de contratos/monitoreo.

### Corrección de mapa histórico
La nota antigua que presenta presentation-engine.js como dependiente de ui-common.js para sanitización/seguridad no coincide con el fuente actual. presentation-engine implementa setupSecurity propio; ui-common consulta opcionalmente window.PresentationEngine.showSlide durante popstate. sanitizarHTMLTecnico está definido en config.js. Se registra la dirección correcta sin reescribir la historia previa.

### Configuración de servicios
SERVICE_URLS declara USER, ACADEMIC, TASK, EXAM, ACCOUNTING y DEVELOPER. Se identifican llamadas frontend literales a los primeros cinco; no se encontró llamada literal fetchApi dirigida a DEVELOPER. ACCOUNTING y DEVELOPER conservan endpoints placeholder, con ACCOUNTING ya relacionado a AUD-NG-323. No se acreditan deployments.

### Tareas derivadas
Ampliar TASK-674/TASK-678 con AUD-NG-354 y la matriz JS; ampliar TASK-678 con AUD-NG-355 y el contrato timeout. No crear IDs duplicados. La traza de acciones a dispatcher/handler/permisos/persistencia sigue pendiente.


---

## C1.293 — TASK-638: CSS, Apps Script, JSON y contratos
**Cobertura:** CSS 6/6, GS 6/6 estructural, JSON 27/27 parseados; informe Auditoría/AUDITORIA_TASK-638_C1.293.md.

### CSS y recursos
- Se leyeron las seis hojas CSS. Las URLs absolutas /imagenes/fondo_xp.jpg y /imagenes/windows_logo.png resuelven a la raíz y existen. manifest.json usa imagenes/new-generation-logo.png, también existente.
- Se mantiene AUD-NG-354: sw.js precarga css/styles.css, pero el recurso versionado es css/style.css; cache.addAll depende de esa ruta.
- No se detectaron nuevos recursos locales ausentes en las hojas CSS revisadas.

### Apps Script y acciones
- Casos de dispatcher: USER 182; ACADEMIC 241; TASK 44; EXAM 38; ACCOUNTING 240; DEVELOPER 39.
- 211 llamadas fetchApi literales de los controladores de cinco servicios coinciden con los casos de despacho encontrados. No se detectó llamada literal al servicio DEVELOPER desde los controladores.
- js/developer.js invoca cuatro acciones que no existen en los dispatchers: USER:getBackupsList, USER:restoreSpreadsheetBackup, USER:runSystemMaintenance y ACADEMIC:exportSchoolYearArchive (AUD-NG-358).
- USER despacha cuatro nombres sin handler declarado: purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue y getSecurityEventsQueue. ACADEMIC despacha generateInstitutionalReport sin handler; TASK despacha generateAcademicArchiveZip sin handler (AUD-NG-359).
- USER:manageAccountState escribe el estado de cuenta antes de invocar dispatchSecurityEvent, que no está definido; el error posterior puede dejar persistencia con respuesta de error.
- Cinco servicios comparten SPREADSHEET_ID literal; DEVELOPER conserva un ID placeholder. No se verificaron Script Properties ni deployments.
- Se confirman antecedentes AUD-NG-082 (authRole cliente en DEVELOPER), AUD-NG-084 (fallback HMAC derivado de SPREADSHEET_ID) y AUD-NG-083 (delegateToTaskService envía JSON plano, sin sobre HMAC).
- TASK conserva consultas sensibles en PUBLIC_ACTIONS; getStudentTasks usa userId del payload, loadProject hace fallback a DriveApp.getFileById sin comprobar propietario, getAllStudentProjects enumera nombres/fileIds y getPosts confía en authRole (ampliación AUD-NG-002).
- EXAM publica getStudentExams/getAllExams antes de verificar token; getStudentExams devuelve calificación/comentario de la entrega usando userId del payload (AUD-NG-356).
- ACADEMIC publica saveAdmissionDraft/getAdmissionDraft; la clave es email/identificación y permite leer o sobrescribir el borrador (AUD-NG-357).

### JSON y QuizPro
- Los 27 archivos JSON parsean correctamente: 24 bancos locales, questions-bank.json, manifest.json y test-results/.last-run.json.
- Siete bancos locales están vacíos; QuizPro muestra alerta y recarga la página cuando no hay preguntas.
- Diez bancos poblados suman 791 preguntas sin ID estable. config.js:872 y quizpro.js:678 generan un ID aleatorio; el mecanismo seen_questions/refuerzo y la analítica dependen de ese ID (AUD-NG-360).
- questions-bank.json tiene 771 entradas sin ID, pero no se encontró referencia directa en los 21 JS ni en los documentos HTML revisados; queda clasificado como recurso legado/sin consumidor identificado.

### Hallazgos y tareas derivadas
- AUD-NG-356..361 y tareas TASK-685..TASK-690 se documentan en el informe C1.293 y tareas_auditoria.txt.
- Ampliar AUD-NG-002, AUD-NG-082 y AUD-NG-084 existentes; no duplicar sus IDs.
- TASK-638 continúa En ejecución: falta el análisis exhaustivo de handlers, autorización contextual y persistencia por acción, además de verificar deployments reales. No se ejecutaron pruebas runtime/E2E.

 
===============================================================================
## C1.296 — TASK-638: contratos frontend/backend, autorización y persistencia (continuación)
**HEAD auditado:** `0edce6ae2721b1d839ef259dad7ea77962fe8ab3`; rama `NG_beta_0.0.0.1_work`; tree de partida recursivo. **TASK-637:** Completada y verificada en commit A `0edce6ae2721b1d839ef259dad7ea77962fe8ab3`. **TASK-638:** En ejecución; no cerrar todavía.

### 1. Universo frontend y reconciliación de cobertura
- 24 archivos JavaScript del repositorio revisados (21 bajo js/, más sw.js y dos suites de regresión; estos tres adicionales no contienen llamadas fetchApi); **262 llamadas literales** a `fetchApi(service, action, ...)`.
- Distribución JS: USER 70; ACADEMIC 120; TASK 23; EXAM 19; ACCOUNTING 30; DEVELOPER 0.
- Además, `dashboard-recursos-humanos.html` (SHA `406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee`) contiene **25 llamadas inline** a ACCOUNTING. Cobertura identificada: al menos **287 callsites** (262 JS + 25 HTML).
- La cifra de 211 consignada en C1.293 no representa el universo completo; la diferencia frente al conjunto aquí identificado es 76 callsites. C1.293 no explicitó el denominador ni incorporó todos los consumidores auxiliares/inline.
- Consumidores omitidos en el subtotal anterior: `js/api.js` (9 wrappers), `js/config.js` (2), `js/index-ui.js` (1), `js/ui-common.js` (19) y el panel HTML de Recursos Humanos (25). Se conserva la evidencia previa y se corrige aditivamente.

### 2. Servicios, dispatchers y controladores
| Servicio | Code.gs SHA | Casos doPost | PUBLIC_ACTIONS | Referencias a handler inexistente | Hojas literales | openById | DriveApp |
|---|---|---:|---:|---:|---:|---:|---:|
| USER | `12079dd410aa6d8afbce55a4bc62a79dea605f9f` | 182 | 9 | 4 | 20 | 160 | 6 |
| ACADEMIC | `df87a2eea9f0ef79d0b966d03fd5bbe432003df5` | 241 | 6 | 1 | 25 | 221 | 13 |
| TASK | `1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe` | 44 | 9 | 1 | 5 | 38 | 25 |
| EXAM | `1d93296628fae31f680004f637897e2b1314a64c` | 38 | 4 | 0 | 3 | 42 | 0 |
| ACCOUNTING | `38b979d41596b85e888b4a7060b37bbac0840a28` | 240 | 3 | 0 | 10 | 225 | 6 |
| DEVELOPER | `8aa4bac67cfe5c8c54da51a0784a56fef633e412` | 39 | 0 | 0 | 3 | 10 | 0 |

Las llamadas de escritura literales (appendRow/setValues/setValue) por servicio son: USER 134/19/97; ACADEMIC 178/20/203; TASK 20/6/15; EXAM 33/7/16; ACCOUNTING 184/45/314; DEVELOPER 4/0/1. Son conteos estáticos de ocurrencias, no pruebas de transacciones exitosas ni conteos de hojas completas.

### 3. Autorización y exposición pública
- USER, ACADEMIC, TASK, EXAM y ACCOUNTING ejecutan `validateRolePermission` antes del switch; el bypass de `PUBLIC_ACTIONS` retorna autorizado sin claims/contexto.
- USER publica 9 acciones; ACADEMIC 6; TASK 9; EXAM 4; ACCOUNTING 3.
- ACADEMIC incluye `saveAdmissionDraft` y `getAdmissionDraft` como públicas; ambas usan `BorradoresAdmision` y una clave basada en draftKey/email, sin vincular la operación a identidad verificada: AUD-NG-357.
- TASK publica `getStudentTasks`, `loadProject`, `getAllStudentProjects`, entre otras. `getStudentTasks` usa userId del payload cuando no hay claims; `loadProject` tiene fallback a DriveApp.getFileById sin validar propietario: ampliar AUD-NG-002.
- EXAM publica `getStudentExams` y `getAllExams`; `getStudentExams` lee `Examenes` y `EntregasExamen`, usando userId del payload si no hay claims y devolviendo calificación/comentario: AUD-NG-356.
- USER mantiene como públicas acciones de registro/login/recuperación, ping, noticias/anuncios y paleta; las rutas sensibles de recuperación se relacionan con AUD-NG-361.
- DEVELOPER no tiene PUBLIC_ACTIONS, pero `doPost` acepta `payload.authRole` cuando falta token; el rol Desarrollador dispone de wildcard. El helper de HMAC no corrige esta ruta de confianza: AUD-NG-082/083/084/086.

### 4. Dispatchers y handlers incompletos
- USER: `purgeSecurityCaches`, `dispatchSecurityEvent`, `processSecurityEventQueue`, `getSecurityEventsQueue` están en el switch, sin función declarada.
- ACADEMIC: `generateInstitutionalReport` está en el switch, sin función declarada.
- TASK: `generateAcademicArchiveZip` está en el switch, sin función declarada.
- USER `manageAccountState` escribe el estado en `Usuarios` y registra el cambio antes de llamar `dispatchSecurityEvent`; el error posterior puede producir persistencia con respuesta de error. AUD-NG-359/TASK-688.
- En `js/api.js` se declaran cuatro wrappers sin dispatcher: USER `getBackupsList`, `restoreSpreadsheetBackup`, `runSystemMaintenance`; ACADEMIC `exportSchoolYearArchive`. En `js/developer.js` se localizaron llamadas a `getBackupsList` y `exportSchoolYearArchive`; no se localizaron callers para los otros dos wrappers en `developer.js` ni en `developer-dashboard.html`. Mantener AUD-NG-358/TASK-687 y ajustar el alcance a caller real frente a wrapper huérfano.

### 5. Enrutamiento y persistencia interservicio
- USER `delegateToTaskService` (Code.gs:7946) envía JSON plano mediante UrlFetchApp a TASK_SERVICE_URL; no utiliza `createInterServiceEnvelope`. Ante excepción devuelve `status: success` con una sessionKey local, aunque la operación delegada no haya ocurrido. TASK no contiene `verifyInterServiceEnvelope`. Ampliar AUD-NG-083/AUD-NG-174; no crear ID duplicado.
- `createInterServiceEnvelope`/`verifyInterServiceEnvelope` existen en USER pero no se consumen en la ruta de delegación auditada.
- USER, ACADEMIC, TASK, EXAM y ACCOUNTING comparten el mismo literal SPREADSHEET_ID. DEVELOPER conserva `1DEVELOPER-CONTROL-PLANE-SPREADSHEET-ID`, marcador no sustituido. El aislamiento por servicio no se acredita por los nombres separados de los proyectos; el control de concurrencia Apps Script tampoco coordina deployments distintos.
- `js/config.js`: USER/ACADEMIC/TASK/EXAM tienen URLs con forma de deployment; ACCOUNTING y DEVELOPER mantienen placeholders. ACCOUNTING acumula 55 llamadas identificadas (30 JS + 25 HTML); DEVELOPER no tiene llamadas fetchApi literales en los 21 JS revisados. No se verificaron deployments, Script Properties ni permisos de Drive.
- El registro de DEVELOPER declara servicios Activos de forma hardcodeada; `getServiceHealthDiagnostics` y las suites de arquitectura no prueban conectividad real. Conservar las limitaciones ya registradas en AUD-NG-323 y AUD-NG-082..086.

### 6. Hallazgo nuevo de cobertura documental
**AUD-NG-363 — MEDIO/P2 — Conteo y matriz de consumidores API incompletos.**
Evidencia: 211 callsites informados en C1.293 frente a 262 en los 21 JS y al menos 25 inline en dashboard-recursos-humanos.html. Impacto: el denominador incompleto deja consumidores y contratos fuera de la matriz. Causa: subtotal parcial sin enumeración de todos los archivos consumidores. Acción: ampliar TASK-678 existente, sin duplicar ID.

### 7. Límites y siguiente bloque
La inspección es estática. No se ejecutaron llamadas HTTP, Apps Script, Drive, Sheets, navegador, pruebas multi-cuenta ni E2E; no se verificaron deployments ni Script Properties. La matriz por acción debe completarse con la relación individual handler → helpers → hoja/archivo persistido para cada callsite, incluidos los consumidores dinámicos, y con evidencia de los destinos desplegados. TASK-638 permanece En ejecución.
===============================================================================


===============================================================================
## C1.297 — Trazabilidad USER/ACADEMIC, identidad y acciones públicas

