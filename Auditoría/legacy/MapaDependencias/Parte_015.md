### Backend documental
- uploadStudentDocument (Code.gs 10572-10707) acepta solicitudId/expedienteId, comprueba 10 MB y 0 bytes, crea Drive file y registra DocumentosEstudiante. Confía en MIME de data URL o asigna PDF por defecto; no valida Magic Bytes ni extensión; permite WEBP.
- getStudentDocuments (10708-10785) filtra por IDs sin validar pertenencia; si faltan ambos IDs devuelve todos los documentos; devuelve driveFileId y driveUrl.
- updateDocumentStatus (10836-10854) cambia estado por documentoId sin validación de transición, pertenencia ni log estructurado.
- getPendingDocumentsReport (10855-10922) usa cuatro requisitos fijos, no año/grado y no es invocado por los consumidores inspeccionados.
- checkAndNotifyExpiringStudentDocuments (10923-10985) envía alertas de vencimiento, pero no sustituye un panel de pendientes/rechazados para familia y Dirección.

### Interfaz y permisos
- admision.html updateDocumentRequirementsList (519-538) presenta listas estáticas por grado; no contiene file input/carga.
- js/student.js no tiene referencias a uploadStudentDocument/getStudentDocuments/getSecureDocumentStream.
- js/secretary.js loadAdmissionApplicantDocuments (297-337) consulta y muestra documentos; updateApplicantDocumentStatusAction (339-356) ofrece solo Aceptado/Rechazado. El enlace usa driveUrl directo.
- ROLE_PERMISSIONS concede uploadStudentDocument a perfiles administrativos; Estudiante/Alumno no tiene ese permiso.
- getSecureDocumentStream (Code.gs 2485-2508) no tiene case en doPost; assertRecordOwnership (2399-2413) confía en role/IDs del payload y autoriza cualquier rol no vacío que no sea estudiante con ID distinto.

### Conversión y consistencia
- convertAdmissionToStudent (2156-2392) actualiza expedienteId en documentos asociados a solicitudId, sin duplicar el archivo físico, pero silencia errores de migración y continúa tras marcar Convertida.
- El bloqueo revisa solo estados Pendiente/Rechazado; no comprueba requisitos faltantes, EnRevision, Requiere_Sustitucion ni vencimiento. allowIncompleteOverride se acepta desde payload.
- uploadStudentDocument intenta versionado, pero silencia error al escribir historial y puede reemplazar el registro vigente sin versión histórica persistida.

### Reconciliación de tareas
TASK-038 (Magic Bytes); TASK-134/TASK-144 (SHA-256/deduplicación/integridad); TASK-135 (custodia/versionado); TASK-140 (sensibilidad); TASK-142 (streaming autenticado); TASK-146 (bitácora forense); TASK-153 (ABAC); AUD-NG-232/TASK-512 (recuperación de conversión); AUD-NG-233/TASK-513 (bloqueo fail-closed); AUD-NG-145 (logs); AUD-NG-161 (pruebas); TASK-118 (IDs). No se crean IDs globales nuevos.

**Pruebas:** inspección estática/manual. No se ejecutaron runtime, Drive, HTTP, concurrencia ni suites.


## TAREA-F5-007 — entrevistas y evaluaciones de admisión (C1.201)

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-007.md.  
**HEAD auditado:** f481f6950f9d8e9ff51322ce158a4b5e7741db58.  
**Código:** ACADEMIC Code.gs SHA daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc; secretary.js SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; dashboard-secretaria.html SHA fa0d8c23aace24a6acab2d4956398a7f5e1309b8.

