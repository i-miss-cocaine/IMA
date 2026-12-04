     - Registrar la guía en `getHelpGuidesCatalog` restringida a los roles `Contador`, `Subdirector` y `Director`.
- **Criterios de Aceptación:**
  - [ ] La guía de conciliación está disponible directamente desde el módulo bancario de Contabilidad.
  - [ ] Cada paso corresponde a los controles reales del panel financiero.
  - [ ] El usuario distingue con claridad entre asociar un movimiento y crear un asiento de ajuste.
  - [ ] Se advierten las consecuencias contables antes de cerrar una conciliación oficial.
  - [ ] La guía no permite ejecutar operaciones fuera de los permisos del rol activo.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-333] [F38-Task09] [P1] Guía especializada para importaciones masivas de Excel y CSV
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 9 (Orientación paso a paso en ingesta de archivos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/teacher.js`
  - Modal: `#modal-excel-importer`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador masivo puede introducir registros duplicados, desfasar columnas o truncar identificadores si el usuario no comprende las reglas de formato, la asignación de columnas o el significado de la previsualización.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-EXCEL-IMPORTER`):*
     - *Paso 1: Preparación del Archivo:* Explicar formatos admitidos (XLSX, CSV), límites de tamaño/filas, estructura de encabezados y preservación de ceros a la izquierda.
     - *Paso 2: Carga y Detección:* Selección de hoja, delimitadores y advertencias ante archivos corruptos o protegidos.
     - *Paso 3: Asignación de Columnas:* Correspondencia semántica, identificación de obligatorios y exclusión de columnas irrelevantes.
     - *Paso 4: Validación y Simulación:* Diferenciar registros nuevos (`Crear`), modificados (`Actualizar`), omitidos y errores bloqueantes.
     - *Paso 5: Confirmación y Resultados:* Explicar la irreversibilidad de la inserción, el tratamiento ante interrupciones de red y la descarga del reporte de errores CSV.
- **Criterios de Aceptación:**
  - [ ] La guía está disponible de forma accesible dentro del modal del importador inteligente.
  - [ ] Los formatos y límites descritos coinciden con las validaciones reales del motor de ingesta.
  - [ ] El usuario aprende a distinguir errores bloqueantes de advertencias no críticas.
  - [ ] Se explica el procedimiento de reanudación y corrección ante importaciones interrumpidas.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-334] [F38-Task10] [P1] Guía especializada para emisión y gestión de documentos oficiales con CUV
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Orientación en emisión documental y validez jurídica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/teacher.js`
  - Dashboard: `teacher-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La emisión de constancias, certificados y reportes oficiales con Código Único de Verificación (CUV) genera documentos legales con validez pública. Si el usuario no comprende los requisitos previos o intenta modificar un documento ya emitido, se generan inconsistencias documentales y riesgos de anulación.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-DOCUMENT-CUV`):*
     - *Paso 1: Preparación:* Selección de plantilla oficial, datos del estudiante, período y validación de solvencia o requisitos académicos.
     - *Paso 2: Previsualización:* Revisión del borrador en pantalla antes del estampado definitivo.
     - *Paso 3: Emisión Oficial con CUV:* Explicar qué representa el CUV, la generación del correlativo anual y la inmutabilidad del registro en `DocumentosEscolaresEmitidos`.
     - *Paso 4: Verificación Pública y Descarga:* Explicar cómo terceros pueden consultar la autenticidad del documento mediante el portal de verificación CUV con código QR o identificador.
     - *Paso 5: Correcciones y Reemisiones:* Aclarar que un documento oficial emitido no se edita directamente; se debe anular con motivo registrado y emitir un nuevo correlativo.
- **Criterios de Aceptación:**
  - [ ] La guía acompaña el proceso de emisión documental explicando las condiciones indispensables para emitir.
  - [ ] Se advierte claramente sobre la inmutabilidad del CUV y el procedimiento de reemisión.
  - [ ] Solo los roles autorizados (Secretaría, Dirección) tienen acceso a visualizar esta guía.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

---
---
### [TASK-335] [F39-Task08] [P1] Implementación de procesamiento OCR para documentos escaneados
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Extracción de texto e indexación en imágenes/PDF raster)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `extractDocumentMetadataFromOCR`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** 4.1.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.1), Matriz CAR-F39-13 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos PDF escaneados e imágenes de actas históricas no contienen texto seleccionable, impidiendo la búsqueda por contenido, la indexación documental y la extracción automática de datos hacia los expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y servicio OCR en español:*
     - Identificar automáticamente PDFs escaneados y páginas con imágenes rasterizadas que requieran OCR.
     - Implementar servicio de reconocimiento óptico de caracteres para español que procese múltiples páginas, detecte bloques de texto, párrafos y tablas.
     - Mantener la relación biunívoca entre el texto extraído y su página de origen, aplicando correcciones de orientación y rotación.
  2. *Extracción de campos y revisión humana:*
     - Detectar entidades clave: nombres, identidades, fechas, números de acta y notas.
     - Mostrar el texto extraído junto a la imagen original resaltando niveles de confianza (baja confianza en ámbar).
     - No convertir datos de OCR en registros oficiales sin validación humana.
     - Indexar el texto reconocido para habilitar búsquedas documentales por contenido respetando permisos.
- **Criterios de Aceptación:**
  - [ ] Procesa PDFs escaneados reconociendo texto impreso en español sin alterar la imagen original.
  - [ ] Muestra el texto extraído en paralelo al documento original permitiendo correcciones manuales.
  - [ ] La información extraída por OCR no genera registros oficiales sin validación y aprobación humana.
  - [ ] El texto reconocido queda indexado permitiendo localizar el documento mediante búsquedas por contenido.
- **Dependencias:** F39-Task03, F39-Task05, F39-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-336] [F39-Task09] [P1] Implementación de conversión estructural de documentos Word a plantillas institucionales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 9 (Conversión de formatos DOCX a plantillas reutilizables)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`convertWordDocumentToTemplate`, `configureSchoolDocumentTemplate`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** 3.7.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.7) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma dispone de un editor visual para PDFs, pero no puede procesar documentos Word (.docx) tradicionales para extraer su estructura de tablas y campos variables, obligando al personal a rediseñar formatos desde cero.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis estructural de archivos DOCX:*
     - Analizar la estructura interna de archivos Word: párrafos, tablas, celdas, bordes, encabezados, controles de contenido e imágenes incrustadas.
     - Detectar posibles campos variables (nombre del estudiante, identidad, grado, fecha, firma) diferenciándolos del texto fijo.
  2. *Conversión asistida a plantilla CUV:*
     - Presentar vista previa de la estructura identificada con los campos detectados.
     - Permitir al usuario confirmar campos, ajustar etiquetas, definir tipos de datos y obligatoriedad.
     - Generar plantillas compatibles con el emisor institucional de documentos con Código Único de Verificación (CUV).
     - Conservar el archivo DOCX original intacto en la carpeta de custodia.
- **Criterios de Aceptación:**
  - [ ] Importar un archivo DOCX identificando tablas y campos variables de formulario.
  - [ ] Permite ajustar y corregir manualmente los campos propuestos antes de generar la plantilla.
  - [ ] Genera una plantilla funcional utilizable para emitir documentos con código CUV.
  - [ ] El documento Word original permanece inalterado en almacenamiento.
- **Dependencias:** F39-Task03, F39-Task05, F39-Task10.
- **Estado:** [ ] Pendiente

---
---
### [TASK-337] [F39-Task10] [P1] Optimización del catálogo institucional de documentos, plantillas y formatos oficiales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Gobernanza del catálogo de plantillas y control de vigencias)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`configureSchoolDocumentTemplate`, `getSchoolDocumentTemplates`, `deprecateDocumentTemplate`)
  - Hoja de Cálculo: `PlantillasEscolares`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** 3.9.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.9) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El catálogo `PlantillasEscolares` está operativo, pero carece de un control estricto de vigencias temporales, estados de aprobación formal y trazabilidad de plantillas sustituidas, arriesgando que formatos vencidos o no autorizados se utilicen para emitir certificados oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Organización y control de versiones y vigencias:*
     - Organizar formatos por departamento, área, tipo documental, vigencia y nivel de acceso.
     - Ciclo de vida con estados: `Borrador`, `En_Revision`, `Aprobada`, `Publicada`, `Suspendida`, `Vencida`, `Archivada`.
     - Establecer fechas de entrada en vigor y fechas de vencimiento; impedir la emisión automática con plantillas vencidas o suspendidas.
     - Conservar la relación histórica entre los documentos emitidos y la versión exacta de plantilla utilizada al momento de la emisión.
  2. *Flujo de aprobación:*
     - Exigir aprobación formal de revisores asignados por departamento antes de publicar una plantilla como formato oficial.
- **Criterios de Aceptación:**
  - [ ] Permite crear nuevas versiones de plantillas manteniendo las versiones anteriores como históricas.
  - [ ] Bloquea la emisión de documentos utilizando plantillas vencidas o no aprobadas.
  - [ ] Todo documento emitido permite consultar la versión exacta de plantilla con la que fue generado.
  - [ ] La verificación de documentos previamente emitidos mediante CUV permanece inalterada.
- **Dependencias:** F39-Task09, componentes existentes de emisión CUV.
- **Estado:** [ ] Pendiente

---
---
### [TASK-338] [F39-Task11] [P1] Implementación del asistente inteligente para generar formularios desde documentos existentes
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 11 (Generación guiada de formularios digitales)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`proposeDigitalFormFromDocument`, `saveInstitutionalForm`)
  - `teacher-dashboard.html`, `js/teacher.js`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** 3.8.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.8) y Matriz CAR-F39-08.
- **Problema Detectado y Riesgos:**
  Los formularios institucionales dinámicos se definen manualmente mediante complejas estructuras JSON. No existe un asistente que analice formatos tradicionales (PDF, Word, imágenes) y proponga formularios web interactivos, ralentizando la transición digital de trámites escolares.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis y propuesta automática de campos:*
     - Analizar documentos de origen (DOCX, PDF vectorial o escaneado con OCR, imágenes) y detectar etiquetas, campos de texto, números, fechas, casillas, selecciones y firmas.
     - Generar propuesta estructurada en `FormulariosInstitucionales`: nombre, descripción, departamento, secciones y campos tipificados.
     - Sugerir vinculación automática con datos ya existentes en la plataforma (nombre, identidad, grado) para evitar capturas redundantes.
  2. *Editor visual y aprobación obligatoria:*
     - Editor interactivo para reordenar secciones, personalizar etiquetas, tipos de datos y validaciones.
     - La generación asistida siempre produce un `Borrador`; se prohíbe la publicación automática sin revisión y aprobación formal humana.
- **Criterios de Aceptación:**
  - [ ] Analiza un formulario tradicional proponiendo una estructura digital editable de campos.
  - [ ] Vincula campos con expedientes institucionales existentes evitando pedir datos ya conocidos.
  - [ ] El formulario solo se publica tras aprobación de Dirección/Secretaría conservando el documento de origen.
- **Dependencias:** F39-Task08, F39-Task09, F39-Task10.
- **Estado:** [ ] Pendiente

---
---
### [TASK-339] [F39-Task12] [P1] Implementación de detección inteligente de documentos similares y duplicados potenciales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 12 (Detección de similitud difusa y documentos re-escaneados)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`detectDocumentSimilarity`, `getSimilarDocumentCandidates`)
  - Hoja de Cálculo: `RevisionDuplicadosDocumentales`
- **Subcapacidades Relacionadas:** 3.4.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.4) y Matriz CAR-F39-04.
- **Problema Detectado y Riesgos:**
  SHA-256 detecta únicamente duplicados binarios exactos. Documentos escaneados nuevamente con diferente resolución, copias con nombres ligeramente distintos o archivos con pequeñas variaciones de formato pasan desapercibidos, acumulando duplicaciones en los expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Algoritmo de similitud documental:*
     - Comparar texto extraído normalizado (sin espacios extras ni tildes), identificadores institucionales, fechas, nombres y metadatos clave.
     - Clasificar en: duplicado exacto (hash idéntico), duplicado probable (mismos datos clave y texto similar), documento relacionado (mismo expediente/trámite) y documento diferente.
  2. *Bandeja de revisión comparativa:*
     - Mostrar documentos candidatos lado a lado resaltando datos coincidentes y diferencias.
     - Permitir confirmar duplicidad, conservar ambos documentos vinculados o descartar la coincidencia. Prohibir la eliminación o fusión automática sin intervención humana.
- **Criterios de Aceptación:**
