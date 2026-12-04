  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F29-20.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04], [F29-Task11], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La evaluación actual de migración de almacenamiento solo mide un umbral fijo de 50,000 filas. No considera métricas continuas de latencia de lectura/escritura, frecuencia de consultas ni sobrecarga de cuotas de Apps Script.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Telemetría de rendimiento y cuotas:*
     - Medir tiempos de lectura, escritura, validación y conciliación.
     - Monitorear cuotas de Apps Script y llamadas a servicios externos.
     - Umbrales configurables de advertencia y riesgo.
  2. *Optimización de operaciones masivas:*
     - Consultas paginadas y estructuras de índice eficientes para correspondencias de migración.
     - Criterios multidimensionales (no solo conteo de filas, sino concurrencia y latencia) para justificar la transición a almacenamiento externo (SQL) manteniendo los mismos contratos de servicio.
- **Criterios de Aceptación:**
  - [ ] Se identifican los procesos que consumen mayores recursos y tiempos.
  - [ ] Las consultas grandes operan paginadas sin saturar memoria.
  - [ ] Existe evidencia técnica fundamentada para evaluar transiciones de almacenamiento.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10605-10636; clave TASK-278; asignación única: Otros -->

---

<!-- ID: TASK-278 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T08.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-278] [P1] Consola Unificada de Trazabilidad y Correlación de Eventos Interservicios (Trace ID)
- **Hallazgo de origen:** FASE2-T08, sección 4; referencia a TASK-278.
- **Severidad:** Alto.
- **Objetivo:** reconstruir una operación completa a través de frontend y microservicios.
- **Acción ejecutable:** generar requestId/correlationId en el cliente; propagarlo en sobres interservicio y eventos; añadir sagaId/causationId donde corresponda; registrar etapas y relaciones; construir visor cronológico con filtros/paginación y RBAC.
- **Archivos/módulos afectados:** js/api.js; backend/user-service/Code.gs, academic-service, accounting-service, task-service y exam-service; BitacoraEventos/LogsSistema/BitacoraTrazabilidad; dashboard Developer.
- **Dependencias y riesgos:** AUD-NG-083 para HMAC; TASK-474 para eventos; AUD-NG-145 para fuentes/DTO de logs.
- **Alcance:** correlación de operaciones y consulta autorizada, no crear un nuevo esquema de logs paralelo.
- **Criterios de aceptación:** una operación genera un ID estable que se conserva entre servicios/eventos; visor reconstruye orden y causa; filtros por acción/fecha/servicio funcionan con paginación; el usuario solo consulta ámbitos autorizados.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas E2E multi-servicio y consultas RBAC.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10671-10700; clave TASK-280; asignación única: Otros -->

---

<!-- ID: TASK-280 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-280] [P1] Alertas Tempranas Push ante Degradación y Fallos de Microservicios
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10701-10731; clave TASK-281; asignación única: Otros -->

---

<!-- ID: TASK-281 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-281] [P1] Gestión de Cuotas y Pasarela Alternativa para Notificaciones Masivas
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
  - [ ] La conmutación entre canales no genera envíos duplicados ni pérdida de mensajes en cola.
  - [ ] Los administradores pueden pausar, inspeccionar y reanudar la cola de notificaciones.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10761-10791; clave TASK-283; asignación única: Otros -->

---

<!-- ID: TASK-283 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-283] [P1] Tablas de Agregación Precalculadas y Optimización de Consultas Consolidadas
- **Orden de Ejecución:** 13
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`refreshAggregatedMetricsTables`, `getAggregatedDashboardData`)
  - `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
  - Hojas: `TablasAgregadasAcademicas`, `TablasAgregadasFinancieras`, `TablasAgregadasOperativas`
- **Subcapacidades Relacionadas:** F30-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-09).
- **Problema Detectado y Riesgos:**
  Al superar las 10,000 filas en tablas transaccionales de calificaciones, asistencia o movimientos contables, las consultas consolidadas experimentan latencias de más de 3 segundos, arriesgando timeouts y afectando la experiencia en dashboards de gestión directiva.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructuras de agregación precalculadas:*
     - Consolidar indicadores clave por ciclo, grado, sección y departamento: matrícula acumulada, porcentaje de asistencia, rendimiento y reprobación, balance de caja, cuentas por cobrar, ejecución presupuestaria e inventario.
     - Mantener vinculación transparente entre el dato consolidado y las tablas transaccionales de origen.
  2. *Estrategias de actualización y consistencia:*
     - Actualización incremental por eventos, sincronización programada nocturna y reconstrucción completa bajo demanda.
     - Registrar fecha y hora de última agregación (`ultimaActualizacionTimestamp`); reflejar visualmente en pantalla si la información es en tiempo real o corresponde a un corte programado.
     - Mecanismos de detección de discrepancias entre los totales agregados y las transacciones fuente.
     - Optimización de paginación y lecturas por lotes en memoria.
     - Prohibir que los dashboards ejecuten cálculos independientes: deben consumir resultados oficiales de los motores centrales.
- **Criterios de Aceptación:**
  - [ ] Se documenta una reducción medible en los tiempos de respuesta de dashboards a menos de 1 segundo.
  - [ ] Los valores agregados coinciden al 100% con los datos transaccionales de origen.
  - [ ] Una modificación relevante actualiza o invalida los agregados correspondientes.
  - [ ] La reconstrucción de tablas agregadas no altera ni duplica transacciones históricas.
  - [ ] Pruebas ejecutadas con éxito sobre volúmenes representativos mayores a 10,000 filas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10792-10819; clave TASK-284; asignación única: Otros -->

---

<!-- ID: TASK-284 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-284] [P1] Telemetría Sistemática de Rendimiento, Estabilidad y Capacidad Institucional
- **Orden de Ejecución:** 14
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`recordServicePerformanceMetric`, `getServicePerformanceTrendsReport`)
  - Hoja: `MetricasRendimientoServicios`
- **Subcapacidades Relacionadas:** F30-09, F30-15.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-09) y Sección F.
- **Problema Detectado y Riesgos:**
  Aunque existen optimizaciones en Google Apps Script, no se dispone de telemetría sistemática y continua para medir la evolución del rendimiento con el crecimiento del volumen de datos y la concurrencia simultánea, dificultando la detección proactiva de cuellos de botella.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Captura estructurada de telemetría por endpoint:*
     - Registrar por llamada: servicio, acción, tiempo de respuesta (latencia de red percibida), tiempo de ejecución en Apps Script, tasa de errores, reintentos, tiempo de espera en bloqueos (`LockService`), filas procesadas, tamaño del payload y consumo estimado de cuotas.
  2. *Indicadores de rendimiento en operaciones clave:*
     - Consultas individuales, reportes consolidados, matrículas masivas, cierre de actas de notas, generación de nóminas, conciliación bancaria y emisión de boletas.
     - Definir objetivos de rendimiento (SLO) basados en mediciones reales y no en estimaciones arbitrarias.
  3. *Tendencias históricas y comparación entre versiones:*
     - Reportes comparativos de rendimiento antes y después de cada despliegue de versión.
     - Identificación de degradaciones progresivas de tiempo de respuesta para alimentar el backlog de optimización técnica.
- **Criterios de Aceptación:**
  - [ ] Las operaciones críticas generan telemetría sistemática sin penalizar los tiempos de ejecución.
  - [ ] Se identifican con precisión las consultas con mayor latencia y cuellos de botella por concurrencia.
  - [ ] Es posible comparar el rendimiento cuantitativo entre distintas versiones del software.
