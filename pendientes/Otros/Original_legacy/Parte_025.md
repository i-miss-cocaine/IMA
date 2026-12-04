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
- **Ampliación C1.88 / TAREA-F4-P2-04:** Revalidado en USER: `revokeSecurityDelegation` (2276-2314) no adquiere LockService para leer-validar-escribir la revocación; `getSecurityDelegations` (1803-1859) modifica estado a Expirada mediante setValue durante una consulta sin candado. Estas rutas no se coordinan con el lock que sí usa `createSecurityDelegation`, por lo que las transiciones concurrentes pueden competir. Se amplía el hallazgo de ciclo de vida de delegaciones; no crear ID duplicado.
- **Ampliación C1.90 / TAREA-F4-P3-01:** `generatePrivilegeAndAccountAuditReport` (USER 4415-4440) consulta delegaciones mediante `getSecurityDelegations({statusFilter:"ACTIVA"})`. El handler espera `estado`, no `statusFilter`; además, la llamada interna descarta el payload autenticado y no pasa sessionToken/_verifiedUserId. `getUserVerifiedRole` devuelve NO_ACCESS y el filtro de titular/delegado elimina todas las filas, por lo que `delegacionesSeguridadVigentes` resulta 0. Se amplía el defecto de consulta/estado de delegaciones; no duplicar.
- **Ampliación C1.92 / TAREA-F4-P3-03:** `auditAndReconcileIdentityInconsistencies` (USER 4151-4235) revoca delegaciones huérfanas escribiendo directamente `DelegacionesSeguridad!H`, sin invocar `revokeSecurityDelegation`, sin eliminar `active_delegations_<delegadoId>` y sin adquirir lock. La caché de autorización puede seguir reflejando la delegación hasta expirar; la operación también puede competir con creación/revocación. Se amplía el hallazgo de ciclo de vida de delegaciones, sin ID duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-220 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-220] Anonimizar cuentas inactivas sin conservar identificadores ni vulnerar preservación legal
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-220 (TAREA-F4-P1-02, C1.77).
- **Severidad/Clasificación:** Alto (P1) · Privacidad · Datos personales.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs.
- **Dependencias Expuestas:** executeDataRetentionPolicyCheck (2238-2253), Usuarios, personaId, lastAccess, failedAttempts, preservacionLegal y relaciones académicas/financieras.
- **Descripción del Alcance:** INACTIVE_USERS usa uRows[j][12] como último acceso, pero si está vacío usa uRows[j][11], el contador de intentos fallidos; al convertir ese número en fecha puede tratar una cuenta sin último acceso como antigua desde 1970. Solo cambia nombre, correo y teléfono; el correo incluye userId original y conserva userId, personaId, hash de contraseña y otros atributos. No actualiza relaciones de ACADEMIC/ACCOUNTING ni comprueba preservacionLegal antes de anonimizar.
- **Criterios de Aceptación:**
  - Usar fecha válida de último acceso/creación; nunca usar failedAttempts como fecha. Sin fecha confiable, enviar a revisión.
  - Comprobar preservación legal por registro antes de anonimizar.
  - Transformar irreversiblemente identificadores directos e indirectos; no conservar userId/personaId/email reversibles en campos operativos.
  - Mantener integridad referencial mediante pseudónimos estables no reversibles o correspondencia separada, cifrada y restringida cuando sea legalmente necesaria.
  - Coordinar relaciones USER/ACADEMIC/ACCOUNTING; invalidar sesiones/tokens y cachés cuando corresponda.
  - Registrar actor, política, registros afectados y resultado sin volcar PII.
  - Probar cuentas sin último acceso, fechas inválidas, legal hold, reidentificación, relaciones y fallos parciales.
