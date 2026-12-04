- **Dependencias Expuestas:** navigator.onLine; eventos window online/offline; window.updateOnlineBadge; window.checkMicroserviceHealth; window.checkAllMicroservicesHealth; SERVICE_REGISTRY; AUD-NG-144 (health checks reales de servicios); TASK-484 (pruebas UX-01..09); #online-status-badge.
- **Descripción del Alcance:**
  1. Diferenciar explícitamente conectividad del navegador/dispositivo de disponibilidad real de Internet y de cada servicio backend. navigator.onLine y los eventos online/offline solo representan el estado de red que expone el navegador; no deben presentarse por sí solos como prueba de que USER/ACADEMIC/TASK/EXAM u otros servicios responden.
  2. Cambiar etiquetas ambiguas como “Conexión Estable” por estados que describan exactamente lo medido (por ejemplo, “Red disponible” / “Sin conexión de red”). Mantener la disponibilidad del backend como una dimensión independiente.
  3. Consumir únicamente resultados reales de health check autenticado para mostrar disponibilidad/degradación/indisponibilidad de servicios. Si no hay medición, mostrar “Estado del servicio no verificado” o equivalente; nunca inferir disponibilidad desde navigator.onLine ni desde fallback/success simulado. La cobertura completa de microservicios se delega a AUD-NG-144, sin duplicarla.
  4. Diferenciar estado local de conectividad de estados de cola (pendiente/en proceso/sincronizado/error). No afirmar “Modo Local” como capacidad operativa completa si el contexto no garantiza que las operaciones offline estén habilitadas y preservadas.
  5. No representar presencia de usuario a partir de conectividad. Solo mostrar presencia si existe una señal explícita, vigente y autorizada (por ejemplo, heartbeat/sesión gestionada en servidor); si no existe, omitir esa dimensión.
  6. Actualizar los estados en eventos online/offline y tras resultados de health check; evitar timers obsoletos que oculten una notificación de estado más reciente. Mantener el indicador discreto y coordinar capas/posición con TASK-494.
  7. Integrar UX-07 con pruebas conductuales de pérdida/recuperación de red, respuesta y fallo del servicio, estado desconocido y ausencia de presencia. Reutilizar TASK-484; no crear una suite paralela.
- **Criterios de Aceptación:**
  - El indicador de red no afirma que el backend esté estable cuando solo navigator.onLine es true.
  - La disponibilidad de servicio se presenta como disponible/degradada/no disponible/no verificada, basada en health check real y timestamp de medición.
  - Los eventos offline/online actualizan la dimensión de red sin marcar automáticamente el backend como saludable ni sincronizar datos como completados.
  - Los estados de cola offline y el resultado de la sincronización permanecen separados del estado de conectividad.
  - No se muestra presencia de usuario sin una señal explícita, vigente y autorizada.
  - UX-07 prueba eventos offline/online y estados visibles; pruebas de servicio usan respuestas sintéticas aisladas, sin llamadas ni escrituras productivas.
  - El indicador mantiene presentación discreta y no tapa controles prioritarios; la jerarquía de overlays se coordina con TASK-494.
- **Relaciones y límites:** AUD-NG-144 cubre la implementación/cobertura de health checks reales de microservicios; TASK-484 cubre la infraestructura y pruebas conductuales UX-07; TASK-494 cubre capas/controles flotantes; las tareas de cola offline cubren persistencia, reintentos e idempotencia. TASK-495 se limita al significado, separación e integración visual de los estados; no duplica health checks ni motor de sincronización.
- **Estado:** [ ] Pendiente.


