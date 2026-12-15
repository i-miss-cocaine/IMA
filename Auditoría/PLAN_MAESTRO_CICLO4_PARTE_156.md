# Plan Maestro IMA — Ciclo 4, parte 156

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-ENTITY-AUDIT-INSTITUTION-SCOPE-001  
**Criterio:** TASK-153 / criterio 6 — scope institucional en historial de entidades  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** c90359f14c79e5533f38165d09a5f9da52204188
**Commit funcional:** 6fa483ba73f87011d396eafb1640c0424e4de35d

## Objetivo

Evitar que usuarios con roles de Dirección o Secretaría y scope solo departamental consulten el historial de cambios de entidades ajenas a su identidad cuando el esquema de auditoría no almacena departamento para filtrar registros.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: validar autorización en cada solicitud, denegar por defecto y comprobar ownership/identificadores del objeto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: aplicar enforcement junto al recurso, verificando actor, acción, objeto y tenant. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Microsoft Entra RBAC best practices: roles y scopes deben limitarse a los recursos necesarios; no asumir alcance institucional a partir del nombre del rol. https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices
- Decisión IMA: el historial actual no contiene columna de departamento; por tanto, las consultas de entidades ajenas requieren scope institucional verificado. Los usuarios conservan acceso a su propio historial.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getEntityAuditHistory`, `recordEntityChangeLog`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgos:
1. El endpoint valida permiso explícito y restringe roles no administrativos a su propio ID.
2. Administrador, Director y Secretaría podían consultar cualquier `entityId` sin comprobar alcance institucional.
3. `HistorialCambiosEntidad` solo almacena tipo/ID de entidad, acción, valores, actor, fecha y correlación; no dispone de departamento para filtrar.
4. Los roles privilegiados con scope departamental podían atravesar el límite de departamento.
5. `parseInt(limit)` no imponía límite superior y aceptaba valores negativos.

## Implementación inmediata

- Calcular `isSelf` una sola vez.
- Mantener consulta propia para cualquier actor autenticado con permiso de acción.
- Para entidad ajena, conservar allowlist de roles y exigir `institutionWide === true`; errores de scope deniegan.
- Limitar respuesta entre 1 y 500 registros.
- No cambiar esquema ni writer `recordEntityChangeLog`.

Suite fuente: `tests/e2e/user-entity-audit-institution-scope.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Director institucional puede consultar historial ajeno.
2. Director departamental no puede consultar historial ajeno y no abre Sheets.
3. Secretaría con scope no verificable deniega antes de leer.
4. Cualquier actor mantiene consulta propia.
5. Rol no autorizado no consulta entidad ajena aunque tenga scope institucional.
6. Límite máximo 500 y orden descendente preservado.

## Revisión estática

- Sintaxis visible: allowlist, booleano isSelf, scope try/catch, clamp y assertions inspeccionados.
- Integridad: cambio limitado al handler; writer y schema intactos.
- Contratos: respuesta `status/data` y estructura histórica preservadas.
- Lógica: actor propio, rol privilegiado, scope institucional, scope departamental, error y límites.
- Concurrencia: lectura pura, sin nuevos locks ni escrituras.
- Seguridad: ownership propio permanece; acceso a entidad ajena requiere permiso + rol + scope institucional.
- Regresión: los filtros por entityType/entityId y orden más reciente primero permanecen.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar matriz real, scope de Dirección/Secretaría y visualización.

## Cierre

**TASK-153-USER-ENTITY-AUDIT-INSTITUTION-SCOPE-001: COMPLETADA** por revisión estática.
