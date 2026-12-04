<!-- Plan Maestro original; parte 042/071; offsets Unicode [673279,689754); contenido original contiguo. -->

### 10.165 TASK-153 / AUD-NG-386 — integración CI de contratos de seguridad del banco de preguntas EXAM (C1.513)
- **Hallazgo:** los contratos locales `exam-service-question-bank-security.test.js` y `exam-service-question-bank-read-security.test.js` cubren RBAC, identidad firmada, ownership, aislamiento departamental, filtrado de respuestas y serialización; sin embargo, el workflow `exam-service-security-contract.yml` no los ejecutaba ni reaccionaba a cambios en esos archivos.
- **Corrección:** se agregan ambos contratos a los filtros de rutas de `push` y `pull_request`, y como pasos explícitos del job Node 22. No se modifica la lógica de producción ni los contratos existentes.
- **Verificación local:** validación estructural del YAML por anclas/rutas/steps y parseo sintáctico de ambos scripts Node; ejecución semántica local NOT RUN porque el entorno de edición no tiene checkout/FS del repositorio y no puede resolver GitHub para clonarlo. La ejecución efectiva de ambos contratos queda verificada por el workflow disparado por este commit.
- **Beta:** no aplica; el cambio solo conecta contratos locales existentes y no modifica comportamiento desplegable.
- **Estado:** Pendiente.
- **Siguiente:** continuar el inventario de handlers mutadores EXAM desde las rutas restantes y seleccionar la siguiente brecha demostrable de autorización, identidad o integridad.


### 10.166 TASK-153 / AUD-NG-386 — verificación CI de contratos del banco de preguntas (C1.513)
- **Resultado:** workflow GitHub Actions 43030509930, commit `bd1aeddaa658f8f6eb606eaec8b0cbc5e0b381fd`, conclusión `success`.
- **Evidencia:** los steps `Run question bank mutation security regression` y `Run question bank read security regression` completaron `success`; los contratos EXAM restantes del mismo job también finalizaron correctamente.
- **Distinción de entorno:** ejecución semántica local NOT RUN por falta de checkout; la ejecución real de ambos contratos se verificó en el runner Ubuntu con Node 22. Apps Script/Sheets real NOT RUN; no aplica beta por tratarse de integración de pruebas.
- **Continuidad:** C1.513 queda verificado; TASK-153 / AUD-NG-386 permanece En ejecución por otras rutas mutadoras EXAM.


### 10.167 TASK-153 / AUD-NG-386 — autorización antes del lock en mutaciones de entregas EXAM (C1.514)
- **Hallazgo:** `withAuthorizedExamSubmissionMutation_` adquiría el ScriptLock compartido antes de validar RBAC e identidad. Las acciones `gradeExamSubmission` y `deleteExamSubmission` podían permitir que solicitudes inválidas compitieran por el bloqueo y retrasaran escrituras autorizadas.
- **Corrección:** validar permiso efectivo e identidad firmada antes de solicitar el lock; dentro del lock se conserva la validación completa del contexto (permiso, identidad, examen, propiedad y entrega) para evitar TOCTOU. El lock se libera en `finally`.
- **Pruebas locales:** parseo completo de Code.gs y del contrato actualizado PASS; seis escenarios deterministas del wrapper: denegación RBAC antes del lock, identidad inválida antes del lock, ruta autorizada, revalidación denegada bajo lock, liberación tras excepción de mutación y timeout de lock. Resultado de ejecución local registrado por separado.
- **CI:** workflow GitHub Actions 43031994018 PASS; el step `Run exam submission deletion audit regression` y los demás contratos EXAM finalizaron success.
- **Beta:** Apps Script/Sheets real NOT RUN; no aplica para aprobación local del wrapper aislado.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de mutadores EXAM no cubiertos, sin repetir los wrappers ya endurecidos.


