## C1.232 - TAREA-F6-015 / TAREA-F6-040: rendimiento, capacidad, resiliencia y recuperación

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-015.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-040.md.  
**Dictamen:** ambas NO CUMPLEN; marcas [X] históricas preservadas. **HEAD auditado:** 585a6a797c781fbbb1b22cca8a52a6fa07e02ae9.

### Evidencia
- DEVELOPER runFullArchitectureIntegrationAndPerformanceSuite: cinco casos secuenciales; no genera carga ni concurrencia, y su duración total no es benchmark reproducible.
- PERF-03 invoca getServiceHealthDiagnostics, cuyos checks connectivity/spreadsheetAccess/permissions son PASS constantes y healthStatus HEALTHY; no se inyecta fallo.
- ACADEMIC runConcurrencyAndConsistencySuite solo adquiere y libera un ScriptLock; no crea contención real.
- USER getOperationalCapacityMetrics lee BitacoraTrazabilidad completa y calcula promedios/tasas; no percentiles, throughput ni cuotas efectivas.
- ACADEMIC getPaginatedAcademicHistory lee getDataRange().getValues() completo antes de filtrar/paginar.
- ACADEMIC verifyBackupIntegrity acepta cualquier checksum no vacío; restoreSystemBackup no demuestra transacción/rollback; reconcileRestoredDataIntegrity solo revisa CalificacionesEstudiantes e HistorialAcademico y conserva success aun con hallazgos.
- js/api.js fetchApi reintenta POST sin clave idempotente estable. ACCOUNTING tiene dedupe/locks puntuales, no garantía uniforme ni prueba de carrera/respuesta perdida.
- Tests regression no cubren F6-015/F6-040, carga, fallos, recuperación, multirol E2E ni regresión post-migración.

### Criterios
- F6-015 CA-074/075/077 NO CUMPLE; CA-076 PARCIAL.
- F6-040 CA-136/137/140/141/142/143/144/170/171/172/173 NO CUMPLE; CA-138/139 PARCIAL.

### Tareas existentes ampliadas
- F6-003-A01..A09: entorno aislado, pruebas conductuales, carga/concurrencia/idempotencia, flujos multi-servicio, fallos/reintentos, runner y reporte reproducible.
- F6-009-A03/A06: telemetría real, percentiles, throughput, cuotas, límites y pruebas de degradación/fallos.
- F6-011-A01..A06: integridad criptográfica, restore aislado/transaccional, reconciliación bloqueante, capacidad/retención y runbook.
- F6-013-A05/A07: evaluación de impacto y regresión post-despliegue/migración.
- F6-012-A01..A07: identidad única y permisos multirol efectivos.
- AUD-NG-006/133/161: idempotencia atómica frente a reintentos y concurrencia.
No se crean IDs duplicados; todas las tareas siguen Pendientes.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script runtime, benchmark, carga, concurrencia real, HTTP, OAuth, navegador, deployments, fallos inyectados, restore productivo, Drive/Sheets productivas ni E2E. Sin cambios en código/datos productivos.


## C1.233 - TAREA-F7-IMP-01: validación integral de horarios y asignaciones

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** eadc2c57ea7905cf34d14d9c745df4a5ced50c4c.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: getOrCreateSheet, getUnifiedInstitutionalCalendar, getAcademicCalendar, createCalendarEvent, getTeacherTeachingLoad, createClassSchedule, checkScheduleConflict, validateRolePermission, PUBLIC_ACTIONS y runAcademicPlanningRegressionSuite.
- js/teacher.js: listener schedule-builder-form, alta de horario y flujo de excepción.
- teacher-dashboard.html: ausencia del formulario y campos referenciados por el controlador.
- js/api.js: fetchApi y enriquecimiento de payload.
- tests/regression/academic-grading-suite.js: ausencia de casos funcionales de F7-IMP-01.

