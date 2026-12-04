- **Ampliación C1.88 / TAREA-F4-P2-04:** Revalidado en USER: `revokeSecurityDelegation` (2276-2314) no adquiere LockService para leer-validar-escribir la revocación; `getSecurityDelegations` (1803-1859) modifica estado a Expirada mediante setValue durante una consulta sin candado. Estas rutas no se coordinan con el lock que sí usa `createSecurityDelegation`, por lo que las transiciones concurrentes pueden competir. Se amplía el hallazgo de ciclo de vida de delegaciones; no crear ID duplicado.
- **Ampliación C1.90 / TAREA-F4-P3-01:** `generatePrivilegeAndAccountAuditReport` (USER 4415-4440) consulta delegaciones mediante `getSecurityDelegations({statusFilter:"ACTIVA"})`. El handler espera `estado`, no `statusFilter`; además, la llamada interna descarta el payload autenticado y no pasa sessionToken/_verifiedUserId. `getUserVerifiedRole` devuelve NO_ACCESS y el filtro de titular/delegado elimina todas las filas, por lo que `delegacionesSeguridadVigentes` resulta 0. Se amplía el defecto de consulta/estado de delegaciones; no duplicar.
- **Ampliación C1.92 / TAREA-F4-P3-03:** `auditAndReconcileIdentityInconsistencies` (USER 4151-4235) revoca delegaciones huérfanas escribiendo directamente `DelegacionesSeguridad!H`, sin invocar `revokeSecurityDelegation`, sin eliminar `active_delegations_<delegadoId>` y sin adquirir lock. La caché de autorización puede seguir reflejando la delegación hasta expirar; la operación también puede competir con creación/revocación. Se amplía el hallazgo de ciclo de vida de delegaciones, sin ID duplicado.
- **Estado:** [ ] Pendiente

### [TASK-498] [TAREA-F4-P1-01] [P1] Aplicar límites de autoridad y ámbito al motor de delegaciones
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js; hoja DelegacionesSeguridad.
- **Origen del Hallazgo:** AUD-NG-219 / TAREA-F4-P1-01.
- **Dependencias Principales:** createSecurityDelegation, getSecurityDelegations, revokeSecurityDelegation, hasActiveDelegationForAction, validateRolePermission, ROLE_PERMISSIONS, dynamic_permissions_matrix y AUD-NG-160.
- **Problema Detectado:** Las delegaciones se conceden por acción sin aplicar el campo ambito; se aceptan acciones arbitrarias/comodín y no se verifica que el delegante pueda concederlas. Una delegación puede sobreponerse a una denegación dinámica y permitir delegación en cadena. La UI incluida en el alcance no permite crear, consultar ni revocar delegaciones.
- **Requisitos de Corrección:** Validar autoridad y usuario destino; restringir acciones delegables; aplicar ámbito de recurso en todos los servicios; impedir cadenas/ciclos no autorizados; conservar titular y ejecutor; completar el flujo UI de alta/consulta/revocación y estados.
- **Criterios de Aceptación:** No se autorizan recursos fuera del ámbito; un delegante no concede privilegios superiores a su autoridad; comodines y acciones sensibles requieren política explícita; la denegación dinámica no se omite de forma implícita; se bloquean cadenas no autorizadas; las operaciones quedan trazadas con titular/ejecutor/delegación; UI permite gestionar el ciclo de vida; pruebas conductuales cubren USER, ACADEMIC y ACCOUNTING.
- **Estado:** [ ] Pendiente


### [TASK-499] [TAREA-F4-P1-02] [P1] Implementar ejecución real y programada de políticas de retención y archivo
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; PoliticasRetencionDatos y repositorios de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-146 / TAREA-F4-P1-02.
- **Dependencias Principales:** getRetentionPolicies, saveRetentionPolicy, executeDataRetentionPolicyCheck, USER_SESSIONS, STUDENT_EXPEDIENTS, FINANCIAL_RECORDS, AUD-NG-145, TASK-456 y TASK-398.
- **Problema Detectado:** El motor solo existe en USER y no tiene trigger. USER_SESSIONS no se procesa; STUDENT_EXPEDIENTS/FINANCIAL_RECORDS solo incrementan itemsArchived sin archivar registros. Las políticas admiten días inválidos/categorías arbitrarias y PRESERVE_LEGAL no se ejecuta.
- **Requisitos de Corrección:** Validar categorías y días positivos; implementar acciones efectivas por categoría; archivar con relaciones, metadatos, permisos de solo lectura y trazabilidad; aplicar legal hold; separar logs (AUD-NG-145) y respaldos (TASK-151/152); programar ejecuciones reales con lotes reanudables, exclusión mutua y reporte verificable.
- **Criterios de Aceptación:** Cada categoría tiene prueba de selección, elegibilidad, archivo/retención, legal hold y consulta histórica; itemsArchived coincide con registros efectivamente archivados; ejecuciones programadas quedan registradas; fallos parciales se reanudan sin duplicar ni perder relaciones; no se eliminan registros contables/académicos requeridos.
- **Relaciones y límites:** AUD-NG-145 cubre retención de bitácoras; AUD-NG-146 se amplía a este motor operativo; TASK-456 cubre conservación/disposición documental en Drive; TASK-398 cubre archivo de trámites.
- **Estado:** [ ] Pendiente

