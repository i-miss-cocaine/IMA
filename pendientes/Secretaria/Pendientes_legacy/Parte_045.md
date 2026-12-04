  - `docs/manuals/` (`manual-direccion.md`, `manual-secretaria.md`, `manual-coordinacion.md`, `manual-docentes.md`, `manual-contabilidad.md`, `manual-rrhh.md`, `manual-operaciones.md`, `manual-estudiantes-familias.md`, `manual-administracion-tecnica.md`)
  - `js/ui-common.js` (modal interactivo de ayuda contextual y buscador)
- **Subcapacidades Relacionadas:** F30-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-11).
- **Problema Detectado y Riesgos:**
  Existe documentación técnica de arquitectura, pero faltan manuales de usuario final orientados a procedimientos integrales por rol. Los usuarios dependen continuamente del equipo de desarrollo para solventar inquietudes operativas rutinarias.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Manuales por departamento y rol:*
     - Dirección, Secretaría, Coordinación Académica, Docentes, Contabilidad/Tesorería, Recursos Humanos, Operaciones, Estudiantes, Padres/Tutores y Administración Técnica.
     - Contenido por procedimiento: propósito, requisitos previos, roles necesarios, paso a paso detallado, datos requeridos, validaciones del sistema, documentos emitidos, notificaciones automáticas, errores comunes y acciones de contingencia.
  2. *Referencias visuales y actualización gráfica:*
     - Capturas de pantalla actualizadas y diagramas de flujo de trabajo reales.
     - Explicación de estados de trámites, matrículas, notas, pagos y cierres de actas.
  3. *Ayuda contextual integrada y versionado:*
     - Botón de ayuda interactiva en cada dashboard que abre la guía correspondiente a la vista activa.
     - Motor de búsqueda por palabras clave y categorías temáticas.
     - Versionado de manuales con registro de fecha de última revisión.
     - Procedimiento para reportar errores técnicos adjuntando evidencias sin exponer datos PII innecesarios.
- **Criterios de Aceptación:**
  - [ ] Cada rol institucional dispone de su manual correspondiente publicado y accesible desde el panel.
  - [ ] Los procedimientos coinciden fielmente con el comportamiento real del sistema.
  - [ ] El buscador de ayuda contextual retorna guías relevantes por rol y palabra clave.
  - [ ] Las actualizaciones de software desencadenan la revisión de los manuales afectados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15887-15912; clave TASK-440; asignación única: Secretaria -->

---

<!-- ID: TASK-440 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-440] [F31-T17] [P2] Optimización de Experiencia Móvil, Accesibilidad y Usabilidad del Diseñador
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 19
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `js/ui-common.js`, `js/teacher.js`, `css/style.css`
- **Subcapacidades Relacionadas:** F31-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-18) y Backlog de Implementación F31-T17.
- **Problema o Carencia:**
  Las herramientas de diseño visual y edición de campos superpuestos sobre PDF presentan limitaciones en dispositivos móviles (dificultad para arrastrar con precisión táctil, controles fuera de vista o menús contextuales invasivos).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Adaptación táctil del editor visual:*
     - Controles táctiles precisos para mover, redimensionar y alinear cajas de texto superpuestas en pantallas pequeñas.
     - Soporte para gestos de pellizco para zoom (pinch-to-zoom) y desplazamiento panorámico sin deseleccionar elementos.
     - Modo de previsualización de lectura independiente de las barras de herramientas de edición.
  2. *Accesibilidad WCAG 2.2 AA y formularios móviles:*
     - Formularios multipágina optimizados para diligenciamiento vertical sin desplazamientos horizontales.
     - Navegación por teclado completa con indicador de foco visible en todos los botones y campos interactivos.
     - Contraste de colores accesible, mensajes de validación contextuales junto al campo correspondiente y soporte para lectores de pantalla (`aria-live`).
- **Criterios de Aceptación:**
  - [ ] Se puede completar y firmar un formulario institucional multipágina desde un teléfono móvil con fluidez.
  - [ ] Se pueden ajustar campos superpuestos con precisión táctil sin desbordar el área visible.
  - [ ] Cumple con las pautas de accesibilidad WCAG 2.2 AA en contrastes, etiquetas y navegación asistida.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15913-15941; clave TASK-441; asignación única: Secretaria -->

