### [X] [T-UX-25] Incorporar preferencias de usuario y personalización controlada de vistas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 20)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Paneles de control, vistas guardadas, menús, preferencias y almacenamiento de configuración por usuario.
- **Descripción del Alcance:**
  1. Permitir guardar preferencias útiles de visualización y consulta.
  2. Mantener los valores predeterminados definidos por la institución.
  3. Permitir restablecer preferencias.
- **Criterios de Aceptación:**
  - Las preferencias se guardan en el ámbito anunciado.
  - Las vistas personalizadas se restauran correctamente.
- **Estado:** [X] Completada

### [X] [T-UX-27] Optimizar el rendimiento percibido y la respuesta de las interfaces
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 27)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `js/api.js`
- **Dependencias Expuestas:** Paneles, omnibox, tablas, filtros, modales, servicios de datos y estados de carga.
- **Descripción del Alcance:**
  1. Medir los tiempos de las operaciones más frecuentes.
  2. Mostrar estados de carga comprensibles.
  3. Evitar solicitudes repetidas que no aporten información.
- **Criterios de Aceptación:**
  - Las acciones frecuentes responden con fluidez bajo condiciones de uso representativas.
- **Estado:** [X] Completada

---

## GRUPO PRIORIDAD P3 (BAJO)

### [X] [TAREA-17] Incorporar analítica académica por área, asignatura y programa
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & K)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Tareas 08, 12 y 13, además de las estructuras de calificaciones.
- **Descripción del Alcance:**
  1. Analítica de distribución de notas, tendencias de rendimiento por parcial y alertas de acompañamiento pedagógico.
  2. Comparativas homogéneas por grado, sección, programa e idioma de enseñanza.
  3. Exclusión explícita de notas pendientes en promedios para evitar distorsiones.
  4. Exportación de informes analíticos para Dirección y coordinadores.
- **Criterios de Aceptación:**
  - Los indicadores coinciden con los datos académicos de origen.
  - Los filtros no mezclan periodos o programas incompatibles.
  - Los resultados pendientes no distorsionan los promedios.
  - Los usuarios solo pueden consultar la información que les corresponde.
  - Los informes identifican los criterios usados para cada comparación.
- **Estado:** [X] Completada

### [X] [TAREA-18] Ampliar la reutilización de recursos educativos y actividades entre áreas
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & K)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Tarea 08, materiales educativos, almacenamiento y servicios curriculares.
- **Descripción del Alcance:**
  1. Catálogo de recursos reutilizables etiquetados por área, materia, grado, tema e idioma.
  2. Proyectos interdisciplinarios compartidos entre departamentos.
  3. Gestión de versiones de materiales sin alterar actividades publicadas en periodos anteriores.
- **Criterios de Aceptación:**
  - Un recurso puede localizarse desde su área o asignatura.
  - Los recursos compartidos conservan sus permisos y relaciones.
  - Las modificaciones no alteran actividades históricas de forma silenciosa.
  - Los docentes pueden reutilizar recursos autorizados sin duplicar archivos innecesariamente.
  - Los proyectos interdisciplinarios pueden relacionar recursos de varias áreas.
- **Estado:** [X] Completada

### [X] [TAREA-19] Implementar configuración y migración curricular sin pérdida de datos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & K)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Tarea 08, catálogo de asignaturas, historial académico y estructura de almacenamiento.
- **Descripción del Alcance:**
  1. Herramienta de mapeo y equivalencias curriculares para planes anteriores.
  2. Preservación inalterable de códigos de estudiantes, calificaciones históricas y boletines emitidos.
  3. Bucle de pre-validación y reportes de discrepancias antes de ejecutar migraciones.
  4. Mecanismo de reversión (rollback) seguro.
- **Criterios de Aceptación:**
  - Las asignaturas existentes quedan correctamente vinculadas o se reportan como pendientes.
  - No se pierden calificaciones ni relaciones históricas.
  - Las equivalencias curriculares requieren validación cuando no son inequívocas.
  - Las migraciones detectan registros duplicados o huérfanos.
  - Los resultados pueden compararse antes y después de la migración.
  - La reversión recupera el estado anterior cuando sea necesaria.
- **Estado:** [X] Completada

