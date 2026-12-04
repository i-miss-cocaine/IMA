<!-- Plan Maestro original; parte 046/071; offsets Unicode [738458,754481); contenido original contiguo. -->

### 10.220 TASK-153 / AUD-NG-386 — cubrir revocación RBAC anidada en deleteExamSubmission (C1.571)
- **Brecha confirmada:** `deleteExamSubmission` usa `withAuthorizedExamSubmissionMutation_`: RBAC/identidad se validan en preflight, vuelven a validarse al resolver la entrega bajo ScriptLock y `getAuthorizedExamMutationContext_` ejecuta una tercera validación RBAC/identidad antes de abrir Sheets de nuevo. La suite cubría identidad degradada en la tercera etapa, pero no revocación RBAC allí.
- **Cobertura añadida:** escenario del handler real con RBAC `[true, true, false]`. Exige `RESOURCE_NOT_AVAILABLE` en la tercera comprobación, dos identidades, lock adquirido/liberado, una sola apertura de Sheets y una sola lectura de entrega; no elimina la fila, no crea/consulta historial de auditoría ni escribe.
- **Alcance:** ampliación exclusiva de `tests/security/exam-service-delete-submission-audit.test.js`; backend productivo, RBAC, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-073 incorpora el escenario desplegado.
- **Verificación:** usuario confirma ejecución local focalizada 30/30 PASS en Codespaces sincronizado. GitHub Actions run 43105983033: paso `Run exam submission deletion audit regression` PASS 30/30 en Node.js 22.23.4. El workflow global falla después en `exam-service-security-contract.test.js` por `ReferenceError: withAuthorizedExamCreation_ is not defined`, fallo preexistente documentado en iteraciones anteriores. Apps Script/Sheets real: NOT RUN, reservado a beta.
- **Estado:** Pendiente.


### 10.221 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en updateExam (C1.572)
- **Brecha confirmada:** `updateExam` utiliza `withAuthorizedExamMutation_`, que valida RBAC antes del lock y vuelve a comprobarlo en `getAuthorizedExamMutationContext_` dentro del lock. La suite ya cubría identidad incompleta en la revalidación contextual, pero no permiso concedido→revocado.
- **Cobertura añadida:** escenario del handler real con RBAC `[true, false]`, solicitando cambios en varios campos. Exige `RESOURCE_NOT_AVAILABLE`, dos llamadas RBAC, solo una identidad (la revocación detiene el flujo antes de la identidad contextual), lock adquirido/liberado, cero aperturas Sheets, cero escrituras y fila completa de Examenes intacta.
- **Alcance:** solo se amplía `tests/security/exam-service-exam-mutation-security.test.js`; backend productivo, permisos, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-076 incorpora el caso de revocación.
- **Verificación:** el usuario confirma ejecución en Codespaces mediante `node tests/security/exam-service-exam-mutation-security.test.js`: **17/17 PASS**. El archivo en HEAD contiene 17 escenarios y salida /17. CI: NOT RUN en esta iteración. Apps Script/Sheets real: NOT RUN, reservado a beta (BETA-EXAM-076).
- **Estado:** Pendiente.


### 10.222 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en deleteExam (C1.573)
- **Brecha confirmada:** `deleteExam` usa `withAuthorizedExamMutation_`; la suite cubría pérdida de identidad durante la revalidación bajo lock, pero no permiso concedido en preflight y revocado en la comprobación RBAC contextual.
- **Cobertura añadida:** escenario del handler real con RBAC `[true, false]`. Exige `RESOURCE_NOT_AVAILABLE`, dos comprobaciones RBAC, una sola consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets, cero escrituras/bajas y snapshots completos de Examenes y ResourceOwnership intactos.
- **Alcance:** solo se amplía `tests/security/exam-service-exam-mutation-security.test.js`; backend productivo, permisos, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-074 incorpora la variante de revocación.
- **Verificación aislada:** suite ejecutada en V8 con shims compatibles para assert/fs/path/vm: **18/18 PASS**; parseo de Code.gs y del archivo de prueba PASS. Node 22/Codespaces y CI quedan pendientes de ejecución/verificación posterior al commit. Apps Script/Sheets real: NOT RUN, reservado a beta.
- **Estado:** Pendiente.



