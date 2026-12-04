     - Encabezados, pies de página, numeración de páginas y listas.
     - Márgenes, orientación, tamaño de papel, saltos de página y de sección.
     - Hipervínculos, notas al pie y marcadores que puedan convertirse en variables dinámicas.
  3. *Conversión, revisión y seguridad:*
     - Convertir el DOCX en un borrador editable en el diseñador sin alterar el archivo original.
     - Informe de importación detallando elementos conservados, transformados, omitidos o sustituidos.
     - Permitir corregir manualmente los elementos cuya conversión no sea exacta antes de guardar.
     - Prohibición estricta de ejecución de macros, scripts VBA o contenidos activos procedentes de los archivos importados.
- **Criterios de Aceptación:**
  - [ ] Se importan documentos de prueba creados con Word 2013, 2016 y 2017.
  - [ ] Se conservan textos, estilos, tablas, imágenes, encabezados y configuración de página en los casos compatibles.
  - [ ] Las tablas anidadas y las celdas combinadas se recuperan correctamente cuando estén soportadas.
  - [ ] Se identifican los elementos no compatibles y no se descartan silenciosamente.
  - [ ] El documento original permanece intacto en Google Drive.
  - [ ] Se comparan visualmente el original y el resultado importado mediante un conjunto de documentos representativos.
  - [ ] La importación de un archivo inválido, incompleto o manipulado no bloquea el sistema ni compromete otros documentos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-094] [F31-T04] [P0] Importación Avanzada de PDF y Reutilización de Documentos Preimpresos
- **Orden de Ejecución:** 4
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `js/teacher.js` (`openPdfOverlayEditor`, `renderPdfPage`, `savePdfOverlayTemplate`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-09, F31-02.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-09) y Backlog de Implementación F31-T04.
- **Problema o Carencia:**
  El editor PDF Overlay permite visualizar documentos y posicionar campos superpuestos. Sin embargo, visualizar un PDF y superponer campos no equivale a interpretar, editar o reutilizar toda su estructura documental ni diferenciar entre PDFs vectoriales nativos y documentos escaneados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Análisis e importación de archivos PDF:*
     - Importar PDF digitales con texto seleccionable y PDF escaneados compuestos por imágenes de mapa de bits.
     - Identificar si cada página contiene texto vectorial, imágenes o combinación de ambos.
     - Conservar el archivo PDF original como fuente inalterable de referencia en Google Drive.
     - Mantener el orden, tamaño, orientación y rotación de las páginas importadas.
     - Reconocer, cuando sea técnicamente viable, formularios PDF interactivos existentes (AcroForms) y sus campos.
  2. *Reutilización de documentos preimpresos:*
     - Trabajar sobre el PDF original como fondo fijo inalterable y colocar campos dinámicos superpuestos encima.
     - Definir el tipo de documento: formulario rellenable, documento de emisión oficial o plantilla de impresión.
     - Incorporar OCR cuando exista una capacidad técnicamente disponible para recuperar texto de documentos escaneados, diferenciando con claridad el texto reconocido por OCR del texto vectorial original.
     - Herramientas de alineación, ajuste magnético a rejilla, selección múltiple y posicionamiento milimétrico de campos superpuestos.
     - Seleccionar páginas específicas para aplicar campos dinámicos.
     - Mantener la alineación de los campos con el documento base en diferentes tamaños de pantalla y durante la exportación final a PDF.
- **Criterios de Aceptación:**
  - [ ] Se importan PDF digitales y escaneados de varias páginas conservando orientación y dimensiones originales.
  - [ ] Los campos superpuestos mantienen su posición milimétrica exacta al generar el PDF final.
  - [ ] El sistema no presenta un PDF escaneado como si su texto fuera editable cuando no se ha aplicado OCR.
  - [ ] El documento fuente no se altera en el almacenamiento.
  - [ ] La descarga final conserva el fondo original y los campos dinámicos agregados.
  - [ ] El editor Overlay continúa siendo plenamente funcional en navegadores y dispositivos compatibles.
- **Estado:** [ ] Pendiente

---
---
### [TASK-095] [F31-T05] [P0] Sistema de Campos Dinámicos, Variables Institucionales y Secciones Repetibles
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`renderDynamicDocumentTemplate`, `evaluateTemplateLoopingSections`)
  - `backend/academic-service/Code.gs`
  - Hoja: `CatalogoVariablesDocumentales`
