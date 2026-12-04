  Los conectores deben operar con una estructura predecible y compartir los mecanismos comunes de configuración, seguridad, monitoreo y recuperación.
  La incorporación de un nuevo proveedor no debe exigir duplicar los mecanismos de autenticación, registro o administración que ya existen.
- **Criterios de Aceptación:**
  - [ ] Identificar y abstraer las operaciones comunes entre los conectores existentes.
  - [ ] Definir el contrato común de conectores en `CatalogoContratos`.
  - [ ] Adaptar al menos un conector existente (ej. pasarela de pago o SACE) como implementación de referencia.
  - [ ] Verificar que el conector adaptado conserva su comportamiento anterior sin regresiones.
  - [ ] Comprobar que el catálogo puede identificar dinámicamente las capacidades del conector.
  - [ ] Verificar que los errores se registran de manera uniforme en la bitácora central.
  - [ ] Comprobar que las credenciales permanecen protegidas y aisladas.
  - [ ] Verificar que un conector puede deshabilitarse sin afectar el funcionamiento de otros.
  - [ ] Comprobar que los servicios funcionales conservan la totalidad de sus reglas de negocio.
  - [ ] Verificar que agregar un nuevo conector no requiere duplicar la infraestructura transversal.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14952-15002; clave TASK-414; asignación única: Otros -->

---

<!-- ID: TASK-414 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-414] [P2] [Optimización de E/S - Optimización de Lectura y Escritura por Lotes en Integraciones]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - Funciones `batchSpreadsheetReadOperations`, `importDataWithColumnMapping`
- **Estado de Partida:** Mejora complementaria sobre capacidades existentes.
- **Dependencias Expuestas:** F25-005, F25-007 y F25-019.
- **Capacidades Relacionadas:** F25-019, F25-007.
- **Problema que Resuelve:**
  Las operaciones de intercambio pueden generar múltiples lecturas y escrituras individuales. Esto incrementa el tiempo de ejecución, el consumo de cuotas y la probabilidad de fallos cuando se procesan grandes volúmenes.
- **Requisitos Funcionales:**
  1. Optimizar las operaciones de intercambio mediante:
     - Lectura de rangos estrictamente necesarios.
     - Escritura por bloques en memoria antes de persistir (`setValues` por lotes).
     - Agrupación de solicitudes compatibles.
     - Reducción de llamadas repetitivas a `SpreadsheetApp`.
     - Control estricto de concurrencia mediante `LockService`.
     - Control de tamaño de solicitudes y payloads.
     - Reintentos ante errores temporales con retroceso exponencial (`exponential backoff` con `jitter`).
     - Registro de operaciones fallidas con causa técnica.
     - Validación de resultados después de escribir en disco.
  2. Control de cuotas:
     - Reconocer errores temporales y límites de consumo de servicios externos y Google APIs.
     - Diferenciar límites de solicitudes, timeouts, servicio no disponible, errores de autorización y conflictos.
     - Reintentar errores temporales con límites definidos y detener reintentos ante errores permanentes.
- **Cambios Necesarios:**
  1. Identificar operaciones individuales repetitivas en importaciones y exportaciones.
  2. Agrupar lecturas y escrituras compatibles en matrices en memoria.
  3. Reducir el volumen de información recuperada en consultas.
  4. Implementar middleware de reintentos controlados con backoff.
  5. Incorporar límites de concurrencia y tiempos máximos de espera.
  6. Medir tiempos y cuotas antes y después de la optimización.
  7. Registrar métricas de rendimiento en bitácora de auditoría.
  8. Integrar las optimizaciones con el procesamiento fraccionado de importaciones.
- **Comportamiento Esperado:**
  Las operaciones deben procesar los mismos datos con menos llamadas innecesarias y con una recuperación más controlada ante límites o fallos temporales.
