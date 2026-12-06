# Plan Maestro IMA — Ciclo 4, parte activa 072
**Tarea matriz:** C4-002 / TASK-153 · Criterios 1, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Continuar el endurecimiento de handlers USER directamente invocables en RBAC, asignaciones de alcance, ciclo de vida de sesiones/cuentas y formularios institucionales. Preservar los contratos de salida y evitar que el permiso del router sea la única barrera de seguridad.

## A. Gestión RBAC y ámbitos
Archivo: `backend/user-service/Code.gs`.
- `switchActiveRole` y `validateRoleScopeAccess` reconstruyen la identidad desde el token firmado.
- `manageUserRoleMemberships` exige el permiso de acción y ámbito institucional completo.
- `getUserScopeConfig` valida identidad firmada; consultar ámbitos de otro usuario requiere permiso y scope institucional completo. La lectura interna de asignaciones usa un helper privado para no saltarse la autorización del endpoint ni volver a exponer el lector de datos.
- `getInternalRoleAssignments` valida el permiso dinámico y scope institucional antes de devolver asignaciones. `getInternalRoleCatalog` y `manageInternalRoleCatalog` validan identidad y permiso; la modificación del catálogo requiere scope institucional.
- `assignRoleScope` valida el permiso de acción y limita los valores asignables a los ámbitos efectivos del actor, salvo cuando dispone de ámbito institucional completo.
- `getPermissionMatrixAdminContext_` reconstruye identidad firmada y mantiene el cotejo de institución y ámbito institucional.

## B. Estado de cuenta y sesiones
- `manageAccountState` exige contexto firmado y permiso de acción. Para actores sin ámbito institucional completo, el usuario objetivo debe pertenecer al directorio de su scope. La función exige que el `UserID` objetivo aparezca exactamente una vez en `Usuarios` antes de modificarlo.
- `revokeUserSession` permite revocar la sesión actual del propio usuario; revocar sesiones de otro usuario requiere rol administrativo autorizado y ámbito institucional completo.
- La escritura de revocación se separa en `_revokeUserSessionRecord_`, helper privado. `logoutUser` y `switchActiveRole` lo usan internamente después de verificar la sesión.

## C. Formularios institucionales
- `saveInstitutionalForm` exige ámbito institucional completo para modificar el catálogo institucional.
- `getInstitutionalForms` permite a roles familiares normalizados ver únicamente formularios publicados. Los formularios no publicados se limitan a departamentos del scope activo o al ámbito institucional completo.
- `isInstitutionalFormDepartmentAllowed_` falla cerrado cuando el formulario tiene departamento vacío o un ámbito general/global y el actor solo posee scope departamental. Solo un actor con `institutionWide` puede ver esos formularios globales.
- `getInstitutionalFormDepartmentScope_` resuelve los departamentos autorizados desde el catálogo institucional; los nombres y los IDs se comparan de forma normalizada y sin aceptar coincidencias ambiguas.

## Mapa requisito → cambio → evidencia
| Requisito | Cambio | Evidencia |
|---|---|---|
| RBAC no debe confiar en marcadores del cliente | Contexto firmado en handlers de membresías, roles y scopes | `ec38e55e9df7cdd892622a57cd797a3e413b7cab` |
| No asignar ámbitos fuera del scope del actor | Validación de `scopeType` y valores autorizados | Diff de `ec38e55e...` |
| No modificar cuentas ambiguas o fuera de scope | Contexto firmado, directorio de scope y unicidad de `UserID` | `82dc7f2e42c8c3f8bc664ad37092c46d350ee9ba` |
| Revocación de sesiones controlada | Self-only para sesión actual; administración ajena con scope global | `82dc7f2e...` |
| Formularios no publicados por departamento | Scope departamental y roles familiares normalizados | `2e9b099eaedba7032ea210207b253e44983766c1`, `c71e94cba5f9fd400666993372bbb58e845a0fba` |
| No exponer formularios globales a scope departamental | Vacíos/globales denegados sin `institutionWide` | `d666d89221941e440ce69597eeca69c3f8c1f82c` |

## Revisión de lógica y regresión
- Los lectores públicos de formularios familiares mantienen el filtro de estado Publicado; el filtro de scope adicional se aplica a formularios no publicados.
- Las funciones internas de lectura de asignaciones RBAC quedan privadas y los endpoints públicos aplican su propio permiso.
- Las asignaciones de scope departamental no pueden introducir valores ajenos al conjunto efectivo del actor.
- Los cambios de estado de cuenta fallan cerrados ante UID inexistente, duplicado o fuera de scope.
- La revocación de sesión distingue la sesión actual del actor y la revocación administrativa de sesiones de terceros.

## Verificación y límites
- Revisión manual de diffs, llamadas internas y límites de scope: realizada; es revisión estática, no PASS funcional.
- **BLOCKED:** prueba beta con administradores, RR. HH. departamental, membresías duplicadas, usuarios fuera de scope, formularios globales y sesiones de terceros no disponible.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Estado y siguiente tarea
C4-002 / TASK-153 permanece EN EJECUCIÓN. Siguiente tarea elegible: aislamiento multi-tenant del módulo de tickets (incluidos tickets y mensajes), con IDs inequívocos y autorización directa en creación, lectura, respuesta y actualización. Después, cotejar el lector público de comunicados y completar pruebas beta.