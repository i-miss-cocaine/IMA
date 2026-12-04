- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-37), Sección C (2.4) y Plan de Trabajo TAREA 22-08
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Productividad en secretaría de fin de año, emisión masiva de diplomas y constancias escolares)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `batchGenerateSchoolDocuments`)
  - `PlantillasEscolares`
  - `DocumentosEscolaresEmitidos`
  - `js/teacher.js`
- **Dependencias Expuestas:** Motor de plantillas, CUV, correlativos, expedientes estudiantiles y almacenamiento documental (`F22-Task02`, `LockService`).
- **Descripción del Alcance:**
  La generación documental funciona individualmente, pero no permite emitir eficientemente documentos oficiales para grupos completos de estudiantes en secretaría de fin de ciclo.
  Requerimientos Funcionales Detallados:
  1. Emisión por lotes (Batch Processing):
     - Permitir seleccionar un conjunto de estudiantes mediante criterios: Año lectivo, Nivel educativo, Grado, Sección, Jornada, Grupo, o Estado de matrícula.
     - Seleccionar el tipo de documento y la plantilla que se utilizará.
     - Generar un documento independiente para cada estudiante completando las variables con sus datos particulares.
     - Asignar un correlativo independiente y un CUV único a cada documento del lote.
     - Evitar duplicados cuando se repita una operación por error mediante claves de idempotencia.
     - Permitir excluir estudiantes que no cumplan los requisitos de emisión (ej. retención de notas por morosidad o expediente incompleto).
  2. Experiencia de procesamiento y descarga:
     - Mostrar vista previa y resumen antes de confirmar la operación.
     - Procesar lotes grandes sin bloquear la interfaz mostrando progreso individual y general.
     - Permitir descargar los documentos individualmente o agrupados en un archivo comprimido ZIP.
     - Registrar el resultado de cada documento, separando documentos exitosos de los que presenten errores.
     - Permitir reanudar una operación interrumpida sin duplicar documentos ya emitidos.
- **Criterios de Aceptación:**
  - [ ] Se puede seleccionar un grado y sección completos.
  - [ ] Se genera un documento por cada estudiante elegible.
  - [ ] Cada documento contiene los datos del alumno correspondiente.
  - [ ] No se repiten CUV ni números correlativos.
  - [ ] Un error individual no invalida los documentos correctamente generados del lote.
  - [ ] Se puede consultar el resultado de cada elemento del lote.
  - [ ] Una operación interrumpida puede reanudarse sin duplicaciones.
  - [ ] Los documentos pueden descargarse individualmente y en conjunto (ZIP).
  - [ ] El historial identifica quién ejecutó la emisión y cuándo.
- **Estado:** [ ] Pendiente

---
---
### [TASK-216] [ ] [F22-Task09] Compatibilidad con las plantillas oficiales de cuadros de calificaciones de SACE
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E, Sección G y Plan de Trabajo TAREA 22-09
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Compatibilidad con el sistema educativo oficial SACE de Honduras, llenado exacto de calificaciones y preservación de formato)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`fillAndExportSACETemplate`, `validateSACETemplateFile`, `verifySACETemplateCompatibility`)
  - `js/teacher.js` (Cuadro de Calificaciones)
  - Archivos Excel oficiales SACE en repositorio