### Flujo y dependencias
- dashboard-secretaria.html (268-296) -> modal de expediente -> secretary.js/openAdmissionDetailModal (176-180) -> loadAdmissionInterviews/loadAdmissionEvaluations.
- secretary.js (367, 419-420, 446, 1466, 1505) -> fetchApi -> ACADEMIC endpoints getAdmissionInterviews, scheduleAdmissionInterview, recordInterviewOutcome, getAdmissionEvaluations y saveAdmissionEvaluation.
- ACADEMIC doPost (847-852) -> endpoints Code.gs 1594-1747.
- getOrCreateSheet (148-150) -> EntrevistasAdmision y EvaluacionesAdmision; ambas enlazan solicitudId con SolicitudesAdmision por referencia textual, sin validación referencial al programar/guardar.
- scheduleAdmissionInterview -> EntrevistasAdmision; consulta conflictos por evaluador/fecha y appendRow. No adquiere LockService; genera ID con skipLock=true (1622; generador 2107-2145).
- getAdmissionInterviews -> filtro opcional por solicitudId/evaluadorUserId del payload; sin comparación con _verifiedUserId.
- recordInterviewOutcome -> cambia estado/observaciones en fila existente; sin máquina de estados, lock, evento de auditoría ni verificación de evaluador asignado.
- saveAdmissionEvaluation -> appendRow en EvaluacionesAdmision; captura _verifiedUserId como evaluador, pero no verifica asignación ni valida rúbrica/escala/dictamen.
- getAdmissionEvaluations -> filtra solo por solicitudId; devuelve todos los evaluadores de esa solicitud.
- updateAdmissionStatus (1996-2003) -> consulta evaluaciones existentes y bloquea Pendiente/Reprobado; no verifica faltantes del catálogo obligatorio por grado.
- js/api.js/auth.js -> sessionToken no se conserva ni transmite; ampliar AUD-NG-001.
- Renderizadores secretary.js (369-390; 1468-1483) -> innerHTML con campos persistidos sin escape; ampliar AUD-NG-235.

### Hallazgos y controles relacionados
- AUD-NG-001: autenticación de las cinco acciones protegidas.
- AUD-NG-234/TASK-514: lock, conflicto concurrente, estados y transiciones.
- AUD-NG-145: actor verificado y registro inmutable de cada cambio.
- AUD-NG-235: XSS por interpolación en innerHTML.
- AUD-NG-161: ausencia de pruebas conductuales.
- TAREA-AD-03/AUD-NG-153: aislamiento por asignación/ámbito del evaluador.
- AUD-NG-233/TASK-513: guardia fail-closed ante evaluaciones obligatorias ausentes.

**Resultado:** existen las tablas, cinco endpoints y paneles de consulta, pero no hay grupos, reprogramación/cancelación/notificaciones, autorización por evaluador, políticas por grado, excepción firmada ni bitácora completa. El bloqueo de admisión falla abierto cuando no existe fila de evaluación requerida. Dictamen NO CUMPLE.

**Tareas derivadas:** F5-007-A01 programación/estados/concurrencia; A02 ABAC por evaluador y sesión; A03 políticas por grado y bloqueo fail-closed; A04 rúbricas/escala/excepciones; A05 bitácora y renderizado seguro; A06 pruebas. Ver criterios de aceptación en el informe.


## C1.202 - TAREA-F5-008: listas de espera y prelación

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-008.md.  
**HEAD auditado:** 81f3c565fadc9114372cb993bb00c51082e8b56f.  
**Dictamen:** NO CUMPLE.  
**Fuente de requisitos:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, líneas 2057-2089 (12 requisitos, 10 criterios).

### Flujo de datos y dependencias
- dashboard-secretaria.html (253-266) -> modal de solicitud -> secretary.js/openAdmissionDetailModal (176-188) -> loadAdmissionWaitlistStatus(solicitudId).
- secretary.js 1521-1562 -> ACADEMIC/getWaitlist({}) -> backend/academic-service/Code.gs 1813-1847 -> ListaEsperaAdmision + SolicitudesAdmision; backend devuelve aspiranteNombre e identificacion de cada registro, cliente filtra por solicitudId.
- secretary.js 1564-1592 -> addToWaitlist -> Code.gs 1750-1811 -> SolicitudesAdmision + ListaEsperaAdmision + SecuenciasIDs. Puntaje fijo por criterios del payload; posición por conteo de filas En_Espera; escribe En_Espera directamente.
- secretary.js 1594-1612 -> offerWaitlistSlot -> Code.gs 1876-1899 -> actualiza EstadoOferta y FechaExpiracionOferta; no consulta OfertaAcademica/checkEnrollmentCapacity ni identifica VacanteID.
- secretary.js 1614-1638 -> reorderWaitlist -> Code.gs 1849-1874 -> cambia solo una posición y justificación; no reindexa grupo.
- ACADEMIC/respondToWaitlistSlot (1901-1925) -> cambia estado; si Aceptar llama updateAdmissionStatus(Admitida) después de escribir Oferta_Aceptada. No hay lock/rollback; rechazo no libera ni promueve.
- getOrCreateSheet (152-153) crea ListaEsperaAdmision con 12 columnas; no incluye OfertaID/VacanteID, actor de cambios ni historial append-only.
- ACADEMIC ROLE_PERMISSIONS (168-260): Director/Secretaría/Secretaria/Administrador tienen operaciones; Padre/Tutor/Responsable no tienen getWaitlist ni respondToWaitlistSlot.
- validateRolePermission (524-544) exige token; js/api.js/auth.js no lo conservan/transmiten, ampliar AUD-NG-001.
- checkEnrollmentCapacity (11025-11114) cuenta Matriculas y Solicitudes Admitida, no Plaza_Ofrecida; tryLock false no aborta, ampliar AUD-NG-179/TAREA-F5-010.
- generateInstitutionalId (2107-2148) permite skipLock; addToWaitlist lo llama skipLock=true, ampliar AUD-NG-234/TASK-514.
- USER/sendMultiChannelNotification (4818-4893) existe, pero no se invoca desde oferta/rechazo/expiración waitlist; ampliar TAREA-F5-011.
- student.js 264-345 muestra estado/cronología En_Espera, no posición ni botones de oferta/respuesta; ampliar TAREA-F5-012.

