<!-- Plan Maestro original; parte 034/071; offsets Unicode [543570,559606); contenido original contiguo. -->

C1.424 introdujo un error en el mapeo de rutas al construir el árbol Git: el contenido de Plan Maestro se escribió también en `pendientes/Otros/Pendientes.md` y varios registros posteriores quedaron desplazados una posición. La discrepancia se detectó comparando SHA/tamaños de los blobs del árbol contra el padre C1.423. C1.425 restaura los seis archivos desde sus blobs exactos del padre verificado y reaplica la entrada AUD-NG-003, mapa, changelog, checkpoint e índice en sus rutas correctas. No se altera código ni la rama base. El commit C1.424 no debe utilizarse como fuente de contenido para esos documentos; C1.425 es la corrección autoritativa.

### 10.94 PM-01 — AUD-NG-004: secreto HMAC de configuración segura y rotación (C1.426)

**Selección:** AUD-NG-004, severidad Crítica, PM-01. Sin dependencia técnica que impida la verificación.

**Evidencia:** `getAuthTokenSecret` en USER, ACADEMIC, ACCOUNTING, TASK y EXAM obtiene `AUTH_TOKEN_SECRET` exclusivamente de Script Properties; ante error de acceso lanza `AUTH_TOKEN_SECRET_UNAVAILABLE`, y ante ausencia/longitud menor de 32 lanza `AUTH_TOKEN_SECRET_NOT_CONFIGURED`. No deriva la clave de `SPREADSHEET_ID`.

**Pruebas:** `tests/security/hmac-secret-config.test.js` cubre configuración válida, ausente, corta, error de propiedades, aceptación con clave activa, rechazo de firma anterior tras rotación y aceptación de firma nueva en los cinco servicios; además verifica que la generación USER cambie de firma al rotar. Todas las aserciones pasaron en entorno JS aislado con shim compatible.

**Rotación:** se añade `Auditoría/PROTOCOLO_ROTACION_AUTH_TOKEN_SECRET.md`. La implementación usa una clave activa única por entorno, por lo que la rotación es coordinada y produce invalidación global de sesiones/envelopes antiguos; no admite despliegue parcial ni doble clave.

**Cierre:** AUD-NG-004 Completada en alcance de código/documentación/pruebas locales. Los valores reales de Script Properties en proyectos productivos deben verificarse durante el despliegue; no se accedió a esos proyectos en esta sesión.

### 10.95 PM-01 — TASK-153: motor genérico de propiedad departamental (C1.427)

**Selección:** TASK-153, P0, orden de ejecución 1. La arquitectura separa motor de plataforma y configuración institucional. T153-S01 solo limita la asignación de fuentes/datos reales de propiedad; no bloquea el diseño, la implementación ni las pruebas sintéticas del motor.

**Implementación inicial:** USER incorpora el registro genérico `ResourceOwnership`, una acción de alta/actualización protegida por permiso dinámico `registerResourceOwnership` configurado por cada institución en `MatrizPermisosRoles`, y el helper `assertRecordOwnership`. El registro toma `InstitutionID` del contexto verificado, valida que el actor tenga ámbito sobre el departamento y no acepta la institución del payload. La consulta falla cerrada si falta o se duplica la propiedad, si el recurso pertenece a otro departamento o si corresponde a otra institución. No se codifican nombres de cargos/departamentos.

**Pruebas:** `tests/security/resource-ownership-abac.test.js` usa instituciones/departamentos sintéticos para validar ámbito propio, acceso institucional global dentro de la misma institución, aislamiento interinstitucional, manipulación de campos del payload, permisos dinámicos y propiedad ausente/duplicada.

**Seguimiento C1.428 — integración parcial:** USER endurece `assertRecordOwnership` para rechazar propiedad activa sin DepartmentID aun cuando el solicitante tenga alcance institucional global. ACADEMIC y ACCOUNTING incorporan adaptadores locales `assertResourceOwnershipForScope_` que consultan el registro compartido y aplican el ámbito verificado a expedientes estudiantiles, documentos/solicitudes vinculadas, expedientes laborales y comprobantes de pago. No dependen de la columna legacy DepartmentID para resolver la propiedad de esos recursos. Se preservan las rutas de autoservicio del estudiante, tutor y empleado mediante identidad/relación comprobadas. `restoreDocumentVersion` ahora exige identidad firmada, propiedad del documento, niega restauración SELF/GUARDIAN y verifica que la versión pertenezca al documento solicitado; las denegaciones usan respuesta genérica de recurso no disponible.

