  - `backend/user-service/Code.gs` (`submitMigrationApprovalDecision`, `getMigrationApprovals`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `AprobacionesMigracion`
- **Subcapacidades Relacionadas:** F29-12, F29-15, F29-18.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task13], [F29-Task14], [F29-Task21], [F29-Task27].
- **Problema Detectado y Riesgos:**
  Falta de separación entre la ejecución técnica y la aprobación institucional formal. Una importación completada por un técnico podría pasarse a producción sin la revisión y firma formal del Director o del Contador General.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Flujo de aprobación colegiado por departamento:*
     - Secretaría: Aprobación de expedientes, matrículas e historiales de notas.
     - Contabilidad: Aprobación de saldos de corte, facturas y pagos.
     - Dirección: Autorización final de Go-Live y retiro de sistemas legados.
     - Administración Técnica: Certificación de respaldos, seguridad y pruebas de humo.
  2. *Registro formal de decisiones y excepciones:*
     - Opciones: `APROBADO`, `RECHAZADO`, `DEVUELTO_CON_OBSERVACIONES`.
     - Documentar justificante para cualquier excepción aceptada.
     - Emisión de Acta de Aceptación Institucional en PDF descargable con firmas formales.
     - Cualquier cambio posterior en el archivo de datos o reglas invalida automáticamente la aprobación previa.
- **Criterios de Aceptación:**
  - [ ] Una migración requiere aprobación formal de los responsables departamentales competentes.
  - [ ] Las excepciones críticas quedan documentadas con justificante y firma.
  - [ ] Se bloquea la transición a producción si existen incidencias bloqueantes sin resolver o sin acta aprobada.
  - [ ] Una modificación posterior en los datos invalida la aprobación otorgada.
- **Estado:** [ ] Pendiente

---

---

# FASE 30: CONSOLIDACIÓN, CERTIFICACIÓN INTERNA Y MEJORA CONTINUA

## RESUMEN DE SUB-CAPACIDADES Y TAREAS TÉCNICAS (FASE 30)

