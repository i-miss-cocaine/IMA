# Plan Maestro IMA — Ciclo 4, parte 151

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-SECURITY-EVENT-QUEUE-PAGINATION-001  
**Criterio:** TASK-153 / criterio 6 — acceso institucional a la cola de eventos de seguridad  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** b6bee216192a5925022524c07a46a442ae51a56f
**Commit funcional:** dacffe93987bd070946c5d2ad16029cda569cae2

## Objetivo

Reducir lecturas innecesarias de la cola institucional de eventos de seguridad sin debilitar autorización, aislamiento ni consistencia con escritores concurrentes.

## Investigación comparativa

Consulta: 2026-12-15.

- Google Apps Script Best Practices recomienda minimizar llamadas a servicios externos y limitar lecturas/escrituras a los rangos necesarios; las operaciones por lotes y el procesamiento en memoria reducen latencia y uso de recursos. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script Spreadsheet Range documenta lecturas de rangos rectangulares mediante `getRange(row,column,numRows,numColumns).getValues()`, permitiendo acotar filas recuperadas. https://developers.google.com/apps-script/reference/spreadsheet/range
- OWASP Authorization Cheat Sheet exige autorización por solicitud y denegación predeterminada en recursos protegidos. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: conservar el total de eventos, pero leer únicamente las últimas N filas solicitadas (máximo 200) bajo el mismo ScriptLock compartido con escritores.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getSecurityEventsQueue`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `ensureSecurityEventQueueSheet_`, `dispatchSecurityEvent`, `prepareSecurityEventLocked_`, `activateSecurityEventLocked_`.

Hallazgos:
1. El endpoint ya valida permiso explícito, rol Administrador/Director y scope institucional antes de abrir la hoja.
2. La consulta leía todas las filas de `ColaEventosSeguridad`, aunque la respuesta estaba limitada a 200.
3. `total` se calculaba a partir de la matriz completa; puede preservarse usando `lastRow - 1`.
4. Los escritores usan el mismo ScriptLock; mantener la lectura de `lastRow` y del rango acotado dentro de ese lock evita una ventana de carrera entre conteo y lectura.
5. El bloque `finally` ya garantiza liberar el lock si falla la lectura; se conserva.

## Implementación inmediata

En `getSecurityEventsQueue`:
- Calcular el límite antes de abrir el recurso, con mínimo 1 y máximo 200.
- Bajo el ScriptLock compartido, obtener `lastRow`, derivar el total y leer solo las últimas `limit` filas.
- Mantener orden descendente de más reciente a más antiguo.
- Mantener el total institucional real, aunque solo se lean N filas.
- Conservar gates de permiso/rol/scope antes de SpreadsheetApp y la liberación `finally`.

Suite fuente: `tests/e2e/user-security-event-queue-bounded-read.e2e.test.js`, por router `doPost`.

## Criterios de aceptación

1. La matriz exige permiso explícito antes de abrir la hoja.
2. Solo Administrador/Director institucional puede consultar.
3. Sin scope institucional no se abre la hoja.
4. Una petición de N devuelve las últimas N filas en orden descendente.
5. El límite nunca supera 200.
6. `total` conserva el número total de eventos sin leerlos todos.
7. La lectura de `lastRow` y rango acotado permanece dentro del lock compartido.
8. El lock se libera incluso si `getValues` falla.

## Revisión estática

- Sintaxis visible: inspección de bloques, llamadas, argumentos de rangos, closures y assertions.
- Integridad del diff: solo el cuerpo de `getSecurityEventsQueue` y suite nueva; no se alteran escritores ni schema.
- Contratos: se conservan `status`, `total`, `events` y campos de evento.
- Lógica: límites 1/100/200, menos filas que límite, cola vacía, total separado del número devuelto.
- Concurrencia: `getLastRow` y lectura del rango bajo el mismo ScriptLock que escritores; `finally` libera en éxito/error.
- Seguridad: autorización, rol y scope no se relajan; no hay acceso sin permiso.
- Regresión: orden y campos de evento se mantienen.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar datos y tiempos en Apps Script/Sheets real.

## Cierre

**TASK-153-USER-SECURITY-EVENT-QUEUE-PAGINATION-001: COMPLETADA** por revisión estática.
