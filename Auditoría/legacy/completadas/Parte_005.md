  3. Unificar los estados de carga, éxito, error y ausencia de datos.
  4. Mantener un comportamiento consistente de tablas y acciones por fila.
- **Criterios de Aceptación:**
  - Los formularios equivalentes presentan etiquetas, validaciones y mensajes coherentes.
  - Las tablas muestran correctamente carga, resultados vacíos y errores.
  - Las acciones por fila operan sobre el registro correcto.
- **Estado:** [X] Completada

### [X] [T-UX-19] Verificar la accesibilidad y corregir las barreras detectadas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 15)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Hojas de estilos, menús, formularios, tablas, modales, omnibox, notificaciones y botones con iconos.
- **Descripción del Alcance:**
  1. Evaluar las interfaces conforme a WCAG 2.2 nivel AA.
  2. Comprobar navegación por teclado, foco visible y orden lógico.
  3. Proporcionar nombres accesibles para controles e iconos.
  4. Asegurar que los formularios asocien correctamente etiquetas y errores.
- **Criterios de Aceptación:**
  - Los flujos principales pueden completarse sin ratón.
  - El foco es visible y sigue un orden lógico.
  - Los iconos funcionales tienen nombres accesibles.
- **Estado:** [X] Completada

### [X] [T-UX-20] Completar la adaptación móvil y el comportamiento responsivo
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 16)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Paneles, encabezados, menús laterales, formularios, tablas, calendarios, modales y controles flotantes.
- **Descripción del Alcance:**
  1. Adaptar la distribución de cada panel al espacio disponible.
  2. Mantener accesibles las acciones principales.
  3. Permitir abrir y cerrar el menú lateral.
  4. Evitar desbordamientos y controles superpuestos.
- **Criterios de Aceptación:**
  - Los paneles se visualizan sin superposiciones ni desbordamientos críticos.
  - El menú lateral es operable con controles táctiles.
  - Las tablas mantienen accesibles sus datos y acciones importantes.
- **Estado:** [X] Completada

---

## GRUPO PRIORIDAD P2 (MEDIO)

### [X] [TAREA-04] Optimizar las tablas extensas y los paneles analíticos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección I)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/teacher.js`, `js/student.js`, `js/accounting.js`, `js/ui-common.js`
- **Dependencias Expuestas:** Frontend, controladores JavaScript, consultas de los servicios y estructuras de almacenamiento.
- **Descripción del Alcance:**
  1. Paginación en servidor para tablas y vistas con más de 10,000 registros.
  2. Filtros, búsqueda, ordenación y selección de columnas en servidor.
  3. Preservación del contexto de navegación y filtros activos al volver del detalle.
  4. Listas virtualizadas y agregados prediseñados en servidor para paneles analíticos.
  5. Indicadores visuales de carga, estados vacíos y reintentos.
  6. Medición comparativa de rendimiento en dispositivos móviles y de escritorio.
- **Criterios de Aceptación:**
  - Consultar una tabla extensa no requiere cargar todos sus registros de una vez.
  - Los filtros y la ordenación producen resultados correctos y respetan los permisos.
  - Los cambios de página no provocan duplicaciones ni pérdida del contexto.
  - Los paneles muestran resultados consistentes con los datos de origen.
  - Se registran mediciones comparables antes y después de las optimizaciones.
  - No se producen regresiones en tablas pequeñas ni en dispositivos móviles.
- **Estado:** [X] Completada

### [X] [TAREA-13] Crear un sistema de planificación y asignación de carga académica por área
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & D)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Tarea 08, catálogo de asignaturas, departamentos, oferta académica y horarios.
- **Descripción del Alcance:**
  1. Asignar responsables a los departamentos académicos.
  2. Asociar docentes con áreas, asignaturas, grados y secciones.
  3. Definir cargas horarias y límites configurables por docente.
  4. Detección automática de conflictos de horario y solapamiento de aulas.
  5. Asignaciones compartidas o docentes sustitutos.
  6. Vistas de planificación de carga académica por departamento y detección de vacantes.
- **Criterios de Aceptación:**
  - Cada asignación está vinculada a una asignatura, grupo, periodo y docente.
  - Los conflictos detectados se muestran antes de confirmar una asignación incompatible.
  - Los cambios no modifican retroactivamente las calificaciones ni las entregas históricas.
  - Los docentes visualizan únicamente sus asignaciones autorizadas.
  - La Dirección puede identificar vacantes, conflictos y carga académica por área.
- **Estado:** [X] Completada