- **Criterios de Aceptación:**
  - [ ] Medir el rendimiento de una operación antes de optimizarla en tiempo y llamadas API.
  - [ ] Ejecutar la misma operación mediante procesamiento agrupado y comparar resultados.
  - [ ] Demostrar reducción en tiempos de ejecución y cantidad de llamadas `SpreadsheetApp`.
  - [ ] Comprobar que los datos obtenidos y persistidos son 100% equivalentes a la operación original.
  - [ ] Provocar un error temporal de cuota simulado y verificar el reintento exitoso con backoff.
  - [ ] Comprobar que los errores permanentes no generan ciclos infinitos de reintento.
  - [ ] Verificar que las operaciones agrupadas conservan la integridad absoluta de los datos.
  - [ ] Comprobar que la concurrencia no produce escrituras conflictivas ni pérdida de filas.
  - [ ] Registrar los resultados comparativos en las bitácoras de rendimiento.
  - [ ] Verificar que las mejoras no introducen efectos secundarios ni regresiones en servicios existentes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15069-15118; clave TASK-416; asignación única: Otros -->

---

<!-- ID: TASK-416 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-416] [P2] [Versionado - Administración de Versiones y Compatibilidad de Perfiles, Plantillas y Contratos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Hojas `PlantillasSACEVerificadas`, `CatalogoContratos`, `PerfilesMapeoColumnas`
- **Estado de Partida:** Implementación existente; ampliación de compatibilidad.
- **Dependencias Expuestas:** F25-001, F25-002 y F25-003.
- **Capacidades Relacionadas:** F25-017, F25-008, F25-013.
- **Problema que Resuelve:**
  La plataforma ya registra versiones de plantillas SACE y contratos API. Al incorporar perfiles reutilizables y nuevos conectores, debe garantizarse que los cambios de estructura no invaliden silenciosamente configuraciones anteriores.
- **Requisitos Funcionales:**
  1. Identificar en cada elemento versionado:
     - Tipo de recurso (Plantilla SACE, Perfil de Mapeo, Contrato API, Esquema de Intercambio).
     - Identificador del recurso.
     - Número o etiqueta semántica de versión (ej. `v1.0.0`, `SACE-2026-v2`).
     - Fecha de creación y fecha de vigencia.
     - Estado (`Borrador`, `Vigente`, `Obsoleto`, `Deprecado`).
     - Estructura de datos y campos obligatorios.
     - Compatibilidad con versiones de esquemas internos.
     - Registro de cambios (Changelog) respecto a la versión anterior.
     - Responsable de la versión.
     - Documentación técnica o normativa relacionada.
  2. Compatibilidad ante actualizaciones de formatos:
     - Identificar perfiles y conectores afectados ante cambios en estructuras externas.
     - Determinar qué campos cambiaron (agregados, eliminados, modificados).
     - Detectar incompatibilidades antes de la ejecución.
     - Evitar ejecutar operaciones con formatos obsoletos cuando exista riesgo de corrupción.
     - Conservar versiones anteriores para permitir consultas y reproducciones históricas.
     - Permitir migraciones controladas de perfiles de mapeo hacia nuevas versiones.
- **Cambios Necesarios:**
  1. Extender el registro de versiones en `CatalogoContratos` y tablas asociadas.
  2. Incorporar validador de compatibilidad de esquemas entre perfiles y entidades.
  3. Crear interfaz de visualización de versiones y changelogs.
  4. Incorporar marcas de advertencia cuando un perfil utilice una versión deprecada.
  5. Permitir la coexistencia de múltiples versiones de plantillas SACE según el año lectivo evaluado.
- **Comportamiento Esperado:**
  Los cambios en formatos externos o contratos no romperán silenciosamente las importaciones en curso. El sistema identificará qué componentes requieren actualización y preservará las versiones históricas.
- **Criterios de Aceptación:**
  - [ ] Consultar versiones de plantillas SACE y contratos API existentes en el sistema.
  - [ ] Crear una nueva versión de prueba de una plantilla y verificar su registro en el catálogo.
  - [ ] Comprobar que la versión anterior de la plantilla se conserva inalterada.
  - [ ] Identificar automáticamente los perfiles de mapeo afectados ante cambios de campos en una entidad.
  - [ ] Verificar que los perfiles incompatibles son marcados y no se ejecutan silenciosamente.
  - [ ] Comprobar que una operación histórica conserva la versión original del contrato utilizado.
  - [ ] Verificar que la actualización de una plantilla no altera registros ya procesados en el pasado.
  - [ ] Comprobar que la versión vigente y activa puede identificarse de manera unívoca.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15176-15234; clave TASK-418; asignación única: Otros -->

---

<!-- ID: TASK-418 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-418] [P2] [Contratos API - Ampliación del Intercambio Estructurado mediante API Institucional]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hojas `CatalogoContratos`, `CatalogoServicios`
- **Estado de Partida:** Completa y verificada; ampliación de capacidades.
- **Dependencias Expuestas:** F25-001, F25-008 y F25-012.
- **Capacidades Relacionadas:** F25-013, F25-012, F25-016.
- **Problema que Resuelve:**
  La plataforma ya cuenta con endpoints y contratos documentados. La mejora consiste en asegurar que las operaciones de intercambio relacionadas con las nuevas integraciones mantengan contratos coherentes, versionados y reutilizables.
