<!-- Plan Maestro original; parte 047/071; offsets Unicode [754481,770989); contenido original contiguo. -->

### 10.231 TASK-153 / AUD-NG-386 — concurrencia reentrante en saveStudentRecovery (C1.582)
- **Brecha confirmada:** `saveStudentRecovery` ya valida RBAC, identidad, scope, perfil, asignación, cierre, historial y datos fuente bajo ScriptLock, pero el contrato no probaba una segunda solicitud durante el `appendRow` de la recuperación exterior.
- **Cobertura añadida:** hook sintético en la hoja `RecuperacionesEstudiante` que reentra al handler real durante el append. La segunda solicitud debe fallar con `STUDENT_RECOVERY_MUTATION_LOCK_TIMEOUT`; la solicitud exterior conserva éxito, registra exactamente una recuperación y libera el lock. Se comprueban llamadas RBAC/identidad, intentos de lock, apertura de Sheets y orden de eventos.
- **Alcance:** fixture/contrato en `tests/security/exam-service-student-recovery-mutation-security.test.js`; backend productivo, reglas de cálculo, roles, scope y persistencia sin cambios. BETA-EXAM-068 actualizado.
- **Verificación local:** parseo sintáctico de backend y contrato PASS; suite completa aislada V8 con shims compatibles **19/19 PASS**. CI Node.js 22 pendiente de observación tras commit. Apps Script/Sheets real NOT RUN; contención en infraestructura desplegada continúa Pendiente beta.
- **Estado:** Pendiente.


#### Addendum CI — C1.582
- GitHub Actions run **43114100704**, commit `e99a72450d7fe4522ab881579f099dbb2dad702e`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- Job `exam-security-contracts`: SUCCESS; paso `Run student recovery mutation security regression`: SUCCESS; cero pasos fallidos.
- C1.582 Completada en verificación local y CI. BETA-EXAM-068 permanece Pendiente beta para contención en Apps Script/Sheets real.


### 10.232 TASK-153 / AUD-NG-386 — contención reentrante de updateExamStatus (C1.583)
- **Brecha confirmada:** la suite de mutaciones EXAM cubría RBAC, identidad, scope y timeout de ScriptLock para updateExamStatus, pero no una segunda solicitud durante la escritura de estado de la solicitud exterior.
- **Cobertura añadida:** hook sintético en `Examenes.setValue` que reentra al handler real mientras ScriptLock está retenido. La solicitud anidada debe fallar con `EXAM_MUTATION_LOCK_TIMEOUT`; la exterior conserva el cambio de estado, realiza exactamente una escritura, no abre Sheets por segunda vez y libera el lock.
- **Alcance:** fixture/contrato en `tests/security/exam-service-exam-mutation-security.test.js`; backend productivo, RBAC, identidad, ownership y persistencia sin cambios. BETA-EXAM-084 registra el escenario desplegado.
- **Verificación local:** parseo sintáctico de `backend/exam-service/Code.gs` y del contrato PASS; suite V8 aislada **19/19 PASS**. CI Node.js 22 pendiente de observación tras commit. Apps Script/Sheets real NOT RUN; contención desplegada Pendiente beta.
- **Estado:** Pendiente.


#### Addendum CI — C1.583
- GitHub Actions run **43114753785**, commit `0f515eeac717ec22d51cb98df1cf18c6c7256957`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- Job `exam-security-contracts` y paso `Run exam mutation security regression`: SUCCESS; todos los pasos del workflow completados sin fallos.
- C1.583 Completada en verificación local y CI. BETA-EXAM-084 permanece Pendiente beta para Apps Script/Sheets desplegado.

