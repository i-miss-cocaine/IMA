<!-- Plan Maestro original; parte 051/071; offsets Unicode [819521,835900); contenido original contiguo. -->

**Addendum C1.618 — vínculo explícito entre ámbitos, tenant y membresía RBAC**
- `AsignacionesAmbitosRoles` amplía su esquema de forma aditiva con `InstitutionID` y `MembershipID`; los registros nuevos quedan ligados a la membresía activa y única del usuario/rol en la institución actual.
- El escritor no reutiliza una fila de otro tenant/membresía y rechaza una membresía ausente, ambigua o inactiva. El lector solo consume asignaciones con coincidencia exacta de tenant y membresía firmados.
- Las filas legacy sin vínculo no se transfieren a sesiones RBAC nuevas; permanecen utilizables solo en el flujo legacy permitido por el verificador de sesión. Requieren reasignación explícita para quedar vinculadas.
- Se preservó el endpoint existente `getUserScopeConfig`.
- Contrato Department Scope run 43219335951 SUCCESS; Task-Service security run 43219335906 SUCCESS. Terminal local NOT RUN por imposibilidad de resolver github.com; Apps Script/Sheets real NOT RUN.
- C1.618 no cierra TASK-153/T153-S02. Siguiente incremento: responsabilidades internas/capacidades y su relación verificable con catálogo de roles, permisos dinámicos, tenant, membresía y ámbitos.


**Addendum C1.619 — responsabilidades institucionales vinculadas a roles internos sin elevación RBAC**
- `CatalogoRolesInternos` incorpora de forma aditiva `ResponsibilityID` para enlazar un rol interno con un registro activo de `ResponsabilidadesInstitucionales`. Se valida la unicidad/estado de ambos registros; las referencias inválidas o inactivas no producen un contexto efectivo.
- `manageInternalRoleCatalog` y `saveInstitutionalResponsibility` obtienen rol e identidad exclusivamente de la sesión verificada; los campos `authRole`, `role` y `actor` suministrados por el cliente no autorizan ni atribuyen cambios. Se validan los esquemas, listas de módulos/capacidades y estados antes de persistir.
- `getInternalRoleCatalog` y `getInternalRoleAssignments` devuelven el vínculo explícito y los metadatos de responsabilidad; el lector corrige la distinción entre `RoleID` RBAC y `ResponsibilityID` organizativa, filtra por tenant/membresía y vigencia, y conserva lectura legacy solo para el esquema legacy.
- `getInstitutionalResponsibilitiesCatalog` ya no inventa responsabilidades activas cuando el catálogo está vacío. El contexto expone módulos/capacidades del registro vinculado, pero `validateRolePermission` continúa decidiendo exclusivamente con identidad, reglas RBAC y matriz de permisos; una capacidad organizativa como `CAP_ADMINISTRAR` no otorga acceso por sí sola.
- Se agregó `tests/security/internal-responsibility-rbac-contract.test.js` y se integró al workflow. Department Scope Contract run **43225238922 SUCCESS** (Node 24.22.2): contratos de ámbitos, responsabilidad/RBAC, membresías, ownership académico/contable, sintaxis de seis servicios Apps Script y clientes JS configurados, todos PASS. La prueba se ejecutó en runner aislado de CI; terminal local de esta sesión NOT RUN por fallo DNS al resolver github.com. Apps Script/Sheets real NOT RUN.
- Commits de implementación/ajuste/contrato: `ce385606a6113de3877d160c5a0a97efefb4ba4e`, `79187bddab6d6bacbc2a5b9c8dd2b0a2d6eab332`, `3608847e3e181da39ebb0336a462d585f2b0562a`, `c0dacf9a5e885ef2fc34bd179ebc8c5d1b50cffe`, `c669717705d381ceff9ae9e74a10fd5058b04e5b`, `671daded866a44d807523f2ce6036a8b353a69cc`, `aa08228543f44ec1bdf5aae7dd8af9beb5e39722`.
- BETA-FUNC-033 se amplía para validar en Sheets real la migración de encabezados, la asignación y desactivación de responsabilidades, la revocación de membresía y la denegación RBAC cuando una capacidad no tiene una regla explícita. Permanece Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** verificar ciclo de vida y concurrencia de las escrituras de catálogo/asignaciones (duplicados, reintentos, actualización concurrente, desactivación y revocación), confirmar que el vínculo siga siendo efectivo únicamente con membresía y responsabilidad activas, y ampliar los contratos aislados para esos intercalados.


