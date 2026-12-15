# Plan Maestro IMA — Ciclo 4, parte 155

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-TRACEABILITY-LOGS-INSTITUTION-SCOPE-001  
**Criterio:** TASK-153 / criterio 6 — acceso institucional a bitácora de trazabilidad  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** a3388511943658a2939b1029929f97c72ebe837f
**Commit funcional:** 0de01284c5106ae263917fb1f36cd52036fd98ee

## Objetivo

Asegurar que la consulta de trazabilidad exige permiso explícito y scope institucional, limita el tamaño de respuesta y no crea una hoja durante una consulta de lectura.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: autorización por solicitud, denegación por defecto y control de acceso en el servidor. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: el enforcement debe comprobar acción, recurso y tenant en el servicio que protege los datos. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Google Apps Script Best Practices: minimizar lecturas/escrituras y llamadas a servicios; una consulta no debe hacer escrituras incidentales. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script Sheet API: `getSheetByName` permite comprobar la existencia de una hoja sin crearla. https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet
- Decisión IMA: proteger la bitácora institucional con autorización dentro del handler además del router; clamp de salida 1..200; una lectura ausente devuelve lista vacía sin inicializar estructura.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getTraceabilityCorrelationLogs`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `getOrCreateSheet`.

Hallazgos:
1. La ruta está registrada en `doPost`, pero el handler no repetía la verificación de identidad/permisos ni el scope institucional.
2. El handler consultaba `BitacoraTrazabilidad` mediante `getOrCreateSheet`, generando una mutación en un endpoint de lectura si la hoja faltaba.
3. `parseInt(limit)||100` no acotaba valores negativos ni límites excesivos; `slice(-(-N))` podía devolver casi toda la colección.
4. Los filtros por correlationId, status y service, el total filtrado y el orden descendente deben conservarse.

## Implementación inmediata

- Verificar `getVerifiedUserActionContext_(payload,"getTraceabilityCorrelationLogs")`.
- Exigir `institutionWide === true` antes de abrir Sheets.
- Denegar si falla la resolución de scope.
- Reemplazar `getOrCreateSheet` por `getSheetByName`; hoja ausente => éxito vacío sin mutación.
- Normalizar el límite entre 1 y 200 (default 100).
- Mantener filtros, conteo total y orden descendente.

Suite fuente: `tests/e2e/user-traceability-logs-institution-scope.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso no abre Sheets.
2. Con permiso pero scope departamental no abre Sheets.
3. Error de scope deniega de forma cerrada.
4. Administrador institucional consulta datos y filtros existentes.
5. Límite negativo => 1; límite mayor => 200.
6. Total filtrado no se reduce al límite de respuesta.
7. Hoja ausente no se crea y devuelve resultado vacío.

## Revisión estática

- Sintaxis visible: handler, destructuring, filtros, map, slice y assertions inspeccionados.
- Integridad: cambio limitado al handler; no se toca la bitácora ni su esquema.
- Contratos: se conservan `status`, `totalEncontrados`, `registros` y campos de cada registro; se agregan errores seguros.
- Lógica: filtros combinados, límites negativos/excesivos, hoja ausente, permisos y scope.
- Concurrencia: lectura pura; no se añade lock ni escritura.
- Seguridad: autorización y scope preceden a SpreadsheetApp; helper de creación eliminado del camino de lectura.
- Regresión: filtros correlationId/status/service y orden latest-first preservados.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: Apps Script/Sheets real.

## Cierre

**TASK-153-USER-TRACEABILITY-LOGS-INSTITUTION-SCOPE-001: COMPLETADA** por revisión estática.
