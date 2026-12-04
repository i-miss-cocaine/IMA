<!-- Plan Maestro original; parte 050/071; offsets Unicode [803590,819521); contenido original contiguo. -->

**Addendum C1.611-R1 — corrección del fixture de lock**
- La primera ejecución focalizada detectó que el hook de reentrada estaba conectado, pero el lock de makeProviderConfigHarness todavía permitía adquirirlo dos veces; el parche inicial había actualizado otro fixture.
- Se corrige específicamente el lock del harness de configuración para rechazar adquisición cuando state.held=true. La nueva ejecución focalizada confirma SIGNATURE_PROVIDER_CONFIGURATION_BUSY, una apertura, una sola fila/credenciales exteriores y liberación.
- No hay cambios productivos; CI de confirmación pendiente.


**Cierre de verificación C1.611**
- GitHub Actions Department Scope Contract run 43144007883, commit 22be94e7ad058b4ab43a6c548f882a4b6746bb15: SUCCESS en Node.js 24; todos los pasos del job department-scope-contract SUCCESS.
- Paso Run user-service signature ownership contract: SUCCESS. Harness V8 focalizado de configureAdvancedSignatureProvider: 1/1 PASS; parseo del contrato PASS.
- C1.611 completada con verificación local focalizada y CI. BETA-FUNC-028 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.


### 10.261 TASK-153 / USER — reentrada durante la reserva anti-replay del callback de firma (C1.612)
- **Brecha confirmada:** handleSignatureProviderCallback_ autentica HMAC y serializa la reserva de requestId con ScriptLock, pero el contrato no simulaba una segunda llamada durante CacheService.put.
- **Cobertura añadida:** hook onCachePut y lock compartido; la secundaria recibe SIGNATURE_CALLBACK_SERVICE_BUSY antes de consultar o reservar el replayKey.
- **Invariantes:** dos intentos de lock, un cache.get, un cache.put, un evento autenticado y una liberación; el callback exterior permanece AUTHENTICATED_PENDING_VALIDATION y no muta el estado transaccional.
- **Alcance:** contrato USER y ampliación de BETA-FUNC-027; backend productivo sin cambios.
- **Verificación local:** harness V8 focalizado y parseo del contrato pendientes de ejecución.
- **CI:** pendiente tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-027 Pendiente beta.
- **Estado:** Pendiente.


**Cierre de verificación C1.612**
- GitHub Actions Department Scope Contract run 43144355981, commit ec4a97029a208da0f3b2c1cc8a64937bec250acf: SUCCESS en Node.js 24; todos los pasos del job department-scope-contract SUCCESS.
- Paso Run user-service signature ownership contract: SUCCESS. Harness V8 focalizado de handleSignatureProviderCallback_: 1/1 PASS; parseo del contrato PASS.
- C1.612 completada con verificación local focalizada y CI. BETA-FUNC-027 permanece Pendiente beta; proveedor PSC externo y validación criptográfica real NOT RUN.


### 10.262 TASK-153 / TASK — serialización de submitAssignment y versionado de entregas (C1.613)
- **Brecha confirmada:** submitAssignment verificaba acceso del estudiante y propiedad del archivo, pero realizaba lookup de entrega existente, append/update y append de versión sin ScriptLock; dos solicitudes concurrentes podían observar ausencia o el mismo contador de versión y persistir duplicados/colisiones.
- **Cambio:** se protege la secuencia de lectura, revalidación de acceso/ownership y persistencia con ScriptLock. Si no se obtiene en 10 segundos, falla con TASK_SUBMISSION_LOCK_TIMEOUT antes de abrir Sheets. El finally libera el lock en éxito/error.
- **Cobertura:** reentrada durante appendRow de Entregas, rechazo secundario antes de abrir Sheets, una sola fila de entrega y versión inicial; retry posterior reutiliza entregaId y agrega versionNum 2; lock ocupado no abre Sheets ni muta.
- **Alcance:** TASK Service submitAssignment/saveSubmissionDraft (este último delega); BETA-FUNC-021 ampliada; backend productivo modificado únicamente en submitAssignment.
- **Verificación local:** harness V8 focalizado PASS para reentrada, retry/versionado y lock ocupado; parseo Code.gs y test PASS.
- **CI:** Task-Service security local contracts run 43145265418 SUCCESS; backup and restore contract run 43145265344 SUCCESS, Node.js 22.23.4.
- **Nota de ejecución:** primer workflow 43145146918 FAIL porque se publicó el contrato antes de incluir el cambio productivo; commit posterior 6b23d83 incorporó el ScriptLock y ambos workflows de confirmación pasaron.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-021 Pendiente beta.
- **Estado:** Pendiente.


