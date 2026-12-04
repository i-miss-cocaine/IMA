### USER: estructura organizativa, adscripciones y responsabilidades
- `doPost` (1351-1420) -> `validateRolePermission` (1253-1295) -> `manageDepartmentPositions` (2801-2894) / `getUserInstitutionalAffiliations` (2894-2934).
- `manageDepartmentPositions` -> `CatalogoDepartamentos`, `CatalogoCargos`, `Usuarios`, `HistorialAdscripciones`, `generateInstitutionalId` (1706-1746), `invalidateUserRoleCache` (143-156), `recordEntityChangeLog`, `logStructuredEvent`.
- `getUserInstitutionalAffiliations` -> `HistorialAdscripciones`; lee todas las filas y proyecta historial por userId.
- `manageInternalRoleCatalog` (9631-9728) / `getInternalRoleCatalog` (9730-9765) -> `CatalogoRolesInternos`.
- `assignRoleScope` (9117-9181) -> `AsignacionesAmbitosRoles`; recibe roleId/rolId, scopeType, scopeValues, fechas y suplencia. No valida FK contra CatalogoRolesInternos; upsert por userId+scopeType.
- `getUserScopeConfig` (9183-9220), `validateRoleScopeAccess` (9222-9251) y `getInternalRoleAssignments` (9767-9807) -> `AsignacionesAmbitosRoles`; filtros temporales no son uniformes.
- `getDynamicPermissionsForRole` (1863-1898) -> `MatrizPermisosRoles`; la ruta de autorización es `getUserVerifiedRole` (1146-1162) -> `validateRolePermission`. La ausencia de acciones en ROLE_PERMISSIONS y la dependencia de la matriz dinámica se reconcilian con AUD-NG-221/222.
- `getUserDynamicDashboardConfig` (9254-9304) -> `Usuarios`; lee el índice 3 como rol aunque el encabezado de Usuarios define Rol en índice 6. `js/ui-common.js:5818-5863` lo consume y genera tarjetas cuyo “Acceder” no tiene destino/listener.

### ACADEMIC: jefaturas y estructura académica
- `assignDepartmentHead` (7282-7306) -> `DepartamentosAcademicos`; `getDepartmentAcademicPlanning` (7308-7355) consume la misma hoja y relaciona ofertas/asignaciones docentes.
- `DepartamentosAcademicos` es un modelo separado de `CatalogoDepartamentos`; no se encontró un identificador de enlace entre ambos.
- `assignTeacherToAcademicArea` (14048-14193) -> `DocentesAreasAcademicas` y `CoordinacionesArea`; las consultas/bajas relacionadas están en 14195-14316. Esta asignación académica se mantiene separada de la adscripción laboral y de los hallazgos de historial AUD-NG-018.

### UI y pruebas
- `dashboard-recursos-humanos.html:981-1013` crea expediente mediante ACCOUNTING y solicita puesto/departamento como texto libre; no invoca USER/manageDepartmentPositions ni getUserInstitutionalAffiliations.
- Dashboards de Dirección, Coordinación y Secretaría revisados no contienen llamadas a esos endpoints ni a assignRoleScope.
- `tests/regression/academic-grading-suite.js:119-124` valida existencia de símbolos de TASK-004; no prueba integridad, vigencias, concurrencia ni persistencia.

### Reconciliación de dependencias
- AUD-NG-225/TASK-505: vínculo CatalogoRolesInternos -> AsignacionesAmbitosRoles, vigencias y administración UI.
- AUD-NG-226/TASK-506: integridad referencial/atomicidad de CatalogoDepartamentos, CatalogoCargos y HistorialAdscripciones.
- No duplicar TASK-171 (ciclos jerárquicos), TASK-365 (organigrama visual), TASK-006/AUD-NG-017 (offboarding), AUD-NG-018 (historial de asignaciones docentes), AUD-NG-221/222 (matriz y ABAC), AUD-NG-145/224 (bitácoras/versionado).


## Registro de dependencias - TAREA-F4-P1-08 (C1.83)