---

<!-- ID: TASK-441 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-441] [F31-T18] [P2] Generación de Códigos QR Dinámicos y Verificación Documental CUV Ampliada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 20
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`injectQRCodeInDocumentPdf`, `verifySchoolDocumentByCUV`)
  - `js/teacher.js`
  - Hoja: `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-23) y Backlog de Implementación F31-T18.
- **Problema o Carencia:**
  Actualmente el Código Único de Verificación (CUV) se plasma únicamente como texto alfanumérico, exigiendo que terceros que deseen autenticar un certificado deban escribir manualmente el código en lugar de escanear un código QR con su smartphone.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación e incrustación de Código QR:*
     - Generar automáticamente código QR dinámico por cada documento emitido que encadene la URL oficial de verificación: `https://[dominio]/verify?cuv=CUV-YYYY-XXXXXX`.
     - Configurar tamaño, posición y visibilidad del QR en la plantilla (membrete o pie de página).
     - Garantizar contraste y legibilidad óptima tanto en pantalla como al imprimir en blanco y negro.
  2. *Portal público de verificación seguro:*
     - Desplegar resultado oficial: estado del documento (`Válido`, `Revocado`, `Sustituido`), fecha de emisión, tipo documental, nombre del titular y emisor institucional.
     - Protección estricta de datos personales: no exponer notas individuales confidenciales, teléfonos ni direcciones en la consulta pública.
     - Registro de auditoría de consultas de verificación para detectar posibles sondeos maliciosos.
- **Criterios de Aceptación:**
  - [ ] Cada documento oficial emitido incorpora un código QR escaneable y nítido.
  - [ ] Al escanear el QR se abre la página oficial confirmando la validez del documento en menos de 2 segundos.
  - [ ] La consulta pública no expone información sensible protegida por la ley de privacidad.
  - [ ] El QR permanece asociado de forma inmutable al documento emitido.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15942-15968; clave TASK-442; asignación única: Secretaria -->

---

<!-- ID: TASK-442 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-442] [F31-T19] [P2] Plantillas Multilingües Sincronizadas y Localización Documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 21
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`configureMultilingualDocumentTemplate`, `getLocalizedTemplateContent`)
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-23) y Backlog de Implementación F31-T19.
- **Problema o Carencia:**
  Para emitir documentos en otros idiomas (como constancias en inglés para aplicaciones al extranjero), las instituciones suelen duplicar plantillas de forma manual, ocasionando desincronización de formatos y divergencias de mantenimiento.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura multilingüe sincronizada:*
     - Asociar múltiples variantes lingüísticas (Español / Inglés) a una misma plantilla lógica maestra.
     - Mantener idénticos los identificadores de variables dinámicas, reglas de formato y esquemas de CUV.
     - Permitir traducir textos fijos, etiquetas y encabezados sin alterar el origen de los datos institucionales.
  2. *Localización y selección en emisión:*
     - Selector de idioma al momento de emitir el documento individual o por lotes.
     - Aplicación de formatos regionales correspondientes al idioma seleccionado (fechas y puntuación decimal).
     - Advertir al usuario si una variante lingüística se encuentra desactualizada respecto a la plantilla principal.
- **Criterios de Aceptación:**
  - [ ] Se pueden crear y vincular traducciones oficiales dentro de una misma plantilla maestra.
  - [ ] El documento se genera en el idioma elegido manteniendo la sustitución exacta de las variables dinámicas.
  - [ ] Los correlativos y códigos CUV se mantienen consistentes independientemente del idioma de emisión.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15969-15995; clave TASK-443; asignación única: Secretaria -->

---

<!-- ID: TASK-443 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-443] [F31-T20] [P2] Revisión Colaborativa y Comentarios sobre Plantillas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 22
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`addTemplateReviewComment`, `getTemplateReviewComments`, `resolveTemplateReviewComment`)
  - `js/teacher.js`
  - Hoja: `ComentariosRevisionPlantillas`