| ID | Prioridad | Orden Secuencial | Tarea Técnica / Requisito | Componentes Principales | Subcapacidad | Estado |
|---|---|---|---|---|---|---|
| [F30-Task02] | P0 | 1 | Motor de Integridad Referencial Cruzada y Gestión de Registros Huérfanos | `backend/developer-service/Code.gs` | F30-02, F30-05 | [ ] Pendiente |
| [F30-Task03] | P0 | 2 | Versionado Histórico de Políticas, Aranceles y Parámetros de Cálculo | `backend/accounting-service/Code.gs` | F30-03 | [ ] Pendiente |
| [F30-Task04] | P0 | 3 | Acceso Seguro y Temporal a Documentos Institucionales Sensibles | `backend/user-service/Code.gs`, `backend/academic-service/Code.gs` | F30-04 | [ ] Pendiente |
| [F30-Task01] | P0 | 4 | Orquestador de Transacciones Interdepartamentales y Compensación Automática | `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs` | F30-01, F30-08 | [ ] Pendiente |
| [F30-Task05] | P0 | 5 | Asistente de Simulación de Impacto Previo a la Restauración de Respaldos (Dry-Run) | `backend/academic-service/Code.gs` | F30-08 | [ ] Pendiente |
| [F30-Task16] | P0 | 6 | Integración Financiera de Biblioteca, Transporte, Tienda y Cafetería | `backend/accounting-service/Code.gs` | F30-01, F30-02, F30-03 | [ ] Pendiente |
| [F30-Task17] | P0 | 7 | Ampliación de Pruebas Automatizadas End-to-End y Cobertura de Fallos Interdepartamentales | `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` | F30-14, F30-01 | [ ] Pendiente |
| [F30-Task06] | P1 | 8 | Consola Unificada de Trazabilidad y Correlación de Eventos Interservicios (Trace ID) | `backend/user-service/Code.gs`, `backend/developer-service/Code.gs` | F30-05 | [ ] Pendiente |
| [F30-Task10] | P1 | 9 | Clasificación Automática de Incidencias y Gestión Paramétrica de SLA | `backend/user-service/Code.gs` | F30-13 | [ ] Pendiente |
| [F30-Task11] | P1 | 10 | Alertas Tempranas Push ante Degradación y Fallos de Microservicios | `backend/developer-service/Code.gs` | F30-15 | [ ] Pendiente |
| [F30-Task07] | P1 | 11 | Gestión de Cuotas y Pasarela Alternativa para Notificaciones Masivas | `backend/user-service/Code.gs` | F30-06 | [ ] Pendiente |
| [F30-Task08] | P1 | 12 | Delegación Temporal de Responsabilidades y Sustituciones Administrativas | `backend/user-service/Code.gs` | F30-07 | [ ] Pendiente |
| [F30-Task09] | P1 | 13 | Tablas de Agregación Precalculadas y Optimización de Consultas Consolidadas | `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs` | F30-09 | [ ] Pendiente |
| [F30-Task18] | P1 | 14 | Telemetría Sistemática de Rendimiento, Estabilidad y Capacidad Institucional | `backend/developer-service/Code.gs` | F30-09, F30-15 | [ ] Pendiente |
| [F30-Task19] | P1 | 15 | Actualización Controlada de Dashboards Ejecutivos e Indicadores Institucionales | `dashboards/dashboard-direccion.html`, `backend/user-service/Code.gs` | F30-10, F30-09 | [ ] Pendiente |
| [F30-Task20] | P1 | 16 | Reconciliación Automatizada de Operaciones y Resultados entre Módulos | `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs` | F30-01, F30-02, F30-03 | [ ] Pendiente |
| [F30-Task12] | P2 | 17 | Manuales Operativos y Guías de Usuario por Departamento con Ayuda Contextual | `docs/manuals/`, `js/ui-common.js` | F30-11 | [ ] Pendiente |
| [F30-Task14] | P2 | 18 | Runbooks y Procedimientos de Contingencia y Recuperación Operativa | `docs/runbooks/` | F30-11, F30-08 | [ ] Pendiente |
| [F30-Task13] | P2 | 19 | Módulo de Inducción, Capacitación y Certificación de Competencias del Personal | `js/games-adapter.js`, `dashboard-direccion.html` | F30-12 | [ ] Pendiente |
| [F30-Task15] | P2 | 20 | Protocolo Formal de Autorización de Go-Live y Certificación Departamental | `backend/user-service/Code.gs`, `dashboard-direccion.html` | F30-14, F30-15 | [ ] Pendiente |

---
---
### [TASK-277] BLOQUE 2. OBSERVABILIDAD, COMUNICACIÓN Y GESTIÓN OPERATIVA (P1)

---
### [TASK-278] [F30-Task06] [P1] Consola Unificada de Trazabilidad y Correlación de Eventos Interservicios (Trace ID)
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getCorrelatedTransactionAuditTrace`, `propagateCorrelationContext`)
  - `backend/developer-service/Code.gs`
  - `dashboards/dashboard-direccion.html`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F30-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-05).
- **Problema Detectado y Riesgos:**
  Los eventos de auditoría se registran en hojas independientes (`LogsSistema`, `RegistroEventos`, `AuditoriaMigraciones`). Rastrear un incidente que atraviesa múltiples microservicios exige cruzar manualmente marcas de tiempo entre distintas hojas, demorando el diagnóstico y la resolución de fallos críticos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Propagación obligatoria del identificador `correlationId`:*
     - Inyectar en cada transacción un identificador de correlación que viaje a través de todas las llamadas entre microservicios y tareas asíncronas.
     - Estructura del evento: `logId`, `correlationId`, `sagaId`, servicio, operación, usuario/proceso, fecha, estado, severidad, duración, código de error y punteros a eventos anterior/posterior.
  2. *Visor unificado de trazabilidad institucional:*
     - Búsqueda avanzada por: `correlationId`, `sagaId`, usuario ejecutor, estudiante/empleado afectado, microservicio, tipo de operación, rango de fechas, severidad y código de error.
     - Vista cronológica ordenada por operación, destacando etapas exitosas, fallidas, reintentadas y compensadas.
     - Identificación visual de operaciones pendientes o sin evento final de confirmación.
  3. *Seguridad de auditoría y paginación:*
     - Aislamiento RBAC: restringir acceso al visor únicamente a Dirección y Administradores de TI.
     - Sanitización obligatoria: prohibido registrar contraseñas, tokens completos o datos bancarios.
     - Soporte para paginación y exportación de reportes de auditoría en formatos estructurados.
- **Criterios de Aceptación:**
  - [ ] Una búsqueda por `correlationId` consolida cronológicamente la totalidad de llamadas interservicios.
  - [ ] Se identifican claramente las etapas fallidas o inconclusas de una transacción.
  - [ ] Los usuarios sin permisos de auditoría no pueden acceder al visor ni manipular parámetros de consulta.
  - [ ] Los filtros y paginación responden con estabilidad sobre volúmenes masivos de registros.
- **Estado:** [ ] Pendiente

---
---
### [TASK-279] [F30-Task10] [P1] Clasificación Automática de Incidencias y Gestión Paramétrica de SLA
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitProblemTicket`, `getProblemTicketsWithSLA`, `updateTicketSLAStatus`, `calculateTicketSLAThresholds`)
  - Hoja: `TicketsSoporte`, `ConfiguracionSLA`
