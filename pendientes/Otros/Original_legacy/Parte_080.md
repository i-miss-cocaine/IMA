- **Ampliación C1.28 / T-UX-27:** Se confirma en `js/api.js` que `checkMicroserviceHealth` llama a `fetchApi(..., { timeout: 6000 })`, pero `fetchApi` ignora `options.timeout` y programa siempre 60000 ms. El parámetro no limita la solicitud; la medición de latencia del health check puede tardar hasta 60 s en vez de 6 s.
- **Criterios adicionales:** Probar timeout de 6000 ms con servidor lento, abort real, limpieza de temporizador, reintentos y fallback; documentar el límite efectivo en cada intento y no reportar el health check como dentro del umbral si excedió el timeout solicitado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-008 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-008] Diferenciar fallos de red de respuestas legítimas vacías
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-008
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/api.js y consumidores de acciones get*
- **Dependencias Expuestas:** fetchApi, isFallback, PersistenceManager, dashboards
- **Descripción del Alcance:** Evitar devolver status=success con colecciones vacías cuando la consulta falló. Definir un estado de error/fallback explícito y actualizar consumidores para presentar datos obsoletos o indisponibilidad sin confundirlos con ausencia real de registros.
- **Criterios de Aceptación:** Una caída del servicio nunca se presenta como consulta exitosa vacía; los consumidores distinguen respuesta remota, caché y fallback.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-009 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-009] Sustituir pruebas de presencia textual por pruebas funcionales reproducibles
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-009
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js, tests/regression/modular-dashboard-suite.js y suites relacionadas
- **Dependencias Expuestas:** Persistencia, RBAC/ABAC, concurrencia, idempotencia, servicios académicos y dashboards
- **Descripción del Alcance:** Crear pruebas que ejecuten funciones y flujos reales contra dependencias aisladas o mocks conductuales controlados, validando persistencia, permisos, límites, concurrencia, recuperación y efectos colaterales. Las pruebas de includes() y existencia de archivos no se considerarán evidencia funcional.
- **Criterios de Aceptación:** Cada criterio de aceptación tiene un caso reproducible que invoca el comportamiento bajo prueba; los reportes distinguen pruebas unitarias, integración y pruebas de despliegue.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-010 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-010] Completar el inventario técnico de MapaDependencias.md
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-010
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** MapaDependencias.md y módulos frontend/backend
- **Dependencias Expuestas:** Funciones, variables globales, constantes, clases, eventos, imports, consumidores y contratos de API
- **Descripción del Alcance:** Documentar por archivo las funciones, parámetros, retornos, consumidores, variables, constantes, clases, eventos y dependencias entrantes/salientes. Vincular componentes con tareas y pruebas.
- **Criterios de Aceptación:** El mapa permite rastrear un elemento hasta sus consumidores y pruebas; cada módulo central cuenta con su inventario y contratos.
- **Estado:** [ ] Pendiente
- **Ampliación de alcance derivada de TAREA-02 (auditoría 2026-11-05):** además del inventario técnico por archivo, consolidar en el mismo registro maestro los requisitos funcionales, técnicos, de seguridad, rendimiento y mantenimiento, con identificadores estables para requisitos y subcapacidades. Cada registro debe relacionar fase/función, tipo y origen del requisito, componente, dependencias, criterios de aceptación, pruebas reproducibles, evidencias, estado funcional y de verificación, prioridad, tarea de resolución y cambios/versiones que puedan afectar su cumplimiento.
- **Criterios adicionales de aceptación:**
  - Distinguir requisitos originales, capacidades existentes, defectos, funcionalidades incompletas, propuestas nuevas y elementos no verificables.
  - Detectar requisitos sin implementación o evidencia, pruebas sin requisito asociado y componentes sin responsable o documentación suficiente.
  - Relacionar frontend, servicios, tablas, permisos, archivos e integraciones, incluyendo las áreas curriculares y servicios especializados.
  - Mantener trazabilidad de cambios entre requisito, componente, dependencia, prueba y tarea de resolución; identificar el impacto potencial de cada cambio.
  - Calcular cobertura sobre elementos identificables y evidencias ejecutadas; los bloqueos y elementos no probados no se contabilizan como éxitos.

---

