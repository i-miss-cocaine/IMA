  1. Interceder comunicaciones inter-servicio únicamente a través de endpoints y contratos API stablables.
  2. Aplicar permisos de privilegio mínimo a archivos y carpetas en Google Drive.
  3. Implementar estrategias de lecturas agrupadas y cachés invalidables para prevenir el agotamiento de cuotas en Google Sheets.
- **Criterios de Aceptación:**
  - CA-ARQ-115: Ningún microservicio escribe directamente en las tablas privadas de otro dominio sin contrato API.
  - CA-ARQ-116: Las operaciones agrupadas previenen el agotamiento de cuotas de lectura y escritura en Google Sheets.
- **Estado:** [X] Completado

---

## TAREAS DE PRIORIDAD MEDIA (P2 - PRODUCTIVIDAD, ANALÍTICA Y RENDIMIENTO)

---

### [X] [F8-Task24] Implementar la previsualización integrada de documentos PDF en la revisión de entregas
- **ID Anterior:** `[TAREA-F8-OPT-01]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-OPT-01 (P2 · Previsualización PDF)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Mejora de usabilidad y eficiencia docente)
- **Archivos Involucrados:**
  - `backend/task-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** Sistema existente de entregas, almacenamiento en Google Drive, controles de acceso RBAC
- **Descripción del Alcance:**
  Incorporar un visor integrado de documentos PDF dentro del modal de revisión de entregas para permitir al docente examinar los trabajos adjuntos directamente sin necesidad de descargarlos previamente.

  Requisitos Funcionales:
  1. Abrir la previsualización de archivos PDF adjuntos desde el modal de revisión conservando el contexto del estudiante y la actividad.
  2. Ofrecer controles del visor: navegación entre páginas, indicador de página, zoom, ajuste a ancho y página completa.
  3. Detectar el tipo real del archivo PDF mediante metadatos validados.
  4. Mantener disponibles las opciones de descarga, rúbricas, comentarios cualitativos y asignación de notas.
  5. Reutilizar la autorización RBAC sin convertir recursos privados en enlaces públicos.
  6. Liberar recursos de memoria al cerrar el visor o cambiar de estudiante/archivo.
- **Criterios de Aceptación:**
  - CA-F8-013: Al abrir una entrega con un PDF válido, se muestra el visor directamente dentro del modal.
  - CA-F8-014: Un PDF dañado o no compatible produce un mensaje claro y mantiene la opción de descarga.
  - CA-F8-015: La previsualización no altera la evaluación, rúbrica ni el historial de entregas.
- **Estado:** [X] Completado

---

### [X] [F8-Task25] Incorporar estadísticas descriptivas y una visualización de la distribución de calificaciones de exámenes
- **ID Anterior:** `[TAREA-F8-OPT-02]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-OPT-02 (P2 · Analítica de Exámenes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación analítica)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** Cuestionarios, resultados de exámenes, libro de calificaciones y permisos docentes
- **Descripción del Alcance:**
  Proporcionar un resumen estadístico descriptivo y un gráfico de distribución de calificaciones por intervalos para cada examen, permitiendo al docente analizar el desempeño del grupo e incluir opcionalmente una curva normal de referencia.

  Requisitos Funcionales:
  1. Filtrar resultados por curso, asignatura, examen, grupo y período académico respetando permisos docentes.
  2. Calcular métricas descriptivas: total de evaluados, pendientes, nota promedio, mediana, mínimo, máximo, desviación estándar y % de aprobación.
  3. Renderizar gráfico de frecuencia por intervalos de puntuación identificando concentración y dispersión.
  4. Incluir curva de distribución normal de referencia únicamente cuando sea estadísticamente pertinente.
  5. Distinguir claramente los datos reales observados de las curvas de referencia.
  6. Garantizar que la generación de estadísticas sea de solo lectura y no altere las calificaciones del libro oficial.
- **Criterios de Aceptación:**
  - CA-F8-016: El informe estadístico y gráfico corresponde exactamente al examen y grupo seleccionado.
  - CA-F8-017: La generación del gráfico de distribución no modifica ni recalcula las notas oficiales.
  - CA-F8-018: Un grupo sin calificaciones muestra un estado vacío comprensible en lugar de un gráfico erróneo.
- **Estado:** [X] Completado

---

### [X] [F8-Task26] Garantizar accesibilidad, usabilidad y adaptación de los dashboards
- **ID Anterior:** `[TAREA-CAL-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Calidad / Tarea CAL-01 (P2 · Accesibilidad y Adaptación)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Usabilidad y accesibilidad WCAG)
- **Archivos Involucrados:**
  - Todos los HTMLs de dashboards y `css/style.css`
