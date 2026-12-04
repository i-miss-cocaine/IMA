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
  - [ ] Desvincular un empleado identifica y lista todos sus permisos documentales asociados.
  - [ ] Cambios de rol recalculan y restringen accesos que ya no correspondan a sus nuevas funciones.
  - [ ] Permisos temporales finalizados dejan de dar acceso automáticamente.
  - [ ] La revocación de accesos no altera la trazabilidad histórica ni elimina documentos creados por el usuario.
- **Dependencias:** F40-Task01, F40-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-347] [F40-Task17] [P1] Incorporar detección de actividad documental anómala y alertas de seguridad (F40-15)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 17 (Monitoreo de seguridad y detección de exfiltración)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`detectAnomalousDocumentActivity`, `dispatchSecurityAlerts`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `AlertasSeguridadDocumental`
- **Subcapacidades Relacionadas:** F40-19.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-19) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No se generan alertas ante ráfagas de descargas masivas, consultas reiteradas a expedientes no asignados o intentos continuos de acceso denegado, dificultando la detección oportuna de incidentes de seguridad.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Evaluación heurística de patrones sobre la bitácora:*
     - Analizar `LogsSistema` y evaluar umbrales configurables por rol y periodo.
     - Detectar: Ráfagas de descargas masivas, Consultas repetitivas a expedientes de terceros, Intentos reiterados de acceso denegado, Descarga concentrada de categorías sensibles, Actividad fuera de horarios o ubicaciones habituales, Uso reiterado de enlaces vencidos/revocados.
  2. *Gestión de alertas e incidentes:*
     - Clasificar alertas por severidad (`INFO`, `WARN`, `CRITICAL`) con lista de eventos vinculados.
     - Asignar alerta a un oficial de seguridad o directivo para su investigación.
     - Opciones: Revisar, Cerrar, Escalar o Confirmar como actividad legítima justificada.
     - Medidas preventivas configurables: exigir reautenticación o suspender token temporalmente ante riesgos extremos.
- **Criterios de Aceptación:**
  - [ ] Superar el umbral configurado de descargas por minuto genera alerta de seguridad.
  - [ ] Intentos reiterados de acceso denegado disparan alerta con eventos relacionados.
  - [ ] Operaciones normales dentro de los umbrales no producen falsos positivos.
  - [ ] La investigación de la alerta conserva la resolución, responsable y fecha de cierre.
- **Dependencias:** F40-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-348] [F40-Task18] [P1] Ampliar las alertas de vencimiento documental y conservación (F40-16)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 18 (Alertas de vencimiento y revisión de retención)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`checkAndNotifyExpiringStudentDocuments`, `checkDocumentRetentionExpirations`)
  - `backend/accounting-service/Code.gs` (`checkExpiringEmployeeDocuments`)
  - Hoja de Cálculo: `AlertasVencimientoDocumental`
- **Subcapacidades Relacionadas:** F40-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-20) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Las alertas de vencimiento actuales se limitan a carnés o identidades de alumnos. No cubren contratos laborales, poderes de representación, pólizas ni fechas derivadas del calendario de retención documental.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ampliación de categorías y fechas objeto de monitoreo:*
     - Monitorear: Vencimiento de documentos oficiales, Vencimiento de autorizaciones/poderes, Fecha de revisión periódica, Fin de vigencia de plantillas CUV, Fecha de cierre de expediente, Inicio o fin de plazos de retención legal.
     - Configurar anticipación de alertas por tipo documental (ej. 30, 60 o 90 días antes).
  2. *Enrutamiento inteligente de alertas:*
     - Notificar a responsables según categoría y departamento.
     - Evitar notificaciones repetitivas sin cambio de estado.
     - Opciones: Marcar como atendida, Pospuesta o No aplicable con justificación.
     - Integración con Legal Hold: documentos con retención legal nunca deben sugerirse para disposición por simple vencimiento.