### 10.263 TASK-153 / T153-S02 — vigencia efectiva en consultas de asignaciones (C1.614)
- **Contexto:** T153-S02 exige relaciones usuario↔roles↔responsabilidades↔ámbitos con vigencia y revocación. La lectura getInternalRoleAssignments filtraba fechas de expiración, pero no excluía fechas de inicio futuras ni fechas inválidas.
- **Cambio:** con soloVigentes=true (valor predeterminado), validar ambas fechas; excluir asignaciones aún no iniciadas, vencidas o con fechas inválidas. Mantener soloVigentes=false como consulta ampliada de registros en estado Activo.
- **Cobertura:** escenarios de inicio futuro, fin pasado, inicio/fin inválidos, ventana abierta, estado Revocado y consulta ampliada no vigente. No se altera el esquema ni se asignan roles/ámbitos reales.
- **Archivos:** backend/user-service/Code.gs; tests/security/department-scope-contract.test.js; beta_test.txt; Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md; Auditoria.txt; changueslogs.txt; Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0007.txt; Auditoría/INDICE_CHECKPOINTS.md.
- **Verificación local:** contrato Department Scope ejecutado PASS; parseo JavaScript del contrato PASS.
- **CI:** pendiente de ejecución/observación tras publicar.
- **Apps Script/Sheets real:** NOT RUN; BETA-FUNC-031 Pendiente beta.
- **Alcance:** incremento parcial de T153-S02; no completa soporte de múltiples roles simultáneos ni el motor configurable de responsabilidades/autoridad. T153-S01 continúa bloqueada únicamente para decisiones/fuentes institucionales reales; el desarrollo genérico continúa.
- **Estado:** Pendiente.


**Addendum C1.614 — consolidación del cambio ejecutable**
- La publicación documental inicial quedó en 52498c8f27f30e24ca6a12721f6ae79cb895bc8e, pero la comparación Git posterior confirmó que el blob de Code.gs y el contrato aún coincidían con el HEAD padre. No se considera esa publicación evidencia de cambio funcional.
- Este commit incorpora efectivamente el filtro temporal en backend/user-service/Code.gs y los escenarios de prueba en tests/security/department-scope-contract.test.js. La verificación local se ejecuta contra estos blobs antes de consolidar.
- El workflow Department Scope no generó run/checks para el commit documental; CI continúa pendiente de una ejecución verificable.


**Cierre de verificación C1.614 — commit e36337bcf3d57ce0210d7d372e70486c5d0a6159**
- Compare Git confirmó backend/user-service/Code.gs y tests/security/department-scope-contract.test.js como archivos funcionales modificados.
- Contrato Department Scope local PASS; parseo de Code.gs y test PASS.
- GitHub Actions Department Scope run 43210592288 SUCCESS; Identity Mapping run 43210592306 SUCCESS; Task-Service security run 43210592253 SUCCESS. Todos los pasos de los tres workflows PASS.
- BETA-FUNC-031 permanece Pendiente beta; Apps Script/Sheets real NOT RUN.
- C1.614 completada local/CI como incremento parcial de T153-S02; no acredita soporte de múltiples roles simultáneos ni cierre de TASK-153.


