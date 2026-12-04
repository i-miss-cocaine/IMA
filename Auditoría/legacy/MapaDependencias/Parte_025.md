### Hallazgos y reconciliación
- AUD-NG-261: cobertura incompleta de eventos operativos, fallos, conflictos, notificaciones y correlación. Extiende AUD-NG-224/TASK-504 y AUD-NG-145.
- AUD-NG-262: consola no presente en HTML y filtros ausentes; extender TASK-504 y crear TASK-621 para UI de planificación.
- AUD-NG-263: token no propagado y roles no alineados; incluir en TASK-621/TASK-504.
- AUD-NG-264: TC-F7-07 es prueba de humo; coordinar AUD-NG-161 y TASK-621.
- AUD-NG-224 ya contiene el esquema incompatible de HistorialCambiosEntidad, el actor/correlationId, integridad y UI; no crear duplicado.
- AUD-NG-145 ya contiene los problemas generales de LogsSistema, BitacoraEventos, BitacoraTraceability/BitacoraTrazabilidad, DTO, sanitización y productores; no crear duplicado.

### Tareas ejecutables derivadas
- TASK-620: conectar el ciclo de vida de horarios y recursos con historial durable, actor verificado, snapshots, correlationId, estados, conflictos, errores y notificaciones.
- TASK-621: completar consola, filtros, autenticación/RBAC, paginación, renderizado seguro, read-only y pruebas conductuales CA-F7-128..132.
- Ampliar TASK-504 y AUD-NG-224 para el esquema/lector de planificación; ampliar AUD-NG-145 para las fuentes y correlación; coordinar AUD-NG-161 para regresión.


---

## TAREA-F7-IMP-22 — Plantillas y reutilización controlada de horarios (C1.255)

### Dependencias y flujo inspeccionado
- PUBLIC_ACTIONS (Code.gs:249) incluye saveScheduleTemplate, getScheduleTemplates y applyScheduleTemplate. validateRolePermission (524-543) concede estas acciones antes de verificar token.
- doPost (671-681 y dispatcher) conecta las tres acciones a sus funciones de escritura/consulta.
- createClassSchedule (6900-6990) escribe HorariosClase con Estado en row[7] y UltimaModificacion en row[8].
- getClassSchedules (6718-6770) interpreta columnas de grado/sección/estado bajo otro contrato.
- saveScheduleTemplate (13895-13960) intenta extraer grado/sección desde row[7..9], lo que no coincide con el escritor ordinario.
- getScheduleTemplates (13961-13999) expone estructura JSON, creador y metadatos de plantillas.
- applyScheduleTemplate (14000-14099) invoca checkScheduleConflict sin ofertaId; no bloquea la escritura cuando conflictos no está vacío y agrega filas con un esquema de once columnas.
- checkScheduleConflict (7493-7691) usa ofertaId y recursos; no consume grado/sección/materia.
- teacher.js (1297-1368) contiene controladores huérfanos; teacher-dashboard.html completo no tiene modal, formulario, botón ni contenedor de plantillas.
- TC-F7-06 (runAcademicPlanningRegressionSuite, 14109-14165) solo comprueba éxito y arreglo; no verifica guardar/aplicar/preview ni CA-F7-133..137.

### Hallazgos y reconciliación
- AUD-NG-265: bypass de autenticación para consulta y mutación de plantillas; CRÍTICO/P0.
- AUD-NG-266: extracción y escritura incompatibles con HorariosClase; ALTO/P1; ampliar AUD-NG-168/AUD-NG-236/AUD-NG-241.
- AUD-NG-267: referencias y conflictos del destino no validados/bloqueados; ALTO/P1; ampliar AUD-NG-236.
- AUD-NG-268: UI de plantillas ausente, sin selección, preview ni ajuste; MEDIO/P2.
- AUD-NG-269: aplicación sin evento durable ni pruebas conductuales; MEDIO/P2; ampliar AUD-NG-261/TASK-620, AUD-NG-224/TASK-504 y AUD-NG-145.
- TASK-234/TASK-252/TASK-429 mantienen sus alcances de rendimiento, telemetría y paginación general; no sustituyen el flujo funcional de plantillas.

