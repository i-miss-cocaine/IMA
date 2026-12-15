# Plan Maestro IMA — Ciclo 4, parte 162

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-RETENTION-MAINTENANCE-AUTH-AND-LOG-COLUMNS-001  
**Criterio:** TASK-153 / criterio 6 — mantenimiento destructivo de retención  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 671b93c1a0d701442cf7f36db8c7c3e9d9d02ea6
**Commit funcional:** df44eb6b09f4ae2d66c7d67decfc1c378bed17e5
**Commit funcional:** df44eb6b09f4ae2d66c7d67decfc1c378bed17e5

## Objetivo

Fortalecer autorización y scope institucional del ejecutor de mantenimiento y corregir el mapeo de columnas usado para purgar bitácoras vencidas, sin debilitar backup, confirmación ni lock.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: validar autorización por solicitud, mínimo privilegio y denegación por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Google Apps Script Lock Service: serializar la sección crítica para evitar que ejecuciones concurrentes alteren el mismo dataset. https://developers.google.com/apps-script/reference/lock
- Google Apps Script Best Practices: minimizar llamadas a servicios y realizar lecturas/escrituras por rangos. https://developers.google.com/apps-script/guides/support/best-practices
- Decisión IMA: mantenimiento destructivo requiere permiso explícito, rol Administrador, scope institucional, confirmación y respaldo verificado antes de cualquier borrado.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `executeDataRetentionPolicyCheck`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `validatePreMaintenanceBackup_`, `getRetentionPoliciesData_`.

Hallazgos:
1. El ejecutor validaba rol e ID verificado, pero no permiso dinámico explícito para la acción ni scope institucional.
2. Confirmación, backup preventivo y ScriptLock sí existían; se conservan.
3. En purga `AUDIT_LOGS`, la fecha se leía de `row[0] || row[1]`; `row[0]` contiene LogID y prevalecía, produciendo fechas inválidas.
4. La severidad se leía de `row[2]` (Service), no de `row[4]` (Severity), por lo que la preservación de CRITICAL/WARN no funcionaba.
5. La lectura de políticas ya fue separada a helper interno `getRetentionPoliciesData_`.

## Implementación inmediata

- Exigir `getVerifiedUserActionContext_(payload,"executeDataRetentionPolicyCheck")`.
- Exigir rol Administrador y `institutionWide === true` antes de validar backup o adquirir lock.
- Mantener confirmación `RUN_RETENTION_MAINTENANCE`, validación de backup y lock de 30s.
- Leer Timestamp desde índice 1 y Severity desde índice 4 de `LogsSistema`.
- Preservar severidades CRITICAL, WARN y WARNING; purgar solo registros vencidos con fecha válida y severidad no preservada.
- Mantener eliminación en orden descendente y auditoría de resultado.

Suite fuente: `tests/e2e/user-retention-maintenance-auth-and-log-columns.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso no valida backup, no adquiere lock ni abre Sheets.
2. Sin scope institucional deniega.
3. Rol distinto de Administrador deniega.
4. Sin confirmación/backup válido no se ejecuta.
5. Timestamp y Severity se leen de las columnas reales.
6. WARN/WARNING/CRITICAL se preservan.
7. Borrado ocurre bajo lock y se libera en finally.
8. Timeout no abre Sheets ni borra.

## Revisión estática

- Sintaxis visible: auth, scope, try/catch, fecha, allowlist de severidad, orden de borrado y assertions inspeccionados.
- Integridad: cambios limitados al handler destructivo; políticas y backup no se alteran.
- Contratos: códigos existentes de confirmación/backup/lock preservados; errores de auth/scope agregados.
- Lógica: logs vencidos INFO/ERROR se purgan; WARN/WARNING/CRITICAL y recientes se conservan.
- Concurrencia: borrado permanece dentro de ScriptLock; finally libera.
- Seguridad: permiso, rol, scope, confirmación y backup preceden al borrado.
- Regresión: categorías y métricas existentes preservadas.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar respaldo, hoja real, índices y ejecución Apps Script.

## Cierre

**TASK-153-USER-RETENTION-MAINTENANCE-AUTH-AND-LOG-COLUMNS-001: COMPLETADA** por revisión estática.
