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
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-15] Incorporar control de concurrencia y protección de operaciones críticas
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-16] Ampliar la gestión de sustituciones y la reasignación de clases afectadas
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-17] Ampliar la gestión de eventos y actividades con participantes y recursos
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-18] Ampliar la gestión de restricciones académicas y dependencias entre asignaturas
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-18 (P2 · Dependencias Curriculares)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva capacidad de planificación académica avanzada)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `CatalogoAsignaturas`, `MallaCurricular`, `F7-IMP-01`, `F7-IMP-04`
- **Descripción del Alcance:**
  Implementar la configuración de restricciones de co-requisito horario entre asignaturas (clases simultáneas requeridas, bloques estrictamente consecutivos o dictados secuenciales obligatorios) e integrarlas en el motor de validación.

  Requisitos Funcionales:
  1. Permitir representar las relaciones académicas que afecten a la planificación.
  2. Distinguir entre:
     - Actividades que deben coincidir en horario.
     - Actividades que no pueden coincidir.
     - Actividades que requieren una secuencia temporal.
     - Actividades que necesitan compartir recursos.
     - Actividades que deben permanecer separadas.
  3. Permitir asociar las restricciones con asignaturas, secciones o tipos de actividad, según corresponda.
  4. Validar que las relaciones no sean contradictorias.
  5. Considerar las dependencias al generar o reorganizar horarios.
  6. Explicar qué restricción impide una asignación.
  7. Permitir desactivar o modificar una relación con los permisos adecuados.
  8. Conservar el historial de cambios en las reglas.
  9. Evitar que las dependencias se apliquen a períodos o secciones ajenos a su ámbito.
  10. Permitir comprobar las consecuencias de una modificación antes de aplicarla.
- **Criterios de Aceptación:**
  - CA-F7-112: Una relación configurada se aplica únicamente a las asignaciones comprendidas en su ámbito.
  - CA-F7-113: Las relaciones obligatorias se respetan al validar y publicar horarios.
  - CA-F7-114: Las reglas contradictorias se identifican antes de generar un escenario.
  - CA-F7-115: El sistema explica las dependencias que impiden una asignación.
  - CA-F7-116: Los cambios en las reglas no alteran silenciosamente los registros históricos.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-19] Ampliar el control de capacidad y distribución de estudiantes por sección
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-20] Optimizar el rendimiento y la escalabilidad de las consultas de planificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-20 (P2 · Rendimiento)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Optimización técnica y funcional)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getClassSchedules`, `getStudentSchedule`, `getClassroomResources`
- **Descripción del Alcance:**
  Optimizar los algoritmos de lectura de horarios, agregando filtrado en el origen por año lectivo y docente, e implementando estrategias de almacenamiento en caché invalidables ante escrituras para reducir latencias en Google Apps Script.

  Requisitos Funcionales:
  1. Identificar las consultas más frecuentes y costosas de la planificación.
  2. Evitar lecturas repetitivas de los mismos conjuntos de datos cuando no sean necesarias.
  3. Aplicar filtros en el origen de los datos siempre que resulte viable.
  4. Limitar los resultados de consultas extensas mediante paginación o mecanismos equivalentes cuando corresponda.
  5. Evitar cargar todos los períodos académicos y todos los horarios si el usuario solo necesita un intervalo reducido.
  6. Mantener la coherencia entre la caché y los datos confirmados.
  7. Invalidar o actualizar la información almacenada cuando se produzcan cambios relevantes.
  8. Evitar que las consultas analíticas bloqueen operaciones críticas de escritura.
  9. Proporcionar indicadores de carga y mensajes adecuados cuando una consulta tarde más de lo esperado.
  10. Identificar errores de tiempo de ejecución, límites del servicio y operaciones que excedan los recursos disponibles.
- **Criterios de Aceptación:**
  - CA-F7-122: Las consultas de una semana no necesitan cargar innecesariamente todo el historial académico.
  - CA-F7-123: Los filtros reducen el conjunto de datos procesados cuando corresponda.
  - CA-F7-124: Una modificación confirmada no deja la caché mostrando indefinidamente datos obsoletos.
  - CA-F7-125: La optimización no cambia el significado de los resultados.
  - CA-F7-126: Los informes y las vistas conservan la coherencia con los datos de origen.
  - CA-F7-127: Las pruebas con volúmenes representativos permiten medir el rendimiento antes y después.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-21] Ampliar la auditoría operativa y la trazabilidad de la planificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-21 (P2 · Trazabilidad de Planificación)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación de observabilidad y control administrativo)
- **Archivos Involucrados:**
