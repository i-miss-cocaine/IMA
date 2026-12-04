  - [ ] Se restringe la visualización de comentarios según el departamento y roles autorizados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-444] [F31-T21] [P2] Búsqueda Avanzada, Clasificación y Administración del Repositorio Documental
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

---
---
### [TASK-445] [F31-T22] [P2] Auditoría Documental Ampliada, Trazabilidad y Métricas Operativas
- **Orden de Ejecución:** 24
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDocumentLifecycleAuditTrail`, `getDocumentOperationalMetrics`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `RegistroEventosDocumentales`, `LogsSistema`
- **Subcapacidades Relacionadas:** F31-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md` / Sección B (F31-20) y Backlog de Implementación F31-T22.
- **Problema o Carencia:**
  La plataforma registra eventos en bitácoras generales, pero se requiere un seguimiento especializado del ciclo de vida documental que permita a los directivos reconstruir la historia completa de una plantilla, formulario o certificado desde su creación hasta su archivo.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Eventos del ciclo de vida registrados:*
     - Creación, modificación, duplicación, cambio de versión, envío a revisión, aprobación/rechazo, publicación, emisión individual o por lotes, descargas, impresiones, firmas registradas, consultas CUV, asociación a expedientes y archivado.
     - Metadatos: identificador del evento, usuario responsable, rol activo, fecha/hora, entidad afectada, acción, resultado, motivo y tiempo de procesamiento.
  2. *Consultas directivas e indicadores operativos:*
     - Consultar la línea de tiempo completa del ciclo de vida de un documento o plantilla.
     - Métricas operativas: total de documentos emitidos por departamento, tasa de errores en generación, documentos más solicitados y tiempos promedio de aprobación.
     - Protección inmutable de los registros contra edición manual y sanitización de datos personales en los logs técnicos.
- **Criterios de Aceptación:**
  - [ ] Cualquier acción relevante sobre una plantilla o documento genera un evento trazable en la bitácora.
  - [ ] Es posible reconstruir la secuencia histórica completa de cualquier documento mediante su identificador o CUV.
  - [ ] Los registros de auditoría no pueden ser alterados ni eliminados por usuarios ordinarios.
  - [ ] Los tableros directivos reflejan métricas verídicas de emisión y uso documental.
- **Estado:** [ ] Pendiente

---

---

# FASE 32: EDITOR VISUAL DE PDF Y CAMPOS SUPERPUESTOS

## RESUMEN DE SUB-CAPACIDADES Y TAREAS TÉCNICAS (FASE 32)

| ID | Prioridad | Orden Secuencial | Tarea Técnica / Requisito | Componentes Principales | Subcapacidad | Estado |
|---|---|---|---|---|---|---|
| [F32-Task01] | P0 | 1 | Motor de Estampado Binario y Aplanado de Campos sobre el PDF Original | `backend/accounting-service/Code.gs`, `js/teacher.js` | F32-09, F32-10 | [ ] Pendiente |
| [F32-Task02] | P0 | 2 | Sistema de Coordenadas de Precisión, Entradas Numéricas y Rejilla Magnética | `teacher-dashboard.html`, `js/teacher.js` | F32-03, F32-05 | [ ] Pendiente |
| [F32-Task03] | P0 | 3 | Motor Inteligente de Ajuste Tipográfico y Control de Desbordamiento (Auto-Shrink) | `js/teacher.js`, `backend/accounting-service/Code.gs` | F32-05, F32-11 | [ ] Pendiente |
| [F32-Task04] | P1 | 4 | Selección Múltiple, Edición Conjunta y Alineación Avanzada de Campos | `js/teacher.js`, `teacher-dashboard.html` | F32-05 | [ ] Pendiente |
| [F32-Task05] | P1 | 5 | Ampliación de Tipos de Campos y Controles de Captura Especializados | `js/teacher.js`, `backend/accounting-service/Code.gs` | F32-04, F32-06 | [ ] Pendiente |
| [F32-Task06] | P1 | 6 | Generador de Formularios Web Dinámicos Vinculado a Plantillas PDF | `js/ui-common.js`, `backend/user-service/Code.gs` | F32-07, F32-08 | [ ] Pendiente |
| [F32-Task07] | P1 | 7 | Captura Real de Firmas Manuscritas y Generación de Códigos QR de Verificación | `js/teacher.js`, `backend/accounting-service/Code.gs` | F32-04, F32-08 | [ ] Pendiente |
| [F32-Task08] | P1 | 8 | Autoguardado, Recuperación de Borradores y Control de Concurrencia del Editor | `js/teacher.js`, `backend/accounting-service/Code.gs` | F32-09 | [ ] Pendiente |
| [F32-Task11] | P1 | 9 | Suite Automatizada de Pruebas de Fidelidad Geométrica, Compatibilidad y Regresión PDF | `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` | F32-11 | [ ] Pendiente |
| [F32-Task13] | P1 | 10 | Motor Unificado de Reglas de Validación y Restricciones de Formularios | `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` | F32-07, F32-08 | [ ] Pendiente |
| [F32-Task09] | P2 | 11 | Detector Heurístico de Líneas Guía, Casillas y Espacios de Captura | `js/teacher.js` | F32-02 | [ ] Pendiente |
| [F32-Task10] | P2 | 12 | Motor OCR y Reconocimiento Semántico Asistido para Documentos Escaneados | `backend/developer-service/Code.gs`, `js/teacher.js` | F32-02, F32-10 | [ ] Pendiente |
| [F32-Task12] | P2 | 13 | Biblioteca de Plantillas, Duplicación y Reutilización de Formatos Institucionales | `backend/accounting-service/Code.gs`, `teacher-dashboard.html` | F32-01, F32-09 | [ ] Pendiente |

