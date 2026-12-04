     - Permitir verificar retrospectivamente que el reporte exportado no ha sido adulterado.
- **Criterios de Aceptación:**
  - [ ] Generar un reporte por documento o periodo produce un archivo sellado con hash SHA-256.
  - [ ] Intentos de incluir documentos fuera del alcance del auditor son excluidos.
  - [ ] Modificar el PDF o CSV exportado hace fallar la verificación de autenticidad del reporte.
  - [ ] La emisión del reporte queda registrada en `ReportesAuditoriaEmitidos` con su firma.
- **Dependencias:** F40-Task06, F40-Task09, F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-351] [F40-Task21] [P1] Fortalecer la verificación de documentos oficiales mediante CUV e integridad del archivo (F40-23)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 21 (Autenticación documental integral con hash y correlativo)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateSchoolDocument`, `verifySchoolDocumentByCUV`)
  - Hoja de Cálculo: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F40-07, F40-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-07, F40-09), D (E2E-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El CUV valida metadatos pero no comprueba que el PDF presentado sea exactamente el binario emitido. Si alguien sustituye el PDF en Drive con el mismo nombre y correlativo, la consulta CUV puede dar falso positivo de autenticidad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asociación de huella SHA-256 al registro CUV:*
     - Conservar la relación probada: Plantilla, Versión, Entidad, Correlativo anual, CUV y Documento emitido.
     - Asociar obligatoriamente el hash SHA-256 del PDF final generado en la columna correspondiente de `DocumentosEscolaresEmitidos`.
  2. *Verificación binaria pública y estados ampliados:*
     - Permitir que la verificación CUV acepte opcionalmente el archivo para cotejar su hash actual.
     - Estados de respuesta: CUV válido y archivo íntegro, CUV válido pero archivo no disponible, CUV válido pero hash discrepante, CUV inexistente o inválido, Documento revocado o anulado formalmente.
     - No exponer datos personales innecesarios en la consulta pública ni dar acceso a expedientes vinculados.
     - Preservar intactos los registros históricos originales al emitir correcciones.
- **Criterios de Aceptación:**
  - [ ] Generar un documento oficial asocia el correlativo anual, CUV y el hash SHA-256 del PDF.
  - [ ] Cotejar el CUV y el archivo original devuelve resultado válido e íntegro.
  - [ ] Modificar el PDF manteniendo el CUV devuelve alerta de hash discrepante.
  - [ ] Documentos anulados reflejan claramente su condición de no vigencia.
- **Dependencias:** F40-Task06, F40-Task10.

- **Ampliación C1.32 / FASE2-04 (2026-11-05):** `verifySchoolDocumentByCUV` está incluido en `PUBLIC_ACTIONS` (línea 218), por lo que `validateRolePermission` lo autoriza sin token. El handler (15151-15235) devuelve públicamente `datosJSON`, `targetEntityId`, `solicitanteUserId`, `driveFileId`, `driveUrl`, observaciones y hash; cuando hay firmas también expone `firmanteId`, `tokenVerificacion`, `ipOrigen` y `signatureHash`. La consulta debe revelar solo un resumen probatorio mínimo, no el expediente ni datos personales/internos.
- **Estados:** al encontrar un CUV, el handler devuelve `status:"success"` sin comprobar `estadoDoc`; no distingue documento vigente, revocado, anulado o sustituido. No declarar válido un documento no vigente.
- **Revaluación de prioridad:** la exposición no autenticada de datos personales y metadatos de firmas puede tener impacto crítico; revisar la prioridad P1 de TASK-351 para tratamiento P0 antes de publicar el portal.
- **Criterios adicionales:** respuesta pública con campos permitidos explícitos (tipo documental, emisor, fecha y estado); nunca devolver `datosJSON`, IDs internos, URL/ID de Drive, tokens, IP ni metadatos de firmas; validar estado y unicidad del CUV; probar consultas anónimas, documentos vigentes/anulados/revocados, campos sensibles y códigos duplicados. Hash binario sigue en AUD-NG-059 y pruebas de colisión/concurrencia en AUD-NG-161; no duplicar.

- **Estado:** [ ] Pendiente

---
---
### [TASK-352] [F41-Task07] [P1] Normalización inteligente de encabezados y correspondencia de columnas
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 5 (Flexibilidad en la ingesta tabular y soporte multihoja)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `importDataWithColumnMapping`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `CatalogoSinonimosEncabezados`
- **Subcapacidades Relacionadas:** F41-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-01), E (E2E-41-01) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El importador depende de un diccionario simple y es sensible a posiciones o nombres fijos. Variaciones menores de acentos, mayúsculas, espacios o sinónimos comunes exigen mapeo manual repetitivo. Además, no se gestionan archivos con múltiples hojas ni encabezados desplazados tras filas introductorias.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Normalización ortográfica y sintáctica:*
     - Normalizar encabezados convirtiendo a minúsculas, eliminando tildes, espacios redundantes, guiones y signos de puntuación.
  2. *Diccionario institucional de equivalencias y similitud textual:*
     - Mantener catálogo de equivalencias (`CatalogoSinonimosEncabezados`) para vocabulario de Secretaría, Contabilidad y RRHH (`identidad` = `dni`, `identificacion`, `cedula`, `codigo_estudiante`).
     - Utilizar similitud difusa (Fuzzy Matching) para sugerir mapeos con grado de confianza visible.
     - Diferenciar coincidencias exactas, normalizadas y sugeridas; no asignar automáticamente columnas ambiguas ni asignar dos columnas al mismo campo destino.
  3. *Soporte multihoja y detección de filas de encabezado:*
     - Detectar todas las hojas del libro Excel y permitir seleccionar cuál importar con vista previa independiente.
     - Detectar la fila real de encabezados aunque existan títulos o filas introductorias vacías.
     - Permitir fijar manualmente la fila de encabezados si la detección automática es dudosa.
     - Identificar hojas vacías sin interrumpir el procesamiento de hojas válidas.
  4. *Plantillas de correspondencia reutilizables y previsualización:*
     - Guardar mapeos aprobados como plantillas de importación versionadas para reutilización futura.
     - Previsualización clara: columna original, campo destino, tipo de coincidencia, validación y muestra de datos.
     - Permitir transformaciones controladas antes de importar (normalización de fechas, limpieza de espacios, conversión numérica) sin modificar el archivo fuente.
- **Criterios de Aceptación:**
  - [ ] Encabezados con diferencias de acentos, mayúsculas o espacios se reconocen automáticamente.
  - [ ] Sinónimos institucionales aprobados se mapean sin intervención manual repetitiva.
  - [ ] Columnas desconocidas o ambiguas requieren confirmación y no sobreescriben campos destino.
  - [ ] Permite seleccionar e importar hojas específicas de libros Excel con múltiples hojas.
  - [ ] Archivos con filas introductorias antes de los encabezados se procesan correctamente.
  - [ ] La previsualización refleja exactamente los datos y transformaciones que se aplicarán.
- **Dependencias:** F41-Task02, validación de esquemas de importación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-353] [F41-Task05] [P1] Motor OCR para documentos escaneados con corrección asistida
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Reconocimiento óptico de caracteres y validación humana)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `saveVerifiedOCRData`)
  - `backend/accounting-service/Code.gs`
  - `js/teacher.js`, `teacher-dashboard.html`
  - Almacenamiento: Google Drive institucional
- **Subcapacidades Relacionadas:** F41-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-05), E (E2E-41-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existen funciones operativas de OCR en el backend. Los documentos PDF escaneados o fotografías de actas y certificados antiguos requieren transcripción manual obligatoria, limitando la digitalización masiva y generando cuellos de botella operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ingesta y reconocimiento óptico:*
     - Admitir PDFs escaneados e imágenes compatibles (JPG, PNG, TIFF) de una o varias páginas.
     - Validar tamaño, formato y legibilidad; detectar páginas en blanco, rotadas o con resolución deficiente.
     - Reconocer texto impreso en español (tildes, eñes, números, fechas y caracteres especiales).
     - Extraer bloques, líneas, palabras y coordenadas espaciales cuando el motor lo permita.
  2. *Extracción estructurada de entidades:*
     - Definir campos a extraer según el tipo documental (nombre, identidad, fecha, número de acta, notas).
     - Diferenciar valores detectados de valores confirmados; señalar campos dudosos o no reconocidos.
  3. *Interfaz comparativa de revisión humana:*
     - Mostrar el documento original escaneado a la izquierda y los campos extraídos a la derecha.
     - Resaltar en la imagen la ubicación del campo seleccionado para verificación inmediata.
     - Permitir al usuario corregir el texto, confirmar valores, marcar campos ilegibles o descartar el resultado.
     - Prohibir terminantemente que datos dudosos de OCR se asienten en la base de datos sin confirmación humana explícita.
  4. *Trazabilidad y resiliencia:*
     - Registrar usuario responsable, motor utilizado, fecha, texto bruto original y valores corregidos.
     - Procesar documentos extensos por páginas o bloques permitiendo reanudar trabajos interrumpidos.
- **Criterios de Aceptación:**
  - [ ] Un PDF escaneado sin texto vectorial es procesado extrayendo su contenido textual visible.
  - [ ] Documentos de varias páginas se procesan manteniendo la correspondencia página por página.
  - [ ] La interfaz comparativa resalta campos dudosos y permite su corrección manual antes de guardar.
  - [ ] La confirmación de datos queda formalmente asociada al usuario responsable en la bitácora.
  - [ ] El archivo escaneado original permanece intacto en custodia protegida en Google Drive.
  - [ ] Documentos ilegibles generan mensajes claros de error sin inventar datos ficticios.
- **Dependencias:** F41-Task06, almacenamiento documental y controles de seguridad de Fase 40.
- **Estado:** [ ] Pendiente

---
---
### [TASK-354] [F41-Task06] [P1] Conversión de PDF y DOCX a formularios digitales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Transformación de formatos tradicionales en formularios interactivos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`convertDocumentToInstitutionalForm`, `saveInstitutionalForm`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** F41-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-04), E (E2E-41-05) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma permite crear formularios dinámicos JSON manualmente mediante `saveInstitutionalForm`, pero carece de un conversor estructural para transformar documentos Word (DOCX) y PDF existentes en formularios web. Esto obliga a rediseñar desde cero trámites y solicitudes ya aprobados en papel.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Conversión estructural de DOCX:*
     - Interpretar párrafos, tablas, celdas y controles de contenido de Word.
     - Reconocer líneas de completar, casillas de verificación y tablas de datos.
     - Preservar encabezados, márgenes y saltos de página transformándolos en secciones de formulario digital.
  2. *Conversión de PDF (vectorial y escaneado):*
     - Identificar campos de formulario AcroForms existentes y texto seleccionable.
     - Permitir superponer campos editables sobre páginas PDF que sirvan como plantilla de fondo.
     - Derivar a OCR cuando el PDF sea una imagen escaneada pura.
  3. *Detección de campos y editor interactivo:*
     - Proponer tipos de campo: texto corto, texto largo, número, fecha, correo, DNI, selección única/múltiple, casilla, firma y adjunto.
     - La detección genera propuestas editables; el usuario puede agregar, mover, redimensionar o eliminar campos.
     - Definir validaciones, campos obligatorios y permisos de visualización/edición por rol.
  4. *Plantillas reutilizables y generación final:*
     - Guardar el formulario convertido como plantilla institucional versionada.
     - Permitir completar datos de prueba y exportar el documento final en PDF comprobando la fidelidad del diseño frente al original.
- **Criterios de Aceptación:**
  - [ ] Un archivo DOCX con tablas y controles de contenido se convierte en un formulario digital interactivo.
  - [ ] Un PDF digital se convierte en formulario conservando sus elementos visuales de referencia.
  - [ ] Los campos detectados automáticamente pueden editarse y reordenarse en el editor visual.
  - [ ] El formulario publicado valida campos obligatorios y genera un PDF final fiel al diseño original.
  - [ ] El documento original utilizado como base permanece inalterado en almacenamiento.
- **Dependencias:** F41-Task05, F41-Task07, F41-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-355] [F41-Task08] [P1] Calibración del renderizado PDF e impresión multiformato
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Fidelidad visual, precisión de coordenadas y soporte multiformato)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`previewSchoolDocument`, `generateSchoolDocument`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Motor de generación PDF en Google Apps Script
- **Subcapacidades Relacionadas:** F41-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-06), E (E2E-41-07) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El editor visual utiliza coordenadas porcentuales (`xRatio`, `yRatio`), pero la impresión final y la descarga presentan desalineaciones tipográficas y desplazamientos al utilizar formatos de página distintos a Carta, especialmente en formato A4 u Oficio, o al variar la escala de zoom en el navegador.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Sistema de coordenadas normalizado e independiente de zoom:*
     - Definir sistema de coordenadas absoluto basado en las dimensiones reales de página del PDF de fondo (puntos tipográficos estándar).
     - Garantizar conversión biunívoca exacta entre el editor visual en navegador, la vista previa y el motor de generación PDF.
     - Evitar que variaciones de resolución de pantalla o zoom del usuario alteren las coordenadas guardadas.
  2. *Soporte integral multiformato de página:*
     - Soportar con fidelidad: `Carta (Letter)`, `A4`, `Oficio (Legal)`, tanto en orientación vertical como horizontal.
     - Márgenes configurables e identificación automática del tamaño de página del documento base.
  3. *Control tipográfico y desbordamiento:*
     - Conservar fuente, tamaño, peso, interlineado y alineación. Incrustar fuentes tipográficas seguras para evitar sustituciones arbitrarias.
     - Detectar textos que excedan el área asignada; aplicar auto-ajuste de tamaño de letra o alertar antes de generar el documento.
     - Evitar que campos queden divididos o cortados entre saltos de página.
