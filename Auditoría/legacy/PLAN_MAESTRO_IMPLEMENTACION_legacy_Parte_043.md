<!-- Plan Maestro original; parte 043/071; offsets Unicode [689754,705353); contenido original contiguo. -->

### 10.178 TASK-153 / AUD-NG-386 — autorización previa al lock en reopenPeriodGradebook (C1.525)
- **Hallazgo:** `withAuthorizedPeriodGradebookReopen_` adquiría ScriptLock antes de validar el permiso `reopenPeriodGradebook` y la identidad firmada, permitiendo que solicitudes no autorizadas compitieran por el lock.
- **Política preservada:** allowlist contextual existente: Administrador, Desarrollador, Dirección, Director y Secretaría; identidad autorizada y `userId` no vacío. No se amplían roles ni scopes.
- **Corrección:** preflight RBAC/identidad/rol antes del lock; el contexto existente vuelve a validar RBAC, identidad, rol y scope `institutionWide` bajo lock, junto con integridad del cierre y auditoría.
- **Pruebas:** suite dedicada ampliada de 22 a 26 escenarios; harness local focalizado 10/10 PASS; workflow GitHub Actions 43052136181 SUCCESS y suite 26/26 PASS en Node 22. Apps Script/Sheets real NOT RUN; BETA-EXAM-055 actualizado.
- **Estado:** Pendiente.
- **Siguiente:** inspeccionar el siguiente wrapper mutador EXAM pendiente, una sola operación por iteración.


### 10.179 TASK-153 / AUD-NG-386 — autorización previa al lock en rectifyStudentGrade (C1.526)
- **Hallazgo alto:** `withAuthorizedStudentGradeRectification_` adquiría ScriptLock antes de validar el permiso `rectifyStudentGrade` y la identidad firmada; una solicitud inválida podía competir por el lock global.
- **Política preservada:** allowlist contextual existente: Administrador, Desarrollador, Dirección, Director y Secretaría; identidad autorizada y `userId` no vacío; scope `institutionWide` obligatorio. No se amplían roles ni scopes.
- **Corrección:** preflight RBAC/identidad/rol antes del lock; el contexto existente vuelve a validar permiso, identidad, rol y scope dentro del lock, además de unicidad de calificación, perfil estudiante, esquema y auditoría.
- **Pruebas locales:** harness del wrapper productivo extraído 7/7 PASS; suite dedicada 28/28 PASS en runner JavaScript aislado con shims compatibles; parseo Code.gs y suite PASS. Checkout/Node local no disponible por error DNS al clonar; no se declara suite local nativa Node.
- **CI:** GitHub Actions workflow 43053113842 SUCCESS; job exam-security-contracts SUCCESS; suite dedicada 28/28 PASS en Node 22.
- **Beta:** BETA-EXAM-067 agregado; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** continuar inspección del siguiente wrapper mutador EXAM pendiente, una sola operación por iteración.


### 10.180 TASK-153 / AUD-NG-386 — identidad firmada completa en mutaciones de entregas EXAM (C1.527)
- **Hallazgo alto:** `withAuthorizedExamSubmissionMutation_` ya validaba RBAC e identidad antes de ScriptLock, pero aceptaba un actor firmado con `userId` vacío. El contexto `getAuthorizedExamSubmissionMutationContext_` también aceptaba identidad incompleta antes de abrir Sheets.
- **Corrección:** preflight ahora exige actor autorizado y `userId` no vacío antes del lock; el contexto vuelve a exigir identidad completa antes de abrir la hoja `EntregasExamen`. Se preservan las acciones `gradeExamSubmission` y `deleteExamSubmission`, sus permisos, roles, propiedad de examen/entrega, auditoría y liberación del lock. No se amplían permisos ni roles.
- **Pruebas locales:** parseo de Code.gs y suite PASS; suite dedicada `exam-service-delete-submission-audit.test.js` 26/26 PASS en runner JavaScript aislado con shims. Incluye userId vacío en preflight (sin lock), identidad incompleta al revalidar contexto (con liberación del lock) y aserción de que el contexto valida userId antes de abrir Sheets. Checkout/Node local nativo no disponible por fallo DNS al clonar; no se declara ejecución Node nativa local.
- **CI:** GitHub Actions workflow 43058558651 SUCCESS; job `exam-security-contracts` 130654537657 SUCCESS; suite dedicada 26/26 PASS en Node 22 y demás suites del job SUCCESS.
- **Beta:** Apps Script/Sheets real NOT RUN; no se requiere despliegue para aprobar el control local de identidad.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de mutadores EXAM no cubiertos, una sola operación por iteración.


