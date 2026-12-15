# Plan Maestro IMA — Ciclo 4, parte 148

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-HEALTH-REPORT-E2E-001  
**Criterio:** TASK-153 / criterio 6 — permiso explícito y scope institucional  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 7f987575fbaf6cf7d1d65bcc3d205c5a5908a4f0
**Commit funcional:** 03b011ef8ff19b14a45a7f224b5a30c18ee5379b

## Objetivo

Cubrir el endpoint institucional `getServiceHealthReport` por el router USER y verificar que tanto la matriz dinámica como el scope institucional se validan antes de leer los logs.

## Investigación comparativa

- Microsoft Entra PIM diferencia los alcances de asignación privilegiada y restringe la consulta/administración según el rol y scope. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure
- OWASP Authorization Cheat Sheet recomienda mínimo privilegio, denegación predeterminada y autorización en cada solicitud. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: las métricas agregadas de logs operativos son de alcance institucional; el permiso de acción sin scope institucional no autoriza consultar el conjunto de LogsSistema.

## Implementación

Se añade `tests/e2e/user-service-health-report-explicit-permission.e2e.test.js`. La suite fuente usa `doPost`, `getServiceHealthReport`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_` y `getDynamicPermissionsForRole` reales. El harness sustituye identidad confiable y servicios Apps Script.

## Criterios de aceptación

1. Administrador con permiso explícito INST-1 y scope institucional recibe métricas agregadas.
2. Permiso explícito con scope departamental devuelve `INSTITUTION_WIDE_SCOPE_REQUIRED`.
3. Ausencia de permiso devuelve `AUTH_PERMISSION_DENIED` antes de leer LogsSistema.
4. Las métricas de total, errores y advertencias reflejan el dataset.
5. El flujo atraviesa `doPost`.

## Revisión estática

- Integridad: solo se añade suite E2E; producción permanece sin cambios.
- Lógica: casos institucional positivo, departamental negativo y permiso ausente.
- Seguridad: identidad del servidor, matriz por institución y scope institucional previo a lectura.
- Concurrencia: handler de solo lectura, sin escrituras ni locks.
- Sintaxis visible: fixture, VM, serialización, strings y assertions inspeccionados.

**STATIC_REVIEW_PASS**: suite fuente inspeccionada.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: ejecución Apps Script/Sheets real.

## Cierre

**TASK-153-USER-HEALTH-REPORT-E2E-001: COMPLETADA** como suite E2E fuente.