### Tareas ejecutables derivadas de los hallazgos
- TASK-622: cerrar el bypass público, exigir token y autorización contextual para guardar/listar/aplicar plantillas.
- TASK-623: normalizar el esquema, corregir la captura de origen y permitir selección explícita de componentes reutilizables.
- TASK-624: validar referencias y disponibilidad del período destino, bloquear conflictos y aplicar mediante preview/ajuste/confirmación.
- TASK-625: integrar UI real y pruebas conductuales de todo el ciclo de vida de plantillas.
- Ampliar TASK-620 para evento de aplicación con plantillaId, actor, destino, resultado y correlationId; ampliar TASK-504/AUD-NG-224 y AUD-NG-145 para historial/bitácora; ampliar AUD-NG-168/236/241 para esquema y motor de conflictos.


---

## TAREA-F7-IMP-23 — Impresión y distribución de horarios (C1.256)

### Dependencias y flujo inspeccionado
- teacher-dashboard.html (1-1475) no contiene modal-print-schedule, print-schedule-preview-area, schedule-matrix-container ni schedules-table-body.
- student-dashboard.html (1-412) no contiene modal-student-print-schedule ni student-schedule-container.
- teacher.js (1251-1294) define openPrintScheduleModal/executePrintSchedule; el controlador fija “DOCUMENTO OFICIAL PUBLICADO” y período 2026, copia un nodo ausente y cae a window.print().
- student.js (874-882) define el controlador de impresión, pero solo llama window.print(); no crea .printable-schedule-area.
- style.css (946-971) oculta body * y muestra únicamente .printable-schedule-area; la ruta estudiante no crea ese nodo y la ruta docente no lo crea cuando falta previewContainer.
- Code.gs getStudentSchedule (7986-8070) usa grado/sección del payload si ambos vienen; AUD-NG-246 ya registra falta de validación de matrícula/ámbito.
- Code.gs exportBulkClassSchedules (3403-3427) ignora anoLectivo en el filtro y exporta DocenteUserId; los defectos de exportación masiva ya están en AUD-NG-248/TASK-597..602.

### Hallazgos y reconciliación
- AUD-NG-270: flujo de impresión docente desconectado de HTML/preview; ALTO/P1.
- AUD-NG-271: metadatos docente falsos (estado publicado y período 2026 constantes); ALTO/P1.
- AUD-NG-272: impresión estudiante sin área imprimible; ALTO/P1.
- AUD-NG-273: paginación insuficiente y numeración fija; MEDIO/P2.
- AUD-NG-246/TASK-584..589: ampliar nodos y ámbito autorizado al flujo de impresión; no duplicar el defecto de identidad/matrícula.
- AUD-NG-247: ampliar filtros de período/alcance para documentos imprimibles.
- AUD-NG-248/TASK-597..602: reutilizar tareas existentes para CSV/JSON y filtros; no crear duplicados.
- AUD-NG-161: coordinar pruebas de impresión, permisos y datos restringidos.

### Tareas ejecutables derivadas de los hallazgos
- TASK-626: integrar UI docente, filtros por docente/sección/aula/período/fechas y preview con dataset autorizado.
- TASK-627: integrar impresión estudiante con área imprimible y matrícula/ámbito verificados en servidor.
- TASK-628: generar snapshot con metadatos reales de período, filtros, fecha y versión/estado; preservar documentos generados y no etiquetar borradores como oficiales.
- TASK-629: completar paginación, saltos, encabezados/pies y legibilidad multipágina.


---

## Fe de erratas C1.258 — TAREA-F7-IMP-22
- Code.gs:249 es ROLE_PERMISSIONS["Profesor"]; PUBLIC_ACTIONS se declara en línea 265 y no contiene acciones de plantillas.
- AUD-NG-265 queda invalidado; TASK-622 queda retirada/no ejecutable. No reutilizar el ID.

## Ampliación C1.258 — TAREA-F7-IMP-23 / CA-F7-140
- ROLE_PERMISSIONS permite getClassSchedules a Estudiante y Alumno (Code.gs:261).
- getClassSchedules acepta filtros opcionales y puede retornar todos los horarios cuando se omiten; validateContextualAccess no ata los filtros a la identidad verificada si el payload no incluye scopeType/requestedValue.
- Ampliar AUD-NG-246/TASK-586 y TASK-626/TASK-627. No duplicar el hallazgo de ámbito.
- El último checkpoint válido de continuidad es C1.254; C1.255 no es válido. Los registros C1.256/C1.257 se conservan como historia, no como punto inicial de continuidad.


## Preferencias de calendario y personalización de vistas (TAREA-F7-IMP-24 / AUD-NG-274..276)

