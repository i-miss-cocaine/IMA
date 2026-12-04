### DOM y exportación
- js/teacher.js 60-90 arma statusGrid/funnelBody/rejectionsList con innerHTML e interpola datos de SolicitudesAdmision (grado, nombre, solicitudId, observaciones). Riesgo de XSS almacenado; ampliar AUD-NG-235 y AUD-NG-145.
- Motivos de rechazo: idxMotivo prioriza Observaciones sobre MotivoRechazo; el esquema predeterminado contiene Observaciones. Solo devuelve Rechazada; no analiza Retirada/abandono y devuelve nombre/ID completos.
- Exportación: getAdmissionAnalyticsReport concatena g.grado en CSV entre comillas sin escape de comillas ni neutralización de prefijos =,+,-,@. UI añade BOM UTF-8 y descarga CSV; no implementa PDF. Ampliar TASK-237.

### Coste y pruebas
- getAdmissionAnalyticsReport ejecuta getDataRange().getValues() y recorre todas las solicitudes en cada llamada; no usa paginación/caché ni mide latencia. getOrCreateSheet puede crear la hoja y encabezados si falta SolicitudesAdmision. No hay evidencia de benchmark ni prueba de solo lectura.
- tests/regression/academic-grading-suite.js y modular-dashboard-suite.js no contienen F5-019/getAdmissionAnalyticsReport. Ampliar AUD-NG-161.
- Dependencias: createAdmissionRequest, updateAdmissionStatus, getAdmissionRequests, getStudentDocuments, getAdmissionInterviews, SolicitudesAdmision, fetchApi, verifySessionToken, ROLE_PERMISSIONS.
- Dictamen: NO CUMPLE. Informe individual: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-019.md. Tareas locales F5-019-A01..A07; reconciliar AUD-NG-001, AUD-NG-235, AUD-NG-145, TASK-237, AUD-NG-161 y TAREA-F5-020. No crear IDs globales duplicados.


## C1.217 — TAREA-F5-020: optimización de consultas, sincronización y capacidad de respuesta

### Admisiones: lectura y paginación
- ACADEMIC getAdmissionRequests (Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5, líneas 1113-1175): desestructura estado/anolectivo/grado/solicitudId/page/pageSize/fetchAll; ejecuta getOrCreateSheet("SolicitudesAdmision").getDataRange().getValues().slice(1); filtra toda la colección; aplica slice solo si !fetchAll y page !== undefined; no valida page/pageSize ni limita pageSize.
- SECRETARY js/secretary.js (SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c, líneas 8-25): loadAdmissionRequestsList llama fetchApi('ACADEMIC','getAdmissionRequests',{}) sin page/pageSize; conserva todas las solicitudes en window.allAdmissionRequests y filtra localmente.
- ACADEMIC updateAdmissionStatus (Code.gs:1928-2050): LockService, valida transiciones, actualiza EstadoSolicitud y Observaciones, registra historial y notificación; no llama invalidación de caché.

### Catálogo y caché
- ACADEMIC getAcademicOffers (Code.gs:6132-6177): CacheService ScriptCache con clave offers_v2_{anoId}_{grado}_{seccion}, TTL 600s; si hay cache devuelve _cached:true; al crear se invalida clave exacta y global, además de legacy keys.
- createAcademicOffer (Code.gs:6180-6218): agrega fila OfertaAcademica y elimina solo clave de filtro exacta y clave global. No invalida combinaciones parciales de filtros (año sin grado, año+grado sin sección, etc.).
- ACADEMIC purgeSecurityCaches (Code.gs:3702-3745): elimina user_role_, acct_state_, delegations_, perm_matrix_, dynamic_perms_ y revoked_session_; no elimina offers_v2 ni claves de catálogo.
- USER manageInstitutionalDataCache (Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f, líneas 146-185): INVALIDATE_USER llama invalidateUserRoleCache; FLUSH_GLOBAL solo registra CACHE_FLUSHED y devuelve success; cachePolicies declara CATALOGS_TTL 43200s (12h), FINANCIAL_TTL 0s. No es gestor funcional de caché de catálogos con TTL de 10 minutos.

