# Plan Maestro IMA — Ciclo 4, parte activa 105
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Verificar y reforzar la separación entre lectura de notificación interna, apertura autenticada del documento y acuse formal; reconciliar el correo cuando la apertura descubre un enlace expirado.

## Auditoría integrada
- `markNotificationAsRead` actualiza únicamente la columna `Leido` de `BandejaNotificaciones`; no escribe en `EntregasDocumentales`.
- `openDepartmentalDocumentDelivery` registra `FechaApertura` y hash de apertura, y aplica la modalidad institucional de acuse configurada.
- `confirmDepartmentalDocumentReceipt` exige confirmación explícita y registra `FechaConfirmacion`, hash, actor y `RECIBIDO_CONFIRMADO`.
- Al detectar expiración durante apertura, el flujo marcaba el enlace expirado, pero no cancelaba las reservas de correo pendientes/desconocidas.

## Implementación
- La rama de expiración de `openDepartmentalDocumentDelivery` registra `UltimoError=DELIVERY_LINK_EXPIRED` y llama a `cancelPendingDepartmentalDocumentEmailRetry_` bajo el lock que ya protege la apertura.
- Se registra un evento de advertencia si la cola no puede reconciliarse.
- No se cambia la semántica de lectura interna, apertura, hash de apertura, confirmación explícita ni acuse.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Leer notificación no equivale a abrir documento | `markNotificationAsRead` solo actualiza Leido | Se preserva; contrato estático | `markNotificationAsRead` |
| Apertura y acuse separados | Apertura registra fecha/hash; acuse requiere acción explícita | Se preservan ambas rutas | `openDepartmentalDocumentDelivery` / `confirmDepartmentalDocumentReceipt` |
| Expiración terminaliza correo | Apertura expiraba link sin cancelar reservas | Cancelación bajo lock | Rama de expiración de apertura |

## Verificación y límites
- PASS: inspección estática de que marcar leído no accede a campos de entrega documental.
- PASS: inspección estática de apertura/hash y confirmación explícita/acuse.
- PASS: inspección estática de cancelación de reservas al expirar durante apertura.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de apertura, expiración, lectura y acuse.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar la modalidad de acuse automático por lectura y las garantías de consentimiento/advertencia, evitando que una lectura de notificación interna active un acuse documental.
