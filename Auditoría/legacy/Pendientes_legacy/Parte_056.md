### [TASK-295] [F31-T14] [P1] Administración Granular de Permisos y Flujos de Aprobación Documental
- **Orden de Ejecución:** 14
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`manageDocumentPermissions`, `processDocumentApprovalStep`)
  - `backend/user-service/Code.gs`
  - Hoja: `PermisosDocumentales`, `FlujosAprobacionDocumentos`
- **Subcapacidades Relacionadas:** F31-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-14) y Backlog de Implementación F31-T14.
- **Problema o Carencia:**
  La plataforma cuenta con permisos por roles generales, pero el sistema documental requiere una granularidad precisa para definir quién puede crear, editar, emitir, aprobar, archivar, descargar o compartir plantillas y documentos específicos según su departamento o confidencialidad.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Matriz granular de permisos documentales:*
     - Operaciones: Crear plantillas, Editar plantillas asignadas, Duplicar, Consultar catálogo, Emitir documentos individuales/masivos, Diseñar formularios, Revisar y aprobar, Publicar versiones, Archivar y Descargar/Imprimir.
     - Alcance de autorización: Por rol, usuario individual, departamento, categoría documental, plantilla específica o expediente institucional.
  2. *Flujos de aprobación multinivel:*
     - Configurar etapas secuenciales de aprobación con responsables asignados.
     - Decisiones: `Aprobar`, `Rechazar` o `Solicitar_Correcciones` con comentarios obligatorios.
     - Notificación automática a los participantes de la siguiente etapa.
     - Impedir la autoaprobación de plantillas cuando la política institucional exija separación de responsabilidades.
     - Delegación temporal de aprobación autorizada vinculada a [F30-Task08].
  3. *Seguridad y aplicación estricta en servidor:*
     - Validación obligatoria en el backend (no limitarse a ocultar botones en el frontend).
     - Bloquear consultas directas o manipulación de parámetros de URL para acceder a documentos fuera de alcance.
     - Revocación inmediata: al retirar un permiso, las peticiones subsiguientes son denegadas automáticamente.
- **Criterios de Aceptación:**
  - [ ] Los permisos se configuran y aplican de forma granular por operación, departamento y plantilla.
  - [ ] Los endpoints del backend rechazan cualquier operación no autorizada mediante validación estricta de sesión.
  - [ ] Las aprobaciones quedan firmadas digitalmente y asociadas a una versión inmutable.
  - [ ] La revocación de permisos surte efecto inmediato en la siguiente llamada a la API.
- **Estado:** [ ] Pendiente

---
---
### [TASK-296] [F31-T15] [P1] Seguridad Avanzada y Validación Criptográfica de Archivos Documentales
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`validateBinaryAttachmentSecurity`, `sanitizeUploadedDocumentContent`)
  - `backend/user-service/Code.gs`
- **Subcapacidades Relacionadas:** F31-15, F31-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-15, F31-17) y Backlog de Implementación F31-T15.
- **Problema o Carencia:**
  La plataforma valida extensiones y tamaños de adjuntos, pero se requiere endurecimiento contra archivos con contenidos maliciosos encubiertos (ejecutables renombrados, macros embebidas o ataques de inyección) para proteger la información institucional y personal almacenada en Google Drive.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Validación binaria de archivos (Magic Numbers):*
     - Validar la firma binaria real del archivo contrastándola con el tipo MIME declarado (PDF, PNG, JPG, DOCX).
     - Rechazar archivos ejecutables (.exe, .bat, .cmd, .sh, .vbs, .js) y archivos con doble extensión.
     - Deshabilitar o neutralizar macros VBA, scripts y acciones ejecutables embebidas en documentos importados.
  2. *Sanitización y mitigación de inyecciones:*
     - Sanitizar contenidos HTML importados para prevenir cross-site scripting (XSS).
     - Prevenir inyecciones de fórmulas (CSV/Excel Formula Injection) cuando datos de formularios se exporten a hojas de cálculo.
     - Validar archivos comprimidos ZIP previniendo ataques de bomba de descompresión (zip bombs) o rutas relativas maliciosas.
  3. *Privacidad y control de enlaces:*
     - Garantizar que los archivos en Google Drive permanezcan en carpetas privadas con permisos controlados.
     - Acceso mediante enlaces temporales firmados criptográficamente (HMAC-SHA256) con expiración configurable.
     - Auditoría estricta de descargas, accesos rechazados y expiraciones sin exponer datos PII.
- **Criterios de Aceptación:**
  - [ ] Un archivo ejecutable con extensión `.pdf` renombrada es bloqueado y rechazado por el servidor.
  - [ ] Los scripts o macros dentro de archivos importados son desarmados sin interrumpir el sistema.
  - [ ] Los documentos privados no se pueden descargar mediante enlaces públicos ni manipulación de identificadores.
  - [ ] Todos los accesos a documentos sensibles quedan registrados en la bitácora de seguridad.