### Relaciones y hallazgos
- UI: js/teacher.js espera schedule-builder-form y sch-*; el HTML auditado no contiene esos IDs, por lo que el listener opcional no se conecta.
- API/RBAC: createClassSchedule no es PUBLIC_ACTION; validateRolePermission exige token y establece _verifiedRole; fetchApi solo añade requesterUserId/requesterRole; el controlador no envía token. Relación con AUD-NG-001.
- Motor: createClassSchedule omite fechaEspecifica/anoId/período; checkScheduleConflict solo dispone de validación de calendario cuando recibe fechaEspecifica. getTeacherTeachingLoad agrega registros de varios años y estados salvo Inactivo.
- Excepciones: el atajo de excepcionJustificacion inserta primero en ExcepcionesHorarios y retorna sin evaluar las demás reglas; el rol consultado es authRole/userRole, no _verifiedRole. La escritura del horario es posterior y no hay rollback conjunto.
- Calendario: inicializador de 9 columnas, writer/lector principal de 13 campos y consumidor unificado con índices antiguos; se amplía AUD-NG-168.
- Pruebas: TC-F7-01 comprueba solo tipo objeto; no hay aserciones conductuales para CA-F7-01..08.

### Criterios
CA-F7-01/02/07/08 NO CUMPLE; CA-F7-03/04/05/06 PARCIAL.

### Tareas ejecutables derivadas
- TASK-515: conectar formulario y controlador en teacher-dashboard.html/js/teacher.js.
- TASK-516: integrar identidad y rol verificado en la ruta privada y excepciones; amplía AUD-NG-001.
- TASK-517: normalizar calendario, fecha efectiva, año y período; amplía AUD-NG-168.
- TASK-518: hacer las excepciones acotadas, autorizadas y atómicas.
- TASK-519: crear pruebas conductuales reproducibles para los ocho criterios.
Todas Pendientes. No se crean duplicados.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script, HTTP/OAuth, navegador, Sheets/Drive productivas, concurrencia, rollback ni E2E. Sin cambios en código o datos productivos.


## C1.234 - TAREA-F7-IMP-02: matriz visual de planificación y disponibilidad

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** d13b3d902d973c4263dc6cbad479863b1dd48513.

### Dependencias inspeccionadas
- js/teacher.js: renderSchedulePlanningMatrix (592), filterScheduleMatrix (660), loadMasterSchedules (668), deleteScheduleBlock y llamadas de recarga tras mutaciones.
- teacher-dashboard.html: no contiene contenedor ni filtros de matriz referenciados por el controlador.
- backend/academic-service/Code.gs: getPlanningQualityAndOccupancyReport, getTeacherAssignments, getClassSchedules, getClassroomResources, getTeacherTeachingLoad, invalidateScheduleCache, createClassSchedule, deleteClassSchedule y publishClassSchedules.
- js/api.js: fetchApi; autenticación de consultas privadas relacionada con AUD-NG-001.
- tests/regression: no hay pruebas de la matriz.

### Relaciones y hallazgos
- La vista no se monta: faltan schedules-table-body, schedule-count-badge y sch-matrix-* en teacher-dashboard.html; loadMasterSchedules retorna antes de llamar API.
- Solo cuatro perspectivas (institucional/docente/sección/aula), solo estado/búsqueda, sin año/período/jornada/sede/grado/sección combinados; carga solo currentUser.userId.
- getClassSchedules interpreta r[7]/r[8]/r[9] como grado/sección/estado cuando la escritura almacena Estado en r[7] y UltimaModificacion en r[8]; estados cancelados/inactivos no se representan correctamente. Se amplía AUD-NG-168.
- getPlanningQualityAndOccupancyReport no filtra anoLectivo, agrega horas y usa 40h fijas por aula; getClassroomResources no calcula intervalos de recursos.
- CacheService 600s sin invalidación desde create/delete/publish; el bypass de cliente no tiene setter. El invalidator usa claves incompletas.
- La UI distingue Borrador/Publicado y solo muestra acción Eliminar; no detalle, recurso, disponibilidad, impresión ni exportación de vista.
- No hay tests F7-IMP-02; las suites no cubren filtros, estado, permisos, cache, grandes volúmenes ni responsive.

### Criterios
CA-F7-09/10/11/12/13/16 NO CUMPLE; CA-F7-14/15 PARCIAL.

