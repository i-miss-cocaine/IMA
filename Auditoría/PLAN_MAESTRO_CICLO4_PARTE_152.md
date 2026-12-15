# Plan Maestro IMA — Ciclo 4, parte 152

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-PRIVILEGE-AUDIT-REPORT-BOUNDED-READ-001  
**Criterio:** TASK-153 / criterio 6 — consulta institucional de reportes de privilegios  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 4d2a922e5ff7bddbb0d51b5b8069893894fee9f2
**Commit funcional:** feb5e447ce96cae1a6caaaf45e04602d95bb1893

## Objetivo

Acotar la lectura de informes institucionales de revisión de privilegios a la ventana solicitada y coordinarla con los escritores/revisores que usan ScriptLock.

## Investigación comparativa

Consulta: 2026-12-15.

- Google Apps Script Best Practices recomienda minimizar llamadas a servicios y leer solo los rangos requeridos; los datasets grandes deben procesarse en bloques acotados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script Range permite leer un rectángulo específico con `getRange(row,column,numRows,numColumns).getValues()`. https://developers.google.com/apps-script/reference/spreadsheet/range
- OWASP Authorization Cheat Sheet recomienda validar permisos en cada solicitud y denegar por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: conservar autorización institucional explícita, total histórico, orden descendente y límite máximo 50; proteger el snapshot de filas con el mismo ScriptLock que usa persistencia/revisión.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getPrivilegeAuditReports`, `getPrivilegeAuditReportSheet_`, `getPrivilegeAuditReportHeaders_`, `getPrivilegeAuditReportColumns_`, `persistPrivilegeAuditReport_`, `recordPrivilegeAuditReportReview`.

Hallazgos:
1. El endpoint exige permiso explícito y contexto institucional antes de abrir Sheets.
2. Lee toda la hoja `ReportesRevisionPrivilegios` aunque devuelve como máximo 50 registros.
3. El total puede calcularse de `lastRow - 1` y la ventana más reciente leerse mediante rango acotado.
4. Persistencia y revisión usan ScriptLock; la consulta debe usar el mismo lock para que el conteo y el rango correspondan a un snapshot coherente.
5. `getPrivilegeAuditReportSheet_(ss, false)` añadía la fila de encabezados si encontraba una hoja vacía, produciendo una escritura incidental durante una consulta. El helper debe reservar esa inicialización para llamadas con `createIfMissing === true`.

## Implementación inmediata

- Limitar la consulta a las últimas N filas, con N entre 1 y 50.
- Preservar `total` como cantidad total de reportes, independiente de N.
- Mantener orden más reciente primero y el mapeo completo de campos.
- Mantener lectura de `lastRow` y rango dentro del ScriptLock compartido.
- Devolver error retryable si no se obtiene el lock y liberar siempre en finally.
- Evitar inicializar encabezados al leer una hoja vacía con `createIfMissing === false`; las operaciones de escritura mantienen la inicialización.

Suite fuente: `tests/e2e/user-privilege-audit-reports-bounded-read.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso explícito no abre Sheets ni adquiere lock.
2. Sin scope institucional no abre Sheets ni adquiere lock.
3. Se leen como máximo 50 filas de informes.
4. `total` conserva la cantidad total de filas de datos.
5. Se mantiene orden descendente y estructura de cada reporte.
6. La consulta usa el mismo ScriptLock que persistencia/revisión.
7. Timeout de lock es retryable y no lee.
8. Error de lectura libera el lock.
9. Una hoja vacía consultada con `createIfMissing=false` no se modifica.

## Revisión estática

- Sintaxis visible: bloques, arrays, cierres, rangos, JSON parse y assertions inspeccionados.
- Integridad: cambios limitados al handler de lectura y al helper de esquema compartido; los escritores siguen inicializando encabezados con `true`.
- Contratos: se conservan campos de reporte, `status`, `data` y `total`; el error de lock añade `retryable`.
- Lógica: vacío, 1..50, más de 50, total histórico, errores y permisos.
- Concurrencia: snapshot de conteo/lectura bajo ScriptLock compartido con persistencia y revisión; finally libera en error.
- Seguridad: autorización y scope siguen antes de abrir recurso.
- Regresión: generador, persistencia, revisión y reintento siguen usando helper; creación de encabezado sigue activa para `createIfMissing=true`.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: Apps Script/Sheets real.

## Cierre

**TASK-153-USER-PRIVILEGE-AUDIT-REPORT-BOUNDED-READ-001: COMPLETADA** por revisión estática.
