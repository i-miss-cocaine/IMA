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
  - [ ] La conmutación entre canales no genera envíos duplicados ni pérdida de mensajes en cola.
  - [ ] Los administradores pueden pausar, inspeccionar y reanudar la cola de notificaciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-282] [F30-Task08] [P1] Delegación Temporal de Responsabilidades y Sustituciones Administrativas
- **Orden de Ejecución:** 12
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createTemporaryRoleDelegation`, `getActiveRoleDelegations`, `revokeRoleDelegation`, `verifyActionDelegationPermission`)
  - Hoja: `DelegacionesResponsabilidad`
- **Subcapacidades Relacionadas:** F30-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-07).
- **Problema Detectado y Riesgos:**
  Las ausencias o vacaciones de directores, administradores y coordinadores paralizan autorizaciones clave (compras mayores a L 50,000, revisión de actas de notas, planificaciones pedagógicas). No existe un mecanismo formal para delegar temporalmente atribuciones específicas sin otorgar cuentas compartidas o privilegios permanentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura formal de la delegación temporal:*
     - Parámetros: usuario delegante (`titularUserId`), usuario receptor (`delegadoUserId`), conjunto explícito de facultades delegadas, área institucional, fecha/hora inicio, fecha/hora fin, motivo formal y autorizador jerárquico.
     - Delegar facultades puntuales sin conceder la totalidad de privilegios del delegante.
     - Bloquear delegaciones circulares o cadenas no autorizadas de delegación.
  2. *Vigencia automática y trazabilidad de doble identidad:*
     - Revocación automática inmediata al cumplirse la fecha/hora de término.
     - Opción de revocación anticipada bajo demanda por el titular o Dirección.
     - Registro explícito en auditoría de la doble identidad: quién ejecutó la acción en representación de qué titular.
     - Respetar reglas de aprobación mancomunada existentes en transacciones financieras de alto impacto.
- **Criterios de Aceptación:**
  - [ ] El usuario delegado puede ejecutar exclusivamente las facultades autorizadas durante la ventana de vigencia.
  - [ ] Una delegación vencida o revocada es rechazada de forma inmediata por el backend.
  - [ ] Los eventos de auditoría registran con claridad al delegante y al ejecutor delegado.
  - [ ] No es posible delegar permisos superiores a los que ostenta legítimamente el delegante.
- **Estado:** [ ] Pendiente

---
---
### [TASK-283] [F30-Task09] [P1] Tablas de Agregación Precalculadas y Optimización de Consultas Consolidadas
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

---
---
### [TASK-284] [F30-Task18] [P1] Telemetría Sistemática de Rendimiento, Estabilidad y Capacidad Institucional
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
  - [ ] Los umbrales y objetivos de rendimiento se encuentran debidamente documentados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-285] [F30-Task19] [P1] Actualización Controlada de Dashboards Ejecutivos e Indicadores Institucionales
- **Orden de Ejecución:** 15
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-direccion.html`, `js/ui-common.js`
  - `backend/user-service/Code.gs`, `backend/developer-service/Code.gs`
- **Subcapacidades Relacionadas:** F30-10, F30-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-10).
- **Problema Detectado y Riesgos:**
  Los tableros ejecutivos directivos dependen de refrescos bajo demanda manuales, arriesgando la toma de decisiones basada en información obsoleta. Asimismo, existe el riesgo de que distintos paneles calculen indicadores equivalentes con fórmulas o criterios dispares.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Gobernanza y cálculo unificado de indicadores:*
     - Definir por indicador: fuente oficial única, fórmula matemática estandarizada, frecuencia de corte, responsable y grado de precisión.
     - Prohibir terminantemente que vistas cliente realicen cálculos matemáticos dispares sobre métricas compartidas.
  2. *Actualización y visualización contextual:*
     - Diferenciar claramente datos en tiempo real de agregaciones periódicas o saldos históricos cerrados.
     - Mostrar en la interfaz: fecha y hora de corte del dato (`FechaCorte`), estado de actualización y alertas visuales si la información se encuentra desfasada.
     - Filtros multicriterio: período lectivo, nivel educativo, grado, sección, departamento y centro de costo.
     - Desglose jerárquico (drill-down) desde la cifra consolidada hacia los registros individuales respetando los permisos RBAC.
     - Exportación de reportes asegurando que los archivos generados coincidan exactamente con las cifras en pantalla.
- **Criterios de Aceptación:**
  - [ ] Los indicadores institucionales provienen de fuentes oficiales estandarizadas.
  - [ ] Los paneles de control de distintos roles muestran valores idénticos bajo los mismos criterios y fecha de corte.
  - [ ] Se indica con total claridad la antigüedad y momento de última sincronización de los datos.
  - [ ] Las exportaciones reflejan fielmente las cifras visualizadas en la interfaz directiva.
- **Estado:** [ ] Pendiente

---
---
### [TASK-286] [F30-Task20] [P1] Reconciliación Automatizada de Operaciones y Resultados entre Módulos
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`reconcileCrossModuleTransactions`, `resolveTransactionDiscrepancy`)
  - `backend/academic-service/Code.gs`
  - Hoja: `ConciliacionesIntermodulares`, `DiscrepanciasDetectadas`
- **Subcapacidades Relacionadas:** F30-01, F30-02, F30-03.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-01) y Sección G.
- **Problema Detectado y Riesgos:**
  A pesar de las validaciones relacionales, pueden suscitarse operaciones incompletas que no generaron un error fatal visible en su momento (ej. matrícula creada sin cargo inicial por interrupción de red, o pago asentado sin póliza contable asociada), requiriendo un motor periódico de reconciliación cruzada.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Rutina de reconciliación automatizada intermodular:*
     - Matrículas vs Expedientes y Cargos Arancelarios Iniciales.