- **Estado:** [ ] Pendiente

---
---
### [TASK-297] [F31-T16] [P1] Fortalecimiento de Firmas, Conformidades y Evidencias de Aprobación
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`)
  - Hoja: `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F31-11, F31-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-11) y Backlog de Implementación F31-T16.
- **Problema o Carencia:**
  El registro de firmas con token y hash aporta trazabilidad, pero se requiere diferenciar con rigor técnico y legal entre aceptación electrónica simple, conformidad registrada, firma manuscrita digitalizada y firma electrónica avanzada bajo el marco normativo aplicable (Decreto 149-2013).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación de modalidades de firma:*
     - Aceptación simple (checkbox de consentimiento con marca de tiempo e IP).
     - Firma manuscrita digitalizada (trazo capturado en Canvas incrustado visualmente).
     - Firma electrónica institucional (asociada a la identidad del usuario con hash SHA-256 del documento y token de verificación).
  2. *Metadatos y sellado de integridad:*
     - Identidad del firmante (`userId`, DNI, rol), contexto de la operación, fecha/hora exacta.
     - Hash criptográfico SHA-256 del documento al momento de la firma para verificar que el contenido no ha cambiado posteriormente.
     - Soporte para flujos de múltiples firmantes con orden secuencial de intervención obligatorio.
     - Imposibilidad de reutilizar una evidencia de firma en otro documento o versión distinta.
  3. *Certificado de evidencia de firma:*
     - Generar hoja de evidencias o resumen de firmas anexable al documento PDF con código de verificación.
- **Criterios de Aceptación:**
  - [ ] Cada firma queda indisolublemente vinculada al hash de la versión exacta del documento firmado.
  - [ ] Cualquier alteración posterior del archivo se detecta al recalcular el hash criptográfico.
  - [ ] La interfaz comunica con total claridad el alcance y tipo de firma registrado sin atribuir falsas equivalencias legales.
  - [ ] Se respeta el orden estricto de intervención en flujos de firmas mancomunadas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-298] [F31-T23] [P1] Banco de Pruebas Documentales y Validación de Fidelidad Multi-Formato