### 10.168 TASK-153 / AUD-NG-386 — autorización previa al lock en manageQuestionBank (C1.515)
- **Hallazgo:** `withAuthorizedQuestionBankMutation_` adquiría ScriptLock antes de validar el permiso `manageQuestionBank` y la identidad firmada; solicitudes directas con rol no autorizado o token inválido competían por el bloqueo compartido.
- **Corrección:** valida RBAC e identidad firmada antes de solicitar el lock. El contexto completo se vuelve a validar dentro del lock, conservando scope departamental, ownership, unicidad y esquema; `finally` conserva la liberación.
- **Pruebas locales:** parseo completo Code.gs y contrato Node PASS; harness focalizado del wrapper exacto 6/6 PASS (RBAC/identidad pre-lock, flujo autorizado/revalidación, rechazo contextual, liberación y timeout).
- **CI:** GitHub Actions workflow 43032803048 PASS; el step `Run question bank mutation security regression` y todos los demás contratos del job `exam-security-contracts` finalizaron success.
- **Beta:** Apps Script/Sheets real NOT RUN; no se necesita despliegue para la validación local del wrapper.
- **Estado:** Pendiente.
- **Siguiente:** verificar CI y continuar el inventario de handlers mutadores EXAM.


### 10.169 TASK-153 / AUD-NG-386 — autorización previa al lock en updateExamStatus, updateExam y deleteExam (C1.516)
- **Hallazgo:** `withAuthorizedExamMutation_` adquiría ScriptLock antes de validar RBAC e identidad firmada, haciendo que solicitudes inválidas compitieran por el lock global.
- **Corrección:** permiso e identidad se validan antes del lock; `getAuthorizedExamMutationContext_` revalida bajo el lock permiso, identidad, scope institucional/departamental, existencia única y ownership. `finally` conserva la liberación.
- **Pruebas locales:** parseo de Code.gs y contrato Node PASS; harness focalizado del wrapper exacto 6/6 PASS (RBAC/identidad pre-lock, flujo autorizado/revalidación, rechazo contextual, liberación y timeout).
- **Contrato completo local:** NOT RUN por ausencia de checkout/runtime local; el contrato está integrado en el workflow EXAM.
- **CI:** workflow GitHub Actions 43035256222 PASS; job `exam-security-contracts` completado con éxito y el step `Run node tests/security/exam-service-security-contract.test.js` finalizó success.
- **Beta:** Apps Script/Sheets real NOT RUN; no requerido para aprobación local del wrapper.
- **Estado:** Pendiente.
- **Siguiente:** verificar CI y continuar el inventario de rutas mutadoras EXAM restantes.


### 10.170 TASK-153 / AUD-NG-386 — autorización previa al lock en saveEvaluationCategory (C1.517)
- **Hallazgo:** `withAuthorizedEvaluationCategoryMutation_` adquiría ScriptLock antes de validar RBAC e identidad firmada.
- **Corrección:** valida `saveEvaluationCategory` e identidad con actor no vacío antes del lock; revalida dentro del lock permiso, identidad, scope, ownership de categoría y esquemas.
- **Pruebas locales:** parseo Code.gs/contrato PASS; harness del wrapper exacto 6/6 PASS; aserciones estáticas de scope/ownership/esquema PASS.
- **Contrato Node completo local:** NOT RUN por ausencia de checkout/runtime local; integrado al workflow EXAM.
- **CI:** workflow GitHub Actions 43035967966 PASS; job `exam-security-contracts` completado con éxito, incluido `Run node tests/security/exam-service-security-contract.test.js`.
- **Beta:** Apps Script/Sheets real NOT RUN; sin cambios de esquema.
- **Estado:** Pendiente.
- **Siguiente:** verificar CI y continuar el inventario de mutaciones EXAM restantes.


### 10.171 TASK-153 / AUD-NG-386 — autorización previa al lock en saveRubric (C1.518)
- **Hallazgo:** `withAuthorizedRubricMutation_` adquiría ScriptLock antes de validar el permiso efectivo `saveRubric` y la identidad firmada; llamadas directas no autorizadas podían competir por el bloqueo compartido.
- **Corrección:** valida RBAC e identidad firmada con actor no vacío antes de solicitar el lock. `getAuthorizedRubricMutationContext_` conserva la revalidación dentro del lock de permiso, identidad, scope departamental, ownership activo único y esquema.
- **Pruebas locales:** harness determinista sobre el wrapper productivo extraído, 7/7 escenarios PASS (RBAC/identidad pre-lock, ruta autorizada con revalidación, denegaciones contextuales, liberación tras excepción y timeout); contrato ampliado con aserciones estáticas y dinámicas. Parseo completo Code.gs y contrato Node: sintaxis PASS; suite dedicada ejecutada en V8 local compatible, 19/19 PASS. Node 22 local NOT RUN; GitHub Actions ejecutó los contratos con Node 22.
- **CI:** GitHub Actions workflow 43037336799 PASS sobre HEAD de código/pruebas `178e901275b84b28a3d6faa887e34d5445f02ced`; job `exam-security-contracts` completado con éxito, incluida la prueba dedicada de rúbricas y los contratos generales EXAM (23 pasos de pruebas SUCCESS).
- **Beta:** Apps Script/Sheets real NOT RUN; sin cambios de esquema.
- **Estado:** Pendiente.
- **Siguiente:** continuar el inventario de wrappers mutadores restantes; el siguiente candidato es `withAuthorizedCompetencyEvaluationMutation_`.


