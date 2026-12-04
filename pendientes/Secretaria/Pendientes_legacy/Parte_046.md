  - [ ] Identifica con éxito líneas de llenado y casillas en formularios estructurados.
  - [ ] El diseñador puede aceptar o rechazar sugerencias con un solo clic.
  - [ ] Las cajas aceptadas se integran normalmente al conjunto de campos con coordenadas normalizadas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16103-16128; clave TASK-448; asignación única: Secretaria -->

---

<!-- ID: TASK-448 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-448] [P2] Motor OCR y Reconocimiento Semántico Asistido para Documentos Escaneados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 12
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`processScannedPdfOcrRecognition`)
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F32-02, F32-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (2, 10), Sección G y Backlog F32-Task10.
- **Problema Detectado y Riesgos:**
  Los documentos escaneados antiguos que carecen de texto digital seleccionable no ofrecen detección automática de etiquetas impresas ("Nombre del Estudiante:", "Grado:"), obligando a una transcripción manual.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Detección de contenido escaneado:*
     - Comprobar si las páginas contienen texto digital seleccionable (`page.getTextContent()`).
     - Si la página es predominantemente una imagen de mapa de bits, advertir al usuario y sugerir escaneo OCR asistido.
  2. *Reconocimiento semántico asistido:*
     - Conexión opcional con motor OCR ligero para extraer palabras clave y coordenadas aproximadas en español.
     - Proponer campos de texto situados a la derecha de etiquetas reconocidas ("Nombre:", "DNI:").
     - Mantener el PDF escaneado original intacto en el fondo sin alteraciones destructivas de píxeles.
- **Criterios de Aceptación:**
  - [ ] Detecta con precisión si un PDF requiere OCR y emite la recomendación pertinente.
  - [ ] Las sugerencias semánticas reconocen etiquetas comunes en documentos escolares en español.
  - [ ] El archivo PDF original permanece inalterado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16129-16159; clave TASK-449; asignación única: Secretaria -->

---

<!-- ID: TASK-449 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-449] [P2] Biblioteca de Plantillas, Duplicación y Reutilización de Formatos Institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 13
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`duplicateSchoolDocumentTemplate`, `getPreloadedSchoolFormTemplates`)
  - `teacher-dashboard.html`, `js/teacher.js`
  - Hoja: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** F32-01, F32-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (1, 9), Sección H y Backlog F32-Task12.
- **Problema Detectado y Riesgos:**
  Para diseñar formatos con pequeñas variaciones (excusas de primaria vs secundaria, o constancias de conducta), los secretarios deben recrear todos los campos desde cero si no pueden clonar plantillas existentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Duplicación de plantillas con un solo clic:*
     - Duplicar una plantilla PDF existente clonando su PDF base, metadatos y la totalidad de sus `overlayFields` bajo un nuevo `plantillaId` y título editable.
     - La nueva plantilla es completamente independiente: sus modificaciones posteriores no alteran la plantilla matriz ni los documentos emitidos bajo versiones previas.
  2. *Catálogo de formatos escolares hondureños precargados:*
     - Biblioteca de formatos institucionales de uso frecuente: Excusas estudiantiles por inasistencia, Solicitud de matrícula ordinaria, Compromiso de convivencia y Pagaré de colegiatura.
     - Permitir a la institución subir sus propios formatos preimpresos y clasificarlos por categoría y ciclo lectivo.
     - Archivo controlado de plantillas obsoletas impidiendo su uso en nuevos trámites pero preservando el histórico.
