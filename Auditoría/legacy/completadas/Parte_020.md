  - CA-F7-08: Las reglas existentes que funcionan correctamente siguen superando sus pruebas.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-02] Implementar una matriz visual de planificación y disponibilidad
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-02 (P1 · Interfaz de Planificación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de interfaz y herramientas de planificación)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `js/teacher.js`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** `getClassSchedules`, `getClassroomResources`, `getTeacherAssignments`, `HorariosClase`, `SedesAulas`
- **Descripción del Alcance:**
  Incorporar una herramienta integral de visualización que permita comparar la disponibilidad de docentes, secciones, asignaturas, aulas y recursos para tomar decisiones de planificación desde una misma matriz unificada.

  Requisitos Funcionales:
  1. Incorporar una vista de planificación que permita alternar entre:
     - Horario institucional.
     - Horario por docente.
     - Horario por sección.
     - Horario por asignatura.
     - Ocupación por aula.
     - Disponibilidad por recurso.
  2. Permitir filtrar por año lectivo, período académico, jornada, sede, grado, sección y estado de publicación.
  3. Mostrar, para cada asignación, la información pertinente: asignatura, sección/grupo, docente, aula, día y horario, período académico y estado de la asignación.
  4. Diferenciar visualmente las clases confirmadas, los borradores, las actividades canceladas y los conflictos pendientes.
  5. Mostrar los intervalos disponibles y ocupados.
  6. Permitir seleccionar un bloque para consultar sus detalles y ejecutar las acciones autorizadas.
  7. Permitir identificar la disponibilidad simultánea de los recursos necesarios para una nueva clase.
  8. Actualizar los resultados después de guardar, modificar o cancelar una asignación.
  9. Proporcionar estados vacíos y mensajes claros cuando no existan resultados para los filtros seleccionados.
  10. Mantener la interfaz utilizable en pantallas de escritorio, tabletas y dispositivos móviles.
  11. Facilitar la impresión o exportación de las vistas cuando corresponda.
  12. Respetar los permisos de consulta y modificación del usuario.
- **Criterios de Aceptación:**
  - CA-F7-09: Un coordinador puede consultar la ocupación de un aula para un intervalo determinado.
  - CA-F7-10: Puede identificar los horarios de un docente y de una sección sin consultar manualmente cada registro.
  - CA-F7-11: Los filtros combinados devuelven únicamente los registros que cumplen las condiciones seleccionadas.
  - CA-F7-12: Una asignación cancelada deja de mostrarse como vigente, aunque pueda seguir disponible en el historial.
  - CA-F7-13: Una modificación confirmada se refleja en todas las vistas pertinentes.
  - CA-F7-14: Los usuarios sin permiso de modificación no pueden alterar los horarios desde esta interfaz.
  - CA-F7-15: Las consultas no muestran información de períodos o grupos ajenos al ámbito autorizado.
  - CA-F7-16: La vista funciona con horarios extensos sin bloquear la interacción ni ocultar información esencial.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-03] Desarrollar una herramienta de resolución asistida de conflictos
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-03 (P1 · Optimización de Horarios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Nueva capacidad de planificación y optimización)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `checkScheduleConflict`, `getClassSchedules`, `getTeacherTeachingLoad`, `getClassroomResources`, `F7-IMP-01`, `F7-IMP-02`
- **Descripción del Alcance:**
  Implementar un mecanismo integral de resolución asistida que agrupe conflictos, proporcione explicaciones claras y evalúe alternativas válidas (cambio de horario, sustituto disponible, aula alternativa, reprogramación) permitiendo comparar sus consecuencias antes de aplicar cambios oficiales.

  Requisitos Funcionales:
  1. Mostrar los conflictos agrupados por docente, aula, sección, recurso y actividad.
  2. Identificar todas las asignaciones que participan en un mismo conflicto.
  3. Explicar qué regla se incumple y qué intervalo produce la incompatibilidad.
  4. Proponer alternativas válidas, cuando existan: cambiar el horario, utilizar otro docente disponible, seleccionar otra aula compatible, reasignar el recurso, reprogramar la actividad.
  5. Comprobar que cada alternativa propuesta satisface las restricciones obligatorias.
  6. Mostrar las consecuencias de cada alternativa sobre las asignaciones relacionadas.
  7. Permitir comparar alternativas sin modificar todavía los datos oficiales.
  8. Exigir confirmación antes de aplicar cambios que afecten a otras asignaciones o usuarios.
  9. Volver a validar la alternativa seleccionada inmediatamente antes de guardarla.
  10. Identificar los casos en que no exista una solución válida y explicar las restricciones que lo impiden.
  11. Registrar la resolución seleccionada y los cambios efectivamente aplicados.
  12. Permitir que el usuario descarte una propuesta sin alterar la planificación existente.