### 10.264 TASK-153 / T153-S02 — contexto activo explícito por departamento (C1.615)
- **Brecha:** getUserContextScope devolvía la unión de todos los departamentos y dimensiones de ámbito del rol autenticado. No existía selector de departamento activo para solicitudes que deban operar dentro de uno de esos departamentos.
- **Cambio:** se admite activeDepartmentId como selector no confiable únicamente si coincide exactamente con un departamento de una asignación vigente del usuario y rol verificados. El contexto resultante reduce departmentIds y scopes al departamento seleccionado, elimina el alcance institucional amplio y descarta dimensiones sin relación departamental demostrada.
- **Denegación:** departamento no asignado, departamento elegido únicamente por un grant institucional general o ámbito de otra dimensión dentro del contexto departamental producen denegación fail-closed. No se infiere ni consulta un catálogo departamental no reconciliado.
- **Compatibilidad:** si no se envía activeDepartmentId, se conserva la unión anterior, limitada a las asignaciones vigentes del rol firmado. validateRoleScopeAccess devuelve también el departamento activo; assertRecordOwnership consume el contexto reducido sin cambios adicionales.
- **Cobertura local:** contrato Department Scope aislado con fixtures sintéticos PASS; cubre selección válida, reducción de varios departamentos, denegación cruzada, exclusión de otras dimensiones, selector no asignado, rechazo de selección derivada de grant institucional y ownership positivo/negativo bajo contexto activo. Contrato focalizado adicional 8/8 PASS; parseo de las funciones modificadas y del contrato PASS.
- **Archivos funcionales:** backend/user-service/Code.gs; tests/security/department-scope-contract.test.js; beta_test.txt.
- **Beta:** BETA-FUNC-032 Pendiente beta. Apps Script/Sheets real NOT RUN.
- **Límite del incremento:** no habilita múltiples roles RBAC simultáneos. verifySessionToken sigue exigiendo que el rol firmado coincida con el rol único vigente de Usuarios; AsignacionesAmbitosRoles no se utiliza como fuente para elevar roles. El modelo canónico de membresías multirol y su contexto activo requieren una unidad separada dentro de T153-S02.
- **Estado:** Pendiente.


### 10.265 TASK-153 / T153-S02 — membresías RBAC multirol y selección explícita de rol (C1.616)
- **Continuidad:** sesión `IMA-EXEC-20261110-1825Z-02`; checkpoint anterior C1.615; HEAD inicial de esta iteración `bad8ccc2d97d041096a65ef6b01bd5d659abd0df`.
- **Requisito aplicado:** T153-S02 exige relación usuario↔roles↔responsabilidades↔ámbitos con vigencia/revocación, soporte de múltiples roles/departamentos, contexto activo explícito y validación de capacidades en servidor. Este incremento resuelve el núcleo de membresías RBAC y selección de rol; no cierra la subtarea completa ni sustituye las fases posteriores de responsabilidades/capacidades.
- **Implementación USER:** la sesión firmada puede incluir `membershipId` e `institutionId`; la verificación exige membresía única, usuario/institución coincidentes, rol aún configurado, estado activo y ventana temporal vigente. Las sesiones legacy solo conservan compatibilidad cuando no existen membresías para esa institución. El estado `hasRecords` se limita al tenant actual. El cambio de rol emite un token nuevo y revoca la sesión anterior en el caché USER.
- **Administración de membresías:** asignación exige cuenta activa, institución configurada, rol presente en RBAC y ScriptLock; revocación sigue disponible para cuentas inactivas, pero rechaza IDs globalmente duplicados sin mutar registros. La consulta y el selector omiten roles no configurados, duplicados, futuros, vencidos, revocados o con fechas inválidas.
- **Integración transversal:** ACADEMIC, ACCOUNTING, TASK y EXAM verifican los claims de membresía contra la hoja canónica, institución configurada, unicidad, estado, fechas y rol configurado. DEVELOPER rechaza tokens de membresía de aplicación porque su plano de control utiliza una fuente de identidad separada. El router USER expone consulta/cambio de rol; administración de membresías permanece sujeta a permiso.
- **Interfaz:** login.html y js/auth.js presentan un selector accesible cuando existen varias membresías vigentes; el cliente reintenta el login con `activeRoleId`. Se evita seleccionar silenciosamente el rol legado cuando hay más de una membresía. Una cuenta sin membresías vigentes ya inicializadas recibe `NO_ACTIVE_ROLE_MEMBERSHIPS`.
- **Archivos funcionales:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs; backend/developer-service/Code.gs; login.html; js/auth.js; tests/security/user-role-membership-contract.test.js; .github/workflows/department-scope-contract.yml; beta_test.txt.
- **Cobertura añadida (no ejecutada):** contrato Node aislado para identidad/tenant, fechas, estados, rol configurado, duplicidad global de IDs, revocación, cambio de rol, login multirol explícito, cuenta sin membresías activas, compatibilidad legacy por institución y validación en cuatro consumidores; comprobaciones estáticas de integración del selector; sintaxis de js/auth.js añadida al workflow.
- **Verificación honesta:** revisión de fuente/diffs y presencia de blobs confirmadas mediante GitHub. Prueba local `node tests/security/user-role-membership-contract.test.js`: **NOT RUN**; parseo local de los servicios y js/auth.js: **NOT RUN**. El conector no expone un ejecutor de Actions para estos eventos push y no se obtuvo run/check verificable para el HEAD; CI: **NOT VERIFIED**, no PASS. Apps Script/Sheets real: NOT RUN.
- **Beta:** BETA-FUNC-033 Pendiente beta; no bloquea implementación.
- **Riesgos/dependencias:** cada servicio debe tener `IMA_INSTITUTION_ID` y acceso a la misma hoja institucional; si no puede validar la fuente canónica, falla cerrado. La revocación de membresía se comprueba directamente contra la hoja en cada consumidor. La revocación de sesión de cambio de rol se registra en caché USER; no se afirma propagación de ese caché a proyectos Apps Script independientes.
- **Estado:** Pendiente.
- **Siguiente acción:** ejecutar el contrato Node y los parseos locales sobre el HEAD publicado; corregir cualquier FAIL y obtener evidencia CI. Después continuar el resto de T153-S02 (responsabilidades/capacidades y relación con ámbitos) sin iniciar T153-S03 antes de satisfacer sus dependencias.


