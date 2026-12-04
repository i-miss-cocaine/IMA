- **Evidencia de cierre:** pendiente; el helper actual no consulta fuentes, usa nombres de propiedades incompatibles y no se localizaron consumidores conectados.
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 9 (Eficiencia operativa y seguimiento de vencimientos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUserWorkInbox`, `calculateRequestSlaMetrics`, `getDepartmentalWorkInbox`)
  - `js/student.js`, `js/teacher.js`, `js/accounting.js`
  - Hoja de Cálculo: `ConfiguracionSLA`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F34-01, F34-03, F34-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-01), Matriz CAR-F34-01 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe una bandeja departamental mediante `getDepartmentalWorkInbox`, pero no una vista personal unificada que consolide todos los documentos asignados nominalmente a un usuario independientemente del departamento de procedencia. Tampoco existen indicadores para detectar solicitudes próximas a vencer o atrasadas respecto a los tiempos máximos de respuesta (SLA), generando cuellos de botella no detectados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja personal unificada:*
     - Implementar `getUserWorkInbox(payload)` que reúna todas las tareas y solicitudes asignadas directamente a la persona (`userId`), segregando:
       * Tareas asignadas nominalmente al usuario como responsable principal.
       * Solicitudes asignadas al departamento (pendientes de toma de responsabilidad).
       * Trámites en los que participa como revisor colegiado.
       * Documentos donde solo debe registrar toma de conocimiento.
       * Historial de solicitudes que ya atendió.
  2. *Motor de cálculo de SLA y tiempos de atención:*
     - Auto-crear la hoja `ConfiguracionSLA` (`TipoTramite`, `Departamento`, `Prioridad`, `PlazoMaximoHoras`, `HorasAlertaVencimiento`).
     - Calcular en tiempo real: tiempo transcurrido desde la recepción, tiempo desde la última asignación, tiempo restante antes de vencer el SLA y tiempo de retraso.
     - Categorizar visualmente: `En Plazo`, `Próximo a Vencer` (alerta ámbar), `Vencido` (alerta roja), `Suspendido por Causa Justificada` y `Resuelto`.
     - Permitir suspender justificadamente el cómputo de SLA cuando el trámite esté en espera de información externa requerida al solicitante.
     - Indicadores agregados para Dirección que identifiquen acumulación de solicitudes por departamento o funcionario.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `CONSIDERAR_DIAS_HABILES_EN_SLA`: Valores `DIAS_HABILES_EXCLUIR_FINES_Y_FERIADOS` vs. `DIAS_CALENDARIO_CORRIDOS`.
- **Criterios de Aceptación:**
  - [ ] Un funcionario consulta en su bandeja personal todos los documentos asignados a su persona provenientes de distintos departamentos.
  - [ ] Los documentos departamentales no asignados nominalmente se distinguen claramente de las tareas personales.
  - [ ] El tiempo restante de atención se calcula con exactitud según la prioridad y el SLA configurado.
  - [ ] Las solicitudes vencidas se identifican con alerta visual destacada y notifican al supervisor si aplica escalamiento.
  - [ ] Suspender una solicitud por requerimiento de subsanación detiene correctamente el cómputo del SLA.
  - [ ] La Dirección puede consultar métricas consolidadas de tiempos de respuesta por departamento.
- **Dependencias:** F34-Task05 (asignaciones estructuradas), sistema de notificaciones y permisos.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - **AUD-NG-204 (CRÍTICO/P0):** getDepartmentalWorkInbox (backend/user-service/Code.gs:3916-3939) recibe departamento/authRole del payload; si departamento normalizado es direccion o administrador incluye todas las filas. RBAC acredita permiso de acción, pero no restringe registros a la unidad efectiva del usuario.
  - getUserWorkInbox, declarado como componente de esta tarea, no existe en la versión inspeccionada de backend/user-service/Code.gs. TASK-221 debe consolidar tareas y aprobaciones; TASK-318 debe aportar asignaciones personales, solicitudes departamentales pendientes de toma, historial y métricas SLA.
  - **Criterios adicionales:** cambiar el departamento del payload no amplía resultados; identidad/departamento se derivan de sesión y asignación vigente; las tareas personales y departamentales se distinguen; la bandeja unificada consume solo fuentes autorizadas.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12351-12377; clave TASK-334; asignación única: Secretaria -->

---

<!-- ID: TASK-334 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-334] [P1] Guía especializada para emisión y gestión de documentos oficiales con CUV
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Orientación en emisión documental y validez jurídica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/teacher.js`
  - Dashboard: `teacher-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La emisión de constancias, certificados y reportes oficiales con Código Único de Verificación (CUV) genera documentos legales con validez pública. Si el usuario no comprende los requisitos previos o intenta modificar un documento ya emitido, se generan inconsistencias documentales y riesgos de anulación.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-DOCUMENT-CUV`):*
     - *Paso 1: Preparación:* Selección de plantilla oficial, datos del estudiante, período y validación de solvencia o requisitos académicos.
     - *Paso 2: Previsualización:* Revisión del borrador en pantalla antes del estampado definitivo.
     - *Paso 3: Emisión Oficial con CUV:* Explicar qué representa el CUV, la generación del correlativo anual y la inmutabilidad del registro en `DocumentosEscolaresEmitidos`.
     - *Paso 4: Verificación Pública y Descarga:* Explicar cómo terceros pueden consultar la autenticidad del documento mediante el portal de verificación CUV con código QR o identificador.
     - *Paso 5: Correcciones y Reemisiones:* Aclarar que un documento oficial emitido no se edita directamente; se debe anular con motivo registrado y emitir un nuevo correlativo.
