<!-- Plan Maestro original; parte 039/071; offsets Unicode [623906,640459); contenido original contiguo. -->

- **Hallazgo:** getQuestionBank devolvía todas las preguntas activas y respuestaCorrecta sin verificar identidad/ámbito ni ownership por recurso. La lectura no compartía la sección crítica de las mutaciones, por lo que podía observar estados intermedios.
- **Corrección:** wrapper withAuthorizedQuestionBankRead_ comparte ScriptLock con manageQuestionBank; resuelve RBAC, identidad firmada, scope y snapshot de ownership después de adquirir lock. La lectura devuelve solo preguntas activas con ownership BANCO_PREGUNTA único dentro de institución/departamento; excluye legacy, ownership duplicado, ID duplicado y recursos ajenos. respuestaCorrecta se agrega solo si también se autoriza manageQuestionBank. Se conservan filtros de contenido.
- **Pruebas locales:** parseo V8 PASS; question-bank-read-security, question-bank-security, security-contract y departmental-access PASS en harness V8 aislado. Cobertura de identidad, rol solo lectura, scope falsificado, ownership y IDs ambiguos, inactivos, filtros, timeout y relectura después de lock.
- **CI/runner Node nativo:** NOT RUN (sin workflow/status visible asociado al commit consultado). **Beta:** BETA-EXAM-034 Pendiente beta.
- **Limitación:** filas legacy sin ownership único/ID único no aparecen; claves requieren permiso de gestión. La granularidad futura de respuestas puede ajustarse por matriz RBAC institucional.
- **Estado:** Pendiente.
- **Commits:** a62a3dbd976093da997ffe08698be3811fc52d09; 6ddff072cff57d00787edcd3fbe67e5d33e37002; 67c7640d125c3facda2811f90791e64038055d17; 33b64970c7870a3129c7d8669cef9477a784aa42; 04916bf7ae74c7d6b21c5568813b37640479d10b; 37ffd27c404a8262b0dd620e2c2ddb2bacb9249e; 6346195479eaa434fdfa5392409d46be65733d5c.

### 10.134 TASK-153 / AUD-NG-386 — seguridad de lectura de getExamResult (C1.481)

- **Hallazgo:** getExamResult leía EntregasExamen para descubrir el estudiante antes de autenticar/autorizar, y volvía a leer la fila sin lock. Una eliminación o calificación concurrente podía intercalarse entre la resolución de contexto y la construcción del resultado.
- **Corrección:** withAuthorizedExamResultRead_ usa ScriptLock de 5 s compartido con envío, calificación, eliminación y mutaciones de examen; obtiene el contexto después de adquirirlo y libera en finally. getAuthorizedExamResultReadContext_ exige validateRolePermission("getExamResult"), obtiene una entrega única bajo lock y deriva de ella el estudiante para getExamReadContext_. El worker relee entrega, examen y preguntas bajo la misma sección crítica.
- **Autorización:** estudiante solo accede a su entrega; tutor/padre/responsable requiere vínculo verificado; profesor solo accede a exámenes propios; personal autorizado requiere ownership y ámbito institucional/departamental. Estudiante/tutor no reciben el resultado si la entrega sigue Pendiente. La clave correcta se mantiene disponible para actores autorizados según la política existente.
- **Pruebas locales:** parseo V8 de Code.gs y test PASS; nuevo exam-service-exam-result-security.test.js PASS en harness V8 aislado con stubs, con permiso, ownership, estado Pendiente, ID ajeno, lock timeout, entrega eliminada antes de lock y profesor ajeno. Runner Node nativo NOT RUN.
- **CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-035 Pendiente beta para concurrencia real de lectura/calificación/baja y permisos por rol.
- **Estado:** Pendiente.
- **Siguiente subalcance:** auditar getStudentExams/getExamQuestions y otras lecturas EXAM restantes por snapshot/ownership/lock.

### 10.135 TASK-153 / AUD-NG-386 — RBAC y lectura consistente de getStudentExams/getExamQuestions (C1.482)

