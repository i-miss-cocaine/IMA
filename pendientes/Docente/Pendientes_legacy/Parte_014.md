  - `js/teacher.js`
- **Dependencias Expuestas:** `CalendarioAcademico`, `checkScheduleConflict`, `createCalendarEvent`, `Examenes`
- **Descripción del Alcance:**
  Establecer reglas configurables para la programación de evaluaciones (exámenes parciales, recuperaciones) que controlen la sobrecarga diaria de exámenes por sección, días no lectivos, disponibilidad de aulas y la simulación pre-confirmación de reprogramaciones.

  Requisitos Funcionales:
  1. Permitir configurar las restricciones institucionales aplicables a las evaluaciones.
  2. Comprobar las coincidencias de evaluaciones para una misma sección o grupo.
  3. Detectar conflictos de docentes, aulas y recursos.
  4. Permitir definir límites de evaluaciones por día o intervalo, si la institución los establece.
  5. Permitir definir períodos de separación entre evaluaciones cuando corresponda.
  6. Considerar las fechas de vacaciones, suspensiones y días no lectivos.
  7. Diferenciar exámenes ordinarios, recuperaciones y otras actividades evaluativas.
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-10 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-10] Fortalecer las notificaciones y la trazabilidad de cambios académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-12 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-12] Auditoría de reportes de carga docente, ocupación y calidad (C1.244)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Fecha:** 2026-11-08.
- **Dictamen:** NO CUMPLE; se preserva [ ] histórico en completadas.md.
- **Hallazgo:** AUD-NG-247 (ALTO/P1), relacionado con AUD-NG-001, AUD-NG-244, AUD-NG-245 y AUD-NG-246.
- **Criterios:** CA-F7-75..80, todos NO CUMPLE.
- **Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-12.md.
- **Integridad:** completadas.md confirma tarea [ ]. Pendientes.md se leyó por blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c, 1.782.094 caracteres y 20.182 líneas; la ruta de la rama ya referencia ese mismo blob, por lo que no se restaura ni modifica. El origen AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md y el informe individual anterior no existían.
- **Evidencia principal:** getTeachingHoursSummary cuenta sesiones sin agrupar horas por período; getTeacherTeachingLoad ignora anoId e incluye Borrador/Cancelado; getCurricularAnalyticsReport no aplica filtros; getPlanningQualityAndOccupancyReport no filtra año, usa 40 h fijas por aula e incluye cancelados/borradores en ocupación; ROLE_PERMISSIONS no habilita el reporte de calidad para Profesor; los endpoints de carga no verifican docenteUserId contra identidad; el modal JS no tiene nodos HTML ni invocador.
- **Tareas derivadas:** TASK-590..TASK-596, descritas con objetivo, archivos, dependencias y aceptación en el informe individual.
- **Código/UI/pruebas sin cambios:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; js/teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard.html cbb9e6a272a7d8ad33f99727303305d950533e71; academic-grading-suite.js a22cb3ef376fe09e65c1b17c2f4f5125290bfba6.
- **Pruebas:** inspección estática manual y comparación Git. No ejecutados Apps Script runtime, HTTP/OAuth, DOM/navegador, Sheets productivas, exportación descargada, concurrencia, E2E ni Node.
- **Archivos nuevos:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-12.md.
- **Archivos actualizados:** AUDITORIAS/Auditoria.txt; AUDITORIAS/MapaDependencias.md; AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md; AUDITORIAS/Contexto_personal.txt.
- **Archivos sin cambios:** código, UI, pruebas, completadas.md, Pendientes.md, ChangesLogs.txt y METODOLOGIA_DESARROLLO.md.
- **Siguiente tarea exacta:** TAREA-F7-IMP-13, importación, exportación y validación masiva de horarios; CA-F7-81..86.
===============================================================================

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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-16 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-16] Auditoría de sustituciones y reasignación de clases (C1.248)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Fecha:** 2026-11-08.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md.
- **Criterios:** CA-F7-99 NO CUMPLE; CA-F7-100 PARCIAL; CA-F7-101 NO CUMPLE; CA-F7-102 NO CUMPLE; CA-F7-103 NO CUMPLE; CA-F7-104 NO CUMPLE; CA-F7-105 NO CUMPLE.
- **Hallazgos:** AUD-NG-168 ampliado; AUD-NG-251 nuevo (ALTO/P1); AUD-NG-245, AUD-NG-246 y AUD-NG-250 ampliados.
- **Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md.
- **Integridad:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, TAREA-F7-IMP-16 [ ] en línea 4414. Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado (1782094 caracteres, 20.182 líneas, 0 U+FFFD); incluye TASK-173, no TAREA-F7-IMP-16. Informe individual y documento fuente no existen.
- **Evidencia:** HorariosClase tiene ocho columnas y createTeacherSubstitution usa r[8] como estado y pasa columnas desplazadas al motor; estado Activa no coincide con Temporal/Activo de los consumidores; vencimiento solo se calcula en DTO; no hay mapeo ni aplicación multibloque; el HTML carece del modal/botón; no se llaman notificaciones; el rol Profesor puede crear/consultar y forzar desde payload; el autor se toma del cliente; TC-F7-05 usa propiedad de respuesta incorrecta y la suite externa solo verifica presencia textual.
- **Tareas derivadas:** nuevas TASK-607 (ciclo de vida por fecha), TASK-608 (preview y aplicación multibloque), TASK-609 (autorización/actor/bypass); ampliar TASK-584/585/586/567, TASK-577..583, TASK-587, TASK-591, TASK-598, TASK-602, TASK-605/606 y TASK-173.
- **Archivos inspeccionados:** backend/academic-service/Code.gs (110-120, 168-260, 465-583, 671-755, 6228-6347, 6501-6616, 6773-6841, 7493-7693, 7879-8085, 14080-14173); js/teacher.js (1908-1944, 2077-2157); teacher-dashboard.html completo; tests/regression/academic-grading-suite.js línea 102; ChangesLogs.txt F11-Task12; completadas.md; Pendientes.md blob; informes IMP-10/11/13/15; plan, Auditoria.txt y MapaDependencias.md.
- **SHAs de respaldo:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard.html cbb9e6a272a7d8ad33f99727303305d950533e71; academic-grading-suite.js a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes.md 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c; ChangesLogs.txt 5b5cff1926b73a05d1b92087a7bf4b2db75326ff; metodología cf796728bb384a32537392df2f9c72a339fa03ee.
- **Pruebas:** inspección estática/manual y verificación Git. No ejecutados Apps Script runtime, HTTP/OAuth, DOM real, Sheets productivas, concurrencia, fallos inducidos, notificaciones reales, Node ni E2E.
- **Archivos nuevos:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md.
- **Archivos actualizados:** AUDITORIAS/Auditoria.txt; AUDITORIAS/MapaDependencias.md; AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md; AUDITORIAS/Contexto_personal.txt.
- **Sin cambios:** código, UI, pruebas, completadas.md, Pendientes.md, ChangesLogs.txt, metodología y rama base.
- **Última tarea completamente auditada:** TAREA-F7-IMP-16.
- **Tarea en curso:** ninguna al cierre.
- **Siguiente tarea exacta:** TAREA-F7-IMP-17, gestión de eventos y actividades con participantes y recursos (CA-F7-106..111). Buscar informe y fuente; si faltan, auditar directamente los requisitos completos de completadas.md.
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-16 (P1 · Sustituciones Complejas)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de gestión docente)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `createTeacherSubstitution`, `AsignacionesDocentes`, `checkScheduleConflict`
- **Descripción del Alcance:**
  Ampliación del módulo de sustituciones docentes para gestionar licencias prolongadas con reasignación de múltiples bloques horarios, verificación automática de carga del sustituto y caducidad automática de la sustitución al vencer su período.

  Requisitos Funcionales:
  1. Permitir identificar el intervalo exacto de la sustitución.
  2. Localizar las clases y actividades afectadas por la ausencia.
  3. Comprobar la disponibilidad del sustituto en cada intervalo.
  4. Validar su compatibilidad con las asignaturas, grupos y requisitos correspondientes.
  5. Detectar conflictos de carga laboral, horario y aula.
  6. Permitir gestionar varias sustituciones relacionadas.
  7. Conservar la asignación del docente titular.
  8. Distinguir entre sustituciones temporales y cambios permanentes.
  9. Registrar quién autorizó la sustitución y su período de vigencia.
  10. Propagar los cambios a las vistas y notificaciones pertinentes.
  11. Evitar que una sustitución temporal modifique las clases posteriores al período autorizado.
  12. Permitir consultar el historial de sustituciones.
- **Criterios de Aceptación:**
  - CA-F7-99: Una sustitución se aplica únicamente durante el intervalo autorizado.
  - CA-F7-100: El docente titular conserva su asignación histórica.
  - CA-F7-101: El sustituto no recibe clases incompatibles.
  - CA-F7-102: Los conflictos pendientes se identifican antes de confirmar.
  - CA-F7-103: Las vistas de los usuarios reflejan el responsable efectivo.
  - CA-F7-104: Las notificaciones se envían a los destinatarios correspondientes.
  - CA-F7-105: La finalización de la sustitución no altera indebidamente las asignaciones futuras.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-18 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-18] Auditoría de restricciones curriculares y dependencias entre asignaturas (C1.250)
