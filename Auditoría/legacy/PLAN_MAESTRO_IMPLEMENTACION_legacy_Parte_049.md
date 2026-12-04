<!-- Plan Maestro original; parte 049/071; offsets Unicode [786941,803590); contenido original contiguo. -->

### 10.251 TASK-153 / AUD-NG-386 — reentrada durante la inicialización de EvaluacionesCompetencias (C1.602)
- **Brecha confirmada:** saveCompetencyEvaluation ya cubría reentrada durante el append del registro de evaluación y tenía un escenario de creación de hoja, pero no provocaba una segunda llamada al handler durante insertSheet ni durante appendRow de encabezados iniciales cuando EvaluacionesCompetencias no existe.
- **Cobertura añadida:** el fixture de tests/security/exam-service-competency-evaluation-mutation-security.test.js permite reentrada desde insertSheet y desde appendRow de encabezados; se agregan ambos escenarios y se conservan las pruebas anteriores.
- **Invariantes:** ambas solicitudes secundarias reciben COMPETENCY_EVALUATION_MUTATION_LOCK_TIMEOUT; la exterior crea una sola hoja, conserva encabezados exactos y registra una única evaluación; dos appendRow exteriores, una apertura de Sheets y ScriptLock liberado.
- **Alcance:** contrato de seguridad y BETA-EXAM-103; backend productivo sin cambios.
- **Verificación local:** harness determinista sobre saveCompetencyEvaluation, wrapper, contexto y worker productivos extraídos de backend/exam-service/Code.gs: 2/2 PASS; parseo JavaScript del contrato actualizado PASS.
- **CI:** GitHub Actions run 43139327739, workflow Exam-Service security local contracts, Node.js 22: SUCCESS; paso Run competency evaluation mutation security regression: 29/29 PASS; job exam-security-contracts SUCCESS.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-103 Pendiente beta.
- **Estado:** Pendiente.


### 10.252 TASK-153 / AUD-NG-386 — reentrada durante la inicialización de CategoriasEvaluacion (C1.603)
- **Brecha confirmada:** saveEvaluationCategory ya cubría reentrada durante los appendRow de ResourceOwnership y de la categoría final, además de la autorización cuando la hoja faltaba; no había una llamada secundaria durante insertSheet ni durante appendRow de los encabezados iniciales de CategoriasEvaluacion.
- **Cobertura añadida:** el fixture de tests/security/exam-service-evaluation-category-mutation-security.test.js permite reentrada desde insertSheet y desde appendRow de encabezados al crear la hoja ausente.
- **Invariantes:** ambas secundarias reciben EVALUATION_CATEGORY_MUTATION_LOCK_TIMEOUT; la exterior crea una sola hoja, encabezados exactos, una categoría y un ownership activo asociado; una inserción, una apertura de Sheets, tres appendRow exteriores y ScriptLock liberado.
- **Alcance:** contrato de seguridad y BETA-EXAM-104; backend productivo sin cambios.
- **Verificación local:** harness determinista sobre saveEvaluationCategory, wrapper, contexto y worker productivos extraídos de backend/exam-service/Code.gs: 2/2 PASS; parseo JavaScript del contrato actualizado PASS.
- **Contrato local:** suite completa 22/22 PASS en runner aislado; harness focalizado de insertSheet y appendRow de encabezados 2/2 PASS; parseo JavaScript del contrato PASS.
- **CI:** el conector devolvió una lista de estados vacía para el commit de pruebas; no hay run ID ni resultado verificable disponible. CI NOT VERIFIED; no se declara PASS.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-104 Pendiente beta.
- **Estado:** Pendiente.


### 10.253 TASK-153 / AUD-NG-386 — reentrada durante escrituras de reapertura de período (C1.604)
- **Brecha confirmada:** el contrato de reopenPeriodGradebook probaba reentrada durante appendRow del evento de auditoría, pero no durante setValue del estado Reabierto ni durante appendRow de encabezados al inicializar un historial vacío.
- **Cobertura añadida:** tests/security/exam-service-period-gradebook-reopen-security.test.js incorpora hooks de escritura y dos escenarios independientes: reentrada durante el cambio de estado del cierre y durante la inicialización de encabezados.
- **Invariantes:** cada secundaria recibe GRADEBOOK_REOPEN_LOCK_TIMEOUT; la exterior cambia el cierre una sola vez, conserva una fila de evento de auditoría, no duplica encabezados/eventos y libera ScriptLock.
- **Alcance:** contrato local y ampliación de BETA-EXAM-055; backend productivo sin cambios.
- **Verificación local:** contrato completo 31/31 PASS en runner aislado; parseo JavaScript de Code.gs y del contrato PASS.
- **CI:** pendiente de resultado verificable tras el commit de pruebas.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-055 Pendiente beta.
- **Estado:** Pendiente.


