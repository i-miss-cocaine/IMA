     - Metadatos obligatorios: identificador de operación de origen (`origenId`), estudiante/apoderado responsable, concepto detallado, monto, fecha, usuario/proceso originador, estado de autorización y estado de cobranza.
  2. *Servicios cubiertos y reglas de negocio:*
     - Multas de biblioteca por atraso, deterioro o pérdida de ejemplares físicos.
     - Contratación de servicio de transporte escolar ordinario o salidas extracurriculares.
     - Consumos autorizados de cafetería y compras en tienda escolar.
     - Convenios familiares de crédito escolar (`FamilyCreditAuthorization`).
     - Si hay disputa sobre la obligatoriedad de autorización previa del apoderado para consumos menores, permitir configurar el umbral (`MONTO_MAXIMO_CONSUMO_SIN_AUTORIZACION_PREVIA`).
  3. *Control de límites de crédito e idempotencia:*
     - Comprobar saldo disponible del límite de crédito familiar antes de autorizar ventas a crédito.
     - Mecanismos de idempotencia para impedir duplicar cargos ante reintentos de conexión.
     - Capacidad de anular o rectificar cargos generando notas de crédito o reversiones sin borrar el historial.
     - Segregación estricta entre registros operativos y asientos contables para evitar doble contabilización.
     - Herramienta de conciliación periódica entre módulos complementarios y el libro contable de Tesorería.
- **Criterios de Aceptación:**
  - [ ] Una multa registrada en biblioteca genera su cargo financiero correspondiente en el estado de cuenta.
  - [ ] Las contrataciones de transporte generan los cargos periódicos estipulados en la configuración.
  - [ ] Un consumo a crédito que exceda el límite autorizado es bloqueado por el servidor.
  - [ ] Los reintentos de red no duplican cargos ni comprobantes.
  - [ ] Las anulaciones generan contrasientos y actualizan el saldo conservando el historial.
  - [ ] Tesorería puede auditar el origen exacto y detalle de cada cargo complementario.
  - [ ] Los reportes financieros concilian al 100% con los balances operativos de los servicios complementarios.
- **Estado:** [ ] Pendiente

---
---
### [TASK-089] [F30-Task17] [P0] Ampliación de Pruebas Automatizadas End-to-End y Cobertura de Fallos Interdepartamentales
- **Orden de Ejecución:** 7
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runEndToEndInterdepartmentalRegressionSuite`)
- **Subcapacidades Relacionadas:** F30-14, F30-01.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección D (INT-01 a INT-16) y Sección H.
- **Problema Detectado y Riesgos:**
  Aunque existen 53 pruebas pasando, la auditoría evidenció que las pruebas actuales se concentran en lógica unitaria de evaluación y asistencia, mientras que los recorridos completos interdepartamentales (INT-01 a INT-16) presentan una cobertura de fallo, recuperación y concurrencia que debe ser automatizada y sistematizada para evitar regresiones invisibles en producción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Cobertura automatizada de los 16 recorridos interdepartamentales (INT-01 a INT-16):*
     - INT-01: Admisión y Matrícula Completa con generación de cargos arancelarios.
     - INT-02: Cambio de Grado/Sección con preservación de historial de calificaciones.
     - INT-03: Registro, revisión de actas, cierre y publicación de calificaciones ponderadas.
     - INT-04: Registro de asistencia, deduplicación atómica y despacho de alertas tempranas.
     - INT-05: Confirmación de pago, comprobante fiscal SAR y asiento contable por partida doble.
     - INT-06: Anulación de pago, reversión contable y reactivación de saldo en cargo.
     - INT-07: Contratación de personal, habilitación de usuario RBAC y alta en nómina salarial.
     - INT-08: Modificación de roles y revocación inmediata de sesiones activas.
     - INT-09: Solicitud, validación presupuestaria y aprobación jerárquica de compras (> L 50,000).
     - INT-10: Recepción de mercancía física, actualización de Kardex y cuenta por pagar.
     - INT-11: Procesamiento de planilla con deducciones hondureñas (IHSS/RAP/ISR) y pólizas contables.
     - INT-12: Emisión y cuadre de reportes institucionales contra fuentes transaccionales.
     - INT-13: Emisión de constancias con CUV y descarga autenticada con tokens firmados.
     - INT-14: Notificación multicanal con clave de deduplicación y control de entrega.
     - INT-15: Recuperación idempotente ante interrupciones de red sin duplicidad de datos.
     - INT-16: Despliegue seguro con validación previa de contratos y chequeos de salud.
  2. *Escenarios obligatorios de fallo, concurrencia y estrés:*
     - Fallo en etapa intermedia con verificación de compensación.
     - Reintentos con payloads idénticos para confirmar idempotencia.
     - Solicitudes concurrentes sobre el mismo estudiante o cuenta.
     - Pérdida de conexión tras confirmación en backend.
     - Permisos revocados en mitad de una transacción.
     - Ejecución sobre datos sintéticos aislados sin alterar tablas de producción.
  3. *Generación de reportes de ejecución:*
     - Detallar: prueba, resultado esperado, resultado observado, duración, versión evaluada y estado.
     - Prohibir que la suite reporte éxito si se omiten pruebas obligatorias.
- **Criterios de Aceptación:**
  - [ ] Los 16 recorridos integrales cuentan con pruebas automatizadas ejecutables en Node.js y Apps Script.
  - [ ] Cada proceso crítico cuenta con casos de prueba de fallo y compensación verificados.
  - [ ] Se verifica la ausencia de duplicados ante solicitudes repetidas.
  - [ ] Los resultados de las pruebas se vinculan formalmente al identificador de versión desplegada.
  - [ ] La suite se ejecuta en un entorno aislado sin corromper la base de datos real.
- **Estado:** [ ] Pendiente

---
---
### [TASK-090] BLOQUE 1. EDICIÓN Y COMPOSICIÓN DOCUMENTAL — PRIORIDAD P0

---
### [TASK-091] [F31-T01] [P0] Editor Universal de Documentos Enriquecidos (WYSIWYG)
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
