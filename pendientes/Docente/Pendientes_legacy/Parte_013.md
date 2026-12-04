  - Cada entrega, calificación y retroalimentación queda vinculada al estudiante y actividad correctos.
  - Los cambios de grado, sección, docente o período no alteran retroactivamente las calificaciones históricas ni reasignan actividades antiguas a personas incorrectas.
  Las relaciones deben utilizar identificadores únicos e inmutables.

  D. Coordinación académica configurable:
  Permitir crear y administrar áreas de coordinación que agrupen asignaturas, docentes y responsabilidades de supervisión (ID único, nombre, descripción, estado activo/inactivo, grados/secciones/períodos aplicables, asignaturas asociadas, coordinadores, docentes supervisados, alcance de supervisión, permisos de consulta/supervisión, reportes, historial de asignaciones).

  E. Independencia de cada instancia:
  Cada instancia dispone de proyecto y despliegue de Apps Script, Spreadsheet y datos propios, configuración independiente, registros propios, permisos y límites específicos, versión identificable y carpetas de Drive propias.
- **Criterios de Aceptación:**
  - CA-061: La plantilla no contiene nombres fijos de áreas, grados, asignaturas, docentes o secciones en la lógica funcional.
  - CA-062: Se puede crear una asignatura sin modificar el código.
  - CA-063: Se pueden crear grados, secciones y asignaciones docentes sin modificar el código.
  - CA-064: Cada instancia gestiona tareas y exámenes mediante su configuración y sus propios datos.
  - CA-065: Los estudiantes solo consultan sus asignaturas, actividades, entregas y calificaciones autorizadas.
  - CA-066: Los docentes solo administran las asignaciones y grupos autorizados.
  - CA-067: Los datos de una instancia no se mezclan con los de otra.
  - CA-068: Se conservan las relaciones entre tareas, exámenes, entregas, estudiantes, docentes y asignaturas.
  - CA-069: Los cambios de configuración no modifican automáticamente los registros históricos.
  - CA-070: Las funciones existentes de tareas y exámenes continúan operativas.
  - CA-151: Las coordinaciones se pueden configurar sin modificar el código.
  - CA-152: Una coordinación puede relacionar asignaturas, docentes, grados, secciones y períodos según su alcance autorizado.
  - CA-153: Un coordinador puede tener otros roles institucionales sin duplicar su cuenta ni ampliar automáticamente sus permisos.

---

<!-- ID: TAREA-F7-IMP-01 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-01] Ampliar la validación integral de horarios y asignaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-01 (P1 · Fortalecimiento de Validaciones)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación funcional y fortalecimiento de validaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `checkScheduleConflict`, `createClassSchedule`, `getTeacherTeachingLoad`, `HorariosClase`, `CalendarioAcademico`, `HorariosLaborales`, `SedesAulas`
- **Descripción del Alcance:**
  Consolidar las reglas de validación aplicables a las asignaciones académicas, considerando las relaciones entre horarios, disponibilidad, períodos académicos, evaluaciones, recursos y reglas institucionales antes de crear, modificar, importar o publicar una asignación.

  Requisitos Funcionales:
  1. Consolidar las reglas de validación aplicables a las asignaciones académicas, sin duplicar innecesariamente las comprobaciones existentes.
  2. Evaluar las restricciones pertinentes antes de crear, modificar, importar o publicar una asignación.
  3. Distinguir entre:
     - Conflictos que impiden guardar o publicar.
     - Advertencias que permiten continuar con autorización.
     - Preferencias de planificación que pueden incumplirse sin invalidar la operación.
     - Errores de configuración que impiden evaluar correctamente una asignación.
  4. Detectar superposiciones horarias exactas y parciales.
  5. Considerar las fechas efectivas de las actividades, las excepciones del calendario y los períodos académicos aplicables.
  6. Validar la disponibilidad del docente, el aula y los recursos requeridos.
  7. Comprobar las restricciones de las secciones y los grupos involucrados.
  8. Identificar incompatibilidades entre clases, evaluaciones y otras actividades cuando compartan participantes o recursos exclusivos.
  9. Ejecutar las validaciones sobre el estado actualizado de los datos, no exclusivamente sobre información previamente cargada en la interfaz.
  10. Devolver resultados estructurados que permitan identificar las asignaciones afectadas y la regla incumplida.
  11. Evitar que la creación o modificación de un horario deje el sistema en un estado inconsistente si una validación o escritura falla.
  12. Conservar las excepciones legítimas que estén expresamente configuradas, sin convertir todas las coincidencias horarias en errores.
- **Criterios de Aceptación:**
  - CA-F7-01: Una asignación incompatible con una restricción obligatoria no puede confirmarse.
  - CA-F7-02: Una coincidencia permitida por una excepción explícita se acepta y conserva la justificación correspondiente.
  - CA-F7-03: Los intervalos parcialmente superpuestos se detectan correctamente.
  - CA-F7-04: Los intervalos consecutivos que no se superponen se aceptan, salvo que exista otra restricción aplicable.
  - CA-F7-05: Las modificaciones se validan considerando tanto el horario anterior como el nuevo, sin generar conflictos artificiales con el registro que se está actualizando.
  - CA-F7-06: Los errores identifican el recurso, docente, grupo o actividad implicados.
  - CA-F7-07: Una operación fallida no deja asignaciones parcialmente actualizadas.
  - CA-F7-08: Las reglas existentes que funcionan correctamente siguen superando sus pruebas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-02 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-02] Implementar una matriz visual de planificación y disponibilidad
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-03 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-03] Desarrollar una herramienta de resolución asistida de conflictos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-05 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-05] Ampliar el control de carga laboral y las preferencias docentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-07 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-07] Fortalecer la programación de evaluaciones y la prevención de sobrecargas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-07 (P1 · Programación de Evaluaciones)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación de planificación evaluativa)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
