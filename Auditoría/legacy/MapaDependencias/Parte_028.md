### Fuentes y componentes inspeccionados
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task14 [X], líneas 5097–5117.
- monolith-decomposition-plan.md SHA 388eda1feee9826f7be85665e56b35a566b8a5be, 21 líneas: enumera js/ui-common.js, secretary.js, teacher.js, student.js y academic-service Code.gs; omite backend/developer-service/Code.gs y no define módulos destino ni adaptadores.
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: 125.944 caracteres, 2.901 líneas; permanece como unidad con transporte/autenticación, registro, comandos, logs, contratos, validación, regresión y diagnóstico.
- validateMonolithDecompositionContracts, líneas 1798–1893: obtiene acciones del catálogo estático; activeGlobalFunctions solo se alimenta desde payload; no analiza fuentes ni firmas; seenInBatch usa solo el nombre de acción y cuenta repetición entre servicios como duplicado.
- getCentralConfigAndContractCatalog, líneas 2261–2283: declara ping en USER, ACADEMIC, TASK, EXAM, ACCOUNTING y DEVELOPER.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683, líneas 38–50: comprueba presencia de la cadena validateMonolithDecompositionContracts, no su ejecución ni comportamiento.
- Pendientes.md blob 676a3f798715f0cdd7d4bc75768472545b8465ee: 1.786.011 caracteres, 20.224 líneas, 515 IDs TASK únicos, máximo TASK-636; no contiene TASK-676/677.

### Hallazgos y tareas derivadas
- AUD-NG-333 ALTO/P1: no hay descomposición física del archivo objetivo y el plan omite developer-service. CA-MOD-105 parcial/no acreditado. TASK-676.
- AUD-NG-334 ALTO/P1: validador no inspecciona funciones/firmas y cuenta nombres repetidos entre servicios como colisiones globales. TASK-677.
- AUD-NG-335 ALTO/P1: suite solo verifica presencia textual, no compatibilidad ni duplicados reales. TASK-677/TASK-665.
- Tareas nuevas: TASK-676 (descomposición funcional con wrappers/adaptadores); TASK-677 (validador real de contratos/firmas y colisiones por namespace).
- Tareas existentes ampliadas: TASK-665, TASK-662 y TASK-636; no duplicar TASK-671/672 ni TASK-673/674/675.
- CA-MOD-105: PARCIAL/NO ACREDITADO. CA-MOD-106: NO ACREDITADO. No se certifica que existan duplicados reales en producción; el validador no demuestra su ausencia.

### Dictamen
La descomposición no está demostrada. El archivo developer-service sigue siendo monolítico y el validador es autorreferencial y confunde acciones de servicios separados. No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task15 / TAREA-MOD-05 — Mapa de dependencias y documentación arquitectónica (C1.275)

### Documentación y dependencias inspeccionadas
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task15 [X], líneas 5121–5140.
- repository-inventory.md SHA eeed10fd8da0db3cd119c5a9778e9cb8b2233808: enumera páginas, algunos JS, servicios, CSS/assets; omite persistence.js, games-adapter.js, data.js, index-ui.js, presentation-engine.js y security-minigames.js.
- routing-and-paths.md SHA c64e6a952c1ce12a47cb00a2d324f39cd6581a47: rutas y assets parciales; no detalla orden por página, llamadas/consumidores ni fuentes de datos.
- staged-migration-procedure.md SHA 2b46af3095596fcd7a9744e4cc500b50b38a34f0: cinco etapas y rollback; no define comandos de build ni checklist para nuevos archivos.
- spreadsheets-schema.md SHA 0c8d5c4c2976d4b64949c693e66395896ce16246: fecha documental 2025-05-24; describe tablas/columnas, no su relación con consumidores.
- AUDITORIAS/MapaDependencias.md SHA 17564f9af34f77c0bb30cbf9461300c46dacdd03: encabezado v7.6.1, relaciones parciales y bitácora histórica mezcladas; no es un grafo completo vigente.
- No existe MapaDependencias.md en raíz; el único archivo está en AUDITORIAS/. tests y developer-service esperan la ruta raíz (AUD-NG-324).
- developer-service Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412:
  - getArchitectureAndDependencyMapReport 1747–1795 devuelve rutas hardcodeadas y un initializationOrder estático; mapValid solo exige lista no vacía.
  - getCentralConfigAndContractCatalog 2261–2283 declara acciones por servicio, no un grafo de dependencias ni firmas.
