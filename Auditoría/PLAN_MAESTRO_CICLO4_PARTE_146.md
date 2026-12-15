# Plan Maestro IMA — Ciclo 4, parte 146

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-DELEGATIONS-E2E-001  
**Criterio:** TASK-153 / criterio 6 — permisos globales explícitos y aislamiento de datos  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 5eee7d69111a41c6ca82b8e188fe30fb67aecb10
**Commit funcional:** d1b3b3436db04c56375059bebaa63996047410f6

## Objetivo

Cerrar la cobertura de la lectura de delegaciones USER atravesando el router público `doPost`, el handler real `getSecurityDelegations`, la matriz dinámica de permisos y el scope institucional.

## Investigación comparativa

- Microsoft Entra Privileged Identity Management documenta asignaciones de rol con alcance, tipo y duración; las asignaciones expiradas permanecen diferenciadas de las activas y la extensión/renovación requiere el rol autorizado. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure
- Microsoft Entra PIM documenta el ciclo de asignaciones con fecha final, estados expirados y capacidad de renovación restringida a administradores autorizados. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-renew-extend
- OWASP Authorization Cheat Sheet recomienda mínimo privilegio, denegar por defecto y validar permisos en cada solicitud. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: preservar la matriz por institución y el fallback personal ya implementados; validar el comportamiento por router y handler reales sin introducir permisos predeterminados ni ampliar scopes.

## Implementación

Se añade `tests/e2e/user-security-delegations-explicit-permission.e2e.test.js`. La suite fuente usa `doPost`, `getSecurityDelegations`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_` y `getDynamicPermissionsForRole` reales. El harness solo sustituye la identidad verificada, el contexto institucional y los servicios Apps Script.

## Criterios de aceptación

1. Administrador con permiso explícito en INST-1 y scope institucional consulta delegaciones de la institución.
2. Actor sin scope institucional solo consulta delegaciones donde es delegante o delegado.
3. La ausencia de regla explícita deniega antes de leer `DelegacionesSeguridad`.
4. Claims de identidad falsificados en el payload no alteran el actor verificado.
5. La ruta se ejecuta mediante el dispatcher `doPost`, no invocando únicamente el handler.
6. Se conserva el filtro opcional por delegante, delegado y estado.

## Revisión estática

- Archivos/símbolos: `tests/e2e/user-security-delegations-explicit-permission.e2e.test.js`; `doPost`; `getSecurityDelegations`; helpers de identidad, matriz y scope.
- Integridad: solo se añade suite E2E; no se cambia producción ni se altera el contrato del endpoint.
- Lógica: permiso positivo/negativo, scope institucional/personal y actor falsificado.
- Seguridad: gate previo a lectura, matriz con tenant INST-1, scope derivado del servidor y visibilidad limitada al delegante/delegado cuando no es institucional.
- Concurrencia: la suite no simula concurrencia real; la escritura de expiración ya está protegida por la unidad C4-003-P118.
- Sintaxis visible: inspección de strings, expresiones, VM, serialización, asserts y delimitadores.

**STATIC_REVIEW_PASS**: suite fuente y flujo del router inspeccionados.  
**RUNTIME_NOT_RUN**: no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA**: ejecución real en Apps Script/Sheets y validación visual.

## Cierre

**TASK-153-USER-DELEGATIONS-E2E-001: COMPLETADA** como suite E2E fuente. La verificación de runtime/beta queda separada y no bloquea el siguiente endpoint elegible.
