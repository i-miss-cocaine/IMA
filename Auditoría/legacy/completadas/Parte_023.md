  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `HistorialCambiosEntidad`, `BitacoraTraceability`, `getAcademicAuditLogs`
- **Descripción del Alcance:**
  Crear una vista de auditoría consolidada de planificación que permita filtrar y revisar todas las operaciones de creación, edición, borrador, publicación y eliminación de horarios con detalles de usuario actor, timestamp y payload de cambios.

  Requisitos Funcionales:
  1. Registrar las operaciones relevantes de creación, modificación, cancelación, publicación y restauración.
  2. Identificar el usuario responsable, la fecha, la operación y los registros afectados.
  3. Diferenciar las operaciones exitosas de las rechazadas o fallidas.
  4. Registrar los conflictos detectados y su resolución.
  5. Identificar las notificaciones fallidas que requieran atención.
  6. Permitir filtrar por usuario, período, recurso, tipo de operación y estado.
  7. Restringir la consulta de la bitácora a los roles autorizados.
  8. Evitar que los usuarios sin permiso puedan alterar o borrar los registros.
  9. Permitir correlacionar una operación con los errores o notificaciones relacionados.
  10. Facilitar la identificación de problemas repetidos sin registrar información sensible innecesaria.
- **Criterios de Aceptación:**
  - CA-F7-128: Una operación relevante puede rastrearse desde su solicitud hasta su resultado.
  - CA-F7-129: Los errores permiten identificar el componente y el registro afectados.
  - CA-F7-130: Los usuarios no autorizados no pueden consultar ni alterar la bitácora.
  - CA-F7-131: Los registros permiten diferenciar un conflicto de planificación de un fallo técnico.
  - CA-F7-132: Las consultas de seguimiento no modifican los datos auditados.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-22] Ampliar la planificación mediante plantillas y reutilización controlada de horarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-22 (P2 · Plantillas de Horario)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva herramienta de productividad)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `copyClassSchedules`, `HorariosClase`, `F7-IMP-01`, `F7-IMP-02`, `F7-IMP-09`
- **Descripción del Alcance:**
  Desarrollar la capacidad de guardar la estructura de distribución horaria semanal de un período o sección como plantilla reutilizable, permitiendo clonarla hacia otro período con previsualización y re-validación de aulas y docentes.

  Requisitos Funcionales:
  1. Permitir guardar una estructura de horario como plantilla cuando corresponda.
  2. Permitir seleccionar qué elementos se reutilizarán: distribución semanal, períodos horarios, asignaturas, estructura de secciones, preferencias de planificación.
  3. Evitar copiar automáticamente docentes, aulas o asignaciones que deban volver a validarse para el nuevo período.
  4. Identificar las referencias que no existan en el período de destino.
  5. Validar la plantilla antes de aplicarla.
  6. Permitir previsualizar las asignaciones resultantes.
  7. Detectar conflictos con los recursos y docentes del período de destino.
  8. Permitir ajustar la plantilla antes de confirmar.
  9. Registrar el origen de la plantilla y la operación realizada.
  10. Evitar modificar la plantilla original cuando se aplica a otro período.
- **Criterios de Aceptación:**
  - CA-F7-133: Aplicar una plantilla no modifica su versión original.
  - CA-F7-134: Las referencias inexistentes se identifican antes de confirmar.
  - CA-F7-135: Las asignaciones resultantes se validan contra la disponibilidad del período de destino.
  - CA-F7-136: El sistema no publica automáticamente un horario generado sin revisión.
  - CA-F7-137: Los cambios aplicados quedan registrados y pueden identificarse posteriormente.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-23] Ampliar las herramientas de impresión y distribución de horarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-23 (P3 · Exportación e Impresión)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (Mejora de accesibilidad y distribución de información)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getClassSchedules`, `getStudentSchedule`, `F7-IMP-02`, `F7-IMP-12`
- **Descripción del Alcance:**
  Incorporar vistas de impresión formateadas CSS `@media print` y exportación limpia para horarios de docentes, secciones y aulas con membrete institucional e identificación explícita de versión publicada o borrador.

  Requisitos Funcionales:
  1. Permitir preparar horarios imprimibles por docente, sección, aula y período.
  2. Permitir seleccionar el intervalo de fechas y los filtros pertinentes.
  3. Mostrar la información necesaria para identificar cada clase.
  4. Diferenciar los horarios vigentes de los borradores.
  5. Evitar incluir información que el usuario no esté autorizado a consultar.
  6. Mantener una distribución legible en páginas impresas.
  7. Permitir exportar los datos en los formatos admitidos.
  8. Mostrar la fecha de generación y el período al que corresponde el documento.
  9. Identificar si el horario exportado corresponde a una versión publicada.
  10. Evitar que los documentos distribuidos presenten cambios pendientes como si fueran oficiales.
- **Criterios de Aceptación:**
  - CA-F7-138: El documento exportado coincide con los filtros y el horario seleccionado.
  - CA-F7-139: La información se presenta de manera legible.
  - CA-F7-140: Los datos restringidos no se incluyen en la exportación.
  - CA-F7-141: El documento permite identificar su período y estado.
  - CA-F7-142: Las modificaciones posteriores no alteran retroactivamente un documento ya generado.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-24] Ampliar las preferencias de calendario y la personalización de vistas
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-24 (P3 · Personalización de Calendarios)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (Mejora de experiencia de usuario)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getAcademicCalendar`, `F7-IMP-02`, `F7-IMP-10`
- **Descripción del Alcance:**
  Incorporar controles de personalización de vista en el calendario académico unificado (alternancia de filtros por categoría de evento, leyenda explicativa por colores y adaptabilidad en pantallas móviles).

  Requisitos Funcionales:
  1. Permitir filtrar las actividades por tipo, período, asignatura, sección y estado.
  2. Permitir mostrar u ocultar categorías de eventos cuando el usuario esté autorizado.
  3. Diferenciar clases, evaluaciones, actividades institucionales y cancelaciones.
  4. Permitir consultar los detalles de cada evento desde el calendario.
  5. Facilitar la navegación entre días, semanas y períodos.
  6. Mantener filtros compatibles con el rol y el ámbito de acceso.
  7. Proporcionar una vista adecuada para dispositivos móviles.
  8. Evitar que las preferencias visuales oculten permanentemente información crítica, como cancelaciones o cambios importantes.
  9. Permitir restablecer la configuración de visualización.
  10. Actualizar la vista cuando cambien los datos de origen.
