## Auditoría de completadas.md - TAREA-10 (2026-11-05)
- Dictamen: CUMPLE PARCIALMENTE. Existen borradores/versiones/comentarios/rúbricas básicas; faltan tareas grupales/recurrentes, intentos, recibo persistido/idempotencia y revisión parcial.
- getSubmissionComments devuelve comentarios privados sin filtrar; getSubmissionVersions permite consulta por entregaId sin validar propiedad. addSubmissionComment confía en autor/rol/privacidad enviados por el cliente.
- Hallazgo nuevo: AUD-NG-165. Se amplían AUD-NG-149/121/152/124/158/002.


## Auditoría de completadas.md - TAREA-11 (2026-11-05)
- Dictamen: CUMPLE PARCIALMENTE. BancoPreguntas tiene CRUD/consulta básica y filtros, pero manageQuestionBank/getQuestionBank no validan esquema ni referencias; createExam omite campos declarados en los esquemas de Examenes y PreguntasExamen.
- exam.js soporta cinco familias; faltan modalidades abiertas, numéricas, ordenación y adjuntos. submitExam califica por igualdad/cantidad, ignora puntos y no aplica intentos/fechas/duración ni idempotencia.
- getExamQuestions oculta la respuesta correcta; localStorage solo ofrece recuperación local. No se acredita analítica psicométrica real.
- Hallazgo nuevo: AUD-NG-166. Se amplían AUD-NG-121/124/006/011/002/158 sin duplicar.


## TAREA-12 - Evaluación académica unificada, rúbricas y calificaciones

- backend/academic-service/Code.gs: calculateUnifiedAcademicGrade, previewAcademicGradeCalculation, auditAcademicGradesIntegrity, generateStudentReportCard y validateAcademicResponsibilityAndScopeAccess.
- backend/exam-service/Code.gs: getGradebookData, saveGradebookGrades, getEvaluationCategories, saveEvaluationCategory, getRubrics, saveRubric, saveCompetencyEvaluation, getCompetencyEvaluations, saveStudentRecovery, closePeriodGradebook, publishGradebookForContext, reviewPeriodGradebook, reopenPeriodGradebook, rectifyStudentGrade y getStudentAcademicReport.
- js/teacher.js: fetchGradebookData, renderGradebookTable, quickRecoveryPrompt, btn-gb-save-all y btn-gb-close-period.
- teacher-dashboard.html: interfaz de libro de calificaciones y modal de notas.
- js/student.js: consumo/resumen de desempeño del estudiante.
- Dependencias: CategoriasEvaluacion, CalificacionesEstudiantes, CierresPeriodos, RubricasEvaluacion, EvaluacionesCompetencias, RecuperacionesEstudiante, HistorialRectificacionesNotas, Matriculas, Calificaciones / Notas.
- Hallazgo AUD-NG-167: claves de calificación no contextuales; ponderaciones duplicadas; cálculo, rúbricas y estados no unificados; boletines/SACE no conectados a fuente consolidada.
- Controles relacionados: AUD-NG-002 (consultas de resultados), AUD-NG-158 (ABAC docente), AUD-NG-124 (historial de calificación de entregas).


## TAREA-13 - Planificación y asignación de carga académica

- backend/academic-service/Code.gs: getDepartmentAcademicPlanning, assignDepartmentHead, getAcademicOffers, createAcademicOffer, getTeacherAssignments, assignTeacherToClass, createTeacherSubstitution, getTeacherSubstitutions, getTeacherTeachingLoad, saveTeacherWorkLoadPreferences, getClassSchedules, createClassSchedule, checkScheduleConflict, getPlanningQualityAndOccupancyReport, assignTeacherToAcademicArea, getTeachersByAcademicArea, getAcademicAreasByTeacher y removeTeacherFromAcademicArea.
- js/teacher.js: loadMasterSchedules, deleteScheduleBlock, schedule-builder-form, openTeacherWorkLoadPreferencesModal, createTeacherSubstitution, refreshAcademicPlanningData y assignDepartmentHead.
- teacher-dashboard.html: formulario de horarios, matriz de planificación, preferencias/carga docente, sustituciones y panel departamental.
- Dependencias: OfertaAcademica, OfertasAcademicas (divergencia detectada), AsignacionesDocentes, DocentesAreasAcademicas, CoordinacionesArea, HorariosClase, HorariosLaborales, SedesAulas, MantenimientoAulas, CalendarioAcademico y EscenariosHorarios.
- Hallazgo AUD-NG-168: fuentes de oferta incompatibles, esquema de horarios interpretado con índices incorrectos, sustituciones no verificables, estados/años mezclados en carga y ocupación, e interfaz de área incompleta.
- Controles relacionados: AUD-NG-164 (fuente curricular canónica) y AUD-NG-158 (ABAC docente).