**Addendum C1.620 — serialización y contención de escrituras RBAC/responsabilidades**
- `assignRoleScope`, `manageInternalRoleCatalog` y `saveInstitutionalResponsibility` adquieren `LockService.getScriptLock()` antes de consultar y mutar los catálogos; liberan el lock mediante `finally` en salidas exitosas, errores y retornos anticipados. Un timeout/bloqueo devuelve error y no ejecuta la escritura.
- Se amplían los contratos con mocks deterministas de lock ocupado: la asignación de ámbito y ambas escrituras de catálogo rechazan el intento sin filas parciales. El catálogo de roles se comprueba además frente a altas repetidas por nombre normalizado para evitar duplicación bajo serialización.
- Department Scope Contract run **43226324130 SUCCESS** (Node 24.22.2): Department Scope, Internal Responsibility RBAC, User Role Membership, ownership académico/contable, sintaxis de seis servicios Apps Script y JS cliente configurado, todos PASS. La prueba de concurrencia es una simulación determinista de contención del lock y repetición/idempotencia; no simula múltiples procesos reales ni sustituye la prueba beta sobre Sheets.
- Commits: `d0552a69d0afe6f78bbe0443db47328c263d43e8` (locks); `911e8900c90079ac71e52ce0f1a3b47334ba7e32` (contratos de contención).
- Terminal local NOT RUN por DNS de github.com; runner aislado CI PASS. Apps Script/Sheets real NOT RUN; BETA-FUNC-033 sigue Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** verificar revocación/desactivación de la responsabilidad vinculada, expiración/revocación de membresía y cambios de rol con una sesión previa; asegurar que el contexto y listados de ámbitos fallen cerrados después de cada cambio y que la actualización del vínculo no deje asignaciones huérfanas.


**Addendum C1.621 — revocación efectiva en contexto y listados de ámbitos**
- Se detectó que `getInternalRoleAssignments` podía devolver asignaciones cuyo MembershipID seguía almacenado aunque la membresía hubiera sido revocada, vencida o hubiera cambiado de rol.
- El lector ahora revalida cada combinación usuario/institución una sola vez por consulta mediante `getUserRoleMembershipState_` y solo incluye el vínculo si coinciden MembershipID, RoleID e InstitutionID y la membresía está activa, única, vigente y el rol configurado. En el esquema actual también exige responsabilidad interna e institucional resolubles y activas.
- Se preserva la lectura del esquema legacy sin vínculo; los esquemas con membresía ya no muestran registros sin MembershipID. No se borran asignaciones históricas: quedan invisibles para el contexto/listado vigente y pueden auditarse.
- El contrato `internal-responsibility-rbac-contract.test.js` añade escenarios sintéticos de desactivación de responsabilidad, desactivación del rol interno, revocación de membresía, cambio del rol y expiración. Comprueba denegación del contexto previo y exclusión de la asignación.
- Department Scope Contract run **43227647058 SUCCESS** (16 pasos SUCCESS, Node 24.22.2); Task-Service security run **43227456678 SUCCESS**. Terminal local independiente NOT RUN; Apps Script/Sheets real NOT RUN.
- BETA-FUNC-033 permanece Pendiente beta para comprobar los mismos cambios contra Sheets real, servicios desplegados y solicitudes concurrentes reales.
- **Estado:** Pendiente.
- **Siguiente acción elegible:** verificar reasignación/actualización de ámbitos y vínculos ResponsibilityID/MembershipID, idempotencia, unicidad y ausencia de vínculos residuales o cruzados entre tenants.