### [X] [TAREA-20] Formalizar la incorporación de nuevas áreas y servicios curriculares
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & K)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/config.js`
- **Dependencias Expuestas:** Tareas 05, 08 y 09, contratos de servicios y configuración institucional.
- **Descripción del Alcance:**
  1. Plantilla técnica estandarizada para registro de nuevas áreas curriculares y servicios de Apps Script.
  2. Protocolo de pruebas específicas por área previo a su habilitación en producción.
  3. Desactivación segura de áreas preservando historiales y entregas pasadas.
- **Criterios de Aceptación:**
  - Se puede incorporar una nueva área siguiendo un procedimiento documentado.
  - El servicio queda vinculado al área correcta y dispone de permisos adecuados.
  - Los componentes compartidos se reutilizan sin duplicar toda la lógica.
  - La activación de una nueva área no altera los servicios existentes.
  - Las pruebas del servicio se ejecutan antes de habilitarlo para usuarios.
  - Las áreas desactivadas conservan sus registros históricos.
- **Estado:** [X] Completada

### [X] [FASE2-T17] Incorporar una política de versionado y evolución de configuraciones compartidas
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 3)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/config.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Contratos API, fuente de verdad de catálogos y configuración central.
- **Descripción del Alcance:**
  1. Identificar las configuraciones y catálogos que requieren versionado.
  2. Registrar la versión o fecha de actualización cuando resulte necesario.
  3. Definir compatibilidad entre versiones.
  4. Permitir detectar consumidores desactualizados.
  5. Mantener la interpretación de registros históricos.
  6. Documentar cómo se retiran versiones antiguas y cómo se recupera una configuración incorrecta.
- **Criterios de Aceptación:**
  1. Las configuraciones críticas pueden identificarse por versión o mecanismo equivalente.
  2. Un consumidor incompatible detecta la incompatibilidad en lugar de utilizar datos incorrectos.
  3. Los registros históricos siguen siendo interpretables tras una actualización.
  4. Una actualización de configuración puede validarse antes de aplicarse a todos los consumidores.
  5. Existe un procedimiento de reversión para los cambios de configuración que lo requieran.
- **Estado:** [X] Completada

### [X] [FASE2-T18] Crear un tablero de salud e interoperabilidad institucional
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/ui-common.js`, `js/api.js`
- **Dependencias Expuestas:** Métricas operativas, trazabilidad y mecanismos de salud de servicios.
- **Descripción del Alcance:**
  1. Mostrar el estado operativo de cada servicio relevante.
  2. Diferenciar disponibilidad, latencia, tasa de errores, cuota, procesos pendientes y eventos fallidos.
  3. Mostrar la última actualización de cada indicador.
  4. Identificar las dependencias que provocan una degradación.
  5. Permitir filtrar por servicio, periodo y tipo de incidencia.
  6. Restringir el acceso a personal autorizado.
  7. Evitar exponer datos personales, credenciales o información financiera.
  8. Enlazar los indicadores con registros de diagnóstico y acciones de recuperación, cuando existan.
- **Criterios de Aceptación:**
  1. Una caída simulada de un servicio se refleja en su estado.
  2. Los errores de una dependencia pueden distinguirse de los del servicio que la consume.
  3. Los indicadores muestran su periodo de medición y no se presentan como actuales si están desactualizados.
  4. Las incidencias pueden filtrarse y consultarse por personal autorizado.
  5. Los datos mostrados coinciden con las mediciones o registros reales disponibles.
  6. La interfaz no informa disponibilidad completa cuando existen operaciones críticas fallidas o pendientes.
- **Estado:** [X] Completada

### [X] [FASE2-T19] Optimizar la gestión de caché de datos institucionales
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1 & 3)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/config.js`
- **Dependencias Expuestas:** Autorización, resolución de catálogos, configuración y métricas operativas.
- **Descripción del Alcance:**
  1. Inventariar las cachés existentes y los datos almacenados.
  2. Diferenciar datos relativamente estáticos de información sensible al tiempo, como permisos y estados de cuenta.
  3. Definir la vigencia apropiada para cada tipo de dato.
  4. Incorporar invalidación cuando se produzcan cambios que afecten a la validez de la caché.
  5. Evitar que una entrada obsoleta sustituya datos nuevos confirmados.
  6. Definir qué ocurre si la fuente de verdad no está disponible.
  7. Medir el impacto de la caché en latencia, consumo de cuotas y consistencia.
  8. Evitar almacenar información sensible en ámbitos compartidos sin separación por identidad.
- **Criterios de Aceptación:**
  1. Cada caché crítica tiene una política documentada de vigencia e invalidación.
  2. Los cambios de permisos se reflejan dentro del plazo definido.
  3. Los datos de diferentes usuarios no se mezclan.
  4. Los datos obsoletos no se presentan como confirmados cuando la función exige información actual.
  5. Las pruebas comparan el comportamiento con caché y sin caché.
  6. Las modificaciones conservan o mejoran el rendimiento sin debilitar la seguridad ni la integridad.
- **Estado:** [X] Completada

### [X] [T-UX-26] Incorporar una vista de actividad reciente contextual
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 13)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Paneles de control, centro de notificaciones y registros de actividad disponibles.
- **Descripción del Alcance:**
  1. Identificar si ya existe una función equivalente.
  2. Mostrar elementos recientes pertinentes para cada rol.
  3. Distinguir actividad informativa de tareas pendientes.
  4. Permitir regresar a registros consultados recientemente cuando continúen disponibles.
- **Criterios de Aceptación:**
  - Los elementos mostrados corresponden a actividad real.
  - El orden temporal es correcto.
- **Estado:** [X] Completada


---

# FASE 2: ARQUITECTURA INSTITUCIONAL E INTEROPERABILIDAD

# LISTA DE TAREAS DE IMPLEMENTACIÓN Y MEJORA — FASE 2: ARQUITECTURA INSTITUCIONAL E INTEROPERABILIDAD

### [X] [FASE2-01] Protocolo de Interoperabilidad y Aislamiento entre Servicios Departamentales
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/config.js`, `js/api.js`, `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-02] Normalización de Contratos API y Manejo Controlado de Errores
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/api.js`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-03] Resolución Centralizada de Fuentes de Datos y Catálogos Maestros
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/config.js`, `backend/academic-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-04] Sistema Unificado de Identificadores CUV, UUID y Trazabilidad
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 4)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-05] Mecanismo Atómico de Sincronización, LockService e Idempotencia
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-06] Motor de Eventos Inter-Módulo y Despacho Multicanal
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Estado:** [X] Completada

### [X] [FASE2-07] Supervisión de Cuotas Operativas, Paginación y Plan de Crecimiento
- **Origen del Hallazgo:** Auditoría de la Fase 2 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`, `js/ui-common.js`, `backend/academic-service/Code.gs`
- **Estado:** [X] Completada


---

# FASE 4: IDENTIDAD, PERMISOS Y GOBIERNO DE LA INFORMACIÓN

## RESUMEN DE EJECUCIÓN DE LA FASE 4