- **Criterios de Aceptación:**
  - CA-F7-17: Ante un conflicto docente, el sistema puede mostrar intervalos alternativos que respeten su disponibilidad.
  - CA-F7-18: Las alternativas que producen otros conflictos obligatorios se descartan o se identifican explícitamente como inválidas.
  - CA-F7-19: Una propuesta no modifica los datos oficiales antes de su confirmación.
  - CA-F7-20: Si los datos cambian mientras se evalúa una alternativa, el sistema vuelve a validarla.
  - CA-F7-21: La confirmación aplica únicamente los cambios seleccionados.
  - CA-F7-22: Si la operación falla, no quedan modificaciones parciales.
  - CA-F7-23: Si no existe una alternativa válida, el sistema lo comunica sin presentar una solución incorrecta como aceptable.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-04] Incorporar planificación masiva y optimización de horarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-04 (P2 · Planificación Masiva)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva herramienta de planificación avanzada)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `publishClassSchedules`, `checkScheduleConflict`, `F7-IMP-01`, `F7-IMP-02`, `F7-IMP-03`
- **Descripción del Alcance:**
  Desarrollar un entorno de escenarios de planificación masiva en borrador que permita generar, reorganizar y optimizar conjuntos completos de horarios respetando restricciones obligatorias (disponibilidad docente, exclusividad de aula, jornadas) y evaluando preferencias configurables sin alterar el horario oficial hasta su publicación explícita.

  Requisitos Funcionales:
  1. Permitir preparar un escenario de planificación sin modificar el horario oficial.
  2. Incorporar las clases, asignaturas, secciones, docentes, aulas y períodos que participarán en el escenario.
  3. Utilizar como restricciones obligatorias: disponibilidad docente, exclusividad de aulas y recursos, compatibilidad de jornadas, disponibilidad de las secciones, duración de las clases, restricciones académicas configuradas.
  4. Permitir establecer preferencias, cuando sean pertinentes: reducir períodos libres innecesarios, distribuir la carga docente, evitar concentraciones de clases o evaluaciones, favorecer uso eficiente de aulas, respetar preferencias docentes autorizadas.
  5. Diferenciar las restricciones obligatorias de las preferencias optimizables.
  6. Permitir comparar el escenario propuesto con el horario actual.
  7. Mostrar las asignaciones que no pudieron ubicarse y las razones identificadas.
  8. Permitir bloquear asignaciones que no deban cambiar durante una reorganización.
  9. Recalcular las asignaciones afectadas cuando cambie una restricción.
  10. Permitir guardar un escenario como borrador y retomarlo posteriormente.
  11. Exigir validación y confirmación antes de publicar el resultado.
  12. Registrar los cambios introducidos al aplicar un escenario.
