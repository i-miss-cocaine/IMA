  - [ ] La reasignación traslada el registro a la hoja correcta conservando intacto su identificador institucional.
  - [ ] Las relaciones con pagos o matrículas permanecen válidas y consultables tras el traslado.
  - [ ] Si existe colisión o duplicado en el destino, la operación se detiene y solicita resolución explícita.
  - [ ] Toda reasignación asistida queda registrada con trazabilidad completa en la bitácora central.
- **Dependencias:** F37-Task01, F37-Task04, F37-Task05, F37-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12547-12574; clave TASK-341; asignación única: Dirección -->

---

<!-- ID: TASK-341 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-341] [P1] Implementación del tablero directivo de avance de digitalización por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12575-12601; clave TASK-342; asignación única: Dirección -->

---

<!-- ID: TASK-342 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-342] [P1] Implementación de seguimiento operativo y gestión de tareas de digitalización
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12721-12750; clave TASK-347; asignación única: Dirección -->

---

<!-- ID: TASK-347 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-347] [P1] Incorporar detección de actividad documental anómala y alertas de seguridad (F40-15)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12781-12809; clave TASK-349; asignación única: Dirección -->

---

<!-- ID: TASK-349 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-349] [P1] Crear un panel de integridad, seguridad y salud documental (F40-17)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12810-12842; clave TASK-350; asignación única: Dirección -->

---

<!-- ID: TASK-350 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-350] [P1] Generar reportes de auditoría exportables, verificables y protegidos (F40-18)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
     - Permitir verificar retrospectivamente que el reporte exportado no ha sido adulterado.
- **Criterios de Aceptación:**
  - [ ] Generar un reporte por documento o periodo produce un archivo sellado con hash SHA-256.
  - [ ] Intentos de incluir documentos fuera del alcance del auditor son excluidos.
  - [ ] Modificar el PDF o CSV exportado hace fallar la verificación de autenticidad del reporte.
  - [ ] La emisión del reporte queda registrada en `ReportesAuditoriaEmitidos` con su firma.
- **Dependencias:** F40-Task06, F40-Task09, F40-Task08.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13268-13305; clave TASK-365; asignación única: Dirección -->

---

<!-- ID: TASK-404 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T07.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-404] [P2] [Alertas y Monitoreo - Ampliación de Alertas Tempranas a Indicadores Financieros y Operativos]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** FASE2-T07, sección de alertas financieras.
- **Severidad:** Alto.
- **Objetivo:** convertir el cálculo de mora en una alerta operativa verificable.
- **Acción ejecutable:** persistir alerta/evento cuando una cuenta cumpla reglas; asociar responsables autorizados; despachar notificación y conservar estado/fecha/resultado; deduplicar por cuenta, período y regla.
- **Archivos/módulos afectados:** backend/accounting-service/Code.gs; reglas de mora, eventos y notificaciones.
- **Dependencias y riesgos:** TASK-474 y TASK-422.
- **Alcance:** alertas financieras/operativas; no modificar aquí la fórmula de recargos.
- **Criterios de aceptación:** cálculo genera alerta persistente con clave única; destinatarios y entrega son verificables; consulta no altera cargos; repetición no duplica alertas.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de mora, deduplicación y despacho.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), metas (`F24-Task12`), paneles (`F24-Task13`).
- **Capacidades Relacionadas:** F24-022, F24-006, F24-007.
- **Problema Detectado:**
  Existe un mecanismo de alertas tempranas para riesgo académico, pero no se dispone de una cobertura equivalente para detectar situaciones relevantes en morosidad, gastos y otros indicadores financieros u operativos.
- **Requisitos Funcionales:**
  1. Ampliar el evaluador de alertas tempranas para procesar condiciones sobre indicadores institucionales financieros y operativos.
  2. Incorporar reglas configurables para:
     - Incremento anormal de la morosidad institucional (ej. mora > 15% de cartera activa).
     - Disminución crítica en la recuperación de cobros mensuales.
     - Sobrecostos en órdenes de compra y requisiciones de almacén.
