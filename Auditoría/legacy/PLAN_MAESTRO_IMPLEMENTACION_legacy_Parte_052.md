<!-- Plan Maestro original; parte 052/071; offsets Unicode [835900,852415); contenido original contiguo. -->

**Addendum C1.627 — autorización RBAC explícita por rol/membresía**
- Se amplía el contrato para ejecutar las funciones reales `getDynamicPermissionsForRole` y `validateRolePermission` contra una matriz institucional sintética. Director recibe `approveFinancialRecords` y deniega `viewAuditLogs`; Auditor deniega aprobación y recibe consulta de auditoría.
- Cada sesión se valida contra su membresía activa. No existe herencia de grants entre los roles del mismo usuario. Una capacidad `CAP_ADMINISTRAR` incluida en metadatos de responsabilidad/payload no eleva el permiso explícitamente denegado por la matriz.
- Al revocar MEM-LIFE, la autorización de Director se deniega y el grant independiente de Auditor sigue permitido.
- Contrato completo en harness V8 aislado PASS (bloques iniciales y C1.621–C1.627); sintaxis backend USER y contrato PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** contrastar vínculos de responsabilidad/ámbito del contexto efectivo con el listado administrativo y probar vínculos conflictivos o duplicados.



**Addendum C1.628 — consistencia de responsabilidad y ámbito entre lectores**
- Se contrasta el conjunto de ResponsibilityID que entrega el contexto efectivo con el listado administrativo para la misma membresía; ambos resuelven la misma responsabilidad institucional.
- Duplicados de ResponsibilityID, duplicados de RolInternoID y vínculos a ResponsibilityID inexistentes hacen que tanto el contexto como el listado administrativo fallen cerrados, sin exponer ámbitos efectivos.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.628); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** probar concurrencia determinista de assignRoleScope bajo ScriptLock, sin duplicados ni escrituras parciales.



**Addendum C1.629 — concurrencia determinista de assignRoleScope**
- Se simula una intercalación reproducible: la primera solicitud adquiere ScriptLock y una segunda entra antes de que la primera escriba. La segunda obtiene `WRITE_LOCK_BUSY`, no escribe ni libera el lock de la primera.
- La primera solicitud crea una sola asignación; tras liberar el lock, el reintento reutiliza el mismo AssignmentID y no crea duplicados. Se verifican adquisición/liberación y ausencia de mutación concurrente.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.629); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets ScriptLock real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** verificar equivalencia temporal entre contexto efectivo y listado administrativo para fechas de inicio/fin, inválidas y límites exactos.



**Addendum C1.630 — paridad temporal entre contexto efectivo y listado administrativo**
- Se detectó una diferencia en el tratamiento de valores falsy: el contexto interpretaba FechaFin numérica 0 como fecha epoch vencida, mientras el listado la trataba como campo vacío y mantenía visible la asignación.
- `getInternalRoleAssignments` ahora distingue explícitamente vacío (`""`, `null`, `undefined`) de otros valores; los convierte y valida como fechas, igual que el contexto.
- Contrato temporal con reloj fijo cubre límites inclusivos, inicio futuro, fin pasado, fechas inválidas, límites vacíos y FechaFin 0. La prueba reprodujo FAIL antes de la corrección y PASS después.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.630); parseo backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** revisar coherencia temporal en las rutas de autorización restantes pertinentes al subflujo, sin ampliar a servicios no afectados.



**Addendum C1.631 — vigencia temporal de membresías RBAC**
- Se ejecutan `getUserRoleMembershipState_` y `resolveUserRoleMembership_` reales con reloj fijo. Inicio/fin exactamente en el instante actual se aceptan; inicio futuro, fin pasado (incluido epoch numérico 0) y fechas inválidas excluyen solo la membresía afectada.
- La membresía restante permanece disponible y la resolución del rol expirado devuelve null.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.631); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** verificar transiciones de rol/membresía en lectores administrativos y su correspondencia con sesión firmada, incluidos roles duplicados.



**Addendum C1.632 — unicidad y transiciones de membresías RBAC**
- Dos membresías activas del mismo usuario/institución para el mismo RoleID se excluyen ambas como ambiguas; ninguna se puede resolver para sesión.
- El cambio de rol de una MembershipID invalida el claim/token del rol anterior; el claim con el nuevo rol puede resolverse. `getUserRoleMemberships` filtra por usuario e institución y presenta las membresías activas restantes.
- Una MembershipID duplicada globalmente (incluido otro usuario) invalida ese identificador; las demás membresías únicas permanecen activas.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.632); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** contrastar lecturas de membresías/roles, contexto activo y permisos de sesión para estados inactivos, duplicados y tenant mismatch.



