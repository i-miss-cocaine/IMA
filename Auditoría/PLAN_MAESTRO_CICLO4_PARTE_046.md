# Plan Maestro IMA — Ciclo 4, parte activa 046
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de notificaciones, colas y trazabilidad

### TASK-278 / F30-TASK06 — Consola de trazabilidad y correlación interservicio
**Canónico:** TASK-278 · **Alias:** F30-TASK06 · **P1**. Mismo entregable: requestId/correlationId propagado entre frontend, servicios y eventos, con visor cronológico RBAC/ABAC. F30-TASK06 amplía sanitización, pruebas de llamadas anidadas/fallos y propagación de contexto. Una sola consola y un solo esquema de correlación.

**Fuentes:** TASK-278, Otros/Original_legacy/Parte_044.md, blob `8c9843a35b59005b086241b91ed03cdd162adb51`; F30-TASK06, Parte_033.md, blob `6325ddfd3efb730ac65fd2380f1346214d188431`.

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



<!-- ID: F30-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK06] Unificar trazabilidad y correlación de eventos interservicio (Trace ID)
- **Hallazgo de origen:** F30-05; ausencia de visor interactivo con `correlationId` transversal.
- **Severidad:** Alta / P1. **Objetivo:** reconstruir el recorrido completo de una operación entre microservicios desde un único identificador.
- **Acción ejecutable:** ampliar `AUD-NG-145` y `AUD-NG-083` para generar/propagar `correlationId` y `requestId` desde el cliente hasta cada servicio; conectar eventos y logs en un visor con filtros por usuario autorizado, servicio, acción, fecha y severidad.
- **Archivos/módulos:** `js/api.js`, servicios User/Academic/Accounting/Task/Exam/Developer, `logStructuredEvent`, `RegistroEventos`, `LogsSistema`, dashboard Developer.
- **Dependencias/riesgos:** AUD-NG-145, AUD-NG-083 y AUD-NG-161; riesgo de fuga de PII o de correlaciones incompletas si un servicio no propaga el contexto.
- **Alcance:** correlación técnica y visor; no sustituir la auditoría de negocio ni exponer payloads sensibles.
- **Criterios de aceptación:** ID generado en entrada y propagado en llamadas; eventos de todos los servicios lo conservan; visor ordena la cadena temporal; filtros RBAC/ABAC; sanitización antes de persistir/mostrar; pruebas extremo a extremo con fallos y llamadas anidadas.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de AUD-NG-145/AUD-NG-083).
- **Evidencia de cierre:** pendiente; el informe identifica bitácoras estructuradas pero no un visor de correlación interservicios.

---



---

### TASK-281 y F23-TASK13 — cuotas de notificación vs cola asíncrona general
**Clasificación:** relacionados, no aliases.
- TASK-281 gobierna cuotas, prioridad, fallback de proveedores y continuidad de notificaciones masivas.
- F23-TASK13 gobierna colas asíncronas generales para notificaciones, PDFs y asientos, backoff, circuit breaker e idempotencia.
Se comparte la infraestructura de cola/reintento; TASK-281 aporta reglas de notificación, no una cola incompatible.

**Fuentes:** TASK-281, Parte_044.md, blob `8c9843a35b59005b086241b91ed03cdd162adb51`; F23-TASK13, Parte_031.md, blob `98ff6aa10e341e50e8fe79b05cb40e2a3dd5035c`.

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



<!-- ID: F23-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK13] Implementar colas asíncronas, control de cuotas, backoff y circuit breaker
- **Hallazgo de origen:** F23-011/F23-026 y secciones A/D/F/J.
- **Severidad:** Alta. **Objetivo:** evitar que tareas pesadas bloqueen el dispatcher o queden incompletas ante cuotas/red.
- **Acción ejecutable:** separar notificaciones, PDFs y asientos de la respuesta síncrona; encolar trabajos con ID/correlationId, estado, intentos y próxima ejecución; aplicar backoff exponencial, límites, circuit breaker y recuperación idempotente.
- **Archivos/módulos:** servicios User/Academic/Accounting/Developer, cola de trabajos, triggers, `delegateToTaskService`.
- **Dependencias/riesgos:** F23-Task06/F23-Task07, cuotas GAS y persistencia; riesgo de pérdida/duplicación o ejecución superior a seis minutos.
- **Alcance:** trabajos pesados y comunicación interservicio; no crear colas paralelas incompatibles.
- **Criterios de aceptación:** trabajo pesado retorna estado; cola persiste; reintentos exponenciales limitados; circuit breaker evita cascadas; fallos terminales visibles; idempotencia y correlationId preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica ejecución síncrona y ausencia de backoff/circuit breaker.

---



---

### TASK-280 — Alertas tempranas push por degradación/fallos de microservicios
**ID independiente:** TASK-280 · **P1**. Consume diagnósticos de TAREA-F6-009 y notificaciones TASK-227/TASK-316; no duplica health checks ni el motor de notificaciones.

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



---