- **Criterios de Aceptación:**
  - [ ] Permite clonar cualquier plantilla PDF conservando el 100% de sus campos y coordenadas.
  - [ ] La copia es independiente y puede editarse sin afectar la plantilla original ni los registros históricos.
  - [ ] La biblioteca de formatos permite iniciar nuevos trámites a partir de plantillas modelo precargadas.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-451 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-451] [P2] Constancias de Recepción Física con Código QR y Verificación Documental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 9
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generatePhysicalFilingReceiptPdf`)
  - `backend/user-service/Code.gs`
  - Hoja: `ConstanciasRecepcionFisica`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F33-03, F33-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-03, F33-13) y Plan de Implementación F33-Task09.
- **Problema Detectado y Riesgos:**
  Al radicar un trámite en ventanilla física, el solicitante requiere un comprobante institucional descargable o imprimible que certifique la entrega de documentos, la fecha y el funcionario receptor, permitiendo seguimiento mediante código QR.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Generación automática de constancia de radicación en PDF:*
     - Emitir comprobante al registrar una recepción física con: membrete institucional, identificador de radicación, número de solicitud, titular, persona que entrega, fecha/hora, funcionario receptor, relación de documentos entregados y observaciones.
     - Soporte para recepciones parciales: señalar claramente qué documentos se recibieron y cuáles quedan pendientes.
     - Generación de constancias complementarias vinculadas a la radicación inicial.
  2. *Código QR de seguimiento en línea:*
     - Incrustar código QR que conduzca a la página oficial de verificación de estado del trámite sin exponer datos sensibles no autenticados.
     - Permitir reimprimir la constancia manteniendo el identificador y fecha de emisión original.
- **Criterios de Aceptación:**
  - [ ] Al radicar documentos en ventanilla se emite de inmediato la constancia PDF con código QR.
  - [ ] El código QR permite a la familia consultar el estado del trámite escaneándolo con su teléfono.
  - [ ] Las recepciones parciales identifican con total claridad los documentos pendientes de entrega.
  - [ ] La constancia queda indexada en el expediente institucional del estudiante.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16208-16235; clave TASK-452; asignación única: Secretaria -->

---

<!-- ID: TASK-452 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-452] [P2] Paquetes de Trámites Agrupados y Solicitudes Recurrentes Anuales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 10
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createBundleFormRequest`, `getBundleRequestProgress`)
  - `js/student.js`
  - Hoja: `PaquetesTramites`
- **Subcapacidades Relacionadas:** F33-01, F33-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-01) y Plan de Implementación F33-Task08.
- **Problema Detectado y Riesgos:**
  En temporadas de matrícula o inicio de año escolar, los padres deben buscar y llenar múltiples trámites independientes (matrícula, ficha médica, transporte, salidas autorizadas), generando fatiga de captura y solicitudes incompletas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Paquetes de trámites encadenados (Bundles):*
     - Agrupar varios formularios relacionados bajo un solo proceso guiado con barra de progreso consolidada.
     - Reutilización de datos compartidos: los datos generales ingresados en el primer formulario se propagan automáticamente a los demás del paquete sin duplicar captura.
     - Mantener expedientes individuales e independientes para cada formulario del paquete, respetando sus propios flujos de revisión.
  2. *Solicitudes recurrentes y campañas anuales:*
     - Generar paquetes de actualización periódica anual con precarga de datos del año anterior para confirmación o modificación de variaciones.
     - Asignar paquetes masivamente a grupos de estudiantes por grado o sección con monitoreo directivo de avance global.
- **Criterios de Aceptación:**
  - [ ] Las familias pueden completar un paquete de trámites agrupados en un solo recorrido fluido.
  - [ ] Los datos generales se comparten entre los formularios del paquete evitando capturas redundantes.
  - [ ] Cada trámite conserva su propio expediente y trazabilidad de aprobación individual.
  - [ ] La institución puede supervisar el porcentaje de avance global de la campaña por grado o sección.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16240-16271; clave TASK-453; asignación única: Secretaria -->

---

