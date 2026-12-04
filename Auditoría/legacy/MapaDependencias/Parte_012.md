## Autenticación y autorización de los cinco microservicios (TAREA-F4-P0-01, C1.72)
- USER loginUser emite sessionToken, pero js/auth.js (SHA 8444dd085a3186106d2db7005b61ef934d3c22d8) no lo conserva y js/api.js (SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9) no lo transmite.
- Los cinco validateRolePermission consultan el token, pero aceptan cualquier acción declarada en PUBLIC_ACTIONS antes de verificarlo.
- USER: logoutUser público confía en userId/sessionId del payload y llama revokeUserSession sin autenticar el objetivo; posible revocación arbitraria. ACADEMIC: saveAdmissionDraft/getAdmissionDraft públicos seleccionan por emailResponsable/draftKey y permiten leer/modificar borradores sin prueba de propiedad. TASK/EXAM mantienen las consultas sensibles públicas cubiertas por AUD-NG-002.
- verifySessionToken no exige claims.exp presente/numérico en USER, ACADEMIC, ACCOUNTING, EXAM y TASK; AUD-NG-003 se amplía a todos.
- getAuthTokenSecret mantiene fallback derivado de SPREADSHEET_ID + cadena fija en los cinco servicios; AUD-NG-004 sigue vigente.
- Los nombres de rol no están normalizados en los validadores: USER/ACADEMIC/ACCOUNTING usan Director; TASK/EXAM usan Dirección; getDynamicPermissionsForRole usa matrix[role] literal. Reconciliar con TAREA-F4-P1-03/P1-04 y TASK-488.
- AUD-NG-001/002/003 existentes se amplían; AUD-NG-005 conserva el alcance de propagación de revocaciones. No crear IDs duplicados.
- Sin pruebas runtime ni acceso a deployments/Script Properties; revisión estática/manual.


## Aislamiento IDOR/ABAC de datos personales (TAREA-F4-P0-02, C1.73)
- USER: ROLE_PERMISSIONS Profesor permite getUserInfo, getGuardianStudents, getAdministrativeRequests y submitAdministrativeRequest; validateContextualAccess no valida asignaciones docentes. Los handlers aceptan IDs del payload, exponiendo perfiles, vínculos familiares y trámites fuera del ámbito del profesor. Nuevo AUD-NG-217/TASK-496.
- ACADEMIC: validateContextualAccess no valida vínculos Padre/Tutor/Responsable ni asignaciones Profesor; getAcademicHistory y getStudentEnrollmentHistory confían en estudianteId/userId del payload. Reutilizar AUD-NG-105 y ampliar AUD-NG-136.
- ACCOUNTING: validateContextualAccess solo restringe estudiantes; getStudentAccountStatement y getPaymentVouchers carecen de relación familiar, y la consulta sin userId puede devolver todos los comprobantes. AUD-NG-136.
- EXAM/TASK: getStudentExams/getStudentTasks permanecen en PUBLIC_ACTIONS y consumen userId/grado/sección del payload; AUD-NG-002.
- Dependencias comunes: claims verificados, ROLE_PERMISSIONS, validateContextualAccess, relaciones familiares activas, asignaciones docentes vigentes, matrículas y ámbito por grado/sección.
- Reconciliación: AUD-NG-002, 105, 106, 108, 128, 130 y 136; nuevo AUD-NG-217/TASK-496. TASK-105 conserva ciclo de vida de justificaciones.
- Sin pruebas runtime ni acceso a datos reales; revisión estática/manual.


## Revocación de sesiones y actualización de privilegios (TAREA-F4-P0-03, C1.74)
- USER revokeUserSession escribe revoked_user_/revoked_session_ solo en su ScriptCache. manageAccountState llama dispatchSecurityEvent sin implementación local encontrada; no hay propagación verificable.
- ACADEMIC/ACCOUNTING/EXAM/TASK implementan purgeSecurityCaches, pero la rama sessionId elimina revoked_session_ en vez de establecerla; SESSION_REVOKED sin accountState no crea revoked_user_.
- verifySessionToken conserva acct_state_ 60s. registerUser(forceUpdate) puede reactivar sin purgar. manageInstitutionalDataCache(FLUSH_GLOBAL) no elimina las claves globales.
- La matriz dynamic_permissions_matrix se cachea 600s en los cinco servicios; savePermissionMatrix invalida solo USER y los purgeSecurityCaches remotos eliminan claves diferentes. verifySessionToken no revalida el claim role vigente.
- handleLogout en ui-common.js solo limpia estado local; no llama logoutUser. handleSessionExpired no está conectado desde api.js; auth.js/api.js tampoco conservan/transmiten sessionToken.
- Hallazgos: AUD-NG-005, AUD-NG-159 y AUD-NG-160. Errata C1.72: logoutUser pertenece a AUD-NG-159, no a AUD-NG-002. No se crean IDs nuevos.