- **Criterios de Aceptación:**
  - CA-F7-143: Los filtros modifican la visualización sin alterar los datos académicos.
  - CA-F7-144: Los eventos mostrados corresponden al ámbito autorizado.
  - CA-F7-145: Las cancelaciones y cambios importantes pueden identificarse.
  - CA-F7-146: Las preferencias personales no afectan a otros usuarios.
  - CA-F7-147: La vista continúa mostrando los datos actualizados después de modificaciones confirmadas.
- **Estado:** [X] Completado

---

### [X] [TAREA-F7-IMP-25] Ampliar la verificación de calidad mediante pruebas automatizadas de planificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-25 (P1 · Pruebas de Regresión)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Fortalecimiento de calidad y prevención de regresiones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `checkScheduleConflict`, `getTeacherTeachingLoad`
- **Descripción del Alcance:**
  Construir una batería automatizada de pruebas de regresión e integración para el módulo de planificación académica que evalúe sintéticamente la prevención de conflictos, cargas docentes, sustituciones y la concurrencia en la publicación de horarios.

  Requisitos Funcionales:
  1. Identificar las pruebas automatizadas existentes relacionadas con la Fase 7.
  2. Incorporar pruebas para: creación y actualización de horarios, conflictos docentes, conflictos de aulas, conflictos de secciones, disponibilidad laboral, carga docente, excepciones del calendario, programación de evaluaciones, sustituciones, publicación y cancelación, notificaciones y deduplicación, permisos, integración con asistencia y portales.
  3. Incluir casos límite, datos inválidos y errores de persistencia.
  4. Verificar que las operaciones fallidas no generen cambios parciales.
  5. Incorporar pruebas de concurrencia para las operaciones críticas.
  6. Comprobar las relaciones entre los datos persistidos y las vistas.
  7. Separar las pruebas unitarias, de integración y de extremo a extremo.
  8. Utilizar datos de prueba controlados y evitar modificar información real.
  9. Registrar los resultados de las ejecuciones.
  10. Permitir repetir las pruebas después de una corrección o ampliación.
- **Criterios de Aceptación:**
  - CA-F7-148: Cada requisito crítico cuenta con pruebas reproducibles.
  - CA-F7-149: Los conflictos obligatorios se detectan en los escenarios previstos.
  - CA-F7-150: Las asignaciones válidas siguen funcionando.
  - CA-F7-151: Las pruebas de permisos demuestran que las operaciones restringidas son rechazadas.
  - CA-F7-152: Los fallos no dejan datos inconsistentes.
  - CA-F7-153: Las pruebas de integración comprueban las relaciones entre los módulos implicados.
  - CA-F7-154: Los resultados permiten identificar qué pruebas se ejecutaron, cuáles fallaron y cuáles no pudieron completarse.
- **Estado:** [X] Completado
<!-- Regla del Backlog: Las tareas deben estar ordenadas estrictamente por su nivel de importancia y severidad en orden descendente, asignando identificadores consecutivos en formato F8-TaskXX. -->
# PENDIENTES - FASE 8 Y ANEXO: DASHBOARDS DINÁMICOS, SEGURIDAD, MODULARIZACIÓN Y ARQUITECTURA DE ROLES

## TAREAS CRÍTICAS (P1 - ALTA SEVERIDAD Y REGLAS DE SEGURIDAD)

