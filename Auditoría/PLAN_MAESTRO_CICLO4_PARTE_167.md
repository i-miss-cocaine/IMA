# Plan Maestro IMA — Ciclo 4, parte 167

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-ROUTE-CONTEXT-REUSE-001  
**Criterio:** Normas_Desarollo.md §17.4–17.5 — identidad autenticada una vez y reutilización del contexto  
**Prioridad:** P0  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 1ce0744b6a74f3955b0feea07e78ccd626d83f56
**Commit funcional:** 84b5eaf4887d548934dbe46fedf76272c209e2fc

## Objetivo

Eliminar la revalidación de sesión y la repetición del mismo permiso cuando un handler ya recibió desde `doPost` la identidad verificada y la acción autorizada. Mantener la validación de permisos para acciones internas distintas, reutilizando la identidad existente.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getUserVerifiedRole`, `validateRolePermission`, `getSignedUserRequestContext_`, `getVerifiedUserActionContext_`.

Hallazgo:
1. `doPost` elimina claims del cliente, autentica la identidad mediante `validateRolePermission` y añade `__imaRouteAuthorizedAction`.
2. `getVerifiedUserActionContext_` volvía a llamar `getSignedUserRequestContext_`, que limpiaba claims y revalidaba el token.
3. El helper repetía `validateRolePermission` incluso cuando el permiso para la misma acción ya había sido aprobado por `doPost`.
4. Algunos handlers solicitan un permiso interno distinto al de la ruta; ese permiso sí debe verificarse, pero sin volver a autenticar la sesión.

## Implementación inmediata

- Si existe `__imaRouteAuthorizedAction`, `__identityVerified`, `_verifiedUserId` y `_verifiedRole`, devolver el contexto ya verificado.
- Si la acción solicitada coincide con la acción de ruta, no repetir validación de permiso.
- Si se solicita una acción interna distinta, ejecutar `validateRolePermission` con el mismo contexto verificado, sin llamar `getSignedUserRequestContext_`.
- Mantener compatibilidad de invocaciones directas heredadas que no tienen contexto de ruta.

Suite de contrato: `tests/contracts/user-route-context-reuse.contract.test.js`.

## Criterios de aceptación

1. La misma acción no llama otra vez al verificador de sesión ni al validador de permisos.
2. Una acción interna distinta verifica su permiso usando identidad existente.
3. La denegación de una acción interna no revalida token.
4. La invocación heredada sin contexto de ruta conserva su comportamiento.
5. El objeto request conserva claims verificados y marcador de ruta.

## Revisión estática

- Sintaxis visible: condiciones, fallback, objetos de respuesta y assertions inspeccionados.
- Integridad: cambio confinado al helper central; no modifica el router ni el validador de permisos.
- Lógica: ruta igual, acción interna distinta, denegación y compatibilidad directa.
- Concurrencia: llamadas posteriores al lock reutilizan el mismo marcador y contexto.
- Seguridad: claims del cliente siguen siendo eliminados por `doPost`; no se confía en ellos antes de autenticación.
- Rendimiento: evita revalidaciones redundantes en cada handler y en pasos posteriores al lock.
- Normativa: aplica §17.4–17.5 sin introducir una segunda capa de autenticación.

**STATIC_REVIEW_PASS**: helper y suite de contrato inspeccionados.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar en runtime Apps Script y revisar handlers que se invocan directamente.

## Cierre

**TASK-153-USER-ROUTE-CONTEXT-REUSE-001: COMPLETADA** por revisión estática.