### 10.181 TASK-153 / AUD-NG-386 — autorización previa al lock en saveStudentRecovery (C1.528)
- **Hallazgo alto:** `withAuthorizedStudentRecoveryMutation_` adquiría ScriptLock antes de validar RBAC, identidad firmada, `userId` y rol; las solicitudes no autorizadas podían competir por el lock compartido.
- **Política preservada:** permiso específico `saveStudentRecovery`; actor firmado autorizado con `userId` no vacío; roles admitidos existentes: Profesor, Administrador, Desarrollador, Dirección, Director y Secretaría. No se amplían permisos ni roles.
- **Corrección:** preflight de RBAC, identidad completa y allowlist antes de solicitar ScriptLock. `getAuthorizedStudentRecoveryMutationContext_` conserva la revalidación bajo lock de RBAC, identidad, rol, scope, perfil del estudiante, asignación docente o scope institucional, cierre del período, esquema e historial de calificaciones/recuperaciones.
- **Pruebas locales:** parseo completo de Code.gs PASS; harness focalizado del wrapper productivo 9/9 PASS (denegación pre-lock, identidad inválida/incompleta, rol no admitido, Profesor y Secretaría permitidos, revalidación contextual, liberación ante error y timeout). Suite dedicada `exam-service-student-recovery-mutation-security.test.js` 16/16 PASS en Node 22 dentro de CI.
- **CI:** GitHub Actions workflow `43059932693` SUCCESS; job `exam-security-contracts` `130659396717` SUCCESS; step de recuperación de notas SUCCESS. Las demás suites del job también SUCCESS.
- **Beta:** BETA-EXAM-068 agregado; Apps Script/Sheets real NOT RUN y permanece Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de wrappers mutadores EXAM no cubiertos, una sola operación por iteración.


### 10.182 TASK-153 / AUD-NG-386 — identidad firmada completa antes del lock en submitExam (C1.529)
- **Hallazgo alto:** `submitExam` validaba RBAC antes de `ScriptLock`, pero no validaba la identidad firmada, el `userId` no vacío ni el rol de estudiante hasta que `submitExamUnlocked_` llamaba `getExamReadContext_` bajo lock. Las solicitudes inválidas podían competir por el bloqueo.
- **Corrección:** preflight interno de permiso `submitExam`, identidad firmada autorizada, `userId` no vacío y rol exacto Estudiante/Alumno antes del lock. El contexto compartido `getExamReadContext_` ahora falla cerrado ante identidad no autorizada o `userId` vacío antes de abrir Sheets, preservando revalidación bajo lock.
- **Compatibilidad:** se mantienen Estudiante y Alumno, el permiso submitExam, la comprobación de asignación/examen, unicidad de preguntas, límite de intentos y persistencia serializada.
- **Pruebas:** suite dedicada `exam-service-submit-mutation-security.test.js` 9/9 PASS en Node 22; incluye RBAC denegado, identidad inválida/incompleta, rol no estudiante, flujo positivo para Estudiante y Alumno, timeout, liberación del lock y rechazo del contexto antes de Sheets. Parseo completo de Code.gs PASS.
- **CI:** workflow `43061156667` SUCCESS; job `exam-security-contracts` `130663778064` SUCCESS; suite específica 9/9 PASS y todas las demás suites del job SUCCESS.
- **Beta:** BETA-EXAM-069 agregado; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de rutas mutadoras EXAM aún no cubiertas, una operación por iteración.