## TAREA-14 - Experiencia de usuario de docentes y estudiantes

- student-dashboard.html / js/student.js: fetchAllActivities, renderSubjectNavigation, expandSubject, renderActivitiesIntoContainer, getActivityHtml y renderActivities.
- teacher-dashboard.html / js/teacher.js: fetchEntregasRecientes (bandeja no conectada), fetchTeacherActivity, renderCurrentLevel, renderGrados, renderSecciones, renderAsignaturas, renderAlumnos, renderManagementTable y updateCreateTaskUIState.
- js/ui-common.js: updateOnlineBadge, queueOfflineAction, syncOfflineQueue, processQueueItems, openConflictResolutionModal y resolveConflictChoice.
- Dependencias: js/api.js (fetchApi y fallback de red), js/persistence.js (PersistenceManager y clave activa por userId), IndexedDB sync_queue, GLOBAL_SCOPE.GranularConfig.
- Hallazgo AUD-NG-169: bandeja docente no integrada; filtros no derivados del ámbito docente verificado; controles clicables sin semántica/teclado; formulario no adaptado por área; modo offline y resolución de conflictos incompletos.
- Tareas relacionadas: AUD-NG-126 (orden tarjeta/expandido), AUD-NG-158 (ámbito docente), TASK-065 (cola offline), TASK-129/TASK-130 (ayudas contextuales).


## Auditoría TAREA-15 - salud operativa y trazabilidad (2026-11-05)

### Backend USER
- `getServiceHealthReport` (73-140) -> LogsSistema; controla rol Administrador/Desarrollador/Director; devuelve versiones fijas 1.0.0, conteos globales y categoría heurística. No agrupa por servicio/ventana ni informa latencia/última falla.
- `getOperationalCapacityMetrics` (4080-4148) -> BitacoraTrazabilidad; calcula llamadas, latencia media, errores y cuota por servicio a partir de registros existentes.
- `recordTraceabilityLog` (4548-4573) -> BitacoraTrazabilidad; acepta correlationId, origin/target/action/status/duration/error; no contiene requestId.
- `getStructuredLogs` (353-392) -> LogsSistema; devuelve payload almacenado; sanitizer actual solo enmascara credenciales.
- `createInterServiceEnvelope`/`verifyInterServiceEnvelope` (1009-1063) -> crean/validan requestId y correlationId, pero no tienen call sites encontrados.

### Clientes y paneles
- `js/api.js` / `fetchApi` (11-60) envía action+payload sin requestId/correlationId; timeout fijo 60s (26-37).
- `checkMicroserviceHealth` (207-239) usa acción ping y pide timeout 6s; `checkAllMicroservicesHealth` (245-251) lista USER/ACADEMIC/TASK/EXAM.
- Ping presente en USER (1552), ACADEMIC (964), ACCOUNTING (834); TASK/EXAM sin ping. Los ping existentes retornan dbConnected:true literal.
- `js/developer.js` / `executeDevHealthChecks` (90-180) llama checkAll al cargar la consola.
- `js/ui-common.js` / `openInstitutionalHealthDashboardModal` (1938-1996) lee getServiceHealthMetrics (no definido en los scripts), usa valores vacíos por defecto y no consume getServiceHealthReport ni checkAllMicroservicesHealth.

### Dependencias de corrección
- AUD-NG-131/AUD-NG-144: deployment/versiones y health checks reales.
- AUD-NG-145: bitácora central, sanitización PII y DTO/filtros.
- AUD-NG-083: sobre HMAC y requestId/correlationId interservicio.
- TASK-064: cuotas, métricas, umbrales y alertas preventivas.
- AUD-NG-161: pruebas aisladas de recuperación/concurrencia.
- AUD-NG-163: duplicada, no ejecutar independientemente.


## Auditoría TAREA-16 - concurrencia, idempotencia y carga (2026-11-05)

