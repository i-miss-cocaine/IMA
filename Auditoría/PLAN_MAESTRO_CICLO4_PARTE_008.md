<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_007.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 008

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_007.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 007/007; offsets Unicode [97224,113921); contenido original contiguo. -->

===============================================================================
### Seguimiento C1.917 — AUD-NG-222 / TASK-502
- USER: getAdmissionNotificationLogs limita la consulta global a institutionWide verificado; ámbito departamental exige solicitud única y ownership READ sobre SOLICITUD_ADMISION.
- Se eliminan filtros por subcadena que podían mezclar SOL-1, SOL-10 y SOL-100; lectura no crea hojas y limita salida a 200.
- Contrato Node, contratos USER focalizados y syntax-check PASS en GitHub Actions. Phase22 sigue fallando únicamente por configureSchoolDocumentTemplate ausente.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- TASK-502 y TASK-506 permanecen En ejecución.
- Siguiente: revisar getScheduleChangeNotificationLogs y getNotificationAuditLogs; continuar bindings action/resource y aislamiento institucional en cinco servicios.
===============================================================================


===============================================================================
### Seguimiento C1.918 — AUD-NG-222 / TASK-502
- USER: logs globales de cambios de horario y auditoría requieren institutionWide; getNotificationAuditLogs usa permiso dinámico para roles no administrativos.
- Las lecturas no crean hojas; el filtro por horario usa prefijo/ID exacto y evita colisiones.
- Contrato Node, contratos USER focalizados y syntax-check PASS. Phase22 continúa fallando por configureSchoolDocumentTemplate ausente.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: revisar getInternalMessages/getInternalConversations, sendInternalMessage/closeConversationThread e inbox departamental.
===============================================================================


===============================================================================
### Seguimiento C1.919 — AUD-NG-222 / TASK-502
- USER: getInternalMessages/getInternalConversations limita resultados a mensajes donde el actor verificado es remitente o destinatario; userId del payload se ignora.
- Contrato Node y syntax-check PASS en GitHub Actions; contratos USER 82–88 y ownership académico 89–90 PASS. Phase22 conserva fallo por configureSchoolDocumentTemplate.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- Hallazgos abiertos: remitente falsificable en sendInternalMessage; closeConversationThread sin ownership; getDepartmentalWorkInbox con departamento del cliente; getAppointmentBookings sin filtros puede ser global.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: cerrar mutaciones de conversaciones y revisar inbox/citas; continuar cinco servicios.
===============================================================================


===============================================================================
### Seguimiento C1.920 — AUD-NG-222 / TASK-502
- USER: sendInternalMessage vincula remitente al actor verificado, comprueba participantes del hilo y estado cerrado; closeConversationThread requiere participante.
- send/close comparten ScriptLock; test cubre lock ocupado y envío posterior al cierre. Contratos Node y syntax PASS; Phase22 sigue fallando por configureSchoolDocumentTemplate.
- Concurrencia real Apps Script, Sheets real y staging NOT RUN. BETA-FUNC-128 pendiente.
- Pendiente: autorización del destinatario/estudiante en conversación nueva; getDepartmentalWorkInbox confía en departamento del payload; getAppointmentBookings permite consulta global sin filtros.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: corregir inbox departamental y revisar citas/destinatario.
===============================================================================


===============================================================================
### Seguimiento C1.921 — AUD-NG-222 / TASK-502
- USER getAppointmentBookings limita lectura por actor/participante, expediente ownership o institutionWide; filtros cliente no conceden permisos.
- Contrato Node, syntax-check, contratos USER 82–90, ownership académico 91–100 e integridad adjuntos 102–104 PASS. Phase22 continúa fallando por configureSchoolDocumentTemplate.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- Pendiente: bookAppointment/updateAppointmentStatus sin ownership; getDepartmentalWorkInbox confía en departamento/authRole del cliente; destinatario/estudiante de mensaje nuevo.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: asegurar mutaciones de citas y derivar scope del inbox desde contexto verificado.
===============================================================================


===============================================================================
### Seguimiento C1.922 — AUD-NG-222 / TASK-502
- USER bookAppointment y updateAppointmentStatus ahora verifican actor, solicitante/participante, relación tutor o ownership y scope; cita única y ScriptLock compartido.
- Contrato Node y syntax-check PASS; USER 82–91, ownership académico 92–101 e integridad 103–105 PASS. Phase22 continúa fallando por configureSchoolDocumentTemplate.
- Lock probado en harness Node; concurrencia real Apps Script, Sheets real y staging NOT RUN. BETA-FUNC-128 pendiente.
- Pendiente: getDepartmentalWorkInbox y getAdministrativeRequests; validar solicitadoA y destinatario de mensajes.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: corregir inbox departamental y solicitudes administrativas.
===============================================================================