### 10.233 TASK-153 / AUD-NG-386 — concurrencia reentrante en updateExam (C1.584)
- **Brecha confirmada:** updateExam revalida RBAC, identidad, ownership y scope bajo ScriptLock y escribe la fila completa mediante setValues; la suite comprobaba revocación de RBAC, pero no una segunda actualización durante la escritura exterior.
- **Cobertura añadida:** hook sintético en Examenes.setValues que invoca el handler real updateExam de forma anidada. La secundaria debe recibir EXAM_MUTATION_LOCK_TIMEOUT; la exterior conserva sus campos, realiza exactamente una escritura, no reabre Sheets y libera ScriptLock.
- **Alcance:** solo contrato en tests/security/exam-service-exam-mutation-security.test.js; backend productivo, permisos, identidad, ownership, scope y persistencia sin cambios. BETA-EXAM-085 registra el escenario desplegado.
- **Verificación local:** parseo sintáctico de backend y contrato PASS; ejecución completa V8 aislada 20/20 PASS. CI Node.js 22 pendiente tras commit. Apps Script/Sheets real NOT RUN; BETA-EXAM-085 Pendiente beta.
- **Estado:** Pendiente.

#### Addendum CI — C1.584
- GitHub Actions run **43115333376**, commit de implementación/prueba `230656e62f3d40d5d3e3588044608d2c274d8c5e`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- Job `exam-security-contracts` y paso `Run exam mutation security regression`: SUCCESS; 28/28 pasos del job completados sin fallos.
- C1.584 Completada en verificación local y CI. BETA-EXAM-085 permanece Pendiente beta para Apps Script/Sheets desplegado.



### 10.234 TASK-153 / AUD-NG-386 — contención reentrante en las dos escrituras de deleteExam (C1.585)
- **Brecha confirmada:** deleteExam ejecuta una baja lógica de dos pasos bajo ScriptLock: primero ResourceOwnership.Status=INACTIVE y luego Examenes.Estado=Eliminado. Las pruebas existentes cubrían revocación RBAC y rollback, pero no una solicitud reentrante durante ninguna de esas escrituras.
- **Cobertura añadida:** el contrato invoca deleteExam anidado desde ambos hooks setValue. Las dos solicitudes deben recibir EXAM_MUTATION_LOCK_TIMEOUT; la exterior completa exactamente las dos escrituras previstas, abre Sheets una sola vez y libera el lock.
- **Alcance:** contrato local en tests/security/exam-service-exam-mutation-security.test.js; backend productivo sin cambios. BETA-EXAM-086 registra las dos ventanas de reentrada en Apps Script/Sheets desplegado.
- **Verificación local:** parseo sintáctico de backend y contrato PASS; ejecución aislada V8 del contrato completo 21/21 PASS. CI Node.js 22: GitHub Actions run 43116003454 SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.235 TASK-153 / AUD-NG-386 — contención reentrante en submitExam durante appendRow (C1.586)
- **Brecha confirmada:** submitExam valida RBAC e identidad antes y después de adquirir ScriptLock, y luego submitExamUnlocked_ calcula la nota y persiste la entrega con appendRow. El contrato específico verificaba RBAC, identidad y timeout, pero no una segunda entrega reentrante durante esa persistencia.
- **Cobertura añadida:** el fixture ejecuta submitExam y submitExamUnlocked_ reales con Sheets/contexto sintéticos; appendRow intenta una segunda solicitud del mismo estudiante/examen. La secundaria debe recibir EXAM_SUBMISSION_LOCK_TIMEOUT; la exterior registra exactamente una entrega, obtiene una sola apertura de contexto y libera el lock.
- **Alcance:** solo tests/security/exam-service-submit-mutation-security.test.js; backend productivo sin cambios. BETA-EXAM-087 registra la verificación desplegada.
- **Verificación local:** parseo sintáctico de Code.gs y contrato PASS; contrato completo V8 aislado 12/12 PASS. CI Node.js 22: GitHub Actions run 43116458048 SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.236 TASK-153 / AUD-NG-386 — contención reentrante de deleteExamSubmission (C1.587)
- **Brecha confirmada:** deleteExamSubmission usa el ScriptLock compartido y realiza tres escrituras encadenadas: appendRow del evento DELETE_REQUESTED, deleteRow de EntregasExamen y setValue del estado DELETED. Los contratos existentes cubrían autorización, auditoría y fallos de persistencia, pero no una segunda solicitud durante ninguna de esas ventanas.
- **Cobertura añadida:** el contrato real ejecuta el wrapper withAuthorizedExamSubmissionMutation_ y el handler deleteExamSubmission con contexto/Sheets sintéticos. Se fuerza una segunda llamada desde cada una de las tres escrituras; todas deben terminar EXAM_SUBMISSION_LOCK_TIMEOUT. La solicitud exterior registra un solo evento, elimina una entrega, finaliza el evento como DELETED, obtiene un único contexto y libera ScriptLock.
- **Alcance:** solo tests/security/exam-service-delete-submission-audit.test.js; backend productivo sin cambios. BETA-EXAM-088 registra la validación desplegada.
- **Verificación local:** parseo sintáctico de backend y contrato PASS; harness V8 aislado de los handlers reales 3/3 escenarios PASS. CI Node.js 22 pendiente de observación tras commit. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