### Portal familiar y seguridad de entrada
- USER getGuardianStudents (Code.gs:3480-3580): lee getDataRange de ExpedientesEstudiantes, Usuarios y RelacionesFamiliares y filtra/mapea en memoria.
- USER getGuardianApplicants (Code.gs:3583-3627): lee Usuarios y SolicitudesAdmision completos antes de filtrar por responsable.
- USER revokeFamilyLink (Code.gs:3442-3462): actualiza estado y observaciones y registra evento; no llama purgeSecurityCaches.
- student.js (SHA e2888cea60322e49a40b89adadb8010489605dcc, líneas 184-215): Promise.all para getGuardianStudents y getGuardianApplicants; el paralelismo existe, pero no reduce las lecturas completas del backend.
- ACADEMIC doPost (Code.gs:671-700) y USER doPost (Code.gs:1351-1375): comprueban cuerpo presente y parsean JSON; no aplican máximo de bytes ni rate limiting de aplicación antes del despacho.
- js/api.js (SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9, líneas 11-190): timeout fijo 60.000 ms; no consume options.timeout aunque checkMicroserviceHealth lo proporciona.

### Observabilidad y pruebas
- ACADEMIC getAdmissionRequests registra LATENCY_THRESHOLD_EXCEEDED si duración >2.000 ms. No se observó instrumentación equivalente para USER/getGuardianStudents o USER/getGuardianApplicants.
- tests/regression/academic-grading-suite.js (SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6) incluye assert textual de offers_v2_ y cache.remove, no prueba comportamiento; modular-dashboard-suite.js (SHA 0495e1d526a872c33310935a003a83d924d34683) no tiene F5-020.
- Dictamen: NO CUMPLE. Informe: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-020.md. Tareas locales F5-020-A01..A07; sin IDs globales duplicados.
- Dependencias: SolicitudesAdmision, OfertaAcademica, ExpedientesEstudiantes, Usuarios, RelacionesFamiliares, CacheService, LockService, logStructuredEvent, fetchApi, loadAdmissionRequestsList, initFamilyStudentSwitcher, getAdmissionRequests, getAcademicOffers, updateAdmissionStatus, revokeFamilyLink y purgeSecurityCaches.


## C1.218 - TAREA-F6-001: permisos de controles de expedientes duplicados

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-001.md  
**Dictamen:** NO CUMPLE. **HEAD auditado:** ae5dea9f7d342df58a5db393e66691d8249f892e.

### Ruta frontend
- teacher-dashboard.html (SHA cbb9e6a272a7d8ad33f99727303305d950533e71, líneas 1464-1466) carga ui-common.js y teacher.js, pero no declara #modal-student-file ni #tab-stfile-duplicates.
- js/teacher.js (SHA c475fce5afcd28fca23e7b64398ad32b17773746, líneas 7877-7880): openStudentFileModal retorna si falta el modal.
- js/teacher.js:135-145: RoleCapabilities es allowlist local; currentUser se captura una vez.
- js/teacher.js:7922-7935: gate visual; :7999-8020 switchStudentFileTab sin autorización.
- js/teacher.js:8295-8350: handlers scan/merge sin revalidación individual.
- js/auth.js (SHA 8444dd085a3186106d2db7005b61ef934d3c22d8, líneas 146-157) descarta sessionToken; js/api.js (SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9, líneas 39-58) no lo transmite.

### Ruta backend
- backend/academic-service/Code.gs (SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5, líneas 168-243): ROLE_PERMISSIONS; Administrador *, Director detección+fusión, Secretaria/Subdirector detección sin fusión, Coordinador/Desarrollador/Profesor sin ambas acciones en matriz estática.
- Code.gs:524-620: validateRolePermission/getDynamicPermissionsForRole; matriz dinámica y delegaciones pueden cambiar permisos, pero la UI no las consulta y la hoja productiva no se verificó.
- Code.gs:671-681 y 866-867: doPost valida antes de despachar findDuplicateStudents/mergeStudentFiles.
- Code.gs:10107-10208: findDuplicateStudents recibe nombres/apellidos y devuelve candidates con id/coincidencia.
- Code.gs:10282-10330: mergeStudentFiles exige targetExpedienteId/sourceExpedienteId.

