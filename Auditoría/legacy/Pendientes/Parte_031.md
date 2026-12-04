     - Estados de digitalización admitidos: `Inventariado`, `Pendiente_Revision`, `Pendiente_Digitalizacion`, `En_Proceso_Importacion`, `Importado`, `Pendiente_Validacion`, `Validado`, `Requiere_Correccion`, `Archivado`, `Excluido_Migracion`.
     - Permitir registrar documentos físicos pendientes de escaneo.
     - Modificar clasificación y estado conservando historial (usuario, fecha, valor anterior y nuevo).
     - Filtros por departamento, categoría, formato, responsable, período histórico y estado.
     - Exportar el inventario y generar listados de documentos pendientes para seguimiento directivo.
- **Criterios de Aceptación:**
  - [ ] Permite registrar documentos físicos y digitales sin necesidad de cargarlos inmediatamente a Drive.
  - [ ] Un documento inventariado conserva su identificador único aunque cambie de ubicación o clasificación.
  - [ ] Un mismo documento no genera registros duplicados por cambios de nombre.
  - [ ] Los cambios de clasificación conservan usuario, fecha, valor anterior y valor nuevo.
  - [ ] Los departamentos consultan su propio inventario sin acceder a información restringida de otras áreas.
  - [ ] Dirección puede consultar el inventario consolidado de toda la institución.
- **Dependencias:** Estructura de departamentos, roles, permisos y almacenamiento institucional.
- **Estado:** [ ] Pendiente

---
---
### [TASK-133] [F39-Task03] [P0] Implementación de un motor de validación multinivel de archivos y documentos
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 2 (Validación profunda previa a cualquier incorporación)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateEvidenceFileAndPermissions`)
  - `backend/accounting-service/Code.gs` (`validateImportPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** 3.3.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.3) y Matriz CAR-F39-03.
- **Problema Detectado y Riesgos:**
  La validación actual se limita a verificar la extensión declarada, el tamaño y encabezados tabulares. No existe una validación documental integral para garantizar que los archivos importados sean utilizables y que sus datos sean confiables. Poder abrir un archivo no significa que su contenido sea válido; procesar archivos corruptos o mal estructurados corrompe la base de datos de producción.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación física del archivo:*
     - Comprobar que no esté vacío (tamaño > 0 bytes) y pueda leerse completamente sin truncamientos.
     - Verificar correspondencia estricta entre extensión declarada y tipo MIME real analizando cabeceras binarias (Magic Bytes).
     - Detectar archivos dañados, cifrados/protegidos con contraseña que impidan extracción o con contenido potencialmente peligroso.
  2. *Validación estructural por formato:*
     - *Excel:* Libros con múltiples hojas (visibles y ocultas), encabezados desplazados o repetidos, celdas combinadas, filas vacías, fórmulas no resueltas e inconsistencias de tipos.
     - *Word (DOCX):* Estructura interna de párrafos, tablas, controles de contenido y campos de formulario.
     - *PDF:* Cantidad de páginas, páginas vacías, distinción entre texto vectorial seleccionable, páginas escaneadas puras (raster) y documentos mixtos.
  3. *Validación semántica y relacional:*
     - Comprobar que los valores extraídos correspondan al contexto institucional (fechas válidas, identificadores institucionales existentes, catálogos permitidos).
     - Detectar referencias huérfanas a estudiantes o empleados inexistentes y advertir si valores entrantes sobrescriben datos existentes.
  4. *Informe de validación y previsualización:*
     - Diferenciar errores bloqueantes, advertencias y observaciones informativas.
     - Presentar vista de resultados para corregir mapeos antes de cualquier persistencia de negocio.
- **Criterios de Aceptación:**
  - [ ] Archivos con discrepancia entre extensión y contenido real son rechazados de inmediato.
  - [ ] Documentos dañados, truncados o protegidos son identificados con explicación clara del motivo.
  - [ ] Se detecta con precisión si un PDF es vectorial, escaneado o mixto.
  - [ ] Las inconsistencias estructurales de Excel y referencias a estudiantes inexistentes se señalan antes de escribir.
  - [ ] Los registros válidos no se pierden por errores aislados de otras filas.
  - [ ] Los errores nunca se transforman silenciosamente en valores predeterminados.
