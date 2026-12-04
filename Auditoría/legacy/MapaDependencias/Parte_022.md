### Tareas ejecutables derivadas
- TASK-538: políticas de carga por contrato/jornada, sin valores arbitrarios.
- TASK-539: cálculo lectivo por período, estado y frecuencia.
- TASK-540: límites diarios, consecutividad, descansos y actividades adicionales.
- TASK-541: preferencias docentes autorizadas e integración con optimizador.
- TASK-542: UI, API autenticada y permisos por ámbito.
- TASK-543: explicación de excesos, política/versiones y actualización de la vista.
- TASK-544: regresión conductual CA-F7-32..38.
Todas Pendientes. AUD-NG-240 nuevo; AUD-NG-001/236/239 ampliados.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP/OAuth, navegador, Sheets/Drive productivas, cálculos con contratos reales, concurrencia, fallos de escritura, rollback ni E2E. Sin cambios en código o datos productivos.


## C1.238 - TAREA-F7-IMP-06: disponibilidad, equipamiento y capacidad de espacios

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** f5aad53e90626b54e5549595530795437c6ea828.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: getOrCreateSheet (84), ROLE_PERMISSIONS (158+), PUBLIC_ACTIONS, doPost (800+), checkScheduleConflict (7493), getClassroomResources (7694), saveClassroomResource (7752), saveClassroomMaintenance (7797), getScheduleConflictResolutionAlternatives (8085), getSectionCapacityAnalyticsReport (13657), runAcademicPlanningRegressionSuite (14109).
- js/teacher.js: openClassroomManagerModal (2534), loadClassroomResourcesTable, openClassroomMaintenanceModal y formulario saveClassroomResource.
- teacher-dashboard.html: no contiene modal-classroom-manager, form-classroom-resource ni tbl-classroom-resources-body.
- js/api.js: fetchApi (11, 46-57); brecha de token relacionada con AUD-NG-001.
- tests/regression/academic-grading-suite.js: sin pruebas F7-IMP-06; TC-F7-04 solo comprueba la forma del reporte.

### Relaciones de datos y flujo
- SedesAulas -> getClassroomResources/saveClassroomResource; esquema declarado de 7 columnas frente al uso de columna 8 para equipamiento.
- MantenimientoAulas -> saveClassroomMaintenance/getClassroomResources/checkScheduleConflict; falta inicializador de cabecera y el lector descarta la primera fila mediante slice(1).
- Matriculas/OfertaAcademica/HorariosClase -> checkScheduleConflict; conteo de matrícula compara índices incompatibles con el esquema canónico.
- getClassroomResources -> getScheduleConflictResolutionAlternatives -> checkScheduleConflict; la alternativa no verifica equipamiento ni intervalo temporal.
- RecursosEducativosReutilizables no representa un catálogo de equipamiento físico compartido.

### Hallazgos y criterios
- AUD-NG-241 nuevo; amplía AUD-NG-001 (autenticación), AUD-NG-236 (conflictos) y AUD-NG-238 (alternativas).
- Interfaz HTML ausente; esquema de mantenimiento incompleto; lectura con siembra de aulas ficticias; indisponibilidad no temporal; equipamiento en texto libre; matrícula vinculada incorrectamente; sin ocupación/impacto futuro; regresión insuficiente.
- CA-F7-39/40/41/44 NO CUMPLE; CA-F7-42/43 PARCIAL.

### Tareas ejecutables derivadas
- TASK-545: normalizar esquema de espacios/mantenimiento, encabezados y lecturas sin efectos secundarios.
- TASK-546: implementar ciclo de vida y evaluación temporal de mantenimiento.
- TASK-547: modelar equipamiento y recursos compartidos/exclusivos.
- TASK-548: corregir matrícula efectiva y capacidad.
- TASK-549: consultar ocupación, clases afectadas y alternativas compatibles.
- TASK-550: conectar UI/API autenticada, permisos y renderizado seguro.
- TASK-551: regresión conductual CA-F7-39..44.
Todas Pendientes. No se duplican TASK-538..544 ni la tarea de concurrencia TAREA-F7-IMP-15.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP/OAuth, navegador, Sheets/Drive productivas, concurrencia real, rollback ni E2E. Sin cambios de código o datos productivos.


