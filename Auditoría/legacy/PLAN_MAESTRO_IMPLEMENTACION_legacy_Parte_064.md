<!-- Plan Maestro original; parte 064/071; offsets Unicode [1029874,1046822); contenido original contiguo. -->

### Continuidad C1.918 — AUD-NG-222 / TASK-502 (sin cierre)
- getScheduleChangeNotificationLogs y getNotificationAuditLogs ahora exigen identity/scope institutionWide; auditoría usa permiso dinámico para roles no administrativos y privilegio global Admin/Developer. Las lecturas ya no crean hojas. El filtro de horario usa prefijo/identificador exacto.
- Contrato Node cubre scope departamental denegado, institutionWide permitido, permiso dinámico denegado/permitido, identidad ausente y colisión HOR-1/HOR-10.
- GitHub Actions run 44949449309: contratos USER 82–87 y ownership académico 88–90 PASS; syntax-check 102 PASS. El workflow agregado falla solo en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios del commit bc11bd22: Academic-Service, Hierarchical Configuration, Task-Service, SACE, Identity y Accounting Import SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Estado: Pendiente.


### Continuidad C1.919 — AUD-NG-222 / TASK-502 (sin cierre)
- getInternalMessages exige identidad verificada y solo devuelve filas donde el actor es remitente o destinatario; ignora userId del cliente. getInternalConversations hereda el control. Lectura no crea hoja.
- Contrato Node integrado al workflow: consulta de conversación propia, conversación ajena, userId falsificado, listado propio, identidad ausente y hoja ausente.
- GitHub Actions run 44949766331: contrato nuevo USER paso 88 PASS; contratos USER 82–87, ownership académico 89–90 y syntax-check 103 PASS. Workflow agregado falla solo en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios del commit 647365b3: Task-Service, Academic-Service, Identity, SACE, UI, Hierarchical Configuration y Accounting Import SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Hallazgos pendientes: sendInternalMessage permite remitenteId falsificado; closeConversationThread no valida participación; getDepartmentalWorkInbox confía en departamento del cliente; getAppointmentBookings puede devolver todas las citas sin filtro.
- Estado: Pendiente.


### Continuidad C1.920 — AUD-NG-222 / TASK-502 (sin cierre)
- sendInternalMessage exige remitente igual al actor verificado, valida la pareja de participantes para hilos existentes, conserva el estudiante asociado y rechaza hilos cerrados. closeConversationThread exige participación. Ambas mutaciones comparten ScriptLock y serializan envío/cierre; Utilities.getUuid evita colisión de mensaje.
- Contrato Node integrado: remitente falsificado, destinatario ajeno, hilo cerrado, lock ocupado, cierre por no participante, cierre autorizado, envío posterior al cierre y fallo de notificación después de persistir.
- GitHub Actions run 44950066951: contratos de conversación pasos 88–89 PASS; USER 82–87 y ownership académico 90–92 PASS; syntax-check 104 PASS. El agregado falla únicamente en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios del commit 708f6681: Academic, UI, Accounting Import, Hierarchical Configuration, SACE, Task e Identity SUCCESS. Lock probado con harness Node; concurrencia real Apps Script NOT RUN.
- Pendiente: validar destinatario/estudiante al crear conversaciones nuevas; getDepartmentalWorkInbox confía en departamento/authRole del cliente; getAppointmentBookings permite consultas sin filtros.
- Estado: Pendiente.


### Continuidad C1.921 — AUD-NG-222 / TASK-502 (sin cierre)
- getAppointmentBookings exige identidad verificada. Usuarios sin scope institucional solo ven citas donde participan; personal departamental requiere expediente único y assertRecordOwnership EXPEDIENTE_ESTUDIANTE/READ; institutionWide conserva consulta global. Filtros cliente no conceden acceso y la lectura no crea hojas.
- Contrato Node cubre citas propias, solicitante tutor, filtro de otro usuario, scope departamental, ownership denegado, institutionWide, identidad ausente y hoja ausente.
- GitHub Actions run 44950486345: contrato nuevo paso 90 PASS; USER 82–89, ownership académico 91–100, integridad binaria/adjuntos 102–104 y syntax-check 105 PASS. El agregado falla solo en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios del commit 54005cbc: Academic, Task, Identity, UI, Hierarchical, SACE y Accounting Import SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Pendiente: bookAppointment y updateAppointmentStatus no validan solicitante/participante; getDepartmentalWorkInbox confía en departamento/authRole del payload; sendInternalMessage necesita revisar destinatario y estudiante asociado.
- Estado: Pendiente.


