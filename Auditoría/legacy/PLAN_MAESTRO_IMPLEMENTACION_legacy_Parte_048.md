<!-- Plan Maestro original; parte 048/071; offsets Unicode [770989,786941); contenido original contiguo. -->

### 10.241 TASK-153 / AUD-NG-386 — contención reentrante de rectifyStudentGrade durante appendRow y setValues (C1.592)
- **Brecha confirmada:** rectifyStudentGrade mantiene ScriptLock durante la auditoría y actualización de nota; el contrato cubría errores de escritura, rollback y reentrada durante openById, pero no reentrada desde appendRow de HistorialRectificacionesNotas ni desde setValues de CalificacionesEstudiantes.
- **Cobertura añadida:** dos escenarios invocan el handler real de forma anidada durante cada punto de persistencia. En ambos, la secundaria debe recibir GRADE_RECTIFICATION_LOCK_TIMEOUT; la exterior realiza un único append de auditoría y una única escritura de nota, abre Sheets una vez y libera el lock.
- **Alcance:** contrato de seguridad y BETA-EXAM-093; backend productivo sin cambios.
- **Verificación:** GitHub Actions run 43128256513, workflow `Exam-Service security local contracts`, Node.js 22: **SUCCESS**; paso `Run student grade rectification security regression` y contrato `exam-service-student-grade-rectification-security: PASS (32/32)`. Job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.592
- GitHub Actions run **43128256513**, commit `3d7a315a18d3a333b56f3bcc3f09be75fe7fd76f`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run student grade rectification security regression` ejecutó `tests/security/exam-service-student-grade-rectification-security.test.js` y registró `exam-service-student-grade-rectification-security: PASS (32/32)`; job `exam-security-contracts` terminó SUCCESS.
- El runner ejecutó el código y fixtures de forma aislada, sin despliegue ni infraestructura remota. Apps Script/Sheets real NOT RUN.
- C1.592 **Completada en verificación local aislada/CI**. BETA-EXAM-093 permanece Pendiente beta.


### 10.242 TASK-153 / AUD-NG-386 — contención reentrante de saveEvaluationCategory durante appendRow (C1.593)
- **Brecha confirmada:** el contrato cubría reentrada durante la validación de scope, pero no desde las dos escrituras de creación (appendRow de ResourceOwnership y CategoriasEvaluacion).
- **Cobertura añadida:** se interceptan ambos appendRow y se invoca el handler real de forma anidada. La secundaria debe recibir EVALUATION_CATEGORY_MUTATION_LOCK_TIMEOUT; la exterior crea exactamente una fila de ownership y una de categoría, abre Sheets una vez y libera ScriptLock.
- **Alcance:** contrato de seguridad, ejecución en workflow local de contratos y BETA-EXAM-094; backend productivo sin cambios.
- **Verificación:** GitHub Actions run 43129993264, workflow `Exam-Service security local contracts`, Node.js 22: SUCCESS; paso `Run evaluation category mutation security regression`; contrato 20/20 PASS; job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.593
- GitHub Actions run **43129993264**, commit `22c952bbfb8421ca3bb89139d6c212b8542705d6`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run evaluation category mutation security regression` ejecutó `tests/security/exam-service-evaluation-category-mutation-security.test.js`: **20/20 PASS**, sin fallos; job `exam-security-contracts` SUCCESS.
- El runner ejecutó el código y fixtures de forma aislada, sin despliegue ni infraestructura remota. Apps Script/Sheets real NOT RUN.
- C1.593 **Completada en verificación local aislada/CI**. BETA-EXAM-094 permanece Pendiente beta.


