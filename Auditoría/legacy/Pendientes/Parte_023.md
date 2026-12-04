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
### [TASK-099] [F32-Task02] [P0] Sistema de Coordenadas de Precisión, Entradas Numéricas y Rejilla Magnética
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `teacher-dashboard.html` (`#field-props-form`)
  - `js/teacher.js` (`updateFieldPropsPanel`, `applyFieldCoordInputs`, `toggleGridSnapping`)
- **Subcapacidades Relacionadas:** F32-03, F32-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (4), Sección G y Backlog F32-Task02.
- **Problema Detectado y Riesgos:**
  El editor utiliza `xRatio`, `yRatio`, `wRatio` y `hRatio`, lo que mantiene la posición relativa al variar el zoom. Sin embargo, la colocación depende exclusivamente del mouse y los valores de posición solo se leen como texto informativo, sin permitir entradas numéricas de precisión ni rejilla magnética para alinear casillas contiguas en formularios densos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Entradas numéricas bidireccionales de coordenadas:*
     - Entradas numéricas editables en el panel de propiedades para: X, Y, Ancho y Alto.
     - Permitir introducir y visualizar valores en porcentajes (`%`) y en unidades físicas reales: milímetros (`mm`) y puntos tipográficos PDF (`pt`).
     - Conversión automática bidireccional entre unidades sin pérdida de precisión ni redondeos acumulativos.
     - Permitir configurar el origen de referencia (esquina superior izquierda por defecto).
  2. *Rejilla visual y ajuste magnético (Snap to Grid):*
     - Rejilla visual superpuesta activable y desactivable con espaciado configurable (1%, 2%, 5% o medidas en mm).
     - Ajuste magnético de campos a: líneas de rejilla, bordes de página, bordes de otros campos y centros de elementos cercanos.
     - Guías dinámicas de alineación inteligente (*smart guides*) que se iluminan cuando dos o más campos comparten bordes o centros.
     - Restricción de campos dentro de los límites físicos de la página salvo excepción autorizada.
     - Mantener la precisión geométrica inalterada independientemente del nivel de zoom del visor.
- **Criterios de Aceptación:**
  - [ ] El usuario puede posicionar un campo introduciendo valores numéricos exactos en milímetros, puntos o porcentaje.
  - [ ] Al cambiar el nivel de zoom o rotación de página, la posición del campo permanece milimétricamente inalterada.
  - [ ] El ajuste magnético facilita alinear casillas adyacentes sin generar desplazamientos acumulativos al arrastrar.
  - [ ] Las coordenadas guardadas en la plantilla reproducen fielmente la misma posición al reabrir el editor y al generar el PDF.
- **Estado:** [ ] Pendiente

---
---
### [TASK-100] [F32-Task03] [P0] Motor Inteligente de Ajuste Tipográfico y Control de Desbordamiento (Auto-Shrink)
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `js/teacher.js` (`calculateAutoShrinkFontSize`)
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F32-05, F32-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (5, 11), Sección G y Backlog F32-Task03.
- **Problema Detectado y Riesgos:**
  Los textos extensos (nombres largos, motivos de excusas, observaciones pedagógicas) quedan truncados o desbordan la caja si las dimensiones son fijas, comprometiendo la legibilidad y validez oficial del certificado.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Ajuste tipográfico automático (Auto-Shrink):*
     - Reducción progresiva y controlada del tamaño de fuente cuando el texto no quepa en el ancho o alto disponible.
     - Configuración de tamaño preferido, tamaño máximo y tamaño mínimo admisible por campo (ej. mínimo 7 pt para garantizar legibilidad en impresión).
     - Cálculo de espacio ocupado mediante métricas tipográficas reales basadas en Canvas `measureText()` y fuentes PDF reales.
  2. *Políticas configurables de desbordamiento:*
     - Opciones disponibles por campo:
       - `REDUCCION_AUTOMATICA`: Reduce el tamaño de fuente hasta el límite mínimo configurado.
       - `AJUSTE_MULTILINEA`: Divide en líneas aprovechando el espacio vertical disponible.
       - `RESTRICCION_LONGITUD`: Limita caracteres impidiendo ingresar más texto del permitido.
       - `AMPLIACION_DINAMICA`: Expande el campo hacia abajo si no invade elementos contiguos.
       - `ADVERTENCIA_BLOQUEANTE`: Advierte durante la previsualización y bloquea la emisión si se pierde contenido.
  3. *Tratamiento de campos multilínea y caracteres especiales:*
     - Respetar saltos de línea explícitos (`
`) y espaciado entre renglones sin superponer caracteres.
     - Soporte completo de acentos, eñes y signos de puntuación en español bajo codificación UTF-8.
