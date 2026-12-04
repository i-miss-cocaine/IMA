- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.8) y Matriz CAR-F39-08.
- **Problema Detectado y Riesgos:**
  Los formularios institucionales dinámicos se definen manualmente mediante complejas estructuras JSON. No existe un asistente que analice formatos tradicionales (PDF, Word, imágenes) y proponga formularios web interactivos, ralentizando la transición digital de trámites escolares.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis y propuesta automática de campos:*
     - Analizar documentos de origen (DOCX, PDF vectorial o escaneado con OCR, imágenes) y detectar etiquetas, campos de texto, números, fechas, casillas, selecciones y firmas.
     - Generar propuesta estructurada en `FormulariosInstitucionales`: nombre, descripción, departamento, secciones y campos tipificados.
     - Sugerir vinculación automática con datos ya existentes en la plataforma (nombre, identidad, grado) para evitar capturas redundantes.
  2. *Editor visual y aprobación obligatoria:*
     - Editor interactivo para reordenar secciones, personalizar etiquetas, tipos de datos y validaciones.
     - La generación asistida siempre produce un `Borrador`; se prohíbe la publicación automática sin revisión y aprobación formal humana.
- **Criterios de Aceptación:**
  - [ ] Analiza un formulario tradicional proponiendo una estructura digital editable de campos.
  - [ ] Vincula campos con expedientes institucionales existentes evitando pedir datos ya conocidos.
  - [ ] El formulario solo se publica tras aprobación de Dirección/Secretaría conservando el documento de origen.
- **Dependencias:** F39-Task08, F39-Task09, F39-Task10.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12494-12519; clave TASK-339; asignación única: Secretaria -->

---

<!-- ID: TASK-339 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-339] [P1] Implementación de detección inteligente de documentos similares y duplicados potenciales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 12 (Detección de similitud difusa y documentos re-escaneados)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`detectDocumentSimilarity`, `getSimilarDocumentCandidates`)
  - Hoja de Cálculo: `RevisionDuplicadosDocumentales`
- **Subcapacidades Relacionadas:** 3.4.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.4) y Matriz CAR-F39-04.
- **Problema Detectado y Riesgos:**
  SHA-256 detecta únicamente duplicados binarios exactos. Documentos escaneados nuevamente con diferente resolución, copias con nombres ligeramente distintos o archivos con pequeñas variaciones de formato pasan desapercibidos, acumulando duplicaciones en los expedientes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Algoritmo de similitud documental:*
     - Comparar texto extraído normalizado (sin espacios extras ni tildes), identificadores institucionales, fechas, nombres y metadatos clave.
     - Clasificar en: duplicado exacto (hash idéntico), duplicado probable (mismos datos clave y texto similar), documento relacionado (mismo expediente/trámite) y documento diferente.
  2. *Bandeja de revisión comparativa:*
     - Mostrar documentos candidatos lado a lado resaltando datos coincidentes y diferencias.
     - Permitir confirmar duplicidad, conservar ambos documentos vinculados o descartar la coincidencia. Prohibir la eliminación o fusión automática sin intervención humana.
- **Criterios de Aceptación:**
  - [ ] Reconoce como duplicado probable un documento re-escaneado a diferente resolución.
  - [ ] Identifica documentos equivalentes que poseen nombres de archivo distintos.
  - [ ] La bandeja comparativa permite resolver la ambigüedad y conserva el registro de la decisión.
- **Dependencias:** F39-Task04, F39-Task07, F39-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12520-12546; clave TASK-340; asignación única: Secretaria -->

---

<!-- ID: TASK-340 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-340] [P1] Implementación de búsqueda documental unificada por metadatos y contenido
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 13 (Indexación y motor de búsqueda documental transversal)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`searchDocumentsByMetadataAndContent`, `rebuildDocumentSearchIndex`)
  - `js/secretary.js`, `js/teacher.js`
  - Hoja de Cálculo: `IndiceBusquedaDocumental`
