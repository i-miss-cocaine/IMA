<!-- Plan Maestro original; parte 044/071; offsets Unicode [705353,722074); contenido original contiguo. -->

### 10.191 TASK-153 / AUD-NG-386 — cubrir revalidación anidada de identidad en mutaciones de entregas EXAM (C1.538)
- **Hallazgo de cobertura:** la suite dedicada verificaba identidad incompleta en el contexto de entrega, pero no ejercitaba la revalidación anidada de `getAuthorizedExamMutationContext_` después de resolver `entregaId → examId`. El harness anterior simulaba el contexto de forma aislada.
- **Contrato productivo verificado:** `withAuthorizedExamSubmissionMutation_` mantiene RBAC/identidad antes de ScriptLock y libera el lock en `finally`; el contexto de entrega resuelve el examen y la revalidación anidada vuelve a exigir permiso e identidad antes de abrir una segunda hoja. No se detectó bypass ni mutación tras la denegación.
- **Cambio:** la suite dedicada ejecuta el handler real `gradeExamSubmission`, wrapper y ambos contextos con identidad sintética válida en preflight/contexto de entrega y `userId` en blanco en el contexto anidado. Comprueba una sola apertura/lectura necesaria para resolver la entrega, cero escrituras y liberación del lock.
- **Verificación local:** parseo V8 de Code.gs y del test PASS; harness V8 aislado de la ruta anidada PASS (3 verificaciones de identidad, RESOURCE_NOT_AVAILABLE, 1 apertura/lectura, 0 escrituras, lock liberado). Suite Node 22/CI sobre el nuevo commit pendiente.
- **Beta:** BETA-EXAM-073 agregado para confirmar el mismo escenario en gradeExamSubmission/deleteExamSubmission sobre Apps Script/Sheets desplegado; Pendiente beta.
- **Estado:** Pendiente.


### 10.192 TASK-153 / AUD-NG-386 — cubrir revalidación anidada de identidad en deleteExamSubmission (C1.539)
- **Hallazgo de cobertura:** C1.538 cubrió la revalidación anidada para gradeExamSubmission, pero la misma ruta compartida no tenía una prueba de extremo a extremo local para deleteExamSubmission y su efecto de auditoría.
- **Cambio:** la suite ejecuta deleteExamSubmission, withAuthorizedExamSubmissionMutation_, getAuthorizedExamSubmissionMutationContext_ y getAuthorizedExamMutationContext_ reales. La identidad es válida en preflight y contexto de entrega y pierde userId en la tercera validación.
- **Contrato comprobado:** RESOURCE_NOT_AVAILABLE; una sola apertura y lectura de EntregasExamen para resolver examId; cero deleteRow, ninguna creación/acceso/escritura de HistorialEliminacionesEntregasExamen y liberación del ScriptLock.
- **Verificación local:** suite dedicada 28/28 PASS en V8 aislado con shims fs/vm/assert; parseo V8 de Code.gs y test PASS. Node 22 nativo/CI posterior NOT RUN; Apps Script/Sheets real NOT RUN.
- **Beta:** BETA-EXAM-073 ya incluye deleteExamSubmission y permanece Pendiente beta.
- **Estado:** Pendiente.


### 10.193 TASK-153 / AUD-NG-386 — ejecutar deleteExam real ante pérdida de identidad bajo lock (C1.540)
- **Hallazgo de cobertura:** la suite general verificaba que el wrapper rechaza una identidad incompleta bajo lock, pero su callback era sintético. No ejecutaba el handler deleteExam ni comprobaba el invariante de baja lógica y ResourceOwnership.
- **Cambio:** se agrega escenario que ejecuta deleteExam, deleteExamUnlocked_, withAuthorizedExamMutation_, getAuthorizedExamMutationContext_ y assertExamResourceOwnershipForScope_ reales. Actor válido en preflight; actor autorizado con userId de espacios en la revalidación contextual.
- **Contrato comprobado:** RESOURCE_NOT_AVAILABLE tras dos verificaciones RBAC/identidad; lock adquirido y liberado; cero aperturas de Sheets, cero escrituras/borrados; filas de Examenes y ResourceOwnership permanecen idénticas y ownership ACTIVE.
- **Verificación local:** suite específica 13/13 PASS en V8 aislado con shims; parseo V8 de Code.gs y test PASS. Node 22 nativo/CI NOT RUN; Apps Script/Sheets real NOT RUN.
- **Beta:** BETA-EXAM-074 añadido para validar deleteExam en entorno desplegado; Pendiente beta.
- **Estado:** Pendiente.