### Continuidad C1.922 — AUD-NG-222 / TASK-502 (sin cierre)
- bookAppointment exige solicitante igual al actor verificado; estudiante asociado requiere ser el propio actor, relación tutor con permiso académico o ownership institucional/departamental. Usa ScriptLock y UUID.
- updateAppointmentStatus resuelve cita única y exige destinatario asignado o scope institucional/departamental del expediente. Usa el mismo ScriptLock.
- getGuardianPermissionKeyForAction_ incluye appointment en permisoAcademico.
- Contrato Node integrado: requester falsificado, estudiante propio/tutor, tutor sin contexto, staff con/sin ownership, lock ocupado, destinatario de cita, requester no autorizado, scope departamental/global y cita duplicada.
- GitHub Actions run 44950868005: contratos USER citas pasos 90–91 PASS; USER 82–89, ownership académico 92–101, integridad binaria/adjuntos 103–105 y syntax-check 106 PASS. Workflow agregado falla solo en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios del commit 95e2ca36: Academic, Task, Identity, UI, Hierarchical, SACE y Accounting Import SUCCESS. Lock probado en harness Node; concurrencia real Apps Script NOT RUN.
- Pendiente: getDepartmentalWorkInbox confía en departamento/authRole del cliente; getAdministrativeRequests requiere revisión de scope; solicitadoA necesita validación de destinatario institucional; sendInternalMessage requiere relación/recipient para conversaciones nuevas.
- Estado: Pendiente.


### Continuidad C1.923 — AUD-NG-222 / TASK-502 (sin cierre)
- getDepartmentalWorkInbox exige identidad y scope institucional. institutionWide puede listar global o filtrar por asignado exacto; scope departamental ignora departamento/authRole del cliente y exige expediente único + assertRecordOwnership EXPEDIENTE_ESTUDIANTE/READ. Solicitudes sin estudiante verificable quedan fuera. Respuesta conserva forma y devuelve metadata de rol verificado; lectura no crea hojas.
- Contrato Node integrado: parámetro departamento falsificado, aislamiento por expediente, denegación sin ownership, filtro exacto institutionWide, identidad/scope ausentes y hoja ausente.
- GitHub Actions run 44951251842: contrato nuevo paso 92 PASS; USER 82–91, academic ownership 93–102, integridad 104–106 y syntax 107 PASS. Workflow agregado falla solo en Phase22 por configureSchoolDocumentTemplate.
- Workflows complementarios de los commits 50e5b19b/3763344b: Identity, Hierarchical, Accounting Import, SACE, Task, UI y Academic SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta pendiente.
- Pendiente: getAdministrativeRequests puede ser global sin scope; solicitadoA de citas requiere validación de usuario institucional activo; destinatario/relación en conversación nueva; transiciones de estado.
- Estado: Pendiente.


### Continuidad C1.924 — AUD-NG-222 / TASK-502 (sin cierre)
- getAdministrativeRequests vuelve a verificar sesión con getUserVerifiedRole; sin scope institucional, solo devuelve solicitudes del actor; para Estudiante/Alumno fija estudianteId al actor. Scope departamental exige expediente único y assertRecordOwnership EXPEDIENTE_ESTUDIANTE/READ; institutionWide permite cola global. Filtros cliente no conceden acceso.
- Lectura con getSheetByName; conserva adjuntoUrl vacío y metadatos de integridad. Fixtures de Academic y persistencia de adjuntos actualizados para representar scope y hoja existente.
- Contrato Node cubre student/guardian spoof, scope departamental, filtro que solo restringe, ownership denegado, institutionWide, no-scope, identidad ausente y hoja ausente.
- GitHub Actions run 44951918999: USER 82–93, academic ownership 94–102, firma/adjuntos 103–107 y syntax 108 PASS. El único fallo es Phase22 paso 109 por configureSchoolDocumentTemplate.
- Academic-Service workflow 44951745539 SUCCESS; Hierarchical, UI, SACE, Task, Accounting e Identity SUCCESS. Apps Script/Sheets real y concurrencia interproyecto NOT RUN.
- Pendiente: solicitadoA en bookAppointment no valida usuario institucional activo; sendInternalMessage no valida destinatario/relación de estudiante en conversación nueva; transiciones de estado de citas; completar action/resource bindings en ACADEMIC/ACCOUNTING/TASK/EXAM.
- Estado: Pendiente.


