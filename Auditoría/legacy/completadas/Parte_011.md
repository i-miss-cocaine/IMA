  - [x] Solicitudes retiradas salen de la lista y no reciben nuevas ofertas de cupo.
  - [x] La familia sólo consulta la posición relativa de su propia solicitud de admisión.
  - [x] Se conserva el historial completo de ofertas, vencimientos y aceptaciones.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-009] Corregir la vinculación familiar y establecer permisos individuales por relación
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.7, Brecha P0-02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs` (l. 3113-3250), `backend/academic-service/Code.gs` (l. 4698-4820), `js/secretary.js`
- **Dependencias Expuestas:** Hojas `RelacionesFamiliares`, `InvitacionesVinculacion`, `Usuarios`, `validateContextualAccess`
- **Descripción del Alcance:**
  1. Unificar los flujos de vinculación para que toda relación familiar requiera una invitación con token o autorización explícita verificada.
  2. Diferenciar en la base de datos entre responsable declarado (texto de solicitud), relación verificada y cuenta con acceso activo al portal.
  3. Implementar tokens de invitación seguros de un solo uso (`TOK-UUID`) con 7 días de vigencia y revocación remota.
  4. Amarrar la invitación a la `solicitudId` / `expedienteId` y correo específico del tutor, impidiendo reutilización en otros alumnos.
  5. Verificar que el usuario que acepta el token coincida con el email invitado o cuente con autorización.
  6. Detectar vínculos duplicados en `RelacionesFamiliares` previniendo registros redundantes.
  7. Permitir múltiples tutores por estudiante y múltiples estudiantes por tutor en una estructura N:M limpia.
  8. Configurar permisos individuales por tutor (`PermisoAcademico`, `PermisoFinanciero`, `PermisoDocumental`, `PermisoAsistencia`), en lugar de otorgar un rol `Padre` plano y uniforme. Si la institución requiere un modelo simplificado o granular, el modo de permisos familiares se configurará mediante la directiva `GRANULAR_FAMILY_PERMISSIONS_ENABLED`.
  9. Permitir personalizar si un tutor puede ver notas, realizar pagos, solicitar excusas o autorizar salidas.
  10. Diferenciar permisos de lectura de permisos de escritura o transaccionales.
  11. Validar las restricciones de parentesco en el servidor dentro de `validateContextualAccess`.
  12. Soportar revocación inmediata de un vínculo impidiendo el acceso en las subsiguientes peticiones.
  13. Registrar en la bitácora quién creó, verificó, aceptó, modificó o revocó cada vínculo familiar.
  14. Prohibir la creación automática de cuentas de usuario basándose únicamente en cadenas de texto de un formulario.
  15. Integrar el proceso en la conversión a matrícula transfiriendo al tutor declarado a la cola de invitaciones de vinculación.
- **Criterios de Aceptación:**
  - [x] El personal administrativo no puede otorgar acceso al portal sin completar el flujo de verificación.
  - [x] Tokens expirados, revocados o usados previamente son rechazados.
  - [x] Un token no se puede usar para vincular a un estudiante diferente del autorizado en la invitación.
  - [x] Intentos de vinculación duplicados son neutralizados sin crear filas redundantes.
  - [x] Dos tutores del mismo estudiante pueden tener conjuntos de permisos diferenciados (ej. Tutor 1 Financiero, Tutor 2 Académico).
  - [x] La revocación de un vínculo bloquea inmediatamente el acceso del tutor a la información del alumno.
  - [x] Alterar el ID de estudiante en peticiones API es rechazado por el aislamiento de `validateContextualAccess`.
  - [x] La conversión de admisión a matrícula transfiere correctamente al tutor declarado al flujo de invitaciones sin perder sus datos.
  - [x] Registro completo de auditoría para cada cambio de estado en la relación familiar.
  - [x] La autorización efectiva se verifica en el servidor en cada endpoint del portal de familias.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-010] Integrar las plazas, reservas y matrículas en un control de capacidad consistente
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P2-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.12, Brecha P2-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 4938-5015), `js/secretary.js`, `dashboard-secretaria.html`
- **Dependencias Expuestas:** Hojas `OfertaAcademica`, `Matriculas`, `SolicitudesAdmision`, `ListaEsperaAdmision`
- **Descripción del Alcance:**
  1. Definir la capacidad máxima por año lectivo, grado y sección en `OfertaAcademica`.
  2. Actualizar `checkEnrollmentCapacity` para calcular la disponibilidad real restando de la capacidad máxima tanto las `Matriculas` activas como los aspirantes con solicitud `Admitida` (plazas reservadas no vencidas).
  3. Distinguir explícitamente entre solicitud admitida, plaza reservada, oferta aceptada y matrícula confirmada.
  4. Definir reglas y tiempos de caducidad para las reservas de cupo de aspirantes admitidos (ej. 5 días hábiles para pagar la matrícula).
  5. Evitar la doble contabilización cuando una plaza reservada se convierte en matrícula confirmada.
  6. Forzar la verificación de capacidad antes de marcar una solicitud como `Admitida` y antes de ejecutar `convertAdmissionToStudent`.
  7. Proteger el cálculo de capacidad con `LockService` para prevenir condiciones de carrera en matriculaciones simultáneas.
  8. Endpoint de consulta de cupos que desglose: Capacidad Total, Inscritos Confirmados, Plazas Reservadas y Cupos Libres.
  9. Liberar la reserva de cupo cuando una solicitud admitida sea cancelada, rechazada o expire su plazo de pago.
  10. Bloquear reservas de cupo para secciones no abiertas o cerradas en la oferta académica.
  11. Mantener el historial de reservas y liberaciones de cupo en la bitácora de auditoría.
  12. Establecer una política explícita y configurable (`OVERBOOKING_ALLOWED`) para autorizar o prohibir sobrecupos con firma de Dirección.
- **Criterios de Aceptación:**
  - [x] Secciones sin cupos disponibles bloquean el cambio de estado a `Admitida` y la conversión a matrícula.
  - [x] Aspirantes admitidos reducen inmediatamente el número de cupos disponibles.
  - [x] Al convertirse en estudiante matriculado, la plaza reservada se transforma en matrícula activa sin duplicar el descuento de cupo.
  - [x] La cancelación de una matrícula o expiración de una admisión libera el cupo en tiempo real.
  - [x] Peticiones simultáneas sobre el último cupo disponible son procesadas de forma atómica (un solo ganador, el otro a lista de espera).
  - [x] La conversión a matrícula recalcula y valida la disponibilidad real antes de confirmar el registro.
  - [x] Los reportes de capacidad coinciden con la suma de matrículas activas y reservas no vencidas.
  - [x] Cambios de capacidad no modifican decisiones de admisión previamente aprobadas.
  - [x] Excepciones de sobrecupo requieren el parámetro `forceCapacityOverride` con autorización auditada de Dirección.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-011] Implementar notificaciones automáticas y seguimiento del proceso de admisión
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
  - [x] El registro de una solicitud envía un correo de confirmación con su código de seguimiento.
  - [x] Cambios de estado en la admisión disparan el correo automático correspondiente a la familia.
  - [x] Solicitudes rechazadas no envían por error plantillas de aceptación.
  - [x] Fallos en el servidor de correo activan el reintento en la cola asíncrona sin cancelar la transacción de base de datos.
  - [x] Reintentos de peticiones no duplican los correos enviados a la familia.
  - [x] Se registra el estado de entrega de cada mensaje en `BitacoraTraceability`.
  - [x] Los mensajes son individuales y no revelan direcciones de correo de otros postulantes.
  - [x] Secretaría puede revisar el log de notificaciones enviadas a cada aspirante.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-012] Incorporar seguimiento de aspirantes en el portal familiar
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.9 y 5.14, Brecha P0-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `student-dashboard.html`, `js/student.js` (l. 180-260), `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Endpoints `getGuardianStudents`, `getAdmissionRequests`, `initFamilyStudentSwitcher`
- **Descripción del Alcance:**
  1. Habilitar en el Portal Familiar la consulta de solicitudes de admisión de aspirantes vinculados junto a los estudiantes matriculados.
  2. Extender el selector multiestudiante (`initFamilyStudentSwitcher`) para categorizar entre "🎓 Estudiantes Matriculados" y "📝 Aspirantes en Admisión".
  3. Desplegar panel de seguimiento de admisión con el estado actual del trámite, fecha de recepción y código de seguimiento.
  4. Renderizar línea de tiempo visual con las etapas completadas y pendientes (Solicitud -> Documentos -> Entrevista -> Decisión -> Matrícula).
  5. Mostrar lista de documentos requeridos, resaltando archivos aprobados, pendientes y rechazados con botón para subir la sustitución.
  6. Desplegar citas de entrevistas y pruebas de ingreso agendadas, con fecha, hora, ubicación/enlace e instrucciones.
  7. Mostrar observaciones públicas del equipo de admisiones y solicitudes de información adicional.
  8. Permitir retomar el llenado de solicitudes incompletas o borradores guardados.
  9. Notificar ofertas de plazas vacantes y proporcionar botón para aceptar o rechazar la vacante desde el portal.
  10. Mantener una separación clara entre los expedientes de aspirantes y los expedientes académicos/financieros de alumnos activos.
  11. Aplicar aislamiento IDOR para que los tutores consulten únicamente las solicitudes de sus aspirantes autorizados.
  12. Diferenciar claramente entre "Sin información registrada", "Falta de permisos" y "Error de carga del servidor".
  13. Evitar atribuir cobros de admisión como deudas de matrícula de estudiantes activos.