- Accounting: recordStudentPayment (3891) escribe PagosAbonos sin ScriptLock y omite deduplicación cuando falta clave; doPost (572) consulta y guarda resultado en CacheService en pasos separados. runCriticalProcessConcurrencySuite (10505) marca pagos/CUV PASSED por conteo y consulta TransaccionesCobro, no PagosAbonos. generateSchoolDocument (15040) sí bloquea, pero su fallback CUV no revalida unicidad.
- Academic: createStudentEnrollment (11141) sí bloquea; registerStudentEnrollment (12670) no. generateInstitutionalId (2107) permite skipLock; doPost (671) confía en isInternalCall del payload para conservarlo. runConcurrencyAndConsistencySuite (3296) solo prueba una adquisición/liberación.
- Task: submitAssignment (892) modifica Entregas y EntregasVersiones sin lock/idempotencia; versionNum deriva de conteo previo.
- Exam: submitExam (996) inserta EntregasExamen con Date.now() sin lock/deduplicación.
- Cache: verifySessionToken y hasActiveDelegationForAction usan claves por userId; no hay pruebas de aislamiento por rol/cuenta.
- Tests: academic-grading-suite.js usa includes() y presencia textual; no prueba concurrencia real. No se encontró harness HTTP de carga en los archivos de prueba examinados.
- Tareas relacionadas: AUD-NG-006 (idempotencia atómica y lock no evadible), AUD-NG-009 (pruebas conductuales), AUD-NG-133 (pagos), AUD-NG-161 (suite real con fixtures, HTTP y caché).

No se crea AUD-NG nuevo; se amplían tareas existentes.


## Auditoría TAREA-17 - analítica académica y alertas (2026-11-05)

### Fuente de calificaciones y agregación
- exam-service/Code.gs, esquema CalificacionesEstudiantes (36): ID, EvaluacionID, UserID, NotaObtenida, PuntajePonderado, EsBorrador, EsPublicada, Observaciones, FechaRegistro.
- academic-service/Code.gs, getCurricularAnalyticsReport (2927): calcula promedio y bandas sobre todas las filas; excluye borradores/no publicadas, pero no une evaluación/usuario/matrícula/oferta ni aplica area/asignatura/grado/programa/periodo. Los filtros solo se reflejan como etiquetas. No recibe sección, idioma ni año lectivo.
- El valor alertasAcompanamiento cuenta notas <70, no alertas persistidas ni estudiantes únicos.

### Alertas tempranas
- evaluateAndDispatchEarlyWarningAlerts (9264) calcula asistencia desde RegistrosAsistencia sin limitar año/período. Reprobaciones y tareas pendientes se leen de mockFailingSubjects/mockMissingTasks del payload (9424-9429). La deduplicationKey no contiene anolectivo; NotificadoA es un texto, no prueba notificación enviada. Solo crea caso de seguimiento para riesgo Alto/Crítico.

### Interfaz y autorización
- teacher.js (2275-2306) define controlador y llama getCurricularAnalyticsReport con {}. teacher-dashboard.html no contiene modal-academic-analytics ni IDs analytics; no hay interfaz integrada.
- ROLE_PERMISSIONS: acción autorizada para Director/Admin, no Coordinador ni Profesor; el controlador está en teacher.js.
- Reporte tradicional teacher.js (2940-3045): entregas ausentes como 0, suma puntos heterogéneos, tareas filtradas por PARCIAL_ACTUAL en vez de report-parcial y exámenes sin filtro de parcial.

### Catálogo y exportación
- user-service/Code.gs: catálogo REP-ACAD-01 (8396+) declara filtros/roles; generateInstitutionalReport (8624; rama académica 8687) usa índices incompatibles con el esquema CalificacionesEstudiantes (r[6] es EsPublicada, no nota), no aplica filtros y agrega EST-001/EST-002 ficticios si no hay datos. REP-ACAD-02 no tiene generador independiente.
- teacher.js export-excel-btn (4585+) exporta tareas/exámenes, no la analítica por área/programa, y conserva defectos de parcial/ceros.

