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
  - [ ] Los procesos tradicionales se mantienen consultables mientras se implementa su equivalente digital.
  - [ ] El sistema identifica con precisión la fuente oficial autorizada para cada procedimiento.
  - [ ] Se detectan discrepancias entre archivos legados y registros digitales alertando para su resolución.
- **Dependencias:** F39-Task01, F39-Task05, F39-Task14.
- **Estado:** [ ] Pendiente

---
---
### [TASK-344] [F39-Task17] [P1] Implementación de recuperación, reversión y control de importaciones documentales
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

---
---
### [TASK-345] [F40-Task15] [P1] Crear conciliación documental entre Google Drive y los registros institucionales (F40-08)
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
  - [ ] Archivos borrados en Drive generan alerta de registro huérfano.
  - [ ] Archivos sueltos en Drive sin registro generan alerta de archivo huérfano.
  - [ ] Alteraciones en Drive sin actualización de hash generan alerta de discrepancia de integridad.
  - [ ] Las decisiones de saneamiento quedan registradas con usuario, fecha y motivo.
- **Dependencias:** F40-Task06, F40-Task13, F40-Task07.
- **Estado:** [ ] Pendiente

---
---
### [TASK-346] [F40-Task16] [P1] Implementar revisión automática de permisos obsoletos y accesos residuales (F40-14)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 16 (Gobernanza de identidades y depuración de accesos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`auditObsoletePermissions`, `revokeResidualAccess`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `AuditoriaPermisosResiduales`
- **Subcapacidades Relacionadas:** F40-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-18) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No se detectan permisos que deberían revocarse cuando un usuario cambia de departamento, finaliza contrato laboral, egresa un alumno o concluye una delegación temporal, dejando accesos residuales activos indefinidamente.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección de eventos institucionales de desvinculación:*
     - Relacionar permisos con eventos: Desvinculación laboral, Cambio de departamento, Cambio de rol, Fin de contrato, Egreso de estudiante, Cambio de tutor legal, Vencimiento de autorización temporal.
     - Identificar permisos directos, heredados y excepcionales en Drive y en la aplicación.
     - Generar alertas cuando cambie una relación institucional y persistan accesos incompatibles.
  2. *Flujo de revocación controlada:*
     - Revocación automática únicamente en permisos cuya política lo autorice expresamente.
     - En casos ambiguos, generar tarea de revisión para la autoridad responsable.
     - Preservar intactos los registros históricos de auditoría y autoría de documentos del usuario desvinculado.
- **Criterios de Aceptación:**
