  1. Permitir exportar calificaciones por estudiante, asignatura, sección, grupo, docente y período, según los permisos del usuario.
  2. Mantener la compatibilidad con las plantillas oficiales de SACE y diferenciar esa operación de las exportaciones destinadas a análisis interno.
  3. Ofrecer formatos adicionales para los reportes internos cuando resulten útiles, como XLSX y CSV, sin sustituir ni modificar el formato oficial requerido.
  4. Permitir seleccionar las actividades, categorías, calificaciones, observaciones y resultados que se incluirán en los reportes compatibles con cada formato.
  5. Incluir identificadores fiables para relacionar los registros exportados con los estudiantes y las actividades correspondientes.
  6. Diferenciar las calificaciones definitivas de los borradores y las notas que todavía no han sido aprobadas.
  7. Proporcionar una vista previa de los datos que se exportarán antes de generar el archivo.
  8. Registrar la fecha, el usuario, el contexto académico y el resultado de cada operación de exportación.
  9. Detectar registros incompletos y ofrecer un informe de errores que permita corregirlos.
  10. Evitar la duplicación de registros cuando se repita una exportación o se regenere un archivo.
  11. Permitir exportar únicamente los registros nuevos o modificados cuando el formato y el proceso de destino admitan esa modalidad.
  12. Conservar los permisos y las restricciones de acceso al exportar datos de varios grupos o estudiantes.
- **Criterios de Aceptación:**
  - Los archivos contienen únicamente los registros incluidos en los filtros seleccionados.
  - Los valores exportados coinciden con los resultados académicos oficiales.
  - Los borradores no se presentan como calificaciones definitivas.
  - Los archivos oficiales conservan la estructura exigida por su plantilla.
  - Los errores de exportación identifican los registros afectados.
  - Las exportaciones no permiten acceder a información fuera del ámbito autorizado.
  - La repetición de una exportación no modifica las calificaciones originales.
- **Estado:** Pendiente

---

<!-- ID: F10-TASK03 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F10-TASK03] Fortalecer el modelo de asistencia y su configuración institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.1 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Configuración institucional de asistencia)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** RegistrosAsistencia, SesionesAsistencia y reglas de cómputo
- **Descripción del Alcance:**
  Incorporar o completar una configuración institucional de asistencia que permita definir modalidades de registro (diaria, por clase, por período), estados, códigos, categorías y reglas de cómputo de minutos/horas sin modificar el código fuente.
- **Criterios de Aceptación:**
  - La institución puede configurar códigos y reglas de cómputo de asistencia dinámicamente.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 316-331; clave F10-Task04; asignación única: Docente -->

---