### [AUD-NG-217] Restringir perfiles, vínculos familiares y trámites al ámbito docente autenticado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-217 (TAREA-F4-P0-02, C1.73).
- **Severidad/Clasificación:** Crítico · P0 · Seguridad · IDOR · Protección de datos personales.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** ROLE_PERMISSIONS["Profesor"], validateContextualAccess, getUserInfo, getGuardianStudents, getAdministrativeRequests, submitAdministrativeRequest, getMyAssignedSections, getMyTeachingAssignments, AsignacionesDocentes, RelacionesFamiliares.
- **Descripción del Alcance:** El rol Profesor tiene permiso para getUserInfo, getGuardianStudents, getAdministrativeRequests y submitAdministrativeRequest. validateContextualAccess en USER solo aplica controles específicos a Estudiante/Alumno y Padre/Tutor/Responsable; no valida asignaciones docentes. Los handlers aceptan userId, targetUserId o userIdResponsable del payload sin comprobar que el estudiante pertenezca a las secciones/asignaturas activas del profesor. Esto permite consultar perfiles (correo, teléfono, personaId), obtener estudiantes vinculados a cualquier tutor y leer/crear trámites en nombre de usuarios ajenos.
- **Criterios de Aceptación:** El servidor deriva el ámbito del profesor desde asignaciones activas; getUserInfo solo devuelve perfiles dentro del ámbito autorizado; getGuardianStudents solo permite consultar tutores de estudiantes asignados; getAdministrativeRequests solo devuelve solicitudes propias o de estudiantes asignados; submitAdministrativeRequest deriva el solicitante desde claims y valida el estudiante objetivo; manipular IDs no amplía el acceso; se prueban casos de profesor asignado/no asignado, otro profesor, otro tutor y otro estudiante.
- **Estado:** [ ] Pendiente

### [TASK-496] [TAREA-F4-P0-02] [P0] Restringir perfiles, tutores y trámites al ámbito docente autenticado
- **Prioridad:** P0 (Crítica).
- **Componentes Afectados:** backend/user-service/Code.gs; hojas AsignacionesDocentes y RelacionesFamiliares.
- **Origen del Hallazgo:** AUD-NG-217 / TAREA-F4-P0-02.
- **Dependencias Principales:** validateContextualAccess, ROLE_PERMISSIONS, getUserInfo, getGuardianStudents, getAdministrativeRequests, submitAdministrativeRequest, asignaciones activas de profesor.
- **Problema Detectado:** Los handlers autorizados para Profesor confían en identificadores de usuario/tutor/estudiante enviados por el cliente y no limitan la consulta/escritura a estudiantes asignados al docente.
- **Requisitos de Corrección:** Derivar el profesor desde claims verificados; recuperar asignaciones activas y matrículas vigentes; restringir perfiles, vínculos de tutores y trámites al ámbito docente; derivar el solicitante de trámites desde el token; rechazar IDs ajenos y registrar intentos.
- **Criterios de Aceptación:** No se puede consultar el perfil ni tutor de un estudiante fuera del ámbito asignado; no se pueden leer ni crear trámites en nombre de otro usuario; pruebas negativas de IDOR con IDs válidos de otro estudiante, otro tutor y otro profesor; roles administrativos mantienen solo los permisos explícitos que correspondan.
- **Estado:** [ ] Pendiente


### [AUD-NG-218] Hacer atómico y limitar por origen el control de intentos de autenticación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-218 (TAREA-F4-P0-04, C1.75).
- **Severidad/Clasificación:** Crítico (P0) · Seguridad · Autenticación · Fuerza bruta y denegación de servicio.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** loginUser, Usuarios (columnas 11-13), LockService, contador de intentos fallidos, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS.
- **Descripción del Alcance:** loginUser lee el contador de fallos y después lo incrementa/escribe sin exclusión mutua ni operación atómica. Solicitudes concurrentes pueden leer el mismo valor y sobrescribir incrementos, debilitando el umbral de bloqueo. La protección se limita a cinco contraseñas incorrectas para una cuenta existente; no hay ventana temporal, espera progresiva ni limitación de frecuencia por origen confiable. Un tercero puede provocar el bloqueo persistente de una cuenta conocida con cinco intentos y el endpoint no aplica una política de desbloqueo temporal. Las solicitudes con credenciales ausentes y los identificadores inexistentes tampoco consumen un límite por origen.
- **Criterios de Aceptación:**
  - El incremento y la evaluación del contador son atómicos bajo concurrencia; no se pierden intentos simultáneos.
  - Se aplica una política configurable por cuenta y ventana temporal, con espera progresiva o bloqueo temporal y recuperación segura.
  - Se limita también el volumen de solicitudes por origen solo cuando exista una señal obtenida de forma confiable en servidor; no confiar en IP, fingerprint o deviceId arbitrarios del payload.
  - Las respuestas externas no permiten enumerar cuentas ni distinguir contraseña incorrecta, cuenta bloqueada o identificador inexistente.
  - Las solicitudes incompletas, identificadores inexistentes y cuentas bloqueadas quedan sujetas a límites contra abuso sin filtrar información sensible.
  - El bloqueo automático actualiza e invalida el estado de cuenta mediante el flujo coordinado de AUD-NG-005.
  - Pruebas aisladas cubren umbral, ventana, recuperación, concurrencia, solicitudes paralelas, cuenta inexistente, credenciales ausentes, cuenta bloqueada y resistencia a denegación de servicio por bloqueo inducido.