- **Subcapacidades Relacionadas:** F30-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-13).
- **Problema Detectado y Riesgos:**
  El módulo de tickets de soporte institucional no categoriza automáticamente la severidad ni gestiona acuerdos de nivel de servicio (SLA) para primera respuesta y solución, provocando demoras en la atención de fallos críticos que afectan la operación diaria.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Clasificación por severidad institucional:*
     - P0 (Crítica): Interrupción grave para la integridad, seguridad o continuidad de la plataforma.
     - P1 (Alta): Afectación importante de un proceso institucional o de múltiples usuarios.
     - P2 (Media): Fallo funcional limitado con alternativa operativa viable disponible.
     - P3 (Baja): Solicitud de mejora, duda funcional o inconveniente menor no urgente.
  2. *Evaluación automática y confirmación autorizada:*
     - Evaluar automáticamente severidad según: tipo de problema, módulo, usuarios impactados y riesgo de datos.
     - Permitir a un responsable de soporte confirmar o modificar la prioridad, registrando motivo formal en bitácora.
  3. *Gestión paramétrica de SLA y estados de ticket:*
     - Parámetros configurables de SLA por severidad (tiempos objetivo para primera respuesta, diagnóstico y solución).
     - Soporte para calendarios laborales y horarios hábiles institucionales excluyendo feriados.
     - Ciclo de vida: `Nuevo`, `Clasificado`, `Asignado`, `En_Diagnostico`, `En_Desarrollo`, `En_Validacion`, `Resuelto`, `Cerrado`, `Reabierto`, `Bloqueado`.
     - Alertas antes del vencimiento y escalamiento jerárquico ante incumplimiento.
     - Vinculación con incidencias relacionadas, tareas técnicas del backlog, versiones y capturas de evidencia.
- **Criterios de Aceptación:**
  - [ ] Cada nuevo ticket recibe una clasificación de severidad coherente y fecha límite de SLA calculada.
  - [ ] Las modificaciones de severidad quedan auditadas con usuario y justificación.
  - [ ] Se emiten alertas preventivas antes de que un ticket alcance su tiempo límite de atención.
  - [ ] Los reportes estadísticos reflejan métricas reales de cumplimiento y tiempos promedio de resolución.
- **Estado:** [ ] Pendiente

---
---
### [TASK-280] [F30-Task11] [P1] Alertas Tempranas Push ante Degradación y Fallos de Microservicios
- **Orden de Ejecución:** 10
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`dispatchHealthAlertWebhook`, `monitorPlatformHealthThresholds`, `acknowledgeHealthAlert`)
  - Hoja: `AlertasSaludServicios`