**Pruebas C1.428:** 16 comprobaciones sintéticas aisladas de los adaptadores (8 por servicio) pasaron: mismo departamento, departamento cruzado, alcance institucional, propietario ausente, departamento propietario vacío, institución ajena, duplicidad activa y hoja no configurada. Se amplían los contratos Node de ACADEMIC/ACCOUNTING/USER y el workflow de Department Scope para ejecutarlos y comprobar sintaxis; CI aún no ejecutado en el momento de este checkpoint. No se accedió a Apps Script/Sheets/Drive productivos.

**Límites vigentes:** la lógica de propiedad está replicada como adaptador en dos proyectos Apps Script independientes; su consolidación en una interfaz interservicio común no se considera resuelta. TASK/EXAM no están integrados. DEVELOPER conserva un plano de control y almacenamiento separados; su aplicabilidad debe auditarse antes de imponer ABAC departamental. Siguen pendientes ExpedientesInstitucionales, SolicitudesFirmas, filtros/importaciones, respuestas genéricas para todos los endpoints/listados, permisos por operación, referencias compartidas con allowlist de campos/operaciones, vigencia/revocación y E2E.

**Estado:** Pendiente.


**Seguimiento C1.429 — verificación CI:** el workflow Department Scope terminó correctamente (run 42839462181), incluyendo los contratos USER/ACADEMIC/ACCOUNTING y la comprobación sintáctica. Identity mapping and transport security también pasó (run 42839462098). Task-Service security local contracts falló (run 42839462129) en una aserción de prueba obsoleta: exigía que la lista administrativa apareciera como literal dentro de `getAutomationRules`, pero la implementación usa el allowlist centralizado `TICKET_ADMIN_ROLES_` y obtiene el rol mediante `getUserVerifiedRole(payload)`. El mismo fallo estaba presente en los HEAD anteriores 4be1e3db y c7dfa718; no lo introdujo C1.428. Se actualizó el contrato para comprobar el uso del allowlist central y la identidad verificada; el rerun queda pendiente.


**Seguimiento C1.430 — confirmación TASK-Service:** el HEAD d0d01c8d (commit `fix(security): honor institution-wide ownership assignment scope`) permite que el ámbito institucional global asigne propiedad a un departamento de la misma institución, sin omitir la institución ni aceptar DepartmentID vacío. El contrato `Task-Service security local contracts` pasó en run 42846982461 y `Task-Service backup and restore contract` pasó en run 42846982439. TASK-153 continúa En ejecución; la integración de endpoints TASK/EXAM y los demás criterios de aceptación siguen pendientes. Reanudar en `backend/task-service/Code.gs`, endpoints `getStudentTasks`, `getAllTasks`, `getTeacherActivity` y mutaciones, con requisitos originales en `pendientes/Dirección/Pendientes.md`, TASK-153.

## 10.96 TASK-153 / AUD-NG-386 — integración inicial EXAM (C1.438)

- EXAM incorpora `getVerifiedExamIdentity_`, `getVerifiedExamDepartmentScope_` y `assertExamResourceOwnershipForScope_`, siguiendo el contrato ya probado por ACADEMIC/ACCOUNTING y el motor USER.
- `getAllExams` y `getTeacherExamActivity` aplican identidad firmada, ámbito activo y propiedad única activa de tipo `EXAMEN`; el identificador de profesor del payload no concede acceso.
- Contratos Node dedicados de autenticación y aislamiento/tenant pasan en GitHub Actions run 42863062888. La prueba local en entorno de desarrollo no se ejecutó; CI no se registra como prueba local.
- **Límite:** el listado falla cerrado para recursos sin propiedad registrada. Aún no se implementa la creación/registro de ownership en `createExam`, ni la protección de preguntas, entregas, resultados y mutaciones. La compatibilidad del flujo completo requiere resolver ese ciclo antes de considerar integrada toda la superficie EXAM.
- **Estado:** Pendiente.
- **Siguiente:** proteger `getExamQuestions`, `submitExam`, `getExamResult`, `getStudentExams` y mutaciones; registrar propiedad al crear solo con departamento autorizado explícito; ampliar contratos locales y beta.

