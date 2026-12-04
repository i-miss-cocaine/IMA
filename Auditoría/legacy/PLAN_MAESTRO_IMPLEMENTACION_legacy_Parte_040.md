<!-- Plan Maestro original; parte 040/071; offsets Unicode [640459,657346); contenido original contiguo. -->

- **Hallazgo:** getStudentAcademicReport aceptaba userId arbitrario sin validar identidad, consultaba directamente Matriculas/CalificacionesEstudiantes/RecuperacionesEstudiante y utilizaba getOrCreateSheet. Además llamaba getEvaluationCategories, que podía crear y poblar CategoriasEvaluacion durante una lectura. El permiso docente permitía solicitar el informe consolidado sin probar asignación/roster para todas las asignaturas.
- **Corrección:** endpoint protegido mediante withAuthorizedExamRead_ y ScriptLock compartido. Estudiante/Alumno solo obtiene su identidad; Tutor/Padre/Responsable requiere vínculo verificado; roles institucionales requieren scope institucional y estudiante explícito/único. Profesor se deniega en la ruta consolidada y utiliza getGradebookData con asignación/roster; se retira el permiso docente estático.
- **Lectura/integridad:** ninguna hoja se crea o modifica. Categorías se leen directamente como conjunto opcional; esquemas conocidos de calificaciones, recuperaciones y categorías se validan; IDs de matrícula/calificación/recuperación duplicados se excluyen; borradores no publicados se ocultan; fechas inválidas se normalizan a null y los campos numéricos mantienen fallback 0 compatible.
- **Pruebas locales:** parseo V8 PASS; suite dedicada ejecutada en shim V8 aislado PASS (27 escenarios: identidad/IDOR, tutor/vínculo, scope institucional, Profesor/RBAC, timeout/contención concurrente, identidad duplicada, hojas ausentes sin mutación, borradores, IDs duplicados, esquemas y datos/fechas inválidos).
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-046 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** continuar la siguiente lectura EXAM identificada en el plan, sin ampliar el alcance de esta iteración.

### 10.145 TASK-153 / AUD-NG-386 — aislamiento de getEvaluationCategories (C1.493)

- **Hallazgo:** getEvaluationCategories estaba en PUBLIC_ACTIONS y podía consultarse sin sesión; además getOrCreateSheet creaba la hoja CategoriasEvaluacion y persistía encabezados/categorías predeterminadas al leer por primera vez. No validaba identidad, RBAC ni scope.
- **Corrección:** se retiró de PUBLIC_ACTIONS. El endpoint valida permiso RBAC, identidad firmada, rol admitido y scope institucional/departamental; ejecuta bajo ScriptLock y falla cerrado ante permisos, identidad, rol, scope o timeout inválidos.
- **Lectura/integridad:** getSheetByName sustituye getOrCreateSheet; la hoja ausente/vacía/solo encabezados devuelve los defaults en memoria sin escrituras. Se valida el esquema de seis columnas cuando hay registros y se conserva el contrato status/data y el mapeo histórico.
- **Pruebas locales:** parseo V8 PASS; suite dedicada ejecutada mediante shim V8 aislado PASS (12 escenarios: contrato, defaults sin persistencia, RBAC, identidad, rol, scope, timeout, concurrencia, esquema y allowlist pública).
- **Node nativo/CI/Apps Script real:** NOT RUN. **Beta:** BETA-EXAM-047 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** continuar con la siguiente lectura EXAM no cubierta en TASK-153, verificando su autorización y efectos laterales antes de modificarla.

### 10.146 TASK-153 / AUD-NG-386 — aislamiento de getRubrics (C1.494)

- **Hallazgo:** getRubrics permanecía en PUBLIC_ACTIONS, exponía rúbricas/criterios sin sesión y utilizaba getOrCreateSheet durante una lectura. El filtro de asignatura no era un control de autorización.
- **Corrección:** retirado de PUBLIC_ACTIONS. El endpoint valida RBAC, identidad firmada, rol permitido y scope institucional/departamental bajo ScriptLock, conservando los permisos RBAC existentes de profesores, estudiantes, tutores/responsables y roles institucionales.
- **Lectura/integridad:** getSheetByName sin creación; hoja ausente/vacía devuelve status/data vacío; valida cinco encabezados, excluye IDs vacíos/duplicados y registros eliminados, conserva filtro por asignatura y falla cerrado ante JSON de criterios inválido.
- **Límite explícito:** el esquema RubricasEvaluacion y saveRubric no contienen ownership institucional/departamental; el catálogo permanece compartido conforme al contrato legado. La segregación por institución requiere una tarea de evolución del modelo, no se simula con el scope del endpoint.
- **Pruebas locales:** parseo V8 PASS; suite aislada 17 escenarios PASS; regresiones C1.493 12, C1.492 27, read-endpoints y security-contract PASS. Node nativo/CI/Apps Script real NOT RUN.
- **Beta:** BETA-EXAM-048 Pendiente beta; no bloquea cierre local.
- **Estado:** Pendiente.
- **Siguiente:** identificar la siguiente lectura EXAM pendiente dentro de TASK-153 y auditar su autorización/efectos laterales en una iteración independiente.