### 10.243 TASK-153 / AUD-NG-386 — contención reentrante de copyEvaluationSetupBetweenGroups durante setValues (C1.594)
- **Brecha confirmada:** el contrato de copyEvaluationSetupBetweenGroups cubría el timeout del lock y una segunda llamada durante openById, pero no una solicitud reentrante durante las escrituras batch de ResourceOwnership y CategoriasEvaluacion.
- **Cobertura añadida:** el fixture intercepta setValues en ambas hojas e invoca el handler real de forma anidada. En cada punto la secundaria debe recibir EVALUATION_SETUP_COPY_LOCK_TIMEOUT; la exterior copia una sola categoría, crea un único ownership asociado, realiza una escritura por hoja, abre Sheets una vez y libera ScriptLock.
- **Alcance:** contrato tests/security/exam-service-evaluation-setup-copy-security.test.js, activación del workflow local y BETA-EXAM-095; backend productivo sin cambios.
- **Verificación local:** GitHub Actions run 43131212115, workflow `Exam-Service security local contracts`, Node.js 22: **SUCCESS**; paso `Run evaluation setup copy security regression` y contrato `exam-service-evaluation-setup-copy-security: PASS (30 scenarios)`. Job `exam-security-contracts` SUCCESS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


#### Addendum de verificación local/CI — C1.594
- GitHub Actions run **43131212115**, commit `c8372157236ff110618c2a12d53808e2aa732719`, workflow `Exam-Service security local contracts`: **SUCCESS** en Node.js 22.
- El paso `Run evaluation setup copy security regression` ejecutó `tests/security/exam-service-evaluation-setup-copy-security.test.js` y registró **PASS (30 scenarios)**; el job `exam-security-contracts` terminó SUCCESS.
- El runner ejecutó código y fixtures de forma aislada, sin despliegue ni infraestructura remota. Apps Script/Sheets real NOT RUN.
- C1.594 **Completada en verificación local aislada/CI**. BETA-EXAM-095 permanece Pendiente beta.


### 10.244 TASK-153 / AUD-NG-386 — contención reentrante de manageQuestionBank durante persistencia (C1.595)
- **Brecha confirmada:** el contrato de manageQuestionBank cubría RBAC, identidad, scope, ownership, serialización, rollback y denegaciones; no ejercitaba una segunda llamada al handler durante las escrituras reales de creación, actualización y eliminación.
- **Cobertura añadida:** cinco puntos de reentrada al handler real: appendRow de ResourceOwnership al crear; appendRow de BancoPreguntas al crear; setValues de BancoPreguntas al actualizar; setValue de ResourceOwnership al eliminar; setValue de BancoPreguntas al eliminar. Cada secundaria debe recibir QUESTION_BANK_LOCK_TIMEOUT.
- **Invariantes:** la creación exterior persiste exactamente una pregunta y un ownership asociado; actualización y eliminación realizan una sola escritura por hoja afectada y mantienen estado coherente; la solicitud secundaria no abre Sheets; el lock exterior se libera.
- **Alcance:** únicamente tests/security/exam-service-question-bank-security.test.js; backend productivo, RBAC, roles, scope, ownership y persistencia sin cambios. BETA-EXAM-096 registra la comprobación desplegada.
- **Verificación:** GitHub Actions run 43132167465, workflow Exam-Service security local contracts, Node.js 22.23.4: SUCCESS; paso Run question bank mutation security regression SUCCESS; job exam-security-contracts SUCCESS. Cinco escenarios de reentrada superados. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.245 TASK-153 / AUD-NG-386 — contención reentrante de saveCompetencyEvaluation durante appendRow (C1.596)
- **Brecha confirmada:** el contrato de saveCompetencyEvaluation cubría autorización, identidad, scope, asignación, rúbrica, timeout, reentrada durante la validación de scope y fallos de append; no ejercitaba una segunda solicitud durante el append exterior de EvaluacionesCompetencias.
- **Cobertura añadida:** el fixture intercepta appendRow de EvaluacionesCompetencias e invoca el handler real de forma anidada. La secundaria debe recibir COMPETENCY_EVALUATION_MUTATION_LOCK_TIMEOUT; la exterior conserva exactamente una evaluación y libera ScriptLock.
- **Invariantes:** una sola fila de evaluación persistida y un append exterior; la secundaria no abre Sheets; una apertura por la operación exterior; lock liberado al finalizar.
- **Alcance:** solo tests/security/exam-service-competency-evaluation-mutation-security.test.js; backend productivo, RBAC, identidad, asignación, scope, rúbricas y persistencia sin cambios. BETA-EXAM-097 registra la comprobación desplegada.
- **Verificación:** GitHub Actions run 43134830869, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; paso Run competency evaluation mutation security regression y job exam-security-contracts SUCCESS; contrato 27/27 PASS. Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