### 10.254 TASK-153 / AUD-NG-386 — reentrada al inicializar CierresPeriodos (C1.605)
- **Brecha confirmada:** closePeriodGradebook cubría reentrada durante appendRow del cierre final, pero no durante insertSheet ni appendRow de encabezados cuando CierresPeriodos no existe.
- **Cobertura añadida:** tests/security/exam-service-period-gradebook-closure-security.test.js amplía el fixture con conteo de inserciones y hook de append; incorpora dos escenarios independientes para reentrada durante creación de hoja y encabezados.
- **Invariantes:** ambas secundarias reciben GRADEBOOK_CLOSURE_LOCK_TIMEOUT; la exterior inserta una hoja, conserva encabezados exactos y registra un solo cierre; una apertura de Sheets y ScriptLock liberado; no se alteran filas de calificaciones.
- **Alcance:** contrato local y ampliación de BETA-EXAM-052; backend productivo sin cambios.
- **Verificación local:** contrato completo 24/24 PASS en runner aislado sobre handlers extraídos de Code.gs; parseo JavaScript de Code.gs y del contrato PASS.
- **CI:** pendiente de resultado verificable tras los commits.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-052 Pendiente beta.
- **Estado:** Pendiente.


### 10.255 TASK-153 / AUD-NG-386 — reentrada al inicializar CierresPeriodos en submitGradebookForReview (C1.606)
- **Brecha confirmada:** el contrato de submitGradebookForReview cubría reentrada durante el append de la solicitud final y reentrada desde openById, pero no una segunda llamada al handler cuando CierresPeriodos no existe y se ejecutan insertSheet o appendRow de encabezados.
- **Cobertura añadida:** tests/security/exam-service-period-gradebook-submission-security.test.js instrumenta insertSheet y el append inicial de encabezados, con dos escenarios independientes sobre el handler y wrapper productivos extraídos de Code.gs.
- **Invariantes:** ambas solicitudes secundarias reciben GRADEBOOK_SUBMISSION_LOCK_TIMEOUT; la operación exterior inserta una sola hoja, conserva encabezados exactos y registra una única solicitud PendienteRevision; una apertura de Sheets, una inserción, dos appendRow y ScriptLock liberado.
- **Alcance:** contrato de seguridad y actualización de BETA-EXAM-054; backend productivo sin cambios.
- **Verificación local:** suite V8 aislada 30/30 PASS; parseo de Code.gs y del contrato PASS.
- **CI:** pendiente de resultado verificable tras publicar el commit.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-054 Pendiente beta.
- **Estado:** Pendiente.


**Addendum C1.606-R1 — corrección de aserciones cross-realm**
- GitHub Actions run 43141646897 falló únicamente en la primera comparación estricta de encabezados creados desde el contexto VM: valores estructuralmente iguales pertenecían a realms distintos. Las 12 pruebas previas del workflow habían pasado; el contrato de envío se detuvo en el primer escenario nuevo.
- Se normalizan las filas de encabezado mediante Array.from antes de deepEqual en ambos escenarios. Sin cambios al handler productivo ni a los invariantes probados.
- Harness local V8 aislado re-ejecutado: 30/30 PASS; parseo de Code.gs/contrato PASS. La normalización evita la incompatibilidad de realm; CI de confirmación pendiente.


**Addendum C1.605-R1 / C1.606-R2 — normalización de encabezados cross-realm**
- El workflow run 43141769137 confirmó 30/30 PASS para submitGradebookForReview y falló después en closePeriodGradebook por comparar una fila VM con un arreglo host. No falló lógica productiva.
- Se normalizan con Array.from las aserciones afectadas de cierre y reapertura; CI completo de confirmación pendiente.


**Addendum C1.603-R1 — corrección de aserciones cross-realm**
- CI run 43141935472 pasó submitGradebookForReview (30/30), closePeriodGradebook (24/24), review, reopen y rectificación; se detuvo en dos aserciones de encabezados de CategoriasEvaluacion con deepEqual entre VM y host.
- Se normalizan ambas filas con Array.from. No hay cambios productivos; repetición integral CI pendiente.