- **Requisitos Funcionales:**
  1. Definir formalmente en cada contrato API:
     - Identificador de operación.
     - Versión semántica del contrato.
     - Método de transporte (POST).
     - Estructura de solicitud (JSON Schema).
     - Estructura de respuesta exitosa.
     - Campos obligatorios y opcionales.
     - Tipos de datos e identificadores.
     - Reglas de validación de negocio.
     - Permisos requeridos (RBAC/HMAC).
     - Códigos de resultado y formato estándar de errores.
     - Límites de consulta y paginación.
  2. Operaciones relacionadas con integraciones externas:
     - Consultar integraciones disponibles (`getIntegrationsCatalog`).
     - Consultar estado de una conexión (`getIntegrationStatus`).
     - Iniciar una importación masiva (`startBulkImport`).
     - Consultar el progreso de una importación (`getImportProgress`).
     - Consultar resultados y errores de una ejecución.
     - Solicitar una exportación estructurada (`requestDataExport`).
     - Consultar el resultado de una exportación.
     - Consultar el estado de sincronización entre fuentes.
  3. Seguridad: las operaciones que modifican datos deben exigir autorización específica y controles de idempotencia cuando puedan repetirse.
- **Cambios Necesarios:**
  1. Incorporar los contratos necesarios para las nuevas operaciones de integración en `CatalogoContratos`.
  2. Mantener la estructura de los contratos existentes de los microservicios.
  3. Incorporar control de versiones ante modificaciones estructurales.
  4. Definir respuestas consistentes con metadatos de ejecución.
  5. Incorporar paginación universal para resultados extensos.
  6. Incorporar límites adaptativos de consulta (rate limits).
  7. Relacionar cada contrato con su conector en el catálogo.
  8. Documentar ejemplos de solicitudes y respuestas para desarrolladores autorizados.
- **Comportamiento Esperado:**
  Los sistemas externos autorizados podrán interoperar con la plataforma mediante contratos claros y predecibles, garantizando seguridad, consistencia de datos y compatibilidad entre versiones.
- **Criterios de Aceptación:**
  - [ ] Consultar los contratos existentes en `CatalogoContratos` y verificar su integridad.
  - [ ] Verificar que los nuevos contratos de integración están debidamente registrados.
  - [ ] Probar solicitudes válidas e inválidas comprobando validación de esquemas.
  - [ ] Verificar que las respuestas siguen estrictamente la estructura JSON documentada.
  - [ ] Comprobar que los permisos institucionales se validan en el servidor antes de responder.
  - [ ] Probar solicitudes repetidas de operaciones de escritura y comprobar la idempotencia.
  - [ ] Verificar que los cambios de versión no rompen contratos anteriores sin un procedimiento de deprecación.
  - [ ] Comprobar que los mensajes de error no revelan información interna de infraestructura.
  - [ ] Verificar que la documentación de contratos corresponde fielmente a la implementación real.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15534-15568; clave TASK-428; asignación única: Otros -->