### 10.223 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en manageQuestionBank (C1.574)
- **Brecha confirmada:** `manageQuestionBank` valida RBAC en preflight y `getAuthorizedQuestionBankMutationContext_` vuelve a validarlo al entrar en el contexto bajo ScriptLock. La suite cubría identidad incompleta durante esa revalidación, pero no permiso concedido→revocado.
- **Cobertura añadida:** escenario del handler real con RBAC `[true, false]`. Exige `RESOURCE_NOT_AVAILABLE`, dos comprobaciones RBAC, una sola consulta de identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots completos de BancoPreguntas y ResourceOwnership intactos.
- **Alcance:** solo se amplía `tests/security/exam-service-question-bank-security.test.js`; backend productivo, RBAC, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-079 incorpora el escenario desplegado.
- **Verificación:** GitHub Actions run **43108253372**, Node.js 22.23.4: paso `Run question bank mutation security regression` SUCCESS; la suite completa del job falla después en `exam-service-security-contract.test.js` por `ReferenceError: withAuthorizedExamCreation_ is not defined`, fallo preexistente reproducido en ejecuciones anteriores. El paso focalizado de question bank pasó y ejecutó todas las aserciones, incluida la revocación RBAC. Apps Script/Sheets real NOT RUN, reservado a beta.
- **Estado:** Pendiente.


### 10.224 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en saveStudentRecovery (C1.575)
- **Brecha confirmada:** `withAuthorizedStudentRecoveryMutation_` ejecuta RBAC en preflight y `getAuthorizedStudentRecoveryMutationContext_` vuelve a validar el permiso dentro del lock. La suite cubría identidad incompleta bajo lock, pero no permiso concedido→revocado.
- **Cobertura añadida:** escenario del handler real con permisos `[true, false]`; exige `RESOURCE_NOT_AVAILABLE`, dos validaciones RBAC, una sola identidad, lock adquirido/liberado, cero apertura de Sheets y snapshots completos de todas las hojas sintéticas intactos.
- **Alcance:** solo se amplía `tests/security/exam-service-student-recovery-mutation-security.test.js`; backend productivo, RBAC, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-080 registra la variante desplegada.
- **Verificación local:** parseo de backend y suite PASS; ejecución aislada V8 con shims compatibles **18/18 PASS**. GitHub Actions run **43109446831**: paso `Run student recovery mutation security regression` SUCCESS; el workflow global falla después en `exam-service-security-contract.test.js:449` por `ReferenceError: withAuthorizedExamCreation_ is not defined`, fallo preexistente y fuera del alcance de C1.575. Apps Script/Sheets real NOT RUN, reservado a beta.
- **Estado:** Pendiente.


### 10.225 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en copyEvaluationSetupBetweenGroups (C1.576)
- **Brecha confirmada:** `withAuthorizedEvaluationSetupCopy_` realiza RBAC en preflight y `getAuthorizedEvaluationSetupCopyContext_` vuelve a validar el permiso bajo lock. La suite verificaba revalidación de identidad, pero el fixture RBAC devolvía siempre el mismo resultado y no cubría permiso concedido→revocado.
- **Cobertura añadida:** secuencia RBAC `[true, false]` en el handler real; exige `RESOURCE_NOT_AVAILABLE`, dos llamadas RBAC, una identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshots de CategoriasEvaluacion/ResourceOwnership intactos.
- **Alcance:** fixture y prueba en `tests/security/exam-service-evaluation-setup-copy-security.test.js`; backend productivo, permisos, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-081 registra la comprobación desplegada.
- **Verificación local:** parseo del backend y suite PASS; V8 aislado con shims compatibles **29/29 escenarios PASS**. CI focalizado pendiente de ejecución/observación. Apps Script/Sheets real NOT RUN, reservado a beta.
- **Estado:** Pendiente.