===============================================================================
### Seguimiento C1.923 — AUD-NG-222 / TASK-502
- USER getDepartmentalWorkInbox deriva el ámbito de la identidad/scope verificados; solicitudes departamentales requieren expediente y ownership READ; parámetros departamento/authRole del cliente no amplían permisos.
- Contrato Node y syntax-check PASS; USER 82–92, academic ownership 93–102 e integridad 104–106 PASS. Phase22 sigue fallando por configureSchoolDocumentTemplate.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- Pendiente: getAdministrativeRequests sin scope/ownership verificado; solicitadoA de citas y destinatario de mensajes nuevos; transiciones de estado.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: revisar getAdministrativeRequests y filtrar por actor/scope/ownership.
===============================================================================


===============================================================================
### Seguimiento C1.924 — AUD-NG-222 / TASK-502
- USER getAdministrativeRequests limita por actor, expediente ownership o institutionWide; userId/estudianteId cliente no amplían permisos.
- Contrato Node, syntax-check, USER 82–93, academic ownership 94–102 y firma/adjuntos 103–107 PASS. Phase22 sigue fallando por configureSchoolDocumentTemplate.
- Academic-Service, Hierarchical, UI, SACE, Task, Accounting e Identity SUCCESS. Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- Pendiente: validar solicitadoA de citas, destinatario/relación de mensajes nuevos y transiciones de estado.
- TASK-502/TASK-506 permanecen En ejecución.
- Siguiente: validar destinatarios y continuar action/resource bindings en ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.925 — AUD-NG-222 / TASK-502
- USER bookAppointment comprueba solicitadoA como usuario único/activo bajo ScriptLock.
- USER sendInternalMessage valida destinatario al abrir hilo nuevo y valida estudiante asociado por identidad propia, relación de tutor o scope/ownership del personal. Hilos ya asociados conservan contexto; un hilo sin contexto no permite añadir estudiante ajeno.
- Contratos Node de citas y mensajes y node --check PASS en GitHub Actions run 44955382293 (pasos 88–91 y 108).
- Phase22 sigue FAIL por configureSchoolDocumentTemplate; no relacionado con estos cambios.
- CLI local, Apps Script/Sheets real y concurrencia interproyecto NOT RUN; beta registrado en beta_test.txt.
- TASK-502 y TASK-506 siguen En ejecución. Siguiente: inventario action/resource de ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.926 — AUD-NG-222 / TASK-502
- ACADEMIC: ownership en update/merge/unmerge y getStudentAttendanceSummary; contratos de single auth context y attendance PASS.
- TASK: deleteFile serializado con submission writes; saveProject/deleteProject protegidos por ScriptLock. Task-Service suite y student project lock contract PASS tras actualizar fixture para el lock.
- ACCOUNTING: cargos mensuales requieren identidad, permiso, scope y ownership; nómina requiere permiso de gestor, scope institucional y ownership READ/WRITE de expedientes laborales. Contratos focalizados y syntax-check PASS.
- Node local v22.16.0: contrato aislado de attendance summary PASS. CI Node 24: attendance, monthly charges, payroll generation/employee ownership y sintaxis PASS.
- Department Scope agregador falla solo por Phase22/configureSchoolDocumentTemplate. Suite global de Exam-Service sigue fallando por accounting-school-document-binary-integrity.test.js que requiere ensureSchoolDocumentIssuedSchema_ ausente; triage pendiente.
- Apps Script/Sheets/Drive reales, staging y concurrencia interproyecto NOT RUN; beta pendiente. TASK-502 y TASK-506 siguen En ejecución.
- Siguiente: revisar assignStudentTransport/cancelStudentTransportAssignment por identidad, permiso, ownership, ruta única y rollback; luego completar inventario ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.927 — AUD-NG-222 / TASK-502
- ACADEMIC lifecycle: updateStudentLifecycleStatus y reconcileStudentLifecycleState verifican identidad, permiso, expediente único, scope/ownership; autoFix institucional y escrituras con lock/auditoría.
- ACCOUNTING transport: assign/cancel verifican actor y permiso dinámico, ownership canónico, ruta/asignación únicas, ruta activa para alta, capacidad, conflictos, idempotencia y rollback de cargos.
- Contratos focalizados de transporte, lifecycle, ownership académico, cargos/nómina y syntax PASS en GitHub Actions Node 24.22.3.
- Department Scope agregador conserva FAIL únicamente en Phase22/configureSchoolDocumentTemplate. Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN; escenarios Pendiente beta.
- TASK-502 y TASK-506 permanecen En ejecución.
- Siguiente: auditar lecturas de transporte y handlers restantes ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.928 — AUD-NG-222 / TASK-502
- TASK: uploadFile valida ownership/scope de tarea para roles administrativos. Sesiones reanudables serializan inicio, chunk, progreso, cancelación y ensamblado; helper interno evita doble lock y las sessionKey duplicadas fallan cerradas.
- Contrato Node nuevo prueba lock timeout/release, solapamiento, chunk retry sin duplicar archivo y sesión ambigua; Task-Service security local contracts PASS.
- ACCOUNTING: getPaymentVouchers/getPaymentVoucherFile/reviewPaymentVoucher mantienen el payload original para validación de scope, incluso bajo lock; permisos de lectura para Padre/Tutor dependen de relación activa y ownership. Preferencia familiar compatible con esquema legado.
- ACCOUNTING Transport Local, Identity Mapping, Hierarchical Configuration, Accounting Import Preflight y Department Reference Consumers PASS.
- Department Scope: pasos 1–117 PASS; Phase22 falla en paso 118 por función configureSchoolDocumentTemplate ausente. Apps Script/Sheets/Drive real y concurrencia interproyecto NOT RUN; BETA-FUNC-009 actualizado y pendiente de beta.
- TASK-502 y TASK-506 permanecen En ejecución.
- Siguiente: resolver Phase22 document management suite y continuar inventario action/resource restante en ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.929 — AUD-NG-065 / Phase22
- Funciones escolares y SACE restauradas/implementadas en ACCOUNTING.
- PT22-01/PT22-02 usan el mismo ID de plantilla; suite Phase22 12/12 PASS y contrato negativo PT22-09 PASS.
- PDF privado, HTML escaping, CUV/correlativo, SHA-256, rollback y consulta read-only verificados en contratos Node; SACE conserva AUSENTE/EXENTO.
- Department Scope 137/137 PASS; ACCOUNTING school document binary integrity PASS; sintaxis Apps Script PASS.
- BETA-FUNC-129 creado para Apps Script/Sheets/Drive real; estado PENDIENTE DE BETA.
- AUD-NG-222/TASK-502 y TASK-506 continúan En ejecución.
- Siguiente: continuar inventario action/resource restante en ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================