**Addendum C1.633 — vínculo de sesión firmada, institución y membresía**
- Se ejecuta `verifySessionToken` real con HMAC/decodificación de payload controlados por fixtures y con la resolución real de membresía/estado de usuario.
- La sesión local válida resuelve su MembershipID exacta y el contexto entrega DEP-A. Una membresía válida en otra institución no autentica contra la institución activa; intercambiar InstitutionID sin cambiar MembershipID tampoco autentica.
- Revocar la membresía local o inactivar la cuenta invalida la sesión firmada. No se altera el estado de la membresía independiente de otro tenant.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.633); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; HMAC/CacheService/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** revisar revocación/caché de sesión, invalidación inmediata, expiración de token y aislamiento entre usuario, membresía y sesión.



**Addendum C1.634 — revocación persistente de sesiones**
- Hallazgo: tokens emitidos por 24 h dependían de CacheService (máximo 21,600 s/6 h y entradas no garantizadas hasta su vencimiento); switchActiveRole solicitaba 86,400 s. La acción pública logoutUser también confiaba en IDs de usuario/sesión enviados por cliente.
- Corrección: ledger `SesionesRevocadas` persistente con SessionID/UserID/RevokedAt/ExpiresAt; verificación de token consulta el ledger y falla cerrada ante esquema inválido. Retención 86,460 s (24 h + tolerancia iat de 60 s). Caché solo acelera.
- Revocación por usuario bloquea tokens emitidos hasta RevokedAt, permitiendo nuevos logins posteriores. Logout deriva solo SessionID de claims firmados y revoca la sesión actual; switchActiveRole registra persistentemente el token previo.
- Contrato V8 aislado PASS: cache miss/eviction, persistencia, usuario-wide cutoff, nuevo token posterior, IDs falsificados, switch de rol, token expirado y ledger corrupto. Sintaxis backend/test PASS.
- Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets/CacheService/HMAC real Pendiente beta.
- Migración: revocaciones antiguas ya desaparecidas de caché no son recuperables; rollout debe validar la invalidez de tokens históricos.
- **Estado:** Pendiente.
- **Siguiente acción:** auditar autorización de revokeUserSession, acceso al ledger y compatibilidad de sesiones históricas.



**Addendum C1.635 — límites de autorización y compatibilidad de revocación**
- `revokeUserSession` no es acción pública ni bypass de identidad; la matriz/roles autorizados son el único camino de autorización. Director sin grant dinámico es denegado; Administrador con wildcard explícito es autorizado. `logoutUser` es público pero usa solo SessionID de claims firmados.
- Tokens legacy role-only sin MembershipID conservan compatibilidad mientras su rol actual coincide; el ledger persistente puede revocar su SessionID.
- Los registros del ledger con expiración vencida se purgan en la siguiente escritura; filas con fecha de expiración inválida permanecen y hacen que la verificación falle cerrada.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.635); sintaxis backend USER/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** auditar todas las rutas de marcadores de revocación y definir el tratamiento de tokens/revocaciones previas a C1.634.



**Addendum C1.636 — integridad del ledger persistente de revocaciones**
- Se incorpora el sentinel ScriptProperties `SESSION_REVOCATION_LEDGER_INITIALIZED=1`, escrito antes de crear/escribir `SesionesRevocadas`.
- Si el ledger fue inicializado y la hoja desaparece, la verificación de sesión falla cerrada. La ausencia inicial antes de la primera revocación sigue siendo compatible.
- Contrato V8 aislado PASS: sentinel, ledger ausente, restauración, y verificación de que cambio de rol/logout no escriben directamente marcas cache-only. Sintaxis backend/test PASS.
- Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets/PropertiesService real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** definir el tratamiento de tokens/revocaciones históricas anteriores a C1.634; una invalidación global de sesiones debe ser un paso explícito de rollout.



**Addendum C1.637 — migración controlada de sesiones históricas**
- `verifySessionToken` soporta la fila compartida `LEGACY_SESSION_CUTOFF` de `EstadoRevocacionSesiones`. Ausente: compatibilidad normal. Configurada con epoch válido en el estado compartido: rechaza tokens cuyo iat sea menor o igual al cutoff. Token posterior: elegible. Valor inválido: fail-closed.
- El cutoff no se activa automáticamente para evitar una desconexión masiva no autorizada. El responsable de rollout puede agregar esa fila al estado compartido si decide invalidar todas las sesiones anteriores y solicitar reautenticación general.
- Revocaciones históricas cache-only ya desaparecidas no pueden reconstruirse; sin cutoff, los tokens históricos restantes conservan validez solo hasta su expiración natural y mientras no exista marcador legacy vigente.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.637); sintaxis backend/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; ScriptProperties/rollout real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** revisar los requisitos originales de T153-S02 y verificar matriz de evidencia/dependencias antes de decidir cierre o siguiente subfase.


**Addendum C1.638 — validación efectiva de ámbitos en servidor**
- Se ejecuta `validateRoleScopeAccess` productivo sobre contextos Director/Auditor del mismo usuario. Director solo accede a DEP-A/DEP-A2; Auditor solo a DEP-B.
- `activeDepartmentId` reduce el contexto al departamento elegido. Una asignación explícita de tipo INSTITUCION permite acceso departamental institucional; al seleccionar un departamento activo, el acceso vuelve a limitarse al seleccionado.
- Revocar Director invalida su autorización de ámbito sin afectar Auditor.
- Contrato completo V8 aislado PASS (bloques iniciales y C1.621–C1.638); sintaxis backend/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets real Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** revisar cada criterio original de T153-S02 y asociarlo a evidencia vigente o pendiente, sin repetir verificaciones.