<!-- ID: F10-TASK04 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F10-TASK04] Optimizar el registro masivo de asistencia y la gestión de sesiones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.2 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Optimización y registro masivo)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/teacher.js`
- **Dependencias Expuestas:** SesionesAsistencia, RegistrosAsistencia
- **Descripción del Alcance:**
  Permitir registrar la asistencia de un grupo completo en una sola vista, aplicar estados masivos, manejar guardado parcial, control de concurrencia y recuperación de sesiones interrumpidas.
- **Criterios de Aceptación:**
  - El registro de grupos numerosos es eficiente, no produce duplicados y permite reintentos seguros.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 348-363; clave F10-Task06; asignación única: Docente -->

---

<!-- ID: F10-TASK06 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F10-TASK06] Desarrollar un sistema avanzado de alertas de asistencia y seguimiento preventivo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea F10-Task02 (P1) y Tarea 10.4
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Comunicaciones, alertas y prevención de deserción)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** BandejaNotificaciones, CasosSeguimiento, RelacionesFamiliares
- **Descripción del Alcance:**
  Permitir configurar reglas de alerta por ausencias acumuladas, tardanzas repetidas y porcentajes de asistencia, notificar a tutores autorizados de forma configurable y evitar notificaciones duplicadas por reintentos.
- **Criterios de Aceptación:**
  - Las alertas de inasistencia se generan según umbrales configurados y se notifican a los tutores legales registrados.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 410-425; clave F10-Task10; asignación única: Docente -->

---

<!-- ID: F10-TASK10 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F10-TASK10] Completar el modelo funcional de orientación académica y vocacional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.9 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Orientación vocacional y proyectos de aprendizaje)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** ExpedientesEstudiantes, CasosSeguimiento
- **Descripción del Alcance:**
  Permitir a los orientadores diseñar planes de seguimiento académico, fijar metas de aprendizaje y registrar recomendaciones vocacionales sin alterar las notas oficiales ni matrículas.
- **Criterios de Aceptación:**
  - Los orientadores registran metas académicas e informes sin permisos de alteración de calificaciones oficiales.
- **Estado:** Pendiente

---

<!-- ID: F11-TASK08 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F11-TASK08] Alertas tempranas basadas en métricas académicas reales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Desarrollar el sistema de alertas tempranas de rendimiento académico y deserción escolar
- **Hallazgo de origen:** sección 2.C.4; existen alertas por inasistencia/tardanza, pero falta consolidar riesgo académico y de deserción.
- **Severidad:** Alta. **Objetivo:** detectar y canalizar oportunamente casos que requieren acompañamiento.
- **Acción ejecutable:** definir reglas configurables y trazables para señales de riesgo académico/deserción; consolidar asistencia, rendimiento y seguimiento; generar alertas asignadas a roles autorizados con estado y derivación.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `getAttendanceFollowupCases`, `checkAndDispatchAttendanceAlerts`, `CasosSeguimiento`.
- **Dependencias/riesgos:** calidad de datos académicos/asistencia, privacidad y umbrales institucionales; riesgo de falsos positivos o exposición de información confidencial.
- **Alcance:** alertas integradas y gestión de casos; no automatizar diagnósticos personales.
- **Criterios de aceptación:** reglas reproducibles generan alertas solo con datos suficientes; cada alerta incluye motivo, fecha, responsable y estado; el acceso respeta confidencialidad; se pueden revisar falsos positivos y cerrar/derivar casos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara parcial la alerta actual y señala la integración faltante.
- Sustituir `mockFailingSubjects` y `mockMissingTasks` del payload por consultas verificadas de notas publicadas y entregas persistidas, atribuidas al estudiante, asignatura, año lectivo y periodo correctos.
- Calcular asistencia, materias reprobadas y tareas pendientes en backend con reglas institucionales versionadas; ignorar métricas proporcionadas por el cliente.
- Incluir año lectivo/periodo en la clave de deduplicación para que una alerta de un ciclo no suprima una alerta nueva del siguiente.
- Mantener estados Activa/EnAtencion/Descartada/Resuelta y deduplicación por estudiante/contexto; contar estudiantes únicos y alertas activas desde registros reales.
- Persistir y ejecutar la notificación por los canales institucionales configurados. `NotificadoA` debe reflejar un envío comprobado, con fecha, canal y resultado; no basta con guardar texto.
- Vincular alertas de riesgo alto/crítico con casos de seguimiento, garantizando que el caso y la alerta compartan estudiante, contexto, periodo y trazabilidad.
- Revisar F11-Task08 aunque figure completada: no cambiar su estado aquí, pero exigir evidencia funcional antes de aceptar su cierre.

**Reconciliación y límites:** AUD-NG-167 conserva el libro académico como fuente única; TASK-050/051 definen catálogo y semántica; TASK-052 aplica filtros; TASK-054 valida conducta; TASK-235 gestiona series; TASK-237 exporta; AUD-NG-158 protege el ámbito; F11-Task08 mantiene la lógica de alertas tempranas. No se crea AUD-NG nuevo. No se altera el estado de TASK-051 ni F11-Task08 en este cambio.

**Evidencia requerida:** filtros reales y agrupaciones por dimensión; atribución mediante relaciones curriculares; tendencias por parcial/año; métricas de alertas desde datos persistidos y deduplicación contextual; permisos por perfil/ámbito; exportación idéntica a la consulta y sin filas ficticias; REP-ACAD-01/02 con generadores funcionales; pruebas con fixtures y resultados reproducibles. La auditoría actual es estática y no acredita esos comportamientos.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área II (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Prevención de reprobación y deserción)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** AlertasTempranas
- **Descripción del Alcance:**
  Evaluar métricas combinadas de ausentismo, reprobación parcial e incumplimiento de tareas para disparar alertas preventivas a coordinadores y orientadores.
- **Criterios de Aceptación:**
  - Las alertas de riesgo se generan según umbrales institucionales sin duplicar notificaciones activas.
- **Estado:** Pendiente

- Sustituir mockFailingSubjects y mockMissingTasks por consultas reales de calificaciones publicadas y entregas de tareas.
- Filtrar asistencia, matrículas, notas y tareas por anolectivo y periodo; la clave de deduplicación debe incluir el año lectivo para no suprimir alertas de ciclos distintos.
- No presentar NotificadoA como notificación enviada: integrar un canal verificable y registrar resultado/reintento; mantener la creación de caso de seguimiento cuando corresponda.
- Probar umbrales, exclusiones, deduplicación, cierre/reactivación y consistencia con el reporte de riesgo.

Hallazgo nuevo: ninguno; se amplían tareas existentes. Progreso de auditoría: 23/183 identificadores únicos; 160 pendientes. Siguiente tarea: TAREA-18.
================================================================

HALLAZGO TAREA-18 - RECURSOS REUTILIZABLES Y PROYECTOS INTERDISCIPLINARIOS (2026-11-05)

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 174-188; clave F11-Task09; asignación única: Docente -->

---

<!-- ID: F11-TASK09 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [F11-TASK09] Completar repositorio de planificación pedagógica, jornalizaciones y guiones docentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Completar la gestión de planificación pedagógica, jornalizaciones y guiones docentes
- **Hallazgo de origen:** sección 3.C.1; existen asignaturas/períodos vinculados, pero falta repositorio de entrega de guiones y sílabos.
- **Severidad:** Alta. **Objetivo:** centralizar la entrega, versión y consulta de documentos de planificación docente.
- **Acción ejecutable:** implementar carga/registro, clasificación por docente/asignatura/período, versiones, fechas de entrega y estados de revisión para guiones y sílabos.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `PlanificacionesPedagogicas` y almacenamiento documental relacionado.
- **Dependencias/riesgos:** permisos docentes/coordinación, almacenamiento y metadatos; riesgo de sobrescritura o asociación a período incorrecto.
- **Alcance:** repositorio y trazabilidad de documentos pedagógicos; no sustituye la asignación académica existente.
- **Criterios de aceptación:** cada documento queda ligado a docente, asignatura y período; las versiones se conservan; entregas tardías/incompletas se identifican; solo roles autorizados revisan.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara implementación parcial y repositorio ausente.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión pedagógica)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** PlanificacionesPedagogicas
- **Descripción del Alcance:**
  Permitir el registro y estructuración de planes de clase, jornalizaciones y sílabos vinculados con grado, seccion, asignatura y período académico.
- **Criterios de Aceptación:**
  - Las planificaciones conservan versión, docente titular y competencias asociadas.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 300-315; clave F10-Task03; asignación única: Docente -->

---

<!-- ID: F20-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK08] Desarrollar portal OPAC de consulta y autoservicio
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.1, D/F20-25..F20-30 y G P1.
- **Severidad:** Alta. **Objetivo:** permitir a estudiantes y docentes buscar obras, consultar ejemplares y gestionar solicitudes desde su portal.
- **Acción ejecutable:** crear vista OPAC con búsqueda por título/autor/ISBN/materia, disponibilidad por ejemplar, filtros por grado/asignatura y acceso a préstamos/reservas personales.
- **Archivos/módulos:** dashboard de estudiantes/docentes, `js/accounting.js` o módulo de biblioteca dedicado, endpoints de catálogo y circulación.