- **Relaciones y límites:** AUD-NG-145 conserva el alcance de bitácoras, sanitización y trazabilidad; AUD-NG-005 conserva la propagación/invalidez del estado Bloqueada; AUD-NG-159 conserva la protección de logout/revocación. AUD-NG-218 se limita a atomicidad, rate limiting y política antiabuso; no duplica esas tareas.
- **Estado:** [ ] Pendiente

### [TASK-497] [TAREA-F4-P0-04] [P0] Aplicar control atómico y límites antiabuso al inicio de sesión
- **Prioridad:** P0 (Crítica).
- **Componentes Afectados:** backend/user-service/Code.gs; almacenamiento de intentos de autenticación; configuración institucional de seguridad.
- **Origen del Hallazgo:** AUD-NG-218 / TAREA-F4-P0-04.
- **Dependencias Principales:** loginUser, LockService, contador de fallos por cuenta, estado Bloqueada, ALLOWED_ACCOUNT_STATE_TRANSITIONS y AUD-NG-005.
- **Problema Detectado:** El contador de intentos se actualiza sin exclusión mutua; no existe límite temporal ni por origen confiable. Cinco intentos pueden bloquear de forma persistente una cuenta y las solicitudes concurrentes pueden sobrescribir incrementos.
- **Requisitos de Corrección:** Hacer atómico el read-modify-write del contador; definir ventanas, umbrales, espera progresiva y recuperación; limitar solicitudes por origen solo con metadatos confiables del servidor; impedir enumeración y bloqueo abusivo de cuentas; coordinar el cambio de estado con invalidación verificable.
- **Criterios de Aceptación:** Las pruebas concurrentes demuestran que no se pierden incrementos; el límite se aplica a intentos secuenciales y paralelos; la política temporal permite recuperación controlada; un atacante no puede bloquear indefinidamente cuentas ajenas sin controles adicionales; las respuestas mantienen un mensaje genérico; el estado de cuenta se propaga conforme a AUD-NG-005.
- **Estado:** [ ] Pendiente