**Addendum C1.616-R1 — esquema RBAC exacto**
- Se detectó que ensureUserRoleMembershipSheet_ comprobaba solo las primeras 12 columnas; ahora rechaza encabezados con columnas adicionales, igual que el lector y los consumidores.
- Se añadió el caso de contrato para esquema extendido. La prueba continúa NOT RUN; no se declara PASS ni se cierra C1.616.


**Addendum C1.616-R2 — regresión de tenant legacy**
- El contrato añade una comprobación de sesión legacy cuando el usuario solo tiene membresías en otra institución. La compatibilidad se conserva únicamente en el tenant sin membresías propias. Commit de prueba 90762894; ejecución local NOT RUN.


Addendum C1.617 — verificación CI de C1.616 y reparación de contratos
- Se corrigió el harness Department Scope para concatenar funciones JavaScript con saltos de línea reales; el contrato había fallado con SyntaxError antes de ejecutar sus aserciones.
- El contrato transversal Task-Service ahora incluye el verificador real verifyUserRoleMembershipClaim_ cuando el servicio lo implementa; el fixture mantiene ausente la hoja de membresías para comprobar compatibilidad legacy.
- El harness RBAC ahora genera sessionId deterministas pero únicos; el UUID fijo anterior hacía que el token recién emitido por switchActiveRole compartiera el sessionId revocado del token anterior.
- Department Scope Contract run 43217920934 SUCCESS: todos los contratos y parseos/syntax-check configurados pasaron en Node 24.22.2.
- Task-Service security run 43217821416 SUCCESS: security contract y resource ownership contract pasaron en Node 22.23.4.
- Commits de prueba: 03ad294560850ee15741272630f86ecac2ffc40e y c1d2b350eb94400cdb41e89c462ffc4a81d8e0c8.
- No hubo cambios productivos en esta iteración. La ejecución desde la terminal local de esta sesión y Apps Script/Sheets real permanecen NOT RUN; BETA-FUNC-033 sigue Pendiente beta.
- C1.616 queda verificada por CI; TASK-153/T153-S02 permanece En ejecución. Siguiente incremento: responsabilidades/capacidades vinculadas de forma verificable a tenant, membresía y ámbitos, usando datos sintéticos y sin crear asignaciones institucionales reales.