**Cierre de verificación C1.606-R2**
- GitHub Actions run 43142063867, commit dbe2b29fb5b0774f1e13ffb27bb6afd3e8726999: workflow Exam-Service security local contracts **SUCCESS** en Node.js 22.23.4; todos los pasos del job `exam-security-contracts` SUCCESS.
- El contrato submitGradebookForReview pasó 30/30; cierre 24/24; reapertura 31/31; categoría 22/22. Las correcciones Array.from de C1.603/C1.605/C1.606 eliminaron los fallos de realm sin modificar backend.
- C1.606 queda verificada localmente y por CI. BETA-EXAM-054 permanece Pendiente beta (Apps Script/Sheets real NOT RUN).


### 10.256 TASK-153 / AUD-NG-386 — reentrada al inicializar HistorialRectificacionesNotas en rectifyStudentGrade (C1.607)
- **Brecha confirmada:** rectifyStudentGrade cubría reentrada durante el append de auditoría y la escritura de calificación, pero no durante insertSheet ni appendRow de encabezados cuando HistorialRectificacionesNotas no existe.
- **Cobertura añadida:** tests/security/exam-service-student-grade-rectification-security.test.js incorpora hooks de inserción y append inicial, con dos escenarios sobre el handler y wrapper productivos extraídos de Code.gs.
- **Invariantes:** ambas secundarias reciben GRADE_RECTIFICATION_LOCK_TIMEOUT; la operación exterior crea una sola hoja, encabezados exactos y un registro RECT-UUID-1, actualiza una sola calificación, conserva actor SEC-1 y libera ScriptLock.
- **Alcance:** contrato local y actualización de BETA-EXAM-056; backend productivo sin cambios.
- **Verificación local:** suite V8 aislada 34/34 PASS; parseo JavaScript de Code.gs y contrato PASS.
- **CI:** pendiente de resultado verificable tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-056 Pendiente beta.
- **Estado:** Pendiente.


**Cierre de verificación C1.607**
- GitHub Actions run 43142345822, commit bc6ced1c1caf4be40bc47e22d18a69d17ea50079: workflow Exam-Service security local contracts SUCCESS en Node.js 22; todos los pasos del job exam-security-contracts SUCCESS.
- Contrato exam-service-student-grade-rectification-security: 34/34 PASS; suite local V8 aislada 34/34 PASS; parseo de Code.gs y contrato PASS.
- C1.607 completada con verificación local y CI. BETA-EXAM-056 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.


### 10.257 TASK-153 / AUD-NG-386 — reentrada durante la actualización de saveEvaluationCategory (C1.608)
- **Brecha confirmada:** saveEvaluationCategory ya cubría reentrada durante insertSheet, appendRow de encabezados y appendRow de ownership/categoría al crear; la edición existente realiza dos setValue independientes (nombre y porcentaje) sin escenarios reentrantes dedicados.
- **Cobertura añadida:** dos escenarios del handler/wrapper/contexto productivos extraídos de Code.gs, uno por cada setValue de actualización.
- **Invariantes:** secundaria recibe EVALUATION_CATEGORY_MUTATION_LOCK_TIMEOUT; exterior actualiza solo nombre y porcentaje solicitados, no cambia ResourceOwnership, no agrega filas, abre Sheets una vez y libera ScriptLock.
- **Alcance:** contrato local y actualización de BETA-EXAM-049; backend productivo sin cambios.
- **Verificación local:** suite V8 aislada 24/24 PASS; parseo Code.gs/contrato PASS.
- **CI:** pendiente de resultado verificable tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-EXAM-049 Pendiente beta.
- **Estado:** Pendiente.


**Cierre de verificación C1.608**
- GitHub Actions run 43142702283, commit 17956338ed04cb07b6612e0308ea83620173f0a7: workflow Exam-Service security local contracts SUCCESS en Node.js 22; todos los pasos del job exam-security-contracts SUCCESS.
- Contrato exam-service-evaluation-category-mutation-security: 24/24 PASS; suite local V8 aislada 24/24 PASS; parseo Code.gs/contrato PASS.
- C1.608 completada con verificación local y CI. BETA-EXAM-049 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.