### 10.147 TASK-153 / AUD-NG-386 — autorización y ownership de saveEvaluationCategory (C1.495)

- **Hallazgo:** saveEvaluationCategory escribía CategoriasEvaluacion sin RBAC, identidad, scope, ownership ni lock; el alta/edición no distinguía institución/departamento.
- **Corrección:** wrapper RBAC + identidad firmada + scope, bajo ScriptLock. La edición requiere registro único y ownership activo de tipo CATEGORIA_EVALUACION dentro del ámbito; las categorías legadas sin ownership se rechazan. El alta exige departamento autorizado y registra ownership institucional/departamental.
- **Integridad:** esquema/IDs y porcentaje 0–100 validados; altas coordinan ResourceOwnership y CategoriasEvaluacion con rollback ante error. getEvaluationCategories filtra categorías con ownership por institución/departamento y excluye referencias ambiguas; registros legados sin ownership siguen compartidos para compatibilidad.
- **Pruebas locales:** parseo V8 PASS; mutación 17 escenarios PASS (incluye concurrencia, denegación, ownership y rollback); lectura 17 escenarios PASS; read-endpoints y security-contract PASS. Node nativo/CI/Apps Script real NOT RUN. BETA-EXAM-049 Pendiente beta.
- **Límite:** edición de categorías antiguas sin ownership requiere migración/atribución explícita; no se asigna propietario por inferencia.
- **Estado:** Pendiente.
- **Siguiente:** reparar en una iteración independiente los dos defectos del harness `exam-service-save-rubric-security.test.js` detectados al ejecutar la regresión (mock de lock y expectativa de rollback); después continuar con la siguiente operación EXAM pendiente.


### 10.148 TASK-153 / AUD-NG-386 — reparación del harness de saveRubric (C1.496)

- **Alcance:** corregir exclusivamente `tests/security/exam-service-save-rubric-security.test.js`; no modificar lógica productiva.
- **Correcciones:** instancia única del mock ScriptLock para probar reentrada; expectativa de rollback alineada con las tres filas iniciales de RubricasEvaluacion; separador VM corregido a salto de línea real. El workflow EXAM ejecuta esta regresión antes de otras suites y la incluye en push/pull_request.
- **Verificación:** GitHub Actions run 42946376368 (Node 22.23.4): suite específica PASS, 17/17; exam-service-security-contract PASS. Workflow global FAIL en exam-service-departmental-access por `ReferenceError: withAuthorizedExamRead_ is not defined` (getAllExams); la misma falla aparece en run previo 42941521575, anterior a esta corrección. Suites posteriores skipped. Sin checkout local disponible; Apps Script/Sheets real y beta no ejecutados.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente `saveCompetencyEvaluation` en una iteración independiente, verificando requisito, consumidores, RBAC, identidad, scope, ownership, lock y persistencia antes de modificar.


### 10.149 TASK-153 / AUD-NG-386 — autorización y ámbito de saveCompetencyEvaluation (C1.497)

