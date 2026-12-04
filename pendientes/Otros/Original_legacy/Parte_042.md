- **Tareas derivadas:** TASK-605 y TASK-606 nuevas; TAREA-F7-IMP-15 ampliada para atomicidad de restore/copy/generate/template/maintenance; TASK-602 ampliada para CA-F7-93..98; TASK-587/TASK-591/TASK-598 ampliadas.
- **Archivos inspeccionados:** backend/academic-service/Code.gs (3277-3325, 3430-3525, 6335-6458, 6718-6875, 6900-7118, 7224-7693, 7752-7836, 14000-14173); js/teacher.js (738-782, 2654-2675); tests/regression/academic-grading-suite.js; tests/regression/modular-dashboard-suite.js; completadas.md; Pendientes.md por blob; informes IMP-13/14; plan, Auditoria.txt y MapaDependencias.md.
- **SHAs de respaldo:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; academic-grading-suite.js a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; modular-dashboard-suite.js 0495e1d526a872c33310935a003a83d924d34683; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes.md 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c.
- **Pruebas:** inspección estática/manual y verificaciones Git. No ejecutados Apps Script runtime, concurrencia real, fallo inducido, Node, navegador, E2E ni Sheets productivas.
- **Archivos nuevos:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-15.md.
- **Archivos actualizados:** AUDITORIAS/Auditoria.txt; AUDITORIAS/MapaDependencias.md; AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md; AUDITORIAS/Contexto_personal.txt.
- **Archivos sin cambios:** backend, JS, HTML, tests, completadas.md, Pendientes.md, ChangesLogs.txt, metodología y rama base.
- **Última tarea completamente auditada:** TAREA-F7-IMP-15.
- **Tarea en curso:** ninguna al cierre.
- **Siguiente tarea exacta:** TAREA-F7-IMP-16, sustituciones y reasignación de clases afectadas. Buscar informe individual/origen; si falta, auditar directamente los requisitos completos de completadas.md y el código vigente.
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-15 (P1 · Concurrencia en Horarios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Fortalecimiento de integridad y consistencia)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** `LockService`, `createClassSchedule`, `publishClassSchedules`, `saveClassroomResource`
- **Descripción del Alcance:**
  Proteger las operaciones de creación, edición y publicación de horarios mediante cerrojos de concurrencia de Apps Script (`LockService`) y timestamps de versionado para evitar carreras entre escrituras simultáneas sobre el mismo espacio o docente.

  Requisitos Funcionales:
  1. Identificar las operaciones críticas que deben protegerse frente a cambios concurrentes.
  2. Detectar cuando una asignación haya cambiado desde que un usuario la consultó o comenzó a editarla.
  3. Evitar que una modificación basada en datos obsoletos sobrescriba silenciosamente cambios recientes.
  4. Volver a comprobar la disponibilidad de docentes, aulas y recursos antes de confirmar una asignación.
  5. Aplicar los mecanismos de exclusión o control de versiones adecuados al almacenamiento existente.
  6. Evitar bloqueos prolongados que impidan operar a otros usuarios.
  7. Gestionar los errores de concurrencia con mensajes que permitan recargar y reintentar.
  8. Mantener la integridad de las operaciones que afecten a varios registros relacionados.
  9. Diferenciar un conflicto de planificación de un conflicto técnico de actualización.
  10. Registrar los fallos que requieran investigación.
- **Criterios de Aceptación:**
  - CA-F7-93: Dos usuarios no pueden confirmar asignaciones incompatibles por una carrera entre validación y escritura.
  - CA-F7-94: Una edición basada en datos obsoletos se rechaza o requiere reconciliación explícita.
  - CA-F7-95: Los cambios concurrentes no sobrescriben silenciosamente información confirmada por otro usuario.
  - CA-F7-96: Los errores permiten identificar el registro afectado.
  - CA-F7-97: Las operaciones fallidas no dejan reservas o asignaciones parciales.
  - CA-F7-98: Las pruebas de concurrencia demuestran que se mantienen las restricciones obligatorias.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-17 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-17] Auditoría de eventos, participantes y recursos (C1.249)
