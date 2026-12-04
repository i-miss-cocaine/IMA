<!-- ID: TASK-061 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-061] [P0] [Localización Regional - Centralizar el Formateo Regional de Moneda, Fechas, Horas y Números]
- **Componentes Afectados:**
  - `js/config.js`
  - `js/ui-common.js`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Subcapacidad Relacionada:** F26-001.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `ConfiguracionSistema`, motor de precedencia de `F26-Task01`, frontend común, servicios académicos y financieros, exportaciones y calendarios.
- **Problema Detectado:**
  La plataforma almacena parámetros regionales, incluyendo zona horaria y moneda, pero algunos componentes del frontend siguen construyendo formatos manualmente. Se identificó el uso de concatenaciones como `"L. " + monto`. Esto produce diferencias de presentación, errores de interpretación numérica y posibles inconsistencias entre tablas, formularios, documentos, reportes y operaciones financieras.
- **Requisitos Funcionales:**
  1. Formateador regional único y universal:
     - Implementar una capa común de formato en frontend (`RegionalFormatter`) que consulte la configuración institucional efectiva y permita formatear: moneda, números enteros, decimales, porcentajes, fechas, horas, instantes combinados y duraciones.
     - Configurar: código de moneda (HNL), símbolo monetario (`L.`), separador decimal (punto o coma según configuración), separador de miles, cantidad de decimales (2 por defecto en finanzas), formato de fecha (`DD/MM/YYYY`), formato de hora (12h/24h), idioma regional (`es-HN`) y zona horaria (`America/Tegucigalpa`, GMT-6).
     - Utilizar mecanismos regionales estándar (`Intl.NumberFormat`, `Intl.DateTimeFormat`) evitando concatenaciones manuales ad-hoc.
  2. Moneda institucional estandarizada:
     - Distinguir entre código ISO (`HNL`), símbolo de presentación (`L.`), precisión decimal y formato visual.
     - El símbolo no debe sustituir al código de moneda en los datos internos; los cálculos deben operar sobre valores numéricos (`float`) puros.
  3. Interpretación controlada de números (parsing seguro):
     - Interpretar entradas ambiguas de usuarios (`1,250.50` vs `1.250,50`) según la configuración regional activa.
     - Solicitar corrección explícita ante entradas numéricas que no puedan resolverse de forma segura.
  4. Fechas y horas:
     - Utilizar la zona horaria institucional como referencia común.
     - Distinguir fechas sin hora (fechas de nacimiento, fechas de matrícula) de marcas temporales con instante (timestamps de auditoría en UTC).
     - Evitar conversiones que desplacen un día por diferencias de huso horario en fechas sin hora.
  5. Integración con hojas de cálculo y exportaciones:
     - No confundir valores numéricos con cadenas formateadas en Google Sheets; persistir tipos nativos y asignar formatos de celda.
     - Evitar que una exportación a CSV/XLSX convierta importes en texto por añadir símbolos monetarios manualmente.
- **Cambios Necesarios:**
  - Crear el módulo `RegionalFormatter` en `js/ui-common.js` o `js/config.js`.
  - Eliminar progresivamente las concatenaciones manuales de símbolos monetarios (`"L. " + monto`) en `accounting.js`, `reports.js`, `teacher.js` y `student.js`.
  - Sustituir formateadores locales incompatibles.
  - Conectar la capa de formato con la configuración institucional y su resolución jerárquica.
  - Adaptar tablas, tarjetas, formularios, documentos, reportes y componentes financieros.
  - Incorporar funciones de interpretación y validación de entradas numéricas en formularios.
  - Revisar las conversiones de fechas entre frontend, backend y hojas de cálculo.
- **Comportamiento Esperado:**
  Los mismos valores deben mostrarse de forma coherente en toda la plataforma. Cambiar el formato regional debe modificar la presentación, sin alterar cantidades, fechas ni datos históricos.