- **Hallazgo:** saveCompetencyEvaluation escribía EvaluacionesCompetencias directamente con userId/asignatura/periodo del cliente; sin RBAC, identidad, scope, rol, perfil único, asignación docente, validación de rúbrica ni lock.
- **Corrección:** wrapper con ScriptLock, RBAC e identidad firmada; allowlist explícita de Profesor y roles institucionales. El estudiante debe tener perfil único Estudiante/Alumno. Profesor demuestra asignación exacta en ConfiguracionAcademica para el grado/sección, asignatura y periodo; conflictos/ausencias se deniegan. Roles institucionales requieren scope institutionWide. Si hay rubricaId, se valida existencia única, estado, compatibilidad de asignatura y ownership activo por institución/departamento cuando aplica. Esquema validado y hoja inicializada solo después de autorización.
- **Compatibilidad:** se conserva el esquema y respuesta histórica; defaults de indicador y campos opcionales permanecen. Rúbricas sin ownership siguen compartidas como legado; no se inventa atribución de propiedad.
- **Pruebas locales:** parseo V8 PASS; mutación 21/21 PASS; lectura getCompetencyEvaluations 17/17 PASS; mutación de categorías 17/17 PASS. Node nativo local no disponible; harness V8 aislado ejecutado.
- **CI:** run 42949284319 (Node 22.23.4): saveRubric 17/17 PASS, saveCompetencyEvaluation 21/21 PASS, security-contract PASS. Workflow global FAIL por ReferenceError: withAuthorizedExamRead_ is not defined en exam-service-departmental-access.test.js; falla preexistente también presente en runs 42941521575 y 42946376368. read-endpoints suite skipped por fail-fast.
- **Beta:** BETA-EXAM-050 Pendiente beta; Apps Script/Sheets real no ejecutado.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente saveStudentRecovery, incluyendo autorización y persistencia.


### 10.150 TASK-153 / AUD-NG-386 — autorización, integridad y persistencia de saveStudentRecovery (C1.498)

- **Hallazgo:** saveStudentRecovery aceptaba target, evaluación, notas y autor del cliente; no validaba RBAC, identidad, scope, asignación ni cierre de período y permitía escrituras concurrentes. La UI no transmitía el contexto académico requerido.
- **Corrección:** wrapper RBAC + identidad firmada + scope bajo ScriptLock; allowlist de Profesor/roles institucionales; target con perfil único Estudiante/Alumno; profesor exige asignación exacta por período/grado/sección/asignatura; roles institucionales exigen scope institutionWide; cierre coincidente o ambiguo bloquea.
- **Integridad:** solo CAT-GLOBAL legado; nota original recalculada en servidor con pesos del libro docente e incluye recuperación anterior válida; se ignoran autor/nota original del cliente; método/nota/esquemas/historial/ID validados; hoja solo se crea tras autorización. UI envía filtros académicos y normaliza métodos.
- **Pruebas locales:** parseo V8 Code.gs/teacher.js/test PASS; harness aislado 14/14 PASS.
- **CI:** runs 42958437047 (12/12) y 42958671205 (14/14) para suite dedicada; security-contract PASS. Workflow global sigue FAIL por ReferenceError preexistente withAuthorizedExamRead_ en exam-service-departmental-access.test.js; no se modifica en esta tarea.
- **Beta:** BETA-EXAM-051 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** auditar individualmente closePeriodGradebook y sus efectos sobre CierresPeriodos/publicación de calificaciones.


### 10.151 TASK-153 / AUD-NG-386 — seguridad y efectos de closePeriodGradebook (C1.499)

- **Hallazgo:** el cierre escribía CierresPeriodos sin RBAC/identidad/scope/asignación y después llamaba un publicador que podía cambiar borradores de todos los períodos/asignaturas de los estudiantes del grupo. CalificacionesEstudiantes no almacena PeriodoID ni Asignatura, por lo que no es posible atribuir cada CAT-1..CAT-4 a un cierre concreto.
- **Corrección:** wrapper RBAC + identidad firmada + scope bajo ScriptLock; Profesor exige asignación exacta y coincidencia de profesorId; roles institucionales requieren scope institutionWide. Contexto ambiguo por múltiples materias/períodos bloquea para cualquier rol. Roster único, cuatro categorías existentes/publicadas/no borrador, notas y esquemas validados; cierre duplicado rechazado; hoja creada solo tras validación; UUID con colisión controlada.
- **Efecto:** el endpoint ya no ejecuta publicación masiva; solo registra cierre cuando las cuatro categorías ya están publicadas. UI explica el pre-requisito. No se mutan calificaciones ajenas.
- **Pruebas locales:** parseo V8 Code.gs/teacher.js/test PASS; harness aislado 16/16 PASS, incluyendo reentrada concurrente y no-mutación de filas de notas.
- **CI/beta:** no se obtuvo ejecución CI asociada al commit; CI NOT CONFIRMED. Apps Script/Sheets NOT RUN. BETA-EXAM-052 Pendiente beta.
- **Limitación:** si una clase tiene varias asignaturas/períodos, el cierre falla cerrado por ausencia de esas dimensiones en CalificacionesEstudiantes; se requiere evolución separada del esquema y consumidores.
- **Estado:** Pendiente.
- **Siguiente:** auditar reviewPeriodGradebook y su escritura/publicación como tarea independiente.