- **Hallazgo:** ambos endpoints comprobaban identidad firmada/ámbito, pero no llamaban explícitamente validateRolePermission para su acción; tampoco serializaban sus lecturas con las mutaciones EXAM.
- **Corrección:** withAuthorizedExamRead_ aplica ScriptLock de 5 s, valida validateRolePermission(action) y resuelve getExamReadContext_ después de adquirirlo. Ambos endpoints leen sus filas dentro del mismo lock de envío, calificación, eliminación y modificación de examen.
- **Integridad:** getStudentExams excluye IDs de examen duplicados y omite exámenes con entregas múltiples para el estudiante; mantiene calificación null cuando la entrega está Pendiente. getExamQuestions requiere examen único, limita estudiantes/tutores a asignación y entrega propia única cuando el examen no está activo, omite IDs de pregunta duplicados y no expone respuestaCorrecta.
- **Pruebas locales:** parseo V8 PASS; read-endpoints-security, departmental-access, security-contract, exam-result-security, question-bank-read-security y question-bank-security PASS en harness V8 aislado con stubs. Runner Node nativo NOT RUN.
- **CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-036 Pendiente beta para concurrencia real, RBAC dinámico y duplicados.
- **Estado:** Pendiente.
- **Siguiente subalcance:** auditar getAllExams/getTeacherExamActivity y lecturas restantes expuestas por dispatcher.

### 10.136 TASK-153 / AUD-NG-386 — seguridad y consistencia de getExamGradeDistributionAnalytics (C1.484)

- **Hallazgo:** la analítica leía el primer examen coincidente y agregaba entregas sin validar unicidad, permiso específico, propiedad docente ni ownership dentro de la sección crítica compartida.
- **Corrección:** el handler usa withAuthorizedExamRead_ con validateRolePermission de getExamGradeDistributionAnalytics, identidad firmada y ámbito resueltos después de adquirir ScriptLock. El worker exige examen único, propiedad del profesor cuando aplica y ResourceOwnership activo/único.
- **Integridad:** entregas sin ID o con ID duplicado quedan excluidas; notas no finitas no contaminan promedios/estadísticas; entregas Pendiente sin nota mantienen su conteo. Se conserva el esquema y cálculo estadístico de respuesta.
- **Pruebas locales:** parseo V8 y harness aislado de 8 escenarios PASS. El runner Node nativo, CI y Apps Script/Sheets real no se ejecutaron.
- **Beta:** BETA-EXAM-038 Pendiente beta; no bloquea el cierre local del subalcance.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente simulateExamReschedule; no agruparlo con getGradingPerformanceAndPersistenceMetrics.

### 10.137 TASK-153 / AUD-NG-386 — seguridad y consistencia de checkExamSchedulingConflict (C1.485)

- **Hallazgo:** la comprobación de sobrecarga consultaba Examenes sin permiso específico ni lock compartido; podía contar IDs duplicados y exámenes ajenos al profesor/ámbito.
- **Corrección:** checkExamSchedulingConflict delega en withAuthorizedExamRead_, revalida RBAC/identidad/scope después de adquirir ScriptLock y libera en finally. El worker cuenta únicamente IDs únicos con ownership autorizado, filtra propiedad docente, estados Inactivo/Cancelado y el examen excluido.
- **Validación de entradas:** fecha calendario YYYY-MM-DD (admite sufijo de hora ISO) y límite entero seguro entre 1 y 100; valor predeterminado 2. Fechas/filas inválidas e IDs ambiguos no participan.
- **Pruebas locales:** parseo V8 y harness aislado de RBAC denegado, ownership, aislamiento docente, duplicados, estados, exclusión, umbral, fecha/límite inválidos y timeout/lock PASS.
- **CI/runner Node nativo y Apps Script/Sheets real:** NOT RUN. **Beta:** BETA-EXAM-039 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente simulateExamReschedule; no agrupar con getGradingPerformanceAndPersistenceMetrics.

### 10.138 TASK-153 / AUD-NG-386 — seguridad y consistencia de simulateExamReschedule (C1.486)