### 10.194 TASK-153 / AUD-NG-386 — ejecutar updateExamStatus real ante pérdida de identidad bajo lock (C1.541)
- **Hallazgo de cobertura:** la suite cubría el wrapper genérico y deleteExam real, pero no ejercitaba el handler updateExamStatus ni verificaba que la denegación protegiera la columna Estado del examen.
- **Cambio:** escenario que ejecuta assertExamResourceOwnershipForScope_, getAuthorizedExamMutationContext_, withAuthorizedExamMutation_, updateExamStatusUnlocked_ y updateExamStatus reales. Identidad válida en preflight; userId de espacios en la revalidación contextual bajo lock.
- **Contrato comprobado:** RESOURCE_NOT_AVAILABLE; dos verificaciones RBAC/identidad; lock adquirido y liberado; cero aperturas de Sheets, cero escrituras; snapshot de Examenes intacto y Estado permanece Inactivo.
- **Verificación local:** suite exam-service-exam-mutation-security 14/14 PASS en V8 aislado con shims fs/vm/assert; parseo V8 de Code.gs y test PASS. Node 22 nativo/CI NOT RUN.
- **Beta:** BETA-EXAM-075 agregado para validar el rechazo y la conservación de Estado en Apps Script/Sheets desplegado; Pendiente beta.
- **Estado:** Pendiente.



### 10.195 TASK-153 / AUD-NG-386 — ejecutar updateExam real ante pérdida de identidad bajo lock (C1.542)
- **Hallazgo de cobertura:** C1.541 cubrió updateExamStatus, pero updateExam aún no tenía una prueba que ejecutara el handler real y comprobara que la revalidación de identidad protegiera todos los campos de la fila del examen.
- **Cambio:** escenario que ejecuta assertExamResourceOwnershipForScope_, getAuthorizedExamMutationContext_, withAuthorizedExamMutation_, updateExamUnlocked_ y updateExam reales. Identidad válida en preflight; userId de espacios en el contexto bajo lock.
- **Contrato comprobado:** RESOURCE_NOT_AVAILABLE; dos verificaciones RBAC/identidad; lock adquirido y liberado; cero aperturas de Sheets y escrituras; snapshot completo de Examenes intacto pese a solicitar cambios en título, asignatura, grado, sección, fecha límite, tiempo y parcial.
- **Verificación local:** suite exam-service-exam-mutation-security 15/15 PASS en V8 aislado con shims fs/vm/assert; parseo V8 de Code.gs y test PASS. Node 22 nativo/CI NOT RUN.
- **Beta:** BETA-EXAM-076 agregado para validar el rechazo y conservación integral de la fila en Apps Script/Sheets desplegado; Pendiente beta.
- **Estado:** Pendiente.

### 10.196 TASK-153 / AUD-NG-386 — ejecutar saveGradebookGrades real ante pérdida de identidad bajo lock (C1.543)
- **Hallazgo de cobertura:** la suite verificaba dos llamadas de identidad, pero usaba el mismo actor estable; no demostraba que el handler rechazara la pérdida de userId entre preflight y contexto bajo lock ni que preservara las notas.
- **Estado:** Pendiente.

### 10.197 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en bulkApplyGradebookGrades bajo lock (C1.544; cierre C1.545)
- **Hallazgo:** la suite del handler bulkApplyGradebookGrades comprobaba la doble verificación de identidad, pero usaba una identidad estable; no cubría pérdida de userId entre preflight y revalidación dentro del lock.
- **Cambio:** se añadió un escenario a la suite dedicada con identidad válida en preflight y userId compuesto por espacios en la segunda verificación; exige rechazo, liberación del lock, cero aperturas de Sheets y snapshot íntegro de CalificacionesEstudiantes.
- **Verificación local de cierre (C1.545):** parseo V8 de Code.gs y suite PASS; suite completa 29/29 PASS en aislamiento V8 con shims assert/fs/path/vm. El escenario confirma RESOURCE_NOT_AVAILABLE, dos verificaciones de identidad, lock liberado, cero aperturas de Sheets y calificaciones intactas.
- **No ejecutado:** Node 22 nativo/CI y Apps Script/Sheets real. BETA-EXAM-057 permanece Pendiente beta.
- **Estado:** Pendiente.