### TASK-475 — Secretos de proveedores y sanitización de notificaciones multicanal
**ID independiente:** TASK-475 · **P1**. Control de seguridad del almacenamiento/lectura/renderizado de configuración de canales; relacionado con TASK-227/TASK-316, no duplicado.

<!-- ID: TASK-475 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T07.md ; Pendientes.md -->
### [ ] [TASK-475] Proteger secretos de proveedores y sanear el contenido de notificaciones multicanal
- **Hallazgo de origen:** AUD-NG-177; secciones 6 y 7.
- **Severidad:** Alto.
- **Objetivo:** impedir exposición de credenciales y ejecución de contenido no confiable en notificaciones.
- **Acción ejecutable:** mover credenciales a almacenamiento secreto; no persistirlas en configuracionJSON; eliminar el marcador HASH_CONFIG_PROTECTED como sustituto de protección; redactar secretos al consultar configuración; escapar título/mensaje y validar esquema/protocolo/dominio permitido de enlaceAccion.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; configuración de canales y plantillas de notificación.
- **Dependencias y riesgos:** permisos de administración de canales y compatibilidad de proveedores.
- **Alcance:** almacenamiento, lectura y renderizado de configuración/contenido.
- **Criterios de aceptación:** respuestas de configuración nunca incluyen secretos; la credencial se obtiene solo en servidor desde almacén protegido; payload con HTML/script se muestra como texto; enlaces javascript:/data: y dominios no autorizados se rechazan.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de redacción, control de acceso y sanitización.
- **Hallazgo de origen:** FASE2-T07; ampliación de AUD-NG-177/TASK-475.
- **Objetivo:** proteger credenciales y evitar contenido inseguro en notificaciones/logs.
- **Acción ejecutable:** separar secretos de configuración funcional; redacted fields al consultar; escapar HTML y validar enlaces; sanear errorDetails y payloads de logs.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; configuración de proveedores, plantillas y visor de logs.
- **Dependencias y riesgos:** permisos de canales; no exponer secretos a usuarios con permiso de consulta.
- **Alcance:** ampliación de TASK-475.
- **Criterios de aceptación:** ninguna respuesta incluye secretos; HTML se trata como texto; enlaces no permitidos se rechazan; logs no contienen PII/credenciales fuera de allowlist.
- **Evidencia de cierre:** pruebas de redacción, sanitización y acceso.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-177; auditoría FASE2-06 y revisión de la configuración posterior de canales
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:**
  - backend/user-service/Code.gs
  - tests/regression/user-notification-security-suite.js
- **Dependencias Expuestas:** CanalesProveedoresConfig, configureNotificationChannel, getNotificationChannelConfigs, sendMultiChannelNotification, MailApp, ROLE_PERMISSIONS y almacenamiento de secretos.
- **Descripción del Alcance:**
  1. Eliminar la persistencia de credenciales en texto claro dentro de configuracionJSON y sustituirla por referencias a secretos protegidos o cifrado real con gestión de claves fuera de la hoja.


---

### F23-TASK14 — Auditoría estructurada de eventos de workflow
**ID independiente:** F23-TASK14 · **P1**. Reutiliza AUD-NG-145/AUD-NG-224/TASK-504; TASK-278 correlaciona la cadena técnica y F23-TASK14 registra eventos de negocio. No crear segundo sistema de auditoría.

<!-- ID: F23-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK14] Estandarizar auditoría estructurada de eventos de workflow
- **Hallazgo de origen:** F23-012 y J (eventos incompletos); coordinación con AUD-NG-145/AUD-NG-224 y TASK-504.
- **Severidad:** Alta. **Objetivo:** registrar transiciones, asignaciones, delegaciones, errores y escalamiento con actor y correlación.
- **Acción ejecutable:** integrar escritor canónico de eventos con actor autenticado, correlationId, entidad/solicitud, acción, estado anterior/nuevo, severidad y timestamp; sanitizar PII y no silenciar fallos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `RevisionesDecisionesTramite`, `HistorialCambiosEntidad`, logger institucional.
- **Dependencias/riesgos:** F23-Task01/F23-Task08, esquema canónico; riesgo de PII expuesta o mutaciones sin evidencia.
- **Alcance:** eventos workflow; reutilizar AUD-NG-145/AUD-NG-224 y TASK-504, no crear segundo sistema.
- **Criterios de aceptación:** eventos de todas las transiciones; actor desde sesión; correlationId propagado; datos sensibles redactados; append fallido genera error/recuperación; consulta por solicitud/actor/fecha.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la tabla J identifica cobertura de auditoría incompleta.

---



## Contrato compartido
- correlationId/requestId estable desde entrada hasta cada servicio, evento, cola y reintento.
- Actor verificado y filtros RBAC/ABAC; sanitización antes de persistir/mostrar.
- Cuotas y prioridad no deben bloquear notificaciones críticas; reintentos limitados e idempotentes.
- No confundir notificación con acuse formal del outbox TASK-108.
