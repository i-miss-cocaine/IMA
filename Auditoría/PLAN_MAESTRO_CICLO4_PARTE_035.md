# Plan Maestro IMA — Ciclo 4, parte activa 035
**Tarea matriz:** C4-003 · **Fecha:** 2026-12-05 · **Norma:** `Normas_Desarollo.md` 1.11.

## Reconciliación de notificaciones multicanal
**Decisión:** TASK-316 no duplica TASK-227; es su capa de idempotencia, preferencias, agrupación y reintentos. TASK-227 define el contrato/eventos y TASK-316 protege la entrega multicanal contra carreras y duplicados.
Los IDs F34-TASK06 y F10-TASK12 son consumidores de dominio distintos; no son aliases de la infraestructura central.

**Relaciones:**
- TASK-227 → contrato común, filtros, esquema y generación por eventos del workflow.
- TASK-316 → deduplicación persistida/atómica, preferencias, agrupación, reintentos y estado por canal; depende de TASK-227 y TASK-045.
- F34-TASK06 → cambios de estado de trámites; depende de TASK-227/TASK-316.
- F10-TASK12 → asistencia/convivencia escolar; notificaciones con privacidad y deduplicación.
- TASK-163 → eventos financieros; TASK-194 → eventos de biblioteca; TASK-199 → eventos de transporte. Son consumidores distintos.
- TASK-108 sigue separado: bandeja de salida documental y acuses formales.

**Fuentes:** TASK-316 `Secretaria/Pendientes_legacy/Parte_038.md`, blob `22c7e2c9e56f517a4ed077f1731f61ea1a9c4179`; F34-TASK06 `Parte_030.md`, blob `1f66f763790db51c607a50c82b94574d5c3d0c97`; F10-TASK12 `Parte_029.md`, blob `9e5af1d0624ddada231caea8d1259553f86105af`. Prioridad P1; estados pendientes o pendientes de revalidación según fuente.

---

## TASK-316 — Notificaciones multicanal reactivas, preferencias y agrupación de avisos
**ID canónico:** TASK-316 · **Prioridad:** P1.

<!-- ID: TASK-316 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-16.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-316] [P1] Notificaciones multicanal reactivas, preferencias y agrupación de avisos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-206 (ALTO/P1); coordinación con AUD-NG-203.
- **Severidad:** Alta. **Objetivo:** evitar notificaciones duplicadas ante concurrencia y reintentos, con clave persistida y verificable.
- **Acción ejecutable:** incorporar clave de deduplicación estable a `createUserNotification` y productores multicanal; reservar la clave de forma atómica antes de insertar; proteger la operación con mecanismo de concurrencia apropiado; hacer idempotentes los reintentos y registrar el resultado de cada canal.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `createUserNotification`; `sendMultiChannelNotification`; `BandejaNotificaciones`; coordinación con TASK-045.
- **Dependencias/riesgos:** TASK-227; TASK-045; esquema canónico de notificaciones. Riesgo de carrera entre lectura y append, claves no estables y divergencia entre canales.
- **Alcance:** deduplicación persistente y segura para productores; no asumir que una consulta previa seguida de append evita duplicados.
- **Criterios de aceptación:** dos solicitudes concurrentes con la misma clave producen un único registro lógico; reintento devuelve el resultado previo sin duplicar; claves distintas permiten eventos distintos; productor y lector comparten esquema; pruebas de concurrencia, timeout y reintento multicanal.
- **Prioridad:** P1. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe encontró lectura seguida de append sin reserva atómica y ausencia de clave equivalente en `createUserNotification`.
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 7 (Comunicación oportuna y mitigación de fatiga de avisos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`sendMultiChannelNotification`, `dispatchWorkflowNotification`, `retryFailedNotificationsQueue`)
  - Hoja de Cálculo: `RegistroNotificaciones`, `PreferenciasNotificaciones`
- **Subcapacidades Relacionadas:** F34-06, F34-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-08), Matriz CAR-F34-08 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La integración actual genera notificaciones básicas al presentar una solicitud, pero no comunica de manera automática y reactiva los cambios de estado posteriores (`Requiere Corrección`, `Aprobada`, `Rechazada`). Además, no existe una estrategia para agrupar avisos menores, arriesgando fatiga por saturación de mensajes que induce a los usuarios a ignorar avisos críticos o citaciones institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Despacho reactivo multicanal por eventos de ciclo de vida:*
     - Disparar avisos automáticos vinculados a los acontecimientos clave del documento:
       * Solicitud recibida formalmente.
       * Trámite asignado o reasignado a un responsable.
       * Solicitud observada / Subsanación requerida (indicando plazo e instrucciones).
       * Evidencia complementaria solicitada.
       * Solicitud aprobada o rechazada (con observaciones públicas).
       * Documento firmado oficialmente.
       * Despacho y entrega confirmada.
     - Determinar destinatarios según el rol y su vinculación legal contextual.
     - Enlaces directos seguros que validen credenciales y permisos al abrir el documento.
     - Protección estricta: Jamás incluir notas administrativas internas ni datos confidenciales en el texto de correos o mensajes WhatsApp.
  2. *Agrupación de avisos y preferencias de usuario:*
     - Diferenciar avisos urgentes/críticos (despacho inmediato e individual) de notificaciones informativas de baja prioridad.
     - Implementar mecanismo de digest o resumen consolidado para eventos informativos no urgentes para evitar saturación de bandejas.
     - Registrar el estado de cada notificación: `Generada`, `Pendiente de Envío`, `Enviada`, `Entregada`, `Fallida`.
     - Reintentos controlados con retroceso exponencial sin duplicar envíos exitosos.
  3. *Parametrización configurable en plataforma:*
     - Configuración institucional en `ConfiguracionInstitucional`: `CANALES_NOTIFICACION_TRAMITES`: Lista configurable (`EMAIL`, `SMS`, `WHATSAPP`, `PUSH_INTERNA`) y `FRECUENCIA_RESUMEN_INFORMATIVO` (`INMEDIATO`, `DIARIO_18HRS`).