- **Criterios de Aceptación:**
  - [ ] Contratos laborales próximos a vencer notifican a Recursos Humanos con la anticipación configurada.
  - [ ] Documentos de identidad estudiantil mantienen sus notificaciones vigentes.
  - [ ] Revisiones de retención documental se programan y notifican oportunamente.
  - [ ] Documentos con retención legal activa son excluidos de sugerencias de destrucción.
- **Dependencias:** F40-Task11.
- **Estado:** [ ] Pendiente

---
---
### [TASK-349] [F40-Task19] [P1] Crear un panel de integridad, seguridad y salud documental (F40-17)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 19 (Tablero directivo de monitoreo de seguridad documental)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getDocumentSecurityDashboardData`)
  - `dashboard-direccion.html`, `js/config.js`
- **Subcapacidades Relacionadas:** F40-22.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-22) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe un panel visual para que la Dirección identifique discrepancias de hash, archivos huérfanos, accesos inseguros o fallos de respaldo, forzando auditorías manuales complejas sobre múltiples hojas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Métricas e indicadores consolidados de salud documental:*
     - Indicadores en tiempo real: Total de documentos registrados, Archivos físicos localizados en Drive, Archivos huérfanos, Registros sin archivo físico, Discrepancias de hash SHA-256, Documentos sin clasificación de sensibilidad, Permisos/enlaces públicos inseguros, Documentos bajo Legal Hold, Documentos próximos a vencer, Documentos pendientes de disposición, Respaldos exitosos/fallidos, Restauraciones ejecutadas.
  2. *Navegación y filtros operativos:*
     - Filtros por departamento, categoría, periodo y estado.
     - Mostrar fecha de última conciliación y respaldo.
     - Navegación directa hacia el detalle de cada incidencia según el rol del usuario.
     - Exportación de métricas e incidencias autorizadas.
     - Prohibir la exposición de enlaces directos o URLs públicas en el panel.
- **Criterios de Aceptación:**
  - [ ] El panel refleja inmediatamente los resultados de las conciliaciones de integridad.
  - [ ] Documentos alterados aparecen clasificados como incidencias de integridad.
  - [ ] Filtrar por departamento restringe la información a las atribuciones del usuario.
  - [ ] El panel no expone URLs directas a archivos privados ni contenidos sensibles sin autorización.
- **Dependencias:** F40-Task06, F40-Task08, F40-Task15, F40-Task13.
- **Estado:** [ ] Pendiente

---
---
### [TASK-350] [F40-Task20] [P1] Generar reportes de auditoría exportables, verificables y protegidos (F40-18)
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 20 (Evidencias de fiscalización externa e interna)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`exportVerifiableAuditReport`)
  - `backend/academic-service/Code.gs`
  - Hoja de Cálculo: `ReportesAuditoriaEmitidos`
- **Subcapacidades Relacionadas:** F40-24.
- **Origen del Hallazgo:** `AUDITORIA_FASE_40_SEGURIDAD_DOCUMENTAL_TRAZABILIDAD_Y_CONSERVACION.md` / Secciones C (F40-24) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `getAuditReport` entrega datos JSON crudos en pantalla, pero no genera reportes documentales firmados e inmutables que sirvan como evidencia formal para comités de fiscalización o revisiones externas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Generación de reportes multicriterio:*
     - Filtros por: Usuario, Documento, Expediente, Departamento, Categoría, Periodo, Operación, Incidente de seguridad.
     - Contenido: Eventos, resultados, responsables, versiones y referencias.
     - Diferenciar hechos registrados de alertas u observaciones del auditor.
     - Incluir fecha/hora de emisión, solicitante, filtros aplicados y alcance.
  2. *Sellado e inmutabilidad del reporte:*
     - Salidas en formatos legibles (PDF) y estructurados (CSV/JSON).
     - Incorporar hash SHA-256 del reporte exportado y manifiesto autenticado con HMAC institucional.
     - Respetar permisos del solicitante: no incluir datos que el auditor no esté autorizado a ver.
     - Registrar la emisión y descarga del reporte en la bitácora.