### Continuidad C1.926 — AUD-NG-222 / TASK-502 (sin cierre)
- Se completaron incrementos locales de ownership para ACADEMIC (update/merge/unmerge/attendance summary), locks compartidos en TASK (deleteFile/saveProject/deleteProject) y scope/ownership en ACCOUNTING (cargos mensuales, nómina y expedientes laborales).
- Contratos focalizados y sintaxis de los cambios pasan en GitHub Actions; Task-Service local contracts y student project lock contract PASS. El workflow Department Scope agregador conserva fallo Phase22 por configureSchoolDocumentTemplate ausente.
- El workflow Exam-Service que ejecuta toda la suite Node revela un fallo existente en accounting-school-document-binary-integrity.test.js: falta ensureSchoolDocumentIssuedSchema_ en accounting-service/Code.gs. No se considera aprobado ni se atribuye a los cambios de este checkpoint.
- Attendance summary: contrato aislado Node local v22.16.0 PASS y CI Node 24 PASS. Apps Script/Sheets reales y concurrencia interproyecto quedan Pendiente beta.
- Siguiente elegible: auditar asignación/cancelación de transporte en ACCOUNTING; después continuar los handlers restantes de ACADEMIC/ACCOUNTING/TASK/EXAM. TASK-502 y TASK-506 siguen En ejecución.


### Continuidad C1.927 — AUD-NG-222 / TASK-502 (sin cierre)
- ACADEMIC: updateStudentLifecycleStatus y reconcileStudentLifecycleState ahora validan identidad, permiso, expediente único, ownership y scope institucional donde corresponde; escrituras con lock y auditoría. Contrato Node cubre permisos, ownership, duplicados, read-only, autoFix y lock.
- ACCOUNTING: asignación/cancelación de transporte validan identidad/permiso dinámico, ownership canónico del expediente, ruta/asignación únicas, ruta activa para asignar, vehículo/capacidad, duplicados y rollback de cargos/asignación bajo ScriptLock.
- Contrato local aislado ACCOUNTING Transport Local Contracts run 44958593202: syntax, transporte mensual/prorrateo/rollback, ownership/concurrencia, período de cargos y nómina PASS en Node 24.22.3.
- Department Scope run 44958593117: contratos ACADEMIC lifecycle (99), ownership académico (94–100), transporte (66–68, 104), cargos/nómina (102–103) y syntax (114) PASS. El agregado conserva FAIL solo en Phase22 por configureSchoolDocumentTemplate ausente.
- Apps Script/Sheets real, staging y concurrencia entre proyectos NOT RUN; escenarios añadidos a beta_test.txt. TASK-502/TASK-506 siguen En ejecución.
- Siguiente: revisar getTransportAssignments/getTripPassengerManifest/getTransportRoutes para confirmar aislamiento de lecturas y continuar handlers restantes ACADEMIC/ACCOUNTING/TASK/EXAM.


### Continuidad C1.928 — AUD-NG-222 / TASK-502 (sin cierre)
- TASK-Service: uploadFile ahora aplica ownership/scope también a roles administrativos. Las sesiones reanudables serializan inicio, chunk, progreso, cancelación y ensamblado mediante ScriptLock; las llamadas internas evitan reentrada; IDs de sesión duplicados fallan cerrados. Contrato Node verifica solapamiento, lock timeout/release, chunk retry idempotente y sesión ambigua.
- ACCOUNTING: lecturas de comprobantes de pago preservan contexto de payload durante permisos/scope, incluidas revalidaciones bajo lock; Padre/Tutor pueden listar/descargar comprobantes únicamente con relación/ownership válido. Preferencias de crédito familiar migran esquema legado antes de lectura.
- BETA-FUNC-009 incorpora prueba concurrente de fragmentos y cancelación/finalización; sigue Pendiente de ejecución real en Apps Script/Drive.
- Task-Service security local contracts run 44961081179, ACCOUNTING Transport Local run 44961384630, Identity mapping 44961384530, Hierarchical Configuration 44961384529, Accounting Import Preflight 44961384531 y Department Reference Consumers 44961384527 SUCCESS.
- Department Scope run 44961542948: pasos 1–117 PASS; falla Phase22 (paso 118) porque falta configureSchoolDocumentTemplate en ACCOUNTING; el contrato requiere más funciones de documentos escolares aún ausentes. Sin Apps Script/Sheets/Drive real ni concurrencia interproyecto.
- TASK-502 y TASK-506 continúan En ejecución. Siguiente: resolver Phase22 y después continuar el inventario action/resource restante en los cinco servicios.