**Addendum C1.639 — verificación transversal del ledger de revocación**
- El contrato ejecuta `verifySessionToken` de ACADEMIC, ACCOUNTING, TASK y EXAM contra un ledger compartido con cachés locales vacías.
- Revocación de sesión y revocación user-wide hechas desde USER se aplican en todos los consumidores; sesiones posteriores al corte se aceptan; el cutoff de migración se comparte y un ledger inicializado ausente falla cerrado.
- Los fixtures usan usuarios/membresías propios; la revocación user-wide se dirige a `U-CROSS-USER` para evitar contaminación de los contratos anteriores.
- Contrato completo V8 aislado PASS (C1.621–C1.639); sintaxis USER/ACADEMIC/ACCOUNTING/TASK/EXAM/test PASS. Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets reales entre despliegues Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente acción:** trazar cada criterio de T153-S02 a código y evidencia vigente; ejecutar únicamente pruebas faltantes y determinar cierre.



**Addendum C1.639 — revocación persistente compartida entre proyectos Apps Script**
- Se detectó que ACADEMIC, ACCOUNTING, TASK y EXAM mantenían cachés locales de revocación; las marcas escritas en USER no se propagaban entre proyectos independientes.
- USER persiste las revocaciones en `SesionesRevocadas` y el marcador `LEDGER_INITIALIZED=1` en `EstadoRevocacionSesiones`. Los cuatro consumidores consultan esos registros compartidos antes de aceptar cualquier sesión.
- Los consumidores aplican revocación por SessionID, revocación user-wide por timestamp, expiración del registro y cutoff legacy. Si el estado indica ledger inicializado y la hoja falta, rechazan el token.
- El cutoff de migración C1.637 queda como fila compartida `LEGACY_SESSION_CUTOFF` en `EstadoRevocacionSesiones`, no en ScriptProperties por proyecto.
- DEVELOPER permanece como control plane separado y rechaza claims de membresía/institución; no es consumidor del ledger RBAC institucional.
- Contrato completo V8 aislado PASS: revocación USER propagada a los cuatro consumidores con cachés locales vacías; corte user-wide, login posterior, cutoff compartido y ledger ausente fail-closed. Sintaxis de los cinco servicios y test PASS.
- Node CLI independiente NOT RUN; CI no ejecutado; Apps Script/Sheets multi-proyecto Pendiente beta.
- **Estado:** Pendiente.



**Cierre C1.640 — T153-S02 completada (implementación y contratos)**
La revisión de requisitos originales confirma cobertura de:
- Relación usuario↔roles↔responsabilidades↔ámbitos, vigencia y revocación (C1.614, C1.616–C1.617, C1.624, C1.631–C1.637).
- Múltiples roles/departamentos sin privilegio implícito por unión (C1.625, C1.628, C1.638).
- Contexto activo explícito y validación de ámbito en servidor (C1.615, C1.638).
- Separación capacidades/RBAC y autorización de acciones protegidas (C1.624, C1.635).
- Revocación persistente transversal USER→ACADEMIC/ACCOUNTING/TASK/EXAM (C1.634–C1.639).
- Selector de rol y login multirol explícito (C1.616–C1.617; Department Scope CI run 43217920934 SUCCESS).
**Estado:** Pendiente.
**Siguiente unidad por orden:** T153-S01, inventario/reconciliación técnica de catálogos departamentales. T153-S03 y T153-S04 dependen de S01; T153-S05/S06 mantienen sus dependencias declaradas.



**C1.641 — T153-S01: inventario técnico actualizado de catálogos**
- USER `CatalogoDepartamentos`: `deptId/nombre/jefaturaUserId/estado/fechaCreacion`; acepta ID recibido o generado; no InstitutionID, jerarquía ni FK a ACADEMIC; no se encontró consumidor productivo como fuente canónica.
- ACADEMIC `DepartamentosAcademicos`: `DepartamentoID/Nombre/JefeUserId/Estado/FechaActualizacion/AutorizadoPor`; alta no valida contra USER y puede copiar el ID como nombre; no InstitutionID ni jerarquía.
- ACCOUNTING consulta ACADEMIC por ID/nombre para ExpedientesLaborales y conserva fallback textual; ACADEMIC lo usa en planificación. Los dos catálogos tienen semánticas/consumidores distintos.
- `AsignacionesAmbitosRoles` y `ResourceOwnership` almacenan valores DepartmentID, no demuestran una FK canónica.
- **Conclusión:** no se demuestra autoridad, clave estable ni correspondencia. No fusionar ni migrar; no inferir propietario desde actor, grado, sección, nombre o rol.
- **Estado:** Pendiente.
- **Siguiente paso:** disponer de una fuente aprobada o crosswalk institucional verificable; luego ejecutar S03/S04.