### Tareas relacionadas
- TASK-050: catalogar informes académicos analíticos y permisos/formatos reales.
- TASK-051: diccionario semántico, fuentes y dimensiones; encabezado [X] pero Estado interno [ ] Pendiente.
- TASK-052: filtros temporales y estructurales, añadir programa/idioma y validar combinaciones.
- TASK-054: pruebas conductuales de fuente, filtros, RBAC, alertas y exportaciones.
- TASK-235: tendencias históricas por parcial y dimensiones académicas.
- TASK-237: exportación CSV/XLSX consistente con filtros y pantalla.
- AUD-NG-167: fuente única y reglas de calificaciones publicadas.
- AUD-NG-158: acceso por ámbito curricular verificado.
- F11-Task08: métricas reales de notas/tareas, filtrado anual y deduplicación de alertas por ciclo.

No se crea AUD-NG nuevo; las brechas se incorporan a tareas existentes.


## Auditoría TAREA-18 - recursos reutilizables (2026-11-05)
- ACADEMIC/Code.gs: RecursosEducativosReutilizables (145) no tiene ACL ni historial de versiones; ProyectosInterdisciplinarios (146) no contiene relación a recursos.
- getReusableResourceCatalog (2989) aplica área/asignatura/grado/idioma, pero ignora tema/categoría y no filtra proyectos por año/área/usuario.
- manageReusableResource (3046) siempre inserta; recursoId no actualiza; Version es texto libre; proyecto usa año 2026 y departamentos como texto; autorId y URL provienen del cliente.
- teacher.js (2314-2425) espera modal ausente en teacher-dashboard.html. El formulario no envía grado/idioma/version/recursos asociados; tabla inserta campos sin escape contextual y URL sin allowlist.
- Permisos globales para Profesor/Director/Subdirector/Secretaría, sin ABAC por área/autor/recurso; Coordinador no tiene acciones.
- Hallazgo AUD-NG-171: catálogo, versionado append-only, relación proyecto-recurso-version, UI y pruebas. Relacionar con AUD-NG-164, AUD-NG-158 y TASK-296.


## Auditoría TAREA-19 - migración curricular (2026-11-05)
- CatalogoAsignaturas/PlanesEstudio/PlanAsignaturas (academic-service, 108-110): la estructura relacional existe, pero getCurricularEquivalences (3093) solo lee CatalogoAsignaturas y asigna cada materia a sí misma como equivalencia exacta. Ignora planOrigenId/planDestinoId y PlanAsignaturas.
- executeCurricularMigration (3130) recibe equivalenciasMap pero no la utiliza; lee HistorialAcademico/CalificacionesEstudiantes, solo detecta celdas vacías, no cuenta duplicados/huérfanos, no modifica filas y devuelve success incluso en modo REAL. No hay snapshot, comparación antes/después ni rollback curricular.
- teacher.js (2192-2273) define modal y formulario ausentes en teacher-dashboard.html; el formulario no envía equivalenciasMap. ROLE_PERMISSIONS limita la acción a Director/Admin, no Profesor.
- Pruebas de regresión revisadas no contienen pruebas de equivalencias/migración.
- Nuevo AUD-NG-172: migración transaccional, prevalidación, preservación histórica y rollback. Relacionar con AUD-NG-164, AUD-NG-167, TASK-078, AUD-NG-158 y TASK-296.


## Auditoría TAREA-20 - ciclo de vida de áreas y servicios curriculares (2026-11-05)

### Componentes y relaciones observadas
- backend/academic-service/Code.gs: registerCurricularAreaExtension (4084) escribe AreasCurricularesExtensiones; runCurricularAreaServiceTests (4147) simula PASS y activa; toggleCurricularAreaStatus (4206) cambia estado; getAcademicAreaTemplateCatalog (4281) siembra siete áreas predeterminadas; deployAcademicMicroserviceInstance (4494) escribe InstanciasMicroserviciosAcademicos y luego registra área; getInstitutionalCatalog (3824) consulta el catálogo; getAcademicAreaCoordinationScope (4321) consulta CoordinacionesArea; assignTeacherToAcademicArea (14048) crea asignaciones docentes.
- js/config.js: CURRICULAR_AREAS_CATALOG (171), ACADEMIC_DEPARTMENTS_CATALOG, CURRICULAR_SPECIALIZED_SERVICES (198), SERVICE_URLS (224) y SERVICE_REGISTRY son mapas estáticos no sincronizados con el registro backend de extensiones.
- js/api.js: fetchApi (11) resuelve endpoints solo con SERVICE_URLS[service]; no resuelve una instancia por areaId ni serviceKey.