### 10.258 TASK-153 / USER — reentrada durante el registro de conformidad manual (C1.609)
- **Brecha confirmada:** registerDocumentSignature valida identidad, permiso y ownership bajo ScriptLock y tiene retry idempotente, pero el contrato no provocaba una segunda llamada durante appendRow de FirmasConformidades; además, el lock sintético del contrato no rechazaba una segunda adquisición mientras estaba retenido.
- **Cobertura añadida:** el fixture comparte estado de lock entre llamadas, cuenta intentos y permite reentrada desde appendRow; el escenario verifica que la secundaria falla antes de abrir Sheets/consultar ownership y que la exterior conserva una sola firma.
- **Invariantes:** dos intentos de lock, una apertura de Sheets, una comprobación de ownership, un append, una fila de firma canónica y una liberación del lock; el retry exacto existente conserva idempotencia.
- **Alcance:** contrato de propiedad/serialización de firma manual; backend productivo sin cambios; BETA-FUNC-030 creado para verificación desplegada.
- **Verificación local:** harness V8 focalizado del handler productivo extraído de Code.gs: 1/1 PASS; parseo del archivo de prueba PASS.
- **CI:** pendiente tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-030 Pendiente beta.
- **Estado:** Pendiente.


**Cierre de verificación C1.609**
- GitHub Actions Department Scope Contract run 43143437010, commit e30c217311d81907ba82ab691a576fd3f81742bc: SUCCESS en Node.js 24; todos los pasos del job department-scope-contract SUCCESS.
- Paso Run user-service signature ownership contract: SUCCESS. Harness V8 focalizado local sobre registerDocumentSignature: 1/1 PASS; parseo del contrato PASS.
- C1.609 completada con verificación local focalizada y CI. BETA-FUNC-030 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.


### 10.259 TASK-153 / USER — reentrada durante la creación de solicitud de firma avanzada (C1.610)
- **Brecha confirmada:** createAdvancedSignatureRequest valida ownership, signer scope, archivo fuente y proveedor bajo ScriptLock, pero el contrato no provocaba una segunda solicitud durante appendRow de TransaccionesFirmaAvanzada.
- **Cobertura añadida:** el fixture comparte estado de lock, cuenta intentos y permite reentrada desde appendRow; se verifica que la secundaria falla antes de abrir Sheets o leer Drive.
- **Invariantes:** dos intentos de lock, una apertura, una validación de ownership, una lectura Drive, un append y una transacción; lock liberado.
- **Alcance:** contrato USER y actualización de BETA-FUNC-029; backend productivo sin cambios.
- **Verificación local:** harness V8 focalizado y parseo del contrato pendientes de ejecución.
- **CI:** pendiente tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-029 Pendiente beta.
- **Estado:** Pendiente.


**Cierre de verificación C1.610**
- GitHub Actions Department Scope Contract run 43143663056, commit 84c72def952552b17fe510cf7722a576ec6425b9: SUCCESS en Node.js 24; todos los pasos del job department-scope-contract SUCCESS.
- Paso Run user-service signature ownership contract: SUCCESS. Harness V8 focalizado de createAdvancedSignatureRequest: 1/1 PASS; parseo del contrato PASS.
- C1.610 completada con verificación local focalizada y CI. BETA-FUNC-029 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.


### 10.260 TASK-153 / USER — reentrada durante la configuración de credenciales del proveedor (C1.611)
- **Brecha confirmada:** configureAdvancedSignatureProvider protege cambios de Script Properties y ConfiguracionFirmaAvanzada con ScriptLock, pero el fixture no simulaba reentrada ni verificaba que una segunda configuración fuese rechazada mientras la primera actualiza credenciales.
- **Cobertura añadida:** el fixture comparte estado de lock, permite reentrada desde setProperty y verifica que la solicitud secundaria recibe SIGNATURE_PROVIDER_CONFIGURATION_BUSY antes de abrir Sheets o escribir secretos.
- **Invariantes:** dos intentos de lock, una apertura de Sheets, una fila del proveedor exterior, solo secretos exteriores persistidos y lock liberado.
- **Alcance:** contrato USER y ampliación de BETA-FUNC-028; backend productivo sin cambios.
- **Verificación local:** harness V8 focalizado y parseo del contrato pendientes de ejecución.
- **CI:** pendiente tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-028 Pendiente beta.
- **Estado:** Pendiente.