#### Addendum CI — C1.587
- GitHub Actions run 43117909903, commit 6e85cccfe0b19ea72f5ff5f2497acdc505929352, workflow Exam-Service security local contracts: SUCCESS en Node.js 22.
- Job exam-security-contracts: SUCCESS; paso Run exam submission deletion audit regression: SUCCESS (33/33); todos los demás pasos, incluido el contrato general de lectura, terminaron SUCCESS.
- C1.587 Completada en verificación local y CI. BETA-EXAM-088 permanece Pendiente beta para Apps Script/Sheets desplegado.

### 10.237 TASK-153 / AUD-NG-386 — contención reentrante de closePeriodGradebook durante appendRow (C1.588)
- **Brecha confirmada:** closePeriodGradebook mantiene ScriptLock durante la validación y creación del cierre, pero su contrato cubría timeout, RBAC, identidad, scope, consistencia de notas y reentrada durante la apertura de Sheets; no probaba una segunda solicitud durante appendRow de CierresPeriodos.
- **Cobertura añadida:** el contrato invoca el handler real y, desde appendRow del cierre exterior, intenta una segunda llamada. La solicitud secundaria debe recibir GRADEBOOK_CLOSURE_LOCK_TIMEOUT; la exterior crea un único cierre, abre Sheets una vez y libera el lock.
- **Alcance:** solo tests/security/exam-service-period-gradebook-closure-security.test.js; backend productivo sin cambios. BETA-EXAM-089 registra la comprobación desplegada.
- **Verificación local:** caso añadido; ejecución de la suite Node local NOT RUN en este entorno. CI Node.js 22 pendiente de observar tras commit. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.588
- GitHub Actions run **43119197178**, commit `03d40c226c7d2761bc9fff73beac80fa4d59ff0a`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run period gradebook closure security regression` ejecutó el contrato dedicado y registró `exam-service-period-gradebook-closure-security: PASS (22/22)`; el job completo `exam-security-contracts` terminó SUCCESS, incluidos los contratos generales y de acceso departamental.
- Esta ejecución aislada en runner Node.js verifica código/fixtures sin despliegue ni infraestructura remota; satisface la verificación local del contrato. El clon local del agente no estuvo disponible por resolución DNS de github.com; no se afirma ejecución en shell local.
- C1.588 **Completada en verificación local aislada y CI**. Apps Script/Sheets real NOT RUN; BETA-EXAM-089 permanece Pendiente beta.


### 10.238 TASK-153 / AUD-NG-386 — contención reentrante de saveGradebookGrades durante setValues (C1.589)
- **Brecha confirmada:** saveGradebookGrades adquiere ScriptLock y persiste el lote mediante setValues; el contrato existente cubría permisos, identidad, scope, timeout y revocación RBAC bajo lock, pero no una segunda solicitud reentrante durante la escritura exterior.
- **Cobertura añadida:** el fixture intercepta setValues de CalificacionesEstudiantes e invoca el handler real de forma anidada. La secundaria debe recibir GRADEBOOK_SAVE_LOCK_TIMEOUT; la exterior conserva la nota solicitada, ejecuta una sola escritura, abre Sheets una vez y libera el lock.
- **Alcance:** solo tests/security/exam-service-gradebook-save-security.test.js; backend productivo sin cambios. BETA-EXAM-090 registra la comprobación desplegada.
- **Verificación local:** GitHub Actions run 43119877509, workflow `Exam-Service security local contracts`, Node.js 22: **SUCCESS**; paso `Run gradebook save security regression` y contrato `exam-service-gradebook-save-security: PASS (30/30)`. Job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.589
- GitHub Actions run **43119877509**, commit `9c4e4f39b0fe5ada096745d4505e247f594103ea`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run gradebook save security regression` ejecutó `tests/security/exam-service-gradebook-save-security.test.js` y registró `exam-service-gradebook-save-security: PASS (30/30)`; job `exam-security-contracts` terminó SUCCESS.
- El runner ejecutó el código y fixtures de forma aislada, sin despliegue ni infraestructura remota; satisface la verificación local del contrato. Apps Script/Sheets real NOT RUN.
- C1.589 **Completada en verificación local aislada/CI**. BETA-EXAM-090 permanece Pendiente beta.


