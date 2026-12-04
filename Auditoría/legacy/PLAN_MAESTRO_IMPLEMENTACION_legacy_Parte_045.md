<!-- Plan Maestro original; parte 045/071; offsets Unicode [722074,738458); contenido original contiguo. -->

### 10.208 TASK-153 / AUD-NG-386 — verificar revocación RBAC bajo ScriptLock en updateExamStatus (C1.556)
- **Brecha de cobertura:** el wrapper withAuthorizedExamMutation_ conserva el preflight RBAC y el contexto getAuthorizedExamMutationContext_ vuelve a validar el permiso dentro del lock, pero la suite de mutaciones generales no simulaba la revocación del permiso entre ambas comprobaciones.
- **Cobertura añadida:** escenario real de updateExamStatus con permiso concedido en preflight y denegado en la segunda comprobación bajo lock. Se exige RESOURCE_NOT_AVAILABLE, dos llamadas RBAC, una sola consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets, cero escrituras y snapshot de Examenes intacto.
- **Verificación local:** parseo V8 del backend y del test: PASS; suite completa tests/security/exam-service-exam-mutation-security.test.js: 16/16 PASS en runtime V8 aislado con shims. El escenario positivo y las regresiones de identidad incompleta, scope, timeout, updateExam y deleteExam permanecen cubiertos.
- **Alcance:** solo se amplía la prueba. No se modifica código productivo, permisos, roles, scope, ownership ni persistencia. Node 22/CI para esta revisión NOT RUN; Apps Script/Sheets real NOT RUN. BETA-EXAM-072 permanece Pendiente beta.
- **Estado:** Pendiente.



### 10.209 TASK-153 / AUD-NG-386 — cubrir revocación RBAC de rectifyStudentGrade bajo ScriptLock (C1.557)
- **Brecha de cobertura:** withAuthorizedStudentGradeRectification_ realiza preflight RBAC y getAuthorizedStudentGradeRectificationContext_ vuelve a validar permiso dentro del lock; la suite cubría denegación inicial e identidad degradada bajo lock, pero no la revocación entre ambas comprobaciones.
- **Cobertura añadida:** fixture con permiso concedido en preflight y denegado durante el contexto bajo lock. Se verifica RESOURCE_NOT_AVAILABLE, dos comprobaciones RBAC, una sola consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots intactos de CalificacionesEstudiantes e HistorialRectificacionesNotas.
- **Verificación local:** parseo V8 de backend y test PASS; suite completa tests/security/exam-service-student-grade-rectification-security.test.js: 30/30 PASS en runtime V8 aislado con shims. Se conservan escenarios positivos, validación de rol/scope/nota, auditoría, rollback, timeout e identidad degradada.
- **Alcance:** ampliación exclusiva de pruebas. No se modifica backend productivo, permisos, roles, scope ni persistencia. Node 22/CI de esta revisión NOT RUN; Apps Script/Sheets real NOT RUN. BETA-EXAM-078 permanece Pendiente beta.
- **Estado:** Pendiente.


### 10.210 TASK-153 / AUD-NG-386 — cubrir revocación RBAC de saveEvaluationCategory bajo ScriptLock (C1.558)
- **Brecha de cobertura:** saveEvaluationCategory ejecuta preflight RBAC y vuelve a validar el permiso en getAuthorizedEvaluationCategoryMutationContext_ dentro del lock; la suite ya probaba denegación inicial e identidad degradada bajo lock, pero no simulaba el permiso concedido→revocado entre ambas comprobaciones.
- **Cobertura añadida:** fixture con secuencia RBAC [true, false] y escenario de edición de una categoría con ownership válido. Se comprueba RESOURCE_NOT_AVAILABLE, dos comprobaciones RBAC, una consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots intactos de CategoriasEvaluacion y ResourceOwnership.
- **Verificación local:** parseo V8 backend/test PASS; suite completa tests/security/exam-service-evaluation-category-mutation-security.test.js: 19/19 PASS en runtime V8 aislado con shims. Se conservan altas/ediciones válidas, aislamiento institucional/departamental, ownership, rollback, validaciones, timeout y reentrada concurrente.
- **Alcance:** ampliación exclusiva de pruebas. No se modifica backend productivo, permisos, roles, scope, ownership ni persistencia. Node 22/CI de esta revisión NOT RUN; Apps Script/Sheets real NOT RUN. BETA-EXAM-049 permanece Pendiente beta.
- **Estado:** Pendiente.