### 10.172 TASK-153 / AUD-NG-386 — autorización previa al lock en saveCompetencyEvaluation (C1.519)
- **Hallazgo:** `withAuthorizedCompetencyEvaluationMutation_` adquiría ScriptLock antes de validar el permiso efectivo `saveCompetencyEvaluation` y la identidad firmada; una invocación directa no autorizada podía competir por el lock.
- **Corrección:** valida RBAC e identidad firmada con `userId` no vacío antes de solicitar ScriptLock; el contexto existente revalida RBAC, identidad, scope, asignación académica, rúbrica y esquema dentro del lock.
- **Pruebas locales:** suite dedicada 24/24 PASS en V8 local compatible; parseo completo de Code.gs y contrato PASS. Incluye denegación pre-lock, identidad incompleta, revalidación contextual, timeout y llamada anidada.
- **CI:** GitHub Actions workflow 43038212516 PASS sobre el commit de implementación `d27b86312ff6d0b0194101c5e35f070a17fa2a96`; job `exam-security-contracts` completado con éxito, incluida la suite dedicada de competency evaluation en Node 22 y los contratos EXAM.
- **Beta:** BETA-EXAM-050 actualizado; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de wrappers mutadores restantes, sin repetir saveRubric ni saveCompetencyEvaluation.


### 10.173 TASK-153 / AUD-NG-386 — autorización previa al lock en saveGradebookGrades y bulkApplyGradebookGrades (C1.520)
- **Hallazgo:** `withAuthorizedGradebookSave_` adquiría ScriptLock antes de validar el permiso efectivo y la identidad firmada. El wrapper es compartido por `saveGradebookGrades` y `bulkApplyGradebookGrades`, por lo que ambas rutas podían competir por el lock con solicitudes no autorizadas.
- **Corrección:** valida el permiso correspondiente a `permissionAction` (o `saveGradebookGrades` por defecto) y la identidad firmada con `userId` no vacío antes del lock; el contexto existente vuelve a validar RBAC, identidad, rol, scope, asignación, roster, cierre y esquema dentro del lock.
- **Pruebas locales:** suite `exam-service-gradebook-save-security.test.js` 27/27 PASS y `exam-service-gradebook-bulk-apply-security.test.js` 28/28 PASS en V8 local compatible; parseo completo de Code.gs y ambas suites PASS. Incluyen orden pre-lock, denegación sin lock/Sheets, identidad inválida o incompleta y revalidación contextual.
- **CI:** GitHub Actions workflow 43043521060 completed / success; job `exam-security-contracts` y steps de gradebook save y bulk apply SUCCESS en Node 22.
- **Beta:** BETA-EXAM-057 y BETA-EXAM-058 ampliados; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador pendiente; no repetir el wrapper compartido de guardado de calificaciones.


### 10.174 TASK-153 / AUD-NG-386 — autorización previa al lock en copyEvaluationSetupBetweenGroups (C1.521)
- **Hallazgo:** `withAuthorizedEvaluationSetupCopy_` solicitaba ScriptLock antes de validar el permiso específico y la identidad firmada del Profesor.
- **Corrección:** preflight RBAC, identidad autorizada, `userId` no vacío y rol Profesor antes del lock; el contexto completo conserva su revalidación dentro del lock, incluyendo scope, asignaciones, ownership, esquema y propiedad de las categorías fuente.
- **Pruebas locales:** suite `exam-service-evaluation-setup-copy-security.test.js` ampliada a 27 escenarios; orden RBAC/identidad antes del lock, denegaciones sin lock/Sheets, revalidación dentro del lock, reentrada concurrente, rollback y controles previos; parseo completo de Code.gs y contrato.
- **CI:** GitHub Actions workflow 43045163554 completed / success; job `exam-security-contracts` y step `Run evaluation setup copy security regression` SUCCESS en Node 22.
- **Beta:** BETA-EXAM-059 ampliado; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador EXAM que adquiera ScriptLock antes de autorización; no repetir este wrapper.


