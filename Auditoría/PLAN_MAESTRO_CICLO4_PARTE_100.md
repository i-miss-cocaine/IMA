# Plan Maestro IMA — Ciclo 4, parte activa 100
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Asegurar que la identidad de la persona destinataria sea la misma en la fila documental, la notificación interna, la reserva de correo, la sincronización y el rearme explícito.

## Auditoría integrada
La validación de correo comprobaba el email y consentimiento del destinatario documental, y la sincronización comprobaba que el usuario de la notificación coincidiera con el de la entrega. Sin embargo, la creación inicial, el worker de reintentos y el rearme no comparaban sistemáticamente el propietario de la fila de notificación con `DestinatarioUserID`. Una fila de cola inconsistente podía asociar un email validado a otro propietario interno.

## Implementación
- `sendMultiChannelNotification` rechaza la creación documental si el usuario de la notificación no coincide con el destinatario verificado; repite la comprobación de metadatos bajo lock.
- `retryFailedNotificationsQueue` verifica el propietario de la cola tanto al reservar como en el preflight bajo lock; conserva `targetUser` en el objeto de reserva para comparar antes del envío.
- `rearmDepartmentalDocumentEmailRetry_` rechaza la fila si el propietario de la notificación no coincide con el destinatario de la entrega.
- `mapDepartmentalEmailRetryFailure_` e `isTerminalDepartmentalEmailRetryFailure_` reconocen el mismatch como estado terminal de destinatario inválido.
- La sincronización existente mantiene su verificación de destinatario antes de escribir `ENVIADO`.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Propietario de notificación coincide con entrega | Creación inicial no comparaba userId y recipientUserId | Validación antes y bajo lock | `sendMultiChannelNotification` |
| Worker no envía a propietario inconsistente | Reintento solo comparaba email | Comparación userId en reserva y preflight | `retryFailedNotificationsQueue` |
| Rearme no cambia propietario de notificación | Se actualizaba email sin validar el userId de la fila | Guard de destinatario en rearme | `rearmDepartmentalDocumentEmailRetry_` |
| Estado terminal para mismatch | Código no estaba clasificado expresamente | Mapeo terminal | `mapDepartmentalEmailRetryFailure_` |

## Verificación y límites
- PASS: inspección estática de identidad del destinatario en creación, reserva, preflight y rearme.
- PASS: inspección estática de que los mismatches no alcanzan MailApp ni reactivan la fila.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con datos inconsistentes y cambio de destinatario durante reintento.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar la revocación de consentimiento y cambios de dirección entre el preflight externo, la reserva y el efecto MailApp, incluyendo la imposibilidad de retirar un correo ya aceptado.
