  - [x] La repetición de una operación con la misma clave de idempotencia no crea registros adicionales.
  - [x] La reutilización de una clave de idempotencia con datos incompatibles se rechaza.
  - [x] Los duplicados potenciales por DNI o Email se identifican antes de crear una nueva solicitud.
  - [x] Los errores de persistencia no dejan solicitudes que aparenten estar completas.
  - [x] Las pruebas concurrentes no producen identificadores repetidos ni matrículas duplicadas.
  - [x] El mecanismo no depende exclusivamente de la precisión temporal del reloj del servidor.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-004] Construir el formulario público de admisión y conectarlo con el backend
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.1, Brecha P0-01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `admision.html` (Nuevo), `js/student.js`, `js/auth.js`, `backend/academic-service/Code.gs` (l. 714)
- **Dependencias Expuestas:** Endpoint `createAdmissionRequest`, `PUBLIC_ACTIONS`, `js/ui-common.js`
- **Descripción del Alcance:**
  1. Diseñar e implementar la interfaz pública `admision.html` accesible desde dispositivos móviles y computadoras.
  2. Permitir seleccionar el año lectivo, grado solicitado y la oferta académica disponible consultada dinámicamente desde `getAcademicOffers`.
  3. Recopilar datos personales del aspirante (nombres, apellidos, DNI/Identificación, fecha de nacimiento), datos de contacto y datos completos del responsable (nombre, teléfono, email, parentesco).
  4. Mostrar dinámicamente los requisitos documentales correspondientes al grado o programa seleccionado.
  5. Validar campos obligatorios, formatos de teléfono (Honduras `+504`), email válido, DNI (13 dígitos) y consistencia tanto en el cliente como en el servidor.
  6. Mostrar errores junto a los campos afectados y conservar los datos válidos tras un fallo.
  7. Informar si existe una solicitud potencialmente duplicada sin revelar datos personales de terceros.
  8. Invocación limpia de `createAdmissionRequest` en `ACADEMIC` y presentación del modal de confirmación con el código de seguimiento `solicitudId`.
  9. Mostrar un panel de consulta de estado por número de seguimiento e identificación para aspirantes sin cuenta de usuario.
  10. Incluir aviso de privacidad ARCO y consentimiento informado antes de recopilar datos de menores.
  11. Diferenciar explícitamente el envío de la solicitud de su aprobación institucional.
  12. Soportar reintentos limpios ante fallos de red sin duplicar solicitudes.
- **Criterios de Aceptación:**
  - [x] Una familia puede completar y enviar una solicitud válida desde un dispositivo móvil o de escritorio.
  - [x] Los datos ingresados llegan al backend y se conservan correctamente en `SolicitudesAdmision`.
  - [x] Una solicitud inválida no se registra como completa.
  - [x] Un error del servidor no produce un mensaje falso de éxito en la pantalla.
  - [x] Una solicitud enviada devuelve e informa un identificador de seguimiento único (`solicitudId`).
  - [x] El usuario puede corregir errores de validación sin volver a introducir todos los datos.
  - [x] Los intentos duplicados se detectan y notifican adecuadamente.
  - [x] La interfaz impide seleccionar grados u ofertas no disponibles en la institución.
  - [x] La pantalla funciona mediante teclado y cumple WCAG 2.2 AA.
  - [x] No se exponen datos de otros aspirantes en mensajes de error o validación.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-005] Crear la consola administrativa de revisión y decisión de admisiones
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.6, Brecha P0-01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `dashboard-direccion.html`, `teacher-dashboard.html`, `js/teacher.js`, `backend/academic-service/Code.gs` (l. 748, 779, 800)
- **Dependencias Expuestas:** Endpoints `getAdmissionRequests`, `updateAdmissionStatus`, `convertAdmissionToStudent`, `setupAdvancedTableFilters`
- **Descripción del Alcance:**
  1. Crear la vista administrativa e interfaz de tabla para consultar, filtrar y administrar solicitudes de admisión.
  2. Implementar filtros avanzados por año lectivo, grado solicitado, estado, fecha de recepción y presencia de requisitos pendientes (`setupAdvancedTableFilters`).
  3. Mostrar modal de detalle integral con datos del aspirante, responsable declarado, documentos adjuntos, entrevistas, evaluaciones y timeline de estados.
  4. Distinguir visualmente solicitudes incompletas, en revisión, evaluadas y listas para decisión final.
  5. Permitir asignar responsables de revisión e ingresar observaciones internas confidenciales.
  6. Renderizar únicamente los botones de transición de estado autorizados según el estado actual de la solicitud y el rol del usuario.
  7. Exigir justificación obligatoria en campo de texto antes de confirmar rechazos o cambios de estado críticos.
  8. Mostrar advertencias si faltan documentos obligatorios, evaluaciones o si la capacidad de la sección está agotada.
  9. Sincronizar el estado visual con la respuesta real del backend (impedir marcas de éxito si el backend falla).
  10. Permitir ejecutar la conversión a matrícula con un solo clic desde solicitudes en estado `Admitida`, navegando directamente al expediente resultante.
  11. Implementar paginación en servidor e indicadores de carga (`renderUIProgressSkeleton`).
  12. Aplicar restricciones ABAC/RBAC para que el personal de nivel sólo acceda a las solicitudes de su departamento asignado.
