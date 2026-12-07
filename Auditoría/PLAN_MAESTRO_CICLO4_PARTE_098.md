# Plan Maestro IMA — Ciclo 4, parte activa 098
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Recuperar fallos parciales entre `BandejaNotificaciones` y `EntregasDocumentales` sin volver a ejecutar MailApp ni inferir un envío que no haya sido confirmado en la cola.

## Auditoría integrada
La finalización de correo escribe primero el estado `Entregado` en la cola y después sincroniza `EstadoCorreo=ENVIADO` en la fila documental. Si la segunda escritura falla, la cola ya contiene la evidencia de entrega, pero no existía una reconciliación automática al ejecutar el worker: este omitía todas las filas no pendientes. Además, `syncDepartmentalDocumentEmailRetry_` marcaba la fila documental sin comprobar que la notificación referida existiera, fuera única, perteneciera al mismo destinatario y estuviera efectivamente en estado `Entregado`.

## Implementación
- `syncDepartmentalDocumentEmailRetry_` exige una única fila en `BandejaNotificaciones` con el ID y clave de deduplicación esperados, estado `Entregado` y destinatario igual al de la entrega documental antes de marcar `ENVIADO`.
- `retryFailedNotificationsQueue` detecta filas documentales ya `Entregado` y ejecuta únicamente la reconciliación de estado; no reserva token ni llama MailApp.
- Se incorpora `reconciledCount` a la respuesta/log del worker para distinguir la reparación de estado de los reintentos de correo.
- La sincronización conserva idempotencia: si la fila documental ya está `ENVIADO`, no duplica eventos ni altera el estado.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No reenviar para reparar escritura parcial | La cola entregada se omitía, pero la fila documental podía quedar pendiente | Rama de reconciliación sin MailApp | `retryFailedNotificationsQueue` |
| No confirmar sin evidencia de cola | El sync confiaba en el ID/key recibidos | Verifica unicidad, destinatario y estado Entregado | `syncDepartmentalDocumentEmailRetry_` |
| Recuperación idempotente | Repetir reconciliación podía duplicar eventos | Retorno idempotente para ENVIADO | `syncDepartmentalDocumentEmailRetry_` |

## Verificación y límites
- PASS: revisión estática de que la rama Entregado llama solo al sincronizador y continúa antes de cualquier reserva/envío.
- PASS: revisión estática de los controles de identidad de notificación, deduplicación y estado.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con fallo inducido entre la escritura de la cola y la fila documental.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar el comportamiento de reconciliación cuando la fila documental ya es terminal (revocada, expirada o cancelada) y la cola conserva Entregado, preservando la verdad histórica del correo sin reactivar el enlace ni el trámite.