### [X] [TAREA-14] Mejorar la experiencia de usuario de docentes y estudiantes según el flujo académico
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección C & J)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `student-dashboard.html`, `teacher-dashboard.html`, `js/student.js`, `js/teacher.js`, `js/ui-common.js`
- **Dependencias Expuestas:** Servicios curriculares, tareas, exámenes, notificaciones y paneles actuales.
- **Descripción del Alcance:**
  1. Vista unificada de tareas pendientes, vencidas, entregadas y revisadas para el estudiante.
  2. Bandeja de revisiones pendientes para el docente ordenada por prioridad y vencimiento.
  3. Navegación fluida entre tareas, entregas y expediente digital autorizado.
  4. Indicadores de estado de sincronización offline e inconsistencias de red.
  5. Formulario adaptativo por tipo de actividad y área curricular.
  6. Cumplimiento estricto de accesibilidad WCAG 2.2 AA y controles táctiles responsivos.
- **Criterios de Aceptación:**
  - El estudiante puede identificar qué actividades requieren atención sin revisar cada asignatura por separado.
  - El docente puede identificar y abrir las entregas pendientes de revisión.
  - Los filtros muestran resultados coherentes con las asignaturas autorizadas.
  - Los errores de sincronización se explican y permiten recuperar la operación cuando sea posible.
  - Las nuevas herramientas funcionan en pantallas móviles sin perder funciones esenciales.
  - Las mejoras no eliminan capacidades existentes de los paneles.
- **Estado:** [X] Completada

### [X] [TAREA-15] Completar la supervisión institucional de servicios, errores y recuperación
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección D & I)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `js/ui-common.js`
- **Dependencias Expuestas:** Tareas 03 y 05, registros de auditoría y servicios existentes.
- **Descripción del Alcance:**
  1. Registro de versiones desplegadas por servicio.
  2. Monitoreo de disponibilidad, tiempos de respuesta y errores clasificados por categoría (autenticación, cuotas, almacenamiento, lógica).
  3. Panel de salud operativa para administradores sin exponer secretos ni PII.
  4. Identificador de trazabilidad correlativo por petición (`requestId`) entre frontend y microservicios.
  5. Alertas preventivas para fallos repetidos o caídas de dependencias.
- **Criterios de Aceptación:**
  - Un administrador autorizado puede identificar qué servicio falló y cuándo.
  - Los errores de una operación pueden rastrearse entre los componentes implicados.
  - Las alertas permiten distinguir fallos críticos de errores recuperables.
  - La supervisión no expone información sensible.
  - Los procedimientos de recuperación pueden probarse sin modificar datos reales de producción.
- **Estado:** [X] Completada

### [X] [TAREA-16] Establecer pruebas de carga, concurrencia e integridad para los procesos críticos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección J)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Servicios académicos, contables, documentales y mecanismos de pruebas.
- **Descripción del Alcance:**
  1. Pruebas de concurrencia e integridad en cobros, matrículas, numeración de documentos CUV, entregas y exámenes.
  2. Verificación de bloqueos atómicos `LockService.getScriptLock()` e idempotencia.
  3. Pruebas de estrés con volúmenes masivos simultáneos de peticiones HTTP.
  4. Verificación de caché sin filtración de datos entre roles o cuentas.
- **Criterios de Aceptación:**
  - No se generan duplicados bajo solicitudes simultáneas.
  - Las operaciones que modifican datos mantienen su integridad.
  - Los errores no dejan registros parcialmente completados sin detectar.
  - Las mediciones permiten identificar los cuellos de botella.
  - Los resultados de las pruebas pueden reproducirse.
  - Las pruebas no alteran datos institucionales reales.
- **Estado:** [X] Completada

### [X] [FASE2-T09] Convertir las métricas operativas en supervisión real de cuotas, errores y capacidad
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `OPERATIONAL_HEALTH_METRICS`, `fetchApi`, registros de backend y cuotas oficiales.
- **Descripción del Alcance:**
  1. Inventariar las métricas existentes y distinguir datos locales del cliente de mediciones del servidor.
  2. Medir solicitudes, errores, latencias, reintentos y fallos por servicio.
  3. Identificar los límites aplicables a cada servicio, proyecto y tipo de cuenta.
  4. Registrar errores de cuota y tiempos de espera como categorías diferenciadas.
  5. Establecer umbrales de advertencia basados en cuotas verificadas y datos de uso reales.
  6. Definir límites de reintentos, espera máxima y tratamiento de errores permanentes.
  7. Detectar aumentos anormales de latencia, errores y concurrencia.
  8. Proporcionar información útil para determinar si un servicio está degradado.
  9. Evitar que la instrumentación agregue una carga desproporcionada o exponga información sensible.
  10. Documentar la capacidad real de los mecanismos de supervisión y las limitaciones de las métricas disponibles.