- **Criterios de Aceptación:**
  - [ ] Mostrar un mismo importe en diferentes módulos y comprobar que utiliza exactamente el mismo formato.
  - [ ] Cambiar la moneda institucional y comprobar la actualización coherente de los componentes correspondientes.
  - [ ] Comprobar que el valor numérico original en base de datos no cambia al modificar el formato visual.
  - [ ] Introducir números con coma y punto y verificar su interpretación correcta según la configuración regional.
  - [ ] Rechazar entradas ambiguas cuando no exista una interpretación segura.
  - [ ] Comprobar importes positivos, negativos, cero y valores con más decimales de los permitidos.
  - [ ] Comprobar fechas en formatos diferentes sin alterar su valor real almacenado.
  - [ ] Verificar fechas cercanas a medianoche en la zona horaria institucional sin desfasaje de días.
  - [ ] Comprobar que las fechas de eventos se muestran correctamente tras consultar los registros.
  - [ ] Exportar importes y fechas a hojas de cálculo y verificar que se conservan como datos tipados y no como cadenas de texto.
  - [ ] Confirmar que no quedan componentes relevantes utilizando formatos manuales incompatibles.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3195-3248; clave TASK-062; asignación única: Otros -->

---

<!-- ID: TASK-063 | Fuentes: Pendientes.md -->
### [ ] [TASK-063] P0 — PRIORIDAD CRÍTICA


---

