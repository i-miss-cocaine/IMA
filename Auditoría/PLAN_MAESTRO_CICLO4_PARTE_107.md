# Plan Maestro IMA — Ciclo 4, parte activa 107
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Unificar la detección de enlaces expirados/revocados durante la apertura documental, tanto en el primer lock como en el lock final, para que ambas rutas reconcilien la cola de correo.

## Auditoría integrada
La apertura tenía dos comprobaciones de vigencia separadas. La fase inicial marcaba expiración y retornaba sin cancelar la cola; la fase final sí cancelaba reservas, pero duplicaba lógica y podía omitir estados ya `EXPIRADO`/`REVOCADO`. Esto permitía que una reserva pendiente o desconocida sobreviviera a una apertura que detectaba el estado terminal.

## Implementación
- Ambas fases de `openDepartmentalDocumentDelivery` delegan la vigencia a `expireDepartmentalDocumentDeliveryIfDue_` con `lockHeld:true`, porque ya poseen ScriptLock.
- El helper vuelve a leer la fila bajo el lock, conserva el motivo `REVOCADO`/`EXPIRADO`, registra la expiración si corresponde y cancela la cola incluyendo reservas desconocidas.
- Se elimina la duplicación de escrituras de expiración en la función de apertura.
- La apertura no alcanza `FechaApertura` ni `EstadoAcuse` si el enlace no está activo.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Expiración terminaliza correo en primera fase | Primera fase no cancelaba cola | Helper común bajo lock | Primer guard de apertura |
| Revocación/expiración terminaliza correo en fase final | Lógica duplicada y rutas tempranas sin reconciliación | Helper común bajo lock | Guard final de apertura |
| No registrar apertura de enlace terminal | La apertura retorna antes de escribir FechaApertura | Se conserva orden de guards | Código de apertura |

## Verificación y límites
- PASS: inspección estática de ambos guards y parámetro `lockHeld:true`.
- PASS: inspección estática de retorno previo a FechaApertura/EstadoAcuse.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con expiración/revocación concurrente durante apertura.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar el ciclo de vida del link en reintentos de despacho inicial y rearme, asegurando que expiración no sea sobrescrita por estados pendientes.