- Fecha: 2026-11-08; sesión IMA-AUDIT-20261108-1748Z.
- Checkpoint inicial válido C1.248; se descarta el C1.249 documental previo y se reemplaza por esta auditoría revalidada.
- Dictamen: NO CUMPLE; se conserva [ ] histórico en completadas.md.
- Criterios: CA-F7-106 PARCIAL; CA-F7-107 CUMPLE; CA-F7-108/109/110/111 NO CUMPLE.
- Hallazgos: AUD-NG-236/241/001/245 ampliados; AUD-NG-252/253 nuevos (ALTO/P1).
- Informe: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md.
- Integridad: completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, tarea [ ] línea 4451. Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado (1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 TASK únicos TASK-001..TASK-511); no contiene IMP-17 ni TASK-610..612. Informe individual y fuente declarada no existían en C1.248.
- Evidencia: esquema CalendarioAcademico 9/13; índices incorrectos/primera fila descartada en MantenimientoAulas; falta de conflicto integral; recursos/grupos texto libre; visibilidad/actor cliente-controlados; fetchApi sin token; faltan update/cancel/recurrencia/liberación/historial/dispatcher; dashboard-direccion sin trigger; suite sin casos.
- Tareas: nuevas TASK-610 ciclo de vida/historial, TASK-611 privacidad/participantes/actor verificado, TASK-612 regresión CA-F7-106..111; ampliar TASK-554/562, TASK-545/546/549, TASK-555, TASK-567 y TASK-577..583; coordinar TASK-563.
- SHAs de código/UI/pruebas: Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; secretary.js 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; dashboards fa0d8c23aace24a6acab2d4956398a7f5e1309b8/fefaa3bf7884288aef563cfb8aaf244e6cea8b7c; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard cbb9e6a272a7d8ad33f99727303305d950533e71; suite a22cb3ef376fe09e65c1b17c2f4f5125290bfba6.
- Pruebas: inspección estática/manual y verificación Git; no ejecutados runtime Apps Script, HTTP/OAuth, navegador, Sheets productivas, concurrencia, rollback, notificaciones reales, Node ni E2E.
- Nuevo: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md.
- Actualizados: Auditoria.txt; MapaDependencias.md; AUDITORIA_COMPLETADAS_PLAN.md; Contexto_personal.txt.
- Sin cambios: código, JS, HTML, pruebas, completadas.md, Pendientes.md, ChangesLogs.txt, metodología y rama base.
- Última tarea auditada: TAREA-F7-IMP-17.
- Siguiente tarea exacta: TAREA-F7-IMP-18, restricciones curriculares y dependencias entre asignaturas. Buscar informe individual/fuente; si faltan, auditar directamente los requisitos completos de completadas.md.
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-17 (P2 · Eventos e Infraestructura)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación del calendario institucional)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `CalendarioAcademico`, `getAcademicCalendar`, `createCalendarEvent`, `SedesAulas`
- **Descripción del Alcance:**
  Desarrollar un modelo unificado para la reserva de espacios y recursos asignados a eventos institucionales o extracurriculares (reuniones docentes, actos, deportes) con validación de reservas y control de visibilidad por rol.

  Requisitos Funcionales:
  1. Permitir asociar una actividad con su responsable y ámbito académico.
  2. Identificar a los participantes o grupos afectados cuando corresponda.
  3. Asociar aulas, equipos y recursos compartidos.
  4. Validar las reservas y disponibilidades.
  5. Permitir registrar actividades recurrentes cuando sea necesario.
  6. Gestionar cancelaciones y cambios de fecha.
  7. Diferenciar los eventos informativos de las actividades que reservan recursos.
  8. Permitir definir la visibilidad del evento según los permisos y destinatarios.
  9. Propagar los cambios al calendario correspondiente.
  10. Evitar que una actividad sin requisitos de aula o docente quede blocked por campos no aplicables.
  11. Conservar el historial de modificaciones.
  12. Integrar las notificaciones con el alcance real de la actividad.
- **Criterios de Aceptación:**
  - CA-F7-106: Una actividad con recursos reservados respeta las restricciones de disponibilidad.
  - CA-F7-107: Una actividad informativa puede crearse sin asignar recursos que no necesita.
  - CA-F7-108: Los cambios se reflejan en los calendarios pertinentes.
  - CA-F7-109: La cancelación libera las reservas correspondientes.
  - CA-F7-110: Los participantes solo consultan la información que les corresponde.
  - CA-F7-111: El historial permite identificar las modificaciones realizadas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-19 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-19] Auditoría de capacidad y distribución de estudiantes por sección (C1.251)
