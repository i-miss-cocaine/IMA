  8. Permitir simular cambios de fecha antes de confirmarlos.
  9. Identificar a los estudiantes o grupos afectados cuando exista información suficiente.
  10. Conservar los resultados y calificaciones históricos al modificar la programación.
  11. Propagar los cambios a los calendarios y vistas pertinentes.
  12. Evitar que las reglas nuevas contradigan las configuraciones académicas existentes.
- **Criterios de Aceptación:**
  - CA-F7-45: Las evaluaciones incompatibles se identifican antes de su confirmación.
  - CA-F7-46: Los límites diarios se aplican únicamente cuando están configurados.
  - CA-F7-47: Una reprogramación actualiza la fecha efectiva sin duplicar la evaluación.
  - CA-F7-48: Las calificaciones y los registros históricos permanecen vinculados a la evaluación correcta.
  - CA-F7-49: Los días no lectivos se respetan conforme a las reglas institucionales.
  - CA-F7-50: Los conflictos resultantes de una reprogramación se muestran antes de confirmar los cambios.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-08] Ampliar las excepciones del calendario y la gestión de sesiones
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-08 (P1 · Excepciones del Calendario)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación funcional del calendario académico)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `CalendarioAcademico`, `getAcademicCalendar`, `createCalendarEvent`, `HorariosClase`
- **Descripción del Alcance:**
  Implementar el control de excepciones para sesiones individuales dentro de series de horarios recurrentes, permitiendo cancelaciones o reprogramaciones puntuales sin alterar la serie completa ni duplicar eventos en el calendario.

  Requisitos Funcionales:
  1. Diferenciar eventos institucionales, eventos académicos, sesiones de clase y excepciones de una sesión.
  2. Permitir cancelar o reprogramar una sesión sin alterar las demás sesiones recurrentes.
  3. Permitir modificar una serie completa cuando el usuario lo seleccione expresamente.
  4. Identificar las sesiones afectadas por vacaciones, suspensiones y cambios del calendario.
  5. Diferenciar un día no lectivo de un día en el que una actividad concreta ha sido cancelada.
  6. Registrar las reprogramaciones y mantener la referencia a la sesión original.
  7. Evitar duplicaciones al recalcular las sesiones recurrentes.
  8. Permitir consultar las sesiones originales y sus excepciones.
  9. Actualizar la disponibilidad de aulas y docentes cuando se cancele o reprograma una sesión.
  10. Conservar los registros de asistencia y evaluación asociados a sesiones pasadas.
- **Criterios de Aceptación:**
  - CA-F7-51: Cambiar una sesión individual no altera las demás sesiones recurrentes.
  - CA-F7-52: Cambiar una serie afecta únicamente las sesiones incluidas en la operación confirmada.
  - CA-F7-53: Cancelar una sesión libera los recursos correspondientes.
  - CA-F7-54: Las sesiones pasadas conservan sus registros históricos.
  - CA-F7-55: Una excepción no produce dos sesiones activas para el mismo evento.
  - CA-F7-56: Los calendarios muestran la fecha efectiva y permiten identificar una reprogramación.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-09] Desarrollar versiones de horarios, comparación y restauración controlada
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-09 (P2 · Control de Versiones de Horario)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva capacidad de control de cambios)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `HorariosClase`, `publishClassSchedules`, `HistorialCambiosEntidad`, `F7-IMP-01`, `F7-IMP-08`
- **Descripción del Alcance:**
  Implementar el control de versiones de la matriz de horarios publicados con herramientas de comparación visual (diff), guardado de borradores no publicados y restauración controlada con re-validación de conflictos.

  Requisitos Funcionales:
  1. Registrar las versiones relevantes de un horario publicado.
  2. Identificar quién realizó cada cambio y cuándo.
  3. Mostrar las diferencias entre dos versiones.
  4. Identificar asignaciones nuevas, modificadas, canceladas y restauradas.
  5. Conservar el motivo del cambio cuando sea requerido por el flujo.
  6. Permitir guardar borradores sin alterar la versión publicada.
  7. Permitir comparar el borrador con el horario vigente.
  8. Permitir restaurar una versión anterior mediante una nueva operación controlada.
  9. Volver a validar los conflictos antes de restaurar o publicar.
  10. Conservar las versiones anteriores como historial.
  11. Registrar qué cambios se aplicaron al restaurar una versión.
  12. Evitar que la restauración elimine información posterior que no forme parte de la operación.