### 10.226 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en saveRubric (C1.577)
- **Brecha confirmada:** `withAuthorizedRubricMutation_` valida RBAC en preflight y `getAuthorizedRubricMutationContext_` vuelve a validar el permiso bajo lock. La suite probaba denegación contextual fija e identidad incompleta, pero no permiso concedido→revocado.
- **Cobertura añadida:** fixture con secuencia RBAC y caso `[true, false]` sobre el handler real; exige `RESOURCE_NOT_AVAILABLE`, dos validaciones RBAC, una identidad, lock adquirido/liberado, cero aperturas de Sheets, cero escrituras y snapshots completos de RubricasEvaluacion/ResourceOwnership intactos.
- **Alcance:** únicamente fixture/prueba en `tests/security/exam-service-save-rubric-security.test.js`; backend productivo, roles, permisos, scope, ownership y persistencia sin cambios. BETA-EXAM-082 registra la comprobación desplegada.
- **Verificación:** parseo de backend y suite PASS; V8 aislado con shims compatibles **21/21 PASS**. GitHub Actions run **43110460170**, paso `Run rubric mutation security regression` SUCCESS; el workflow global falla después en `exam-service-security-contract.test.js:449` por `ReferenceError: withAuthorizedExamCreation_ is not defined`, fallo preexistente y ajeno a C1.577. Apps Script/Sheets real NOT RUN, reservado a beta.
- **Estado:** Pendiente.


### 10.227 TASK-153 / AUD-NG-386 — reparar fixture de creación de exámenes en el contrato general (C1.578)
- **Hallazgo:** el workflow general repetía un fallo en `tests/security/exam-service-security-contract.test.js:449`: `ReferenceError: withAuthorizedExamCreation_ is not defined`. El fixture `makeCreationRuntime` extraía `createExam` y sus validadores, pero omitía el wrapper real y el worker `createExamUnlocked_`; por ello no ejecutaba la ruta protegida que la prueba pretendía verificar.
- **Corrección:** el fixture incorpora `withAuthorizedExamCreation_` y `createExamUnlocked_` en el conjunto de funciones cargadas en el runtime aislado. No se modifica backend productivo, matriz RBAC, identidad, ownership, scope ni persistencia.
- **Verificación local:** parseo de `backend/exam-service/Code.gs` y ejecución completa del contrato general en V8 aislado con shims compatibles: PASS; todas las aserciones completaron, incluida denegación RBAC directa, creación autorizada, aislamiento de departamento y rollback. La ejecución Node 22/CI posterior al commit queda pendiente de observar.
- **Estado:** Pendiente.


#### Addendum CI — C1.578
- GitHub Actions run **43111399591**, commit `aaf068438b2cd3cd24bcb2bafbc50105139c1054`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El job `exam-security-contracts` terminó SUCCESS. Pasaron todos los pasos: suites focalizadas de rúbricas, evaluaciones, recuperaciones, mutaciones EXAM, entregas, libro de calificaciones, banco de preguntas, creación de exámenes, purge de caché, validación de notas, contrato general, acceso departamental y endpoints de lectura.
- La prueba `exam-service-security-contract.test.js` pasó; desapareció el ReferenceError `withAuthorizedExamCreation_ is not defined`. No se reprodujo el fallo global previo.
- **Estado:** Pendiente.


### 10.228 TASK-153 / AUD-NG-386 — cubrir revocación RBAC bajo ScriptLock en saveGradebookGrades (C1.579)
- **Brecha confirmada:** `withAuthorizedGradebookSave_` valida RBAC en preflight y `getAuthorizedGradebookSaveContext_` vuelve a comprobarlo bajo ScriptLock. El contrato `exam-service-gradebook-save-security.test.js` cubría identidad degradada bajo lock, pero el fixture siempre devolvía un permiso fijo y no verificaba la transición concedido→revocado.
- **Cobertura añadida:** fixture RBAC secuencial y escenario `[true, false]` en `saveGradebookGrades`; exige `RESOURCE_NOT_AVAILABLE`, una sola consulta de identidad (la segunda comprobación RBAC detiene el flujo), lock adquirido/liberado, cero apertura de Sheets y snapshot íntegro de CalificacionesEstudiantes.
- **Alcance:** solo prueba/fixture; backend productivo, RBAC, identidad, scope, asignaciones, ownership y persistencia sin cambios. BETA-EXAM-083 registra el escenario desplegado.
- **Verificación local:** parseo de Code.gs y del contrato PASS; ejecución completa aislada del contrato con shims compatibles: **29/29 PASS**. CI Node.js 22 pendiente de ejecución/observación tras commit. Apps Script/Sheets real NOT RUN, reservado a beta.
- **Estado:** Pendiente.