### Hallazgos y controles relacionados
- AUD-NG-001: propagación de sessionToken.
- AUD-NG-179 y TAREA-F5-010: lock timeout y capacidad/cupos.
- AUD-NG-234/TASK-514: skipLock, exclusión mutua y transiciones.
- AUD-NG-145: actorUserId e historial durable de movimientos.
- AUD-NG-161: pruebas de regresión.
- AUD-NG-233/TASK-513: política fail-closed de cupos.
- TAREA-F5-011: notificaciones de oferta/liberación.
- TAREA-F5-012: posición/aceptación/rechazo familiar y aislamiento IDOR.

**Resultado:** la tabla/endpoints existen, pero la posición no usa prelación, las ofertas no reservan vacantes, no hay lock ni expiración, rechazo no avanza al siguiente, familia no puede consultar/responder y la bitácora no conserva todos los movimientos. Dictamen NO CUMPLE.

**Tareas derivadas:** F5-008-A01 elegibilidad y prelación; A02 reserva atómica/capacidad; A03 estados/expiración/promoción; A04 consulta/respuesta familiar; A05 notificaciones/trazabilidad; A06 vista administrativa; A07 pruebas. Ver criterios en el informe.


## Fase 5 - Vinculación familiar y permisos por tutor (TAREA-F5-009, C1.203)

- USER: createLinkInvitation/acceptLinkInvitation -> InvitacionesVinculacion/RelacionesFamiliares; validateContextualAccess llama getGuardianStudents sin sessionToken; revokeFamilyLink/updateFamilyLinkPermissions; getGuardianApplicants filtra por email/substring.
- ACADEMIC: validateContextualAccess no valida relación familiar; getStudentFile/getStudentDocuments/getStudentAttendanceSummary/getStudentTimeline no verifican vínculo por recurso; validador aislado usa tablas legacy; convertAdmissionToStudent/saveStudentGuardian mantienen rutas sin aceptación.
- Datos: RelacionesFamiliares/RelacionesEstudianteTutor/RelacionesTutores/TutoresEstudiantes no forman fuente canónica; encabezados no coinciden con columnas escritas.
- Ampliar sin duplicar: AUD-NG-001/036/105/123/136/145/161/232/TASK-512/233/TASK-513/234/TASK-514. Coordinar TAREA-F5-011 y F5-012.
- Dictamen: F5-009 NO CUMPLE. Informe AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-009.md.
- Subtareas: F5-009-A01 modelo canónico; A02 invitación segura/atómica; A03 autorización transversal; A04 permisos granulares; A05 administración UI/RBAC; A06 interfaz/entrega; A07 trazabilidad; A08 pruebas.


## Fase 5 - Capacidad, reservas y matrículas (TAREA-F5-010, C1.204)

- OfertaAcademica: esquema canónico de 11 columnas; createAcademicOffer escribe 7 valores con índices incompatibles y no persiste CapacidadMax.
- Capacidad: checkEnrollmentCapacity no aborta si tryLock falla; reservas Admitida se filtran por año/grado, no sección; fallback de sección/capacidad abierto.
- Rutas: registerStudentEnrollment no usa lock ni checkEnrollmentCapacity; createStudentEnrollment acepta skipLock/isInternalCall; conversión/estado/lista de espera dependen de control incompleto.
- Reservas: expiración solo excluye del conteo, no persiste estado ni evento; falta historial completo de reserva/liberación.
- Sobrecupo: forceCapacityOverride booleano no verifica identidad/rol/firma de Dirección; evento de log no prueba autorización.
- Reporte: getEnrollmentCapacityReport existe pero no tiene dispatch/RBAC; UI consulta año/grado y omite sección.
- Dependencias: ampliar TASK-477/AUD-NG-179 (timeout LockService), AUD-NG-234/TASK-514 (bypass/atomicidad), AUD-NG-145 (bitácora), AUD-NG-161 (pruebas); coordinar TAREA-F5-008 (lista de espera), F5-011 (notificaciones) y F5-012 (portal familiar).
- Dictamen: F5-010 NO CUMPLE. Informe AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-010.md.
- Subtareas locales F5-010-A01..A08: esquema; conteo por sección; atomicidad; ciclo de reserva; override firmado; reporte/UI; bitácora/reconciliación; pruebas.