- **Dependencias Expuestas:** Normativa WCAG 2.2 AA, diseño responsivo, navegación por teclado
- **Descripción del Alcance:**
  Garantizar que todos los dashboards dinámicos y adaptados cumplan los estándares WCAG 2.2 nivel AA en escritorio, tabletas y teléfonos móviles.

  Requisitos Funcionales:
  1. Diseñar interfaces responsivas adaptadas a diferentes resoluciones de pantalla.
  2. Operar todas las funciones mediante navegación por teclado e indicadores visibles de foco.
  3. Mantener contraste, etiquetas accesibles y estados de carga/error descriptivos.
- **Criterios de Aceptación:**
  - CA-CAL-101: Los dashboards cumplen con la pauta WCAG 2.2 AA y son navegables íntegramente con teclado y lectores de pantalla.
- **Estado:** [X] Completado

---

### [X] [F8-Task27] Garantizar rendimiento y mantenimiento del sistema modular
- **ID Anterior:** `[TAREA-CAL-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Calidad / Tarea CAL-02 (P2 · Rendimiento y Mantenibilidad)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Rendimiento y eficiencia)
- **Archivos Involucrados:**
  - `js/api.js`, `js/config.js` y motores del frontend
- **Dependencias Expuestas:** Carga bajo demanda, almacenamiento en caché, optimización de peticiones HTTP
- **Descripción del Alcance:**
  Optimizar los tiempos de carga y respuesta de los módulos dinámicos cargando únicamente los componentes autorizados y reutilizando cachés locales.

  Requisitos Funcionales:
  1. Cargar módulos bajo demanda sin descargar código no autorizado.
  2. Prevenir solicitudes HTTP duplicadas al backend y reutilizar cachés.
  3. Invalidar la configuración almacenada ante cambios de permisos o asignaciones.
- **Criterios de Aceptación:**
  - CA-CAL-102: La carga dinámica no degrada la latencia percibida y elimina llamadas duplicadas al servidor.
- **Estado:** [X] Completado
## TAREAS CRÍTICAS (P0 - SEVERIDAD MÁXIMA E INTEGRIDAD DE EXPORTACIÓN Y CÁLCULO)

---

### [X] [F9-Task01] Verificar y fortalecer la compatibilidad de las plantillas oficiales de calificaciones de SACE
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task01 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Exportación académica, compatibilidad institucional y automatización de calificaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
  - Plantillas oficiales de SACE en el repositorio
- **Dependencias Expuestas:** Registros oficiales de estudiantes, matrículas, asignaciones docentes, calificaciones consolidadas, período académico y plantillas existentes en el repositorio
- **Descripción del Alcance:**
  La plataforma debe aprovechar las plantillas existentes en el repositorio para completar los archivos oficiales descargados por los docentes, conservando su estructura y evitando que tengan que copiar y pegar manualmente las calificaciones.

  Requisitos Funcionales:
  1. Localizar e identificar las plantillas de hojas de cálculo relacionadas con el registro y la carga de calificaciones en SACE que ya existen en el repositorio. Identificar sus formatos, hojas, columnas, encabezados, celdas editables, fórmulas, validaciones, rangos, celdas combinadas y demás elementos relevantes.
  2. Determinar cuáles de esas plantillas corresponden a cada tipo de registro académico, asignatura, grado, sección, período o nivel educativo. No asumir que todas utilizan una estructura idéntica.
  3. Permitir que el docente utilice el archivo descargado desde SACE como documento de entrada, sin tener que convertirlo a un formato interno ni reconstruir su estructura.
  4. Incorporar las calificaciones correspondientes a los estudiantes y las asignaturas que coincidan con los registros institucionales.
  5. Organizar la generación de archivos por asignatura, sección y docente, respetando los criterios de agrupación y los campos que exija cada plantilla.
  6. Mantener los identificadores oficiales de estudiantes y los demás campos requeridos por SACE. No sustituirlos por identificadores internos de la plataforma cuando el archivo requiera los oficiales.
  7. Conservar los encabezados, las hojas, el orden de las columnas, las fórmulas, las validaciones, los formatos de celda y los demás elementos estructurales necesarios para que SACE acepte el archivo.
  8. Modificar únicamente los campos destinados a recibir información académica. No sobrescribir fórmulas ni celdas protegidas, ni eliminar información que deba conservarse.
  9. Relacionar las calificaciones con el estudiante correcto mediante identificadores fiables. No depender exclusivamente del nombre del estudiante, porque puede haber nombres iguales, diferencias ortográficas o variaciones en los apellidos.
  10. Cuando existan diferencias entre los registros institucionales y el archivo descargado, identificarlas y presentar un informe de inconsistencias en lugar de asignar notas por aproximación.
  11. Si falta una calificación, distinguir entre una nota pendiente, una ausencia, una exención y una calificación numérica de cero, según las reglas académicas aplicables. No convertir automáticamente un dato ausente en cero.
  12. Generar un archivo independiente para cada combinación de asignatura, sección y docente que corresponda al proceso de carga, evitando mezclar estudiantes, materias o grupos diferentes.
  13. Permitir que el docente descargue cada archivo generado y lo revise antes de subirlo a SACE.
  14. Conservar la plantilla original descargada como fuente de referencia y producir una copia completada, sin modificar el archivo de entrada.
  15. Proporcionar mensajes de error específicos cuando no se pueda identificar la plantilla, reconocer sus encabezados, relacionar estudiantes o determinar las columnas que deben completarse.
  16. Comparar el funcionamiento esperado con la experiencia de generación de archivos de calificaciones utilizada en Califik, tomando como referencia la automatización del llenado de plantillas y la separación de archivos por contexto académico, sin asumir que ambas plataformas utilizan idénticos formatos internos.
- **Criterios de Aceptación:**
  - Al proporcionar una plantilla válida descargada desde SACE, la plataforma identifica su estructura y determina qué campos puede completar.
  - Las calificaciones se asignan a los estudiantes correctos, incluso cuando existen nombres similares.
  - El archivo generado conserva la estructura original y únicamente modifica los campos autorizados.
  - Los archivos se separan correctamente por asignatura, sección y docente.
  - Los registros incompletos, duplicados o incompatibles se informan sin producir asignaciones silenciosamente incorrectas.
  - Las notas pendientes no se convierten automáticamente en ceros.
  - El archivo generado puede abrirse en el programa de hojas de cálculo compatible con su formato sin errores estructurales.
  - Una comparación entre el archivo original y el generado permite comprobar que los encabezados, las hojas, las fórmulas y los campos no editables se han conservado.
  - Se comprueba la compatibilidad con las plantillas disponibles en el repositorio, incluyendo las variantes existentes.
  - Cuando no se dispone de una plantilla representativa o de un procedimiento de validación oficial, esa limitación se documenta y no se declara demostrada la aceptación del archivo por SACE.
- **Estado:** [X] Completado

---

### [X] [F9-Task02] Fortalecer la validación y el diagnóstico de archivos SACE antes de generar las calificaciones
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task02 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Validación de datos e integridad de exportaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task01, registros de matrícula y estudiantes, estructura de las plantillas disponibles y reglas de validación académica
- **Descripción del Alcance:**
  Garantizar que la generación de archivos identifique errores antes de producir documentos que puedan contener calificaciones incorrectas o resultar incompatibles con el formato esperado.

  Requisitos Funcionales:
  1. Validar la estructura de cada archivo antes de procesarlo, incluyendo las hojas requeridas, encabezados, columnas obligatorias, identificadores y campos destinados a recibir calificaciones.
  2. Detectar archivos vacíos, corruptos, incompletos, modificados o correspondientes a una estructura que la plataforma no reconoce.
  3. Validar que el archivo corresponda al período académico, grado, sección, asignatura y contexto institucional seleccionados, cuando esos datos estén presentes.
  4. Detectar estudiantes duplicados, identificadores inexistentes, matrículas inactivas, estudiantes faltantes y registros que no correspondan al grupo seleccionado.
  5. Comparar los datos del archivo con los registros institucionales sin asumir que el orden de las filas permanece constante.
  6. Identificar columnas con nombres similares, encabezados modificados y campos obligatorios ausentes. No completar automáticamente columnas ambiguas.
  7. Comprobar que cada calificación cumpla el rango y el tipo de dato requerido por el campo de destino.
  8. Diferenciar errores bloqueantes, advertencias y diferencias informativas.
  9. Mostrar un resumen previo a la generación con el número de estudiantes identificados, notas que se incorporarán, registros omitidos, advertencias y errores bloqueantes.
  10. Permitir corregir los problemas identificados y repetir la validación sin necesidad de reiniciar todo el proceso.
  11. Generar un informe descargable de inconsistencias que identifique el registro afectado y describa la corrección necesaria.
  12. Evitar que los errores parciales se oculten detrás de un mensaje genérico de exportación exitosa.
- **Criterios de Aceptación:**
  - Un archivo válido se procesa sin alterar su estructura.
  - Un archivo con columnas obligatorias ausentes no se completa silenciosamente.
  - Los identificadores duplicados o desconocidos se detectan antes de incorporar calificaciones.
  - Los registros incompatibles quedan identificados individualmente.
  - Los errores bloqueantes impiden generar el archivo definitivo.
  - Las advertencias no bloqueantes se muestran antes de confirmar la operación.
  - El informe de validación permite identificar cada problema sin consultar manualmente el código.
  - La validación puede repetirse después de corregir el archivo y produce resultados coherentes con los cambios realizados.
- **Estado:** [X] Completado

---

### [X] [F9-Task03] Consolidar la administración de escalas, ponderaciones y métodos de cálculo académico
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task03 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Configuración académica y motor de cálculo)
- **Archivos Involucrados:**
