# Plan Maestro IMA — Ciclo 4, parte 134

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-SCOPE-001  
**Criterio matriz:** TASK-153 / criterio 6 — ámbito institucional y membresías RBAC  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 0d7e6143d85a586c9e7291ad67dd938c66f38c07

## Objetivo y hallazgo

Evitar una segunda lectura completa de `MembresiasRolesRBAC` en `getUserScopeConfig` al decidir si puede aplicarse el fallback legacy para un usuario sin membresía en la institución actual.

El flujo ya obtiene `membershipState` mediante `getUserRoleMembershipState_(targetUserId, institutionId)`. Si no hay registros en el tenant actual, volvía a abrir la hoja y recorrer todas las filas para detectar si el usuario tenía registros en otra institución. Desde P106, el helper expone `hasAnyRecords`, que representa exactamente la existencia de cualquier fila del usuario en cualquier institución.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y procesar en memoria los datos recuperados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: `getDataRange().getValues()` devuelve una matriz que puede reutilizarse en memoria. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: usar `hasAnyRecords` ya calculado en el snapshot; no añadir otra caché ni alterar el criterio cross-tenant.

## Implementación

Archivo: `backend/user-service/Code.gs`

- La rama con `membershipState.hasRecords` conserva la selección de una membresía activa local y la exigencia de selección cuando hay varias.
- En la rama sin registros locales, `hasAnyRecords === true` produce el mismo error `ROLE_MEMBERSHIP_INSTITUTION_MISMATCH`.
- Se elimina la segunda apertura/lectura de `MembresiasRolesRBAC`.
- Cuando no hay registros del usuario en ningún tenant, se conserva el fallback legacy.
- No se modifica la autorización institucional ni la consulta de asignaciones.

Contrato añadido: `tests/contracts/user-scope-config-membership-snapshot.contract.test.js`.

## Criterios de aceptación

1. El estado de membresías del usuario se obtiene una sola vez en el flujo.
2. Si hay registros en la institución actual, la selección activa y única se conserva.
3. Si no hay registros locales pero `hasAnyRecords` es true, se deniega con `ROLE_MEMBERSHIP_INSTITUTION_MISMATCH`.
4. Si no hay registros en ningún tenant, se conserva el fallback legacy.
5. La firma pública, los permisos y el scope institucional no cambian.
6. No se introduce estado compartido ni caché entre solicitudes.

## Revisión estática

- Sintaxis visible: inspección del condicional y retornos.
- Integridad: se reemplaza únicamente la segunda lectura de hoja por la propiedad del snapshot.
- Lógica: membresía local, selección ambigua, solo otros tenants y ausencia total de registros.
- Concurrencia: snapshot local de la invocación; sin estado global.
- Seguridad: la condición cross-tenant sigue considerando cualquier fila del usuario, incluso con institución vacía o estado no activo.
- Regresión: inspección de `getUserRoleMembershipState_`, `getUserScopeConfig` y contrato nuevo.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios Apps Script/Sheets reales registrados por separado; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-SCOPE-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