### Contratos y autenticación
- js/teacher.js:8304-8325 espera res.data/studentId/userId/motivoCoincidencia; backend entrega candidates/id/coincidencia/nivelCoincidencia.
- js/teacher.js:8336-8339 envía targetStudentId/sourceStudentId; backend exige targetExpedienteId/sourceExpedienteId.
- USER loginUser emite sessionToken; auth.js lo omite y api.js no lo transmite. Se amplía AUD-NG-001.
- Se amplían AUD-NG-160 y AUD-NG-221/TASK-501; contratos coordinados con TAREA-F5-017 y TAREA-F6-019.

### Pruebas y estado
- academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: sin pruebas específicas F6-001.
- Runtime/browser/Apps Script y matriz productiva no ejecutados.
- Tareas locales F6-001-A01..A06 pendientes.
- Código, tests, completadas.md, Pendientes.md y ChangesLogs.txt sin cambios.


## C1.219 - TAREA-F6-002: ciclo de vida y consistencia de matrículas

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-002.md  
**Dictamen:** NO CUMPLE. **HEAD auditado:** 8c492238f99f7902c7468b06676aab819f9eab35.

### Backend ACADEMIC
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5.
- ALLOWED_STUDENT_LIFECYCLE_TRANSITIONS:1546-1553; updateStudentLifecycleStatus:12157-12196 aplica matriz, pero transfer/withdrawal/reentry/promotion/graduation la omiten.
- checkAndRegisterIdempotencyKey/saveIdempotentResult:279-318; token opcional, caché 6h, sin reserva atómica previa.
- checkEnrollmentCapacity:11147-11243; tryLock fallido no detiene lectura.
- createStudentEnrollment:11271-11351; valida duplicado estudiante/año, pero permite matrícula sin expediente y no valida periodo destino.
- renewStudentEnrollment:11381-11395.
- changeStudentSection:11403-11480; bloquea terminales seleccionados, pero no Inactivo/Suspendido; muta fila de matrícula antes de anexar movimiento.
- recordStudentTransfer:11819-11885; marca Trasladado aun con estadoTramite Solicitado; no exige matrícula/expediente existente.
- recordStudentWithdrawal:11888-11954; Temporal/Definitivo reciben misma transición.
- processStudentReentry:11957-12019; expediente Activo antes de crear matrícula; movimientos repetibles.
- processStudentPromotion:12022-12082; anoLectivoCerrado no utilizado; no consulta resultados; no comprueba status de createStudentEnrollment.
- processStudentGraduation:12085-12154; no verifica requisitos configurados; actualiza matrículas activas de todos los años.
- reconcileStudentLifecycleState:12199-12248; sin lock y solo corrige terminales con matrículas activas.

### UI y acceso histórico
- js/secretary.js SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; dashboard-secretaria.html fa0d8c23aace24a6acab2d4956398a7f5e1309b8: no se encontraron llamadas/controles de las operaciones de ciclo de vida declaradas.
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard.html cbb9e6a272a7d8ad33f99727303305d950533e71: no se encontraron llamadas a los endpoints de ciclo de vida.
- getStudentFile:2510-2614 devuelve expediente, matrículas y movimientos sin excluir estado Graduado; acceso histórico parece conservarse estáticamente.

### Pruebas
- runStudentLifecycleRegressionSuite:3965-4081; TC-07 solo acepta success/error y no mide duplicados ni concurrencia; TC-06 valida forma de respuesta, no inmutabilidad.
- tests/regression/academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: sin casos F6-002.
- No se ejecutaron Apps Script, navegador, Google Sheets, concurrencia ni fallos simulados.

### Tareas derivadas
- F6-002-A01..A10 pendientes; ver informe individual.
- TAREA-F6-003 queda como dependencia de suite general; no se duplica ID.


## C1.220 - TAREA-F6-003: batería automatizada de regresión del ciclo de vida del estudiante

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-003.md  
**Dictamen:** NO CUMPLE. **HEAD auditado:** e1de4306ab4ddeb7de91494f96c17e695f5e8b69.