===============================================================================
### Seguimiento C1.930 — AUD-NG-222 / TASK-502 (EXAM)
- submitExam construye el contexto estudiantil dentro del lock y revalida RBAC/identidad/rol.
- createExam conserva preflight y vuelve a validar permiso, identidad, scope e institución/departamento bajo lock.
- Tests cubren revocación de sesión/permisos, contexto estudiantil invalidado, cambio de D1 a D2, lock timeout, reentrada y no-write.
- Exam-Service local 42/42 PASS; Department Scope 136/136 PASS; SACE Monotonic PASS.
- BETA-EXAM-116 pendiente de Apps Script/Sheets real.
- TASK-502 y TASK-506 siguen En ejecución.
- Siguiente: inventario action/resource de ACADEMIC y handlers restantes de ACCOUNTING/TASK/EXAM.
===============================================================================


## Resolución C1.962 — AUD-NG-383 / F11-TASK01
- Estado de implementación: RESUELTO en código/CI; la tarea F11-TASK01 existente se marca completada en su backlog.
- Evidencia: HEAD de implementación 0aa33574d9112acb0757c18b4f78ca8595d84aeb; 26/26 pruebas específicas, 26/26 suite Node.js completa, sintaxis Apps Script/JS, diff guard y workflows de seguridad PASS.
- Controles: identidad firmada, rol verificado, ámbito académico por estudiante, no confiar en ResponsableID, relación estudiante/tutor verificada, notas confidenciales redactadas, JSON fail-closed, ScriptLock, UUID y auditoría sin contenido confidencial.
- Esquema: RegistrosOrientacion no existe; fuentes reales CasosSeguimiento y CitasOrientacion. No se creó esquema duplicado.
- Pendiente: BETA-FUNC-133 para despliegue real con datos sintéticos; no bloquea el cierre de código/CI.


## Resolución C1.963 — TASK-030 / F21-Task02
- Estado: RESUELTO en código/CI tras revalidar la implementación existente; no se duplicó código.
- Evidencia: ACCOUNTING Transport Local Contracts run 45298723761 SUCCESS; 12 scripts Node.js 24 PASS; incluye TASK-030 transport-access-scope y 24 aserciones guardian ABAC.
- Alcance: identidad verificada, permisos RBAC, relaciones familiares vigentes, titularidad de estudiante, ruta/viaje y expediente laboral para personal; auditoría de denegaciones; sin endpoint público GPS.
- Límite: la suite histórica Fase 21 207/207 no se reejecutó; no hubo despliegue ni pruebas contra hojas reales.
- Pendiente: BETA-FUNC-134 con usuarios y datos sintéticos.


===============================================================================
## AUD-NG-393 — Recuperar y reconciliar los bloques de tareas ausentes del backlog
- Origen: hallazgo de continuidad C1.964.
- Prioridad: P0 para integridad del plan; no bloquea trabajo independiente del portal.
- Alcance: recuperar 672 IDs ausentes (671 asignados a Otros, 1 a Docente) y reconciliar 9 IDs actuales no indexados; preservar todos los requisitos y evidencias.
- Criterios: recuperar texto original íntegro desde la rama autorizada y fuentes originales; no inventar requisitos desde títulos; reconciliar la totalidad de los IDs del Plan Maestro y de los backlogs; conservar historial.
- Estado: Pendiente.
- Checkpoint: C1.964.
===============================================================================