- **Criterios de Aceptación:**
  1. Una solicitud correcta y una fallida generan métricas diferenciables.
  2. Un error de cuota puede distinguirse de un error de validación o de una caída de red.
  3. Los reintentos respetan un máximo definido y no continúan indefinidamente.
  4. Las métricas permiten identificar qué servicio presenta más errores o latencia.
  5. Los umbrales se relacionan con límites documentados y no con cifras genéricas sin validar.
  6. Las alertas se generan cuando las condiciones configuradas se cumplen.
  7. El sistema no informa que un servicio está saludable basándose únicamente en llamadas registradas por el cliente.
  8. Las pruebas de supervisión permiten verificar que los registros se generen ante condiciones controladas.
- **Estado:** [X] Completada

### [X] [FASE2-T10] Implementar paginación eficiente y consultas escalables de datos
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `window.renderPaginatedTable`, servicios de consulta y contratos API.
- **Descripción del Alcance:**
  1. Determinar si la paginación actual es local o del lado del servidor.
  2. Incorporar paginación en el origen de datos para conjuntos cuyo tamaño justifique reducir las transferencias.
  3. Permitir filtros y ordenación en el servidor cuando corresponda.
  4. Establecer límites máximos por consulta.
  5. Evitar consultas completas repetidas cuando solo se necesita una parte de los datos.
  6. Definir cómo se comportan los filtros y las páginas cuando se insertan o eliminan registros.
  7. Mantener una ordenación estable para evitar omisiones o duplicaciones entre páginas.
  8. Optimizar las lecturas y escrituras por lotes donde sea apropiado.
  9. Proporcionar estados de carga, errores de consulta y posibilidad de reintento.
  10. Mantener la accesibilidad y el uso desde dispositivos móviles.
- **Criterios de Aceptación:**
  1. Una consulta paginada solicita únicamente los registros necesarios para la página actual, cuando el backend admite paginación.
  2. La ordenación se mantiene estable entre páginas.
  3. Los filtros no provocan la descarga completa de la tabla si pueden aplicarse en el servidor.
  4. Las páginas consecutivas no duplican ni omiten registros debido al mecanismo de paginación.
  5. Los errores de carga se muestran de manera clara y permiten reintentar.
  6. Se miden los tiempos de respuesta y el volumen transferido con diferentes tamaños de conjunto.
  7. Las pruebas incluyen conjuntos pequeños, grandes, vacíos y modificados durante la navegación.
  8. La solución conserva el comportamiento correcto de las tablas existentes.
- **Estado:** [X] Completada

### [X] [FASE2-T11] Definir y comprobar la estrategia de respaldo, restauración y reconciliación de datos
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`
- **Dependencias Expuestas:** Respaldos del servicio académico, fuentes de datos institucionales y mecanismos de identificación.
- **Descripción del Alcance:**
  1. Inventariar qué datos se respaldan, con qué frecuencia y durante cuánto tiempo.
  2. Verificar cómo se detectan respaldos incompletos o corruptos.
  3. Documentar qué registros, identificadores y relaciones deben preservarse.
  4. Definir una restauración controlada que no sobrescriba datos actuales sin autorización.
  5. Verificar la integridad de los datos restaurados y sus relaciones.
  6. Identificar operaciones parcialmente completadas que necesiten reconciliación.
  7. Definir puntos de recuperación y objetivos de tiempo de restauración acordes con las necesidades institucionales.
  8. Mantener registros de creación, validación y restauración de respaldos.
  9. Evitar que una restauración vuelva a ejecutar notificaciones, pagos u otros efectos secundarios.
  10. Determinar si los respaldos están protegidos frente a pérdida de acceso a la cuenta o al almacenamiento principal.
- **Criterios de Aceptación:**
  1. Un respaldo válido puede restaurarse en un entorno de prueba.
  2. Un respaldo incompleto o alterado se detecta antes de utilizarlo.
  3. La restauración conserva identificadores y relaciones entre entidades.
  4. La restauración no sobrescribe producción durante las pruebas.
  5. Los registros restaurados pueden compararse con el origen mediante verificaciones de integridad.
  6. Los procesos automáticos no repiten efectos secundarios únicamente por restaurar datos.
  7. Se documentan los tiempos medidos de respaldo y recuperación.