- **Hallazgo:** el endpoint leía directamente la hoja, elegía la primera coincidencia del ID, carecía de RBAC/identidad/ámbito/ownership del examen y abría un segundo lock al llamar el handler público de conflictos. El log confiaba en payload.authRole.
- **Corrección:** simulateExamReschedule delega en withAuthorizedExamRead_; el worker valida ID único, ownership del recurso y propiedad docente, y llama checkExamSchedulingConflictUnlocked_ con el mismo contexto y lock. No se producen escrituras.
- **Auditoría:** el rol del evento se deriva de actor verificado. Los IDs ambiguos y el acceso no autorizado fallan de forma cerrada.
- **Pruebas locales:** parseo V8 y harness local de read-endpoints PASS (simulación, conflicto, RBAC, ownership, aislamiento docente, duplicados, fecha inválida, timeout, lock único e intercalación pre-lock). Contrato estático y sintaxis PASS.
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-040 Pendiente beta; no bloquea el cierre local.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente getGradingPerformanceAndPersistenceMetrics.

### 10.139 TASK-153 / AUD-NG-386 — seguridad de getGradingPerformanceAndPersistenceMetrics (C1.487)

- **Hallazgo:** el endpoint consultaba seis hojas globales con SpreadsheetApp.openById, sin autenticación, RBAC, ámbito institucional ni lock; además, Profesor tenía permiso explícito para la acción.
- **Corrección:** el handler delega en withAuthorizedExamRead_; el worker permite exclusivamente Administrador/Desarrollador con scope.institutionWide === true. Se retira el permiso de Profesor. Conserva los nombres, conteos, umbrales y contrato de respuesta, sin devolver valores de celdas.
- **Consistencia:** la muestra se obtiene después del ScriptLock compartido; timeout fail-closed; no realiza escrituras.
- **Pruebas locales:** parseo V8 y harness local read-endpoints PASS (roles permitidos/denegados, RBAC, ámbito, timeout, intercalación post-lock, umbrales, hoja ausente y ausencia de valores de celdas). Contrato estático PASS.
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-041 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** identificar y auditar individualmente el siguiente endpoint de lectura EXAM no cubierto.

### 10.140 TASK-153 / AUD-NG-386 — seguridad de getGradebookData (C1.488)

- **Hallazgo:** getGradebookData leía roster, correos, notas y recuperaciones sin RBAC/identidad/scope. profesorId, grado, sección, asignatura y parcial provenían del cliente sin comprobar asignación docente. También creaba hojas durante una operación de lectura.
- **Corrección:** el handler delega en withAuthorizedExamRead_; RBAC, identidad y scope se revalidan bajo ScriptLock. Profesor debe presentar su ID verificado y un contexto completo que coincida con ConfiguracionAcademica; cualquier asignación del mismo contexto a otro profesor causa denegación por ambigüedad. Roles administrativos autorizados requieren scope institucional.
- **Privacidad/integridad:** estudiantes con IDs vacíos o duplicados se excluyen; notas/recuperaciones solo se filtran por el roster validado. Categorías por defecto se producen en memoria y cierres ausentes se interpretan como Abierto; el endpoint no crea hojas ni escribe.
- **Pruebas locales:** parseo V8 y harness aislado exam-service-gradebook-read-security PASS (acceso docente válido, suplantación, asignación ajena/conflictiva, filtros incompletos, roles, scope, RBAC, timeout, lectura post-lock, schema inválido, hoja faltante y exclusión de IDs ambiguos). Contrato estático PASS.
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-042 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente getCompetencyEvaluations como siguiente lectura no cubierta del servicio.

### 10.141 TASK-153 / AUD-NG-386 — seguridad de getCompetencyEvaluations (C1.489)