- index.html SHA cd742047cdc4948259dd721119429b04f78330ca: carga config.js, persistence.js, api.js, games-adapter.js, ui-common.js, data.js e index-ui.js (427–433); el orden estático del reporte omite varios y no es específico por página.
- js/config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; persistence.js 94ac26feb4f7f31f1f3f2a238e164d23be565d94; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; games-adapter.js 4f43a67aa98a14e8d381c29ac585bf5952013a85; ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67; data.js 6b3d5d654f56af320a8bf2acd6a4b77c0c6fd713; index-ui.js c637535e8cc84f02aa18631bc964ff7ef545722e.
- No existen package.json, Makefile, Vite/Webpack config, scripts/build.js, .clasp.json, .claspignore ni appsscript.json.

### Hallazgos y tareas derivadas
- AUD-NG-336 ALTO/P1: documentación incompleta de dependencias, consumidores y fuentes de datos. TASK-678.
- AUD-NG-337 ALTO/P1: generador estático y trivial; no representa el árbol ni orden real. Reconfirma AUD-NG-330/AUD-NG-324; amplía TASK-674/TASK-665.
- AUD-NG-338 MEDIO/P2: build y alta de nuevos archivos no reproducibles/documentados. Reconfirma AUD-NG-331; amplía TASK-675/TASK-665.
- Tarea nueva: TASK-678 — mapa arquitectónico canónico, completo y verificable.
- Tareas existentes ampliadas: TASK-674 (rutas reales), TASK-675 (build/deploy/alta de archivos), TASK-665 (validación), TASK-677 (firmas/contratos), TASK-662 (catálogo/dispatchers).
- CA-MOD-109: NO CUMPLE.

### Dictamen
La documentación contiene inventarios y rutas parciales, pero no representa con exactitud el grafo real ni los consumidores de datos. El generador devuelve un manifiesto estático y el proceso de build/incorporación no es reproducible. No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task16 / TAREA-ARQ-01 — Independencia funcional y comunicación entre roles (C1.276)

### Resultado de auditoría del código
- developer-service Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412:
  - getCentralSpreadsheetConfigRegistry (223–291) enumera tablas y lee RegistroSpreadsheets, pero el ID del control plane es placeholder y el fallback acepta registros del payload.
  - provisionRoleSpreadsheet (1303–1348) genera IDs sintéticos y no crea recursos Drive ni persiste registro.
  - recordProvisioningHistory (1286–1301) no escribe HistorialProvisionamiento.
  - getRoleFunctionalSpaceConfig (1638–1670) informa un permiso declarativo; auditRoleIndependenceAndMasterDataIntegrity (1673–1745) puede informar éxito sin inspección real.
- user-service Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f:
  - sesión/token usa role singular (1065–1080; 1146–1162); assignRoleScope (9117–9181) identifica por userId+scopeType e ignora roleId en la clave.
  - createInstitutionalServiceRequest (9481–9536) y updateInstitutionalServiceRequestStatus (9538–9575) devuelven objetos sin persistir Solicitudes/HistorialSolicitudes.
  - registerAndDispatchEvent (4618–4698) registra BitacoraEventos y notificaciones, pero no entrega a servicios destino; retryFailedEventsQueue (4700–4745) solo reintenta notificaciones.
  - Personas y Usuarios contienen atributos personales repetidos; createPerson (1619–1687) y registerUser (2393–2452).
- academic-service Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - comparte el mismo Spreadsheet ID que USER (línea 5 frente a user-service línea 6).
  - convertAdmissionToStudent (2155–2385) modifica ExpedientesEstudiantes, Usuarios, RelacionesFamiliares, Matriculas y MovimientosEstudiante.
  - registerStudentEnrollment (12800–12873) escribe directamente Matriculas/CargosEstudiante.
- Hallazgos AUD-NG-339 a AUD-NG-342; CA-ARQ-101/102 NO CUMPLEN.
- Tareas derivadas: TASK-679 propiedad única de escritura/fuente de verdad; TASK-680 aprovisionamiento real; TASK-681 comunicaciones persistentes/eventos entregables; TASK-682 multirol/ámbitos independientes.
- Se amplían F8-Task19/20/21/22/23 sin duplicar sus IDs.

### Dictamen
Los espacios funcionales y el aprovisionamiento se simulan; el aislamiento no se hace cumplir. USER y ACADEMIC comparten el mismo archivo y realizan escrituras cruzadas; el modelo de sesión solo contiene un rol; solicitudes no se persisten y eventos no se entregan a otros servicios. No se ejecutaron pruebas runtime ni se modificó código.


---

## C1.289 — TASK-638: traza inicial de dependencias estáticas y dinámicas