---

### [X] [F8-Task01] Centralizar y verificar la autorización efectiva de cada operación
- **ID Anterior:** `[TAREA-AD-06]`
- **Origen del Hallazgo:** Anexo de Tareas: Seguridad y roles / Tarea AD-06 (P1 · Verificación Backend)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Seguridad y denegación por defecto)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
- **Dependencias Expuestas:** Tokens HMAC-SHA256, verificación de roles, validación de ámbito
- **Descripción del Alcance:**
  Garantizar que toda operación protegida en el backend valide la identidad, rol, responsabilidad, operación solicitada y ámbito de datos, aplicando denegación por defecto.

  Requisitos Funcionales:
  1. Validar identidad, permisos y ámbito en el servidor en cada solicitud HTTP.
  2. No confiar en parámetros o identificadores enviados por el cliente sin validación en base de datos.
  3. Aplicar denegación por defecto y rechazar solicitudes ante configuraciones no verificables.
  4. Invalidate o actualizar permisos efectivos de inmediato al retirar o modificar una responsabilidad.
  5. Registrar intentos no autorizados y escalamientos de privilegios.
- **Criterios de Aceptación:**
  - CA-AD-114: Intentos de invocar endpoints directamente sin autorización son rechazados en el backend.
  - CA-AD-115: Manipulación de parámetros en el navegador no permite acceder a datos fuera del ámbito autorizado.
- **Estado:** [X] Completado

---

### [X] [F8-Task02] Auditar los archivos existentes y elaborar un inventario de dependencias
- **ID Anterior:** `[TAREA-MOD-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-01 (P1 · Inventario de Dependencias)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Análisis de dependencias)
- **Archivos Involucrados:**
  - Todo el repositorio (`app/`, `backend/`, `js/`, `css/`, `index.htm`)
- **Dependencias Expuestas:** Todas las referencias cruzadas de scripts, links, importaciones y endpoints
- **Descripción del Alcance:**
  Auditar minuciosamente todos los archivos del repositorio (respetando `index.htm`) y mapear dependencias directas e indirectas, referencias de scripts, llamadas API y funciones compartidas.

  Requisitos Funcionales:
  1. Inventariar todos los archivos HTML, JS, CSS, motores, servicios, plantillas y assets.
  2. Identificar funciones duplicadas, dependencias circulares, variables globales y acoplamientos.
  3. Mapear referencias en etiquetas script, link, importaciones, llamadas backend y rutas.
  4. Documentar contratos de comunicación y puntos de entrada sin alterar el nombre de `index.htm`.
- **Criterios de Aceptación:**
  - CA-MOD-101: El inventario cubre el 100% de los archivos del repositorio y sus dependencias explícitas.
  - CA-MOD-102: Se genera el mapa de dependencias formal antes de iniciar traslados de archivos.
- **Estado:** [X] Completado

---

### [X] [F8-Task03] Actualizar todas las rutas y dependencias después de reorganizar el repositorio
- **ID Anterior:** `[TAREA-MOD-04]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-04 (P1 · Actualización de Rutas)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Integridad de referencias)
- **Archivos Involucrados:**
  - Todos los archivos HTML, JS, CSS y configuraciones de despliegue
- **Dependencias Expuestas:** Enlaces, etiquetas script/link, importaciones dinámicas, rutas de assets
- **Descripción del Alcance:**
  Actualizar y verificar cada ruta, script tag, hoja de estilo, imagen e importación afectada por la reorganización modular.

  Requisitos Funcionales:
  1. Actualizar rutas de scripts, CSS, imágenes, fuentes e importaciones estáticas/dinámicas.
  2. Actualizar referencias a plantillas, navegación y endpoints.
  3. Garantizar compatibilidad de rutas relativas y sensibilidad a mayúsculas/minúsculas.
  4. Eliminar referencias obsoletas o residuales.
- **Criterios de Aceptación:**
  - CA-MOD-107: No existen errores HTTP 404 ni cargas fallidas de scripts o assets en consola.
  - CA-MOD-108: Todos los módulos estáticos y dinámicos se resuelven correctamente en producción.
- **Estado:** [X] Completado

---

### [X] [F8-Task04] Crear pruebas de regresión para la modularización y los dashboards dinámicos
- **ID Anterior:** `[TAREA-MOD-06]`
- **Origen del Hallazgo:** Anexo de Tareas: Regresión / Tarea MOD-06 (P1 · Suite de Regresión Arquitectónica)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Pruebas de regresión)
- **Archivos Involucrados:**
  - `tests/regression/modular-dashboard-suite.js`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Flujos de autenticación, dashboards, seguridad, operaciones académicas
- **Descripción del Alcance:**
  Construir y ejecutar suites de prueba automatizadas para verificar que la reorganización modular y los dashboards dinámicos conservan el 100% de la funcionalidad anterior.