- **Hallazgo:** getCompetencyEvaluations leía EvaluacionesCompetencias sin RBAC, identidad, ámbito ni ScriptLock; el cliente controlaba userId/asignaturaId/periodoId y omitir userId podía exponer evaluaciones de todos los estudiantes. getOrCreateSheet introducía una escritura lateral al leer.
- **Corrección:** handler usa withAuthorizedExamRead_ para revalidar permiso específico, identidad y scope bajo el ScriptLock compartido. Estudiante/Alumno solo lee su identidad firmada. Profesor debe indicar estudiante, asignatura y periodo y demostrar asignación exacta en ConfiguracionAcademica para el grado/sección del perfil único; asignaciones ambiguas se deniegan. Administrador/Desarrollador/Dirección/Director/Secretaría requieren scope institucional; cualquier rol no incluido en la allowlist se deniega.
- **Integridad/privacidad:** lectura sin creación de hojas ni escrituras; esquema de diez columnas validado; IDs de evaluación vacíos/duplicados excluidos; perfiles de estudiante ambiguos denegados; fecha heredada inválida se devuelve como null. Se conserva status/total/data.
- **Pruebas locales:** parseo V8 y harness aislado de las funciones reales PASS (16 escenarios: aislamiento e IDOR, asignación docente, conflicto, filtros, roles, scope, RBAC, timeout, lectura post-lock, hoja ausente sin mutación, perfil duplicado, fecha y esquema). La suite dedicada de 17 escenarios también se ejecutó mediante shim V8 aislado: PASS.
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-043 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** identificar y auditar individualmente la siguiente lectura EXAM no cubierta.

### 10.142 TASK-153 / AUD-NG-386 — aislamiento de getStudentRecoveries (C1.490)

- **Hallazgo:** getStudentRecoveries leía RecuperacionesEstudiante sin RBAC, identidad, scope ni vínculo familiar verificado; los filtros userId/evaluacionId eran opcionales y podían exponer recuperaciones de otros estudiantes. getOrCreateSheet podía crear la hoja durante la lectura. La ruta docente no comprobaba asignación/roster.
- **Corrección:** handler usa withAuthorizedExamRead_ y ScriptLock compartido. Estudiante/Alumno solo consulta su identidad firmada; Tutor/Padre/Responsable requiere el estudiante verificado en contexto familiar; roles institucionales requieren scope institucional y userId explícito/único. Profesor no usa esta ruta directa: debe consultar recuperaciones mediante getGradebookData, que valida asignación y roster. Se retira el permiso docente estático y el worker deniega roles no permitidos aun si la matriz dinámica los concede.
- **Integridad/privacidad:** lectura no mutante; esquema de nueve columnas validado; IDs de recuperación vacíos/duplicados y evaluacionId vacío excluidos; notas vacías/no numéricas y fechas inválidas se devuelven como null.
- **Pruebas locales:** parseo V8 y suite dedicada ejecutada en shim V8 aislado PASS (23 escenarios: aislamiento/IDOR, tutor/vínculo, roles/scope, ruta docente, RBAC, timeout/liberación, snapshot post-lock, hoja ausente, IDs ambiguos, esquema y datos inválidos).
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-044 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente getGradeRectificationHistory, lectura de trazabilidad de notas aún no cubierta.
### 10.143 TASK-153 / AUD-NG-386 — aislamiento de getGradeRectificationHistory (C1.491)

- **Hallazgo:** getGradeRectificationHistory leía HistorialRectificacionesNotas directamente, permitía omitir userId y consultar rectificaciones de otros estudiantes; getOrCreateSheet podía crear la hoja durante una lectura. No validaba RBAC, identidad, vínculo familiar ni scope y normalizaba valores inválidos de forma engañosa.
- **Corrección:** handler usa withAuthorizedExamRead_ y ScriptLock compartido. Estudiante/Alumno solo consulta su identidad firmada; Tutor/Padre/Responsable requiere vínculo verificado en contexto; roles institucionales requieren scope institucional y estudiante explícito/único. Profesor se deniega en la ruta directa y debe usar gradebook con asignación/roster validados. Se retiró el permiso docente estático y se habilitó RBAC explícito para estudiante/tutor.
- **Integridad/privacidad:** lectura sin escrituras ni creación de hojas; esquema de nueve encabezados validado; IDs de rectificación vacíos/duplicados y EvaluacionID vacío excluidos; notas vacías/no numéricas y fechas inválidas se devuelven como null.
- **Pruebas locales:** parseo V8 PASS; suite dedicada en shim V8 aislado PASS (26 escenarios de identidad/IDOR, tutor/vínculo, roles/scope, profesor, RBAC, lock, snapshot, hoja ausente, IDs, esquema y valores inválidos).
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-045 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente getStudentAcademicReport, lectura consolidada de expediente académico aún no cubierta.
### 10.144 TASK-153 / AUD-NG-386 — aislamiento de getStudentAcademicReport (C1.492)