- **Subcapacidades Relacionadas:** F31-06, F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-06) y Backlog de Implementación F31-T05.
- **Problema o Carencia:**
  El catálogo actual permite insertar variables individuales escalares relacionadas con estudiantes, institución, trámites y documentos. No obstante, no ofrece una solución completa para representar colecciones de datos de longitud variable dentro de una plantilla, como asignaturas, calificaciones, responsables, conceptos de cobro o registros de asistencia.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Catálogo centralizado de variables dinámicas:*
     - Mantener catálogo clasificado por entidad y departamento (Estudiante, Familia, Personal, Académico, Financiero, Administrativo).
     - Nombre legible, descripción, tipo de dato, origen y perfiles autorizados para su uso.
     - Diferenciar campos individuales, campos calculados y colecciones iterables.
     - Incorporar nuevas fuentes institucionales sin necesidad de modificar individualmente cada plantilla.
  2. *Secciones repetibles (Looping Tags):*
     - Bloques de iteración: `{{#each asignaturas}}...{{/each}}`, `{{#each cargos}}...{{/each}}`, `{{#each abonos}}...{{/each}}`.
     - Tablas dinámicas con filas generadas automáticamente según los registros reales del alumno o trámite.
     - Definir encabezados, filas de detalle y filas de totales/subtotales calculados.
     - Configuración de comportamiento cuando la colección está vacía (`TEXTO_VACIO`, `OCULTAR_TABLA`, `ADVERTENCIA_BLOQUEANTE`).
     - Filtros y ordenamientos autorizados sobre los elementos de la colección.
     - Anidamiento de estructuras repetibles controlado y predecible.
  3. *Ejemplos y fuentes cubiertas:*
     - Boletines y cuadros de notas con asignaturas, períodos, calificaciones ponderadas y observaciones.
     - Estados de cuenta con conceptos, cargos arancelarios, abonos, descuentos y saldos.
     - Constancias con múltiples responsables, tutores o participantes.
     - Informes de asistencia acumulada e incidencias disciplinarias.
     - Documentos administrativos con inventario de bienes o insumos despachados.
  4. *Resolución segura y preservación de valores:*
     - Resolver únicamente variables autorizadas para el usuario y contexto mediante validación estricta en servidor.
     - Formatos configurables para fechas (`formatDate`), cantidades, moneda hondureña (`formatCurrency:"HNL"`) y conversión de números a letras (`numberToWords`).
     - Evitar que datos ingresados por usuarios se interpreten como código ejecutable.
     - Capturar instantánea inmutable de los datos utilizados al momento de generar el documento oficial, asegurando que cambios posteriores en expedientes, notas o cobros no alteren documentos históricos emitidos.
- **Criterios de Aceptación:**
  - [ ] Las variables escalares existentes continúan funcionando con compatibilidad retrospectiva total.
  - [ ] Una plantilla puede generar tablas con cantidades diferentes de filas según los registros de la base de datos.
  - [ ] Las colecciones vacías, incompletas o con valores nulos se procesan según su configuración.
  - [ ] Los cálculos y totales coinciden con los datos de origen de las hojas transaccionales.
  - [ ] Los datos no autorizados no pueden recuperarse mediante manipulación de variables o peticiones directas.
  - [ ] Los documentos generados conservan una instantánea de los valores utilizados al emitir.
  - [ ] Los cambios posteriores en expedientes, notas o pagos no modifican documentos emitidos anteriormente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-096] [F31-T06] [P0] Generación Masiva de Documentos y Procesamiento Resiliente por Lotes
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateBulkSchoolDocumentsBatch`, `downloadDocumentPackageZip`, `resumeBulkGenerationProcess`)
  - Hoja: `DocumentosEscolaresEmitidos`, `LotesGeneracionDocumental`
- **Subcapacidades Relacionadas:** F31-07, F31-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-07) y Backlog de Implementación F31-T06.
- **Problema o Carencia:**
  La generación individual y por lotes está contemplada en el motor actual, pero se requiere una solución operativa completa para emitir documentos de grupos, grados, secciones o conjuntos de usuarios sin depender de una ejecución sincrónica prolongada que pueda agotar las cuotas o tiempos máximos de Google Apps Script.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Selección y previsualización de destinatarios:*
     - Seleccionar grupos mediante filtros autorizados: grado, sección, nivel, departamento o lote de expedientes.
     - Mostrar el número exacto de destinatarios antes de iniciar el procesamiento.
     - Seleccionar la plantilla y verificar que corresponde a una versión publicada y aprobada.
     - Previsualizar una muestra aleatoria antes de lanzar la generación masiva completa.
  2. *Procesamiento resiliente en bloques:*
     - Ejecución segmentada en bloques (ej. 10 a 15 documentos por bloque) con persistencia de estado intermedio en `LotesGeneracionDocumental`.
     - Mostrar barra de progreso en tiempo real identificando documentos exitosos, fallidos y pendientes.
     - Concurrencia atómica con `LockService` garantizando numeración correlativa secuencial y CUV único sin colisiones.
     - Los fallos individuales en un registro no invalidan ni detienen el resto del lote.
  3. *Reanudación, descarga consolidada y auditoría:*
     - Capacidad de reanudar un lote interrumpido procesando únicamente los elementos pendientes, sin regenerar ni duplicar correlativos de documentos ya emitidos.
     - Generación de paquete ZIP descargable conteniendo todos los archivos PDF emitidos con nomenclatura de archivo estandarizada.
     - Registro de auditoría completo: usuario que inició, fecha, plantilla, versión, destinatarios y resultado.
     - Políticas de expiración y limpieza automática de archivos temporales en Drive.
- **Criterios de Aceptación:**
  - [ ] Se generan documentos para grupos con diferentes cantidades de destinatarios sin exceder tiempos de ejecución de Apps Script.
  - [ ] Cada documento contiene los datos del destinatario correcto.
  - [ ] El progreso refleja los resultados reales y los fallos individuales no abortan el lote completo.
  - [ ] Los reintentos no duplican documentos ni correlativos institucionales.
  - [ ] El paquete ZIP contiene todos los documentos exitosos organizados con nombres legibles.
  - [ ] Se puede consultar el historial del proceso y verificar los límites reales antes de configurar tamaños de lote.
- **Estado:** [ ] Pendiente

---
---
### [TASK-097] BLOQUE 1. INTEGRIDAD DOCUMENTAL Y PRECISIÓN DE GENERACIÓN (P0)

---
### [TASK-098] [F32-Task01] [P0] Motor de Estampado Binario y Aplanado de Campos sobre el PDF Original
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`stampOverlayFieldsOnPdfBinary`, `generateFlattenedSchoolDocumentPdf`, `verifySchoolDocumentByCUV`)
  - `js/teacher.js`
  - Hoja: `DocumentosEscolaresEmitidos`, `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F32-09, F32-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (10), Sección G y Backlog F32-Task01.