### Backend académico y seguridad
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5.
- SPREADSHEET_ID fijo:5; ROLE_PERMISSIONS:168; PUBLIC_ACTIONS:265; validateRolePermission:524; despacho suite:892.
- runStudentLifecycleRegressionSuite: línea 3964; siete casos TC-01..TC-07.
- TC-04 usa {nombre,dni}, pero findDuplicateStudents:10107 espera nombres/apellidos/identificacion/fechaNacimiento/email/telefono/solicitudId.
- TC-07 llama createStudentEnrollment:11271 con userId sintético y skipLock:true, una sola vez; admite success/error y no verifica conteos.
- Suite registra LogsSistema por logStructuredEvent; no hay entorno de prueba ni aislamiento de SpreadsheetApp.
- runConcurrencyAndConsistencySuite:3296 solo adquiere/libera un lock una vez; no crea contención.
- validateApiContractsTestSuite aprox. 3900 valida cuatro contratos simples.
- runCurricularAreaServiceTests:4147 construye resultados PASS constantes.
- findDuplicateStudents:10107; mergeStudentFiles:10282; getStudentGuardians:10553; uploadStudentDocument:10693; checkEnrollmentCapacity:11147; createStudentEnrollment:11271; getStudentFile:2510; reconcileStudentLifecycleState:12199.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f; backend/accounting-service/Code.gs SHA 38b979d41596b85e888b4a7060b37bbac0840a28; backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412.

### Scripts y cobertura
- tests/regression/academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6: 412 líneas; no contiene F6-003 ni casos de ciclo de vida.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: no cubre ciclo de vida.
- Árbol completo 985 entradas; solo dos scripts en tests/regression; no package.json, runner de pruebas ni CI identificado.
- RF1-RF7: cobertura insuficiente; CA-016..CA-021 no cumplen; CA-022 parcial.
- No se ejecutó suite por riesgo de escritura productiva. Ver informe individual.

### Tareas derivadas
- F6-003-A01..A09 pendientes: entorno aislado; corregir pruebas existentes; concurrencia/idempotencia; expediente/fusión/tutores/documentos; matrículas/movimientos; autorización directa; fallos/reintentos; reporte completo; runner/CI.


## C1.221 - TAREA-F6-004: reestructuración en microservicios independientes

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-004.md  
**Dictamen:** NO CUMPLE. **HEAD inicial:** 18d42543774e7c289126cb2f06f9145e20d5d841.

### Configuración y almacenamiento
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc, líneas 224-345: SERVICE_URLS contiene URLs marcadoras para ACCOUNTING/DEVELOPER; SERVICE_REGISTRY usa IDs de Spreadsheet/Drive ficticios, healthStatus ACTIVE y versión v8.4.0 para todos.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f; backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5; backend/accounting-service/Code.gs SHA 38b979d41596b85e888b4a7060b37bbac0840a28; backend/task-service/Code.gs SHA 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; backend/exam-service/Code.gs SHA 1d93296628fae31f680004f637897e2b1314a64c: los cinco declaran el mismo SPREADSHEET_ID 1txfudU4TR4AhVtvFgGRT5Wtmwjl78hK4bfR4XbRwwww.
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: SPREADSHEET_ID es 1DEVELOPER-CONTROL-PLANE-SPREADSHEET-ID, marcador.
- TASK-046 ya documenta resolver parcial y fuente compartida; ampliar TASK-046/F23-Task02, no duplicar.

### Registro y contratos
- getCentralServiceRegistry:2415-2470; registerServiceInstance:2473-2527; no se exige projectId ni endpoint y el registro por defecto carece de endpoint real.
- validateServiceConfigDependencies:2286-2305; Boolean(spreadsheetId || true) y Boolean(driveFolderId || true) siempre son true.
- getCentralConfigAndContractCatalog:2262-2285 solo enumera actions/version; validateMonolithDecompositionContracts:1799-1885 acepta validContracts desde payload sin comparar dispatchers.
- getServiceVersionChangelog:2308-2322 devuelve v8.4.0/v2.1 para cualquier serviceId.
- TASK-047/F23-Task10 y AUD-NG-078..082 se amplían; sin nuevo ID global.