- **Relaciones y límites:** TASK-081 cubre conjuntos de prueba, no producción; AUD-NG-145 cubre logs; AUD-NG-146/TASK-499 cubren política/archivo.
- **Ampliación C1.89 / TAREA-F4-P2-05:** La política publica anonimización tras 730 días, coincidente con el default INACTIVE_USERS (USER 2134), pero la ejecución usa `uRows[j][12] || uRows[j][11]` como fecha (2244-2246). loginUser escribe el contador de intentos fallidos en columna 12 y último acceso en columna 13 (2507-2508, 2537-2538); por tanto, si no hay último acceso, el contador numérico se convierte en fecha y puede clasificar la cuenta como antigua desde 1970. La anonimización solo cambia nombre/correo/teléfono (2247-2249), preservando userId/personaId/hash y relaciones. Revalidado; no crear duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-221 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-221] Aplicar módulo/ámbito y proteger la matriz dinámica
- **Origen:** Auditoria.txt / TAREA-F4-P1-03 / C1.78.
- **Severidad:** Alto (P1).
- **Archivos:** USER, ACADEMIC, ACCOUNTING, TASK, EXAM; ui-common.js; dashboards.
- **Dependencias:** MatrizPermisosRoles, getDynamicPermissionsForRole, getPermissionMatrix, savePermissionMatrix, validateRolePermission.
- **Descripción:** La hoja almacena rol, modulo, accion, permitido y ambito, pero los cinco helpers autorizan solo por rol+acción. savePermissionMatrix también hace upsert por rol+acción, así que reglas del mismo rol/acción para distintos módulos o ámbitos colisionan. No hay interfaz de matriz en ui-common.js ni en los dashboards revisados. savePermissionMatrix no impone una guardia interna de rol; si la matriz concede esa acción a un perfil no administrativo, ese perfil puede modificar permisos de todos.
- **Criterios:** clave rol+módulo+acción+ámbito; validación de catálogos y reglas no ambiguas; guardia de servidor administrativa para editar; cambios atómicos/versionados/auditados; UI de consulta y edición; pruebas diferenciadas en los cinco servicios.
- **Relaciones:** AUD-NG-160 cubre caché/fallback; TASK-139 permisos documentales; AUD-NG-094 catálogo de informes; TAREA-F4-P1-04 RBAC/ABAC general.
- **Ampliación C1.87 / TAREA-F4-P2-03:** Revalidado: aunque el encabezado del modal menciona permisos efectivos, la tabla solo muestra ID, nombre/email, rol y estado; no consulta ni presenta permisos efectivos ni ofrece edición de la matriz. Se mantiene dentro del alcance de AUD-NG-221/TASK-501; no duplicar.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-222 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-222] Establecer autorización contextual ABAC común y fail-closed en los cinco microservicios
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-04, checkpoint C1.79.
- **Severidad/Clasificación:** Alto (P1) · Seguridad · Autorización contextual · RBAC/ABAC.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs.
- **Dependencias Expuestas:** validateContextualAccess, validateRolePermission, validateRoleScopeAccess, getGuardianStudents, getAcademicAreaCoordinationScope, AsignacionesAmbitosRoles, AsignacionesDocentes, RelacionesFamiliares.
- **Descripción del Alcance:** Los cinco servicios implementan validadores contextuales divergentes. ACADEMIC omite el control cuando faltan scopeType/requestedValue, no deniega cuando la hoja de ámbitos no está disponible y captura errores sin denegar; la comprobación de Coordinador compara areaId pero no aplica ambitoSupervision. ACCOUNTING/TASK/EXAM no aplican controles familiares, docentes ni de ámbito en su validador contextual. USER no integra validateRoleScopeAccess como política común y carece de verificación docente en validateContextualAccess.
- **Reconciliación:** AUD-NG-105/106/108/128/130/136/217 y AUD-NG-002 conservan los hallazgos de exposición específicos; AUD-NG-160 y AUD-NG-221 conservan cachés y matriz. AUD-NG-222 se limita a la ausencia sistémica de una política común y a los caminos fail-open.
- **Ampliación C1.89 / TAREA-F4-P2-05:** La política de privacidad (línea 50) y la de uso (línea 62) afirman controles RBAC/ABAC rigurosos; la implementación sigue con validadores contextuales divergentes y rutas fail-open descritas en AUD-NG-222. Se revalida el desajuste entre afirmación documental y enforcement efectivo; no crear duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-223 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-223] Implementar panel ARCO y ejecución efectiva de derechos sobre datos personales
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-05, checkpoint C1.80.
- **Severidad/Clasificación:** Alto (P1) · Privacidad · Gobierno de datos · Derechos ARCO.
- **Archivos Involucrados:** backend/user-service/Code.gs; js/ui-common.js; dashboards institucionales; politica-de-privacidad.html.
- **Dependencias Expuestas:** submitPrivacyRightsRequest, getPrivacyRightsRequests, updatePrivacyRightsRequestStatus, SolicitudesDerechosPrivacidad, identidad verificada, representación legal, legal hold y operaciones de datos.
- **Descripción del Alcance:** El backend solo registra solicitudes y actualiza estados. No se encontró panel ARCO ni ejecución de acceso/exportación, rectificación, eliminación u oposición. El modelo vincula la solicitud únicamente al callerId y no identifica titular representado, evidencia, plazo, decisión motivada ni resultado ejecutado. La política anuncia un módulo institucional que no aparece en la UI revisada.
- **Reconciliación:** AUD-NG-145/146 y TASK-499/TASK-500 cubren bitácoras/retención/anonimización; AUD-NG-222/TASK-502 cubre ABAC transversal. No duplicar esos alcances.
- **Ampliación C1.89 / TAREA-F4-P2-05:** La política de privacidad (63-68) anuncia un módulo institucional para acceso, rectificación, cancelación/exportación y oposición. En el árbol solo existe politica-de-privacidad.html como archivo con "privacidad"; USER registra solicitudes en SolicitudesDerechosPrivacidad y permite cambiar su estado (1986-2117), pero no hay panel UI ni ejecución del derecho. Se revalida AUD-NG-223/TASK-503; no crear duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-224 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-224] Unificar el historial de cambios de entidades y garantizar integridad/versionado verificable
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-06, checkpoint C1.81.
- **Severidad/Clasificación:** Alto (P1) · Auditoría · Integridad · Trazabilidad.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; js/secretary.js; HistorialCambiosEntidad.
- **Dependencias Expuestas:** recordEntityChangeLog, getEntityAuditHistory, getAcademicPlanningAuditLogs, HistorialCambiosEntidad, BitacoraEventos, BitacoraTrazabilidad, ROLE_PERMISSIONS.
- **Descripción del Alcance:** USER y ACADEMIC escriben la hoja HistorialCambiosEntidad con órdenes de columnas incompatibles; ACADEMIC además tiene escritores directos de ocho columnas. Los lectores interpretan posiciones distintas y la interfaz de Secretaría no reconstruye el historial de admisiones. Los helpers silencian fallos de persistencia y el historial general no tiene número de versión, cadena criptográfica ni verificador de integridad. La lectura carece de paginación segura y su permiso estático no está concedido a Secretaría/Director. USER deja email/teléfono en snapshots y ACADEMIC no sanitiza.
- **Reconciliación:** AUD-NG-145 mantiene la sanitización de bitácoras/eventos, el desajuste BitacoraTraceability/BitacoraTrazabilidad, DTO e instrumentación; se amplía a la sanitización de HistorialCambiosEntidad. TASK-049 cubre exclusivamente la cadena de decisiones de workflow. No duplicar esos alcances.
- **Criterios de Aceptación:**
  - Definir un esquema canónico versionado para todas las escrituras/lecturas de HistorialCambiosEntidad y migrar/normalizar filas históricas sin perder datos.
  - Sustituir los escritores duplicados y appendRow ad hoc por un único contrato de persistencia con actor verificado, entityType/entityId, acción, snapshots, fecha y correlationId/requestId.