### USER: productor y router de cambios de seguridad
- `doPost` (1351-1620) enruta `purgeSecurityCaches`, `dispatchSecurityEvent`, `processSecurityEventQueue` y `getSecurityEventsQueue` (1463-1466); no se localizaron definiciones locales de esos handlers en USER.
- `manageAccountState` (2342-2386) -> `Usuarios` columna 11 -> `recordEntityChangeLog` -> llamada a `dispatchSecurityEvent` (2373-2379). La llamada ocurre después de persistir; la referencia no resuelta cae en el catch de `doPost` (1606-1617), sin rollback.
- `revokeUserSession` (2318-2330) -> ScriptCache USER: `revoked_user_<id>`, `revoked_session_<id>`; no se encontró despacho interservicio.
- `loginUser` (2470-2546) escribe bloqueo automático en Usuarios!K al quinto intento (2542-2545), sin llamar a `manageAccountState` ni a un evento de seguridad.
- `invalidateUserRoleCache` (143-153) elimina `user_role_<id>` y `acct_state_<id>` solo en el ScriptCache local.
- `manageInstitutionalDataCache` (155-180): INVALIDATE_USER actúa localmente; FLUSH_GLOBAL solo registra el pedido y responde success, no elimina claves.
- `savePermissionMatrix` (1934-1980) elimina `dynamic_permissions_matrix` solo en USER; `revokeSecurityDelegation` (2276-2315) elimina `active_delegations_<id>` solo en USER.

### ACADEMIC / ACCOUNTING / TASK / EXAM: consumidores y purgadores locales
- Los cinco validadores funcionales (USER/ACADEMIC/ACCOUNTING/TASK/EXAM) consultan `revoked_user_<id>`, `revoked_session_<id>` y `acct_state_<id>` en sus ScriptCache independientes. SHAs: USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACADEMIC daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc; ACCOUNTING 38b979d41596b85e888b4a7060b37bbac0840a28; TASK 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; EXAM 1d93296628fae31f680004f637897e2b1314a64c.
- `purgeSecurityCaches` existe solo en ACADEMIC (3702-3743), ACCOUNTING (10200-10241), TASK (1919-1959) y EXAM (948-987); cada implementación opera sobre el ScriptCache local.
- Los cuatro purgadores eliminan `revoked_session_<id>` en lugar de establecer la marca; el validador lee esa misma clave para rechazar la sesión. Con `SESSION_REVOKED` y sessionId pueden borrar la revocación.
- Los cuatro purgadores eliminan `delegations_<id>`, pero los validadores consultan `active_delegations_<id>`. Eliminan `perm_matrix_<role>` y `dynamic_perms_<role>`, pero los cinco validadores consumen `dynamic_permissions_matrix`.
- No se encontró llamada interna desde los servicios a un dispatcher central ni productor de evento de seguridad; la existencia de un handler local no demuestra fan-out ni acuse de recibo.

### DEVELOPER: plano de control
- `backend/developer-service/Code.gs` SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: `verifySessionToken` (115-147) verifica firma y expiración, pero no consulta marcadores de revocación ni estado de cuenta; no tiene `purgeSecurityCaches`, dispatcher ni consumidor de eventos de seguridad.
- Su `doPost` (153-210) valida permisos locales por rol, pero no participa en la propagación/confirmación de cambios de estado o revocación.

### Cola general frente a cola de seguridad
- USER `registerAndDispatchEvent` (4618-4694) y `retryFailedEventsQueue` (4700-4759) procesan eventos de notificación; no implementan `dispatchSecurityEvent`, `processSecurityEventQueue` ni `getSecurityEventsQueue`.
- AUD-NG-176/TASK-474 mantiene la cola general, persistencia, idempotencia y reintentos de notificaciones. AUD-NG-005 mantiene la propagación/revocación de seguridad. No fusionar ni duplicar alcances.

### Reconciliación
- AUD-NG-005: se amplía por handlers ausentes, estado parcial, revocación no propagada, purgadores que borran marcas y cobertura del servicio DEVELOPER.
- AUD-NG-160: se amplía por claves de caché incompatibles y falta de invalidación de matriz/delegaciones entre servicios.
- AUD-NG-219/TASK-498: autoridad, ámbito y cadenas de delegación; AUD-NG-221/TASK-501: dimensiones de matriz; AUD-NG-222/TASK-502: ABAC común; AUD-NG-176/TASK-474: cola general de notificaciones. No se crean IDs nuevos.


## Registro de dependencias - TAREA-F4-P1-09 (C1.84)