### [AUD-NG-220] Anonimizar cuentas inactivas sin conservar identificadores ni vulnerar preservación legal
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

### [TASK-500] [TAREA-F4-P1-02] [P1] Corregir anonimización de cuentas inactivas y preservar integridad relacional
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; Usuarios y relaciones de expedientes/finanzas.
- **Origen del Hallazgo:** AUD-NG-220 / TAREA-F4-P1-02.
- **Dependencias Principales:** executeDataRetentionPolicyCheck, Usuarios, lastAccess, failedAttempts, personaId, preservacionLegal y AUD-NG-145.
- **Problema Detectado:** Si no hay fecha de último acceso, el código usa el contador de intentos fallidos como timestamp. Solo sustituye nombre, correo y teléfono; conserva identificadores y relaciones y no respeta preservacionLegal.
- **Requisitos de Corrección:** Corregir fecha, detener anonimización sin fecha confiable, aplicar legal hold, transformar identificadores directos/indirectos, mantener integridad referencial en servicios académicos/contables e invalidar sesiones/cachés.
- **Criterios de Aceptación:** Cuentas sin fecha no se anonimizan por error; registros bajo preservación legal se excluyen; no hay reidentificación desde campos operativos; relaciones consistentes y operaciones auditadas.
- **Estado:** [ ] Pendiente

### [AUD-NG-221] Aplicar módulo/ámbito y proteger la matriz dinámica
- **Origen:** Auditoria.txt / TAREA-F4-P1-03 / C1.78.
- **Severidad:** Alto (P1).
- **Archivos:** USER, ACADEMIC, ACCOUNTING, TASK, EXAM; ui-common.js; dashboards.
- **Dependencias:** MatrizPermisosRoles, getDynamicPermissionsForRole, getPermissionMatrix, savePermissionMatrix, validateRolePermission.
- **Descripción:** La hoja almacena rol, modulo, accion, permitido y ambito, pero los cinco helpers autorizan solo por rol+acción. savePermissionMatrix también hace upsert por rol+acción, así que reglas del mismo rol/acción para distintos módulos o ámbitos colisionan. No hay interfaz de matriz en ui-common.js ni en los dashboards revisados. savePermissionMatrix no impone una guardia interna de rol; si la matriz concede esa acción a un perfil no administrativo, ese perfil puede modificar permisos de todos.
- **Criterios:** clave rol+módulo+acción+ámbito; validación de catálogos y reglas no ambiguas; guardia de servidor administrativa para editar; cambios atómicos/versionados/auditados; UI de consulta y edición; pruebas diferenciadas en los cinco servicios.
- **Relaciones:** AUD-NG-160 cubre caché/fallback; TASK-139 permisos documentales; AUD-NG-094 catálogo de informes; TAREA-F4-P1-04 RBAC/ABAC general.
- **Ampliación C1.87 / TAREA-F4-P2-03:** Revalidado: aunque el encabezado del modal menciona permisos efectivos, la tabla solo muestra ID, nombre/email, rol y estado; no consulta ni presenta permisos efectivos ni ofrece edición de la matriz. Se mantiene dentro del alcance de AUD-NG-221/TASK-501; no duplicar.
- **Estado:** [ ] Pendiente

### [TASK-501] [TAREA-F4-P1-03] [P1] Completar matriz dinámica por rol, módulo, acción y ámbito
- **Problema:** Se ignoran módulo/ámbito, el upsert colisiona por rol+acción y no existe UI; el editor no tiene guardia interna de rol.
- **Corrección:** aplicar dimensiones en cinco servicios, validar catálogos, restringir editor, implementar UI y versionar/auditar cambios.
- **Aceptación:** reglas del mismo rol/acción con módulos/ámbitos distintos funcionan; perfiles no autorizados no editan; pruebas positivas/negativas pasan en USER/ACADEMIC/ACCOUNTING/TASK/EXAM.
- **Estado:** [ ] Pendiente