## Registro de dependencias - TAREA-F4-P0-04 (C1.75)
- backend/user-service/Code.gs:loginUser (2479-2554) -> Usuarios (columnas 11-13); valida estado, compara SHA-256, reinicia contador en éxito, incrementa contador por contraseña incorrecta y marca Bloqueada al llegar a cinco.
- USER:loginUser -> logStructuredEvent (327-352) -> LogsSistema. No se encontró llamada a recordTraceabilityLog ni registerAndDispatchEvent desde loginUser.
- USER:getSecurityAndComplianceDashboardData (4453-4545) -> BitacoraEventos; lee LOGIN_FAILED/LOGIN_SUCCESS desde row[2], por lo que no consume el registro LOGIN_FAILED/LOGIN_SUCCESS almacenado en LogsSistema por loginUser.
- USER:recordTraceabilityLog (4548-4573) -> BitacoraTrazabilidad; sin llamada desde loginUser. getPaginatedAuditLogReport (4243-4364) consulta BitacoraTraceability y usa un DTO distinto del productor registerAndDispatchEvent (4618-4698).
- USER:sanitizePayloadForLog (50-70) -> redacta claves de credenciales, pero no identifier/email/userId; logStructuredEvent (327-352) captura y suprime errores de escritura.
- USER:loginUser (2536-2545) -> contador por cuenta sin LockService; bloqueo directo en Usuarios!K al quinto intento. No se encontró ventana temporal, espera progresiva ni rate limit por origen confiable.
- Reconciliación: AUD-NG-145 (bitácoras, sanitización y trazabilidad); AUD-NG-005 (invalidación/propagación del bloqueo automático); AUD-NG-159 (logout/revocación). Nuevo AUD-NG-218/TASK-497 para atomicidad y antiabuso.
- Inspección estática/manual; sin pruebas runtime, concurrencia, HTTP ni persistencia real de Sheets.

## Registro de dependencias - TAREA-F4-P1-01 (C1.76)
- USER:createSecurityDelegation (1746-1800) -> DelegacionesSeguridad; persiste delegante, delegado, accionesAutorizadas, ambito, fechas y estado. Valida campos/rango, no autoridad por acción, usuario destino ni ámbito.
- USER:getSecurityDelegations (1803-1859) -> DelegacionesSeguridad; filtra por delegante/delegado/estado, marca Expirada al consultar; no invalida active_delegations_ y muestra fecha futura como Activa.
- USER:revokeSecurityDelegation (2276-2315) -> cambia estado y elimina active_delegations_<userId> solo del ScriptCache USER.
- USER:hasActiveDelegationForAction (1165-1210), ACADEMIC (624-669), ACCOUNTING (525-570) -> DelegacionesSeguridad; comparan userId + action + estado + fechas en cache miss; ignoran ambito; cache TTL 300s sin fechas para revalidar.
- USER/ACADEMIC/ACCOUNTING:validateRolePermission -> evalúa hasActiveDelegationForAction después de matriz dinámica; una delegación puede autorizar tras dynamicCheck=false.
- Cachés: create/revoke solo invalidan USER; ACADEMIC y ACCOUNTING mantienen ScriptCache independiente. Ampliar AUD-NG-160.
- js/ui-common.js (5467-5614, 5616-5750) -> modal de usuarios solo cambia estado; panel de seguridad muestra contador; sin llamadas a createSecurityDelegation/getSecurityDelegations/revokeSecurityDelegation.
- Reconciliación: AUD-NG-160 (vigencia/cachés); AUD-NG-217 y TAREA-F4-P1-04 (IDOR/ABAC); TASK-228/TASK-282/TASK-311 (delegaciones de workflow, distinto alcance). Nuevo AUD-NG-219/TASK-498.
- Observación diferida a TAREA-F4-P1-09: el panel envía statusFilter pero getSecurityDelegations espera estado; activeDelegationsCount puede incluir registros no activos.
- Inspección estática/manual; no pruebas runtime ni despliegues.

