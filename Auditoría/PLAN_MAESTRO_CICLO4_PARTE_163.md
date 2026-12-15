# Plan Maestro IMA — Ciclo 4, parte 163

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-RETENTION-LEGAL-PRESERVE-ACTION-001  
**Criterio:** TASK-153 / criterio 6 — semántica de acciones de retención  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 214621dc3fbe38ec2c60a5f84f7fdaa52551d0bd
**Commit funcional:** 04225ffc52d904e604d34fa2063960d0bd8237d9

## Objetivo

Alinear la acción `PRESERVE_LEGAL` admitida por el editor de políticas con el motor de ejecución, para que una política legal no quede marcada como no soportada ni pueda ejecutarse sin bandera legal.

## Investigación comparativa

Consulta: 2026-12-15.

- NIST Privacy Framework y principios de minimización/retención: los periodos de conservación deben responder a obligaciones y propósitos documentados; una retención legal debe impedir borrado prematuro. https://www.nist.gov/privacy-framework
- OWASP Authorization Cheat Sheet: las operaciones que alteran datos deben validar permisos y condiciones de acceso en el servidor. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: `PRESERVE_LEGAL` significa conservar registros en su ubicación actual; solo es válido con `preservacionLegal=true`. El motor cuenta los registros preservados en sitio y no los borra.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `saveRetentionPolicy`, `executeDataRetentionPolicyCheck`, `getRetentionPoliciesData_`.

Hallazgos:
1. `saveRetentionPolicy` admitía `PRESERVE_LEGAL` en su enum.
2. `executeDataRetentionPolicyCheck` solo manejaba PURGE, ANONYMIZE y ARCHIVE; `PRESERVE_LEGAL` caía en `unsupportedPolicies`.
3. No se exigía `preservacionLegal=true` para la acción `PRESERVE_LEGAL`.
4. Métricas no diferenciaban conservación en sitio de conservación en backup.

## Implementación inmediata

- Exigir `preservacionLegal=true` al guardar una política `PRESERVE_LEGAL`.
- Añadir rama del ejecutor para categorías conocidas: AUDIT_LOGS, USER_SESSIONS, STUDENT_EXPEDIENTS, FINANCIAL_RECORDS e INACTIVE_USERS.
- Contar filas de datos conservadas en sitio con `itemsPreservedInPlace`; no ejecutar borrados ni anonimización.
- Mantener `itemsPreservedInBackup` para la acción ARCHIVE y su respaldo.
- Mantener como unsupported cualquier categoría no reconocida.

Suites fuente: actualización de `tests/e2e/user-retention-maintenance-auth-and-log-columns.e2e.test.js` y `tests/e2e/user-retention-policy-write-auth.e2e.test.js`.

## Criterios de aceptación

1. PRESERVE_LEGAL sin bandera legal se rechaza al guardar.
2. PRESERVE_LEGAL con bandera legal para categoría conocida se ejecuta como conservación en sitio.
3. No se borra ni anonimiza ninguna fila.
4. `itemsPreservedInPlace` refleja el total de filas de datos.
5. `itemsPreservedInBackup` sigue siendo independiente.
6. Categoría desconocida continúa en unsupportedPolicies.

## Revisión estática

- Sintaxis visible: rama condicional, mapa de hojas, getLastRow, métrica y assertions inspeccionados.
- Integridad: cambios limitados al guard de save y al motor de retención; políticas previas no se modifican.
- Contratos: métricas existentes conservadas; se añade `itemsPreservedInPlace`.
- Lógica: bandera legal, cinco categorías, hojas ausentes, conteo y no-borrado.
- Concurrencia: ejecución sigue dentro del ScriptLock del mantenimiento.
- Seguridad: no se permite omitir bandera legal; permiso/scope/backup/confirmación siguen vigentes.
- Regresión: PURGE, ARCHIVE y ANONYMIZE conservan sus ramas.

**STATIC_REVIEW_PASS**: inspección local del cambio y suites fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar políticas reales y cifras de conservación.

## Cierre

**TASK-153-USER-RETENTION-LEGAL-PRESERVE-ACTION-001: COMPLETADA** por revisión estática.