### Continuidad C1.929 — AUD-NG-065 / Phase22
- Se restauró el conjunto de funciones escolares y SACE requerido por tests/regression/phase22-document-management-suite-contract.test.js. PT22-01 y PT22-02 comparten el ID de plantilla PLANTILLA-TEST-CONSTANCIA.
- Emisión PDF: valida estructura binaria, escapa valores HTML, usa carpeta/archivo privado, SHA-256, CUV/correlativo, lock y rollback si no persiste DocumentosEscolaresEmitidos. Verificación CUV no crea hojas y detecta archivo ausente, compartido o alterado.
- SACE: verificación de compatibilidad por columnasReporte/columnasDetectadas; AUSENTE y EXENTO preservados; suite falla explícitamente si algún caso falla.
- Department Scope run 44962416432 SUCCESS 137/137; PT22 suite (paso 118), binary integrity (120) y syntax-check (117) PASS. Workflows ACCOUNTING Transport, Identity Mapping, Hierarchical Configuration, Department Reference Consumers, Accounting Import Preflight y Library Circulation Concurrency SUCCESS.
- AUD-NG-065 completado en contratos Node aislados. BETA-FUNC-129 creado y queda pendiente de ejecución en Apps Script/Sheets/Drive reales.
- AUD-NG-222/TASK-502 y TASK-506 continúan En ejecución. Siguiente: inventario action/resource restante en ACADEMIC/ACCOUNTING/TASK/EXAM y pruebas focalizadas sin repetir evidencia vigente.


### Continuidad C1.930 — AUD-NG-222 / TASK-502 (EXAM)
- Hallazgo TOCTOU en submitExam: el contexto de estudiante/scope se calculaba antes de ScriptLock. Se mueve la construcción del contexto dentro del lock y se revalidan permiso, identidad, userId y rol antes de submitExamUnlocked_.
- Hallazgo TOCTOU en withAuthorizedExamCreation_: la asignación departamental se calculaba antes de lock y se reutilizaba. Se mantiene preflight, pero RBAC/identidad/rol/scope/departmentId se verifican de nuevo dentro de la sección crítica.
- Contratos cubren permiso revocado, sesión/identidad revocada, perfil/contexto estudiantil invalidado, adscripción cambiada de D1 a D2, lock timeout, reentrada y ausencia de escrituras ante denegación.
- Auditoría estática de funciones EXAM con ScriptLock confirmó que las únicas rutas con contexto/scope anterior al lock eran submitExam y createExam; ambas corregidas. Los demás wrappers ya construyen contexto dentro del lock.
- Exam-Service security local run 44963334570 SUCCESS 42/42; Department Scope 44963151092 SUCCESS 136/136; SACE Monotonic Source Revision 44963151083 SUCCESS.
- BETA-EXAM-116 creado para verificar en Apps Script/Sheets la revocación/cambio de rol/scope durante espera real de lock. Pendiente beta.
- TASK-502 sigue En ejecución; TASK-506 depende de TASK-502. Siguiente: continuar inventario action/resource en ACADEMIC y handlers restantes de ACCOUNTING/TASK/EXAM.



### Continuidad C1.958 — TASK-020 / devolución y recepción de activos bajo custodia
- TASK-020 completada en código: devolución ligada a asignación activa, ledger histórico append-only, acta PDF privada e íntegra, identidad autenticada del receptor, evidencias privadas sin mutar permisos de archivos externos y mantenimiento automático por daños/faltantes.
- El estado maintenance bloquea reasignación; al completar la orden, el activo sin custodio pasa a available con evento de historial y rollback.
- Contratos Node.js 24.22.3: devolución/custodia, UI, catálogo y regresiones de activos PASS; sintaxis Apps Script/JS PASS.
- Department Scope run 45286954207 SUCCESS en SHA acabdec1e2b378705418cbc903d2693db79de2da; UI Accessibility run 45286894600 SUCCESS en SHA 79ed1c616a728722af0bed8de15a931d0c8fceed.
- BETA-FUNC-131 registra las verificaciones pendientes de Apps Script/Sheets/Drive reales; permanece Pendiente beta y no bloquea implementación.
- Siguiente tarea elegible: TASK-021 (P0), transferencias transaccionales entre almacenes; reutilizar la evidencia vigente de TASK-019 y cerrar únicamente brechas restantes.