## Registro de dependencias - TAREA-F4-P1-02 (C1.77)
- USER:getRetentionPolicies (2120-2150) -> PoliticasRetencionDatos; crea AUDIT_LOGS, USER_SESSIONS, STUDENT_EXPEDIENTS, FINANCIAL_RECORDS, INACTIVE_USERS.
- USER:saveRetentionPolicy (2153-2200) -> PoliticasRetencionDatos; valida acción, no valida días enteros positivos ni restringe categorías.
- USER:executeDataRetentionPolicyCheck (2203-2273) -> BitacoraEventos y Usuarios. AUDIT_LOGS lee columnas incompatibles; USER_SESSIONS sin handler; STUDENT_EXPEDIENTS/FINANCIAL_RECORDS solo incrementan métricas; INACTIVE_USERS actualiza tres campos y usa failedAttempts como fecha fallback.
- USER:purgeStructuredLogs (7967-7989) -> LogsSistema; elimina todas las filas sin fecha de corte ni preservación legal (AUD-NG-145).
- ACADEMIC SHA daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc: sin motor ni invocación; versionado documental no es retención por política.
- ACCOUNTING SHA 38b979d41596b85e888b4a7060b37bbac0840a28: sin motor ni invocación; archivado de plantillas no es retención financiera.
- Triggers: no se encontraron ScriptApp.newTrigger/timeBased en USER, ACADEMIC ni ACCOUNTING.
- Reconciliación: AUD-NG-145 (logs), AUD-NG-146/TASK-499 (retención/archivo), AUD-NG-220/TASK-500 (anonimización productiva), TASK-081 (datos de prueba), TASK-398/TASK-456 (archivo trámites/documentos).


## Dependencias TAREA-F4-P1-03 C1.78
- USER:getPermissionMatrix (1902-1932) y savePermissionMatrix (1934-1985) -> MatrizPermisosRoles; upsert por rol+acción, aunque guarda modulo/ambito.
- USER/ACADEMIC/ACCOUNTING/TASK/EXAM:getDynamicPermissionsForRole -> cache dynamic_permissions_matrix TTL 600; usa columnas rol/acción/permitido, ignora modulo/ambito.
- purgeSecurityCaches de servicios no USER elimina perm_matrix_<role>/dynamic_perms_<role>, no dynamic_permissions_matrix (AUD-NG-160).
- ui-common.js, developer.js y 11 dashboards revisados sin editor/llamadas de matriz.
- AUD-NG-221/TASK-501: dimensiones y UI; AUD-NG-160: cache; TASK-139: permisos documentales; AUD-NG-094: informes; P1-04: RBAC/ABAC general.

## Registro de dependencias - TAREA-F4-P1-04 (C1.79)
- USER: validateRolePermission (1253-1295) llama validateContextualAccess (1213-1250), que solo cubre estudiante propio y familiar si targetStudentId viene en payload; no valida ámbito docente. validateRoleScopeAccess (9222-9248) es una acción aislada y no está integrada en el validador central. getGuardianStudents (3480-3580) usa permisos predeterminados true si falta el JSON de permisos.
- ACADEMIC: validateRolePermission (524-583) llama validateContextualAccess (465-521). La consulta a AsignacionesAmbitosRoles depende de scopeType+requestedValue aportados por cliente; ausencia de hoja/datos y errores capturados no producen denegación. La comprobación de Coordinador compara areaId, no ambitoSupervision (getAcademicAreaCoordinationScope 4321-4349).
- ACCOUNTING: validateRolePermission (434-483) llama validateContextualAccess (418-431), sin vínculo familiar ni asignación docente; los handlers de estado de cuenta/comprobantes confían en userId del payload para otros roles.
- TASK: validateRolePermission (225-280) llama validateContextualAccess (209-223), sin reglas familiares/docentes/ámbito; getStudentTasks (613-690) además permanece dentro del alcance de AUD-NG-002 por PUBLIC_ACTIONS.
- EXAM: validateRolePermission (207-256) llama validateContextualAccess (191-205), sin reglas familiares/docentes/ámbito; getStudentExams (1057-1104) permanece dentro de AUD-NG-002 por PUBLIC_ACTIONS.
- No hay motor común ni política fail-closed transversal. Reconciliar con AUD-NG-105/106/108/128/130/136/217 y AUD-NG-002; nuevo AUD-NG-222/TASK-502 para la brecha sistémica sin duplicar las exposiciones concretas.