## 10.97 TASK-153 / AUD-NG-386 — lecturas EXAM de estudiante y tutor (C1.439)

- `getStudentExams`, `getExamQuestions` y `getExamResult` exigen identidad firmada y aplican ámbito/ResourceOwnership. El estudiante se deriva desde claims y su grado/sección se consulta en `Usuarios`; payload de identidad o perfil no autoriza.
- Padre/Tutor/Responsable requiere relación familiar vigente en `RelacionesFamiliares` (o fallback `RelacionesEstudianteTutor`) y se evalúa el ámbito del estudiante vinculado, no el payload.
- El resultado del estudiante se devuelve solo si la entrega es propia y no está Pendiente; docente debe ser propietario del examen y superar el ámbito. Respuestas de acceso no disponible no revelan existencia ni datos.
- Contrato local aislado con mocks/fixtures y parseo: PASS; GitHub Actions runs 42866518036 y 42866358902: PASS. Beta BETA-FUNC-022 sigue pendiente y no bloquea el código.
- **Estado:** Pendiente.

## 10.98 TASK-153 / AUD-NG-386 — protección de submitExam (C1.440)

- `submitExam` deriva el actor desde token firmado; ignora `payload.userId` para persistir la entrega. Solo Estudiante/Alumno puede enviar.
- Se exige examen único y activo, asignación grado/sección desde `Usuarios`, ámbito vigente del estudiante y ResourceOwnership único dentro de la institución/departamento.
- Se validan respuestas como arreglo, IDs de pregunta pertenecientes al examen y ausencia de IDs duplicados. Se aplica `IntentosPermitidos` con default 1 y se bloquean reintentos agotados.
- Parseo local y contrato aislado de envío: PASS. GitHub Actions run 42867761346 PASS en contratos EXAM. Beta BETA-FUNC-022 sigue Pendiente beta.
- **Estado:** Pendiente.


## 10.99 TASK-153 / AUD-NG-386 — protección de createExam (C1.441)

- `createExam` exige identidad firmada, ámbito departamental activo y departamento perteneciente a las asignaciones verificadas. Si existe una única asignación departamental se resuelve sin confiar en el payload; con varias se exige selección explícita autorizada. Un ámbito institucional sin departamento asignado no habilita selección arbitraria.
- La escritura exige esquema canónico de `ResourceOwnership`; registra ownership antes de examen/preguntas bajo ScriptLock y compensa las filas de las tres hojas ante errores capturables. Si falla el rollback devuelve error explícito.
- Contratos locales aislados de creación, suplantación, ámbito no autorizado, esquema inválido y rollback: PASS. Parseo local: PASS. GitHub Actions run 42870106305, HEAD exacto b497635b5cb6ea742361bbd847571c75a961c1a3: PASS en ambos contratos EXAM.
- Limitación: Sheets no ofrece transacción multihoja; una terminación abrupta entre escrituras no puede garantizarse solo con catch/rollback. No se desplegó ni se probaron servicios reales; BETA-FUNC-022 sigue Pendiente beta.
- **Estado:** Pendiente.

## 10.100 TASK-153 / AUD-NG-386 — corrección de overrides en mutaciones EXAM (C1.442)