**Estado:** avance parcial; auditoría preimplementación en curso. **HEAD:** `0afe7fd3a9b9df974afc557063d40b787a7e1c30`. **Informe:** `Auditoría/AUDITORIA_TASK-638_C1.289.md`.

### Snapshot y alcance
- Tree recursivo: 1.079 entradas, 1.013 blobs, no truncado; inventario TASK-637: 1.013 rutas únicas, coincidente con el tree.
- Archivos relevantes: 100 HTML, 1 HTM, 24 JS, 6 CSS, 6 GS y 27 JSON.
- El mapa conserva encabezado v7.6.1, 4.191 líneas y 425.086 caracteres; contiene relaciones generales e informes históricos, pero no matriz verificable de todas las dependencias por archivo.

### Cadena estática verificada — index.html
`index.html` (SHA `cd742047cdc4948259dd721119429b04f78330ca`, scripts líneas 427–433) carga en orden: `js/config.js` → `js/persistence.js` → `js/api.js` → `js/games-adapter.js` → `js/ui-common.js` → `js/data.js` → `js/index-ui.js`. También referencia `css/style.css`, `imagenes/new-generation-logo.png`, `manifest.json`, Tailwind CDN, Google Fonts, Font Awesome y Chart.js.

### Dependencias dinámicas confirmadas por código
- `js/config.js` SHA `49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc`: globals SERVICE_URLS, SERVICE_REGISTRY, MODULE_ROUTING_DICTIONARY y DYNAMIC_DASHBOARD_MODULE_CONTRACTS; `syncAcademicScope` llama ACADEMIC/getAcademicConfig, actualiza GLOBAL_SCOPE y emite `academic-scope-updated`.
- `js/api.js` SHA `6b24f666db30a811a8e9b38d466fc6001cf6dfa9`: `fetchApi` consume SERVICE_URLS, localStorage/sessionStorage, fetch y PersistenceManager; envía POST `{action,payload}` y realiza fallback para acciones get*. AUD-NG-322 ya cubre la semántica de fallback que aparenta éxito vacío.
- `app/html/dashboards/dynamic-dashboard.html` SHA `765a45e5666c24c430e841cb70c3d71d03cf9074`: carga config/persistence/api/ui-common desde ../../../ y llama `window.loadDynamicDashboard()` en DOMContentLoaded; su cadena difiere de index.html.
- La configuración declara seis servicios; ACCOUNTING y DEVELOPER tienen endpoints con apariencia de placeholder y metadatos declarativos no verificados. AUD-NG-323 cubre la anomalía de ACCOUNTING.
- MODULES_CATALOG tiene 13 módulos y DYNAMIC_DASHBOARD_MODULE_CONTRACTS seis; ya registrado en AUD-NG-321.

### Hallazgo y tareas derivadas
- AUD-NG-350 ALTO/P1: no existe cobertura canónica verificable de dependencias estáticas/dinámicas por archivo; ampliar TASK-678 y coordinar TASK-674/TASK-665. Evidencia completa en el informe C1.289.
- No se crean IDs duplicados para AUD-NG-321/323 ni para TASK-674/665/662/671.

### Límites
La pasada es parcial: no se inspeccionaron todos los HTML/HTM, JS, CSS, GS, JSON ni recursos; no se ejecutaron Node, navegador, HTTP, Apps Script, Drive o E2E. No se declaran rutas funcionales, ciclos ni duplicados sin evidencia. TASK-638 sigue En ejecución.


---

## C1.290 — TASK-638: páginas de aplicación, portales y dependencias de juegos

**Cobertura de esta pasada:** 26 páginas HTML/HTM; informe `Auditoría/AUDITORIA_TASK-638_C1.290.md`; HEAD de partida `57643c473df081aa57cdd8e5def542281f500000`.