- **Criterios de Aceptación:**
  - [ ] Nombres extensos o compuestos se ajustan reduciendo la fuente sin perder apellidos ni truncar caracteres.
  - [ ] El tamaño de fuente respeta estrictamente el umbral mínimo configurado para impedir textos ilegibles.
  - [ ] Los campos multilínea realizan saltos de línea automáticos dentro de los márgenes de la caja sin desbordar el casillero preimpreso.
  - [ ] La previsualización en pantalla y el archivo PDF definitivo muestran exactamente el mismo tamaño y distribución de texto.
- **Estado:** [ ] Pendiente

---
---
### [TASK-101] BLOQUE 1. CAPTURA INTEGRAL, MODALIDADES Y BORRADORES (P0)

---
### [TASK-102] [F33-Task01] [P0] Motor de Modalidades de Trámite: Formulario en Línea, Descarga Vacía e Impresión Física
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getFormBlankTemplatePdf`, `registerPhysicalFormReception`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `FormulariosInstitucionales`, `SolicitudesTramites`, `DocumentosEstudiante`
- **Subcapacidades Relacionadas:** F33-01, F33-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-01, F33-03) y Plan de Implementación F33-Task01.
- **Problema Detectado y Riesgos:**
  La plataforma permite completar y enviar formularios digitalmente, pero las modalidades de descarga en blanco e impresión física no están completamente desarrolladas. La prueba de descarga del formulario vacío fue satisfactoria, pero la versión imprimible requiere ajustes de maquetación para asegurar espacios suficientes de escritura manual a tinta e instrucciones de presentación física en ventanilla escolar.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismo de presentación configurable por trámite:*
     - Completar y enviar en línea desde el portal web.
     - Descargar formulario vacío en PDF oficial.
     - Generar versión imprimible optimizada para diligenciamiento manual a tinta.
     - Registrar posteriormente la recepción física del formulario y sus anexos digitalizados en ventanilla.
     - Configuración por formulario: definir cuáles modalidades están habilitadas (`MODALIDADES_PERMITIDAS`: `SOLO_ONLINE`, `SOLO_FISICA`, `HIBRIDA_ONLINE_Y_FISICA`).
  2. *Generación de formulario vacío limpio:*
     - Generar el PDF vacío a partir de la definición vigente, sin respuestas de usuarios, datos personales ajenos, valores privados ni información de borradores.
  3. *Versión imprimible de alta fidelidad:*
     - Identidad visual institucional completa (encabezados, logotipos, membretes, títulos y advertencias legales).
     - Márgenes y áreas seguras de impresión con líneas continuas/punteadas y espacios amplios para escritura manual.
     - Casillas de verificación con dimensiones adecuadas para marcar con bolígrafo.
     - Campos de fecha, DNI/identidad, firmas y recuadro de observaciones.
     - Saltos de página controlados y numeración formal de páginas.
     - Contraste optimizado para legibilidad en impresión monocromática (blanco y negro).
  4. *Instrucciones y radicación de trámites físicos:*
     - Instrucciones de diligenciamiento impresas: secciones obligatorias, documentos requeridos y ventanilla de entrega.
     - Registrar la recepción física asociándola a un trámite existente o creando un expediente nuevo:
       - Tipo de trámite, persona que presenta, estudiante/titular relacionado, fecha y hora exacta, funcionario receptor, documentos entregados, observaciones iniciales y archivo escaneado/fotografiado adjunto.
     - Conservar inmutable la versión de la definición del formulario utilizada para generar el documento descargable o impreso.
- **Criterios de Aceptación:**
  - [ ] Generar un formulario vacío y comprobar que no incluya respuestas, datos ajenos ni información residual de borradores.
  - [ ] Imprimir formularios de una y varias páginas y verificar que no existan campos cortados, superpuestos o sin espacio para escribir.
  - [ ] Comprobar que la impresión en escala de grises conserve total legibilidad y nitidez.
  - [ ] Desactivar la modalidad física en un trámite y verificar que se oculten las opciones de descarga para impresión física.