### UI y consumidores
- teacher-dashboard.html (1475 líneas) no contiene .cal-cat-checkbox, data-category, contenedor, leyenda, navegación ni detalle; las dos coincidencias de calendar son iconos no relacionados.
- student-dashboard.html (412 líneas) no contiene calendario ni controles.
- js/teacher.js 1221-1250 y js/student.js 844-875 solo definen toggles/reset; no existe consumidor de getAcademicCalendar/getUnifiedInstitutionalCalendar en módulos JS.
- No hay vista día/semana/período, filtros por asignatura/sección/estado, detalle ni composición responsive.

### Preferencias y eventos críticos
- calendar_view_prefs y student_cal_view_prefs son claves globales por portal/origen; no incluyen identidad autenticada. Cuentas distintas en el mismo navegador comparten preferencias.
- No hay hidratación inicial ni reaplicación tras render/refresh. Los reset handlers dependen de checkboxes ausentes.
- Los toggles ocultan cualquier data-category; no hay allowlist ni protección de cancelaciones/cambios críticos.

### Contratos, visibilidad y datos
- getAcademicCalendar (Code.gs 6616-6644) filtra solo anoId y visibilidadRol recibido del cliente; omitir visibilidad no filtra y Director/Administrador permite todo.
- getUnifiedInstitutionalCalendar (5008-5065; doPost 839) autoriza cualquier sesión válida por bypass de validateRolePermission 545-550; no aplica visibilidad/ámbito. Su lectura de CalendarioAcademico usa índices anteriores al contrato de 13 columnas (AUD-NG-236/TASK-554).
- getIndividualCalendar (7925-7983) acepta fechaInicio/fechaFin pero no los aplica; getUnifiedInstitutionalCalendar no integra clases/evaluaciones y asigna fecha actual a actividades extracurriculares.
- fetchApi (js/api.js 11-60) no transmite token; ampliar AUD-NG-001/TASK-567.
- Ciclo de vida/refresh incompleto; ampliar AUD-NG-253/TASK-610 y TASK-562.

### Hallazgos y criterios
- AUD-NG-274 ALTO/P1: falta calendario integrado, controles, datos y navegación en ambos portales.
- AUD-NG-275 MEDIO/P2: preferencias compartidas por navegador y no rehidratadas.
- AUD-NG-276 ALTO/P1: categorías críticas ocultables sin protección.
- CA-F7-143 PARCIAL; CA-F7-144/145/146/147 NO CUMPLE.

### Tareas ejecutables derivadas
- TASK-630: integrar calendario en portales docente/estudiante, DTO, categorías, filtros, detalles, navegación, ámbito y móvil.
- TASK-631: preferencias por usuario, hidratación/reaplicación/reset y protección de eventos críticos.
- TASK-632: regresión CA-F7-143..147 para filtros, RBAC, preferencias, eventos críticos, refresh y móvil.

### Dependencias existentes ampliadas
- AUD-NG-252/TASK-611: autorización/visibilidad de lecturas.
- AUD-NG-236/TASK-554: contrato y mapeo.
- AUD-NG-001/TASK-567: token en fetchApi.
- AUD-NG-243/TASK-561 y AUD-NG-253/TASK-610: excepciones/ciclo de vida.
- AUD-NG-246/TASK-562: filtros temporales y refresh.
- AUD-NG-161/TASK-612: regresión.


---

## Auditoría TAREA-F7-IMP-25 — pruebas automatizadas de planificación (2026-11-08)

### Evidencia
- ACADEMIC Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5: runAcademicPlanningRegressionSuite 14109-14173 contiene siete casos TC-F7-01..07 con comprobaciones de forma/estructura; checkScheduleConflict 7493-7720 y getTeacherTeachingLoad 6773-6840 no se validan por resultados esperados.
- runConcurrencyAndConsistencySuite 3296-3327 solo realiza una adquisición/liberación de ScriptLock; no crea contención ni prueba publicación concurrente.
- getOrCreateSheet 84-88 y logStructuredEvent 52-77 crean hojas/agregan filas en el Spreadsheet configurado; el runner llama funciones que consultan/crean hojas y no dispone de fixtures aislados.
- getCurricularConstraints 13509-13522 crea RestriccionesCurriculares si falta; getTeacherSubstitutions 6570-6575 y getTeacherTeachingLoad 6777-6786 usan getOrCreateSheet.
- DEVELOPER Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412 sin suite F7 específica. academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6, 412 líneas, sin TC-F7 ni IMP-25.