- **Criterios de Aceptación:**
  - [ ] La guía acompaña el proceso de emisión documental explicando las condiciones indispensables para emitir.
  - [ ] Se advierte claramente sobre la inmutabilidad del CUV y el procedimiento de reemisión.
  - [ ] Solo los roles autorizados (Secretaría, Dirección) tienen acceso a visualizar esta guía.
- **Dependencias:** F38-Task02, F38-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12378-12407; clave TASK-335; asignación única: Secretaria -->

---

<!-- ID: TASK-335 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-335] [P1] Implementación de procesamiento OCR para documentos escaneados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Extracción de texto e indexación en imágenes/PDF raster)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`processDocumentOCR`, `extractDocumentMetadataFromOCR`)
  - `js/teacher.js`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** 4.1.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.1), Matriz CAR-F39-13 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los documentos PDF escaneados e imágenes de actas históricas no contienen texto seleccionable, impidiendo la búsqueda por contenido, la indexación documental y la extracción automática de datos hacia los expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y servicio OCR en español:*
     - Identificar automáticamente PDFs escaneados y páginas con imágenes rasterizadas que requieran OCR.
     - Implementar servicio de reconocimiento óptico de caracteres para español que procese múltiples páginas, detecte bloques de texto, párrafos y tablas.
     - Mantener la relación biunívoca entre el texto extraído y su página de origen, aplicando correcciones de orientación y rotación.
  2. *Extracción de campos y revisión humana:*
     - Detectar entidades clave: nombres, identidades, fechas, números de acta y notas.
     - Mostrar el texto extraído junto a la imagen original resaltando niveles de confianza (baja confianza en ámbar).
     - No convertir datos de OCR en registros oficiales sin validación humana.
     - Indexar el texto reconocido para habilitar búsquedas documentales por contenido respetando permisos.
- **Criterios de Aceptación:**
  - [ ] Procesa PDFs escaneados reconociendo texto impreso en español sin alterar la imagen original.
  - [ ] Muestra el texto extraído en paralelo al documento original permitiendo correcciones manuales.
  - [ ] La información extraída por OCR no genera registros oficiales sin validación y aprobación humana.
  - [ ] El texto reconocido queda indexado permitiendo localizar el documento mediante búsquedas por contenido.
- **Dependencias:** F39-Task03, F39-Task05, F39-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12408-12437; clave TASK-336; asignación única: Secretaria -->

---