- **Orden de Ejecución:** 17
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runDocumentDesignerRegressionSuite`)
- **Subcapacidades Relacionadas:** F31-19, F31-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección E (DOC-01 a DOC-30) y Backlog de Implementación F31-T23.
- **Problema o Carencia:**
  La plataforma cuenta con 53 pruebas automáticas pasando, pero se necesita un banco de pruebas específico y exhaustivo para validar la fidelidad visual, importación DOCX/PDF, paginación, combinación de datos y generación masiva sin regresiones en actualizaciones futuras.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Banco de archivos de referencia y escenarios obligatorios:*
     - Archivos DOCX de prueba (Word 2013, 2016, 2017): documentos extensos, tablas complejas con celdas combinadas, imágenes ajustadas y encabezados diferenciados.
     - Archivos PDF de prueba: digitales con texto vectorial, escaneados (mapa de bits), páginas rotadas y formularios interactivos.
     - Formularios: validación de obligatoriedad, reglas condicionales AND/OR, campos calculados y recuperación de borradores.
     - Emisión: combinación con variables escalares, secciones repetibles (`{{#each}}`), generación masiva y reintentos ante fallos.
  2. *Automatización y comparación de fidelidad:*
     - Aserciones automatizadas en Node.js y Apps Script para validar contratos, hashes de integridad y consistencia relacional.
     - Verificación de ausencia de pérdidas de contenido, desbordamientos de márgenes y páginas en blanco inesperadas.
     - Registro de resultados vinculados a la versión evaluada.
- **Criterios de Aceptación:**
  - [ ] El banco de pruebas se ejecuta de forma automatizada y reproducible en el entorno de desarrollo y CI.
  - [ ] Cubre la totalidad de los 30 escenarios de la matriz de pruebas funcionales (DOC-01 a DOC-30).
  - [ ] Se detectan e informan regresiones de formato, pérdidas de texto o fallos de cálculo dinámico.
  - [ ] Las pruebas se ejecutan sobre datos sintéticos sin corromper la base de datos de producción.
- **Estado:** [ ] Pendiente

---
---
### [TASK-299] [F31-T24] [P1] Optimización del Rendimiento y Resiliencia del Procesamiento Documental
- **Orden de Ejecución:** 18
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`optimizeDocumentProcessingMemory`, `monitorDocumentGenerationQuotas`)
  - `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F31-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-19) y Backlog de Implementación F31-T24.
- **Problema o Carencia:**
  El procesamiento de documentos pesados con imágenes de alta resolución o la generación simultánea de múltiples certificados puede provocar saturación de memoria en Google Apps Script o exceder los límites de tiempo de ejecución (6 minutos).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Gestión eficiente de recursos y memoria:*
     - Optimización de carga evitando almacenar documentos completos no utilizados en variables globales de Apps Script.
     - Procesamiento por bloques dimensionados según el consumo real medido de CPU y cuota de Drive.
     - Optimización y compresión ligera de imágenes en cliente antes del envío para previsualización.
     - Limpieza sistemática de archivos temporales generados durante conversiones o empaquetamientos ZIP.
  2. *Resiliencia operativa:*
     - Manejo de reintentos exponenciales ante fallos transitorios de red con Google Drive.
     - Liberación garantizada de bloqueos de concurrencia (`LockService.releaseLock()`) en bloques `finally`.
     - Evitar que la ejecución de un proceso documental masivo bloquee consultas concurrentes de otros usuarios.
- **Criterios de Aceptación:**
  - [ ] Se demuestra la generación estable de documentos con imágenes pesadas sin agotar la memoria de Apps Script.
  - [ ] Las operaciones interrumpidas no dejan bloqueos activos en `LockService` ni archivos temporales huérfanos.
  - [ ] Se documentan las métricas reales de tiempo y consumo de cuota por operación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-300] BLOQUE 2. HERRAMIENTAS DE EDICIÓN Y CAPACIDADES DE FORMULARIOS (P1)

---
### [TASK-301] [F32-Task04] [P1] Selección Múltiple, Edición Conjunta y Alineación Avanzada de Campos
- **Orden de Ejecución:** 4
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`initMultiFieldSelection`, `alignSelectedFields`, `distributeSelectedFields`, `groupSelectedFields`)
  - `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F32-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (3, 5) y Backlog F32-Task04.
- **Problema Detectado y Riesgos:**
  La edición se realiza exclusivamente sobre campos individuales, dificultando el diseño de documentos con decenas de casillas repetitivas (fichas de calificaciones o tablas de asistencia).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismos de selección múltiple:*
     - Selección con combinación de teclas (`Clic + Shift`).
     - Selección elástica por arrastre de marco rectangular (marquee selection).
     - Selección desde la lista de campos del panel lateral o selección de todos los campos de la página activa.
  2. *Operaciones y alineación en bloque:*
     - Mover simultáneamente el conjunto de campos seleccionados conservando distancias relativas.
     - Alinear por: Izquierda, Centro horizontal, Derecha, Arriba, Centro vertical y Abajo.
     - Distribuir uniformemente espacios horizontales y verticales.
     - Igualar ancho y alto tomando como base el primer campo seleccionado.
     - Agrupar y desagrupar campos para moverlos como una sola unidad lógica.
     - Duplicar y copiar/pegar conjuntos de campos asignando identificadores únicos independientes.
     - Bloquear campos para evitar modificaciones accidentales.
     - Historial de deshacer/rehacer (Undo/Redo) para todas las operaciones en grupo.
- **Criterios de Aceptación:**
  - [ ] Permite seleccionar varios campos con Shift o marco rectangular y alinearlos con un solo clic.
  - [ ] Las distancias distribuidas de forma uniforme son geométricamente exactas.
  - [ ] Las operaciones en bloque conservan íntegras las propiedades individuales (fuente dinámica, validaciones) de cada campo.
  - [ ] Deshacer restaura el estado previo del grupo seleccionado de forma consistente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-302] [F32-Task05] [P1] Ampliación de Tipos de Campos y Controles de Captura Especializados
- **Orden de Ejecución:** 5
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `js/teacher.js` (`addOverlayField`, `renderOverlayFieldsForCurrentPage`)
  - `teacher-dashboard.html`
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F32-04, F32-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md` / Sección B (6) y Backlog F32-Task05.
- **Problema Detectado y Riesgos:**
  El editor dispone de texto corto, multilínea, fecha, checkbox y firma, careciendo de controles especializados para cálculos, monedas, listas desplegables o selecciones excluyentes requeridas en trámites institucionales y boletas de pago.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Controles numéricos y financieros:*
     - Campo numérico entero y decimal con validación de rangos (mínimo, máximo, decimales).
     - Campo monetario en Lempiras (`HNL`) formateado visualmente (`L. 0.00`) conservando el valor numérico en el modelo.
  2. *Controles de selección estructurada:*
     - Listas desplegables con opciones manuales o alimentadas por catálogos institucionales.
     - Grupos de botones de radio (Radio Group) mutuamente excluyentes vinculados a una misma variable.
     - Selección múltiple de casillas con límites mínimos y máximos de selección.
  3. *Campos calculados y gráficos:*
     - Campos calculados con fórmulas sencillas dependientes de otros campos con prevención de referencias circulares.