### 10.211 TASK-153 / AUD-NG-386 — cubrir revocación RBAC de saveCompetencyEvaluation bajo ScriptLock (C1.559)
- **Brecha de cobertura:** saveCompetencyEvaluation ejecuta preflight RBAC y vuelve a validar el permiso en getAuthorizedCompetencyEvaluationMutationContext_ dentro del lock. La suite verificaba denegación inicial y denegación contextual estática, pero no simulaba permiso autorizado en preflight y revocado en la segunda comprobación.
- **Cobertura añadida:** fixture con secuencia RBAC [true, false] y escenario de registro de evaluación cualitativa. Se exige RESOURCE_NOT_AVAILABLE, dos llamadas RBAC, una consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots intactos de EvaluacionesCompetencias y RubricasEvaluacion.
- **Verificación local:** parseo V8 backend/test PASS; suite completa tests/security/exam-service-competency-evaluation-mutation-security.test.js: 26/26 PASS en runtime V8 aislado con shims. Se conservan creación autorizada, asignación docente exacta, aislamiento de roles/scope, rúbricas, esquema, timeout, concurrencia y rollback.
- **Alcance:** ampliación exclusiva de pruebas. No se modifica backend productivo, RBAC, roles, scope, asignaciones, rúbricas ni persistencia. Node 22/CI de esta revisión NOT RUN; Apps Script/Sheets real NOT RUN. BETA-EXAM-050 permanece Pendiente beta.
- **Estado:** Pendiente.

### 10.212 TASK-153 / AUD-NG-386 — verificar revocación RBAC de submitGradebookForReview bajo ScriptLock (C1.560)
- **Brecha de cobertura:** submitGradebookForReview conserva preflight RBAC/identidad y getAuthorizedPeriodGradebookSubmissionContext_ vuelve a validar RBAC dentro del lock. La suite cubría identidad degradada bajo lock, pero el mock RBAC devolvía siempre el mismo resultado y no simulaba permiso concedido→revocado.
- **Cobertura añadida:** el fixture admite una secuencia determinista de resultados RBAC; se incorpora el escenario [true, false] invocando el handler real. Se exige RESOURCE_NOT_AVAILABLE en la segunda comprobación, una sola consulta de identidad (la revocación precede a la identidad contextual), lock adquirido/liberado, cero aperturas de Sheets y CierresPeriodos intacto.
- **Verificación local:** el usuario ejecutó `node --test tests/security/exam-service-period-gradebook-submission-security.test.js`; resultado informado por Node: Tests 1, Suites 0, Pass 1, Fail 0, Cancelled 0, Skipped 0, Todo 0. El archivo contiene 27 escenarios internos síncronos basados en aserciones; al completar el archivo sin excepción, los 27 escenarios pasaron. No se informó la versión de Node. CI y Apps Script/Sheets real: NOT RUN.
- **Beta:** BETA-EXAM-054 actualizado; permanece Pendiente beta.
- **Alcance:** ampliación exclusiva de cobertura; el backend ya revalidaba RBAC y no requiere cambio productivo. La cobertura local de esta tarea queda completada; TASK-153 / AUD-NG-386 continúa para el inventario EXAM restante.

### 10.213 TASK-153 / AUD-NG-386 — verificar revocación RBAC de closePeriodGradebook bajo ScriptLock (C1.562)
- **Brecha:** closePeriodGradebook valida RBAC e identidad antes del lock y vuelve a validar RBAC, identidad y rol en getAuthorizedPeriodGradebookClosureContext_. La suite cubría denegación inicial e identidad degradada bajo lock, pero no permiso concedido→revocado entre ambas comprobaciones.
- **Cobertura añadida:** el fixture admite una secuencia determinista RBAC; nuevo escenario [true, false] que invoca closePeriodGradebook real. Exige RESOURCE_NOT_AVAILABLE en la segunda comprobación, sin segunda consulta de identidad ni apertura de Sheets, lock adquirido/liberado y CierresPeriodos intacto.
- **Verificación local:** el usuario ejecutó `node --test tests/security/exam-service-period-gradebook-closure-security.test.js`; resultado informado: Tests 1, Pass 1, Fail 0. La suite contiene 21 escenarios internos y el usuario confirmó expresamente `PASS (21/21)`. Versión de Node no informada.
- **Limitaciones:** CI y Apps Script/Sheets real NOT RUN; BETA-EXAM-054 permanece Pendiente beta.
- **Alcance/estado:** cobertura local completada; solo se amplió la prueba, sin cambios en backend productivo, RBAC, roles, scope, asignaciones o persistencia. C1.562 queda verificada y cerrada localmente; TASK-153 / AUD-NG-386 continúa En ejecución para el inventario EXAM restante.