---
---
### [TASK-446] BLOQUE 3. RECONOCIMIENTO AUTOMÁTICO Y PROCESAMIENTO INTELIGENTE (P2)

---
### [TASK-447] [F32-Task09] [P2] Detector Heurístico de Líneas Guía, Casillas y Espacios de Captura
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
  - [ ] Identifica con éxito líneas de llenado y casillas en formularios estructurados.
  - [ ] El diseñador puede aceptar o rechazar sugerencias con un solo clic.
  - [ ] Las cajas aceptadas se integran normalmente al conjunto de campos con coordenadas normalizadas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-448] [F32-Task10] [P2] Motor OCR y Reconocimiento Semántico Asistido para Documentos Escaneados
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

---
---
### [TASK-449] [F32-Task12] [P2] Biblioteca de Plantillas, Duplicación y Reutilización de Formatos Institucionales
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

---

# FASE 33: FORMULARIOS INSTITUCIONALES Y TRÁMITES DIGITALES

## RESUMEN DE SUB-CAPACIDADES Y TAREAS TÉCNICAS (FASE 33)

| ID | Prioridad | Orden Secuencial | Tarea Técnica / Requisito | Componentes Principales | Subcapacidad | Estado |
|---|---|---|---|---|---|---|
| [F33-Task01] | P0 | 1 | Motor de Modalidades de Trámite: Formulario en Línea, Descarga Vacía e Impresión Física | `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs` | F33-01, F33-03 | [ ] Pendiente |
| [F33-Task02] | P0 | 2 | Persistencia de Borradores en Servidor y Sincronización Multidispositivo | `backend/user-service/Code.gs`, `js/student.js`, `js/ui-common.js` | F33-04 | [ ] Pendiente |
| [F33-Task03] | P0 | 3 | Subsanación Granular y Congelamiento de Campos Validados | `backend/user-service/Code.gs`, `js/student.js` | F33-10, F33-11 | [ ] Pendiente |
| [F33-Task10] | P1 | 4 | Suite Automatizada de Pruebas del Ciclo de Vida de Trámites y Regresión | `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` | F33-14, F33-16 | [ ] Pendiente |
| [F33-Task04] | P1 | 5 | Consola Unificada de Gestión de Trámites y Bandejas Operativas por SLA | `dashboards/dashboard-secretaria.html`, `dashboards/dashboard-direccion.html` | F33-16 | [ ] Pendiente |
| [F33-Task05] | P1 | 6 | Motor de Distribución Dinámica, Asignación Automática y Delegación Temporal | `backend/user-service/Code.gs` | F33-08, F33-09 | [ ] Pendiente |
| [F33-Task06] | P1 | 7 | Validaciones Cruzadas Institucionales y Detección Inteligente de Trámites Duplicados | `backend/user-service/Code.gs`, `backend/academic-service/Code.gs` | F33-05, F33-07 | [ ] Pendiente |
| [F33-Task07] | P1 | 8 | Fortalecimiento de la Trazabilidad Documental, Integridad Criptográfica y Ciclo de Vida de Firmas | `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs` | F33-12, F33-14 | [ ] Pendiente |
| [F33-Task09] | P2 | 9 | Constancias de Recepción Física con Código QR y Verificación Documental | `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs` | F33-03, F33-13 | [ ] Pendiente |
| [F33-Task08] | P2 | 10 | Paquetes de Trámites Agrupados y Solicitudes Recurrentes Anuales | `backend/user-service/Code.gs`, `js/student.js` | F33-01, F33-03 | [ ] Pendiente |

---
---
### [TASK-450] BLOQUE 3. AUTOMATIZACIÓN AVANZADA Y AMPLIACIÓN DE CAPACIDADES (P2)

---
### [TASK-451] [F33-Task09] [P2] Constancias de Recepción Física con Código QR y Verificación Documental
- **Orden de Ejecución:** 9
- **Prioridad:** P2 (Media)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generatePhysicalFilingReceiptPdf`)
  - `backend/user-service/Code.gs`
  - Hoja: `ConstanciasRecepcionFisica`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F33-03, F33-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-03, F33-13) y Plan de Implementación F33-Task09.
- **Problema Detectado y Riesgos:**