## C1.239 - TAREA-F7-IMP-07: programación de evaluaciones y prevención de sobrecargas

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** eacd5cdc8b8c8c078516f2acb98d17b9f9e1c980.

### Dependencias inspeccionadas
- backend/exam-service/Code.gs: getOrCreateSheet (26), PUBLIC_ACTIONS/ROLE_PERMISSIONS (75-101), validateRolePermission (207-251), doPost (345-408), createExam (506), updateExam (555), deleteExam (578), getAllExams (609), checkExamSchedulingConflict (875), simulateExamReschedule (910), submitExam (996), getStudentExams (1057), getExamResult (1106), gradeExamSubmission (1236), saveGradebookGrades (1533), saveStudentRecovery (1722).
- backend/academic-service/Code.gs: getOrCreateSheet (84-155), ROLE_PERMISSIONS (168-265), getAcademicCalendar (6616), createCalendarEvent (6651), getScheduleCalendarConflicts (6876), checkScheduleConflict (7493), getAcademicRules (8164), saveAcademicRule (8181).
- teacher-dashboard.html: sección de exámenes (179-205), formulario (286-323); no contiene modal/form de simulación.
- js/teacher.js: controlador openExamScheduleValidationModal (1757), gestión (3286-3354), edición (3441-3476), alta createExamForm.onsubmit (4764-4800).
- js/api.js: fetchApi (11-60), sin propagación de token de sesión.
- tests/regression/academic-grading-suite.js y backend/developer-service/Code.gs: sin pruebas/referencias a F7-IMP-07.

### Relaciones de datos y flujo
- teacher-dashboard.html#create-exam-form -> js/teacher.js#createExamForm.onsubmit -> fetchApi(EXAM, createExam) -> backend/exam-service/Code.gs#doPost/createExam -> hoja Examenes.
- Examenes -> getAllExams/getStudentExams -> vistas docente/estudiante; fecha expuesta como fechaLimite, no como fecha de aplicación independiente.
- checkExamSchedulingConflict y simulateExamReschedule son rutas separadas; no se invocan desde createExam/updateExam y la simulación no tiene operación de confirmación.
- EntregasExamen referencia ExamenID; CalificacionesEstudiantes y RecuperacionesEstudiante guardan EvaluacionID; deleteExam solo comprueba EntregasExamen.
- CalendarioAcademico: esquema declarado de 9 columnas; writer/readers esperan 13 o índices desplazados. EXAM no consume la validación de días no lectivos.
- ReglasAcademicas tiene getAcademicRules/saveAcademicRule genéricos, pero el motor EXAM no consulta configuración institucional.
- fetchApi añade requesterUserId/requesterRole; validateRolePermission de EXAM requiere sessionToken/authToken/token.

### Hallazgos y criterios
- AUD-NG-242 nuevo; amplía AUD-NG-001, AUD-NG-236, AUD-NG-237 y AUD-NG-238.
- Creación/edición sin prevalidación; límite 2 rígido; agrupación de sección/grado defectuosa; sin intervalo de separación ni tipo evaluativo; sin docente/aula/recurso; fecha límite confundida con fecha de aplicación; calendario no lectivo con contrato/índices incorrectos; modal ausente; simulación sin confirmación; API sin token; regresión insuficiente.
- CA-F7-45/46/49/50 NO CUMPLE; CA-F7-47/48 PARCIAL.