- **Dependencias:** F39-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-134] [F39-Task04] [P0] Implementación de detección criptográfica de duplicados mediante SHA-256
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 3 (Deduplicación criptográfica exacta en repositorio)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `verifyDocumentIntegritySha256`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `DocumentosEstudiantes`, `InventarioDocumentalLegado`
- **Subcapacidades Relacionadas:** 3.4, 3.10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.4, 3.10) y Matriz CAR-F39-02, CAR-F39-04.
- **Problema Detectado y Riesgos:**
  La plataforma no calcula hashes criptográficos de los archivos importados. Por tanto, un mismo documento escaneado puede almacenarse múltiples veces en Google Drive con nombres diferentes, saturando el almacenamiento y generando expedientes contradictorios.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cálculo y registro de huella digital SHA-256:*
     - Calcular obligatoriamente el hash SHA-256 del contenido binario original de cada archivo antes de su incorporación definitiva.
     - Almacenar el hash en columna dedicada `HashSHA256` en `DocumentosEstudiantes` e `InventarioDocumentalLegado`.
  2. *Deduplicación inteligente y respuesta diferenciada:*
     - Comparar el hash con los documentos previamente registrados en la plataforma.
     - Diferenciar: archivo completamente nuevo, duplicado exacto dentro del mismo lote, duplicado existente en el repositorio y documento idéntico vinculado a otro expediente.
     - Si es un duplicado exacto, permitir asociar la referencia a múltiples expedientes legítimos sin duplicar el archivo físico en Google Drive.
  3. *Auditoría activa de integridad:*
     - Verificar periódicamente la integridad al descargar o consultar un documento comprobando que el binario actual en Drive coincida con el hash SHA-256 registrado al inicio.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_DUPLICADOS_DOCUMENTALES`: Valores `RECHAZAR_DUPLICADO_EXACTO` (por defecto) vs. `CREAR_ENLACE_REFERENCIA_SIN_DUPLICAR_ARCHIVO`.
- **Criterios de Aceptación:**
  - [ ] Dos archivos binariamente idénticos con nombres diferentes producen el mismo hash y son reconocidos como duplicados exactos.
  - [ ] Se evita almacenar nuevamente el mismo binario en Google Drive cuando ya existe registrado.
  - [ ] Un archivo modificado produce un hash diferente y se clasifica como nueva versión o documento independiente.
  - [ ] La verificación de integridad detecta si un archivo en Drive fue alterado o sustituido con posterioridad.
- **Dependencias:** F39-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-135] [F39-Task05] [P0] Implementación de custodia protegida de originales y trazabilidad documental
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 4 (Custodia de evidencia original y trazabilidad forense)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`uploadStudentDocument`, `restoreDocumentVersion`)
  - `backend/accounting-service/Code.gs`
  - Google Drive institucional (`Drive/DocumentosOriginales/[Departamento]/[AnoLectivo]/`)
- **Subcapacidades Relacionadas:** 3.10, 3.12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.10) y Matriz CAR-F39-10.
- **Problema Detectado y Riesgos:**
  Los archivos originales se almacenan en Drive sin garantías criptográficas de inmutabilidad. Si una plantilla es editada o un documento es convertido a formulario, existe el riesgo de sobrescribir el archivo histórico que sirvió de base, privando a la institución de respaldo probatorio ante reclamos legales o auditorías.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Separación conceptual y estructura de custodia:*
     - Separar estrictamente: archivo original, copia de trabajo, documento procesado, registro estructurado extraído y plantilla/formulario derivado.
     - Conservar el archivo original sin alteraciones durante todos los procesos de extracción, OCR y conversión.
     - Almacenar los originales en carpetas institucionales protegidas con permisos de solo lectura para operadores.
  2. *Trazabilidad de metadatos y retención:*
     - Registrar por documento: identificador documental, hash SHA-256, nombre original, ruta de procedencia, fecha/hora ISO, usuario responsable, departamento, operación de importación y expedientes relacionados.
     - Registrar toda acción de consulta, descarga, modificación de metadatos o restauración.
     - Impedir la eliminación accidental de documentos originales custodiados por usuarios sin autorización directiva.
     - Alertar de inmediato si un archivo original desaparece o no coincide con su hash registrado.
- **Criterios de Aceptación:**
  - [ ] La conversión de un documento tradicional a formulario o plantilla no modifica el archivo original.
  - [ ] Restaurar una versión previa no altera el registro de procedencia ni la custodia del original.
  - [ ] Sustituir un archivo en Drive es detectado automáticamente mediante comprobación criptográfica.
  - [ ] Los usuarios sin permisos especiales no pueden eliminar archivos originales protegidos.
  - [ ] Es posible rastrear cualquier registro estructurado o formulario hasta su archivo original en Drive.
- **Dependencias:** F39-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-136] [F39-Task02] [P0] Implementación de importación masiva de documentos mediante ZIP y carpetas
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 5 (Procesamiento por lotes y colecciones documentales)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processCompressedDocumentBatch`)
  - `js/teacher.js`, `js/secretary.js`
  - Google Drive institucional