- **Dependencias Expuestas:** Cuadro de calificaciones docente, registros académicos, matrícula, asignaturas, grados y secciones, repositorio de plantillas SACE y mecanismo de procesamiento de archivos Excel.
- **Descripción del Alcance:**
  La plataforma administra calificaciones académicas, pero necesita exportar los resultados al formato oficial de cuadros de calificaciones de SACE completando correctamente el archivo oficial que el docente utiliza y entrega, sin reconstruirlo desde cero ni alterar su estructura original.
  Requerimientos Funcionales Detallados:
  1. Análisis y mapeo de las plantillas oficiales de SACE:
     - Localizar y examinar los archivos de cuadros de SACE disponibles en el repositorio.
     - Analizar cada archivo para determinar: hojas de cálculo incluidas, nombres y distribución, filas y columnas utilizadas, celdas combinadas, encabezados institucionales, centro educativo, año lectivo, grado, sección, jornada, asignatura, identificación del docente, lista de alumnos, columnas de calificaciones por parcial, totales/promedios, fórmulas preexistentes, validaciones de datos, formatos numéricos y áreas protegidas.
     - Determinar exactamente qué dato de la plataforma corresponde a cada celda del archivo oficial.
     - Reconocer las fórmulas que ya incorpora SACE y conservarlas intactas sin sustituirlas por valores estáticos calculados, salvo exigencia expresa de la plantilla.
  2. Reconocimiento y validación del archivo seleccionado:
     - Al seleccionar «Llenar cuadro de SACE» en el menú del cuadro de notas del docente, abrir el selector para elegir el archivo Excel oficial.
     - Analizar el archivo y comprobar: que corresponde a una plantilla SACE reconocida, que el grado coincide con el que califica el docente, que la sección coincide, que la asignatura corresponde, que el año lectivo es correcto y que la lista de alumnos coincide.
     - Si existe incompatibilidad, detener el proceso y explicar exactamente qué dato no coincide.
  3. Correspondencia estricta de alumnos y calificaciones:
     - Leer la lista de alumnos incluida en el archivo oficial y establecer correspondencia con la plataforma mediante identidad oficial (DNI) o comparación robusta de nombres (manejando mayúsculas, acentos, espacios y orden de apellidos).
     - Nunca asignar una calificación basándose en una coincidencia dudosa de nombres; si no es confiable, solicitar revisión.
     - Detectar alumnos ausentes en SACE o en la plataforma e informar discrepancias.
     - Colocar cada calificación en la celda correspondiente al alumno y parcial.
     - Respetar la escala de calificación; no convertir calificaciones vacías en ceros ni sustituir valores sin advertirlo.
  4. Conservación absoluta del formato del archivo oficial:
     - Modificar exclusivamente las celdas de calificaciones y datos autorizados del mapeo.
     - Conservar: nombre original del archivo, estructura y orden de hojas, celdas combinadas, fuentes, tamaños, bordes, colores, anchos de columna, fórmulas, configuración de impresión y áreas de impresión.
     - Prohibido convertir a CSV/PDF para reconstruir como Excel ni generar archivos nuevos con apariencia aproximada.
  5. Descarga automática del archivo completado:
     - Al terminar, iniciar automáticamente la descarga del archivo completado conservando el nombre original exacto, formato y extensión.
     - Mostrar confirmación con resumen de alumnos identificados y notas colocadas, advirtiendo si quedaron elementos sin correspondencia.
- **Criterios de Aceptación:**
  - [ ] Se identifican y analizan las plantillas SACE existentes en el repositorio documentando el mapeo.
  - [ ] La opción «Llenar cuadro de SACE» aparece en el menú de acciones del cuadro de calificaciones.
  - [ ] El sistema identifica asignatura, grado, sección y año lectivo del archivo seleccionado.
  - [ ] Se rechaza un archivo correspondiente a otra asignatura, grado o sección.
  - [ ] Se reconoce correctamente la lista de alumnos que ya contiene el archivo SACE.
  - [ ] Las calificaciones se asignan a los alumnos correctos sin que las vacías se conviertan en cero.
  - [ ] Las fórmulas originales y celdas ajenas al mapeo permanecen intactas.
  - [ ] El archivo conserva su nombre original, formato Excel, hojas, estilos y configuración de impresión.
  - [ ] La descarga comienza automáticamente y el archivo abre en Excel sin advertencias de reparación.
  - [ ] El sistema informa cualquier alumno o calificación que no haya podido procesarse.
- **Estado:** [ ] Pendiente