### 10.214 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en reopenPeriodGradebook (C1.564)
- **Brecha confirmada:** el handler realiza preflight RBAC/identidad y revalida el permiso y la identidad bajo ScriptLock. La suite tenía 27 escenarios y un permiso RBAC estático; no modelaba concesión inicial seguida de revocación.
- **Cobertura añadida:** el fixture acepta una secuencia RBAC determinista y un nuevo escenario [true, false] invoca el handler real. Verifica RESOURCE_NOT_AVAILABLE en la segunda comprobación, secuencia `rbac, identity, lock, rbac`, una identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots intactos de CierresPeriodos e HistorialRectificacionesNotas.
- **Alcance:** cambio exclusivo de prueba; el backend ya revalida RBAC antes de abrir Sheets, por lo que no se modificó lógica productiva, roles, permisos, scope ni persistencia.
- **Verificación:** el usuario ejecutó `node --test tests/security/exam-service-period-gradebook-reopen-security.test.js`; resultado informado: Tests 1, Pass 1, Fail 0, con confirmación expresa `PASS (28/28)`. Los 28 escenarios internos completaron, incluido RBAC concedido en preflight y revocado bajo ScriptLock: RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y snapshots de CierresPeriodos e HistorialRectificacionesNotas intactos. Versión de Node no informada. CI y Apps Script/Sheets real: NOT RUN.
- **Estado:** Pendiente.

### 10.215 TASK-153 / AUD-NG-386 — confirmar cierre local de la cobertura de reopenPeriodGradebook (C1.565)
- **Evidencia:** el usuario confirmó `PASS (28/28)` tras ejecutar la suite focalizada con Node. Node informó 1 archivo de prueba aprobado y cero fallos; los 28 escenarios internos terminaron correctamente.
- **Resultado de seguridad:** la revocación RBAC concedido→denegado durante la revalidación bajo ScriptLock se rechaza antes de abrir Sheets; el lock se libera y los snapshots de CierresPeriodos e HistorialRectificacionesNotas permanecen intactos.
- **Cierre:** C1.564 queda Completada en el ámbito local. Versión de Node no informada; CI y Apps Script/Sheets real NOT RUN; BETA-EXAM-054 permanece Pendiente beta. TASK-153 / AUD-NG-386 sigue En ejecución para identificar la siguiente mutación EXAM que requiera cobertura de revocación.

### 10.216 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en bulkApplyGradebookGrades (C1.566)
- **Brecha confirmada:** bulkApplyGradebookGrades utiliza withAuthorizedGradebookSave_ con permiso específico bulkApplyGradebookGrades. El helper valida RBAC en preflight y vuelve a validarlo en getAuthorizedGradebookSaveContext_ bajo ScriptLock antes de abrir Sheets. La suite cubría doble consulta y pérdida de identidad, pero el fixture RBAC era estático y no modelaba revocación entre ambas validaciones.
- **Cobertura añadida:** fixture con secuencia RBAC determinista [true, false] y escenario nuevo que invoca el handler real. Exige RESOURCE_NOT_AVAILABLE en la segunda consulta, una sola consulta de identidad, liberación del lock, cero aperturas de Sheets y snapshot de CalificacionesEstudiantes intacto.
- **Estado:** Pendiente.
- **Alcance:** cambio exclusivo de prueba; el backend ya aplica la revalidación requerida, sin cambios productivos.
- **Verificación:** el usuario confirmó la ejecución de la suite focalizada con `PASS (30/30)`. La suite Node contiene un archivo de prueba aprobado; versión de Node y resumen completo de Node no informados. Los 30 escenarios internos completaron, incluido permiso concedido en preflight y revocado bajo ScriptLock: RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y calificaciones intactas. CI y Apps Script/Sheets real: NOT RUN.