- **Subcapacidades Relacionadas:** 4.5.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 4 (4.5) y Matriz CAR-F39-14.
- **Problema Detectado y Riesgos:**
  Localizar un documento histórico o expediente archivado exige conocer su carpeta exacta o nombre de archivo. No existe una búsqueda unificada que permita localizar archivos por metadatos combinados ni por texto contenido en PDFs u OCRs.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Búsqueda avanzada multicriterio:*
     - Búsqueda combinada por: nombre, tipo documental, departamento, estudiante, docente, identidad/DNI, número de acta, rango de fechas y estado de digitalización.
     - Búsqueda por contenido en texto indexado de PDFs y documentos procesados por OCR.
  2. *Seguridad y rendimiento:*
     - Mantener un índice estructurado en `IndiceBusquedaDocumental` para evitar recorrer archivos en Google Drive en tiempo real.
     - Respetar estrictamente los permisos del usuario activo: la búsqueda no debe devolver resultados de expedientes o departamentos no autorizados.
- **Criterios de Aceptación:**
  - [ ] Localiza documentos mediante palabras contenidas únicamente en el texto extraído u OCR.
  - [ ] Permite combinar filtros de departamento, estudiante, tipo y fecha en una sola consulta.
  - [ ] Los usuarios sin permisos sobre un departamento no visualizan sus documentos en los resultados.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12602-12630; clave TASK-343; asignación única: Secretaria -->

---

<!-- ID: TASK-343 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-343] [P1] Desarrollo de mecanismos de convivencia entre documentos tradicionales y registros digitales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 16 (Operación híbrida y coexistencia sin disrupción institucional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`setDepartmentTransitionStatus`, `getDepartmentTransitionStatus`)
  - `backend/user-service/Code.gs`
  - Hoja de Cálculo: `EstadoTransicionDepartamental`
- **Subcapacidades Relacionadas:** 3.12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.12) y Matriz CAR-F39-12.
- **Problema Detectado y Riesgos:**
  Forzar a todos los departamentos a abandonar simultáneamente sus archivos tradicionales genera caos operativo. Se requiere un modelo formal de transición que permita la convivencia ordenada de procedimientos físicos, hojas Excel y registros nativos digitales sin contradicciones.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estados de transición independientes por departamento:*
     - Auto-crear la hoja `EstadoTransicionDepartamental` (`Departamento`, `NivelTransicion`, `ProcedimientosDigitalizadosJSON`, `ProcedimientosTradicionalesJSON`, `FuenteOficialAutorizadaJSON`, `FechaInicio`, `FechaConsolidacion`).
     - Niveles de transición: `Operacion_Tradicional`, `Transicion_Iniciada`, `Operacion_Hibrida`, `Digitalizacion_Parcial`, `Operacion_Digital_Predominante`, `Digital_Consolidada`.
     - Permitir que Secretaría opere en modo digital mientras Recursos Humanos conserva expedientes físicos en transición.
  2. *Identificación de fuente oficial y resolución de discrepancias:*
     - Cada procedimiento debe definir explícitamente su fuente oficial autorizada durante la fase híbrida.
     - Detectar discrepancias entre registros tradicionales y digitales, requiriendo revisión humana antes de sincronizaciones automáticas.
- **Criterios de Aceptación:**
  - [ ] Dos departamentos pueden operar en diferentes niveles de transición sin interferir entre sí.
  - [ ] Los procesos tradicionales se mantienen consultables mientras se implementa su equivalente digital.
  - [ ] El sistema identifica con precisión la fuente oficial autorizada para cada procedimiento.
  - [ ] Se detectan discrepancias entre archivos legados y registros digitales alertando para su resolución.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task14.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12631-12658; clave TASK-344; asignación única: Secretaria -->

---

<!-- ID: TASK-344 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-344] [P1] Implementación de recuperación, reversión y control de importaciones documentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 17 (Resiliencia operativa, reintentos selectivos y desecho seguro de lotes)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`revertDocumentImportBatch`, `retryFailedDocumentsInBatch`)
  - Hoja de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** 3.2, 4.2.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.2), Matriz CAR-F39-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Si una importación masiva de documentos o registros falla a mitad de camino, no existe reanudación completa ni reintentos selectivos de archivos fallidos. Asimismo, no se dispone de un mecanismo de reversión segura que desmonte una carga defectuosa sin borrar documentos legítimos preexistentes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Reanudación y reintentos selectivos:*
     - Identificar qué archivos del lote fueron procesados, cuáles fallaron y cuáles quedaron pendientes.
     - Permitir seleccionar únicamente los archivos fallidos y reintentar su procesamiento sin volver a procesar los documentos ya confirmados.
  2. *Reversión controlada de lotes:*
     - Implementar `revertDocumentImportBatch(payload)` que identifique documentos y registros creados por el lote.
     - Validar que los registros no hayan sido modificados posteriormente ni tengan transacciones dependientes (ej. calificaciones asentadas sobre matrículas importadas).
     - Mostrar comparativa previa de los cambios que se desharán y exigir confirmación explícita auditada en bitácora.
