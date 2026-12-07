# Plan Maestro IMA — Ciclo 4, parte activa 110
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Evitar que la apertura documental retorne éxito idempotente si el enlace fue revocado o expiró entre la primera comprobación y el lock final.

## Auditoría integrada
En `openDepartmentalDocumentDelivery`, el primer lock comprobaba estado/expiración antes de la apertura idempotente. Sin embargo, en el lock final, la comprobación `FechaApertura` ocurría antes de revalidar `EstadoEnlace`. Si la entrega ya estaba abierta y el enlace se revocaba entre ambos locks, la segunda fase podía retornar `success/idempotent` sin ejecutar el guard final de enlace.

## Implementación
- Se mueve el retorno idempotente de la fase final después del guard de estado/expiración del enlace.
- Si el enlace se revocó/expiró durante la ventana entre locks, se ejecuta `expireDepartmentalDocumentDeliveryIfDue_`, se reconcilia la cola y se devuelve error terminal.
- Si el enlace continúa activo, la apertura previa se devuelve idempotentemente como antes.
- No se modifica la fecha/hash de apertura ni el acuse en el camino idempotente.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No dar acceso idempotente tras revocación | El final lock retornaba antes de validar enlace | Reordenar guard final antes de idempotencia | `openDepartmentalDocumentDelivery` |
| Reconciliar cola al detectar enlace terminal | La ruta idempotente podía omitir helper | Helper de expiración/revocación previo al retorno | `finalLinkCheck` |
| Preservar apertura histórica | Reordenamiento no debe duplicar FechaApertura | Retorno idempotente permanece sin escrituras | Guard idempotente |

## Verificación y límites
- Revisión estática: orden del guard final de enlace antes del retorno idempotente.
- Revisión estática: helper de expiración/revocación conserva cancelación de reservas.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con revocación entre los dos locks de apertura.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar idempotencia de confirmación de acuse frente a revocación/expiración y cambios de versión entre los dos locks.
