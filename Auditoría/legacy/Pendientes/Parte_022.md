     - Controlar ajuste de texto y tamaño de celdas evitando que excedan los márgenes de impresión.
     - Permitir que las tablas continúen entre páginas controlando el comportamiento de sus filas (evitar cortes a mitad de renglón).
     - Permitir marcar filas de encabezado para que se repitan en páginas posteriores.
  5. *Imágenes y elementos insertables:*
     - Insertar imágenes desde archivos o recursos institucionales autorizados.
     - Modificar tamaño, proporción, alineación y posición relativa.
     - Controlar el ajuste del texto alrededor de las imágenes (en línea, cuadrado, detrás/delante del texto).
     - Insertar logotipos, sellos, líneas divisoras, formas y otros elementos gráficos.
     - Permitir insertar enlaces e identificativos institucionales, asegurando que las imágenes embebidas no desaparezcan al exportar o trasladar el documento.
  6. *Compatibilidad y coexistencia:*
     - Separar el contenido, los estilos y la configuración de página para permitir su reutilización.
     - Representación de página visual que se aproxime fielmente al resultado final de impresión.
     - Conservar la compatibilidad con el editor PDF Overlay, que debe continuar disponible para trabajar sobre documentos preimpresos.
- **Criterios de Aceptación:**
  - [ ] Se puede crear, editar, guardar, cerrar y volver a abrir un documento sin perder su contenido ni formato.
  - [ ] Las operaciones de deshacer y rehacer funcionan sobre las acciones principales.
  - [ ] Se pueden insertar y modificar tablas con celdas combinadas.
  - [ ] Los saltos de página, encabezados, pies y numeración se conservan en el PDF.
  - [ ] La vista previa y el archivo exportado mantienen una distribución coherente.
  - [ ] Los documentos extensos no producen bloqueos, pérdida de contenido ni degradación inaceptable del editor.
  - [ ] El editor PDF Overlay sigue funcionando de forma independiente y compatible con el nuevo editor.
- **Estado:** [ ] Pendiente

---
---
### [TASK-092] [F31-T02] [P0] Motor de Maquetación, Paginación y Fidelidad de Impresión
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`renderPaginatedDocumentHtml`, `validateDocumentLayoutPrintability`)
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F31-02, F31-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-02, F31-10) y Backlog de Implementación F31-T02.
- **Problema o Carencia:**
  La generación PDF ya produce documentos de varias páginas y supera pruebas básicas de impresión. Sin embargo, se requiere ampliar la maquetación para asegurar que el motor conserve fielmente diseños complejos elaborados con el editor enriquecido o importados desde DOCX/PDF, evitando cortes inadecuados de tablas o imágenes desplazadas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Fidelidad de representación física:*
     - Representación de páginas que respete estrictamente los límites físicos del papel (A4, Carta, Oficio).
     - Correspondencia milimétrica entre las dimensiones del editor y las dimensiones del PDF generado.
     - Control estricto de saltos automáticos y manuales de página.
  2. *Prevención de desbordamientos y cortes:*
     - Evitar encabezados y pies superpuestos al contenido.
     - Evitar que párrafos, títulos o filas de tablas queden divididos de manera inadecuada (control de líneas viudas y huérfanas).
     - Permitir controlar si un párrafo debe mantenerse junto al siguiente (`keep_with_next`).
     - Mantener encabezados de tabla al continuar una tabla en otra página.
     - Controlar imágenes para que no se desplacen, deformen o invadan márgenes.
  3. *Secciones y tipografías:*
     - Soportar documentos con orientación (vertical/horizontal) y márgenes diferentes por sección.
     - Diferenciar encabezados y pies de primera página, páginas pares e impares.
     - Gestión de fuentes instaladas, fuentes web incorporadas y sustituciones tipográficas controladas.
     - Evitar cortes de texto, caracteres sustituidos, elementos invisibles y páginas vacías inesperadas.
     - Mantener enlaces, numeración, tablas y elementos gráficos durante la exportación.
  4. *Herramientas de validación:*
     - Validaciones previas a la exportación para detectar desbordamientos y advertir al usuario.
     - Vista previa de impresión con navegación fluida entre páginas antes de emitir.
- **Criterios de Aceptación:**
  - [ ] Se generan documentos de varias páginas con tablas extensas, imágenes y encabezados diferenciados.
  - [ ] No se pierden filas, párrafos, imágenes ni elementos por desbordamientos.
  - [ ] Los encabezados de tablas se repiten cuando se configura esa opción.
  - [ ] Los márgenes y tamaños de papel coinciden con la configuración seleccionada.
  - [ ] La vista previa permite detectar los mismos problemas que aparecerían en el PDF.
  - [ ] Se comprueba el resultado en documentos de distintas extensiones y complejidades.
  - [ ] Se verifica la impresión desde navegadores de escritorio y dispositivos móviles compatibles.
- **Estado:** [ ] Pendiente

---
---
### [TASK-093] [F31-T03] [P0] Importación Avanzada de Documentos DOCX (Word 2013-2017+)
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDocxDocumentBinary`, `parseOpenXmlDocumentStructure`)
  - `js/teacher.js`
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-08) y Backlog de Implementación F31-T03.
- **Problema o Carencia:**
  La importación actual permite recuperar contenido textual y generar borradores HTML, pero no reconstruye de forma suficiente la estructura interna de documentos DOCX. Esto limita la reutilización de documentos institucionales elaborados previamente en procesadores de texto Word (2013, 2016 y 2017).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Compatibilidad OpenXML completa:*
     - Importar archivos DOCX generados por Word 2013, 2016 y 2017, así como versiones posteriores.
     - Reconocer las estructuras OpenXML correspondientes y advertir formatos binarios antiguos no soportados (.doc de Word 97-2003).
     - No presentar un archivo como totalmente compatible cuando solo se haya recuperado su texto.
  2. *Elementos que deben recuperarse y mapearse:*
     - Texto y estructura de párrafos, tipografías, tamaños, colores y estilos.
     - Títulos y jerarquías de encabezados (H1, H2, H3).
     - Alineación, interlineado, sangrías y listas multinivel.
     - Tablas con bordes, dimensiones relativas, alineación y celdas combinadas o anidadas.
     - Imágenes incrustadas, extrayéndolas como adjuntos y preservando su posición relativa y proporciones.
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
