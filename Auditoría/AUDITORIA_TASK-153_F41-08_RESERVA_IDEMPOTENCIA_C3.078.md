# Auditoría — TASK-153 / F41-08 — Reserva idempotente ACADEMIC

**Fecha:** 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.077  
**HEAD de entrada:** `dc09976adda2d472c3eae3b35dcaa3697b7959b1`

## 1. Alcance
Revisión del motor idempotente ACADEMIC después de C3.077: `getIdempotencyPayloadSignature`, `checkAndRegisterIdempotencyKey`, `saveIdempotentResult` y sus callers.

## 2. Hallazgo
En ACADEMIC, el único caller encontrado de `checkAndRegisterIdempotencyKey` es `createAdmissionRequest`. Este caller:
1. consulta la caché antes de adquirir ScriptLock;
2. adquiere ScriptLock;
3. comprueba duplicados de negocio y crea/persiste la solicitud;
4. guarda el resultado idempotente con `saveIdempotentResult` antes de liberar el mismo lock.

La escritura de caché está dentro de la sección crítica, pero falta una segunda lectura de la clave después de adquirir el lock. Dos solicitudes concurrentes con la misma clave pueden observar caché vacía en el primer paso; la segunda espera el lock y, al adquirirlo, no vuelve a consultar la clave. Puede intentar procesar otra vez en lugar de devolver el resultado del primer request. La detección de duplicados por identidad/nombre no sustituye la semántica idempotente y no cubre todos los payloads públicos.

## 3. Decisión técnica
Mantener el fast path de caché antes del lock. Inmediatamente después de adquirir ScriptLock, volver a ejecutar `checkAndRegisterIdempotencyKey` con la misma acción y payload. Si el primer request terminó mientras el segundo esperaba, devolver el resultado cacheado y salir por `finally`, liberando el lock. Si el primer request falló sin guardar resultado, continuar con la operación normal. `saveIdempotentResult` permanece dentro de la sección crítica.

No se introduce una segunda reserva CacheService ni un lock adicional: el lock de `createAdmissionRequest` ya serializa el ciclo completo y evita la carrera con una revalidación interna.

## 4. Pruebas requeridas
- Fast path: resultado cacheado previo retorna sin adquirir lock.
- Carrera simulada: primer check vacío, segundo check cacheado bajo lock; no se accede a Sheets ni se crea otra solicitud y el lock se libera.
- Revalidación sin resultado: la función continúa al cuerpo de negocio solo después del segundo check.
- Confirmar que la escritura del resultado permanece antes de liberar lock.

## 5. Límites
No se modifica el esquema de solicitudes, los criterios de duplicado de admisión, las claves de caché ni el TTL. No se afirman pruebas reales de Apps Script/Sheets; se validará la sección crítica con un contrato determinista y Node/GitHub Actions.


## 6. Implementación y verificación — C3.078
- Commit funcional: `5052d38dc39d3b57b5b7652398be865e1d4f4264`; el contrato de concurrencia se alineó en `3f43bb5d430d572160e409e3ecdcf847e1c5dc88`.
- `createAdmissionRequest` conserva el fast path antes del lock y ahora vuelve a consultar la misma clave inmediatamente después de adquirir ScriptLock. El resultado cacheado se devuelve antes de abrir SpreadsheetApp; `saveIdempotentResult` permanece dentro de la sección crítica y precede a `releaseLock`.
- El único caller ACADEMIC del motor idempotente se revalidó. No se cambian TTL, esquema ni reglas de negocio.
- **PASS:** GitHub Actions `Developer Service Registry Contract`, run `47454973120`; el paso `node --test tests/contracts/*.test.js` terminó SUCCESS.
- **PASS:** 16 comprobaciones `node --check` para servicios backend y scripts frontend del workflow.
- **PASS:** `git diff --check HEAD^ HEAD`.
- **PASS:** 4 verificaciones focalizadas V8: fast path sin lock, segundo check dentro del lock, segundo miss continúa al cuerpo de negocio y resultado guardado antes de liberar.
- **NOT RUN:** ejecución real en Apps Script/Sheets y beta funcional.

**Resultado:** unidad C3.078 CERRADA. TASK-153 global permanece ABIERTA.
