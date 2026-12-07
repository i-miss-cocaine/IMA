# Plan Maestro IMA — Ciclo 4, parte activa 108
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Asegurar que los caminos de reintento de despacho inicial y finalización no dejen el estado de correo pendiente cuando el enlace ya expiró o fue revocado.

## Auditoría integrada
`retryDepartmentalDocumentDelivery` para despachos aún no aceptados retornaba `DELIVERY_LINK_EXPIRED` o `DELIVERY_LINK_NOT_ACTIVE` sin reconciliar la cola ni limpiar una reserva existente. `dispatchDocumentDelivery_` tenía lógica propia para estados de enlace terminal y expiración, sin usar el helper común de cancelación de correo. Esto podía dejar una notificación pendiente/desconocida asociada a un enlace no vigente.

## Implementación
- `retryDepartmentalDocumentDelivery` usa `expireDepartmentalDocumentDeliveryIfDue_` cuando el enlace no está activo o expiró; el helper adquiere el lock y cancela reservas pendientes/desconocidas.
- `dispatchDocumentDelivery_` usa el mismo helper con `lockHeld:true` en su fase final, porque ya posee ScriptLock.
- Las rutas terminales retornan el código de revocación/expiración y no avanzan a aceptar el despacho.
- Los estados de apertura y acuse no se modifican.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Reintento no conserva correo pendiente con link expirado | Ruta retry solo retornaba error | Reconciliación bajo lock | `retryDepartmentalDocumentDelivery` |
| Despacho final no sobrescribe terminal | Lógica manual no cancelaba cola | Helper común | `dispatchDocumentDelivery_` |
| No aceptar entrega con link no activo | Estados terminales bloquean despacho | Retorno previo a aceptación | Guard final |

## Verificación y límites
- PASS: inspección estática de uso del helper en retry y finalización.
- PASS: inspección estática de retorno antes de aceptar despacho.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con expiración/revocación durante reintento de despacho.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar los reintentos de correo posteriores a aceptación y rearme para que el estado del enlace/documento se vuelva a validar antes de reactivar una notificación terminal.