## Registro de dependencias - TAREA-F4-P1-05 (C1.80)
- USER: doPost (1351-1405) -> validateRolePermission (1253-1295) -> submitPrivacyRightsRequest (1986-2025), getPrivacyRightsRequests (2028-2072), updatePrivacyRightsRequestStatus (2075-2117). Los dos primeros están en la lista de autorización temprana de validateRolePermission (1259); sus handlers revalidan sesión con getUserVerifiedRole (1146-1162). El tercero exige Administrador/Desarrollador en handler.
- SolicitudesDerechosPrivacidad almacena solicitudId, userId, tipoDerecho, motivo, detalles, estado, respuestaAdmin, atendidoPor, fechaSolicitud y fechaRespuesta. No modela titular representado, evidencia, plazo, responsable, decisión motivada, datos afectados ni resultado ejecutado.
- updatePrivacyRightsRequestStatus actualiza estado y metadatos; no ejecuta la operación ARCO ni valida una máquina de estados/transición.
- js/ui-common.js (SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67) y los scripts/páginas de dashboards revisados no contienen llamadas ni UI ARCO. politica-de-privacidad.html (SHA 8854bae3021e1cdde288709e3fa411b3d6da20c7) solo registra aceptación de DOC-PRIV mediante ACCOUNTING; no conecta el módulo de derechos.
- La afirmación de retención automatizada en la política se reconcilia con AUD-NG-146/TASK-499 y AUD-NG-220/TASK-500; no duplicar. Nuevo AUD-NG-223/TASK-503 para ausencia de panel y ejecución end-to-end de derechos ARCO.


## Registro de dependencias - TAREA-F4-P1-06 (C1.81)
- USER: doPost -> validateRolePermission -> getEntityAuditHistory (2745-2798); recordEntityChangeLog (2715-2742) persiste HistorialCambiosEntidad con esquema USER de nueve columnas.
- ACADEMIC: recordEntityChangeLog (1568-1592) persiste la misma hoja con orden distinto; updateAdmissionStatus/reopenAdmissionRequest (2022-2024, 2094-2096), movimientos de expediente (11211, 11729, 11798, 11850, 11999, 12059) lo invocan. resolveAdmissionDuplicate, unmergeStudentFiles y getStudentFileAdministrativeReports realizan escrituras directas de ocho columnas (10138-10149, 10286-10297, 10399-10410).
- USER/getEntityAuditHistory interpreta row[1]/row[2] como entityType/entityId; ACADEMIC escribe fecha/tipo en esas posiciones. js/secretary.js/loadAdmissionAuditTrail (1185-1225) solicita SolicitudAdmision y no puede reconstruir filas del esquema ACADEMIC.
- ACADEMIC/getAcademicPlanningAuditLogs (13705-13735) también usa índices incompatibles. No hay contrato/versión de esquema compartido ni migración de filas antiguas.
- Ambos recordEntityChangeLog silencian fallos de escritura; USER redacciona solo claves de credenciales y ACADEMIC no sanitiza. Ampliar AUD-NG-145 por exposición de PII; no duplicar.
- HistorialCambiosEntidad carece de secuencia/hash/verificación general. verifyWorkflowDecisionAuditChain solo cubre RevisionesDecisionesTramite (TASK-049).
- getEntityAuditHistory no tiene paginación por cursor ni máximo validado; además, su handler permite Secretaría/Director pero esos roles no tienen permiso estático para la acción, que depende de una concesión dinámica no verificada.
- BitacoraEventos y BitacoraTrazabilidad conservan los defectos de instrumentación, esquema y DTO ya registrados en AUD-NG-145; no duplicar.
- Nuevo AUD-NG-224/TASK-504: unificar esquema y escritor, migrar datos históricos, registrar actor/correlationId verificados, integrar versionado e integridad verificable, fallar explícitamente ante errores de auditoría, sanitizar PII, asegurar permisos/paginación y probar USER/ACADEMIC/UI.


## Registro de dependencias - TAREA-F4-P1-07 (C1.82)