---

<!-- ID: TASK-420 | Fuentes: Pendientes.md -->
### [ ] [TASK-420] P2 — PRIORIDAD MEDIA


---

<!-- ID: TASK-423 | Fuentes: Pendientes.md -->
### [ ] [TASK-423] P2 — PRIORIDAD MEDIA


---

<!-- ID: TASK-425 | Fuentes: Pendientes.md -->
### [ ] [TASK-425] P2 — PRIORIDAD MEDIA


---

<!-- ID: TASK-428 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-428] [F28-T08] [P2] Compresión Inteligente de Imágenes, Optimización Multimedia y Carga Diferida (Lazy Loading)
- **Tipo:** Optimización Técnica y Reducción de Consumo de Datos.
- **Componentes Afectados:**
  - `js/ui-common.js` (procesador de medios en cliente)
  - `js/teacher.js`, `js/accounting.js` (módulos de carga de fotografías de expedientes y comprobantes bancarios)
  - Vistas con listados de alumnos y fotografías
- **Subcapacidades Relacionadas:** R01, R04, M03.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** [F28-T04], HTML5 Canvas API, File API.
- **Problema Detectado y Riesgos:**
  Al subir fotografías tomadas con teléfonos modernos para el expediente del alumno o comprobantes de transferencia bancaria, los archivos pueden pesar entre 4MB y 12MB. En conexiones móviles 3G/4G o en zonas con ancho de banda limitado, subir estos archivos satura la red, provoca timeouts en Apps Script y agota rápidamente las cuotas de almacenamiento en Google Drive.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Compresión en Cliente Antes de la Subida:*
     - Implementar función reutilizable `compressImageBeforeUpload(file, options)` utilizando HTML5 Canvas:
       - *Fotografías de Perfil / Carnet:* Redimensionar a máximo 800x800 píxeles, calidad JPEG/WebP 0.82 (reducción superior al 85% del peso original, < 250 KB).
       - *Comprobantes Bancarios y Documentos Escaneados:* Redimensionar a máximo 1600x1600 píxeles, calidad 0.85, aplicando filtros de nitidez para garantizar la absoluta legibilidad de montos, sellos, fechas y números de referencia bancaria.
       - *Protección de Integridad:* Prohibir la compresión destructiva en archivos PDF o documentos con firma digital o valor probatorio oficial.
     - Preservar la orientación correcta de la fotografía mediante la lectura de metadatos EXIF.
  2. *Generación Automática de Miniaturas (Thumbnails):*
     - Generar miniaturas ligeras (120x120 píxeles, < 25 KB) para vistas previas instantáneas en tablas y nóminas de alumnos.
  3. *Carga Diferida Estricta (`loading="lazy"`):*
     - Añadir atributo nativo `loading="lazy"` y `decoding="async"` en todas las etiquetas `<img>` de listados masivos.
     - Mostrar skeleton loader o placeholder neutro mientras la imagen se descarga.
  4. *Gestión de Conexiones Lentas y Resiliencia:*
     - Mostrar barra de progreso real durante la subida del archivo.
     - Permitir cancelar la subida en cualquier momento y reintentar si se interrumpe la conexión.
- **Criterios de Aceptación:**
  - [ ] Una fotografía de 6MB tomada desde un teléfono móvil se comprime en el cliente a menos de 300KB antes de transmitirse por red.
  - [ ] Los comprobantes bancarios comprimidos conservan nitidez y legibilidad total en referencias y cifras.