- **Criterios de Aceptación:**
  - CA-F7-57: Es posible comparar dos versiones e identificar las diferencias relevantes.
  - CA-F7-58: Un borrador no modifica el horario publicado.
  - CA-F7-59: Una restauración requiere autorización y validación.
  - CA-F7-60: Las versiones históricas permanecen consultables.
  - CA-F7-61: Una restauración no elimina silenciosamente cambios posteriores ajenos a ella.
  - CA-F7-62: Las diferencias y los resultados de la operación quedan registrados.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-10] Fortalecer las notificaciones y la trazabilidad de cambios académicos
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-10 (P1 · Notificaciones de Horarios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de notificaciones e integración)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/teacher.js`
  - `js/secretary.js`
- **Dependencias Expuestas:** `sendMultiChannelNotification`, `HistorialCambiosEntidad`, `BitacoraNotificaciones`
- **Descripción del Alcance:**
  Estandarizar las notificaciones automáticas por cambios de horario, docente o aula con claves de deduplicación, registro de estado de entrega (preparado, enviado, entregado, fallido) y aislamiento frente a fallos de comunicación.

  Requisitos Funcionales:
  1. Identificar los destinatarios afectados por cada cambio.
  2. Diferenciar las notificaciones dirigidas a docentes, estudiantes, familias y responsables institucionales.
  3. Incorporar los cambios de fecha, hora, aula, docente, cancelación y reprogramación.
  4. Incluir la información anterior y la nueva cuando corresponda.
  5. Permitir consultar el historial de notificaciones asociadas a una actividad.
  6. Diferenciar los estados de preparado, enviado, entregado, fallido y leído, únicamente cuando el canal permita comprobarlos.
  7. Aplicar claves de deduplicación coherentes con el evento y el destinatario.
  8. Permitir reintentar notificaciones fallidas sin repetir innecesariamente las que ya se entregaron.
  9. Aislar los errores de comunicación del resultado de la operación académica.
  10. Evitar que las notificaciones revelen datos que el destinatario no está autorizado a consultar.
  11. Registrar los errores que requieran intervención.
  12. Permitir configurar los canales disponibles y las preferencias compatibles con las políticas institucionales.
- **Criterios de Aceptación:**
  - CA-F7-63: Cada cambio confirmado genera las notificaciones que correspondan según los destinatarios y las reglas configuradas.
  - CA-F7-64: Un fallo de comunicación no revierte una modificación académica confirmada.
  - CA-F7-65: Los reintentos no duplican injustificadamente los avisos.
  - CA-F7-66: El historial permite identificar el evento, los destinatarios y el resultado del envío.
  - CA-F7-67: Los estados de entrega no se marcan como confirmados sin evidencia del canal.
  - CA-F7-68: Los destinatarios no reciben información ajena a sus permisos.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-11] Fortalecer la coherencia y actualización de los portales relacionados
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-11 (P1 · Integración Multi-Portal)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de integración multi-módulo)
- **Archivos Involucrados:**
  - `js/teacher.js`
  - `js/student.js`
  - `js/secretary.js`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** `getClassSchedules`, `getStudentSchedule`, `fetchAndRenderStudentSchedule`
- **Descripción del Alcance:**
  Garantizar la sincronización coherente y en tiempo real de los horarios entre el backend y los portales de Docentes, Estudiantes y Familias, previniendo visualización de datos en caché obsoletos o desalineados tras una modificación o cancelación.

  Requisitos Funcionales:
  1. Identificar la fuente de verdad de las asignaciones y las reglas de actualización de cada portal.
  2. Definir qué operaciones requieren volver a consultar los datos y cuáles pueden actualizar una vista de manera incremental.
  3. Evitar que los horarios cancelados o modificados permanezcan visibles como si siguieran vigentes.
  4. Diferenciar los datos confirmados de la información temporal o pendiente de sincronización.
  5. Mostrar mensajes claros cuando no sea posible recuperar el horario actualizado.
  6. Evitar que una respuesta tardía sobrescriba datos más recientes.
  7. Garantizar que los filtros por usuario, matrícula, sección y período se apliquen correctamente.
  8. Verificar que los cambios de docente o aula se reflejen en todas las vistas pertinentes.
  9. Mantener los registros históricos de asistencia y evaluación asociados a sus sesiones originales.
  10. Evitar consultas duplicadas que degraden el rendimiento sin aportar información adicional.
  11. Aplicar las restricciones de acceso en las consultas y servicios correspondientes.
  12. Proporcionar una forma de actualizar los datos cuando una vista detecte que su información está desactualizada.
- **Criterios de Aceptación:**
  - CA-F7-69: Un cambio confirmado se refleja en las vistas pertinentes después de la actualización prevista.
  - CA-F7-70: Los errores de comunicación no se presentan como una actualización exitosa.
  - CA-F7-71: Los datos obsoletos no sobrescriben silenciosamente información más reciente.
  - CA-F7-72: Cada usuario consulta únicamente los horarios correspondientes a sus permisos y relaciones académicas.
  - CA-F7-73: Las cancelaciones no aparecen como asignaciones vigentes.
  - CA-F7-74: Las modificaciones de horario no trasladan ni eliminan registros históricos de asistencia o evaluación.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-12] Ampliar los reportes de carga docente, ocupación y calidad de planificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-12 (P2 · Analítica de Horarios)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación de análisis y reportes)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `getTeachingHoursSummary`, `getCurricularAnalyticsReport`, `getTeacherTeachingLoad`
- **Descripción del Alcance:**
  Crear indicadores analíticos y reportes ejecutivos sobre la ocupación porcentual de aulas/laboratorios, distribución de carga laboral docente por período y detección de horas huecas o conflictos de calidad de planificación.

  Requisitos Funcionales:
  1. Incorporar reportes de carga docente por día, semana, período y año lectivo.
  2. Permitir comparar la carga con los límites aplicables a cada docente.
  3. Mostrar la ocupación de aulas y recursos por intervalo.
  4. Identificar los períodos de alta y baja utilización.
  5. Mostrar los conflictos pendientes y las asignaciones que requieren revisión.
  6. Resumir las evaluaciones y actividades programadas por sección y período.
  7. Permitir filtrar por sede, jornada, grado, sección, docente, aula y período, según corresponda.
  8. Diferenciar las asignaciones activas, canceladas y pendientes de publicación.
  9. Mostrar la fecha de actualización de los datos cuando sea relevante.
  10. Permitir exportar los reportes en los formatos admitidos por la plataforma.
  11. Restringir los datos sensibles según el rol.
  12. Evitar que los registros históricos se mezclen con la planificación vigente.
- **Criterios de Aceptación:**
  - CA-F7-75: Los totales de carga coinciden con las asignaciones incluidas en el período consultado.
  - CA-F7-76: Las actividades canceladas se contabilizan conforme a la definición de cada indicador.
  - CA-F7-77: La ocupación de recursos se calcula a partir de intervalos efectivos.
  - CA-F7-78: Los filtros combinados producen resultados coherentes.
  - CA-F7-79: Los reportes no incluyen datos fuera del ámbito autorizado.
  - CA-F7-80: Las exportaciones coinciden con los resultados presentados en pantalla.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-13] Incorporar importación, exportación y validación masiva de horarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-13 (P2 · Intercambio Masivo de Horarios)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva herramienta de administración académica)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `createClassSchedule`, `checkScheduleConflict`, `F7-IMP-01`, `F7-IMP-02`
- **Descripción del Alcance:**
  Desarrollar la herramienta de importación/exportación masiva de horarios en formato estructurado (CSV/JSON), con fase previa de previsualización, validación atómica de conflictos y reporte de filas con error.

  Requisitos Funcionales:
  1. Permitir exportar horarios con sus relaciones académicas y estados pertinentes.
  2. Permitir importar datos desde un formato estructurado admitido por la plataforma.
  3. Validar la estructura y los campos obligatorios antes de procesar el archivo.
  4. Comprobar la existencia de los grados, secciones, asignaturas, docentes, aulas y períodos referenciados.
  5. Identificar duplicados y asignaciones que ya existan.
  6. Detectar conflictos antes de aplicar los registros importados.
  7. Presentar un resumen de registros válidos, advertencias, errores y duplicados.
  8. Permitir revisar el resultado antes de confirmar la importación.
  9. Diferenciar las operaciones de creación, actualización y omisión.
  10. Evitar que una importación parcial deje registros relacionados en un estado inconsistente.
  11. Registrar el resultado de la operación.
  12. Aplicar los permisos correspondientes a la importación y exportación.
- **Criterios de Aceptación:**
  - CA-F7-81: Un archivo inválido se rechaza con errores identificables.
  - CA-F7-82: Los registros conflictivos se identifican antes de confirmar la importación.
  - CA-F7-83: La previsualización no modifica los horarios oficiales.
  - CA-F7-84: Los duplicados se gestionan según la operación seleccionada.
  - CA-F7-85: Una importación fallida no deja datos parcialmente aplicados sin control.
  - CA-F7-86: La exportación puede volver a importarse sin perder los datos esenciales, dentro del alcance del formato definido.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-14] Fortalecer la publicación y el control de cambios masivos
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-14 (P1 · Flujo de Publicación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación del flujo de publicación)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
