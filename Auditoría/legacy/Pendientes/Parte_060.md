       * Documento o solicitud (`solicitudId`).
       * Departamento de origen y departamento de destino.
       * Responsable anterior y nuevo responsable (`userId`).
       * Usuario que ordenó la asignación o traspaso.
       * Fecha y hora ISO exacta.
       * Motivo fundamentado del cambio.
       * Tipo de asignación: inicial, reasignación, delegación temporal o transferencia departamental.
     - Validar que el usuario destinatario esté activo en el sistema y pertenezca al departamento correspondiente antes de procesar el traspaso.
  2. *Revisión colegiada y reglas de aprobación configurables:*
     - Permitir asignar un trámite a múltiples responsables concurrentes o secuenciales.
     - Implementar motor de resolución según reglas configurables en el flujo:
       * `TODOS_DEBEN_APROBAR` (unanimidad obligatoria).
       * `BASTA_UNO` (primer responsable que apruebe libera el trámite).
       * `MAYORIA_SIMPLE` (más del 50% de las decisiones emitidas deben ser favorables).
       * `NUMERO_FIJO` (requiere un mínimo de N aprobaciones).
     - Mostrar qué responsables ya completaron su intervención y cuáles siguen pendientes en la bandeja de trabajo.
     - Evitar que una decisión individual cierre o apruebe definitivamente un proceso que requiere múltiples aprobaciones colegiadas.
     - Registrar delegaciones temporales de funciones con fecha de inicio y caducidad automática.
  3. *Parametrización configurable en plataforma:*
     - Ajuste por tipo de trámite en `FlujosAprobacion`: `REGLA_APROBACION_COLEGIADA` (`TODOS`, `UNO`, `MAYORIA`) y `PERMITIR_REASIGNACION_POR_REVISOR` (Valores: `SOLO_SUPERVISOR_O_ADMIN`, `CUALQUIER_INTEGRANTE_DEPARTAMENTO`).
- **Criterios de Aceptación:**
  - [ ] Asignar una solicitud y comprobar que se registra autor, destinatario, fecha y departamento en la bitácora.
  - [ ] Reasignar la solicitud y verificar que se conservan el responsable anterior y el motivo sin sobrescribir la historia.
  - [ ] Intentar asignar a un usuario inactivo o ajeno al departamento y comprobar que la operación es rechazada.
  - [ ] Asignar un documento a varios responsables colegiados y verificar que cada uno registra su decisión independiente.
  - [ ] Comprobar que una aprobación individual no finaliza un trámite configurado como unánime o colegiado.
  - [ ] Verificar que una regla de mayoría simple se resuelve de forma matemáticamente exacta al registrar las decisiones.
  - [ ] Comprobar que las delegaciones temporales expiran automáticamente pasada la fecha límite autorizada.
  - [ ] Consultar el historial y comprobar la secuencia cronológica completa de traspasos y decisiones colegiadas.
- **Dependencias:** Motor de flujos de aprobación, sistema de usuarios y departamentos, F34-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-315] [F34-Task09] [P1] Observaciones granulares y subsanación por campo o documento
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

---
---
### [TASK-316] [F34-Task06] [P1] Notificaciones multicanal reactivas, preferencias y agrupación de avisos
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

---
---
### [TASK-317] [F34-Task07] [P1] Delimitación del alcance de las firmas institucionales y requisitos para mecanismos de firma legal
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 8 (Seguridad jurídica y cumplimiento del Decreto 149-2013)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `getWorkflowHistory`, `verifyDocumentSignature`)
  - `docs/architecture/`
  - Certificados digitales emitidos y visualizadores de firmas
  - Hoja de Cálculo: `FirmasConformidades`
- **Subcapacidades Relacionadas:** F34-06, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-06), Matriz CAR-F34-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El sistema registra conformidades autenticadas mediante `registerDocumentSignature` con tokens pseudo-aleatorios `VERIF-XXXXXXXX`. Sin embargo, estos mecanismos son aprobaciones internas basadas en sesión y no equivalen a una Firma Electrónica Avanzada bajo la Ley sobre Firmas Electrónicas de Honduras (Decreto 149-2013 y Acuerdo 041-2014). Presentarlos erróneamente como "firmas digitales certificadas" expone a la institución a impugnaciones legales de nulidad en contratos laborales, títulos oficiales o actos disciplinarios graves.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación conceptual y advertencia legal expresa:*
     - Diferenciar inequívocamente en la base de datos, en la interfaz y en los documentos generados:
       * `Aprobación Administrativa`: Aprobación operativa de paso en el flujo.
       * `Conformidad Digital Institucional`: Consentimiento autenticado en plataforma mediante sesión y token interno `VERIF-`.
       * `Constancia de Conocimiento`: Toma de razón (ej. docente enterado de inasistencia).
       * `Firma Electrónica Avanzada / Certificada`: Firma criptográfica con certificado digital emitido por prestador acreditado.
     - Mostrar una advertencia legal clara en el visor, constancias y documentos generados indicando que la conformidad registrada tiene valor institucional interno conforme al reglamento escolar.
     - Prohibir terminantemente el uso de expresiones engañosas como "Certificado por Autoridad Certificadora" en sellos internos.
  2. *Requisitos de firma según nivel de riesgo y preparación para integración externa:*
     - Catalogar por tipo documental el nivel de firma exigido.
     - Cuando se vincule un mecanismo de firma avanzada externa, registrar: identidad del firmante, documento y versión firmada, evidencia de autenticación PKI, referencia del certificado, resultado de validación CRL/OCSP y hash del documento firmado.
     - Asegurar que la introducción de firmas externas no invalide ni borre el historial de conformidades institucionales previas.
  3. *Parametrización configurable en plataforma:*
     - Configuración institucional en `ConfiguracionInstitucional`: `NIVEL_FIRMA_REQUERIDO_POR_TIPO_TRAMITE`: Mapeo JSON de trámites a niveles (`CONFORMIDAD_SESION`, `CONFORMIDAD_TOKEN_VERIF`, `FIRMA_AVANZADA_CERTIFICADA`).
- **Criterios de Aceptación:**
  - [ ] Registrar una conformidad y verificar que los comprobantes la identifican explícitamente como aprobación interna institucional.
  - [ ] Comprobar que los tokens `VERIF-` no se presenten como certificados digitales emitidos por una autoridad de certificación acreditada.
  - [ ] Modificar el documento con posterioridad y comprobar que la firma previa no se traslada a la nueva versión.
  - [ ] Comprobar que un trámite configurado para requerir firma externa no pueda completarse únicamente con una conformidad simple de sesión.
  - [ ] Consultar el historial de firmas y verificar la conservación inalterable de los registros previos.
  - [ ] Revisar la advertencia legal en comprobantes y validar que describe con precisión técnica su alcance jurídico.
- **Dependencias:** F34-Task04 (integridad criptográfica de documentos), generación de documentos y CUV.
- **Estado:** [ ] Pendiente

---
---
### [TASK-318] [F34-Task08] [P1] Bandeja personal unificada, indicadores de atención y control de SLA
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 9 (Eficiencia operativa y seguimiento de vencimientos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUserWorkInbox`, `calculateRequestSlaMetrics`, `getDepartmentalWorkInbox`)
  - `js/student.js`, `js/teacher.js`, `js/accounting.js`
  - Hoja de Cálculo: `ConfiguracionSLA`, `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F34-01, F34-03, F34-04.