### Hallazgos y criterios
- AUD-NG-277 ALTO/P1: aserciones superficiales; no prueban resultados de negocio ni CA-F7-148..153.
- AUD-NG-278 ALTO/P1: suite acoplada al Spreadsheet institucional; riesgo de crear hojas/filas y contaminación de datos.
- AUD-NG-279 ALTO/P1: sin concurrencia real, integración entre módulos ni separación unit/integration/E2E.
- CA-F7-148..153 NO CUMPLE; CA-F7-154 PARCIAL.

### Tareas ejecutables derivadas
- TASK-633: aislar suite con Spreadsheet/repositorios de prueba, fixtures y teardown; bloquear el uso de datos productivos.
- TASK-634: cubrir conductualmente cada regla de planificación, permisos, errores, rollback, notificaciones y vistas.
- TASK-635: concurrencia controlada, integración/E2E y reporte reproducible con resultados parciales.

### Dependencias existentes ampliadas
- AUD-NG-161/TASK-612: estrategia y cobertura de regresión.
- AUD-NG-252/TASK-611: autorización y ámbito.
- AUD-NG-236/TASK-554: contratos entre módulos.
- AUD-NG-253/TASK-610: ciclo de vida de horarios.
- AUD-NG-246/TASK-562: consistencia de proyecciones.


---

## F8-Task01 / TAREA-AD-06 — autorización efectiva en USER, ACADEMIC y TASK (2026-11-08)

### Dictamen y evidencia actual
- F8-Task01 figura [X] en completadas.md, pero CA-AD-114 y CA-AD-115 NO CUMPLEN. Informe individual no existía; se auditó directamente.
- USER Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: PUBLIC_ACTIONS 922-924; validateRolePermission 1253-1295; getAutomationRules 6584-6605; verifySessionToken 1083-1143; revokeUserSession 2318-2333; savePermissionMatrix 1934-1978.
- ACADEMIC Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5: PUBLIC_ACTIONS 265; validateContextualAccess 465-521; validateRolePermission 524-583; verifySessionToken 401-459; purgeSecurityCaches 3702-3745.
- TASK Code.gs SHA 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe: PUBLIC_ACTIONS 85-90; validateRolePermission 225-280; getStudentTasks 613-690; getTeacherActivity 1119-1168; getAllTasks 1177-1203; listProjects 1296-1335; loadProject 1371-1404; getAllStudentProjects 1407-1450; getVirtualClassrooms 1476-1505; getPosts 1526-1560; getStudyMaterials 1632-1663; purgeSecurityCaches 1919-1959.

### Exposiciones confirmadas
- TASK PUBLIC_ACTIONS omite autenticación para consultas de tareas, proyectos, aulas, posts y materiales. getAllTasks devuelve todo si se omite profesorId; getAllStudentProjects enumera fileIds y datos de estudiantes; loadProject usa DriveApp.getFileById(fileId) como fallback sin validar propiedad.
- TASK getPosts toma authRole del payload para habilitar borradores; un rol de cliente falsificado altera el resultado.
- TASK getTeacherActivity permite omitir o manipular profesorId; no lo liga a _verifiedUserId.
- USER validateRolePermission tiene allowlist autenticada que evita RBAC/contexto; getAutomationRules no aplica guardia interna y devuelve todas las reglas.
- ACADEMIC validateRolePermission omite RBAC/contexto para getSchoolYearConfigs, getAcademicJornadas, getCurricularDistribution, getInstitutionalActivities, getExtracurricularActivities y getUnifiedInstitutionalCalendar.
- USER/ACADEMIC validadores ABAC condicionan el scope a campos opcionales del payload; ausencia de hoja/datos o excepción puede dejar continuar. TASK solo restringe studentId/userId si llega.
- verifySessionToken no exige exp/userId y no revalida el rol actual; AUTH_TOKEN_SECRET tiene fallback determinista desde SPREADSHEET_ID.
- USER revoca en su ScriptCache; no se verificó fan-out. ACADEMIC/TASK purgadores remotos borran revoked_session_ y claves de caché que no coinciden con las consumidas.
- TASK registra denegaciones solo con Logger.log; no existe bitácora estructurada equivalente. tests/regression contiene solo dos suites, sin pruebas auth/IDOR/RBAC/ABAC.

### Hallazgo nuevo
- AUD-NG-280 ALTO/P1: getAutomationRules queda autorizado a cualquier sesión válida por allowlist de USER y no valida rol dentro del handler.

