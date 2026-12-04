  - CA-F7-52: Cambiar una serie afecta únicamente las sesiones incluidas en la operación confirmada.
  - CA-F7-53: Cancelar una sesión libera los recursos correspondientes.
  - CA-F7-54: Las sesiones pasadas conservan sus registros históricos.
  - CA-F7-55: Una excepción no produce dos sesiones activas para el mismo evento.
  - CA-F7-56: Los calendarios muestran la fecha efectiva y permiten identificar una reprogramación.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-11 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-11] Fortalecer la coherencia y actualización de los portales relacionados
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-13 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-13] Auditoría de importación/exportación masiva de horarios (C1.245)
- **Fecha:** 2026-11-08.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md.
- **Hallazgo:** AUD-NG-248 (ALTO/P1), relacionado con AUD-NG-247, TAREA-F7-IMP-15 y TAREA-F7-IMP-01/02.
- **Criterios:** CA-F7-81 NO CUMPLE; CA-F7-82 NO CUMPLE; CA-F7-83 CUMPLE PARCIAL; CA-F7-84 NO CUMPLE; CA-F7-85 NO CUMPLE; CA-F7-86 NO CUMPLE.
- **Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-13.md.
- **Integridad:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676 marca tarea [ ]. Pendientes.md recuperado por blob SHA 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c (1.782.094 caracteres, 20.182 líneas, sin U+FFFD) no contiene la tarea; la ruta ya apunta al mismo blob. Informe individual y documento fuente no existían.
- **Evidencia:** exportBulkClassSchedules no filtra año, CSV solo ocho columnas y sin escape completo; importBulkClassSchedules valida mínimos, defaults ocultos, no comprueba referencias, no detecta conflictos entre filas del lote y actualiza duplicados automáticamente; LockService sin rollback; getClassSchedules interpreta otro contrato de columnas; modal y controles ausentes en HTML; pruebas no cubren CA-F7-81..86.
- **Tareas derivadas:** TASK-597..TASK-602, más ampliación explícita de TAREA-F7-IMP-15 para atomicidad. Objetivo, archivos, dependencias y aceptación están en el informe individual.
- **Código/UI/pruebas sin cambios:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; teacher-dashboard.html cbb9e6a272a7d8ad33f99727303305d950533e71; js/teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; academic-grading-suite.js a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; modular-dashboard-suite.js 0495e1d526a872c33310935a003a83d924d34683.
- **Pruebas:** inspección estática manual y verificación Git. No ejecutados Apps Script runtime, HTTP/OAuth, DOM/navegador, Sheets productivas, import/export real, fallo inducido, concurrencia, Node ni E2E.
- **Archivos nuevos:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-13.md.
- **Archivos actualizados:** AUDITORIAS/Auditoria.txt; AUDITORIAS/MapaDependencias.md; AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md; AUDITORIAS/Contexto_personal.txt.
- **Archivos sin cambios:** backend, HTML, JS, tests, completadas.md, Pendientes.md, ChangesLogs.txt y METODOLOGIA_DESARROLLO.md.
- **Siguiente tarea exacta:** TAREA-F7-IMP-14, publicación y control de cambios masivos; CA-F7-87..92.
===============================================================================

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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-14 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-14] Auditoría de publicación y control de cambios masivos (C1.246)
- **Fecha:** 2026-11-08.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md.
- **Criterios:** CA-F7-87 NO CUMPLE; CA-F7-88 PARCIAL; CA-F7-89 PARCIAL; CA-F7-90 NO CUMPLE; CA-F7-91 NO CUMPLE; CA-F7-92 NO CUMPLE.
- **Hallazgo nuevo:** AUD-NG-249 (ALTO/P1), relacionado con AUD-NG-245..248 y TAREA-F7-IMP-15.
- **Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-14.md.
- **Integridad:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, línea 4346, marca [ ]. Pendientes.md lectura ordinaria 0 caracteres; blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado: 1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 TASK únicos TASK-001..TASK-511; no contiene IMP-14. Informe individual y fuente de origen no existen.
- **Evidencia:** borradores pueden leerse como Activo; preview no produce delta; la UI no está en HTML; confirmación no envía IDs ni token; backend publica todos los borradores si no hay filtros; revalidación parcial; escrituras secuenciales sin rollback; instantánea de versión best-effort; no se llama historial de cambios ni dispatcher de notificaciones; el actor no se deriva explícitamente de _verifiedUserId; pruebas específicas ausentes.
- **Puntos inspeccionados:** ROLE_PERMISSIONS 168-260; validateRolePermission 524-583; doPost 671-975; recordEntityChangeLog 1568-1595; previewPublishImpact 3351-3400; getClassSchedules 6718-6764; publishClassSchedules 7007-7116; getScheduleVersions 7119-7142; compareScheduleVersions 7144-7221; checkScheduleConflict 7493-7691; runAcademicPlanningRegressionSuite 14109-14173; js/teacher.js 992-1076; teacher-dashboard.html completo; USER dispatchScheduleChangeNotifications 8858-8894; ChangesLogs 2394-2404.
- **SHAs de respaldo:** academic Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard.html cbb9e6a272a7d8ad33f99727303305d950533e71; USER Code.gs 12079dd410aa6d8afbce55a4bc62a79dea605f9f; academic-grading-suite.js a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; modular-dashboard-suite.js 0495e1d526a872c33310935a003a83d924d34683; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes.md 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c; ChangesLogs.txt 5b5cff1926b73a05d1b92087a7bf4b2db75326ff; metodología cf796728bb384a32537392df2f9c72a339fa03ee.
- **Tareas derivadas:** TASK-603 y TASK-604 nuevas; TAREA-F7-IMP-15 ampliada para atomicidad de publicación; TASK-577..583, TASK-585/TASK-591, TASK-598, TASK-601, TASK-602 y TASK-567 ampliadas según informe.
- **Pruebas ejecutadas:** inspección estática/manual de código, flujos, permisos, UI, historial, notificaciones, suites, registros y Git.
- **No ejecutadas:** Apps Script runtime, HTTP/OAuth, DOM/navegador, Sheets productivas, publicación real, fallo inducido, concurrencia, notificaciones, Node ni E2E.
- **Archivos nuevos:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-14.md.
- **Archivos actualizados:** AUDITORIAS/Auditoria.txt; AUDITORIAS/MapaDependencias.md; AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md; AUDITORIAS/Contexto_personal.txt.
- **Archivos sin cambios:** backend/academic-service/Code.gs; backend/user-service/Code.gs; js/teacher.js; teacher-dashboard.html; tests/*; completadas.md; Pendientes.md; ChangesLogs.txt; METODOLOGIA_DESARROLLO.md; rama base.
- **Última tarea completamente auditada:** TAREA-F7-IMP-14.
- **Tarea en curso:** ninguna.
- **Siguiente tarea exacta:** TAREA-F7-IMP-15, concurrencia y protección de operaciones críticas; CA-F7-93..98. Auditar requisitos y estado real, e integrar hallazgos de atomicidad de importación/publicación masiva.
- **HEAD de partida:** 348c9d139314233dc1482e99707ef965ed07d027; rama NG_beta_0.0.0.1_work idéntica a ese commit. Rama base NG_beta_0.0.0.1: 44d9891132332e692dbe2ba8602b41f50a508a59, 313 commits detrás de la rama de trabajo y 0 adelante respecto de la base.
- **Próxima acción concreta:** verificar el commit único C1.246, confirmar los cinco documentos de auditoría, verificar HEAD de la rama y volver a comparar la rama base.
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-14 (P1 · Flujo de Publicación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación del flujo de publicación)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `publishClassSchedules`, `checkScheduleConflict`, `HistorialCambiosEntidad`
- **Descripción del Alcance:**
  Enriquecer la función `publishClassSchedules` para incluir una etapa de revisión de impacto masivo, re-validación de conflictos en el conjunto completo de borradores y generación ordenada de notificaciones post-publicación.

  Requisitos Funcionales:
  1. Diferenciar claramente los borradores de los horarios publicados.
  2. Permitir revisar todas las modificaciones antes de publicar.
  3. Mostrar las asignaciones nuevas, modificadas y canceladas.
  4. Detectar conflictos y restricciones incumplidas en el conjunto que se pretende publicar.
  5. Identificar las clases, docentes, grupos y recursos afectados.
  6. Solicitar confirmación cuando la publicación altere horarios vigentes.
  7. Volver a validar los datos antes de confirmar la publicación.
  8. Evitar que una publicación parcial se presente como completada.
  9. Registrar quién publicó los cambios y cuándo.
  10. Generar las notificaciones pertinentes después de confirmar la publicación.
  11. Permitir consultar la versión publicada y su historial.
  12. Evitar que los borradores de otros usuarios se publiquen accidentalmente.
- **Criterios de Aceptación:**
  - CA-F7-87: Un borrador no altera el horario visible como vigente.
  - CA-F7-88: La publicación identifica los cambios y sus consecuencias.
  - CA-F7-89: Los conflictos obligatorios impiden publicar.
  - CA-F7-90: La confirmación publica únicamente los cambios incluidos en la operación.
  - CA-F7-91: Si la publicación falla, el sistema identifica el estado efectivo y permite completar o resolver la operación sin duplicaciones.
  - CA-F7-92: Las notificaciones se generan a partir de los cambios realmente publicados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-15 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-15] Auditoría de concurrencia y operaciones críticas (C1.247)
- **Fecha:** 2026-11-08.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md.
- **Criterios:** CA-F7-93 NO CUMPLE; CA-F7-94 NO CUMPLE; CA-F7-95 NO CUMPLE; CA-F7-96 PARCIAL; CA-F7-97 NO CUMPLE; CA-F7-98 NO CUMPLE.
- **Hallazgo nuevo:** AUD-NG-250 (ALTO/P1), relacionado con AUD-NG-247..249 y TAREA-F7-IMP-15.
- **Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-15.md.
- **Integridad:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, líneas 4382 en adelante, marca [ ]. Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado íntegramente: 1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 TASK únicos TASK-001..TASK-511; no contiene IMP-15. Informe individual y fuente declarada no existen; se audita directamente desde completadas.md.
- **Evidencia:** cobertura parcial de ScriptLock; varias rutas de escritura no comparten bloqueo; lastUpdated opcional y no integrado en UI; operaciones multi-registro sin rollback; suite de concurrencia no simula carreras reales.