**Addendum C1.622 — reasignación idempotente y prevención de ámbitos residuales**
- `assignRoleScope` admite `assignmentId`/`asignacionId` para actualizar una asignación existente. La búsqueda exige ID único y ownership exacto por usuario, rol, tipo de ámbito e institución. Una fila de otro tenant no puede actualizarse.
- Sin ID explícito, la clave de actualización es UserID+RoleID+ScopeType+InstitutionID+MembershipID; ResponsibilityID deja de formar parte de la clave, por lo que cambiar la responsabilidad modifica el registro existente y no crea una fila residual. Diferentes membresías permanecen aisladas; transferir una asignación entre ellas exige seleccionar el AssignmentID explícito y validar la membresía destino activa.
- Si la clave natural o el ID explícito coinciden con más de una fila, la operación devuelve error y no escribe. La actualización reemplaza la fila completa en una sola operación de rango, conserva creador/fecha original y registra before/after de ResponsibilityID y MembershipID.
- Contrato local aislado ampliado: actualización de responsabilidad conservando ID; reasignación de membresía por ID; reintento idempotente; duplicados rechazados sin mutación; intento de mover un ID de otra institución denegado; liberación del ScriptLock.
- Department Scope Contract run **43228852462 SUCCESS** (Node 24; 16 pasos PASS: contratos de ámbitos, responsabilidad/RBAC, membresías, ownership académico/contable, sintaxis de seis servicios y clientes).
- Terminal local independiente NOT RUN. La suite se ejecutó en runner aislado CI, sin depender de servicios desplegados. Apps Script/Sheets real y concurrencia entre solicitudes desplegadas quedan Pendiente beta en BETA-FUNC-033.
- **Estado:** Pendiente.


**Addendum C1.623 — coherencia entre listados y ámbitos efectivos; IDs ambiguos fail-closed**
- Se detectó una divergencia del esquema intermedio (InstitutionID/MembershipID, sin ResponsibilityID): el listado administrativo podía mostrar filas que getUserContextScope no podía convertir en ámbitos efectivos. El lector de asignaciones ahora devuelve lista vacía para ese esquema transicional; las filas históricas permanecen almacenadas y no se eliminan.
- getInternalRoleAssignments y getUserContextScope cuentan los AssignmentID del conjunto y excluyen IDs vacíos o repetidos. Un identificador ambiguo no produce entradas duplicadas ni contexto efectivo; el resto de asignaciones únicas y vigentes se conserva.
- El contrato local añade escenarios de esquema intermedio y duplicidad de AssignmentID en ambos lectores, con membresía/responsabilidad activas para aislar la condición probada.
- Se mantiene compatibilidad del esquema legacy sin vínculo, sujeto al flujo legacy ya autorizado; el esquema membership transicional no se considera fuente de contexto RBAC efectivo. No se modifican filas históricas ni se realizan migraciones destructivas.
- Apps Script/Sheets real y concurrencia multi-solicitud desplegada siguen siendo pruebas beta, no bloqueos de implementación conforme NDASC.
- **Estado:** Pendiente.


**Cierre de verificación C1.623**
- Department Scope Contract run **43257600097 SUCCESS**: contratos de ámbitos, responsabilidad/RBAC, membresías, ownership académico/contable, contratos de firma y sintaxis de servicios/clientes, todos los pasos PASS (Node 24).
- Task-Service security local contracts run **43257599864 SUCCESS**; Identity mapping and transport security contracts run **43257599910 SUCCESS**. Los tres runs corresponden al HEAD funcional C1.623.
- El contrato de responsabilidad/RBAC y las regresiones C1.623 se ejecutaron en runner aislado CI, sin servicios desplegados. Terminal independiente de esta sesión NOT RUN; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.


**Addendum C1.624 — integridad del catálogo de responsabilidades/capacidades y separación RBAC**
- El catálogo de responsabilidades ya no aplica first-row-wins ante ResponsibilityID duplicado: cuenta IDs sobre el conjunto completo y solo expone registros únicos. El resolvedor de responsabilidad exige listas JSON de identificadores string, no vacíos y únicos tras trim; datos mal formados no producen vínculo efectivo.
- `saveInstitutionalResponsibility` normaliza espacios externos y rechaza módulos/capacidades vacíos, de tipo incorrecto o duplicados tras normalización, sin escritura parcial. `getInternalRoleCatalog` excluye RolInternoID vacío o duplicado, alineándose con el resolvedor que ya exige unicidad.
- No se inventa un mapa de capacidades a acciones: el requisito no define una taxonomía institucional universal. Las capacidades continúan siendo metadatos de responsabilidad; solo la matriz RBAC explícita autoriza acciones. Se agrega una regresión con CAP_ADMINISTRAR presente y acción ausente en la matriz.
- Cobertura añadida: ResponsibilityID duplicado; capacidades no-string; duplicidad tras trim; rechazo de escritura sin mutación; RolInternoID duplicado; no elevación RBAC por capacidad.
- Apps Script/Sheets real sigue siendo prueba beta; ejecución local aislada y CI se registrarán por separado. T153-S02 continúa En ejecución: este incremento endurece la integridad de catálogos, pero no completa todavía toda la relación usuario↔roles↔responsabilidades↔ámbitos ni sus criterios multirol.