### 10.239 TASK-153 / AUD-NG-386 — contención reentrante de submitGradebookForReview durante appendRow (C1.590)
- **Brecha confirmada:** el handler valida RBAC, identidad, asignación y ausencia de solicitud previa bajo ScriptLock y crea el registro de revisión mediante appendRow; el contrato cubría timeout, revalidación y validaciones de negocio, pero no una segunda solicitud durante el append exterior.
- **Cobertura añadida:** hook en appendRow de CierresPeriodos que invoca el handler real de forma anidada. La secundaria debe recibir GRADEBOOK_SUBMISSION_LOCK_TIMEOUT; la exterior crea un único registro REV-* en PendienteRevision, realiza un append, abre Sheets una vez y libera el lock.
- **Alcance:** solo tests/security/exam-service-period-gradebook-submission-security.test.js y registro BETA-EXAM-091; backend productivo sin cambios.
- **Verificación local:** GitHub Actions run 43127400390, workflow `Exam-Service security local contracts`, Node.js 22: **SUCCESS**; paso `Run period gradebook submission security regression` y contrato `exam-service-period-gradebook-submission-security: PASS (28/28)`. Job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.590
- GitHub Actions run **43127400390**, commit `f078c05220efd702f00424a7e22542d2b401c753`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run period gradebook submission security regression` ejecutó `tests/security/exam-service-period-gradebook-submission-security.test.js` y registró `exam-service-period-gradebook-submission-security: PASS (28/28)`; job `exam-security-contracts` terminó SUCCESS.
- El runner ejecutó el código y fixtures de forma aislada, sin despliegue ni infraestructura remota; Apps Script/Sheets real NOT RUN.
- C1.590 **Completada en verificación local aislada/CI**. BETA-EXAM-091 permanece Pendiente beta.


### 10.240 TASK-153 / AUD-NG-386 — contención reentrante de reviewPeriodGradebook durante setValues (C1.591)
- **Brecha confirmada:** reviewPeriodGradebook mantiene ScriptLock durante la revalidación y cambia Estado/FechaCierre mediante setValues; el contrato cubría autorización, scope, estado previo y reentrada durante openById, pero no una solicitud secundaria durante la escritura exterior.
- **Cobertura añadida:** el fixture intercepta setValues de CierresPeriodos e invoca el handler real de forma anidada. La secundaria debe recibir GRADEBOOK_REVIEW_LOCK_TIMEOUT; la exterior persiste la decisión una sola vez, abre Sheets una vez y libera el lock.
- **Alcance:** contrato de seguridad y BETA-EXAM-092; backend productivo sin cambios.
- **Verificación:** GitHub Actions run 43127784802, workflow `Exam-Service security local contracts`, Node.js 22: **SUCCESS**; paso `Run period gradebook review security regression` y contrato `exam-service-period-gradebook-review-security: PASS (30/30)`. Job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.591
- GitHub Actions run **43127784802**, commit `7f5fdc284644fd3fd366b7c28fc147982bd9b9e3`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run period gradebook review security regression` ejecutó `tests/security/exam-service-period-gradebook-review-security.test.js` y registró `exam-service-period-gradebook-review-security: PASS (30/30)`; job `exam-security-contracts` terminó SUCCESS.
- El runner ejecutó código y fixtures de forma aislada, sin despliegue ni infraestructura remota. Apps Script/Sheets real NOT RUN.
- C1.591 **Completada en verificación local aislada/CI**. BETA-EXAM-092 permanece Pendiente beta.


