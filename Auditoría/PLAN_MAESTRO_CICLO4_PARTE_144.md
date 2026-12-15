# Plan Maestro IMA — Ciclo 4, parte 144

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-GLOBAL-LEADERBOARD-E2E-001  
**Criterio matriz:** TASK-153 / criterio 6 — permiso global explícito y scope institucional  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 4fbecbc49953e5a496f143ea09b4898ab6947667

## Hallazgo

La rama institucional de `Administrador` en `getInstitutionalDepartmentScope_` devuelve `status: success` e `institutionWide: true`, pero no aporta `authorized`, `userId` ni `institutionId`. El consumidor `getDepartmentScopedUserIds_` exige esos campos y deniega el ranking institucional. Los contratos anteriores sustituían el helper por un stub completo y ocultaban el defecto.

## Investigación

OWASP Authorization Cheat Sheet y Authorization Patterns recomiendan validar permisos por solicitud, denegar por defecto y no confiar en atributos controlados por el cliente:
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html

Decisión: normalizar el scope institucional del Administrador dentro de `getGlobalTop`, sin cambiar el helper compartido.

## Implementación

En `backend/user-service/Code.gs`, si el scope institucional es exitoso e institucional, completar:
- `authorized` a partir del resultado exitoso del helper;
- `userId` desde el actor autenticado;
- `institutionId` desde la configuración institucional.

Se mantiene intacto el scope departamental. La matriz exige permiso explícito true; Global continúa reservado a Desarrollador.

Se añade `tests/e2e/user-global-leaderboard-explicit-permission.e2e.test.js` con router doPost, matriz real, scope real y directorio real.

## Criterios

1. Administrador con permiso explícito INST-1 obtiene ranking institucional.
2. Profesor con permiso explícito obtiene solo ranking departamental.
3. Ausencia de permiso no adquiere lock ni lee Logros.
4. Global no concede a Profesor; sí a Desarrollador con regla explícita.
5. El actor e institución proceden del servidor.

## Revisión

STATIC_REVIEW_PASS: cambio acotado y suite fuente inspeccionada. Lógica: Administrador, Profesor, permiso ausente y Global. Seguridad: matriz explícita, tenant, actor y ownership. Concurrencia: lock solo después del gate.
RUNTIME_NOT_RUN: no ejecutar Node.js/npm/CLI/Codespaces/GitHub Actions conforme NDASC 1.15.
PENDIENTE_BETA: ejecución de la suite y verificación de matriz en Apps Script real.

**TASK-153-RBAC-GLOBAL-LEADERBOARD-E2E-001: COMPLETADA** por revisión estática. El criterio global permanece abierto para otros endpoints.
