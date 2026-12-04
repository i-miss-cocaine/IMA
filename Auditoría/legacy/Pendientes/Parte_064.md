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

---
---
### [TASK-337] [F39-Task10] [P1] Optimización del catálogo institucional de documentos, plantillas y formatos oficiales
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

---
---
### [TASK-338] [F39-Task11] [P1] Implementación del asistente inteligente para generar formularios desde documentos existentes
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 11 (Generación guiada de formularios digitales)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`proposeDigitalFormFromDocument`, `saveInstitutionalForm`)
  - `teacher-dashboard.html`, `js/teacher.js`
  - Hoja de Cálculo: `FormulariosInstitucionales`
- **Subcapacidades Relacionadas:** 3.8.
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

---
---
### [TASK-339] [F39-Task12] [P1] Implementación de detección inteligente de documentos similares y duplicados potenciales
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

---
---
### [TASK-340] [F39-Task13] [P1] Implementación de búsqueda documental unificada por metadatos y contenido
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

---
---
### [TASK-341] [F39-Task14] [P1] Implementación del tablero directivo de avance de digitalización por departamento
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 14 (Supervisión institucional y gobernanza del proceso de transición)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`getDigitizationProgressReport`)
  - `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `InventarioDocumentalLegado`, `RegistroEventos`
- **Subcapacidades Relacionadas:** 3.11, 3.12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección C (3.11) y Matriz CAR-F39-11.
- **Problema Detectado y Riesgos:**
  La Dirección institucional no dispone de indicadores consolidados para medir el avance del plan de digitalización. Se desconoce qué porcentaje de documentos históricos han sido migrados en Secretaría frente a Contabilidad o RRHH, impidiendo detectar retrasos en la transición.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Panel de control e indicadores en tiempo real:*
     - Implementar `getDigitizationProgressReport(payload)` que compute sobre `InventarioDocumentalLegado`: total inventariado, documentos pendientes, en proceso, digitalizados, validados, rechazados y duplicados resueltos.
     - Métricas independientes por departamento (Secretaría, Contabilidad, Recursos Humanos, Dirección).
     - Fórmulas de avance diferenciadas: cobertura de inventario, progreso de importación y progreso de validación.
  2. *Seguimiento temporal e incidencias:*
     - Evolución temporal del avance y acceso directo a incidencias pendientes (archivos corruptos, duplicados sin resolver, documentos sin expediente asignado).
     - Exportación de informes en Excel y PDF para rendición de cuentas institucional.
- **Criterios de Aceptación:**
  - [ ] El panel directivo muestra métricas consolidadas y desglosadas por departamento en tiempo real.
  - [ ] Diferencia claramente entre documentos simplemente cargados y documentos formalmente validados.
  - [ ] Permite identificar cuellos de botella e incidencias pendientes con acceso directo a su resolución.
- **Dependencias:** F39-Task01, F39-Task02, F39-Task03, F39-Task04, F39-Task07, F39-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-342] [F39-Task15] [P1] Implementación de seguimiento operativo y gestión de tareas de digitalización
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 15 (Asignación y workflow de trabajo operativo de digitalización)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`assignDigitizationTask`, `getDigitizationTasks`, `updateDigitizationTaskStatus`)
  - Hoja de Cálculo: `TareasDigitalizacion`
- **Subcapacidades Relacionadas:** 3.1, 3.11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md` / Sección 3.11, 3.12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La digitalización involucra múltiples actores (digitalizadores, revisores, secretarios, archivistas) sin un flujo estructurado de tareas. Las actividades se gestionan verbalmente, provocando tareas abandonadas, demoras sin responsable identificado y falta de rendición de cuentas operativa.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Asignación y estados de actividades de digitalización:*
     - Auto-crear la hoja `TareasDigitalizacion` (`TareaId`, `DocumentoId`, `Departamento`, `ResponsableUserId`, `TipoActividad`, `Estado`, `FechaAsignacion`, `FechaInicio`, `FechaFinalizacion`, `Observaciones`).
     - Tipos de actividad: clasificar archivos, escanear físicos, validar datos, resolver duplicados, vincular expedientes, aprobar plantillas.
     - Estados de flujo: `Pendiente`, `Asignada`, `En_Proceso`, `En_Revision`, `Observada`, `Completada`, `Cancelada`.
  2. *Colaboración y notificaciones:*
     - Permitir transferir tareas entre responsables conservando trazabilidad.
     - Notificaciones automáticas al asignar tareas o detectar inconsistencias que requieran revisión.
- **Criterios de Aceptación:**
  - [ ] Permite asignar actividades de digitalización a responsables específicos vinculadas a documentos del inventario.
  - [ ] Registra el ciclo de vida completo de cada tarea con fechas de inicio y finalización.
  - [ ] Notifica al responsable asignado y muestra tareas pendientes en su bandeja de trabajo.
- **Dependencias:** F39-Task01, F39-Task14.
- **Estado:** [ ] Pendiente

---
---
### [TASK-343] [F39-Task16] [P1] Desarrollo de mecanismos de convivencia entre documentos tradicionales y registros digitales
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