<!-- ID: TASK-064 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T18.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-03.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-05.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-15.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-064] [P0] [Observabilidad Preventiva - Monitor Preventivo de Cuotas, Límites de Ejecución y Capacidad de Servicios GAS]
- **Hallazgo de origen:** brechas del tablero y health checks; AUD-NG-144, AUD-NG-145, AUD-NG-007 y AUD-NG-008.
- **Severidad:** Alta. **Objetivo:** mostrar estado operativo real y reciente de todos los servicios y dependencias, métricas de capacidad, colas, errores y enlaces de diagnóstico, sin declarar SALUDABLE/ÓPTIMO ante ausencia de telemetría.
- **Acción ejecutable:** conectar `openInstitutionalHealthDashboardModal` con health checks y métricas backend; incluir USER/ACADEMIC/ACCOUNTING/TASK/EXAM/DEVELOPER; implementar ping real y autenticado para cada servicio y comprobar recursos críticos; corregir contratos DTO entre modal, monitor y métricas; mostrar latencia, errores/cuotas, procesos pendientes, eventos fallidos, frescura de datos y dependencias causantes; agregar filtros por servicio/periodo/tipo y enlaces autorizados a diagnóstico/recuperación; aplicar sanitización de `errorDetails`; hacer que ausencia de datos, timeout o fallback produzcan estado desconocido/degradado, nunca éxito automático.
- **Archivos/módulos:** `js/ui-common.js` (`openInstitutionalHealthDashboardModal`); `js/api.js` (`fetchApi`, `checkMicroserviceHealth`, `checkAllMicroservicesHealth`); `js/developer.js`; `backend/user-service/Code.gs` (`getServiceHealthReport`, `getOperationalCapacityMetrics`, `getTraceabilityCorrelationLogs`, `retryFailedEventsQueue`); ping/diagnóstico en USER, ACADEMIC, ACCOUNTING, TASK, EXAM y DEVELOPER.
- **Dependencias/riesgos:** AUD-NG-144 (ping real/cobertura completa); AUD-NG-145 (filtros/DTO/sanitización); AUD-NG-007 (timeout por llamada); AUD-NG-008 (fallback no equivale a salud); TASK-062 (versiones/contratos); AUD-NG-163 permanece consolidada y no se reabre. Riesgo de falsos positivos, endpoints públicos de diagnóstico, exposición de PII y latencias no representativas.
- **Alcance:** tablero de observabilidad y salud institucional de extremo a extremo; mantener segregados endpoints de diagnóstico privilegiado y datos sensibles.
- **Criterios de aceptación:** los seis servicios se consultan mediante ping real; cada respuesta distingue ONLINE/DEGRADED/OFFLINE/UNKNOWN; timeout configurado por llamada se respeta; base de datos/Drive/dependencias se comprueban realmente; métricas incluyen ventana temporal y fecha de última medición; colas pendientes/fallidas alteran el estado; DTO coincide con consumidores; filtros funcionan; errores se redactan; acceso restringido a roles autorizados; sin telemetría el tablero nunca muestra SALUDABLE/ÓPTIMO; pruebas de timeout, caída, latencia, cuotas, cola fallida, permisos y ausencia de datos.
- **Prioridad:** conservar la prioridad vigente de TASK-064 (no reespecificada en este informe). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el modal usa métricas cero y las interpreta como saludable, no consulta métricas reales, omite servicios, y existen contratos incompatibles y diagnósticos incompletos/públicos.
- **Hallazgo de origen:** TAREA-03; AUD-NG-163 (registro histórico consolidado/duplicado); relación con las brechas de observabilidad y capacidad descritas en FASE2-T18.
- **Objetivo:** proporcionar métricas reales y recientes por servicio/operación, identificar consumo y riesgo de agotamiento de cuotas, y emitir alertas preventivas verificables sin confundir ausencia de datos con estado saludable.
- **Acción ejecutable dentro de la tarea existente:** integrar las métricas reales de cuotas/capacidad en la observabilidad institucional; cubrir los servicios y recursos aplicables; retirar porcentajes fijos y estimaciones presentadas como medición real; identificar la fuente, ventana temporal y última actualización de cada métrica; clasificar errores de cuota, autorización, validación y fallos permanentes; definir umbrales sustentados en mediciones y alertas preventivas deduplicadas; reflejar degradación o estado desconocido cuando falte telemetría. Mantener la integración del tablero y sus contratos en el alcance ya definido para TASK-064.
- **Archivos/módulos relacionados:** backend/user-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, js/api.js, js/persistence.js y tablero institucional; los archivos exactos se conservan según el inventario de TASK-064.
- **Dependencias y riesgos:** AUD-NG-144 mantiene health checks y cobertura de servicios; AUD-NG-145 mantiene contrato, filtros y sanitización de bitácora; AUD-NG-006/AUD-NG-069/AUD-NG-133/AUD-NG-161 mantienen reintentos, idempotencia y pruebas. No duplicar esos mecanismos. Riesgo de falsos positivos por métricas fijas, eventos incompletos o alertas que solo se representen como campos de respuesta.
- **Alcance:** telemetría real de consumo/capacidad/cuotas y alertas preventivas integrada en la observabilidad existente. No crea una segunda implementación paralela de health checks o bitácora.
- **Criterios de aceptación:** métricas trazables a servicio/operación y periodo; valores derivados de fuentes reales, nunca constantes presentadas como consumo; clasificación de cuota y error verificable; umbrales justificados; alertas emitidas y deduplicadas; ausencia/antigüedad de datos produce UNKNOWN o DEGRADED, nunca SALUDABLE; pruebas aisladas cubren cuota cercana al límite, cuota agotada, fuente ausente, alerta repetida y recuperación.
- **Prioridad y estado:** conservar los vigentes en TASK-064; no se reespecifican en este informe.
- **Evidencia de cierre:** pendiente; TAREA-03 fue auditada estáticamente y no se probaron cuotas reales, cargas ni alertas en despliegues.
- **Hallazgo de origen:** relación explícita en el apartado de tareas existentes; consumo de cuotas por servicio/identidad.
- **Acción ejecutable:** integrar en la observabilidad existente métricas de consumo atribuibles a servicio e identidad, conservando la medición real y las alertas dentro del alcance de TASK-064. No crear un monitor paralelo.
- **Criterios de aceptación:** los datos de capacidad permiten identificar el servicio/identidad responsable y se presentan con fuente y periodo verificables; se conservan los criterios vigentes de TASK-064.
- **Estado/prioridad:** conservar los valores vigentes de TASK-064.
- Sustituir los valores fijos o estimaciones parciales por mediciones reales de cuota y consumo, identificando claramente cualquier dato estimado.
- Inventariar consumo y crecimiento por servicio, cuenta/unidad y tipo de archivo, incluyendo los límites y la fuente de medición.
- Configurar umbrales y alertas preventivas deduplicadas, con evidencia de emisión y tratamiento; no considerar una constante como medición de capacidad.
- Mantener métricas de capacidad/cuota reales o etiquetadas explícitamente como estimadas, con servicio, recurso, fuente, ventana temporal y fecha de medición.
- Permitir configurar umbrales por servicio/recurso y clasificar advertencias por tendencia, cuota próxima al límite y errores repetidos.
- Convertir los umbrales en alertas preventivas deduplicadas y accionables, con destinatario, estado, timestamp y seguimiento de resolución.
- No considerar un estado de advertencia calculado como alerta emitida si no existe una notificación/incidente persistido y verificable.
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Hojas `MonitoreoCuotasLimites`, `RegistroEventos`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F27-001, F27-005, F27-007.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Observabilidad existente (`getServiceHealthDiagnostics`, `logStructuredEvent`).
- **Problema Detectado:**
  La plataforma dispone de mecanismos para consultar el estado de los servicios, comprobar conectividad y registrar errores. Sin embargo, no cuenta con un sistema preventivo que permita detectar cuándo el consumo de cuotas, las ejecuciones o las llamadas a servicios externos se aproximan a sus límites operativos. Actualmente, el sistema detecta errores cuando ya se han producido, sin anticipación suficiente para evitar interrupciones por agotamiento de `UrlFetchApp`, cuotas de Sheets/Drive/Mail, exceso de ejecuciones o límites de concurrencia.