### Dashboard de Dirección y punto de entrada
- `dashboard-direccion.html:46` declara `btn-security-compliance-dashboard`; el bloque de integración (aprox. 175-205) llama `window.openSecurityAndComplianceDashboardModal`.
- `js/ui-common.js:5616-5760` crea el modal, filtros de fecha/usuario/tipo, cuatro tarjetas KPI y tabla de eventos.
- La UI solo invoca `fetchApi("getSecurityAndComplianceDashboardData", ...)` (5715-5720); no consume `generatePrivilegeAndAccountAuditReport` ni `getPaginatedAuditLogReport`.

### USER: contratos y datos del panel
- `getSecurityAndComplianceDashboardData` (4454-4540) lee `BitacoraEventos`, construye eventsList filtrado y limita la respuesta a 200 eventos.
- Los contadores failedLogins/successfulLogins/revokedSessions se incrementan fuera del filtro de fecha/usuario/tipo; las tarjetas no reflejan el subconjunto de la tabla.
- El backend retorna `activeDelegations` y `healthReport`, pero la UI no los representa.
- La llamada interna `getSecurityDelegations({statusFilter:"ACTIVA"})` no reenvía el token. `getSecurityDelegations` exige `sessionToken/authToken/token`, deriva callerId de `_verifiedUserId` y lee `estado`; por ello la consulta interna no hereda la identidad de Director y no filtra por el parámetro esperado.
- `generatePrivilegeAndAccountAuditReport` (4372-4453) produce resumen y listas de cuentas privilegiadas/inactivas; el panel no lo solicita.
- `getPaginatedAuditLogReport` (4243-4369) existe y está en el router, pero el panel no lo solicita ni ofrece paginación.
- `getOperationalCapacityMetrics` se llama desde el endpoint y su resultado se devuelve como healthReport, pero la UI lo ignora.

### Fuentes de logs y trazabilidad (reconciliación)
- `logStructuredEvent` (329-352) escribe en `LogsSistema`; `loginUser` (aprox. 2470-2555) registra LOGIN_FAILED/LOGIN_SUCCESS mediante ese helper.
- `getSecurityAndComplianceDashboardData` lee `BitacoraEventos`; la desconexión de fuentes y los contadores de login ya están documentados en AUD-NG-145 (ampliación C1.75).
- `registerAndDispatchEvent` (4618-4694) escribe BitacoraEventos con esquema EventID/TipoEvento/ServicioOrigen/RequestIDOrigen/DestinatarioID/DatosJSON/Estado/Intentos/UltimoIntentoFecha/ErrorDetalle; el lector del panel/reportes interpreta otras posiciones. AUD-NG-145 conserva este desajuste.
- `recordTraceabilityLog` escribe `BitacoraTrazabilidad`; `getPaginatedAuditLogReport` consulta `BitacoraTraceability`. AUD-NG-145 conserva el nombre y DTO incompatibles.
- El modal interpola datos de eventos y err.message en `innerHTML` (aprox. 5740-5755). AUD-NG-145 se amplía por el renderizado sin escape contextual.

### Reconciliación de hallazgos
- AUD-NG-145: fuentes, esquema, DTO, sanitización y renderizado seguro de bitácoras.
- AUD-NG-219/TASK-498: autoridad, ámbito y ciclo de vida de delegaciones; se amplía por el contexto autenticado perdido en el contador.
- AUD-NG-160: cachés de permisos/delegaciones; no se duplica.
- AUD-NG-227/TASK-507: consistencia de KPI, paginación visible, integración de reportes y salud, y composición del panel. No reimplementa los contratos de log ni el motor de delegaciones.


## Registro de dependencias - TAREA-F4-P2-01 (C1.85)

