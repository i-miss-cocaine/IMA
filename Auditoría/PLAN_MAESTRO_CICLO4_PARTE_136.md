# Plan Maestro IMA — Ciclo 4, parte 136

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-SESSION-001  
**Criterio matriz:** TASK-153 / criterio 6 — validación de sesión legacy y roles RBAC  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** bba7ca55b1a92360e033461a1adbe8156417f70e

## Objetivo y hallazgo

Evitar la segunda lectura de membresías durante la validación de sesiones legacy en `verifySessionToken`.

Cuando el token no contiene `membershipId` ni `institutionId`, el flujo verifica la existencia de la hoja, obtiene `membershipStateForLegacy` y, si el usuario tiene registros en la institución, vuelve a llamar `resolveUserRoleMembership_`. Ese helper repite la lectura del mismo estado. La lista `membershipStateForLegacy.memberships` ya contiene roles activos, vigentes, únicos, configurados y limitados a la institución.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y procesar en memoria los datos recuperados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: leer datos en bloque y operar sobre arrays en memoria. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: reutilizar snapshot solo en el camino legacy; la validación de claims modernos permanece intacta.

## Implementación

Archivo: `backend/user-service/Code.gs`

- Se conserva la comprobación de existencia de `MembresiasRolesRBAC` y la identidad institucional.
- Cuando `membershipStateForLegacy.hasRecords`, se filtra el snapshot por `claims.role.trim()` y se exige una coincidencia.
- Se elimina la segunda llamada a `resolveUserRoleMembership_` para el mismo usuario/institución.
- El fallback de perfil legacy y la rama moderna con MembershipID permanecen intactos.

Contrato añadido: `tests/contracts/user-session-legacy-membership-snapshot.contract.test.js`.

## Criterios de aceptación

1. La validación legacy no relee membresías después de obtener `membershipStateForLegacy`.
2. Solo una membresía activa y vigente del rol del token permite continuar.
3. Ausencia, ambigüedad o no vigencia sigue devolviendo null.
4. El fallback de perfil solo se usa cuando no existen registros en la institución.
5. Claims modernos mantienen su validación actual por MembershipID.
6. No cambian expiración, revocación, versión de rol, estado de cuenta ni firma del token.

## Revisión estática

- Sintaxis visible: inspección del callback y del bloque legacy.
- Integridad: cambio limitado a la rama legacy; no se modificó la rama moderna.
- Lógica: hoja ausente, sin registros, rol único, rol ausente y múltiples coincidencias.
- Concurrencia: snapshot local de la validación; sin estado compartido.
- Seguridad: se mantienen rol configurado, tenant, estado y vigencia del helper.
- Regresión: inspección de `verifySessionToken`, `resolveUserRoleMembership_` y `getUserRoleMembershipState_`.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios de token legacy y moderno en Apps Script; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-SESSION-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