### [AUD-NG-219] Restringir el alcance, la autoridad y la trazabilidad de las delegaciones de seguridad
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-219 (TAREA-F4-P1-01, C1.76).
- **Severidad/Clasificación:** Alto (P1) · Seguridad · Escalada de privilegios · ABAC.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js.
- **Dependencias Expuestas:** createSecurityDelegation, getSecurityDelegations, revokeSecurityDelegation, hasActiveDelegationForAction, validateRolePermission, ROLE_PERMISSIONS, dynamic_permissions_matrix, DelegacionesSeguridad, campo ambito y accionesAutorizadas.
- **Descripción del Alcance:** createSecurityDelegation valida campos obligatorios y rango temporal, pero no limita acciones delegables ni comprueba que el delegante tenga autoridad efectiva para conceder cada acción. Permite acciones arbitrarias y el comodín "*". El campo ambito se guarda en DelegacionesSeguridad, pero los tres hasActiveDelegationForAction (USER/ACADEMIC/ACCOUNTING) no lo leen ni lo aplican: autorizan por acción, sin comprobar recurso, alumno, departamento u otro ámbito. validateRolePermission consulta la delegación incluso después de que la matriz dinámica devuelve false, de modo que una delegación puede sobreponerse a una denegación explícita. Si una delegación concede createSecurityDelegation, el delegado puede crear otra; el handler usa el usuario ejecutor como nuevo delegante y no conserva la cadena/origen delegado. En js/ui-common.js no se encontraron llamadas a createSecurityDelegation, getSecurityDelegations ni revokeSecurityDelegation: el modal de usuarios solo cambia estado de cuenta y el panel de seguridad muestra un contador, sin flujo para crear, listar o revocar delegaciones.
- **Criterios de Aceptación:**
  - Validar que el delegante pueda conceder cada acción solicitada y que el delegado exista, esté activo y tenga la identidad vigente.
  - Definir lista permitida de acciones delegables; bloquear comodines y acciones administrativas críticas salvo política explícita con aprobación reforzada.
  - Aplicar ambito en cada microservicio y en el handler del recurso; una delegación de una acción no debe autorizar recursos fuera del ámbito concedido.
  - Definir si una delegación puede sobreponerse a una denegación de matriz; la excepción debe ser explícita, acotada y auditable, nunca implícita.
  - Impedir delegación en cadena/circular no autorizada, especialmente la delegación de createSecurityDelegation y revokeSecurityDelegation.
  - Conservar en cada operación titular original, ejecutor real, delegaciónId y cadena autorizada; no sustituir al delegante original por un delegado intermedio.
  - Incorporar en js/ui-common.js flujos funcionales de creación, consulta y revocación con acciones, ámbito, fechas, motivo, estado y confirmación.
  - Distinguir delegaciones programadas, activas, expiradas y revocadas en la consulta y la interfaz.
  - Probar acciones permitidas/denegadas, wildcard, ámbito de estudiante/departamento, delegación en cadena, usuario inactivo, inicio futuro, expiración, revocación y ejecución en USER/ACADEMIC/ACCOUNTING.
- **Relaciones y límites:** AUD-NG-160 cubre vigencia de roles, TTL e invalidación de cachés de seguridad; AUD-NG-217 cubre IDOR/ámbito docente; TAREA-F4-P1-04 y sus hallazgos cubren el marco RBAC/ABAC general. TASK-228/TASK-282/TASK-311 tratan delegaciones de workflows/responsabilidades, no este motor de permisos de seguridad. AUD-NG-219 se limita a autoridad, alcance, cadenas y UI de delegaciones de seguridad.
- **Ampliación C1.84 / TAREA-F4-P1-09:** \`getSecurityAndComplianceDashboardData\` (USER 4454-4538) llama \`getSecurityDelegations({ statusFilter: "ACTIVA" })\` sin reenviar \`sessionToken\` ni otro token. \`getSecurityDelegations\` (1803-1859) invoca \`getUserVerifiedRole(payload)\`, que devuelve \`NO_ACCESS\` sin token, y obtiene \`callerId\` de \`payload._verifiedUserId\`; además, su contrato lee \`estado\`, no \`statusFilter\`. Para un Director la llamada interna no tiene identidad verificada y la consulta no devuelve delegaciones, por lo que \`activeDelegationsCount\` queda en cero aunque existan registros. Se aclara la observación C1.76 sobre el filtro: el defecto actual más inmediato es la pérdida del contexto autenticado; la discrepancia de nombre del filtro persiste. La corrección del motor y de su UI de ciclo de vida sigue en AUD-NG-219/TASK-498; este registro solo cubre la consulta/indicador del panel.
- **Ampliación C1.87 / TAREA-F4-P2-03:** Revalidado: el modal administrativo solo renderiza directorio y acción de cambio de estado; no invoca `createSecurityDelegation`, `getSecurityDelegations` ni `revokeSecurityDelegation`, ni ofrece flujos para crear/listar/revocar delegaciones. Se mantiene dentro del alcance de AUD-NG-219/TASK-498; no duplicar.