<!-- ID: AUD-NG-011 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-011] Demostrar o completar el aislamiento de microservicios por área curricular
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-011
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** backend/, js/config.js, configuración de despliegues, MapaDependencias.md
- **Dependencias Expuestas:** academic-service, developer-service, fuentes de datos, permisos y contratos interservicio
- **Descripción del Alcance:** Documentar y verificar qué servicios son independientes por área curricular, qué despliegues y fuentes de datos utilizan, y cómo se limitan sus permisos. Si la separación no existe, diseñar la arquitectura requerida sin asumir que la modularización funcional equivale a aislamiento operativo.
- **Criterios de Aceptación:** Cada área declarada dispone de evidencia de despliegue, fuente de datos, permisos, contratos y pruebas de aislamiento; las áreas no implementadas quedan identificadas como pendientes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-013 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-013] Corregir la suplantación de rol en consultas de expedientes de bienestar
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-013
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** getAttendanceFollowupCases, validateStudentWelfareAccess, _verifiedRole, CasosSeguimiento
- **Descripción del Alcance:** Utilizar exclusivamente _verifiedRole para decisiones de autorización y eliminar la precedencia de authRole suministrado por el cliente. Aplicar la verificación de confidencialidad a toda consulta, aunque categoriaCaso se omita o manipule.
- **Criterios de Aceptación:** Un Profesor, Secretaría o Subdirector no puede elevar su rol enviando authRole; los casos confidenciales quedan restringidos según la configuración institucional; los intentos no autorizados generan auditoría.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-024 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-024] Vincular las decisiones de workflow con identidad autenticada y asignación de etapa
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-024
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** processWorkflowDecision, validateRolePermission, SolicitudesTramites, RevisionesDecisionesTramite
- **Descripción del Alcance:** Tomar el revisor exclusivamente de _verifiedUserId; validar rol y asignación contra la definición y etapa de cada workflow; impedir decisiones fuera del ámbito asignado.
- **Criterios de Aceptación:** revisorId manipulado no altera el autor; un usuario no asignado no puede aprobar/rechazar; cada decisión queda vinculada a identidad y etapa autorizadas.

- **Ampliación de evidencia C1.57 / T-UX-16 (2026-11-06):** processWorkflowDecision (backend/user-service/Code.gs:6757-6818) calcula callerId como revisorId || payload._verifiedUserId || "Revisor"; un revisorId enviado por el cliente prevalece sobre la identidad verificada. La autorización debe comprobarse contra _verifiedUserId y asignación persistida. Se mantiene AUD-NG-024.

- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-025 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-025] Hacer atómica la reserva de claves de idempotencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-025
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** checkAndRegisterIdempotencyKey, saveIdempotentResult, CacheService, doPost
- **Descripción del Alcance:** Reservar la clave de idempotencia antes de ejecutar la operación mediante mecanismo atómico y persistente; distinguir en curso, completada y fallida; devolver el mismo resultado ante duplicados concurrentes.
- **Criterios de Aceptación:** Dos solicitudes simultáneas con igual clave ejecutan el efecto una sola vez; claves reutilizadas con payload distinto se rechazan; la idempotencia crítica no depende únicamente de caché volátil.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-026 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-026] Completar la continuidad y cobertura de datos de la cadena de auditoría de workflows
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-026
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** processWorkflowDecision, verifyWorkflowDecisionAuditChain, RevisionesDecisionesTramite, computeDocumentSHA256
- **Descripción del Alcance:** Incluir en el hash todos los campos cuya integridad se promete proteger y verificar que cada hashPrevio coincide con el hashActual del evento anterior. Definir anclaje o autenticación criptográfica que impida recalcular hashes libremente tras modificar la hoja.
- **Criterios de Aceptación:** Alterar observaciones, actor, decisión, fecha o enlace previo produce una inconsistencia; la verificación comprueba continuidad global y por solicitud.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-027 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-027] Vincular las conformidades con la identidad verificada y el documento exacto
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-027
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** registerDocumentSignature, FirmasConformidades, _verifiedUserId, _verifiedRole, generateSignatureAuditCertificate
- **Descripción del Alcance:** Obtener firmante y rol desde la sesión autenticada; exigir documentoHash calculado sobre el documento exacto y verificar que el firmante esté autorizado para ese trámite. No presentar un hash SHA-256 de datos controlados por el cliente como prueba de firma avanzada.
- **Criterios de Aceptación:** No es posible firmar en nombre de otro usuario; toda conformidad se vincula a documento y versión identificables; los registros incompletos o sin autorización se rechazan.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-029 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-029] Reforzar la validación de cantidades, referencias e idempotencia en recepciones de compra
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-029
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordPurchaseReceipt, recordInventoryMovement, getPurchaseReceipts, OrdenesCompra, RecepcionesCompra, InventariosKardex
- **Descripción del Alcance:** Validar cada artículo recibido contra las partidas autorizadas de la orden y rechazar artículos no incluidos, salvo autorización excepcional registrada. Calcular el saldo pendiente por partida y bloquear cantidades superiores a las autorizadas o requerir una aprobación excepcional trazable. Incorporar una clave de idempotencia persistente por recepción y propagar una referencia única al movimiento de Kardex para impedir duplicaciones ante reintentos. Implementar el registro de devoluciones posteriores y descontarlas de las cantidades conformes acumuladas, manteniendo el historial documental.
- **Criterios de Aceptación:** No se acepta un artículo ajeno a la orden sin autorización; no se reciben unidades por encima del saldo autorizado sin excepción documentada; repetir la misma solicitud no crea otra recepción ni otro movimiento Kardex; cada movimiento se vincula a una recepción mediante referencia persistente; las devoluciones reducen las cantidades netas recibidas y ajustan existencias; se prueban recepciones parciales, múltiples partidas, daños, rechazos, excesos, devoluciones y reintentos concurrentes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-032 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-032] Restringir el acceso y las operaciones sobre expedientes sensibles de seguimiento estudiantil
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-032 (F10-Task01 y F11-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** validateRolePermission, getAttendanceFollowupCases, saveAttendanceFollowupCase, addCaseFollowUpNote, ROLE_PERMISSIONS, expedientes de seguimiento estudiantil
- **Descripción del Alcance:** Derivar el rol privilegiado exclusivamente de la sesión verificada; impedir que authRole del payload prevalezca sobre _verifiedRole. Aplicar autorización por expediente y categoría en lectura, creación y agregado de notas. Ejecutar la protección confidencial aunque categoriaCaso se omita o manipule. Verificar que el usuario tenga autorización sobre el expediente concreto.
- **Criterios de Aceptación:** Una cuenta Secretaria no obtiene acceso confidencial enviando authRole de Consejeros; omitir o manipular categoriaCaso no evita restricciones; las operaciones de escritura rechazan expedientes ajenos; las notas confidenciales no se exponen a roles no autorizados; se prueban roles, categorías omitidas/manipuladas y expedientes de otros estudiantes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-034 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-034] Aplicar autorización por participante e identidad verificada al centro de comunicaciones institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-034 (F11-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, dashboard-direccion.html, js/secretary.js, js/teacher.js
- **Dependencias Expuestas:** getInstitutionalConversations, getConversationMessages, sendInstitutionalMessage, archiveInstitutionalConversation, validateRolePermission, _verifiedUserId, _verifiedRole, adjuntosUrls, participantes
- **Descripción del Alcance:** Exigir identidad autenticada en consulta, lectura, envío y archivo. Filtrar conversaciones y mensajes por pertenencia efectiva; derivar remitenteUserId del servidor; impedir lectura con solo conversationId; comprobar participación antes de archivar. Validar propiedad y permisos de cada adjunto. Completar la integración de interfaz sin asumir que existe js/principal.js.
- **Criterios de Aceptación:** Omitir o manipular userId no amplía conversaciones; conocer conversationId no permite leer sin ser participante; remitente coincide con _verifiedUserId; solo participantes autorizados archivan; adjuntos ajenos se rechazan; las interfaces que ofrecen mensajería consumen endpoints existentes y manejan respuestas y errores.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-036 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-036] Verificar la relación legal del tutor y la identidad en solicitudes y confirmaciones de lectura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-036 (F11-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** getAuthorizationRequests, submitAuthorizationRequest, respondToAuthorizationRequest, submitAnnouncementReceiptConfirmation, RelacionesFamiliares, _verifiedUserId, _verifiedRole
