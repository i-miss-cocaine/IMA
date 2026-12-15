# Plan Maestro IMA — Ciclo 4, parte 166

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-RETENTION-BACKUP-COVERAGE-PREFLIGHT-001  
**Criterio:** TASK-153 / criterio 6 — integridad del respaldo previo a mantenimiento destructivo  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** c438aafdf62a2403e21f9b4d4516f986616c732c
**Commit funcional:** fd8174092eb425eb1226e8c6f38737b8b78ae6fc
**Commit funcional:** fd8174092eb425eb1226e8c6f38737b8b78ae6fc

## Objetivo

Evitar que el mantenimiento destructivo purgue o anonimice datos cuando el respaldo preventivo carece de hojas requeridas o contiene menos filas que las existentes en el origen.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Secure Coding Practices: validar integridad y consistencia de entradas antes de operaciones destructivas; fallar de forma segura ante datos incompletos.
- Google Apps Script Best Practices: leer datos en rangos y minimizar llamadas; la verificación de cobertura se realiza antes del ciclo de modificaciones. https://developers.google.com/apps-script/guides/support/best-practices
- Decisión IMA: una operación de retención no inicia si el backup no cubre las hojas y filas que la política ARCHIVE pretende preservar.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `validatePreMaintenanceBackup_`, `executeDataRetentionPolicyCheck`, `computePreMaintenanceBackupHash_`.

Hallazgos:
1. El validador comprobaba metadata y checksum, pero aceptaba valores de hoja que no fueran matrices.
2. El conteo asignaba cero a una hoja malformada, tratándola como si estuviera vacía.
3. El ejecutor contaba filas del backup, pero no verificaba que estuvieran todas las hojas requeridas ni que el backup tuviera al menos tantas filas como el origen.
4. La política AUDIT_LOGS podía purgar registros antes de llegar a la rama ARCHIVE; la cobertura debe comprobarse antes de cualquier modificación.

## Implementación inmediata

- Rechazar `parsed.sheets` si no es objeto plano o si alguna hoja/fila no es matriz.
- Derivar conteos solo de matrices válidas.
- Antes de ejecutar cualquier política, reunir las hojas requeridas por ARCHIVE legal.
- Comparar cobertura del backup con filas vivas: si faltan hojas con datos o backupRows < liveRows, devolver error sin modificar datos.
- Reutilizar el mismo mapa de hojas de archivo durante la ejecución.

## Criterios de aceptación

1. Backup con hoja no matricial se rechaza.
2. Hoja requerida con datos y ausente del backup bloquea.
3. Backup con menos filas que el origen bloquea.
4. Backup que cubre todas las filas permite ejecución.
5. El bloqueo ocurre antes de purga/anonymización.
6. Lock se libera en finally en rutas de error.

## Revisión estática

- Sintaxis visible: validación de arrays, mapas, filtros y assertions inspeccionados.
- Integridad: cambios limitados al validador y preflight del ejecutor.
- Contratos: códigos de backup y métricas preservados; se añaden errores de cobertura.
- Lógica: backup completo, hoja ausente, fila insuficiente y matriz inválida.
- Concurrencia: verificación bajo ScriptLock, antes de modificaciones; finally libera.
- Seguridad: falla cerrada ante backup parcial; no se ejecuta purga antes de comprobar cobertura.
- Regresión: categorías ARCHIVE y métricas existentes preservadas.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar backup real, tamaños y tiempos.

## Cierre

**TASK-153-USER-RETENTION-BACKUP-COVERAGE-PREFLIGHT-001: COMPLETADA** por revisión estática.
