- **Archivos/módulos:** `backend/user-service/Code.gs`, `registerDocumentSignature`, `FirmasConformidades`, visor de documentos, plantillas y portal CUV.
- **Dependencias/riesgos:** F31-Task07/13, F33-Task07, F40 seguridad documental; riesgo de afirmaciones legales incorrectas o confusión entre consentimiento y firma certificada.
- **Alcance:** clasificación, advertencia y gobernanza legal; no declarar cumplimiento de firma avanzada ni implementar PKI sin análisis jurídico/técnico.
- **Criterios de aceptación:** leyenda clara y visible; catálogo de trámites con nivel de firma requerido; conformidad ligada a usuario/documento/hash; aprobación de texto por asesoría legal; rutas que requieren firma avanzada bloqueadas o derivadas al proveedor autorizado; pruebas de presentación y auditoría.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría concluye que el token actual es conformidad digital interna, no firma avanzada PKI.

---

<!-- ID: F39-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK05] Crear bandeja de vinculación asistida de documentos históricos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** 3.5 y CAR-F39-05; P16 no aprobado.
- **Severidad:** Alta / P1 según plan G. **Objetivo:** asociar documentos sin ID o con nombres históricos a expedientes actuales mediante confirmación humana.
- **Acción ejecutable:** generar candidatos por identidad histórica, código externo, nombre normalizado y metadatos; presentar nivel de coincidencia y evidencia; permitir aceptar/rechazar/elevar a revisión, registrando actor y motivo.
- **Archivos/módulos:** servicios Academic/User, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos`, `CorrespondenciaIdentificadores`, bandeja Secretaría/Archivo.
- **Dependencias/riesgos:** F29-Task01/13/15, F35-ID-Task05/08/09, F37-Task02/03; riesgo de vincular documento sensible al estudiante equivocado.
- **Alcance:** sugerencias y resolución humana; no asociar automáticamente por coincidencia de nombre.
- **Criterios de aceptación:** candidatos con score/evidencia; identidad y ámbito verificados; confirmación humana; vínculos previos preservados; auditoría de decisiones; pruebas de nombres similares, traslados, códigos SACE y expediente ambiguo.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; hoy la asociación depende de coincidencia exacta de expedienteId/estudianteId.

---

<!-- ID: TAREA-F5-007 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-007] Implementar el módulo de entrevistas y evaluaciones de admisión
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.5, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/secretary.js`, `dashboard-secretaria.html`
- **Dependencias Expuestas:** Hojas `EntrevistasAdmision`, `EvaluacionesAdmision`, `SolicitudesAdmision`
- **Descripción del Alcance:**
  1. Crear el esquema de base de datos e implementar las hojas `EntrevistasAdmision` y `EvaluacionesAdmision`.
  2. Implementar funciones backend `scheduleAdmissionInterview`, `getAdmissionInterviews`, `recordInterviewOutcome`, `saveAdmissionEvaluation` y `getAdmissionEvaluations`.
  3. Permitir agendar entrevistas individuales o grupales, asignando fecha, hora, evaluador, lugar/enlace de reunión y modalidad (Presencial/Virtual).
  4. Gestionar estados de las citas: `Programada`, `Confirmada`, `Reprogramada`, `Completada`, `Cancelada`, `No_Asistio`.
  5. Detectar solapamientos y conflictos de agenda del evaluador impidiendo citas simultáneas.
  6. Permitir reprogramar o cancelar citas registrando el motivo y notificando a los participantes.
  7. Permitir calificar evaluaciones de ingreso con escala numérica o cualitativa, adjuntando rúbricas de evaluación y dictamen pedagógico.
  8. Diferenciar explícitamente entre cita programada, entrevista realizada y evaluación evaluada con notas.
  9. Restringir el acceso a los evaluadores asignados para que consulten únicamente sus expedientes autorizados.
  10. Consolidar el resumen de notas de examen y observaciones de entrevistas dentro del modal del expediente de admisión.
  11. Definir qué evaluaciones son obligatorias según el grado o nivel académico.
  12. Impedir que una solicitud avance al estado `Admitida` si tiene evaluaciones obligatorias pendientes o reprobadas.
  13. Soporte para registrar excepciones autorizadas de evaluación con firma digital y justificación de Dirección.
  14. Permitir registrar múltiples entrevistas o evaluaciones para un aspirante sin sobrescribir registros anteriores.