- **Subcapacidades Relacionadas:** F30-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-15).
- **Problema Detectado y Riesgos:**
  Aunque existen diagnósticos de salud (`getServiceHealthDiagnostics`), no hay un mecanismo automatizado que notifique a los administradores de TI ante caídas o degradaciones de latencia persistentes, dependiendo de la revisión manual periódica del panel de control.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Monitor centralizado de umbrales operativos:*
     - Evaluar periódicamente: disponibilidad, latencia de base de datos, fallos de ejecución, errores de acceso a Google Sheets, bloqueos por concurrencia (`LockService`), cola de tareas pendientes y fallos de notificaciones.
     - Umbrales configurables por microservicio.
  2. *Prevención de tormentas de alertas y despacho multicanal:*
     - Ventanas de observación y filtros de persistencia para evitar alertas innecesarias ante fallos transitorios aislados (ej. exigir 3 fallos consecutivos).
     - Despacho mediante canales configurables: correo electrónico, webhook externo (Slack/Telegram) o mensajería interna, sin hacer obligatorio un proveedor externo privado.
  3. *Ciclo de atención y registro histórico:*
     - Opciones para reconocer, asignar y cerrar alertas.
     - Metadatos registrados: fecha, servicio afectado, indicador disparador, valor observado, umbral, responsable notificado, estado y duración total del incidente.
     - Si la pasarela de notificación externa falla, el incidente debe quedar registrado indefectiblemente en la hoja local de auditoría.
- **Criterios de Aceptación:**
  - [ ] Una degradación persistente genera de forma automática la alerta a los responsables designados.
  - [ ] Las fluctuaciones transitorias aisladas no saturan las bandejas con avisos duplicados.
  - [ ] Los administradores pueden reconocer, dar seguimiento y cerrar las alertas en el panel.
  - [ ] Se conserva el registro histórico completo y la duración de cada incidente de salud técnica.
- **Estado:** [ ] Pendiente

---
---
### [TASK-281] [F30-Task07] [P1] Gestión de Cuotas y Pasarela Alternativa para Notificaciones Masivas
- **Orden de Ejecución:** 11
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`checkEmailQuotaAvailability`, `sendMultiChannelNotificationWithFallback`, `manageNotificationQueuePriority`)
  - Hoja: `NotificacionesEnviadas`, `ColaNotificaciones`
- **Subcapacidades Relacionadas:** F30-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-06).
- **Problema Detectado y Riesgos:**
  Los envíos masivos institucionales (boletines de notas, recordatorios de cobro, comunicados generales) dependen de la cuota diaria de Google Apps Script. Su agotamiento puede paralizar alertas críticas de inasistencia o seguridad escolar.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Administrador centralizado de cuotas de despacho:*
     - Monitoreo continuo de `MailApp.getRemainingDailyEmails()`.
     - Umbral de alerta configurable: valor inicial del 85% de consumo de cuota, sin codificarlo como constante fija (`UMBRAL_ALERTA_CUOTA_CORREO_PORCENTAJE`).
  2. *Cola priorizada por categoría de mensaje:*
     - Niveles de prioridad: Críticas (seguridad/salud), Operativas (matrículas/cobros), Académicas (notas/tareas), Informativas y Masivas.
     - Priorizar envíos críticos impidiendo que los comunicados masivos bloqueen notificaciones urgentes.
  3. *Pasarela alternativa y conmutación segura:*
     - Habilitar pasarela alternativa mediante API SMTP externa como opción configurable cuando exista proveedor institucional autorizado.
     - Si no hay proveedor alternativo habilitado, pausar envíos masivos reteniendo los mensajes en cola segura sin pérdida de información.
     - Reintentos con retroceso exponencial (exponential backoff), control de tasa (rate limiting), deduplicación y reporte de entregas y rechazos.
     - Proteger credenciales de pasarelas externas en almacenamiento seguro del servidor (Script Properties).
- **Criterios de Aceptación:**
  - [ ] El sistema identifica el consumo elevado de cuota y emite advertencia preventiva.
  - [ ] Las notificaciones críticas se despachan prioritariamente frente a campañas masivas.