### Identificador de usuario en USER
- \`registerUser\` (backend/user-service/Code.gs 2393-2450) genera el UserId mediante \`generateInstitutionalId({entityType:"Usuario",prefix:"USR-"})\`; si no recibe generatedId, lanza error y no utiliza timestamp.
- \`generateInstitutionalId\` (USER 1706-1746) actualiza SecuenciasIDs bajo ScriptLock del proyecto USER. La creación inicial de la hoja ocurre antes del lock.
- \`createPerson\` (USER 1663-1687) genera PER-ID con timestamp; representa PersonaID, no UserId, y queda fuera del alcance.

### Generación de UserId desde ACADEMIC
- \`convertAdmissionToStudent\` (ACADEMIC 2156-2390) adquiere un lock exterior y genera UserId en 2238-2239 llamando a su propia copia de \`generateInstitutionalId\` con \`skipLock:true\`.
- El flujo de conversión mantiene el lock exterior de ACADEMIC; sin embargo, ese lock no coordina con el ScriptLock independiente del proyecto USER.
- ACADEMIC utiliza fallback constante \`USR-000001\` si no se proporciona userId y el generador no devuelve generatedId.
- Los generadores USER y ACADEMIC escriben en SecuenciasIDs, pero los ScriptLock pertenecen a proyectos Apps Script distintos; no constituyen un lock distribuido.

### Reconciliación
- AUD-NG-161 conserva generadores duplicados, alcance local de locks, bypasses y necesidad de pruebas conductuales de colisión/concurrencia.
- TASK-118 conserva el seguimiento histórico del modelo institucional de identificadores.
- TAREA-F4-P2-01 cumple parcialmente: el fallback temporal se eliminó de registerUser, pero no se certifica unicidad global ni pruebas runtime.
- No duplicar AUD-NG-161 ni crear IDs nuevos.


## C1.86 — TAREA-F4-P2-02: ciclo de vida de cuentas y sesiones

- USER/loginUser emite sessionToken (24h), pero js/auth.js no conserva data.sessionToken y js/api.js no lo adjunta al cuerpo de fetchApi. AUD-NG-001.
- USER/logoutUser permanece en PUBLIC_ACTIONS; acepta userId/sessionId del payload y no fuerza que coincidan con claims verificados. ui-common.js/handleLogout solo limpia almacenamiento local y redirige, sin logout remoto. AUD-NG-159.
- USER/revokeUserSession escribe revoked_user_*/revoked_session_* con TTL 21600s (6h), inferior a la expiración de 24h del token. Si el marcador expira y la cuenta sigue Activa, el token puede seguir vigente. AUD-NG-005.
- loginUser permite autenticación de cuentas Pendiente/InvitacionEnviada, pero verifySessionToken exige estado Activa. AUD-NG-005.
- manageAccountState escribe Usuarios!K y registra el cambio antes de invocar dispatchSecurityEvent; no se encontró definición local en el único archivo backend/user-service/Code.gs versionado. La propagación no queda confirmada tras la mutación. AUD-NG-005.
- Reconciliación: AUD-NG-001, AUD-NG-005 y AUD-NG-159; no crear IDs duplicados. AUD-NG-160 (rol/cachés) y AUD-NG-006 (reintentos/idempotencia) conservan límites separados.
- Evidencia C1.86: USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; auth.js 8444dd085a3186106d2db7005b61ef934d3c22d8; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67. Sin cambios de código.


## C1.87 — TAREA-F4-P2-03: interfaz administrativa de usuarios, permisos y delegaciones

- `window.openUserManagementAdministrationModal` permanece anidada dentro de `window.renderDataFreshnessBadge` (ui-common.js 5438-5789). Los dashboards Dirección (39, 185-190) y Secretaría (35, 327-332) no invocan el badge; sus botones no encuentran el helper en la carga normal. Ya cubierto por TASK-480/AUD-NG-183.
- Las llamadas del modal `fetchApi("getStudents", payload, "USER")` y `fetchApi("manageAccountState", payload, "USER")` invierten la firma `fetchApi(service, action, payload)`. SERVICE_URLS solo define claves de servicio (USER, ACADEMIC, TASK, EXAM, etc.); el helper devuelve error de configuración antes de llamar al backend. Nuevo AUD-NG-228/TASK-508.
- USER/getStudents (2556-2558) ignora filtros y devuelve solo userId/nombre/numeroLista para estudiantes no desactivados; no devuelve correo/rol/estadoCuenta. La UI presenta defaults y no puede representar ni administrar el universo de cuentas declarado.
- La vista no contiene flujos de consulta/edición de permisos efectivos ni de creación/listado/revocación de delegaciones. Reconciliar con AUD-NG-221/TASK-501 y AUD-NG-219/TASK-498; no crear duplicados.
- `tbody.innerHTML` interpola nombre/ID sin escape contextual. Riesgo condicional; requiere DOM seguro y pruebas, sin afirmar explotación demostrada.
- Evidencia: ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; dashboard-direccion fefaa3bf7884288aef563cfb8aaf244e6cea8b7c; dashboard-secretaria fa0d8c23aace24a6acab2d4956398a7f5e1309b8.