- **Criterios de Aceptación:**
  - [x] Un tutor autenticado puede conmutar entre sus hijos matriculados y sus hijos postulantes desde el portal.
  - [x] Intento de consultar solicitudes de aspirantes ajenos modificando IDs es bloqueado en el backend.
  - [x] Las solicitudes de admisión se distinguen visualmente con etiquetas y colores de las matrículas activas.
  - [x] El panel muestra el estado real de los documentos, citas y decisiones de admisión.
  - [x] Cambios realizados por admisiones se reflejan inmediatamente al actualizar el portal familiar.
  - [x] Los errores de servidor muestran alertas descriptivas sin presentar datos vacíos como inexistentes.
  - [x] La interfaz guía a la familia sobre los pasos exactos para completar la admisión.
  - [x] Al convertirse en estudiante, el aspirante pasa automáticamente a la sección de estudiantes matriculados.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-013] Integrar los cobros de admisión, los pagos y las becas con el expediente del aspirante
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.13, Brecha P1-01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` (l. 3330-3420), `js/student.js`
- **Dependencias Expuestas:** Hojas `CargosEstudiante`, `ComprobantesPago`, `SolicitudesDescuentoBeca`
- **Descripción del Alcance:**
  1. Configurar conceptos financieros específicos para admisiones en `ConfiguracionFinanciera`: "Derecho de Admisión", "Examen de Ingreso", "Reserva de Plaza".
  2. Permitir definir montos, fechas de vencimiento, exenciones y reglas de cobro por nivel académico.
  3. Vincular los cargos de admisión a la `solicitudId` del aspirante antes de la asignación de un `userId` de estudiante.
  4. Diferenciar en la contabilidad los ingresos por trámites de admisión de las colegiaturas y matrículas ordinarias.
  5. Permitir consultar el estado financiero de la admisión: `Pendiente`, `Pagado`, `En_Revision`, `Exento`, `Anulado`.
  6. Reutilizar el módulo de carga de comprobantes de pago (`submitJointFamilyPayment`) permitiendo adjuntar transferencias para cobros de admisión.
  7. Permitir la revisión y validación de comprobantes por el departamento de Contabilidad. La carga del recibo no constituye confirmación de pago automática.
  8. Prevenir cargos duplicados mediante claves de idempotencia en la generación de cobros.
  9. Registro contable auditado de todas las transacciones financieras de admisión.
  10. Permitir otorgar becas de admisión o exenciones de pago con aprobación registrada de Dirección.
  11. Habilitar la postulación a becas familiares (`submitFamilyScholarshipApplication`) durante el proceso de admisión.
  12. Transferir el historial de pagos de admisión al expediente contable definitivo del estudiante tras la conversión a matrícula.
  13. Desglosar claramente los cobros por aspirante en el resumen consolidado de la familia.
  14. Bloquear la confirmación de la admisión si existen cargos obligatorios de admisión en estado pendiente o rechazado.
- **Criterios de Aceptación:**
  - [x] Cargos de admisión se generan automáticamente asociados a la `solicitudId`.
  - [x] No se duplican cargos al consultar o reintentar peticiones.
  - [x] Comprobantes de pago subidos quedan en estado `En_Revision` hasta la aprobación contable.
