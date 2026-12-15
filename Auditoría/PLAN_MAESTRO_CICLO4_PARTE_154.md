# Plan Maestro IMA — Ciclo 4, parte 154

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-STRUCTURED-LOGS-INSTITUTION-SCOPE-001  
**Criterio:** TASK-153 / criterio 6 — autorización institucional de logs estructurados  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 925c478b64df4ee28e7ee279e71d9fec6d9880f1
**Commit funcional:** cbe93e575ced87f5f80cbaeb432729446e96512e

## Objetivo

Evitar que un actor con permiso de acción pero solo alcance departamental lea la hoja completa `LogsSistema`, que contiene mensajes y payloads operativos de toda la institución.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: define validación de permisos por solicitud, denegación por defecto y control de acceso a objetos/recurso. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: el enforcement debe comprobar la acción, el recurso y el tenant cerca del recurso protegido; errores de política deben denegar. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Microsoft Entra RBAC best practices: asignar permisos mínimos sobre un scope concreto y evitar roles o scopes más amplios de lo necesario. https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices
- Microsoft Entra least privileged roles: el acceso a audit/sign-in logs se restringe a roles específicos de lectura de reportes y seguridad. https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/delegate-by-task
- Opiniones comunitarias: no se halló muestra específica verificable para este endpoint; no se usa opinión anecdótica como prueba técnica.

**Decisión IMA:** el detalle de `LogsSistema` es institucional. El permiso explícito de acción debe complementarse con scope institucional completo antes de abrir la hoja.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getStructuredLogs`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `getServiceHealthReport`.

Hallazgo:
1. `getStructuredLogs` ya exige permiso dinámico explícito por `getVerifiedUserActionContext_`.
2. No comprueba `institutionWide` y abre `LogsSistema` inmediatamente después del permiso.
3. La hoja contiene registros y payloads de varios módulos; no aplica filtro departamental.
4. `getServiceHealthReport` ya exige scope institucional para la consulta agregada del mismo recurso.
5. Un scope no resoluble debe denegar, no degradarse a acceso por permiso de acción.

## Implementación inmediata

En `getStructuredLogs`, después de verificar permiso y antes de `SpreadsheetApp.openById`:
- Resolver `getInstitutionalDepartmentScope_` con actor autenticado.
- Exigir `status === success` y `institutionWide === true`.
- Si el helper falla o el scope es departamental, responder `INSTITUTION_WIDE_SCOPE_REQUIRED` con `logs: []`.
- Mantener filtros de severidad/fecha, límite de 500, orden y campos existentes.

Suite fuente: `tests/e2e/user-structured-logs-institution-scope.e2e.test.js`, por router `doPost`.

## Criterios de aceptación

1. Sin permiso explícito no se abre `LogsSistema`.
2. Con permiso pero scope departamental no se abre la hoja.
3. Error de resolución de scope deniega de forma cerrada.
4. Administrador con permiso y scope institucional conserva el comportamiento de consulta.
5. La ruta conserva filtros, límite y contrato de respuesta.

## Revisión estática

- Sintaxis visible: try/catch, bloques, condiciones y assertions inspeccionados.
- Integridad: modificación limitada al handler `getStructuredLogs`; filtros y mapeo de filas intactos.
- Contratos: `status`, `logs`, errores y campos de log preservados.
- Lógica: permiso ausente, scope departamental, scope no resoluble y éxito institucional.
- Concurrencia: lectura pura; no añade locks ni escrituras.
- Seguridad: scope institucional se comprueba antes de abrir Sheets; fallo cerrado.
- Regresión: se mantiene el filtro por severidad/fecha y el límite 500.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: comprobar roles/matriz y vista real en Apps Script.

## Cierre

**TASK-153-USER-STRUCTURED-LOGS-INSTITUTION-SCOPE-001: COMPLETADA** por revisión estática.