- **Criterios de Aceptación:**
  - [ ] Cambiar una solicitud a `Requiere Corrección` y verificar que el solicitante recibe la notificación externa con las instrucciones públicas.
  - [ ] Aprobar o rechazar un trámite y verificar el despacho del aviso con el resultado oficial.
  - [ ] Comprobar que las notas internas y comentarios privados jamás se transmiten en mensajes externos.
  - [ ] Verificar que los docentes reciben únicamente notificaciones de justificaciones de sus propios alumnos.
  - [ ] Reintentar un envío fallido y verificar que no se duplica la notificación al destinatario.
  - [ ] Comprobar que la agrupación de avisos informativos no retrasa las alertas críticas o citaciones urgentes.
  - [ ] Abrir el enlace de notificación con un usuario no autorizado y comprobar que el acceso es denegado.
- **Dependencias:** F34-Task02 (bandeja de salida), F34-Task05 (asignaciones), centro de notificaciones multicanal.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - Reconciliar BandejaNotificaciones: cabecera inicial y createUserNotification usan 9 columnas; sendMultiChannelNotification agrega 12 con orden distinto; retryFailedNotificationsQueue lee columnas 10/11 y no interpreta de forma fiable filas antiguas.
  - getNotificationPreferences (backend/user-service/Code.gs:4973-4988) devuelve valores fijos y no consulta ni persiste preferencias por usuario. La hoja creada se denomina PreferenciasNotificacion (singular), mientras esta tarea menciona PreferenciasNotificaciones (plural); definir nombre canónico.
  - La deduplicación actual es lectura seguida de escritura sin reserva atómica y no cubre createUserNotification. La cola debe controlar intentos, backoff, estado final y concurrencia conservando ID/clave de evento.
  - **Criterios adicionales:** migración de filas de 9/12 columnas; preferencias leídas/guardadas por identidad autenticada; reintentos acotados sin reenviar entregados; deduplicación concurrente; estado de entrega separado de leído/no leído.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11831-11869; clave TASK-318; asignación única: Secretaria -->

---



---

## F34-TASK06 — Notificar transiciones autorizadas del workflow
**ID de origen preservado:** F34-TASK06 · **Relación:** consumidor de TASK-227/TASK-316, no alias.

<!-- ID: F34-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK06] Enviar notificaciones multicanal reactivas por cambio de estado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F34-08 y CAR-F34-08.
- **Severidad:** Alta / P1. **Objetivo:** informar al solicitante cuando el trámite requiere corrección, se aprueba o se rechaza.
- **Acción ejecutable:** conectar transiciones autorizadas del workflow con `sendMultiChannelNotification`; incluir estado, acción requerida, fecha límite y enlace seguro; agrupar notificaciones y deduplicar por solicitud/versión/estado/destinatario.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `createUserNotification`, `sendMultiChannelNotification`, `SolicitudesTramites` y preferencias.
- **Dependencias/riesgos:** TASK-316 (multicanal/preferencias/reintentos), TASK-227 (eventos workflow), TASK-064 (cuotas); riesgo de revelar observaciones internas o enviar avisos duplicados.
- **Alcance:** notificación de transiciones al solicitante; no enviar notas internas ni tratar el envío como prueba de recepción.
- **Criterios de aceptación:** evento solo tras commit de transición; contenido público minimizado; deduplicación; canal según preferencias/consentimiento; reintentos y fallos visibles; pruebas de corrección/aprobación/rechazo, cambio repetido y cuota agotada.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** C1.756; `dispatchWorkflowStatusNotification_` se ejecuta después de liberar el lock y persistir la decisión; deduplicación atómica; notas públicas únicamente; correo con consentimiento explícito; fallos de cuota quedan `Pendiente_Reintento`. Node local y Department Scope Contract PASS; validación Apps Script/MailApp real pendiente.

---



---

## F10-TASK12 — Notificaciones de asistencia y convivencia
**ID de origen preservado:** F10-TASK12 · **Relación:** consumidor de la infraestructura central, no alias.

<!-- ID: F10-TASK12 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK12] Optimizar las notificaciones y las comunicaciones escolares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.11 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Comunicaciones y deduplicación)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** BandejaNotificaciones
- **Descripción del Alcance:**
  Implementar claves de deduplicación por evento/destinatario, plantillas anonimizadas y reintentos seguros para la mensajería de asistencia y convivencia.
- **Criterios de Aceptación:**
  - Las notificaciones escolares aplican deduplicación estricta y protección de privacidad.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 457-472; clave F10-Task13; asignación única: Secretaria -->

---



## Contrato común de aceptación
- Evento emitido solo después de persistir la transición que lo origina.
- Clave estable por evento/versión/destinatario; reserva atómica e idempotencia ante concurrencia/reintentos.
- Destinatarios, canal y contenido según rol, ámbito, preferencias y consentimiento.
- Notas internas y datos sensibles no se filtran a mensajes públicos.
- Fallos/cuotas quedan visibles y reintentables sin duplicar.
- Envío/lectura de notificación no se interpreta como recepción formal documental.