### Páginas y cadenas trazadas
- Admisión (`admision.html` SHA `45b84c80d22d2e8dab75852e65847bae6425db44`): ui-common/data/config/persistence/api/student; ACADEMIC createAdmissionRequest, saveAdmissionDraft, getAcademicOffers y helper getPublicAdmissionStatus.
- Dashboards: Cafetería `12f8c828dd1f8f2c3be34e14d8c9478944c64d04` y Tienda `60fb5c399b527f7d3a6e764332d8496e17643d5c` cargan config/api/ui-common sin controlador ni llamadas API explícitas en HTML; queda como estado por confirmar. Contabilidad `b7653b3bff71829f0f67cf47cb894413c56a444a` carga accounting.js; Coordinación `08de8e4eb150ee9f6aad536ca08e8f76f2e0e896` carga secretary.js e invoca initCoordinatorDashboard; Dirección `fefaa3bf7884288aef563cfb8aaf244e6cea8b7c` carga secretary.js/teacher.js; Secretaría `fa0d8c23aace24a6acab2d4956398a7f5e1309b8` carga persistence/api/ui-common/secretary; RRHH `406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee` tiene controlador inline y 25 llamadas ACCOUNTING.
- Consola de desarrollador `developer-dashboard.html` SHA `2b69f1bf7ffbbe4902e81de14d6315cedb035a1e`: config/api/developer.js; USER getStructuredLogs.
- Evaluación: exam.html `ca6a7e880c0c63e4d7fe18991612560734a39dcd` → exam.js → EXAM getExamQuestions/submitExam y USER recordAnalytics; results.html `a8dc15e9aec091eb3d6490b9b073ace48fcc72c5` → results.js → EXAM getExamResult.
- Identidad: login.html `3b2e1e8d12a90552ac7b7d584294463a3e8e8f15` y register.html `e4ed1b11ac434a2e5badcd73363b10fa1438a6ff` cargan auth.js → USER loginUser/registerUser; forgot-password.html `23076c8ef1d90edf43da2c57e9829125aca908d3` → USER requestPasswordRecovery; reset-password.html `bf3a0554747611e518ba1eed9ca012a0f2a1de72` → USER resetPassword.
- Políticas: privacidad `8854bae3021e1cdde288709e3fa411b3d6da20c7` y financiera `bb75dc6b72098b825a18025781346b4252fe33cf` → ACCOUNTING getPolicyAcceptances/recordPolicyAcceptance; uso `ca252904e9f7ad7301d1793ed07585a92a4c060f` → ACCOUNTING getPolicyAcceptances y USER acceptLegalDocument.
- Pseudocode `9b882d70755dc89b000390990852a03407c6973a` → USER getStudents y TASK saveProject/listProjects/loadProject/deleteProject; identidad local en localStorage.
- Portales: student-dashboard `6379ea0ed39d71b89747a0280bb925fdf12202c1` → student.js y librerías PDF/Chart; teacher-dashboard `cbb9e6a272a7d8ad33f99727303305d950533e71` → teacher.js, SheetJS, Quill y Chart.
- Interactivo `56df0513897983217a1a5b6883e5fdafcfd4e4ed`: JS inline sin llamadas fetchApi identificadas en esta pasada.

### Cargador dinámico de juegos
- `js/index-ui.js` SHA `c637535e8cc84f02aa18631bc964ff7ef545722e`: triageGameLaunch líneas 358–398; loadGame líneas 400–453; loaders Periféricos/WebMaster líneas 455–456.
- Flujo observado: fetch(htmlPath) → respuesta.text() → overlay.innerHTML → append explícito de `js/security-minigames.js` → append de controlador JS → initFn.
- `js/data.js` SHA `6b3d5d654f56af320a8bf2acd6a4b77c0c6fd713` registra actividades por acciones load-peripherals-game, load-webmaster-quiz y load-dexterity-game, y ruta directa de QuizPro.
- Los fragmentos `juegos/perifericos.html` y `juegos/webmaster_quiz.html` no son páginas autónomas en este flujo; rutas relativas se resuelven respecto del documento anfitrión y el script de seguridad lo agrega el cargador. Las sospechas iniciales de rutas rotas se descartan.

### Hallazgo
- **AUD-NG-351 MEDIO/P2:** `developer-dashboard.html:9` referencia `css/custom.css`; el árbol recursivo de 1.080 entradas no contiene esa ruta ni otro archivo custom.css. Sí existen `css/style.css` y `js/developer.js`. Impacto: hoja local declarada no resoluble; no se afirma que toda la consola carezca de estilos.
- Ampliar TASK-674 (detección de rutas ausentes con contexto anfitrión) y TASK-678 (matriz canónica). No crear tareas duplicadas.

### Huecos y límites
- Cafetería/Tienda: placeholders y ausencia de controlador/API explícito en HTML; no se declara defecto sin confirmar el diseño esperado.
- ACCOUNTING en RRHH y políticas permanece sujeto a AUD-NG-323; no se acredita deployment operativo.
- 26/101 páginas inspeccionadas; quedan 75 HTML/HTM y la traza exhaustiva de JS/CSS/GS/JSON/assets.
- No se ejecutaron Node, navegador, HTTP, Apps Script, Drive, Sheets ni E2E. TASK-638 sigue En ejecución.


---