### 10.152 TASK-153 / AUD-NG-386 — autorización y efectos de reviewPeriodGradebook (C1.500)

- **Hallazgo:** reviewPeriodGradebook modificaba CierresPeriodos sin revalidar RBAC/identidad/scope, confiaba en revisadoPor del cliente y podía llamar al publicador masivo cuando decision era Publicado. El esquema CalificacionesEstudiantes no permite separar notas por período/asignatura; CierresPeriodos tampoco tiene ownership institucional/departamental.
- **Corrección:** wrapper ScriptLock + RBAC + identidad firmada + allowlist institucional + scope institutionWide; se excluye Profesor. Director recibe permiso específico. Se valida esquema y fila única PendienteRevision, contexto completo y asignación ConfiguracionAcademica del ProfesorID registrado. El revisor se deriva de la identidad firmada.
- **Efectos:** solo Aprobado/Observado actualizan estado y fecha en una única escritura. Publicado falla cerrado y no llama publishGradebookForContext; no hay publicación cruzada. No se crea la hoja durante revisión.
- **Pruebas locales:** parseo V8 PASS; suite review 23/23 PASS; regresión closePeriodGradebook 16/16 PASS; security-contract PASS; incluye concurrencia, denegaciones, asignación y ausencia de publicación.
- **CI/beta:** GitHub Actions NOT CONFIRMED; Apps Script/Sheets real NOT RUN. BETA-EXAM-053 Pendiente beta.
- **Límite:** observaciones no se persisten porque CierresPeriodos carece de columna; se conserva solo el valor de respuesta legado. Publicación granular requiere evolución del esquema de calificaciones.
- **Estado:** Pendiente.
- **Siguiente:** auditar y proteger submitGradebookForReview, que crea los registros PendienteRevision que consume esta revisión.


### 10.153 TASK-153 / AUD-NG-386 — autorización y creación de submitGradebookForReview (C1.501)

- **Hallazgo:** submitGradebookForReview creaba registros PendienteRevision sin RBAC, identidad firmada, scope ni asignación docente; confiaba en profesorId, anoId y notasPendientesCount enviados por el cliente, creaba la hoja antes de autorizar y generaba IDs con Date.now sin protección frente a concurrencia o duplicados.
- **Corrección:** wrapper ScriptLock con timeout/liberación; validación RBAC, identidad firmada y allowlist exclusiva Profesor; scope institucional activo con al menos un departamento; asignación exacta en ConfiguracionAcademica por período/grado/sección/asignatura y coincidencia de todas las filas con el usuario autenticado. ProfesorID se deriva de la sesión; se ignoran profesorId, anoId y notasPendientesCount del cliente. AnoID conserva el sentinel legado ANO-CURRENT por ausencia de año académico canónico en ConfiguracionAcademica.
- **Persistencia:** esquema CierresPeriodos validado; no se crea hoja antes de autorizar; se bloquean solicitudes PendienteRevision/Aprobado/Cerrado para el mismo período/grado/sección/asignatura, sin confiar en AnoID no verificable; una hoja existente vacía se inicializa tras autorización y se permite reenvío tras Observado; ID REV-UUID con detección de colisión; escritura serializada.
- **Pruebas locales:** harness aislado de la implementación 23/23 PASS; incluye RBAC/roles, identidad, scope departamental, contexto requerido, asignación ausente/conflictiva, esquema, duplicidad, reenvío Observado, hoja ausente, spoofing de profesor/año, timeout, liberación y reentrada concurrente.
- **CI/beta:** workflow EXAM ampliado para ejecutar la suite dedicada; CI pendiente de ejecución/verificación tras publicar. Apps Script/Sheets real NOT RUN; BETA-EXAM-054 Pendiente beta.
- **Límite:** ConfiguracionAcademica no contiene DepartmentID ni AnoID; la verificación puede exigir un scope departamental activo y asignación docente exacta, pero no correlacionar directamente cada asignación con un departamento ni derivar el año académico real. No se inventa esa relación ni se acepta el año del cliente.
- **Estado:** Pendiente.
- **Siguiente:** auditar reopenPeriodGradebook y sus efectos sobre CierresPeriodos como unidad independiente.


### 10.154 TASK-153 / AUD-NG-386 — seguridad e integridad de reopenPeriodGradebook (C1.502)