---
---
### [TASK-217] [ ] [F22-Task10] Administración de versiones y compatibilidad de plantillas SACE
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E, Sección G y Plan de Trabajo TAREA 22-10
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión de cambios de formato oficial SACE, retrocompatibilidad y mapeo versionado)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `PlantillasSACEVerificadas`
- **Dependencias Expuestas:** `F22-Task09`, repositorio de archivos SACE y mecanismo de procesamiento Excel.
- **Descripción del Alcance:**
  Las plantillas oficiales de SACE pueden cambiar entre períodos o años lectivos. Si el sistema utiliza posiciones fijas, una actualización del formato ministerial podría provocar que las notas se escriban en columnas erróneas.
  Requerimientos Funcionales Detallados:
  1. Catálogo versionado de plantillas SACE:
     - Separar el reconocimiento de plantillas de la escritura de calificaciones.
     - Registrar en `PlantillasSACEVerificadas`: Identificador, Versión, Año lectivo/vigencia, Tipo de cuadro, Grado o nivel aplicable, Asignatura aplicable, Estructura de hojas, Mapeo de celdas (`ColumnasMapJSON`), Reglas de identificación de alumnos y Reglas de conservación.
  2. Validación estructural previa:
     - Detectar cambios en encabezados, posiciones, nombres de hojas y celdas combinadas.
     - Identificar plantillas desconocidas o modificadas; evitar utilizar un mapeo antiguo cuando la estructura no coincida.
     - Permitir probar una plantilla nueva con archivos de ejemplo antes de habilitarla.
     - Mantener disponibles las versiones anteriores para procesar cuadros históricos.
- **Criterios de Aceptación:**
  - [ ] Se pueden registrar y administrar distintas versiones de plantillas SACE.
  - [ ] El sistema identifica la versión de la plantilla del archivo seleccionado.
  - [ ] Un archivo modificado de forma incompatible es rechazado con explicación clara.
  - [ ] Una nueva plantilla puede configurarse y probarse sin alterar las existentes.
  - [ ] Cada procesamiento registra la versión del mapeo utilizado.
- **Estado:** [ ] Pendiente

---

## TAREAS DE PRIORIDAD MEDIA (P2 - RECONOCIMIENTO OCR Y EXTRACCIÓN ASISTIDA)

---
---
### [TASK-218] P1 — PRIORIDAD ALTA

---
### [TASK-219] [F23-Task07] [P1] [Motor de Workflows - Reglas Configurables, Condiciones y Enrutamiento de Procesos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task01`, `F23-Task10`.
- **Capacidades Relacionadas:** F23-001, F23-005, F23-014.
- **Problema Detectado:**
  Los flujos utilizan estructuras JSON y transiciones predominantemente lineales. La selección de responsables y etapas depende parcialmente de parámetros enviados por el frontend y de lógica de negocio dispersa.
- **Requisitos Funcionales:**
  1. Ampliar la definición de flujos para admitir condiciones evaluables.
  2. Definir reglas mediante operadores controlados:
     - Igualdad y desigualdad.
     - Comparaciones numéricas (mayor, menor, rangos).
     - Comparaciones de fechas.
     - Existencia o ausencia de valores.
     - Condiciones AND y OR compuestas.
     - Combinaciones de condiciones y pertenencia a categorías.
  3. Permitir reglas basadas en datos del trámite, departamento, tipo de operación, monto, ciclo lectivo y rol.
  4. Definir destinos de transición según el resultado de las condiciones.
  5. Permitir establecer aprobadores adicionales según umbrales económicos o de riesgo.
  6. Permitir rutas alternativas por departamento o categoría.
  7. Validar las expresiones antes de guardar el flujo.
  8. Impedir la ejecución de código arbitrario introducido en las condiciones.
  9. Ejecutar la evaluación estrictamente en el servidor.
  10. Registrar qué regla se evaluó y qué resultado produjo en la bitácora.
  11. Definir un comportamiento explícito cuando ninguna condición coincide.
  12. Permitir establecer rutas predeterminadas (fallback routes).
  13. Versionar las reglas junto con la definición del flujo.