- **Criterios de Aceptación:**
  - [x] El personal autorizado de Secretaría y Dirección puede consultar y filtrar solicitudes en tiempo real.
  - [x] Los filtros producen resultados coherentes con los registros persistidos en la hoja.
  - [x] El modal de detalle permite revisar todos los componentes del expediente sin cambiar de pantalla.
  - [x] Los botones de acción muestran únicamente transiciones válidas para el estado activo.
  - [x] Una respuesta de error mantiene visible el estado real persistido en el servidor.
  - [x] El rechazo sin justificación obligatoria no se puede confirmar.
  - [x] Un usuario no autorizado no puede consultar ni decidir solicitudes invocando directamente el endpoint.
  - [x] La paginación navega limpiamente sin omitir ni duplicar filas.
  - [x] Se detectan cambios concurrentes realizados por otro usuario antes de sobrescribir una decisión.
- **Estado:** [X] Completada

---

## PRIORIDAD P1: EXPEDIENTES, DOCUMENTOS, EVALUACIÓN Y VINCULACIÓN FAMILIAR

### [X] [TAREA-F5-006] Implementar la gestión documental de aspirantes antes de la matrícula
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P1-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.3, Brecha P1-02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 4838-4930), `js/student.js`, `js/secretary.js`
- **Dependencias Expuestas:** Hoja `DocumentosEstudiante`, `DriveApp`, `getSecureDocumentStream`
- **Descripción del Alcance:**
  1. Modificar `uploadStudentDocument` y `getStudentDocuments` para aceptar tanto `expedienteId` de estudiante activo como `solicitudId` de aspirante pre-matriculado.
  2. Mantener la asociación del documento con la `solicitudId` durante todo el ciclo de admisión y migrarla al `expedienteId` durante la conversión.
  3. Administrar catálogo de requisitos documentales por año lectivo y grado (Partida de nacimiento, certificados anteriores, fotos, ficha médica, solvencia).
  4. Definir obligatoriedad, fecha límite, formatos permitidos (PDF, JPG, PNG) y límite de tamaño por archivo (máximo 10 MB).
  5. Controlar estados del documento: `Pendiente`, `Recibido`, `En_Revision`, `Aceptado`, `Rechazado`, `Requiere_Sustitucion`.
  6. Permitir a Secretaría revisar archivos, calificar estado e ingresar observaciones públicas para la familia.
  7. Permitir sustituir documentos rechazados conservando el historial de versiones anteriores en Drive.
  8. Validar en el servidor los bytes del archivo y la extensión real del tipo MIME (no confiar en la cabecera del cliente).
  9. Impedir la aceptación de archivos corruptos o de tamaño 0 bytes.
  10. Garantizar que las interrupciones durante la carga no dejen registros huérfanos o inválidos en la base de datos.
  11. Proteger el acceso a los archivos mediante `getSecureDocumentStream` verificando pertenencia o rol administrativo.
  12. Transferir automáticamente los documentos aprobados al expediente final del estudiante cuando se complete la conversión a matrícula.
  13. Impedir descargas no autorizadas bloqueando URLs públicas de Drive sin proxy autenticado.
  14. Mostrar alertas visuales de documentos vencidos o rechazados en los paneles de la familia y de dirección.
- **Criterios de Aceptación:**
  - [x] Un aspirante puede cargar un documento asociado a su `solicitudId` antes de estar matriculado.
  - [x] El documento queda correctamente vinculado a la solicitud de origen.
  - [x] Archivos con formatos no permitidos (.exe, .bat, etc.) o superiores a 10 MB son rechazados en el servidor.
  - [x] Cargas interrumpidas o con error no aparecen como documentos válidos.
  - [x] Un documento rechazado muestra el motivo e instruye la sustitución.
  - [x] La sustitución de un archivo conserva la versión anterior en el historial de Drive.
  - [x] Peticiones no autorizadas con IDs de archivo ajenos son denegadas con error 403.
  - [x] Los requisitos pendientes se despliegan en el portal familiar y en la consola de admisiones.
  - [x] La conversión a matrícula migra los documentos de la solicitud al nuevo expediente sin duplicar archivos en Drive.
  - [x] La presencia de documentos obligatorios pendientes o rechazados bloquea la conversión ordinaria.
  - [x] Las operaciones documentales quedan registradas en la bitácora de auditoría.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-007] Implementar el módulo de entrevistas y evaluaciones de admisión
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
  - [x] Se puede agendar una entrevista vinculada a una solicitud existente.
  - [x] Se puede reprogramar una cita conservando la fecha original en la bitácora.
  - [x] El sistema detecta y rechaza solapamientos de horario en la agenda del docente evaluador.
  - [x] Una evaluación programada no aparece como completada hasta registrar la nota.
  - [x] Las notas y observaciones se conservan e integran al expediente de admisión.
  - [x] Evaluadores no autorizados no pueden calificar ni modificar entrevistas ajenas.
  - [x] Múltiples evaluaciones se acumulan cronológicamente sin sobrescribirse.
  - [x] Solicitudes con evaluaciones obligatorias pendientes no pueden cambiar a `Admitida`.
  - [x] Excepciones de evaluación quedan documentadas con el usuario autor y motivo.
  - [x] El historial de auditoría registra quién programó, realizó, evaluó o modificó cada cita.
- **Estado:** [X] Completada

---

### [X] [TAREA-F5-008] Implementar listas de espera con orden de prelación y asignación controlada de plazas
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
  - [x] Una solicitud sólo puede entrar a la lista de espera si está en estado elegible.
  - [x] La posición en la lista se calcula transparentemente según los criterios de prelación definidos.
  - [x] Reordenamientos manuales exigen justificación y quedan registrados en la bitácora.
  - [x] Una plaza liberada se asigna únicamente a un aspirante a la vez.
  - [x] Al rechazar o expirar una oferta, el cupo se libera automáticamente para el siguiente aspirante en la lista.
  - [x] La aceptación de la oferta actualiza el estado de la solicitud a `Admitida`.
  - [x] Solicitudes concurrentes no pueden reservar la misma plaza en la lista de espera.
