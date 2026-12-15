# Plan Maestro IMA — Ciclo 4, parte 149

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-AUDIT-LOG-REPORT-E2E-001  
**Criterio:** TASK-153 / criterio 6 — autorización institucional explícita  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 31a809222a8fe77a1cf6d65f775c99041db7f99a
**Commit funcional:** 82f984e5ac4bff30c9984277f9fc97adc106fee9

## Objetivo

Verificar por el router USER que la lectura paginada de bitácoras requiere permiso dinámico explícito y scope institucional antes de abrir las hojas de auditoría.

## Investigación comparativa

- Microsoft Entra PIM estructura asignaciones por sujeto, rol, scope y duración, y restringe las operaciones administrativas al rol autorizado. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure
- OWASP Authorization Cheat Sheet exige autorización por solicitud, mínimo privilegio y denegación predeterminada. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: las bitácoras consolidadas de eventos y trazabilidad son recursos institucionales; no se permite que un permiso de acción sin scope institucional habilite su lectura.

## Implementación

Se añade `tests/e2e/user-audit-log-report-explicit-permission.e2e.test.js`, que atraviesa `doPost` y usa `getPaginatedAuditLogReport`, `getVerifiedInstitutionWideAuditContext_`, la matriz y el scope reales. Se simulan únicamente identidad confiable y servicios de hojas.

## Criterios de aceptación

1. Administrador con permiso explícito INST-1 y scope institucional recibe eventos y trazabilidad paginados.
2. Permiso explícito con scope departamental devuelve `INSTITUTION_SCOPE_REQUIRED`.
3. Ausencia de permiso devuelve `AUTH_PERMISSION_DENIED` sin leer ninguna bitácora.
4. La paginación y el total se derivan de los datos leídos.
5. El flujo pasa por `doPost`.

## Revisión estática

- Integridad: solo suite E2E nueva; producción no cambia.
- Lógica: permiso positivo, scope insuficiente, ausencia de permiso y agregación de dos fuentes.
- Seguridad: autorización y scope institucional antes de SpreadsheetApp; identidad de servidor.
- Concurrencia: operación de solo lectura, sin estado compartido mutado.
- Sintaxis visible: VM, fixtures, callbacks, JSON y assertions inspeccionados.

**STATIC_REVIEW_PASS**: suite fuente inspeccionada.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: ejecución Apps Script/Sheets real.
## Cierre

**TASK-153-USER-AUDIT-LOG-REPORT-E2E-001: COMPLETADA** como suite E2E fuente.