### Tareas ejecutables derivadas
- TASK-552: normalizar modelo de programación y reglas institucionales.
- TASK-553: motor configurable de carga, coincidencia, separación y afectados.
- TASK-554: corregir contrato CalendarioAcademico e integrar días no lectivos.
- TASK-555: detectar conflictos de docentes, aulas y recursos.
- TASK-556: simulación/confirmación segura, idempotente y con preservación histórica.
- TASK-557: interfaz docente de programación y simulación.
- TASK-558: autenticación y permisos del flujo privado EXAM.
- TASK-559: regresión conductual CA-F7-45..50.
Todas Pendientes. Se conectan con AUD-NG-001/236/237/238 y TASK-545..TASK-551; no duplican TASK-515..TASK-537 ni TASK-545..TASK-551.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP/OAuth, navegador, Sheets/Drive productivas, persistencia, concurrencia, rollback ni E2E. No se modificó código ni datos productivos.

## C1.240 - TAREA-F7-IMP-08: excepciones del calendario y gestión de sesiones

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-08.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** 7500762b480a9a6c36c6afefde706954cb5d6146.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: getOrCreateSheet (84-155), ROLE_PERMISSIONS (168-265), dispatcher (796-826), rescheduleCancelledSession (2615-2689), createSessionException (2692-2725), getPendingSessionRecoveries (2728-2756), recordClassSessionOutcome (2759-2795), getTeachingHoursSummary (2798+), getAcademicCalendar (6616-6644), createCalendarEvent (6651-6715), getClassSchedules (6718-6770), checkScheduleConflict (7493-7585+), getIndividualCalendar (7925-7983), getStudentSchedule (7986-8082).
- teacher-dashboard.html SHA cbb9e6a272a7d8ad33f99727303305d950533e71: modal/formulario/invocador de excepción ausentes.
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746: openSessionExceptionModal (1707-1754), depende de nodos inexistentes.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: fetchApi (11-60), no transmite token; relación con AUD-NG-001.
- tests/regression/academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6: sin cobertura de CA-F7-51..56.
- ChangesLogs.txt SHA 5b5cff1926b73a05d1b92087a7bf4b2db75326ff: entrada histórica declara UI implementada, pero el HTML actual no contiene los nodos.

### Relaciones y hallazgos
- HorariosClase (regla recurrente) -> createSessionException -> ExcepcionesSesiones: la función solo inserta una fila; no hay esquema/cabecera, consulta, validación de ocurrencia ni proyección sobre horarios.
- SesionesClaseImpartidas -> rescheduleCancelledSession: actualiza la fila original y agrega REC, pero omite hora/aula en la fila de recuperación y no registra vínculo relacional con el original.
- getClassSchedules/getStudentSchedule/getIndividualCalendar/getAcademicCalendar no consumen ExcepcionesSesiones; getIndividualCalendar tampoco aplica filtros de fechas y espera res.data aunque getStudentSchedule devuelve schedules.
- Cancelación/reprogramación no libera ni reserva recursos; no hay idempotencia ni clave lógica de ocurrencia.
- El controlador UI carece de nodos HTML; la ruta privada no transporta token y RBAC restringe createSessionException a Administrador/Director.
- CalendarioAcademico conserva divergencia de esquema ya vinculada a AUD-NG-236; las lecturas de horarios presentan índices divergentes relacionados con AUD-NG-237/AUD-NG-168.

### Hallazgos y criterios
- AUD-NG-243 nuevo; amplía AUD-NG-001, AUD-NG-236, AUD-NG-237 y AUD-NG-238.
- CA-F7-51/52/53/55/56 NO CUMPLE; CA-F7-54 PARCIAL.
- El código existente registra parcialmente una excepción y una recuperación, pero no realiza el ciclo completo sobre una ocurrencia recurrente ni actualiza calendario/recursos.

### Tareas ejecutables derivadas
Las tareas completas TASK-560..TASK-568, con hallazgo, severidad, módulos, dependencias, alcance y criterios verificables, se encuentran exclusivamente en el informe individual. Todas Pendientes; no se duplican TASK-515..TASK-559.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP/OAuth, navegador, Sheets/Drive productivas, concurrencia real, rollback ni E2E. Sin cambios de código o datos productivos.