<!-- ID: TASK-453 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-453] [P2] Filtros multicriterio, búsqueda avanzada, paginación y ordenamiento reactivo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 10 (Usabilidad y escalabilidad de consultas documentales)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getAdministrativeRequestsAdvancedFilter`, `getDepartmentalWorkInbox`)
  - `js/student.js`, `js/accounting.js`
- **Subcapacidades Relacionadas:** F34-03, F34-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-03), Matriz CAR-F34-09 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las consultas actuales poseen filtros básicos en memoria del cliente por usuario o estudiante. A medida que el volumen histórico de solicitudes crece (cientos o miles por año), transferir todos los registros al navegador causa lentitud, desbordamiento de memoria y carece de búsquedas por rangos de fechas, estado, departamento y prioridad combinadas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor de filtrado multicriterio en servidor:*
     - Incorporar filtros combinables en backend: por estudiante, empleado, departamento, remitente, destinatario, responsable asignado, tipo de trámite, rango de fechas, estado, prioridad y texto libre en asunto/descripción.
     - Permitir ordenamiento reactivo por: fecha de recepción, antigüedad, fecha de vencimiento SLA, prioridad y estado.
  2. *Paginación eficiente y estados visuales:*
     - Implementar paginación en servidor (`limite`, `offset`) para consultar grandes volúmenes sin sobrecargar el cliente.
     - Mantener los criterios de búsqueda al navegar entre páginas.
     - Botón de limpieza rápida de filtros y recuperación de la vista por defecto.
     - Estados visuales claros: cargando, sin coincidencias encontradas y error de consulta.
     - Garantizar que los filtros respeten las restricciones de autorización sin exponer datos de otros departamentos.
- **Criterios de Aceptación:**
  - [ ] Filtrar por estudiante y rango de fechas y comprobar que los resultados coinciden con exactitud.
  - [ ] Combinar simultáneamente estado, departamento y prioridad en una sola consulta.
  - [ ] Ordenar por antigüedad y verificar que los resultados respetan el orden seleccionado.
  - [ ] Navegar entre páginas y comprobar que los filtros se mantienen inalterados.
  - [ ] Limpiar los filtros y comprobar el restablecimiento de los resultados iniciales.
  - [ ] Comprobar que grandes volúmenes de datos se paginan eficientemente sin degradar el rendimiento del navegador.
- **Dependencias:** F34-Task08, servicios de consulta de bandejas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16272-16301; clave TASK-454; asignación única: Secretaria -->

---

<!-- ID: TASK-454 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-454] [P2] Interfaz responsiva y experiencia móvil para bandejas documentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P2 (Media / Mejora)
- **Orden de Ejecución:** 11 (Accesibilidad táctil y movilidad en teléfonos)
- **Componentes Afectados:**
  - `js/student.js`, `js/teacher.js`, `js/accounting.js`
  - `student-dashboard.html`, `teacher-dashboard.html`, `dashboard-recursos-humanos.html`
- **Subcapacidades Relacionadas:** F34-01, F34-03, F34-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección E, Matriz CAR-F34-10 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las tablas de solicitudes institucionales presentan numerosas columnas que provocan desbordamiento horizontal en pantallas de teléfonos móviles. Padres, docentes y directivos que acceden desde smartphones encuentran dificultades para leer observaciones completas o presionar botones de acción táctiles, desincentivando la resolución ágil de trámites.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Diseño responsivo basado en tarjetas táctiles:*
     - Adaptar las bandejas personales, departamentales y de salida: sustituir tablas extensas por tarjetas responsivas compactas en pantallas menores a 768px.
     - Cada tarjeta móvil debe sintetizar: identificador, estudiante o empleado, tipo de documento, estado con insignia de color, prioridad, fecha y responsable actual.
     - Botones de acción táctiles con dimensiones accesibles (mínimo 44x44px): Abrir, Revisar, Observar, Aprobar, Firmar e Historial.
  2. *Visor móvil de adjuntos y accesibilidad visual:*
     - Adaptar el visor de imágenes y documentos PDF para visualización fluida y zoom en pantallas pequeñas.
     - Identificar prioridades y estados mediante combinaciones de íconos, texto y color para asegurar accesibilidad a usuarios con daltonismo.
     - Preservar íntegra la funcionalidad completa en escritorios de pantalla ancha.
- **Criterios de Aceptación:**
  - [ ] Acceder a las bandejas desde teléfonos móviles y comprobar que no existe desbordamiento horizontal.
  - [ ] Visualizar los trámites en tarjetas responsivas con información clara y legible.
  - [ ] Abrir documentos adjuntos y verificar su correcta visualización en pantallas táctiles.
  - [ ] Ejecutar aprobaciones, observaciones y firmas directamente desde dispositivos móviles.
  - [ ] Los filtros y controles permanecen plenamente accesibles y operables de forma táctil.
- **Dependencias:** F34-Task10, componentes visuales de bandejas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16371-16401; clave TASK-457; asignación única: Secretaria -->

---

<!-- ID: TASK-457 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
