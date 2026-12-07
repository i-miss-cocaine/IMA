# Plan Maestro IMA — Ciclo 4, parte activa 097
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Converger los estados del enlace y de la cola de correo ante expiración/revocación, incluyendo reservas con resultado desconocido, y evitar llamadas Drive dentro de ScriptLock durante las comprobaciones metadata-only.

## Auditoría integrada
- La validación detectaba enlace expirado y escribía `EXPIRADO`, pero no siempre cancelaba la fila de notificación; las reservas `Resultado_Desconocido` podían quedar sin terminalizar al expirar el enlace.
- La cancelación por revocación ahora contempla estados desconocidos, pero el flujo de expiración necesitaba la misma convergencia bajo lock.
- El helper `getIssuedDocumentSnapshot_` admite `skipDriveVerification`; los consumidores que lo invocan bajo lock deben declarar explícitamente `lockHeld:true` para que la expiración se resuelva sin adquirir un lock anidado.

## Implementación
- Se incorpora `expireDepartmentalDocumentDeliveryIfDue_`: serializa la revisión de estado/expiración; si el enlace está revocado, expirado o inactivo, cancela la cola y limpia tokens. Si el enlace vence, registra evento y actualiza el estado bajo el mismo lock.
- `validateDepartmentalDocumentDeliverySnapshot_` utiliza el helper cuando el enlace no está activo o venció; propaga el error terminal después de reconciliar la cola.
- Se propaga `options` a `getIssuedDocumentSnapshot_` y se marca `lockHeld:true` en consumidores que ya poseen ScriptLock, manteniendo `skipDriveVerification:true` en esas rutas.
- Los preflights externos conservan verificación completa de Drive fuera del lock.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Expiración no deja reservas activas/desconocidas | La validación expiraba el enlace sin cancelar la cola | Reconciliación bajo lock y cancelación de desconocidos | `expireDepartmentalDocumentDeliveryIfDue_` |
| Revocación terminaliza reservas | Se había incluido Resultado_Desconocido en cancelación; se unifica con expiración | Cancelación por estado inactivo | `cancelPendingDepartmentalDocumentEmailRetry_` |
| Drive fuera de ScriptLock | Opciones skipDriveVerification no se aplicaban consistentemente | Propagación de options y lockHeld explícito | `validateDepartmentalDocumentDeliverySnapshot_` y consumidores |

## Verificación y límites
- PASS: inspección estática de adquisición/liberación condicional del lock y de la reconciliación de cola.
- PASS: inspección estática de las rutas metadata-only bajo locks y verificación Drive fuera de ellos.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de expiración/revocación concurrente en Apps Script/Sheets/Drive/Mail.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar el estado del correo en la fila documental frente al estado de la notificación durante reintentos, expiración y rearme, especialmente el orden de escritura y la recuperación de fallos parciales entre ambas hojas.