## C1.241 - TAREA-F7-IMP-09: versiones de horarios, comparación y restauración

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-09.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** c5adab367178ac3bb0a7b1393b61e4b15c5b12a5.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: getOrCreateSheet (84-155), ROLE_PERMISSIONS (168-265), verifySessionToken (401-460 aprox.), validateRolePermission (524-585 aprox.), doPost (671+), createClassSchedule (6900-6990), deleteClassSchedule (6992-7005), publishClassSchedules (7008-7117), getScheduleVersions (7119-7144), compareScheduleVersions (7145-7223), restoreScheduleVersion (7224-7305 aprox.), checkScheduleConflict (7493-7585+), runConcurrencyAndConsistencySuite (3296+), runAcademicPlanningRegressionSuite (14109+).
- teacher-dashboard.html SHA cbb9e6a272a7d8ad33f99727303305d950533e71: no contiene btn-schedule-versions, modal-schedule-versions ni schedule-versions-list-container.
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746: openScheduleVersionsModal y acciones diff/restauración (1598-1688); compara versión seleccionada contra vigente y muestra solo contadores.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: fetchApi (11-60), no envía token de sesión.
- tests/regression/academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6 y backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: sin cobertura de F7-IMP-09.
- ChangesLogs.txt SHA 5b5cff1926b73a05d1b92087a7bf4b2db75326ff, entrada alrededor de línea 2343: afirma UI integrada; la estructura HTML está ausente.
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: tarea marcada [X], criterios CA-F7-57..62. Informe individual y auditoría de origen no existen; el informe individual se crea.

### Relaciones y hallazgos
- createClassSchedule -> HorariosClase: borradores y activos comparten fila/identificador; edición como borrador puede modificar el horario publicado.
- publishClassSchedules -> VersionesHorarios: snapshot post-publicación, hoja sin cabecera, primera versión descartada por lectores; captura activos de distintos años y fallo de snapshot no impide respuesta success.
- createClassSchedule/deleteClassSchedule: modificaciones activas y desactivaciones no registran versiones.
- getScheduleVersions -> VersionesHorarios: lectura con slice(1), primera versión invisible.
- compareScheduleVersions -> VersionesHorarios/HorariosClase: diff backend parcial; ID B inválido y JSON corrupto se tratan como estado vacío; UI no expone detalles ni comparación entre dos snapshots históricos.
- restoreScheduleVersion -> checkScheduleConflict -> HorariosClase: no hay lock/OCC; sobrescribe IDs coincidentes, no concilia cambios posteriores, no actualiza timestamp y guarda snapshot incompleto del resultado.
- js/teacher.js -> fetchApi -> doPost/validateRolePermission: la UI no envía token, por lo que el servidor rechaza acciones privadas; identidad de auditoría usa authUserId de payload o fallback, no claims verificados.
- runAcademicPlanningRegressionSuite y runConcurrencyAndConsistencySuite no cubren versionado/restauración.

### Hallazgos y criterios
- AUD-NG-244 nuevo; relacionado con AUD-NG-001, AUD-NG-236, AUD-NG-237 y AUD-NG-243.
- CA-F7-57 PARCIAL; CA-F7-58 NO CUMPLE; CA-F7-59 PARCIAL; CA-F7-60 PARCIAL; CA-F7-61 NO CUMPLE; CA-F7-62 PARCIAL.
- La implementación contiene funciones de backend, pero no un control de versiones completo ni una interfaz conectada y segura.

### Tareas ejecutables derivadas
TASK-569..TASK-576 se detallan en el informe individual con hallazgo, severidad, módulos, dependencias, alcance y criterios verificables. Todas Pendientes. TASK-567 existente se amplía para token y actor verificado; no se duplica.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, HTTP/OAuth, navegador, Sheets/Drive productivas, concurrencia real, restauración con datos, rollback, E2E ni suite Node. No se modificó código, UI, pruebas ni datos productivos.


## Notificaciones y trazabilidad de cambios académicos (TAREA-F7-IMP-10 / AUD-NG-245)