- **Subcapacidades Relacionadas:** 3.2, 4.2.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.2), Matriz CAR-F39-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma permite importar archivos individuales y lotes tabulares, pero no dispone de un mecanismo completo para importar colecciones masivas de documentos tradicionales. Cargar cientos de expedientes uno por uno consume semanas de trabajo manual y propicia omisiones.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Descompresión y análisis de paquetes ZIP:*
     - Incorporar importación de archivos ZIP conteniendo múltiples documentos (PDF, DOCX, XLSX, imágenes), conservando la estructura de carpetas como metadatos de clasificación.
     - Identificar automáticamente nombre, extensión, tipo MIME real, tamaño, carpeta de procedencia y patrones de nombres con identificadores institucionales (ej. `[DNI]_[TipoDoc].pdf`).
  2. *Flujo controlado por etapas:*
     - Recepción del paquete -> Descompresión y enumeración -> Inspección preliminar -> Detección de duplicados SHA-256 -> Clasificación/asignación de destinos -> Validación estructural -> Confirmación con vista previa -> Almacenamiento en Drive -> Reporte final.
     - Permitir reglas de asignación automática por prefijo o carpeta y correcciones manuales antes de confirmar.
     - Procesar cada archivo de forma aislada: el fallo de un archivo no debe interrumpir el procesamiento de los demás.
     - Reanudación de lotes interrumpidos sin reprocesar documentos ya confirmados.
     - Límites configurables de tamaño y cantidad de archivos para no agotar la memoria ni los tiempos de ejecución de Google Apps Script.
- **Criterios de Aceptación:**
  - [ ] Importar un ZIP con múltiples formatos y preservar su estructura original de carpetas en metadatos.
  - [ ] Detección automática de códigos de estudiantes o empleados en el nombre de los archivos.
  - [ ] Rechazar archivos dañados o peligrosos sin detener el procesamiento del resto del lote.
  - [ ] Reanudar un lote interrumpido procesa únicamente los archivos pendientes sin duplicar los confirmados.
  - [ ] Generar un reporte consolidado con resultados individuales por archivo (exitoso, duplicado, rechazado, pendiente).
- **Dependencias:** F39-Task01, F39-Task03, F39-Task04, F39-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-137] [F39-Task06] [P0] Optimización del importador Excel y conversión a registros institucionales
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 6 (Conversión tabular de datos tradicionales con integridad relacional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `validateImportPreview`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** 3.6.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.6), Matriz CAR-F39-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La importación tabular actual selecciona automáticamente la primera hoja de los libros Excel, no maneja adecuadamente encabezados desplazados en filas intermedias y puede sobrescribir datos existentes con celdas vacías al actualizar registros.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Exploración completa del libro Excel:*
     - Mostrar todas las hojas disponibles y permitir seleccionar cuáles importar, con vista previa independiente por hoja.
     - Detectar automáticamente la fila de encabezados o permitir fijarla manualmente (ej. encabezados en fila 5 tras títulos institucionales).
     - Identificar hojas ocultas, celdas combinadas, filas vacías intermedias y fórmulas no calculadas.
  2. *Mapeo interactivo y políticas de celdas vacías:*
     - Interfaz visual de mapeo con coincidencia semántica, selectores manuales y advertencia de obligatorios ausentes.
     - Política explícita de tratamiento de celdas vacías: ignorar valor vacío conservando el dato existente en la base de datos (política predeterminada) vs. vaciar campo únicamente con autorización expresa.
  3. *Actualización segura y reversibilidad:*
     - Comparar valores anteriores y nuevos antes de confirmar actualizaciones.
     - Permitir revertir una importación si no cuenta con transacciones dependientes posteriores.
     - Registrar bitácora completa con archivo fuente, usuario, registros creados, actualizados y rechazados.
- **Criterios de Aceptación:**
  - [ ] Permite seleccionar hojas específicas de un libro Excel con múltiples hojas.
  - [ ] Procesa correctamente archivos con encabezados desplazados en filas posteriores.
  - [ ] Los campos vacíos en el archivo no borran información preexistente en el sistema al actualizar.
  - [ ] Muestra comparativa visual de valores actuales vs. propuestos antes de confirmar.
  - [ ] La reversión de prueba restaura el estado original sin afectar operaciones no relacionadas.
- **Dependencias:** F39-Task03, F39-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-138] [F39-Task07] [P0] Implementación de vinculación asistida de documentos históricos con expedientes actuales
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 7 (Reconciliación de expedientes históricos con identidades actuales)
- **Componentes Afectados:**