### 10.246 TASK-153 / AUD-NG-386 — contención reentrante de saveRubric durante persistencia (C1.597)
- **Brecha confirmada:** la suite saveRubric verificaba timeout y reentrada durante getAuthorizedRubricMutationContext_, pero no durante las escrituras efectivas de alta ni actualización.
- **Cobertura añadida:** reentrada al handler real durante appendRow de ResourceOwnership, appendRow de RubricasEvaluacion y setValues de actualización. Las tres solicitudes secundarias deben recibir RUBRIC_MUTATION_LOCK_TIMEOUT.
- **Invariantes:** el alta exterior conserva exactamente un ownership y una rúbrica asociada; la actualización exterior aplica una sola escritura con sus valores; la secundaria no abre Sheets; una apertura por operación exterior y ScriptLock liberado.
- **Alcance:** únicamente tests/security/exam-service-save-rubric-security.test.js; backend productivo, permisos, identidad, scope, ownership y persistencia sin cambios. BETA-EXAM-098 registra la comprobación desplegada.
- **Verificación local:** node --check del smoke focalizado PASS; harness local determinista de los tres puntos de reentrada 3/3 PASS. El checkout del repositorio y la suite original completa no estuvieron disponibles localmente por fallo de resolución de github.com; la suite original sí fue ejecutada por CI.
- **CI:** GitHub Actions run 43135541037, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; paso Run rubric mutation security regression SUCCESS; suite dedicada 24/24 PASS; job exam-security-contracts SUCCESS.
- **Estado:** Pendiente.


### 10.247 TASK-153 / AUD-NG-386 — contención reentrante de createExam durante persistencia (C1.598)
- **Brecha confirmada:** el contrato de createExam cubría autorización, identidad, scope, timeout y rollback, pero no una segunda solicitud durante las escrituras de ResourceOwnership, Examenes o PreguntasExamen.
- **Cobertura añadida:** hooks de persistencia invocan el handler real de forma anidada desde appendRow de ResourceOwnership, appendRow de Examenes y setValues de PreguntasExamen. Cada secundaria debe recibir EXAM_CREATE_LOCK_TIMEOUT.
- **Invariantes:** la operación exterior conserva un único ownership, un examen y las preguntas asociadas; una sola escritura de preguntas, una apertura Sheets y ScriptLock liberado.
- **Alcance:** únicamente tests/security/exam-service-create-exam-security.test.js; backend productivo sin cambios. BETA-EXAM-099 registra la comprobación desplegada.
- **Verificación local:** harness focalizado ejecutado sobre los handlers productivos extraídos de `backend/exam-service/Code.gs`: tres puntos de reentrada, 3/3 PASS. Parseo JavaScript del contrato actualizado PASS.
- **CI:** GitHub Actions run 43136684120, workflow `Exam-Service security local contracts`, Node.js 22: SUCCESS; paso `Run exam creation security regression`, contrato `exam-service-create-exam-security: 17/17 PASS`; job `exam-security-contracts` SUCCESS. El runner ejecutó código/fixtures sin despliegue ni infraestructura remota.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-099 permanece Pendiente beta.
- **Estado:** Pendiente.