- **Comportamiento Esperado:**
  Una operación debe avanzar por la ruta correspondiente a sus datos reales, sin depender de instrucciones manipulables desde el cliente.
  Ejemplo: una requisición que supere un umbral económico deberá incorporar el nivel de aprobación adicional establecido en su configuración.
- **Criterios de Aceptación:**
  - [ ] Crear una regla basada en un monto numérico.
  - [ ] Probar valores inferiores, iguales y superiores al umbral verificando las ramas resultantes.
  - [ ] Crear una regla con compuertas AND y otra con OR.
  - [ ] Comprobar rutas alternativas válidas.
  - [ ] Introducir una condición sintácticamente inválida y verificar su rechazo.
  - [ ] Intentar introducir una expresión ejecutable arbitraria y verificar que es sanitizada.
  - [ ] Modificar los parámetros enviados por el frontend y comprobar que la decisión final depende de las reglas del servidor.
- **Estado:** [ ] Pendiente

---
---
### [TASK-220] [F23-Task08] [P1] [Motor de Workflows - Diseñador Configurable de Flujos y Validación de Estructuras]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task07`, `F23-Task10`.
- **Capacidades Relacionadas:** F23-001, F23-005, F23-021, F23-031.
- **Problema Detectado:**
  Las definiciones de workflow se almacenan como JSON plano en `PasosEtapasJSON`, sin una herramienta visual suficientemente completa para construir y validar procesos complejos.
- **Requisitos Funcionales:**
  1. Proporcionar una interfaz administrativa para configurar procesos sin editar directamente JSON.
  2. Permitir agregar, modificar, eliminar y ordenar etapas.
  3. Definir responsables individuales, roles y departamentos.
  4. Definir estados iniciales, intermedios y terminales.
  5. Configurar transiciones permitidas.
  6. Configurar condiciones y rutas alternativas.
  7. Configurar pasos paralelos.
  8. Configurar tiempos límite y reglas de escalamiento.
  9. Mostrar visualmente el recorrido del proceso.
  10. Validar que todas las rutas tengan un destino válido.
  11. Detectar etapas sin responsables asignados.
  12. Detectar rutas sin salida y ciclos involuntarios.
  13. Detectar estados terminales inaccesibles.
  14. Permitir guardar borradores sin activar inmediatamente el flujo.
  15. Proporcionar una vista previa de ejecución con datos de prueba.
  16. Generar una definición estructurada compatible con el motor de ejecución.
  17. Mantener compatibilidad con los workflows existentes.
  18. Permitir consultar y comparar versiones anteriores.
- **Comportamiento Esperado:**
  El administrador podrá configurar un proceso desde una interfaz visual, validarlo y publicarlo sin tener que modificar código fuente.
  La definición resultante deberá ser interpretada por el mismo motor común, no por un ejecutor independiente.
- **Criterios de Aceptación:**
  - [ ] Crear un flujo completo desde la interfaz.
  - [ ] Agregar y reorganizar etapas secuenciales y condicionales.
  - [ ] Configurar responsables y condiciones evaluables.
  - [ ] Intentar publicar una ruta incompleta y verificar advertencias de validación.
  - [ ] Visualizar el recorrido del diagrama de flujo.
  - [ ] Ejecutar una prueba de simulación con datos de prueba.
  - [ ] Publicar una nueva versión y comprobar que las instancias anteriores conservan su definición original.
- **Estado:** [ ] Pendiente

---
---
### [TASK-221] [F23-Task09] [P1] [Bandeja de Entrada - Bandeja Unificada de Trabajo Institucional]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `F23-Task02`, `F23-Task07`, `F23-Task15`.
- **Capacidades Relacionadas:** F23-004, F23-016, F23-022, F23-030.
- **Problema Detectado:**