### 10.198 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en saveEvaluationCategory bajo lock (C1.546)
- **Hallazgo:** la mutación saveEvaluationCategory ya revalidaba permiso e identidad dentro de ScriptLock, pero la suite no ejercitaba el handler real con userId válido en preflight y vacío/espacios en la segunda validación.
- **Cambio:** fixture con secuencia de identidades y prueba de regresión que exige RESOURCE_NOT_AVAILABLE, dos verificaciones, lock liberado, cero aperturas de Sheets y snapshots intactos de CategoriasEvaluacion y ResourceOwnership. Se corrigió además el extractor de funciones de la suite para procesar correctamente escapes y comentarios.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 18/18 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **Beta:** BETA-EXAM-049 ampliado con el escenario; permanece Pendiente beta. Node 22 nativo/CI y Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.199 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en rectifyStudentGrade bajo lock (C1.547)
- **Hallazgo:** rectifyStudentGrade revalida permiso, identidad, rol, scope y registros bajo ScriptLock, pero la suite no ejercitaba pérdida de userId entre preflight y contexto protegido.
- **Cambio:** fixture con secuencia de identidades y escenario de regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y calificación/historial intactos. BETA-EXAM-067 actualizado.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 29/29 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **CI histórico:** workflow 43053113842 ejecutó 28/28 PASS antes de añadir el escenario. Node 22/CI para la suite actual NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.200 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en saveRubric bajo lock (C1.548)
- **Hallazgo:** saveRubric ya revalidaba permiso e identidad bajo ScriptLock, pero la suite no cubría el caso de userId válido en preflight y vacío/espacios en el contexto protegido.
- **Cambio:** fixture con secuencia de identidades y prueba de regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y rúbricas/ownership intactos. Se creó BETA-EXAM-077 para la validación desplegada.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 20/20 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **Node 22/CI para la suite actual:** NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.201 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en saveStudentRecovery bajo lock (C1.549)
- **Hallazgo:** saveStudentRecovery ya revalidaba permiso, identidad y rol dentro de ScriptLock, pero la suite no cubría userId válido en preflight y vacío/espacios en el contexto protegido.
- **Cambio:** fixture con secuencia de identidades y regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y snapshots de hojas intactos. BETA-EXAM-068 ampliado.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 17/17 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **Node 22/CI para la suite actual:** NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.202 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en saveCompetencyEvaluation bajo lock (C1.550)
- **Hallazgo:** saveCompetencyEvaluation ya revalidaba RBAC e identidad bajo ScriptLock, pero la suite no cubría userId válido en preflight y vacío/espacios en el contexto protegido.
- **Cambio:** fixture con secuencia de identidades y regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y evaluación/ownership intactos. BETA-EXAM-050 ampliado.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 25/25 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **Node 22/CI para la suite actual:** NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.203 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en submitGradebookForReview bajo lock (C1.551)
- **Hallazgo:** submitGradebookForReview revalidaba identidad bajo ScriptLock, pero la suite no cubría userId válido en preflight y vacío/espacios en la segunda validación.
- **Cambio:** fixture con secuencia de identidades y regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y CierresPeriodos intacto. BETA-EXAM-054 ampliado.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 26/26 PASS en aislamiento V8 con shims assert/fs/path/vm.
- **Node 22/CI para la suite actual:** NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.204 TASK-153 / AUD-NG-386 — cubrir pérdida de identidad en copyEvaluationSetupBetweenGroups bajo lock (C1.552)
- **Hallazgo:** copyEvaluationSetupBetweenGroups revalidaba identidad bajo ScriptLock, pero no había caso de userId válido en preflight y vacío/espacios en la segunda comprobación.
- **Cambio:** fixture con secuencia de identidades y regresión que exige RESOURCE_NOT_AVAILABLE, lock liberado, cero aperturas de Sheets y snapshots de CategoriasEvaluacion/ResourceOwnership intactos. BETA-EXAM-059 ampliado.
- **Verificación local:** parseo V8 de Code.gs y suite PASS; suite completa 28 escenarios PASS en aislamiento V8 con shims.
- **Node 22/CI de esta revisión:** NOT RUN. El workflow 43045163554 SUCCESS es de una revisión anterior. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.205 TASK-153 / AUD-NG-386 — revalidar RBAC e identidad de createExam bajo ScriptLock (C1.553)
- **Hallazgo:** createExam comprobaba RBAC e identidad antes de adquirir ScriptLock, pero no repetía ambas comprobaciones dentro del lock; scope/departamento y acceso a Sheets también se resolvían antes de proteger la mutación. Una revocación de permiso o pérdida de userId entre ambas fases no tenía cobertura.
- **Cambio:** createExam ahora ejecuta preflight RBAC/identidad, adquiere el lock compartido, revalida RBAC/identidad y solo entonces abre Sheets y resuelve scope/departamento. La persistencia y el rollback de examen, ownership y preguntas permanecen dentro de la sección protegida. Se amplió la suite dedicada con escenarios de pérdida de identidad y revocación RBAC bajo lock; BETA-EXAM-060 documenta la validación desplegada.
- **Verificación local:** parseo V8 de Code.gs y suite: PASS; suite dedicada 14/14 PASS en V8 aislada con shims. Node 22/CI para este commit NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.206 TASK-153 / AUD-NG-386 — revalidar RBAC e identidad de submitExam bajo ScriptLock (C1.554)
- **Hallazgo:** submitExam comprobaba permiso e identidad firmada antes de adquirir ScriptLock, pero después de esperar el lock ejecutaba submitExamUnlocked_ sin repetir RBAC ni identidad en el wrapper. La revalidación contextual interna comprobaba identidad, pero no cubría la revocación del permiso dinámico/estático durante la espera.
- **Cambio:** submitExam conserva el preflight para rechazar solicitudes inválidas sin competir por el lock; después de adquirirlo vuelve a ejecutar validateRolePermission y getVerifiedExamIdentity_, exigiendo actor autorizado, userId no vacío y rol Estudiante/Alumno antes de invocar la mutación. No se cambian roles, permisos, asignaciones, scope ni reglas de intentos.
- **Verificación local:** parseo V8 de Code.gs y suite de seguridad submitExam: PASS; 11/11 escenarios en runtime V8 aislado, incluidos RBAC revocado e identidad degradada bajo lock, liberación del lock y timeout. Node 22/CI para este cambio NOT RUN. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.207 TASK-153 / AUD-NG-386 — ejecutar y cerrar cobertura de saveGradebookGrades ante pérdida de identidad bajo lock (C1.555)
- **Contexto pendiente:** C1.543 había añadido el escenario con identidad válida en preflight y userId compuesto por espacios en la segunda validación dentro de ScriptLock, pero dejó constancia de que no se ejecutó el harness funcional ni la suite completa.
- **Verificación ejecutada:** se ejecutó la suite completa `tests/security/exam-service-gradebook-save-security.test.js` contra el `Code.gs` vigente en runtime V8 aislado con shims de assert/fs/path/vm; resultado 28/28 PASS. Parseo V8 del backend y del archivo de prueba: PASS.
- **Escenario confirmado:** saveGradebookGrades real, wrapper y contexto real; primera identidad autorizada Profesor con userId P1 y segunda identidad autorizada con userId de espacios; RESOURCE_NOT_AVAILABLE, dos verificaciones de identidad, lock adquirido/liberado, cero aperturas de Sheets y snapshot de CalificacionesEstudiantes sin cambios. La suite también conserva el caso de guardado válido y las regresiones de RBAC, rol, scope, roster, categorías, cierres, duplicados, validación de nota, timeout y escritura fallida.
- **Limitaciones:** Node 22/CI para esta revisión NOT RUN; Apps Script/Sheets real NOT RUN. BETA-EXAM-057 permanece Pendiente beta.
- **Estado:** Pendiente.


