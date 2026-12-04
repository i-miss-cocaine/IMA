       * Orden en el que se realizaron las firmas.
       * Dirección IP y demás evidencias técnicas proporcionadas.
       * Resultado final del proceso.
       * Token o código de verificación (CUV).
       * Identificador del proveedor de firma (cuando se utilice uno externo).
  2. Preservación del expediente probatorio:
     - El certificado debe permitir distinguir claramente entre una conformidad electrónica simple y una firma avanzada respaldada por un proveedor acreditado.
     - Vincular el certificado al documento y al expediente correspondiente.
     - Conservar el certificado como archivo independiente y relacionarlo con el PDF firmado (o como hoja anexa final del PDF).
     - Evitar que el certificado pueda editarse o regenerarse con datos diferentes a los registrados originalmente.
     - Incorporar verificación de integridad del certificado y del documento al que hace referencia.
- **Criterios de Aceptación:**
  - [ ] Una transacción completada genera su certificado automáticamente.
  - [ ] El certificado identifica a todos los firmantes y sus respectivas actuaciones.
  - [ ] Los datos coinciden con el historial real de la transacción.
  - [ ] El certificado identifica el hash del documento firmado.
  - [ ] El certificado puede descargarse y consultarse desde el expediente escolar.
  - [ ] Una modificación del documento no altera retroactivamente el certificado.
  - [ ] Las transacciones canceladas, rechazadas o vencidas no se presentan como firmas completadas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2201-2242; clave TASK-041; asignación única: Secretaria -->

---

<!-- ID: TASK-041 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-041] Integración con firma electrónica avanzada y proveedores de certificación (Decreto 149-2013)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección C (7), Sección E (F22-16) y Plan de Trabajo TAREA 22-04
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Cumplimiento normativo hondureño, contratos de matrícula vinculantes y convenios laborales docentes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Hoja `ConfiguracionFirmaAvanzada`
- **Dependencias Expuestas:** `F22-Task02`, `F22-Task03`, gestión documental, control de versiones, proveedores de certificación y revisión jurídica.
- **Descripción del Alcance:**
  La plataforma dispone de mecanismos de aceptación electrónica simple, pero no de una integración con un Prestador de Servicios de Certificación (PSC) que permita gestionar los casos que requieran firma electrónica avanzada bajo el marco legal de Honduras.
  Requerimientos Funcionales Detallados:
  1. Arquitectura de integración con proveedores de certificación:
     - Diseñar una arquitectura de integración con proveedores de firma electrónica y certificación compatibles con el marco normativo hondureño (Decreto Legislativo No. 149-2013 y Acuerdo Ejecutivo No. 41-2014).
     - Incorporar una capa de integración desacoplada del proveedor específico que permita configurar credenciales, endpoints, certificados y parámetros de cada proveedor de forma segura.
     - Permitir seleccionar el mecanismo de firma según la naturaleza del documento:
       * Aceptación electrónica simple.
       * Firma electrónica mediante proveedor externo.
       * Firma electrónica avanzada (con certificado X.509 v3 y sellado de tiempo cualificado), cuando corresponda.
  2. Gestión transaccional y validación:
     - Soportar: creación de solicitudes de firma, identificación y autenticación de firmantes, entrega del documento, recepción del resultado, recuperación del documento firmado, recepción y validación de certificados y consulta del estado de la transacción.
     - Verificar la autenticidad del resultado recibido y la integridad del documento.
     - Registrar el identificador de transacción proporcionado por el proveedor.
     - Gestionar fallos de comunicación, solicitudes pendientes, vencimientos, cancelaciones y reintentos sin generar firmas duplicadas.
     - No considerar una firma completada hasta recibir y verificar la confirmación correspondiente del proveedor.
  3. Consideraciones normativas hondureñas:
     - La plataforma no debe afirmar que una firma dibujada, un nombre escrito, un token o una casilla constituyen automáticamente una firma electrónica avanzada.
     - Los contratos de matrícula y laborales deben someterse a revisión jurídica para definir el mecanismo obligatorio.