- **Subcapacidades Relacionadas:** F31-14, F31-20, F31-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-14, F31-23) y Backlog de Implementación F31-T20.
- **Problema o Carencia:**
  La creación y ajuste de nuevas plantillas institucionales antes de su aprobación carece de un espacio de comunicación interna formal, obligando a coordinadores, secretaría y dirección a realizar observaciones fuera del sistema.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Comentarios y notas de revisión:*
     - Permitir a revisores autorizados insertar comentarios asociados al documento completo o a fragmentos específicos.
     - Registrar autor, fecha y hora, estado de la observación (`Pendiente`, `Resuelta`, `Descartada`) y respuestas en hilo.
     - Solicitar modificaciones formales al creador de la plantilla antes de elevarla a publicación.
  2. *Aislamiento y trazabilidad:*
     - Los comentarios de revisión son de carácter estrictamente interno y no aparecen jamás en el documento PDF emitido.
     - Condicionar la aprobación directiva final a la resolución de las observaciones obligatorias pendientes.
- **Criterios de Aceptación:**
  - [ ] Los revisores pueden dejar y responder observaciones sobre versiones en borrador.
  - [ ] Las notas de revisión se conservan para auditoría y nunca se filtran al archivo final generado.
  - [ ] Se restringe la visualización de comentarios según el departamento y roles autorizados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15996-16021; clave TASK-444; asignación única: Secretaria -->

---

<!-- ID: TASK-444 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-444] [F31-T21] [P2] Búsqueda Avanzada, Clasificación y Administración del Repositorio Documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 23
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`searchDocumentRepositoryAdvanced`, `manageDocumentCategoriesAndTags`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F31-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-12) y Backlog de Implementación F31-T21.
- **Problema o Carencia:**
  El catálogo actual filtra plantillas básicas por departamento y categoría, pero a medida que el acervo documental crece con cientos de emisiones y plantillas departamentales, se requiere una búsqueda avanzada y clasificación ágil para localizar archivos sin latencia.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Búsqueda avanzada y filtros combinados:*
     - Búsqueda por nombre, código interno, descripción, categoría, departamento, etiquetas personalizadas y responsable.
     - Filtros por estado: Activas, En Borrador, En Revisión, Aprobadas, Archivadas y Obsoletas.
     - Búsqueda de documentos emitidos por CUV, número correlativo, estudiante, empleado o fecha de emisión.
  2. *Organización y acceso seguro:*
     - Marcado de plantillas favoritas y lista de documentos utilizados recientemente.
     - Aplicación estricta de permisos RBAC sobre los resultados para impedir que usuarios no autorizados descubran la existencia de documentos confidenciales.
- **Criterios de Aceptación:**
  - [ ] Los filtros de búsqueda se combinan de forma fluida retornando resultados en menos de 1 segundo.
  - [ ] Es posible localizar cualquier documento emitido mediante su CUV o número correlativo.
  - [ ] Los resultados de búsqueda respetan rigurosamente el alcance de permisos del usuario en sesión.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16077-16102; clave TASK-447; asignación única: Secretaria -->

---

<!-- ID: TASK-447 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-447] [P2] Detector Heurístico de Líneas Guía, Casillas y Espacios de Captura
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 11
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `js/teacher.js` (`detectFormLinesHeuristic`, `suggestOverlayFieldsFromCanvas`)
- **Subcapacidades Relacionadas:** F32-02.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (2), Sección G y Backlog F32-Task09.
- **Problema Detectado y Riesgos:**
  Los documentos preimpresos suelen contener patrones repetitivos de líneas de llenado o casillas de verificación que actualmente obligan al diseñador a colocar manualmente cada recuadro uno por uno.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Análisis visual de píxeles en Canvas:*
     - Analizar la matriz de imagen del PDF renderizado en busca de líneas horizontales continuas y rectángulos vacíos.
     - Identificar posibles casillas de verificación (cuadrados de 10 a 20 pt) y líneas de escritura.
     - Estimar dimensiones y proponer cajas sugeridas posicionadas automáticamente sobre las áreas detectadas.
  2. *Revisión y confirmación humana:*
     - Mostrar las sugerencias como cajas preliminares resaltadas con borde punteado.
     - Permitir al diseñador aceptar, ajustar o descartar individualmente o en bloque las sugerencias.
     - La detección heurística opera como un asistente acelerador, sin sustituir jamás la aprobación humana.
- **Criterios de Aceptación:**