### 10.217 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en reviewPeriodGradebook (C1.568)
- **Brecha confirmada:** `reviewPeriodGradebook` valida `reviewPeriodGradebook` en preflight y vuelve a validar RBAC dentro de `getAuthorizedPeriodGradebookReviewContext_` después de adquirir ScriptLock. La suite dedicada cubría denegación inicial e identidad degradada bajo lock, pero el fixture mantenía RBAC estático y no representaba concesión seguida de revocación.
- **Cobertura añadida:** el fixture admite una secuencia determinista de respuestas RBAC y agrega el caso `[true, false]` invocando el handler real. Exige `RESOURCE_NOT_AVAILABLE` en la segunda comprobación, eventos `[rbac, identity, lock, rbac]`, dos consultas RBAC, una consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets y fila de CierresPeriodos intacta.
- **Alcance:** cambio exclusivo de prueba; el backend ya revalida RBAC bajo lock antes de abrir Sheets. No se modifican permisos, roles, scope, persistencia ni lógica productiva.
- **Verificación:** parseo sintáctico del test modificado PASS. Suite Node focalizada (29 escenarios internos): NOT RUN en esta iteración; pendiente ejecución local. CI 43102931371: paso específico reviewPeriodGradebook PASS (29/29); el workflow global FAIL en security-contract por ReferenceError: withAuthorizedExamCreation_ is not defined, también presente en run 43101929348 anterior a este cambio. Apps Script/Sheets real: NOT RUN. BETA-EXAM-053 permanece Pendiente beta e incorpora el escenario.
- **Estado:** Pendiente.


### 10.218 TASK-153 / AUD-NG-386 — registrar ejecución local reportada de reviewPeriodGradebook (C1.569)
- **Resultado comunicado:** el usuario informa `PASS 28/28` tras ejecutar la suite focalizada `tests/security/exam-service-period-gradebook-review-security.test.js`.
- **Evidencia remota previa:** GitHub Actions run 43102931371 ejecutó el paso específico en Node.js 22.23.4 y reportó `PASS (29/29)`; el workflow global falla posteriormente en un security-contract por el ReferenceError preexistente documentado en C1.568.
- **Reconciliación pendiente:** el archivo en HEAD `f607fb31a3e9ae5f98a2fdbb167e0749b3695727` contiene 29 invocaciones internas a `test()` y su salida está configurada como `PASS (count/29)`. El resultado local 28/28 no coincide con el contador de la versión revisada; falta confirmar que se ejecutó exactamente ese HEAD/archivo. Se registra el resultado del usuario literalmente, sin elevarlo a 29/29 ni inventar un escenario aprobado.
- **Estado:** Pendiente.


### 10.219 TASK-153 / AUD-NG-386 — cubrir revocación RBAC en revalidación anidada de gradeExamSubmission (C1.570)
- **Brecha confirmada:** `withAuthorizedExamSubmissionMutation_` valida permiso en preflight; `getAuthorizedExamSubmissionMutationContext_` vuelve a validarlo después de adquirir ScriptLock y resolver la entrega; luego `getAuthorizedExamMutationContext_` ejecuta una tercera validación RBAC antes de abrir nuevamente Sheets. La suite probaba pérdida de identidad en esa tercera etapa, pero no revocación del permiso.
- **Cobertura añadida:** escenario del handler real `gradeExamSubmission` con secuencia RBAC `[true, true, false]`. Exige `RESOURCE_NOT_AVAILABLE` en la tercera comprobación, dos consultas de identidad (la tercera se evita), lock adquirido/liberado, una sola apertura de Sheets para resolver la entrega, una lectura de entrega y cero escrituras de calificación.
- **Alcance:** solo se amplía `tests/security/exam-service-delete-submission-audit.test.js`; backend productivo, permisos, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-073 incorpora el escenario desplegado.
- **Verificación:** parseo sintáctico PASS; GitHub Actions run 43104257279, Node.js 22.23.4: suite focalizada 29/29 PASS. El usuario sincronizó Codespaces con la rama de trabajo y confirmó `node tests/security/exam-service-delete-submission-audit.test.js`: 29/29 PASS. La captura previa mostró HEAD correcto pero hash de archivo distinto y 28/28; tras `git pull --ff-only` se confirmó el conteo actualizado. El workflow global falla después en `exam-service-security-contract.test.js:449` por ReferenceError `withAuthorizedExamCreation_ is not defined`, fallo preexistente en runs anteriores y no introducido por esta tarea. Apps Script/Sheets real: NOT RUN; corresponde a beta.
- **Estado:** Pendiente.