- **Criterios de Aceptación:**
  - CA-F7-24: La generación de un escenario no modifica el horario oficial.
  - CA-F7-25: Ningún escenario puede publicarse si contiene conflictos obligatorios no resueltos.
  - CA-F7-26: Las asignaciones bloqueadas se conservan durante la reorganización.
  - CA-F7-27: Las restricciones imposibles de satisfacer se identifican de forma explícita.
  - CA-F7-28: Las preferencias no sustituyen a las restricciones obligatorias.
  - CA-F7-29: El sistema permite comparar la carga docente y la utilización de recursos antes y después.
  - CA-F7-30: Una ejecución fallida no destruye el escenario anterior ni el horario oficial.
  - CA-F7-31: La publicación requiere una confirmación explícita y una validación final.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-05] Ampliar el control de carga laboral y las preferencias docentes
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-05 (P1 · Carga Docente)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de reglas académicas y laborales)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `getTeacherTeachingLoad`, `HorariosLaborales`, `HorariosClase`, `checkScheduleConflict`
- **Descripción del Alcance:**
  Parametrizar de forma configurable los límites de carga laboral docente por contrato, jornada o política institucional (separando horas lectivas de actividades adicionales), e integrar el cálculo dinámico y el registro de preferencias autorizadas en la matriz de planificación.

  Requisitos Funcionales:
  1. Identificar y separar las reglas de carga obligatoria de las preferencias de distribución.
  2. Permitir configurar límites aplicables a cada docente según las políticas institucionales.
  3. Considerar: horas lectivas semanales, cantidad de sesiones, duración de las clases, límites diarios, períodos consecutivos, descansos mínimos, jornadas autorizadas, disponibilidad parcial, responsabilidades adicionales.
  4. Evitar que las clases recurrentes se contabilicen varias veces en el cálculo semanal.
  5. Diferenciar las horas lectivas de las actividades adicionales cuando la institución las contabilice por separado.
  6. Mostrar la carga total, el límite aplicable y la distribución por día.
  7. Identificar las asignaciones que provocan un exceso de carga.
  8. Permitir registrar preferencias de horario cuando estén autorizadas y sean compatibles con las reglas obligatorias.
  9. Actualizar los cálculos después de modificar una asignación.
  10. Conservar el historial de las reglas aplicadas cuando sea necesario explicar una planificación anterior.
- **Criterios de Aceptación:**
  - CA-F7-32: Los límites se aplican según la configuración efectiva y no mediante un valor global arbitrario.
  - CA-F7-33: Una modificación de horario actualiza la carga del docente afectado.
  - CA-F7-34: Las clases recurrentes se contabilizan de acuerdo con su frecuencia real.
  - CA-F7-35: Los períodos libres no se contabilizan como horas lectivas.
  - CA-F7-36: El sistema identifica excesos de carga y explica qué asignaciones los producen.
  - CA-F7-37: Las preferencias docentes no permiten incumplir restricciones obligatorias.
  - CA-F7-38: Si no existe una política definida para una regla, el sistema no inventa un límite institucional.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-06] Ampliar la gestión de disponibilidad, equipamiento y capacidad de espacios
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-06 (P1 · Gestión de Espacios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de recursos compartidos)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `SedesAulas`, `getClassroomResources`, `saveClassroomResource`, `RecursosReutilizables`, `checkScheduleConflict`
- **Descripción del Alcance:**
  Ampliación de la gestión de aulas y espacios físicos para incluir requerimientos de equipamiento específico, períodos temporales de mantenimiento e indisponibilidad, y comparación entre la capacidad real del espacio y la matrícula efectiva de la sección.

  Requisitos Funcionales:
  1. Permitir registrar las características de cada espacio relevantes para la planificación.
  2. Representar la capacidad máxima y los requisitos de equipamiento cuando sean aplicables.
  3. Identificar los recursos compartidos que pueden utilizarse simultáneamente y aquellos que requieren exclusividad.
  4. Registrar intervalos de indisponibilidad por mantenimiento, reparación u otras causas.
  5. Evitar nuevas asignaciones dentro de intervalos de indisponibilidad.
  6. Detectar las clases futuras afectadas cuando un aula o recurso deje de estar disponible.
  7. Permitir consultar la ocupación por día, semana, período académico y recurso.
  8. Permitir identificar espacios alternativos que satisfagan las restricciones de una actividad.
  9. Distinguir entre espacios activos, temporalmente indisponibles e inactivos.
  10. Evitar que la desactivación de un recurso elimine su historial de utilización.
  11. Integrar la disponibilidad de los recursos con la validación de horarios.
  12. Evitar que la capacidad de un aula se confunda con la matrícula efectiva de una sección.
- **Criterios de Aceptación:**
  - CA-F7-39: Un aula indisponible no puede asignarse a una nueva actividad dentro del intervalo restringido.
  - CA-F7-40: Una actividad que requiere equipamiento específico no se asigna a un espacio incompatible.
  - CA-F7-41: Una restricción nueva identifica las asignaciones futuras afectadas.
  - CA-F7-42: El sistema permite consultar las reservas existentes y sus intervalos.
  - CA-F7-43: La desactivación de un aula no elimina las referencias históricas.
  - CA-F7-44: Las reglas de capacidad solo se aplican cuando existe información suficiente y una política definida.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-07] Fortalecer la programación de evaluaciones y la prevención de sobrecargas
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-07 (P1 · Programación de Evaluaciones)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de planificación evaluativa)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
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