### TAREA-F5-010-A01 (C1.205) - Adaptador de esquema OfertaAcademica

- `getAcademicOfferColumnMap(sheet, ensureOptionalColumns)` identifica OfertaID/AnoID/SedeID/Grado/Seccion/AsignaturaID/PlanID/Modalidad/CapacidadMax/Estado/CodigoClase por encabezado y conserva lectura de hojas legacy de siete columnas.
- `createAcademicOffer` escribe por mapa, valida capacidad y estado, agrega solo columnas opcionales faltantes y versiona la caché.
- Lectores actualizados: `getAcademicOffers`, `getCoordinatorOverview`, `generateAutoSchedules`, `getStudentSchedule`, `checkEnrollmentCapacity`, `getEnrollmentCapacityReport`, `getSectionCapacityAnalyticsReport`.
- Suite estática ampliada en `tests/regression/academic-grading-suite.js`. Prueba local mock del adaptador: 12 aserciones PASS; no equivale a persistencia real de Apps Script/Sheets.
- Backup inmutable del archivo anterior: blob Git SHA daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc. Nuevo blob Code.gs: df87a2eea9f0ef79d0b966d03fd5bbe432003df5.
- Estado A01: En ejecución, pendiente round-trip real y revisión externa.


## Fase 5 - Notificaciones automáticas y seguimiento de admisión (TAREA-F5-011, C1.206)

- ACADEMIC/createAdmissionRequest (984-1109) y updateAdmissionStatus (1928-2059) invocan sendMultiChannelNotification como global protegido por typeof; ACADEMIC no define esa función. La única definición está en USER/sendMultiChannelNotification (4818-4893), otro microservicio; no se encontró productor interservicio autenticado. Las llamadas pueden omitirse silenciosamente.
- No hay productores de notificación en scheduleAdmissionInterview/recordInterviewOutcome (1595-1689), addToWaitlist/offerWaitlistSlot/respondToWaitlistSlot (1750-1925) ni convertAdmissionToStudent (2156-2392), incluida la creación de InvitacionesVinculacion.
- BandejaNotificaciones: inicialización legacy de 9 columnas (USER 889), escritura de 12 columnas en otro orden (4868-4882), lector getPendingReminders usa índices legacy (6521-6545); getAdmissionNotificationLogs asume esquema de 12 campos (4937-4971).
- retryFailedNotificationsQueue (4761-4815) es síncrono; sin trigger programado localizado, maxRetries, nextAttemptAt ni backoff; fallos no incrementan intentos/estado. No figura en ROLE_PERMISSIONS de Secretaría/Director/Subdirector.
- getNotificationPreferences devuelve valores fijos y no lee PreferenciasNotificacion; sendMultiChannelNotification no consulta getUserSettings ni preferencias.
- El sender marca Entregado por defecto, no acredita recibo del proveedor y no registra transiciones en BitacoraTraceability; solo appendRow y logStructuredEvent. La deduplicación check-then-append no es atómica.
- secretary.js 191, 1357-1402 y dashboard-secretaria.html 198-205 permiten consultar historial; no hay reenvío manual individual. Plantilla solo HTML, sin body texto plano, escape contextual ni validación de enlace.
- Dictamen F5-011 NO CUMPLE. Informe AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-011.md; subtareas locales A01-A09.
- Dependencias: ampliar AUD-NG-083 (interservicio HMAC), AUD-NG-145 (trazabilidad/PII), AUD-NG-161 (pruebas), AUD-NG-176/TASK-474 (outbox/cola), AUD-NG-177/TASK-475 (HTML/secretos) y TASK-422 (preferencias). Coordinar F5-007-A05, F5-008-A05, F5-009-A06 y F5-012. No crear IDs globales duplicados.