- **Problema Detectado y Riesgos:**
  La plataforma conserva las coordenadas relativas de los campos y registra emisiones oficiales con correlativo y CUV. Sin embargo, la generación documental todavía depende principalmente de la conversión de HTML a PDF. No está consolidada la incorporación directa de los valores sobre el archivo PDF binario original, impidiendo garantizar que los documentos generados conserven exactamente el diseño, dimensiones y geometría del documento preimpreso.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Motor de composición y estampado binario:*
     - Abrir el archivo binario original del PDF y agregar contenido sobre sus páginas sin reconstruirlas mediante HTML.
     - Recuperar la configuración de `overlayFields` y asociar cada valor capturado con su campo correspondiente.
     - Convertir coordenadas normalizadas en coordenadas reales del documento: posición horizontal ($X$), vertical ($Y$), ancho ($W$) y alto ($H$).
     - Considerar dimensiones reales de cada página, su orientación y rotación, así como los límites de cuadros de página PDF (`MediaBox`, `CropBox` y `BleedBox`).
     - Resolver matemáticamente la diferencia entre el origen de coordenadas de la interfaz (esquina superior izquierda, eje Y hacia abajo) y el formato PDF (esquina inferior izquierda, eje Y hacia arriba):
       $$X_{pdf} = xRatio 	imes Ancho_{pagina}, \quad Y_{pdf} = Alto_{pagina} - (yRatio + hRatio) 	imes Alto_{pagina}$$
     - Aplicar los valores capturados exactamente sobre la página correspondiente manteniendo intactos elementos gráficos, textos, imágenes, fondos, sellos, membretes, logotipos, tablas y líneas del documento original.
  2. *Tipos de campos procesados y modalidades de emisión:*
     - Estampar: texto plano, texto multilínea, fechas, casillas marcadas, selecciones, firmas manuscritas digitalizadas, imágenes y códigos QR.
     - Modalidad interactiva vs aplanada: permitir emitir PDF interactivo con campos rellenables activos o PDF aplanado (*flattened*) donde los valores quedan incrustados visualmente al contenido sin controles editables. En caso de discrepancia en requerimientos, habilitar parámetro configurable en la plantilla (`MODO_EMISION_PDF`: `APLANADO_INMUTABLE` vs `INTERACTIVO_RELLENABLE`).
     - Configurar fuentes tipográficas, tamaños, alineación, colores y ajuste de texto.
  3. *Trazabilidad, CUV y atomicidad:*
     - Incorporar el CUV (`CUV-YYYY-XXXXXX`) y el número correlativo anual (`YYYY-XXXXXX`) en el pie o encabezado sin alterar la integridad del documento base.
     - Generar el hash criptográfico SHA-256 del documento final una vez completadas todas las operaciones de estampado.
     - Bloqueo de concurrencia atómico mediante `LockService.getScriptLock()` para impedir colisiones o folios duplicados.
     - Si la operación falla, rechazar la transacción y no registrar como emitido un documento incompleto o corrupto.
- **Criterios de Aceptación:**
  - [ ] Genera documentos a partir de PDFs de una página y multipágina verticales y horizontales conservando el 100% del fondo original.
  - [ ] Los valores aparecen exactamente en las coordenadas configuradas sin desplazamiento geométrico perceptible.
  - [ ] Se verifica en Adobe Acrobat Reader, Foxit y lectores web independientes que los campos aplanados no son editables.
  - [ ] La modalidad interactiva conserva los campos activos cuando así se configure.
  - [ ] El CUV y correlativo identifican unívocamente el documento emitido y su hash coincide en la base de datos.
  - [ ] Los reintentos de red no producen documentos duplicados con folios inconsistentes.
- **Estado:** [ ] Pendiente

---
---