### 10.175 TASK-153 / AUD-NG-386 — autorización previa al lock en closePeriodGradebook (C1.522)
- **Hallazgo:** `withAuthorizedPeriodGradebookClosure_` adquiría ScriptLock antes de validar el permiso `closePeriodGradebook` y la identidad firmada; solicitudes no autorizadas podían competir por el lock compartido.
- **Corrección:** preflight del permiso específico, identidad autorizada con `userId` no vacío y rol permitido antes del lock. El contexto existente conserva la revalidación de RBAC, identidad, rol, scope, asignación, roster, publicación de las cuatro categorías y unicidad del cierre dentro del lock.
- **Pruebas locales:** suite dedicada ampliada a 19 escenarios; orden RBAC/identidad antes del lock, denegación sin lock/Sheets, identidad incompleta/no autorizada/rol no admitido, doble validación bajo lock, cierre positivo, timeout, duplicidad y regresiones previas.
- **CI:** workflow GitHub Actions 43046863190 PASS; job exam-security-contracts completado con éxito; suite dedicada 19/19 PASS en Node 22 y parseo Code.gs PASS.
- **Verificación local:** harness focalizado del wrapper 8/8 PASS.
- **Beta:** BETA-EXAM-065 agregado; Apps Script/Sheets real NOT RUN y permanece Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador pendiente que solicite ScriptLock antes de autorización, sin repetir closePeriodGradebook.


### 10.176 TASK-153 / AUD-NG-386 — autorización previa al lock en submitGradebookForReview (C1.523)
- **Hallazgo:** `withAuthorizedPeriodGradebookSubmission_` adquiría ScriptLock antes de validar `submitGradebookForReview` y la identidad firmada; solicitudes denegadas competían por el lock compartido.
- **Corrección:** preflight del permiso específico, identidad autorizada, `userId` no vacío y rol exacto Profesor antes del lock. El contexto existente conserva la revalidación RBAC/identidad/rol, scope institucional, asignación docente, esquema y existencia de cierres dentro del lock.
- **Cobertura de suite dedicada:** 25 escenarios (23 previos + 2 nuevos); orden RBAC/identidad antes del lock, denegación sin lock/Sheets, identidad inválida/incompleta/rol no admitido, doble validación bajo lock, envío positivo, timeout, asignación no verificada, duplicidad e invariantes existentes.
- **Verificación local focalizada:** harness del wrapper 8/8 PASS; suite dedicada 25/25 PASS en GitHub Actions workflow 43048598007 (Node 22), incluido parseo completo de Code.gs.
- **Beta:** BETA-EXAM-066 agregado; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador pendiente en el flujo de revisión del libro de notas, sin repetir submitGradebookForReview.


### 10.177 TASK-153 / AUD-NG-386 — autorización previa al lock en reviewPeriodGradebook (C1.524)
- **Hallazgo alto:** `withAuthorizedPeriodGradebookReview_` solicitaba ScriptLock antes de validar el permiso `reviewPeriodGradebook` y la identidad firmada; una solicitud no autorizada podía competir por el lock compartido.
- **Política de autorización preservada:** allowlist existente de revisores: Administrador, Desarrollador, Dirección, Director y Secretaría; se exige identidad autorizada y `userId` no vacío. No se amplían roles.
- **Corrección:** preflight RBAC/identidad/rol antes del lock; el contexto existente revalida permiso, identidad, rol, scope institutionWide, cierre único/pendiente y asignación docente dentro del lock.
- **Pruebas:** suite dedicada ampliada a 27 escenarios; harness local focalizado del wrapper 12/12 PASS; workflow GitHub Actions 43051393921 SUCCESS; suite 27/27 PASS en Node 22. No se declara ejecución local de la suite completa (checkout no disponible). Apps Script/Sheets real NOT RUN; BETA-EXAM-053 actualizado.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador EXAM pendiente, una sola operación por iteración.