- **Criterios de Aceptación:**
  - [ ] Reanuda lotes interrumpidos procesando únicamente los archivos pendientes.
  - [ ] Permite reintentar exclusivamente los archivos que arrojaron error sin duplicar los exitosos.
  - [ ] Revierte un lote de importación sin modificaciones posteriores restaurando el estado original.
  - [ ] Bloquea la reversión de registros que ya tienen operaciones institucionales dependientes.
- **Dependencias:** F39-Task02, F39-Task04, F39-Task05, F39-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12659-12690; clave TASK-345; asignación única: Secretaria -->

---

<!-- ID: TASK-345 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-07.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-345] [P1] Crear conciliación documental entre Google Drive y los registros institucionales (F40-08)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** evidencia técnica 4; falta de detección general de archivos/carpetas inexistentes, movidos, inaccesibles, huérfanos o con referencias rotas.
- **Acción ejecutable:** ejecutar conciliación entre IDs de Drive y registros institucionales; detectar discrepancias sin borrar datos automáticamente; registrar estado, causa y acción de reparación autorizada.
- **Criterios de aceptación:** la conciliación identifica archivos faltantes, movidos, inaccesibles, huérfanos y referencias rotas; los resultados son trazables y la reparación respeta permisos y conserva historial.
- **Estado/prioridad:** conservar los valores vigentes de TASK-345.
- Conciliar periódicamente archivos existentes con sus referencias en los registros institucionales.
- Detectar y reportar archivos huérfanos, referencias inexistentes, documentos duplicados y discrepancias de propietario/ubicación.
- Conservar resultados de conciliación y trazabilidad de las correcciones, sin eliminar ni mover archivos automáticamente sin autorización.

**Dependencias y límites:** las tareas se mantienen separadas según su responsabilidad: integridad/orquestación (AUD-NG-146), cobertura binaria (TASK-151), recuperación integral (TASK-152), salvaguarda (TASK-087), granularidad (TASK-251), continuidad (TASK-079), ciclo de vida (TASK-149/TASK-150), capacidad (TASK-064) y conciliación (TASK-345). No se crea una tarea adicional ni se cambia el estado de ninguna tarea existente.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 15 (Auditoría periódica de salud documental Drive vs Sheets)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`reconcileDocumentStorageIntegrity`)
  - Google Drive institucional (`DriveApp`)
  - Hoja de Cálculo: `AuditoriaSaludDocumental`
- **Subcapacidades Relacionadas:** F40-22, F40-23.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-22, F40-23) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No se comparan sistemáticamente los archivos en Drive contra las hojas de cálculo. Existen archivos huérfanos sin registro, registros que apuntan a archivos eliminados y discrepancias de contenido silenciosas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cruce sistemático de almacenamiento:*
     - Conciliar carpetas de Drive contra: Documentos académicos, Documentos laborales, Comprobantes de pago, Plantillas y emitidos, Historial de versiones.
     - Detectar: Archivo en Drive sin registro, Registro sin archivo físico, Archivo compartido injustificadamente, IDs inválidos, Versión discrepante, Hash alterado, Documentos dispuestos que siguen accesibles, Registros duplicados.
     - Diferenciar archivos huérfanos de archivos compartidos legítimamente por varios expedientes.
  2. *Ejecución por lotes y resolución asistida:*
     - Ejecución programada y manual autorizada. Paginación y control de tiempo de ejecución para evitar límites de GAS.
     - Filtros por carpeta, categoría, departamento, discrepancia y fecha.
     - Acciones controladas: Revisar, Vincular a registro existente, Marcar como duplicado, Solicitar recuperación, Solicitar disposición, Excluir del inventario con justificación.
     - Prohibir vinculación o eliminación automática en casos ambiguos.
- **Criterios de Aceptación:**
  - [ ] Registros consistentes pasan la conciliación sin alertas.