- **Criterios de Aceptación:**
  - [ ] Se puede agendar una entrevista vinculada a una solicitud existente.
  - [ ] Se puede reprogramar una cita conservando la fecha original en la bitácora.
  - [ ] El sistema detecta y rechaza solapamientos de horario en la agenda del docente evaluador.
  - [ ] Una evaluación programada no aparece como completada hasta registrar la nota.
  - [ ] Las notas y observaciones se conservan e integran al expediente de admisión.
  - [ ] Evaluadores no autorizados no pueden calificar ni modificar entrevistas ajenas.
  - [ ] Múltiples evaluaciones se acumulan cronológicamente sin sobrescribirse.
  - [ ] Solicitudes con evaluaciones obligatorias pendientes no pueden cambiar a `Admitida`.
  - [ ] Excepciones de evaluación quedan documentadas con el usuario autor y motivo.
  - [ ] El historial de auditoría registra quién programó, realizó, evaluó o modificó cada cita.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-008 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-008] Implementar listas de espera con orden de prelación y asignación controlada de plazas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.5 y 5.12, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/secretary.js`, `dashboard-secretaria.html`
- **Dependencias Expuestas:** Hoja `ListaEsperaAdmision`, `OfertaAcademica`, `SolicitudesAdmision`
- **Descripción del Alcance:**
  1. Crear la hoja `ListaEsperaAdmision` e implementar endpoints `addToWaitlist`, `getWaitlist`, `reorderWaitlist` y `offerWaitlistSlot`.
  2. Incorporar solicitudes con estado `En_Espera` a la lista de espera asociando grado, año lectivo, fecha de ingreso, posición y criterios de prelación (ej. hermanos matriculados, hijos de exalumnos, fecha de postulación).
  3. Permitir configurar y calcular el orden de prioridad automáticamente según las reglas de la institución.
  4. Exigir autorización y registro de trazabilidad si Secretaría o Dirección modifica manualmente la posición de un aspirante.
  5. Desplegar la lista de espera con filtros por año lectivo, grado y disponibilidad de plazas vacantes.
  6. Administrar estados de la oferta: `En_Espera`, `Plaza_Ofrecida`, `Oferta_Aceptada`, `Oferta_Rechazada`, `Oferta_Expirada`, `Retirada`.
  7. Permitir fijar un plazo de caducidad (ej. 48 o 72 horas) para responder a una oferta de plaza y automatizar la expiración.
  8. Enviar avisos y notificaciones automáticas al ofrecer una vacante a la familia en el tope de la lista.
  9. Liberar la plaza reservada y ofrecerla al siguiente en la lista si la familia rechaza o la oferta expira.
  10. Bloquear la reserva simultánea de una misma plaza vacante para múltiples postulantes.
  11. Garantizar que la aceptación de la oferta cambie la solicitud a `Admitida` requiriendo formalizar la matrícula.
  12. Mantener la trazabilidad de todos los movimientos de la lista de espera.
- **Criterios de Aceptación:**
  - [ ] Una solicitud sólo puede entrar a la lista de espera si está en estado elegible.
  - [ ] La posición en la lista se calcula transparentemente según los criterios de prelación definidos.
  - [ ] Reordenamientos manuales exigen justificación y quedan registrados en la bitácora.
  - [ ] Una plaza liberada se asigna únicamente a un aspirante a la vez.
  - [ ] Al rechazar o expirar una oferta, el cupo se libera automáticamente para el siguiente aspirante en la lista.
  - [ ] La aceptación de la oferta actualiza el estado de la solicitud a `Admitida`.
  - [ ] Solicitudes concurrentes no pueden reservar la misma plaza en la lista de espera.
  - [ ] Solicitudes retiradas salen de la lista y no reciben nuevas ofertas de cupo.
  - [ ] La familia sólo consulta la posición relativa de su propia solicitud de admisión.
  - [ ] Se conserva el historial completo de ofertas, vencimientos y aceptaciones.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-011 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-011] Implementar notificaciones automáticas y seguimiento del proceso de admisión
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-03) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.10, Brecha P1-03)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `backend/user-service/Code.gs` (l. 948, 1298)
- **Dependencias Expuestas:** Endpoint `sendMultiChannelNotification`, Hoja `Notificaciones`, `ColaEventosSeguridad`
- **Descripción del Alcance:**
  1. Conectar las funciones del ciclo de vida de admisión (`createAdmissionRequest`, `updateAdmissionStatus`, `convertAdmissionToStudent`) con el motor `sendMultiChannelNotification`.
  2. Disparar notificaciones automáticas ante los siguientes eventos:
     - Recepción formal de solicitud (incluyendo `solicitudId` de seguimiento).
     - Solicitud de documentos pendientes o sustitución por rechazo.
     - Citación, reprogramación o cancelación de entrevistas/evaluaciones.
     - Cambio de estado en el trámite de admisión.
     - Resolución final (`Admitida` con instrucciones de pago / `Rechazada` / `En_Espera`).
     - Oferta o liberación de plaza en lista de espera.
     - Emisión de invitación de vinculación para el tutor.
     - Confirmación de conversión a matrícula estudiantil.
  3. Crear plantillas HTML y de texto plano personalizables para cada tipo de notificación.
  4. Incluir enlaces directos al portal, números de seguimiento e instrucciones claras sin exponer datos privados de menores.
  5. Enviar las notificaciones a los canales autorizados (Correo electrónico `MailApp`, avisos internos del portal).
  6. Desacoplar la notificación de la transacción principal para que un fallo en el envío de correo no revierta la aprobación de una admisión.
  7. Guardar el estado de cada notificación: `Pendiente`, `Enviado`, `Entregado`, `Fallido`, `Reintentado`.
  8. Integrar con la cola de reintentos asíncronos para reenviar notificaciones fallidas por problemas de red.
  9. Aplicar deduplicación para evitar el envío repetido de correos ante reintentos de peticiones.
  10. Respetar las preferencias de notificación de la familia salvo para avisos institucionales obligatorios.
  11. Garantizar la privacidad enviando correos individuales o ocultando destinatarios en avisos masivos.
  12. Consola de monitoreo para que Secretaría verifique el historial de avisos enviados y reenviar manualmente si es necesario.
- **Criterios de Aceptación:**
  - [ ] El registro de una solicitud envía un correo de confirmación con su código de seguimiento.
  - [ ] Cambios de estado en la admisión disparan el correo automático correspondiente a la familia.
  - [ ] Solicitudes rechazadas no envían por error plantillas de aceptación.
  - [ ] Fallos en el servidor de correo activan el reintento en la cola asíncrona sin cancelar la transacción de base de datos.
  - [ ] Reintentos de peticiones no duplican los correos enviados a la familia.
  - [ ] Se registra el estado de entrega de cada mensaje en `BitacoraTraceability`.
  - [ ] Los mensajes son individuales y no revelan direcciones de correo de otros postulantes.
  - [ ] Secretaría puede revisar el log de notificaciones enviadas a cada aspirante.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-002 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-002] Robustecer las operaciones del ciclo de vida y prevenir estados de matrícula incompatibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 6 (P1 · Integridad Institucional)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Integridad institucional y transiciones del ciclo de vida)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `changeStudentSection`, `recordStudentTransfer`, `recordStudentWithdrawal`, `processStudentReentry`, `renewStudentEnrollment`, `Matriculas`, `ExpedientesEstudiantes`, `LockService`
- **Descripción del Alcance:**
  Consolidar las reglas de transición de estado institucional del estudiante para evitar inconsistencias entre los registros cuando ocurren operaciones concurrentes o interrumpidas durante todo su ciclo de vida (matrícula, cambios de sección/grado, traslados, retiros, reincorporaciones, promociones y graduaciones).

  Requisitos Funcionales:
  1. Definir las transiciones permitidas entre los estados institucionales del estudiante, diferenciando su condición general de la situación de cada matrícula.
  2. Validar que un estudiante no tenga dos matrículas activas incompatibles para el mismo periodo, conforme a las reglas institucionales.
  3. Antes de procesar un movimiento, comprobar que: el expediente existe y no está fusionado, el periodo escolar de destino es válido, la matrícula de origen corresponde al estudiante, el movimiento es compatible con el estado actual y se cumplen las condiciones académicas y administrativas aplicables.
  4. En cambios de grado, sección, jornada o programa, conservar la matrícula anterior y registrar la nueva situación con su fecha efectiva y motivo.
  5. En traslados, registrar institución de destino, fecha de salida, motivo y estado del trámite (diferenciando solicitado de completado).
  6. En retiros, distinguir entre retiro temporal y definitivo sin eliminar antecedentes.
  7. En reincorporaciones, reutilizar la identidad institucional existente y crear el registro de matrícula para el nuevo periodo.
  8. En promociones y repitencias, utilizar resultados académicos del periodo cerrado y registrar la decisión administrativa cuando corresponda.
  9. En graduaciones, verificar los requisitos configurados, registrar la fecha y el programa finalizado y evitar matrículas activas incompatibles posteriores.
  10. Hacer que cada operación crítica sea idempotente y resistente a solicitudes concurrentes mediante script locks (`LockService`).
  11. Disponer de un mecanismo de recuperación o conciliación ante fallos parciales entre hojas o microservicios.
  12. Registrar las operaciones retroactivas con su fecha efectiva y la fecha real de registro, sin alterar silenciosamente el historial.
- **Criterios de Aceptación:**
  - CA-008: Una segunda solicitud idéntica de reincorporación no crea otra matrícula.