### 10.183 TASK-153 / AUD-NG-386 — identidad firmada completa antes de Sheets en createExam (C1.530)
- **Hallazgo alto:** createExam comprobaba RBAC e identidad autorizada, pero no exigía explícitamente userId firmado no vacío ni authorized === true antes de SpreadsheetApp.openById.
- **Corrección:** falla cerrado si falta actor, authorized no es exactamente true o userId queda vacío tras trim; condición previa a abrir Sheets, consultar scope o adquirir ScriptLock. Se preservan RBAC, scope, ownership y rollback.
- **Verificación local:** parseo completo Code.gs PASS; harness de función productiva extraída 12/12 PASS.
- **Suite Node 22:** exam-service-create-exam-security 12/12 PASS; workflow 43062526177 SUCCESS, job 130668623026 SUCCESS.
- **Beta:** BETA-EXAM-070 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.184 TASK-153 / AUD-NG-386 — identidad firmada completa en manageQuestionBank (C1.531)
- **Hallazgo alto:** manageQuestionBank y su contexto de mutación comprobaban autorización de identidad, pero no exigían userId firmado no vacío. Una identidad incompleta podía alcanzar la mutación y registrar ownership sin atribución válida.
- **Corrección:** el wrapper exige actor presente, authorized === true y userId no vacío antes de ScriptLock; getAuthorizedQuestionBankMutationContext_ repite la validación antes de abrir Sheets, preservando revalidación TOCTOU, RBAC, scope, ownership y rollback.
- **Pruebas locales:** parseo Code.gs PASS; harness de wrappers productivos extraídos 4/4 PASS (userId ausente/blanco, identidad no autorizada y cambio de identidad entre preflight/contexto); suite question-bank ampliada con rechazo pre-lock/pre-Sheets y liberación del lock tras revalidación fallida.
- **CI:** suite dedicada conectada al workflow existente; resultado Node 22 pendiente tras publicar el cambio.
- **Beta:** BETA-EXAM-071 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.185 TASK-153 / AUD-NG-386 — identidad firmada completa en mutaciones generales EXAM (C1.532)
- **Hallazgo alto:** el wrapper compartido withAuthorizedExamMutation_ no rechazaba userId ausente/blanco antes de ScriptLock; getAuthorizedExamMutationContext_ no exigía actor presente, autorización estricta ni userId antes de abrir Sheets.
- **Corrección:** preflight y contexto revalidado exigen actor presente, authorized === true y String(userId || "").trim() no vacío. El contexto sigue ejecutándose bajo lock y falla antes de SpreadsheetApp.openById; el finally libera el lock.
- **Cobertura:** nueva suite tests/security/exam-service-exam-mutation-security.test.js; 12/12 PASS en ejecución aislada con shims; parseo Code.gs PASS; harness de wrappers 11/11 PASS. No se afirma Node 22 nativo.
- **Workflow:** .github/workflows/exam-service-security-contract.yml incluye filtros push/pull_request y step dedicado. Estado de Actions NOT VERIFIED por ausencia de runs/checks accesibles.
- **Beta:** BETA-EXAM-072 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.186 TASK-153 / AUD-NG-386 — identidad firmada completa durante la revalidación de closePeriodGradebook (C1.533)
- **Hallazgo:** getAuthorizedPeriodGradebookClosureContext_ comprobaba !actor.userId, que acepta una cadena de espacios. Tras un preflight válido, un cambio de identidad durante la revalidación bajo lock podía abrir Sheets con userId incompleto y permitir que el cierre institucional registrara una atribución vacía después de trim.
- **Corrección:** el contexto ahora exige actor presente, authorized === true y String(actor.userId || "").trim() no vacío antes de SpreadsheetApp.openById. Se preservan el wrapper, RBAC, roles permitidos, scope, roster, validación de calificaciones, cierre y liberación del lock.
- **Pruebas locales:** parseo Code.gs PASS; suite dedicada de cierre 20/20 PASS en runtime aislado con shims; el caso añadido cambia actor válido por userId de espacios entre preflight y contexto, verifica que Sheets no se abre y que el lock se libera. Wiring al workflow existente PASS.
- **CI:** NOT VERIFIED; el conector no devolvió runs/checks para el commit de prueba. No se afirma ejecución Node 22.
- **Beta:** BETA-EXAM-065 existente ampliado con revalidación TOCTOU de userId en blanco; Pendiente beta. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.187 TASK-153 / AUD-NG-386 — revalidación TOCTOU de identidad en reviewPeriodGradebook (C1.534)
- **Alcance:** cerrar una brecha de cobertura de regresión en la mutación institucional reviewPeriodGradebook; el código productivo ya exige authorized === true y userId no vacío tras trim() en el contexto bajo lock.
- **Cobertura añadida:** el harness entrega identidad válida en preflight y un segundo actor autorizado cuyo userId contiene solo espacios durante la revalidación. La prueba exige rechazo antes de abrir Sheets, ausencia de escritura/cambio de estado y liberación del lock.
- **Verificación local:** suite dedicada ejecutada en runtime V8 aislado con shims de fs/vm/assert: 28/28 PASS; parseo completo de backend/exam-service/Code.gs: PASS. No se afirma Node 22 nativo.
- **Beta:** BETA-EXAM-053 ampliado; permanece Pendiente beta. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.188 TASK-153 / AUD-NG-386 — regresión TOCTOU de identidad en reopenPeriodGradebook (C1.535)
- **Hallazgo:** el contexto bajo lock ya exige actor presente, `authorized === true` y `userId` no vacío tras `trim()` antes de abrir Sheets; la suite dedicada no simulaba el cambio de identidad entre preflight y contexto.
- **Cobertura añadida:** actor válido en preflight y actor autorizado con `userId` solo espacios durante la revalidación. Se verifica rechazo, cero aperturas de Sheets, estado `Cerrado` intacto y liberación del lock.
- **Verificación local:** suite dedicada 27/27 PASS en runtime V8 aislado con shims de `fs`/`vm`/`assert`; parseo completo de `Code.gs` PASS. No se afirma Node 22 nativo.
- **Beta:** BETA-EXAM-055 ampliado; Pendiente beta. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.189 TASK-153 / AUD-NG-386 — alinear fixture de contrato EXAM con identidad firmada completa (C1.536)
- **Hallazgo CI:** workflow 43069165961 ejecutó satisfactoriamente las suites específicas, incluida reopenPeriodGradebook 27/27, pero falló en `exam-service-security-contract.test.js:85`: el mock de identidad de `withAuthorizedExamMutation_` no incluía `userId`, y el wrapper rechaza correctamente esa identidad incompleta antes de ejecutar la mutación. La fixture estaba desactualizada respecto al contrato reforzado en C1.532.
- **Cambio:** el mock devuelve `userId: actor-1`, como las fixtures de las demás rutas del mismo archivo. No se debilita la validación productiva ni se altera autorización.
- **Verificación local:** parseo del archivo de prueba PASS; parseo completo Code.gs PASS. Ejecución Node 22/CI pendiente tras el commit.
- **Estado:** corrección de fixture; pendiente CI.


### 10.190 TASK-153 / AUD-NG-386 — cubrir pérdida de userId en revalidación TOCTOU de mutaciones generales EXAM (C1.537)
- **Hallazgo de cobertura:** el contrato de `withAuthorizedExamMutation_` simulaba una identidad denegada en la segunda validación, pero no el caso más específico de actor aún autorizado con `userId` vacío/solo espacios después de adquirir `ScriptLock`.
- **Contrato productivo verificado:** `getAuthorizedExamMutationContext_` exige `authorized === true` y `userId` no vacío tras `trim()` antes de `SpreadsheetApp.openById`; no se detectó defecto productivo en esta ruta.
- **Cambio:** el test ahora alterna identidad válida en preflight y actor autorizado con `userId` compuesto por espacios en contexto; verifica rechazo antes de mutar, liberación del lock y el orden de identidad/contexto. Se añade aserción estática de la comprobación previa a Sheets.
- **Verificación local:** parseo V8 de Code.gs y del contrato PASS; harness V8 focalizado de la ruta TOCTOU PASS. Node 22/CI sobre el nuevo commit pendiente.
- **Beta:** BETA-EXAM-072 ya contempla la pérdida de userId bajo lock; permanece Pendiente beta. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


