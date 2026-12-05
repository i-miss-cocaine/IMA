# Plan — TASK-153 / F41-08 — Reserva idempotente ACADEMIC

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_RESERVA_IDEMPOTENCIA_C3.078.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Conservar la consulta de caché previa al lock como fast path.
2. Agregar una segunda consulta idempotente inmediatamente después de adquirir ScriptLock en `createAdmissionRequest`.
3. Retornar el resultado cacheado bajo lock cuando otra ejecución haya terminado durante la espera.
4. Mantener creación, persistencia y `saveIdempotentResult` dentro de la misma sección crítica.
5. Crear contrato de concurrencia simulada que compruebe orden de llamadas, no acceso a Sheets al encontrar resultado y liberación del lock.
6. Ejecutar el contrato, la suite completa, `node --check` y `git diff --check` mediante GitHub Actions.
7. Registrar resultado, checkpoint y continuidad. TASK-153 global permanece abierta.

## Criterios de aceptación
- Dos llamadas secuenciales con la misma clave no crean dos solicitudes: la segunda recupera el resultado cacheado.
- En la simulación de carrera, el segundo check ocurre con el lock adquirido.
- El resultado cacheado retorna antes de abrir SpreadsheetApp.
- El lock se libera incluso al retornar desde el segundo check.
- La persistencia de la respuesta idempotente continúa antes de `releaseLock`.
- Sin cambios en claves, TTL, esquema o lógica de negocio.

## Siguiente
Después de cerrar esta unidad, reevaluar los criterios restantes de TASK-153 según Plan Maestro y backlog.


## Resultado ejecutado — C3.078
- PASS: fast path conserva respuesta cacheada sin tomar lock.
- PASS: recheck autoritativo dentro del ScriptLock detecta resultado creado mientras la segunda llamada esperaba.
- PASS: si no hay resultado tras el recheck, la operación continúa dentro de la sección crítica.
- PASS: `saveIdempotentResult` se mantiene antes de liberar el lock.
- PASS: GitHub Actions 47454973120; suite Node `tests/contracts/*.test.js`, syntax checks y diff-check SUCCESS.
- PASS: 4 verificaciones focalizadas V8.
- NOT RUN: beta real Apps Script/Sheets.
- TASK-153 global permanece abierta; siguiente revisión: autorización local de referencias metadata entre ACCOUNTING/ACADEMIC conforme NDASC 1.6 §17.8 y criterios restantes.