- **Fecha:** 2026-11-08; sesión IMA-AUDIT-20261108-1830Z.
- **Checkpoint inicial:** C1.250; HEAD auditado 980d7670c58c330dffcc5fa09079f9f6d72aba8b.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md, líneas 4525-4554.
- **Criterios:** CA-F7-117 NO CUMPLE; CA-F7-118 NO CUMPLE; CA-F7-119 NO CUMPLE; CA-F7-120 NO CUMPLE; CA-F7-121 NO CUMPLE.
- **Fuentes:** informe individual y fuente de fase no existen; auditoría directa desde completadas.md. ChangesLogs 2498-2521 afirma botón/modal presentes, no corroborados por el HTML actual.
- **Hallazgos:** AUD-NG-256 nuevo ALTO/P1 por ausencia de revalidación tras mutaciones; ampliar AUD-NG-241, AUD-NG-236, AUD-NG-233/TASK-513, AUD-NG-234/TASK-514, AUD-NG-246 y AUD-NG-001.
- **Evidencia:** índices incorrectos en Matriculas/SedesAulas/HorariosClase; no join OfertaID; sin filtro de año/período; count de checkScheduleConflict compara Seccion/MatriculaID con OfertaID; estudiantesCount cliente-controlado; publish invoca validador sin conteo; altas/cambios no revalidan horarios; override truthy omite cupo; defaults 35/30; UI ausente; API sin token; TC-F7-04 estructural.
- **Tareas derivadas:** nueva TASK-616 (revalidación después de mutaciones); ampliar TASK-548/549/550/551 y TASK-513/514.
- **Archivos inspeccionados:** Code.gs (84-115, 168-265, 6061-6129, 6180-6223, 6900-6990, 7008-7116, 7493-7691, 11147-11243, 11270-11377, 11403-11480, 11819-11885, 13657-13810, 14109-14155); js/teacher.js 1434-1495; js/api.js 11-60; teacher-dashboard.html completo; academic-grading-suite.js 412 líneas; ChangesLogs 2498-2521; completadas 4525-4554; informes IMP-01/04/06/18.
- **SHAs:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard cbb9e6a272a7d8ad33f99727303305d950533e71; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; academic-grading-suite a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; completadas f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c; ChangesLogs 5b5cff1926b73a05d1b92087a7bf4b2db75326ff; metodología cf796728bb384a32537392df2f9c72a339fa03ee.
- **Pruebas:** inspección estática/manual y verificación Git. No ejecutados Apps Script runtime, HTTP/OAuth, DOM/navegador, Sheets productivas, altas/cambios reales, publicación, concurrencia, rollback, Node ni E2E.
- **Nuevo:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-19.md.
- **Actualizados:** Auditoria.txt, MapaDependencias.md, AUDITORIA_COMPLETADAS_PLAN.md y Contexto_personal.txt.
- **Sin cambios:** código, UI, pruebas, completadas.md, Pendientes.md, ChangesLogs.txt, metodología y rama base.
- **Última tarea auditada:** TAREA-F7-IMP-19.
- **Siguiente tarea exacta:** TAREA-F7-IMP-20, rendimiento y escalabilidad de consultas de planificación (CA-F7-122..127).
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-19 (P2 · Capacidad de Sección)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación de planificación y administración de secciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `Matriculas`, `OfertaAcademica`, `SedesAulas`, `checkScheduleConflict`
- **Descripción del Alcance:**
  Integrar las validaciones de capacidad de aula con el conteo dinámico de matrícula activa por sección, generando alertas preventivas cuando la inscripción supere el cupo físico del espacio asignado.

  Requisitos Funcionales:
  1. Identificar la matrícula efectiva de cada sección para el período correspondiente.
  2. Permitir configurar la capacidad máxima de una sección cuando sea aplicable.
  3. Comparar la matrícula con la capacidad del aula asignada.
  4. Diferenciar la capacidad física del espacio del límite administrativo de la sección.
  5. Identificar secciones que excedan alguno de los límites aplicables.
  6. Detectar cuándo una modificación de matrícula afecta a una asignación existente.
  7. Permitir consultar alternativas de aula compatibles.
  8. Conservar la relación entre estudiantes, sección y período académico.
  9. Evitar que una sección inactiva o de otro período se utilice en una nueva planificación.
  10. Mostrar advertencias cuando falten datos necesarios para validar la capacidad.
- **Criterios de Aceptación:**
  - CA-F7-117: Una sección no supera silenciosamente un límite obligatorio configurado.
  - CA-F7-118: Un aula con capacidad insuficiente se identifica antes de publicar el horario.
  - CA-F7-119: Los cambios de matrícula permiten detectar asignaciones que ya no cumplen las restricciones.
  - CA-F7-120: Los límites se aplican según las reglas institucionales efectivas.
  - CA-F7-121: La falta de datos se comunica sin presentar una validación incompleta como satisfactoria.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-25 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-25] Ampliar la verificación de calidad mediante pruebas automatizadas de planificación
- **Dictamen:** NO CUMPLE; se conserva la marca [ ] histórica.
- **Criterios:** CA-F7-148..153 NO CUMPLE; CA-F7-154 PARCIAL.
- **Hallazgos:** AUD-NG-277 aserciones superficiales; AUD-NG-278 pruebas conectadas al Spreadsheet institucional y sin aislamiento; AUD-NG-279 ausencia de concurrencia real e integración.
- **Tareas ejecutables derivadas:** TASK-633 aislamiento del entorno; TASK-634 cobertura conductual de planificación; TASK-635 concurrencia/integración/E2E y reporte.
- **Ampliaciones:** AUD-NG-161/TASK-612 pruebas; AUD-NG-252/TASK-611 permisos; AUD-NG-236/TASK-554 contratos; AUD-NG-253/TASK-610 ciclo de vida; AUD-NG-246/TASK-562 consistencia.
- **Evidencia:** Code.gs 52-88/3278-3327/6570-6610/6773-6840/7493-7720/13509-13550/13837-13870/14109-14173; developer Code.gs; academic-grading-suite.js; completadas.md 4726-4755.
- **Documentación:** informe individual IMP-25 y plan de Fase 7 no localizados; auditoría ejecutada desde completadas.md. Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado íntegro; no se modificó.
- **Pruebas:** inspección manual/estática y Git/blob. No ejecutados Apps Script, Node, API, Sheets productivo, concurrencia real, navegador ni E2E.
- **Siguiente tarea exacta:** F8-Task01, centralizar y verificar autorización efectiva de cada operación.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-25 (P1 · Pruebas de Regresión)
- **Prioridad:** P1