<!-- ID: TASK-336 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-336] [P1] Implementación de conversión estructural de documentos Word a plantillas institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 9 (Conversión de formatos DOCX a plantillas reutilizables)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`convertWordDocumentToTemplate`, `configureSchoolDocumentTemplate`)
  - `js/teacher.js`, `teacher-dashboard.html`
  - Hoja de Cálculo: `PlantillasEscolares`
- **Subcapacidades Relacionadas:** 3.7.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.7) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma dispone de un editor visual para PDFs, pero no puede procesar documentos Word (.docx) tradicionales para extraer su estructura de tablas y campos variables, obligando al personal a rediseñar formatos desde cero.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis estructural de archivos DOCX:*
     - Analizar la estructura interna de archivos Word: párrafos, tablas, celdas, bordes, encabezados, controles de contenido e imágenes incrustadas.
     - Detectar posibles campos variables (nombre del estudiante, identidad, grado, fecha, firma) diferenciándolos del texto fijo.
  2. *Conversión asistida a plantilla CUV:*
     - Presentar vista previa de la estructura identificada con los campos detectados.
     - Permitir al usuario confirmar campos, ajustar etiquetas, definir tipos de datos y obligatoriedad.
     - Generar plantillas compatibles con el emisor institucional de documentos con Código Único de Verificación (CUV).
     - Conservar el archivo DOCX original intacto en la carpeta de custodia.
- **Criterios de Aceptación:**
  - [ ] Importar un archivo DOCX identificando tablas y campos variables de formulario.
  - [ ] Permite ajustar y corregir manualmente los campos propuestos antes de generar la plantilla.
  - [ ] Genera una plantilla funcional utilizable para emitir documentos con código CUV.
  - [ ] El documento Word original permanece inalterado en almacenamiento.
- **Dependencias:** F39-Task03, F39-Task05, F39-Task10.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12438-12465; clave TASK-337; asignación única: Secretaria -->

---

<!-- ID: TASK-337 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-337] [P1] Optimización del catálogo institucional de documentos, plantillas y formatos oficiales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 10 (Gobernanza del catálogo de plantillas y control de vigencias)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`configureSchoolDocumentTemplate`, `getSchoolDocumentTemplates`, `deprecateDocumentTemplate`)
  - Hoja de Cálculo: `PlantillasEscolares`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** 3.9.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.9) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El catálogo `PlantillasEscolares` está operativo, pero carece de un control estricto de vigencias temporales, estados de aprobación formal y trazabilidad de plantillas sustituidas, arriesgando que formatos vencidos o no autorizados se utilicen para emitir certificados oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Organización y control de versiones y vigencias:*
     - Organizar formatos por departamento, área, tipo documental, vigencia y nivel de acceso.
     - Ciclo de vida con estados: `Borrador`, `En_Revision`, `Aprobada`, `Publicada`, `Suspendida`, `Vencida`, `Archivada`.
     - Establecer fechas de entrada en vigor y fechas de vencimiento; impedir la emisión automática con plantillas vencidas o suspendidas.
     - Conservar la relación histórica entre los documentos emitidos y la versión exacta de plantilla utilizada al momento de la emisión.
  2. *Flujo de aprobación:*
     - Exigir aprobación formal de revisores asignados por departamento antes de publicar una plantilla como formato oficial.
- **Criterios de Aceptación:**
  - [ ] Permite crear nuevas versiones de plantillas manteniendo las versiones anteriores como históricas.
  - [ ] Bloquea la emisión de documentos utilizando plantillas vencidas o no aprobadas.
  - [ ] Todo documento emitido permite consultar la versión exacta de plantilla con la que fue generado.
  - [ ] La verificación de documentos previamente emitidos mediante CUV permanece inalterada.
- **Dependencias:** F39-Task09, componentes existentes de emisión CUV.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12466-12493; clave TASK-338; asignación única: Secretaria -->

---

<!-- ID: TASK-338 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-338] [P1] Implementación del asistente inteligente para generar formularios desde documentos existentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 11 (Generación guiada de formularios digitales)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`proposeDigitalFormFromDocument`, `saveInstitutionalForm`)
  - `teacher-dashboard.html`, `js/teacher.js`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** 3.8.