#### Addendum CI — C1.579
- GitHub Actions run **43112000769**, commit `6ac57d1f0dd1d401aac225bb41cce53cb280c90e`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- Job `exam-security-contracts`: SUCCESS. El paso `Run gradebook save security regression` terminó SUCCESS; también pasaron los demás contratos de seguridad EXAM, el contrato general, acceso departamental y endpoints de lectura.
- La prueba ampliada `exam-service-gradebook-save-security.test.js` pasó en CI con el escenario de revocación RBAC bajo lock.
- C1.579 Completada en verificación local y CI. BETA-EXAM-083 continúa Pendiente beta.


### 10.229 TASK-153 / AUD-NG-386 — concurrencia reentrante en bulkApplyGradebookGrades (C1.580)
- **Brecha confirmada:** `bulkApplyGradebookGrades` usa `withAuthorizedGradebookSave_` y ScriptLock, pero el contrato específico cubría timeout, autorización y persistencia sin simular una segunda solicitud reentrante mientras la primera mantenía el lock durante `setValues`.
- **Cobertura añadida:** hook de escritura sintético que invoca una segunda aplicación masiva dentro de la sección crítica de la primera. La segunda solicitud debe fallar con `GRADEBOOK_SAVE_LOCK_TIMEOUT`; la primera completa una sola escritura y un solo alta, no abre Sheets por segunda vez y libera el lock.
- **Alcance:** solo fixture/prueba en `tests/security/exam-service-gradebook-bulk-apply-security.test.js); backend productivo, permisos, identidad, scope y persistencia sin cambios. BETA-EXAM-057 actualizado.
- **Verificación local:** parseo de `backend/exam-service/Code.gs` y del contrato PASS; ejecución completa aislada V8 con shims compatibles **31/31 PASS**, incluido el escenario de contención reentrante. CI Node.js 22 pendiente de ejecución/observación tras commit. Apps Script/Sheets real NOT RUN; la simultaneidad de infraestructura desplegada sigue Pendiente beta.
- **Estado:** Pendiente.


### 10.230 TASK-153 / AUD-NG-386 — concurrencia durante auditoría en reopenPeriodGradebook (C1.581)
- **Brecha confirmada:** `reopenPeriodGradebook` protege con ScriptLock una transición en `CierresPeriodos` seguida por `appendRow` en `HistorialRectificacionesNotas`. El contrato cubría reentrada en apertura de Sheets, validaciones y rollback por fallo de auditoría, pero no reentraba durante el append de la fila de auditoría.
- **Cobertura añadida:** hook sintético en `mkSheet.appendRow` y escenario de reentrada al handler real mientras el cierre ya está marcado `Reabierto`. La solicitud anidada debe recibir `GRADEBOOK_REOPEN_LOCK_TIMEOUT`; la exterior conserva éxito, deja exactamente una fila de auditoría y libera ScriptLock.
- **Alcance:** fixture/prueba en `tests/security/exam-service-period-gradebook-reopen-security.test.js`; backend productivo sin cambios. BETA-EXAM-055 actualizado.
- **Verificación local:** parseo de `backend/exam-service/Code.gs` y del contrato PASS; suite completa aislada V8 con shims compatibles **29/29 PASS**. CI Node.js 22 pendiente de observación tras commit. Apps Script/Sheets real NOT RUN; concurrencia desplegada continúa Pendiente beta.
- **Estado:** Pendiente.


#### Addendum CI — C1.581
- GitHub Actions run **43113608977**, commit `decee670a4aee56207986c8e3a29ab6772c1f102`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- Job `exam-security-contracts`: SUCCESS; paso `Run period gradebook reopen security regression`: SUCCESS; no hubo pasos fallidos.
- C1.581 Completada en verificación local y CI. BETA-EXAM-055 permanece Pendiente beta para validación de Apps Script/Sheets real.