- **Criterios de Aceptación:**
  - [ ] Los tipos de documentos pueden configurarse según el mecanismo de firma requerido.
  - [ ] Una solicitud externa puede crearse y consultarse.
  - [ ] La plataforma identifica correctamente los estados pendientes, completados, rechazados, cancelados y vencidos.
  - [ ] Un documento no se marca como firmado si el proveedor no confirma el resultado.
  - [ ] Se verifica la integridad del documento recibido.
  - [ ] Se conserva la evidencia de la transacción.
  - [ ] Los fallos de conexión no generan firmas duplicadas ni documentos inconsistentes.
  - [ ] La solución permite sustituir o incorporar otro proveedor sin reconstruir todo el módulo.
  - [ ] No se presentan como avanzadas las firmas que no cumplen los requisitos correspondientes.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4022-4056; clave TASK-085; asignación única: Secretaria -->

---

<!-- ID: TASK-091 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-091] [F31-T01] [P0] Editor Universal de Documentos Enriquecidos (WYSIWYG)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`saveDocumentTemplateWysiwyg`, `previewWysiwygDocument`)
  - `js/teacher.js`, `js/ui-common.js`
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-01, F31-02, F31-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-01, F31-02) y Backlog de Implementación F31-T01.
- **Problema o Carencia:**
  La plataforma permite configurar contenido HTML y posicionar campos dinámicos sobre documentos PDF, pero todavía no ofrece una experiencia completa de edición de documentos desde cero. El editor actual no sustituye las capacidades de un procesador de textos para elaborar circulares, actas, contratos, reglamentos, constancias, informes y documentos institucionales extensos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Edición de contenido:*
     - Crear documentos en blanco y a partir de plantillas existentes.
     - Insertar, seleccionar, modificar, copiar, cortar, pegar y eliminar contenido.
     - Deshacer y rehacer operaciones con pila de historial fluida.
     - Seleccionar fragmentos, párrafos, tablas e imágenes.
     - Permitir copiar contenido desde otras aplicaciones conservando, cuando sea posible, el formato compatible.
     - Opciones configurables de pegado: conservar formato original, adaptar al estilo del documento o pegar únicamente texto plano (`MODO_PEGADO_PREDETERMINADO`).
     - Mantener la edición fluida en documentos extensos sin bloqueos de memoria.
  2. *Formato de texto:*
     - Familia tipográfica, tamaño, color y resaltado.
     - Negrita, cursiva, subrayado, tachado y subíndice/superíndice.
     - Alineación izquierda, derecha, centrada y justificada.
     - Interlineado, espaciado anterior y posterior, sangrías y tabulaciones.
     - Listas numeradas y con viñetas, incluyendo listas multinivel.
     - Estilos reutilizables para títulos (H1, H2, H3), subtítulos, párrafos, citas y notas.
     - Aplicación y actualización coherente de estilos en todo el documento.
  3. *Configuración de página:*
     - Tamaños normalizados A4, Carta (Letter), Oficio (Legal) y tamaños personalizados.
     - Orientación vertical y horizontal con márgenes independientes (superior, inferior, izquierdo, derecho).
     - Saltos de página y de sección controlados.
     - Columnas y distribución de contenido periodístico/multicolumna.
     - Configuración diferenciada de encabezados y pies de página.
     - Numeración automática de páginas con formato (`Página X de Y`), posición y numeración inicial configurable.
     - Diferenciación de primera página y páginas pares e impares.
  4. *Tablas estructuradas:*
     - Insertar tablas y configurar filas y columnas.
     - Agregar y eliminar filas o columnas dinámicamente.
     - Combinar y dividir celdas horizontal y verticalmente.
     - Configurar bordes, colores, alineación, márgenes internos (padding) y dimensiones.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4287-4328; clave TASK-092; asignación única: Secretaria -->

---

<!-- ID: TASK-092 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-092] [F31-T02] [P0] Motor de Maquetación, Paginación y Fidelidad de Impresión
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4329-4370; clave TASK-093; asignación única: Secretaria -->

---

<!-- ID: TASK-093 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-093] [F31-T03] [P0] Importación Avanzada de Documentos DOCX (Word 2013-2017+)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
