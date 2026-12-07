# Plan Maestro IMA — Ciclo 4, parte activa 095
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Evitar reenvíos automáticos cuando una reserva de correo queda en `Enviando_Correo` más allá del timeout y no existe evidencia de si MailApp aceptó el mensaje. Permitir recuperación documental solo mediante una acción explícita y autorizada.

## Auditoría integrada
La cola trataba una reserva vencida como recuperable y generaba un token nuevo para volver a enviar. El timeout no demuestra que el envío anterior no ocurrió: la ejecución pudo terminar después de que MailApp aceptara el mensaje y antes de persistir la finalización. Reenviar automáticamente podía duplicar el correo. MailApp no proporciona una clave de idempotencia ni una consulta fiable de aceptación por identificador de operación; el resultado no puede inferirse.

## Implementación
- `retryFailedNotificationsQueue`: una reserva `Enviando_Correo` vencida pasa a `Resultado_Desconocido`, se limpia el token y no se vuelve a enviar en esa ejecución ni en ejecuciones automáticas posteriores.
- Para entregas documentales, el estado de correo pasa a `RESULTADO_DESCONOCIDO` y se registra el motivo. La bandeja conserva la identidad de la notificación.
- `rearmDepartmentalDocumentEmailRetry_`: permite rearmar una fila `Resultado_Desconocido` únicamente mediante el flujo explícito `retryDepartmentalDocumentDelivery`, que vuelve a validar documento, hash, versión, enlace, consentimiento, destinatario, permiso y ámbito antes de ponerla pendiente.
- Se registra un evento distinto `DOCUMENT_EMAIL_RETRY_REARMED_AFTER_UNKNOWN_RESULT` para distinguir el reenvío explícito de una recuperación de cancelación ordinaria.
- No se afirma entrega ni fallo del correo anterior; se conserva la incertidumbre para trazabilidad.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Evitar duplicados tras resultado externo ambiguo | Reserva vencida se reenviaba automáticamente | Estado `Resultado_Desconocido` y sin auto-retry | `retryFailedNotificationsQueue` |
| Recuperación autorizada | El reintento documental no aceptaba el estado ambiguo | Rearme explícito con preflight completo | `rearmDepartmentalDocumentEmailRetry_` / `retryDepartmentalDocumentDelivery` |
| Trazabilidad | No se distinguía resultado desconocido de cancelación | Evento dedicado y estado de correo | `MAIL_RESERVATION_STALE_RESULT_UNKNOWN` y `DOCUMENT_EMAIL_RETRY_REARMED_AFTER_UNKNOWN_RESULT` |

## Verificación y límites
- PASS: revisión estática de que la rama stale termina antes de generar un nuevo token o llamar MailApp.
- PASS: revisión estática de que el rearme documental requiere el flujo explícito ya protegido por SHARE, ámbito y preflight.
- PASS: el estado desconocido no se interpreta como Entregado ni como fallo confirmado.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: prueba manual de fallo de ejecución después de MailApp y rearme explícito en beta Apps Script/Sheets/Mail.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar la consistencia entre la reserva de notificación y la fila de entrega documental durante revocación, expiración y rearme explícito; comprobar que los estados terminales no se puedan revertir desde consumidores genéricos.
