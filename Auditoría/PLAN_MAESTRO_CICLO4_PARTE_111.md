# Plan Maestro IMA — Ciclo 4, parte activa 111
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Auditar la confirmación explícita de recepción, su idempotencia y su vínculo con el documento efectivamente abierto.

## Resultado de auditoría
- `confirmDepartmentalDocumentReceipt` exige `confirmacionExplicita === true`.
- Requiere que exista `FechaApertura`; no permite confirmar una entrega que no fue abierta autenticadamente.
- Obtiene un snapshot externo del documento y compara destinatario, SHA-256, versión y hash de apertura.
- Bajo el lock final revalida institución, usuario destinatario, cuenta activa, existencia de apertura y coincidencia de documento/solicitud/destinatario/hash/versión antes de escribir.
- Registra `FechaConfirmacion`, `SHA256Confirmacion`, `RECIBIDO_CONFIRMADO`, actor y observación.
- Si ya existe `FechaConfirmacion`, devuelve resultado idempotente sin duplicar el evento ni reescribir el acuse.
- La confirmación no cambia `EstadoEnlace` ni reabre el enlace. Puede registrarse después de una expiración/revocación si el usuario sigue activo y ya había abierto el documento; se trata de confirmación histórica, no de nuevo acceso. Esta semántica queda sujeta a validación manual del flujo institucional.

## Implementación
No se requirió cambio funcional en esta iteración. Se añadió un contrato fuente para preservar la confirmación explícita, el snapshot y la idempotencia.

## Verificación y límites
- Revisión estática: contrato de confirmación explícita, apertura previa, hash/versión y retorno idempotente.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de confirmación posterior a expiración/revocación y revisión institucional de la semántica histórica.
- No se declara PASS funcional ni cierre de TASK-153.

## Siguiente tarea elegible
Revisar el cierre de TASK-153 contra todos los criterios originales y preparar la matriz de escenarios manuales pendientes para beta.
