# Plan Maestro IMA — Ciclo 4, parte 132

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-ASSIGN-001  
**Criterio matriz:** TASK-153 / criterio 6 — roles globales con permiso explícito  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** fb6330c035cfcf5e2c186dbcf923c4bab316831d  
**Commit funcional:** 286302c866f2ce916ae27cd0c651c8f057c96c0c  
**HEAD de salida de la tarea:** 286302c866f2ce916ae27cd0c651c8f057c96c0c

## Objetivo y hallazgo

Evitar la segunda lectura completa de MembresiasRolesRBAC al asignar un ámbito organizativo a un usuario con membresías RBAC.

En `assignRoleScope`, el flujo obtiene `membershipState` mediante `getUserRoleMembershipState_(userId, institutionId)`. Cuando existen registros, llama a `resolveUserRoleMembership_`, que vuelve a consultar la configuración de roles y vuelve a ejecutar `getUserRoleMembershipState_` para el mismo usuario e institución. La segunda lectura de membresías no aporta información nueva: la primera llamada ya devuelve las membresías vigentes, únicas, configuradas y filtradas por institución.

## Investigación comparativa

- Google Apps Script, *Best Practices*: recomienda minimizar llamadas a servicios y leer los datos en bloque para procesarlos en memoria. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: documenta el patrón de lectura de un rango con `getDataRange().getValues()` y procesamiento en arrays. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: reutilizar el snapshot local validado; no introducir caché global ni persistente. La investigación no justifica cambiar autorización ni reglas de membresía.

## Implementación

Archivo: `backend/user-service/Code.gs`

- Se conserva la validación previa de `isConfiguredRbacRole_`, el usuario objetivo, el estado activo y el orden de autorización.
- Si `membershipState.hasRecords`, se filtra `membershipState.memberships` por el mismo `roleId` y se exige exactamente una coincidencia.
- Se reutiliza el objeto ya validado para obtener `MembershipID`, institución y rol.
- Se elimina únicamente la segunda llamada a `resolveUserRoleMembership_` en este flujo.
- Se conserva el fallback legacy cuando no existen registros de membresía para la institución.
- La consulta de membresía del suplente continúa separada porque corresponde a otra identidad.

Contrato añadido: `tests/contracts/user-assign-role-scope-membership-snapshot.contract.test.js`; protege snapshot, unicidad, fallback legacy y validación independiente del suplente.

## Criterios de aceptación

1. El usuario objetivo se consulta una sola vez mediante `getUserRoleMembershipState_` en la rama principal.
2. Una membresía coincidente única se reutiliza sin volver a leer la hoja.
3. Cero o múltiples coincidencias siguen denegadas con `ROLE_MEMBERSHIP_NOT_ACTIVE`.
4. El fallback legacy conserva la comparación del rol del perfil.
5. La membresía del suplente se valida por separado y exige exactamente una coincidencia.
6. No se modifican permisos, identidad, institución, rol, estado, fechas, unicidad ni ámbito.
7. No se introduce estado compartido ni caché entre solicitudes.

## Revisión estática

- Sintaxis visible: inspección de bloque, llaves, paréntesis, callbacks y retornos.
- Integridad: cambio limitado al bloque de selección de membresía en `assignRoleScope`; sin eliminaciones ajenas.
- Contratos: firma pública y códigos de error del flujo de membresía conservados.
- Lógica: caminos RBAC activo, ausencia, duplicados, fallback legacy y suplente.
- Concurrencia: el ScriptLock existente permanece; snapshot local sin estado global.
- Seguridad: se mantienen institución, ID único, rol configurado, estado y fechas.
- Regresión: inspección de `resolveUserRoleMembership_`, `getUserRoleMembershipState_`, `assignRoleScope` y contrato nuevo.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios Apps Script/Sheets reales registrados por separado; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-ASSIGN-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por brechas E2E de criterios 3 y 6. Continuar con el siguiente consumidor global elegible.