### Tareas ejecutables derivadas
- TASK-520: integrar matriz y seis perspectivas en dashboard.
- TASK-521: normalizar esquema y DTO de horarios (amplía AUD-NG-168).
- TASK-522: disponibilidad por intervalos y filtros temporales/organizativos.
- TASK-523: permisos y ámbitos de vistas/acciones (amplía AUD-NG-001/AUD-NG-169).
- TASK-524: invalidar caché tras todas las mutaciones.
- TASK-525: pruebas funcionales, permisos, volumen, responsive y exportación.
Todas Pendientes. No se crean IDs duplicados.

### Límites
Inspección estática/manual. No se ejecutaron navegador, Apps Script, HTTP/OAuth, Sheets/Drive productivas, carga, responsive real, permisos E2E ni exportación real. Sin cambios en código o datos productivos.


## C1.235 - TAREA-F7-IMP-03: resolución asistida de conflictos

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** 7fb4669d48e9e745e9cbe1d406f1602c9cc13d65.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: checkScheduleConflict (7493), createClassSchedule (6900), getClassroomResources (7694), getScheduleConflictResolutionAlternatives (8085), dispatcher y PUBLIC_ACTIONS.
- js/teacher.js: openAssistedConflictResolutionModal (~800), botones de alternativas y applyConflictAlternative (1886).
- teacher-dashboard.html: ausencia de modal-schedule-conflict-resolution/conflict-resolution-content.
- js/api.js: fetchApi; autenticación privada relacionada con AUD-NG-001.
- tests/regression: ausencia de escenarios F7-IMP-03.

### Relaciones y hallazgos
- El generador solo propone aulas distintas y ocho bloques horarios fijos del mismo día; no propone sustitutos, recursos, cambio de día ni reprogramación, tampoco agrupa todos los registros participantes.
- Cada candidato se evalúa con checkScheduleConflict sin fecha/año/período/recursos; hereda las brechas de AUD-NG-236/AUD-NG-168.
- El modal no existe en teacher-dashboard; el controlador retorna silenciosamente si faltan modal o contenedor.
- getScheduleConflictResolutionAlternatives es privada y fetchApi no transmite token; relación con AUD-NG-001.
- getClassroomResources puede crear seis aulas predeterminadas durante la consulta; la previsualización no es completamente de solo lectura.
- applyConflictAlternative invoca createClassSchedule sin horarioId/lastUpdated; crea un nuevo bloque y deja vigente el original.
- No se comparan consecuencias, no hay confirmación contextual ni log específico de resolución. Revalidación al guardar es parcial; no hay rollback ni pruebas.
 
### Criterios
CA-F7-17/21/22 NO CUMPLE; CA-F7-18/19/20/23 PARCIAL.

### Tareas ejecutables derivadas
- TASK-526: integrar modal y rutas autenticadas.
- TASK-527: agrupación de conflictos y generación de candidatos completos.
- TASK-528: vista previa comparativa de solo lectura.
- TASK-529: aplicar cambios sobre registros originales seleccionados.
- TASK-530: atomicidad, rollback, idempotencia y bitácora de resolución.
- TASK-531: regresión conductual para CA-F7-17..23.
Todas Pendientes. No se crean IDs duplicados.

### Límites
Inspección estática/manual. No se ejecutaron navegador, Apps Script, HTTP/OAuth, Sheets/Drive productivas, concurrencia, cambios simultáneos, rollback ni E2E. Sin cambios de código o datos productivos.


## C1.236 - TAREA-F7-IMP-04: planificación masiva y optimización de horarios

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** ee2861653d31e185bd934bc1e1f063ab225e0bbf.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: generateAutoSchedules (6335), saveScheduleScenario (6459), getScheduleScenarios (6472), previewPublishImpact (3351), publishClassSchedules (7008), checkScheduleConflict (7493).
- js/teacher.js: listener btn-open-auto-scheduler (321), preview/publicación (~1005), openScheduleScenarioModal (1862).
- teacher-dashboard.html: ausencia de botón, modal y controles de escenario/publicación.
- js/api.js: autenticación privada relacionada con AUD-NG-001.
- tests/regression: ausencia de pruebas F7-IMP-04.