**Cierre de verificación C1.624**
- Ejecución de todo `internal-responsibility-rbac-contract.test.js` con sus fixtures en harness V8 aislado: **PASS**; parseo sintáctico del backend y del contrato: **PASS**. Este harness permitió ejecutar el código completo del contrato sin checkout local, pero no se presenta como ejecución de Node CLI.
- GitHub Actions Department Scope Contract run **43268942510 SUCCESS**, Node.js 24: contratos Department Scope, Internal Responsibility RBAC, User Role Membership, ownership académico/contable, sintaxis de seis servicios Apps Script y clientes configurados, todos los pasos PASS.
- Se intentó checkout/ejecución Node local independiente, pero DNS no resolvió github.com; Node CLI local: **NOT RUN**. No hay servicios Apps Script/Sheets desplegados en este entorno; validación real: **Pendiente beta**.
- Revisión del diff: ocho archivos previstos, solo backend USER, contrato focal y registros de seguimiento; sin cambios en otros servicios ni datos reales.
- **Estado:** Pendiente.



**Addendum C1.625 — aislamiento exacto del rol firmado en contextos multirol**
- Hallazgo: `getUserContextScope` normalizaba RoleID incluso para asignaciones con MembershipID. Un RoleID distinto pero equivalente tras eliminar puntuación podía añadir ámbitos al contexto firmado de otra membresía.
- Corrección: las asignaciones membership-bound exigen coincidencia exacta entre el RoleID de la fila y el RoleID firmado. La normalización se conserva únicamente para el esquema legacy sin MembershipID.
- Contrato ampliado con usuario de dos membresías activas (Director/DEP-A y Auditor/DEP-B), sesiones separadas y una asignación alias `Direct-or` bajo MembershipID Director. El contexto Director conserva solo DEP-A; Auditor solo DEP-B; el alias no incorpora DEP-X.
- Ejecución completa del contrato `internal-responsibility-rbac-contract.test.js` en harness V8 aislado PASS, incluyendo C1.621–C1.625. Parseo sintáctico de USER y contrato PASS.
- Node CLI independiente NOT RUN por indisponibilidad de DNS/checkout. La consulta de estados CI no devolvió checks; no se afirma CI PASS. Apps Script/Sheets real y concurrencia desplegada Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** completar pruebas multirol de selección/cambio de departamento por membresía, revocación/expiración independiente y consistencia de permisos RBAC explícitos.



**Addendum C1.626 — selección de departamento y ciclo de vida independiente de membresías multirol**
- Contrato ampliado para un usuario con membresías Director y Auditor: Director dispone de DEP-A/DEP-A2; la selección `activeDepartmentId=DEP-A2` reduce el contexto a DEP-A2; intentar seleccionar DEP-B desde la sesión Director devuelve `ACTIVE_SCOPE_NOT_ASSIGNED`.
- Revocar o expirar MEM-LIFE invalida únicamente la sesión y asignaciones Director; la sesión Auditor continúa activa, conserva DEP-B y su asignación sigue visible. Se comprueba tanto el contexto efectivo como el lector administrativo.
- No se modificó lógica productiva: el comportamiento existente se verificó con fixtures de membresías, responsabilidades, roles y ámbitos.
- Contrato completo ejecutado en harness V8 aislado PASS (incluye C1.621–C1.626); parseo sintáctico de USER y contrato PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** verificar alineación entre responsabilidad/ámbito efectivo y permisos RBAC explícitos por membresía, cubriendo concesiones, denegaciones y ausencia de herencia entre roles.