- La revisión de `backend/exam-service/Code.gs` detectó declaraciones legacy posteriores de `gradeExamSubmission` y `deleteExamSubmission`. En JavaScript, la declaración posterior prevalecía sobre la implementación protegida anterior y permitía omitir el contexto de autorización por recurso.
- Se eliminaron únicamente esos dos handlers legacy. Se conservan las implementaciones que invocan `getAuthorizedExamSubmissionMutationContext_`, el cual valida permiso de acción, identidad firmada, examen único, propiedad `EXAMEN` y ámbito institucional/departamental.
- `updateExamStatus`, `updateExam` y `deleteExam` también conservan `getAuthorizedExamMutationContext_`. Se añadió al contrato de seguridad una comprobación de unicidad de declaración y guard esperado para los cinco endpoints de mutación.
- Commits: código `c0bbf6bb26ad1459da40b7759b52b6f61f328b3f`; contrato `798553ae147818659d176864b299c608808f9e5d`.
- Revisión estática del archivo actualizado: exactamente una declaración para cada uno de los cinco endpoints. Diff de código: eliminación exclusiva de los dos handlers legacy (40 líneas netas retiradas); prueba: 10 líneas de aserciones añadidas.
- **Pruebas locales:** NOT RUN en esta sesión; no hay checkout/runtime local disponible y el acceso de red para obtenerlo falló. No se declara PASS.
- **CI:** sin estado/check run visible para el commit final al consultar el conector; no se declara PASS. El workflow dedicado se activa por push en la rama autorizada.
- **Beta:** BETA-FUNC-022 permanece Pendiente beta; no se desplegó Apps Script ni se accedió a Sheets/Drive reales.
- **Estado:** Pendiente.
- **Siguiente acción:** continuar con las superficies técnicas pendientes de TASK-153 y mantener separada la validación del entorno desplegado.

## 10.101 TASK-153 / AUD-NG-385/386 — aislamiento de listados y lecturas directas TASK; aplicabilidad DEVELOPER (C1.443)

- `getStudentTasks` omitía ResourceOwnership para estudiantes/tutores y solo filtraba por grado/sección; dos departamentos con el mismo grado/sección podían compartir tareas en el listado. Se aplica el ámbito del estudiante relacionado y ResourceOwnership a cada tarea. Las consultas de Profesor/Administración deben superar tanto la propiedad del estudiante como el ámbito del solicitante.
- `assertTaskServiceStudentCanAccessTask` verifica ámbito y propiedad antes de habilitar lectura directa de una entrega. `getSubmissionDocumentPreviewUrl` resuelve una entrega única por archivo y delega autorización de contenido al guard común `getTaskServiceSubmissionAccess_` con operación READ_CONTENT.
- Contratos Task-Service: run 42873812361 PASS (listas estudiante/tutor y cruce de ámbitos); run 42874101082 PASS en `task-service-security-contract.test.js` y `task-service-resource-ownership.test.js`. Run 42873964908 falló por una aserción obsoleta que exigía el guard directo en preview; se alineó el contrato al guard compartido y el run posterior pasó. Run 42873635617 falló por helper ausente en fixture; corregido en el fixture y run 42873667616 PASS.
- Corrección documental C1.442: el conector no mostraba el estado al momento del checkpoint, pero Actions confirma run EXAM 42872609050 PASS en HEAD `798553ae147818659d176864b299c608808f9e5d`. Los archivos EXAM no cambiaron en los commits posteriores.
- **Aplicabilidad DEVELOPER:** `backend/developer-service/Code.gs` es un plano de control global (registro/estado de servicios, provisionamiento y diagnósticos); no se identificó un modelo de recursos por institución/departamento ni `ResourceOwnership`, `InstitutionID` o `DepartmentID` en los recursos que administra. No se impone ABAC departamental a ese plano. El campo `departamento` del registro de servicios es metadata del servicio, no propiedad de un recurso institucional. El bypass `payload.authRole` sin token sí existe, pero ya está asignado a AUD-NG-082 / TASK-645 (AUD-NG-289), P0 Pendiente; no se crea ID duplicado ni se altera ese alcance aquí.
- **Pruebas locales en este entorno:** NOT RUN; no se pudo obtener un checkout local por fallo de resolución de red. Los resultados anteriores son de GitHub Actions, no se presentan como ejecución local. No se desplegó Apps Script ni se accedió a Sheets/Drive reales.
- **Beta:** BETA-FUNC-021 se amplía para cubrir listados, intersección de ámbitos y lectura de archivos; permanece Pendiente beta. BETA-FUNC-022 permanece Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** auditar `AulasVirtuales`, `PublicacionesAnuncios` y `MaterialesEducativos` en `getVirtualClassrooms`, `getPosts` y `getStudyMaterials`; determinar la propiedad departamental del aula y el alcance de publicaciones/materiales generales antes de modificar esos contratos. Después continuar referencias compartidas, filtros/importaciones y E2E.


### Evidencia complementaria de implementación TASK Service (C1.443)

