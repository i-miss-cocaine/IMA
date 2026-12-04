  - [ ] Las solicitudes vencidas se destacan con alertas visuales y permiten reasignación inmediata.
  - [ ] Las acciones masivas se aplican exclusivamente a los registros seleccionados sin afectar expedientes ajenos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11634-11661; clave TASK-313; asignación única: Secretaria -->

---

<!-- ID: TASK-313 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-313] [P1] Fortalecimiento de la Trazabilidad Documental, Integridad Criptográfica y Ciclo de Vida de Firmas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`, `getCompleteRequestDossierAuditTrail`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F33-12, F33-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-12, F33-14) y Plan de Implementación F33-Task07.
- **Problema Detectado y Riesgos:**
  Se requiere consolidar la relación indisoluble entre la solicitud original, sus evidencias adjuntas, las subsanaciones intermedias, las firmas electrónicas registradas y el documento final PDF emitido con CUV, certificando que el archivo final no haya sufrido alteraciones posteriores.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integridad criptográfica mediante Hash SHA-256:*
     - Calcular el hash SHA-256 sobre los bytes exactos del documento final PDF firmado y registrarlo en `FirmasConformidades`.
     - Comprobación de integridad: al consultar o descargar el documento, recalcular el hash; si difiere, alertar sobre alteración documental.
     - Vincular cada firma a la versión exacta del documento; si el trámite sufre correcciones posteriores, la firma anterior no convalida la nueva versión.
  2. *Expediente documental institucional unificado (Legajo Digital):*
     - Ficha consolidada que integra: solicitud original, versiones de subsanación, evidencias adjuntas, historial de decisiones de revisores con marcas de tiempo, firmas registradas y PDF emitido con su CUV y correlativo anual.
     - Consulta pública del CUV que certifique autenticidad sin revelar datos confidenciales protegidos.
- **Criterios de Aceptación:**
  - [ ] El hash SHA-256 coincide exactamente con el archivo almacenado en Drive.
  - [ ] Cualquier alteración manual del archivo PDF firmado es detectada por el verificador de integridad.
  - [ ] Una firma registrada no puede reutilizarse en otra versión o trámite distinto.
  - [ ] El expediente unificado permite auditar el ciclo de vida completo de principio a fin.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11710-11748; clave TASK-315; asignación única: Secretaria -->

---

<!-- ID: TASK-315 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-315] [P1] Observaciones granulares y subsanación por campo o documento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 6 (Subsanación quirúrgica sin reproceso global)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`processWorkflowDecision`, `submitFormCorrection`, `getWorkflowHistory`)
  - `js/student.js`, `js/teacher.js`
  - Hoja de Cálculo: `ObservacionesSubsanacionTramite`, `RevisionesDecisionesTramite`
- **Subcapacidades Relacionadas:** F34-05, F34-07, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-05) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El motor de decisiones actual permite registrar observaciones públicas e internas, pero no ofrece un mecanismo para marcar un campo, dato o archivo específico como observado. Esto obliga a los funcionarios a devolver o rechazar la solicitud completa, forzando a las familias a llenar de nuevo todo el formulario o volver a subir documentos que ya estaban correctos, generando fricción y retrasos operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcado quirúrgico de observaciones:*
     - Permitir vincular una observación a un elemento concreto del expediente:
       * Un campo específico del formulario dinámico.
       * Un archivo adjunto o evidencia particular (ej. fotografía ilegible de carnet).
       * Una fecha o período determinado.
       * La solicitud completa en casos generales.
     - Registrar para cada elemento observado: campo afectado, motivo de la observación, fecha límite de subsanación y si es subsanable o definitivo.
  2. *Bloqueo de campos validados y subsanación focalizada:*
     - Al entrar en estado `Requiere Corrección`, bloquear contra edición los campos y archivos que ya fueron validados y aceptados por el revisor, permitiendo al solicitante editar únicamente los elementos explícitamente observados.
     - Conservar las respuestas originales y generar una nueva versión vinculada para las correcciones aportadas.
     - Permitir al solicitante responder puntualmente a cada observación con comentarios o nuevas evidencias.
     - Mantener la estricta distinción entre notas internas administrativas y requerimientos públicos al solicitante.
     - Determinar automáticamente cuándo se han solventado todas las observaciones obligatorias para reanudar el trámite hacia la siguiente fase de aprobación.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODO_SUBSANACION_CAMPOS`: Valores `QUIRURGICO_CONGELAR_VALIDADOS` (por defecto) vs. `REAPERTURA_TOTAL_FORMULARIO` (permite editar cualquier campo durante la corrección).
- **Criterios de Aceptación:**
  - [ ] Marcar un archivo adjunto específico como observado y verificar que los demás documentos del trámite permanecen validados.
  - [ ] Solicitar la corrección de un campo específico y comprobar que el solicitante ve resaltado exactamente qué debe corregir.
  - [ ] Comprobar que los campos aceptados quedan bloqueados contra modificación si la política así lo establece.
  - [ ] Aportar una nueva evidencia subsanada y verificar que se genera una nueva versión sin destruir el archivo inicial.
  - [ ] Confirmar que las observaciones internas no se exponen al remitente en su consola de subsanación.
  - [ ] Resolver una observación y verificar que el estado del trámite avanza solo cuando todas las correcciones obligatorias han sido aprobadas.
- **Dependencias:** F34-Task04 (integridad criptográfica), F34-Task05, motor de decisiones y formularios.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11749-11791; clave TASK-316; asignación única: Secretaria -->

---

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

<!-- ID: TASK-318 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-16.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-318] [P1] Bandeja personal unificada, indicadores de atención y control de SLA
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-205 (ALTO/P1); parte de AUD-NG-204 (CRÍTICO/P0).
- **Severidad:** Alta. **Objetivo:** entregar una vista unificada real, contextual y autorizada, no solo un helper que transforma un array ya recibido.
- **Acción ejecutable:** implementar agregador personal backend con contrato estable para notificaciones, tareas y aprobaciones; mapear `notificacionId`, `fechaRegistro`, `enlaceAccion` y los campos reales de cada fuente al modelo canónico; preservar origen, contexto, entidad, vencimiento y acción requerida; conectar consumidores frontend y sincronizar leído/no leído con persistencia y contador.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `getUserWorkInbox` (a implementar); `getUnifiedNotifications`; `js/ui-common.js`; `js/api.js`; paneles Student, Teacher, Secretary, Accounting y Dirección.
- **Dependencias/riesgos:** TASK-221 y TASK-227; integración con fuentes de workflow; riesgo de destino genérico, IDs aleatorios, fecha actual sustitutiva y acciones sin contexto.
- **Alcance:** agregación e integración de la bandeja por usuario/rol; no duplicar motores de aprobación ni productores de notificaciones.
- **Criterios de aceptación:** cada elemento conserva tipo, origen, fecha, contexto, registro relacionado, vencimiento y acción; helper recibe datos de fuentes reales; paneles consumen el contrato; marcar leído persiste y actualiza contador; roles ven solo elementos autorizados; pruebas por rol, fuente, navegación y estados.
- **Prioridad:** P1. **Estado:** Pendiente de ejecución/revalidación.
