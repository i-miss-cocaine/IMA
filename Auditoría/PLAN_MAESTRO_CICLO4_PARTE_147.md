# Plan Maestro IMA — Ciclo 4, parte 147

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-NOTIFICATION-AUDIT-E2E-001  
**Criterio:** TASK-153 / criterio 6 — permisos globales explícitos y scope institucional  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** cf1c66f1fafc050d0a5c3e3c4c711133d1bcfba8
**Commit funcional:** e72d1421cc2c765de835a01b98ceee57295d3d95

## Objetivo

Cubrir por router USER la lectura institucional de la auditoría de notificaciones, demostrando que el permiso dinámico explícito y el scope institucional preceden a cualquier lectura de datos.

## Investigación comparativa

- Microsoft Entra PIM modela asignaciones privilegiadas con alcance explícito y estados de asignación; la administración y consulta de privilegios se restringen a roles autorizados. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure
- OWASP Authorization Cheat Sheet exige mínimo privilegio, denegación predeterminada y validación de permisos en cada solicitud. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: los logs completos de notificaciones son institucionales; no se deben devolver a un actor que solo tenga alcance departamental, aunque su matriz permita la acción. Se comprueba el rechazo antes de abrir la hoja.

## Implementación

Se añade `tests/e2e/user-notification-audit-explicit-permission.e2e.test.js`, que usa el router `doPost`, el handler `getNotificationAuditLogs`, la matriz dinámica y el helper de scope reales. El harness sustituye únicamente identidad confiable y servicios Apps Script.

## Criterios de aceptación

1. Administrador con permiso explícito INST-1 y scope institucional consulta logs institucionales.
2. Permiso explícito con scope solo departamental devuelve `INSTITUTION_WIDE_SCOPE_REQUIRED`.
3. Ausencia de permiso devuelve `AUTH_PERMISSION_DENIED` antes de leer `BandejaNotificaciones`.
4. La respuesta conserva el orden descendente y el límite existente de 300 registros.
5. La ruta se ejecuta a través de `doPost`.

## Revisión estática

- Archivos/símbolos: suite E2E, `doPost`, `getNotificationAuditLogs`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `getDynamicPermissionsForRole`.
- Integridad: solo se añade test fuente; producción no cambia.
- Lógica: éxito institucional, denegación departamental y denegación por falta de permiso.
- Seguridad: permiso dinámico por tenant y scope institucional antes de leer notificaciones.
- Concurrencia: handler de solo lectura; no introduce escritura ni lock.
- Sintaxis visible: inspección de fixture, VM, callbacks, JSON y asserts.

**STATIC_REVIEW_PASS**: suite fuente inspeccionada.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: runtime y Apps Script/Sheets real.

## Cierre

**TASK-153-USER-NOTIFICATION-AUDIT-E2E-001: COMPLETADA** como suite E2E fuente. El runtime/beta queda como evidencia separada.