### [AUD-NG-222] Establecer autorización contextual ABAC común y fail-closed en los cinco microservicios
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-04, checkpoint C1.79.
- **Severidad/Clasificación:** Alto (P1) · Seguridad · Autorización contextual · RBAC/ABAC.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs.
- **Dependencias Expuestas:** validateContextualAccess, validateRolePermission, validateRoleScopeAccess, getGuardianStudents, getAcademicAreaCoordinationScope, AsignacionesAmbitosRoles, AsignacionesDocentes, RelacionesFamiliares.
- **Descripción del Alcance:** Los cinco servicios implementan validadores contextuales divergentes. ACADEMIC omite el control cuando faltan scopeType/requestedValue, no deniega cuando la hoja de ámbitos no está disponible y captura errores sin denegar; la comprobación de Coordinador compara areaId pero no aplica ambitoSupervision. ACCOUNTING/TASK/EXAM no aplican controles familiares, docentes ni de ámbito en su validador contextual. USER no integra validateRoleScopeAccess como política común y carece de verificación docente en validateContextualAccess.
- **Reconciliación:** AUD-NG-105/106/108/128/130/136/217 y AUD-NG-002 conservan los hallazgos de exposición específicos; AUD-NG-160 y AUD-NG-221 conservan cachés y matriz. AUD-NG-222 se limita a la ausencia sistémica de una política común y a los caminos fail-open.
- **Ampliación C1.89 / TAREA-F4-P2-05:** La política de privacidad (línea 50) y la de uso (línea 62) afirman controles RBAC/ABAC rigurosos; la implementación sigue con validadores contextuales divergentes y rutas fail-open descritas en AUD-NG-222. Se revalida el desajuste entre afirmación documental y enforcement efectivo; no crear duplicado.
- **Estado:** [ ] Pendiente

### [TASK-502] [TAREA-F4-P1-04] [P1] Centralizar autorización contextual RBAC/ABAC con denegación fail-closed
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs.
- **Origen del Hallazgo:** AUD-NG-222 / TAREA-F4-P1-04.
- **Problema Detectado:** No existe motor común para validar el contexto del recurso. Las implementaciones locales difieren; hay controles opcionales por campos del payload, excepciones silenciadas y servicios que no validan vínculos familiares, asignaciones docentes ni ámbitos.
- **Requisitos de Corrección:** Derivar identidad desde claims verificados; definir contrato contextual común por acción/recurso; validar relaciones familiares activas, asignaciones docentes, áreas y ámbitos institucionales; no confiar en IDs/contexto de autorización del cliente; denegar si falta un contexto requerido o falla la fuente de autorización; aplicar la política antes del handler en los cinco servicios; mantener excepciones administrativas explícitas y auditadas.
- **Criterios de Aceptación:** Pruebas positivas/negativas para estudiante propio/ajeno, familiar vinculado/no vinculado, docente asignado/no asignado, coordinador dentro/fuera de ámbito, ausencia de campos, hoja ausente/vacía y error de lectura; mismos resultados de política en los cinco servicios; no se habilita acceso por payload incompleto ni por error de consulta; sin regresiones en permisos administrativos y delegaciones autorizadas.
- **Relaciones y límites:** AUD-NG-105/106/108/128/130/136/217 y AUD-NG-002 mantienen hallazgos concretos; AUD-NG-160 cubre rol/cachés; AUD-NG-221 cubre dimensiones de matriz. No duplicar esas superficies.
- **Estado:** [ ] Pendiente


### [AUD-NG-223] Implementar panel ARCO y ejecución efectiva de derechos sobre datos personales
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-05, checkpoint C1.80.
- **Severidad/Clasificación:** Alto (P1) · Privacidad · Gobierno de datos · Derechos ARCO.
- **Archivos Involucrados:** backend/user-service/Code.gs; js/ui-common.js; dashboards institucionales; politica-de-privacidad.html.
- **Dependencias Expuestas:** submitPrivacyRightsRequest, getPrivacyRightsRequests, updatePrivacyRightsRequestStatus, SolicitudesDerechosPrivacidad, identidad verificada, representación legal, legal hold y operaciones de datos.
