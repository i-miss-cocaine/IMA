# Plan Maestro IMA — Ciclo 4, parte 165

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-SESSION-RETENTION-PERIOD-001  
**Criterio:** TASK-153 / criterio 6 — periodo de retención de revocaciones de sesión  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** fc5902edc4cff0f83421167c978a880bf0b5f18e
**Commit funcional:** 90bfdfe2d9ed1f921d0147ef6d4317c9d959f9e4
**Commit funcional:** 90bfdfe2d9ed1f921d0147ef6d4317c9d959f9e4

## Objetivo

Aplicar los días configurados en la política USER_SESSIONS al purgar la bitácora de revocación, sin eliminar evidencia inmediatamente después de expirar la sesión.

## Investigación comparativa

Consulta: 2026-12-15.

- NIST Privacy Framework: conservar datos por el tiempo documentado y necesario, evitando eliminación prematura o retención indefinida. https://www.nist.gov/privacy-framework
- Decisión IMA: el registro de revocación conserva RevokedAt y ExpiresAt; el periodo de retención comienza después de ExpiresAt. Solo se purga cuando ExpiresAt + diasRetencion <= now.

## Auditoría integrada

Archivo: backend/user-service/Code.gs. Esquema real: SessionID, UserID, RevokedAt, ExpiresAt.

Hallazgo: el ejecutor eliminaba el registro en cuanto ExpiresAt <= now, ignorando diasRetencion (por defecto 90 días). Fechas inválidas o ausentes deben preservarse.

## Implementación inmediata

Cambiar el umbral a ExpiresAt + diasRetencion * 86400000 <= nowMs. Mantener filas con fecha inválida/ausente, schema check y borrado descendente bajo ScriptLock.

Suite fuente: tests/e2e/user-retention-session-retention-period.e2e.test.js.

## Criterios de aceptación

1. ExpiresAt más antiguo que 90 días se purga.
2. ExpiresAt de hace 30 días se conserva.
3. ExpiresAt de hace más de 90 días se purga.
4. Fecha inválida o ausente y fecha futura se conservan.
5. Borrado descendente y liberación del lock permanecen.

## Revisión estática

**STATIC_REVIEW_PASS**: esquema, deadline, preservación de fechas inválidas y assertions inspeccionados.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar expiraciones reales y comportamiento de tokens revocados.

## Cierre

**TASK-153-USER-SESSION-RETENTION-PERIOD-001: COMPLETADA** por revisión estática.