### 10.248 TASK-153 / AUD-NG-386 — contención reentrante de gradeExamSubmission durante setValues (C1.599)
- **Brecha confirmada:** el contrato validaba la calificación, metadatos, RBAC, identidad, ownership y revalidación de contexto, pero no iniciaba una segunda calificación durante la escritura de EntregasExamen.
- **Cobertura añadida:** el fixture de `exam-service-grade-submission-validation` ejecuta el handler productivo con wrapper/contextos reales extraídos y provoca reentrada desde setValues.
- **Invariantes:** secundaria `EXAM_SUBMISSION_LOCK_TIMEOUT`; exterior guarda una única actualización con nota y metadatos esperados; no se repite lectura/actualización por la secundaria y ScriptLock queda liberado.
- **Alcance:** únicamente contrato de pruebas; backend productivo sin cambios. BETA-EXAM-100 registra la comprobación desplegada.
- **Verificación local:** escenario focalizado determinista ejecutado sobre handlers productivos extraídos de `backend/exam-service/Code.gs`: 1/1 PASS; parseo de Code.gs y del contrato PASS.
- **CI:** GitHub Actions run 43137456877, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; contrato grade-submission-validation 18/18 PASS; job exam-security-contracts SUCCESS.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-100 Pendiente beta.
- **Estado:** Pendiente.


### 10.249 TASK-153 / AUD-NG-386 — reentrada durante la creación de la hoja de auditoría de eliminación de entregas (C1.600)
- **Brecha confirmada:** deleteExamSubmission ya cubría reentrada durante append del evento de auditoría, deleteRow de la entrega y finalización del evento, pero no durante insertSheet ni appendRow de los encabezados iniciales cuando la hoja aún no existe.
- **Cobertura añadida:** el fixture admite hoja de auditoría ausente y provoca reentrada del handler real desde insertSheet y desde appendRow de encabezados; se conservan los tres escenarios previos.
- **Invariantes:** las dos llamadas secundarias reciben EXAM_SUBMISSION_LOCK_TIMEOUT; exterior crea una sola hoja y encabezado, registra un único evento, elimina la entrega una vez, finaliza DELETE/DELETED y libera el lock.
- **Alcance:** únicamente tests/security/exam-service-delete-submission-audit.test.js; backend productivo sin cambios. BETA-EXAM-101 registra la comprobación desplegada.
- **Verificación local:** escenarios focalizados deterministas ejecutados sobre helper, wrapper y handler productivos extraídos de Code.gs: 5/5 PASS; parseo de Code.gs y contrato PASS.
- **CI:** GitHub Actions run 43137857655, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; contrato delete-submission-audit 35/35 PASS; job exam-security-contracts SUCCESS.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-101 Pendiente beta.
- **Estado:** Pendiente.


### 10.250 TASK-153 / AUD-NG-386 — reentrada durante la inicialización de RecuperacionesEstudiante (C1.601)
- **Brecha confirmada:** saveStudentRecovery tenía reentrada cubierta durante el append del registro final, pero no durante la creación de la hoja ausente ni durante el append inicial de encabezados.
- **Cobertura añadida:** el contrato tests/security/exam-service-student-recovery-mutation-security.test.js provoca reentrada al handler real desde insertSheet y desde appendRow de encabezados, conservando los escenarios existentes.
- **Invariantes:** ambas solicitudes secundarias reciben STUDENT_RECOVERY_MUTATION_LOCK_TIMEOUT; la operación exterior crea una sola hoja con encabezados válidos y una sola recuperación; una apertura de Sheets y ScriptLock liberado.
- **Alcance:** contrato de seguridad y BETA-EXAM-102; backend productivo sin cambios.
- **Verificación local:** harness determinista sobre saveStudentRecovery, wrapper, contexto y worker productivos extraídos de backend/exam-service/Code.gs: 2/2 PASS; parseo JavaScript del contrato actualizado PASS.
- **CI:** GitHub Actions run 43138825738, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; contrato saveStudentRecovery 21/21 PASS; job exam-security-contracts SUCCESS.
- **Corrección de verificación:** el run 43138709373 detectó dos comparaciones de arrays entre contextos JavaScript incompatibles y el runner no propagaba fallos; se corrigieron las aserciones y se añadió un fallo explícito cuando el resumen contiene casos fallidos. La segunda ejecución confirmó 21/21 PASS.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-102 Pendiente beta.
- **Estado:** Pendiente.