- **Requisitos Funcionales:**
  1. Inventario centralizado de límites y cuotas operativas:
     - Registrar límites aplicables a: `UrlFetchApp`, Google Sheets, Google Drive, Google Mail (`MailApp`), Google Calendar, servicios de almacenamiento, APIs externas, ejecuciones simultáneas, tiempo máximo de ejecución (6 min), activadores programados y límites por usuario/proyecto.
     - Registrar para cada cuota: servicio, identificador de cuota, unidad de medida, límite aplicable según tipo de cuenta Google Workspace, período de reinicio (diario/horario), fuente de información, fecha de actualización, umbral de advertencia (80%), umbral crítico y estado de disponibilidad.
     - Si un límite no puede consultarse por API, registrarlo como valor configurado documentado indicando procedencia y fecha.
  2. Medición activa del consumo:
     - Registrar por solicitud: cantidad de llamadas, servicio utilizado, timestamp, componente emisor, usuario/contexto, tipo de operación, resultado, duración, consumo estimado, errores asociados y reintentos.
     - Contabilizar tanto solicitudes exitosas como fallidas (que también consumen cuota).
     - Agrupar métricas por servicio, endpoint/acción, componente, día, ventana temporal y proceso.
  3. Umbrales preventivos configurables:
     - Estados: `Normal`, `Advertencia` (al 80%), `Crítico` (configurable), `Límite alcanzado`.
     - Identificar claramente en la UI si la métrica es oficial de Google o estimada por el sistema.
  4. Proyección analítica de agotamiento:
     - Estimar tiempo hasta el agotamiento según consumo acumulado, velocidad reciente, horarios pico y tiempo restante hasta el reinicio.
  5. Alertas automáticas desduplicadas:
     - Disparar alertas tempranas al alcanzar el 80% y umbral crítico, o ante tendencias de agotamiento anticipado.