### Relaciones y hallazgos
- generateAutoSchedules escribe propuestas directamente en HorariosClase como Borrador; después guarda solo un registro resumen en EscenariosHorarios. No vincula bloques a escenarioId ni permite reanudar datos estructurados.
- saveScheduleScenario almacena logs en detallesJSON; getScheduleScenarios devuelve solo metadatos; no hay apply/resume scenario.
- Generador first-fit con primer docente/aula y bloques fijos; duración/hora inicial recibidas no se usan; sin preferencias ni asignaciones bloqueadas.
- Pendientes genéricas, sin explicar restricciones; preview solo cuenta borradores/docentes/aulas/conflictos, no compara carga ni uso antes/después.
- publishClassSchedules no filtra por escenarioId; sin filtros publica todos los borradores. año se compara con OfertaID y las filas no guardan año.
- Publicación secuencial sin rollback; generación sin lock/idempotencia; error intermedio deja borradores parciales.
- UI de escenario/preview ausente en HTML; el resumen JS espera propiedades distintas a las que devuelve el backend; acciones privadas sin token.

### Criterios
CA-F7-24/26/28/29/30 NO CUMPLE; CA-F7-25/27/31 PARCIAL.

### Tareas ejecutables derivadas
- TASK-532: aislar escenarios y persistir propuestas recuperables.
- TASK-533: optimizador con restricciones obligatorias, preferencias y bloqueos.
- TASK-534: causas de pendientes y comparación antes/después.
- TASK-535: publicación solo del escenario confirmado.
- TASK-536: atomicidad, rollback, idempotencia y concurrencia.
- TASK-537: UI, autenticación y pruebas del ciclo completo.
Todas Pendientes. No se crean IDs duplicados.

### Límites
Inspección estática/manual. No se ejecutaron Apps Script, HTTP/OAuth, navegador, Sheets/Drive productivas, generación masiva, concurrencia, fallos inyectados, rollback ni E2E. Sin cambios en código o datos productivos.


## C1.237 - TAREA-F7-IMP-05: control de carga laboral y preferencias docentes

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md.  
**Dictamen:** NO CUMPLE; marca [X] histórica preservada. **HEAD auditado:** 125d58d2b7bc2e3745926d5946a825a326fa4638.

### Dependencias inspeccionadas
- backend/academic-service/Code.gs: getOrCreateSheet (84), ROLE_PERMISSIONS (158+), PUBLIC_ACTIONS, doPost (800+), getTeacherTeachingLoad (6773), saveTeacherWorkLoadPreferences (6842), checkScheduleConflict (7493), runAcademicPlanningRegressionSuite (14109).
- js/teacher.js: openTeacherWorkLoadPreferencesModal (1830) y solicitud saveTeacherWorkLoadPreferences (1842).
- teacher-dashboard.html: ausencia del botón/control/formulario para el modal.
- js/api.js: fetchApi y enriquecimiento del payload; brecha relacionada con AUD-NG-001.
- tests/regression/academic-grading-suite.js: TC-F7-02 solo valida tipo objeto; sin escenarios CA-F7-32..38.

### Relaciones y hallazgos
- Política: getTeacherTeachingLoad y saveTeacherWorkLoadPreferences aplican 40h por defecto; no hay resolución por contrato/jornada ni estado explícito “sin política”.
- Cálculo: anoId se recibe pero no se aplica; se cuentan filas salvo Inactivo, incluyendo borradores/otros estados y períodos mezclados.
- Reglas laborales: no se modelan frecuencia, límites diarios, sesiones consecutivas, descansos ni actividades adicionales.
- Preferencias: solo se guardan hora de entrada/salida y días fijos lunes-viernes; no son preferencias flexibles ni se consumen por generateAutoSchedules. Se amplía AUD-NG-239.
- Integración: el modal JS no tiene botón/trigger HTML; el guardado es privado y fetchApi/controlador no envían token. Se amplía AUD-NG-001.
- Datos: HorariosLaborales carece de inicializador de cabecera; si se crea vacía, la primera fila insertada puede ser descartada por slice(1). Escrituras parciales sin lock/rollback/versionado.
- Pruebas: TC-F7-02 es estructural, sin aserciones de cálculo; no hay regresión F7-IMP-05.

### Criterios
CA-F7-32/34/37/38 NO CUMPLE; CA-F7-33/35/36 PARCIAL.

