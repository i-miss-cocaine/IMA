# Plan Maestro IMA — Ciclo 4, parte activa 103
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Asegurar que una respuesta deduplicada represente el estado real del email y que la fila documental no convierta estados cancelados, no solicitados o ambiguos en un falso `PENDIENTE_REINTENTO` ni en `ENVIADO`.

## Auditoría integrada
Cuando `sendMultiChannelNotification` encontraba una notificación existente, devolvía `estadoEntrega` pero no `emailState`, y calculaba `emailSent` condicionándolo a que el request actual trajera email. Si la notificación histórica estaba `Entregado` pero el email actual no estaba disponible, la respuesta ocultaba el envío histórico. Si estaba `NO_SOLICITADO`, `Cancelado_*` o `Resultado_Desconocido`, `dispatchDocumentDelivery_` no tenía el estado de correo y lo convertía por defecto en `PENDIENTE_REINTENTO`.

## Implementación
- La respuesta deduplicada incluye `emailState`, `estadoEntrega`, `internalNotificationCreated` y calcula `emailSent` directamente del estado persistido `Entregado`, sin depender del email del request actual.
- Se incorpora `mapNotificationQueueStateToDocumentEmailState_` para traducir de forma explícita estados de cola a estados documentales.
- `dispatchDocumentDelivery_` utiliza el estado real de la notificación duplicada para conservar `NO_SOLICITADO`, `RESULTADO_DESCONOCIDO`, estados terminales y `ENVIADO` según evidencia.
- No se modifica el estado de entrega interna, apertura ni acuse documental.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Deduplicación conserva estado real | Respuesta no incluía emailState y dependía del request actual | Devolver estado persistido y emailSent histórico | `sendMultiChannelNotification` |
| No falso pendiente | Estados terminales se convertían por default | Mapeo explícito cola → entrega documental | `mapNotificationQueueStateToDocumentEmailState_` |
| No confundir email con acuse | Estado de correo y de recepción son independientes | Solo se actualiza `EstadoCorreo` | `dispatchDocumentDelivery_` |

## Verificación y límites
- PASS: inspección estática de respuesta deduplicada y mapping explícito.
- PASS: inspección estática de que no se cambian estados de apertura/acuse ni despacho.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de reintentos y duplicados con estados terminales.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar el contrato de respuesta de la entrega documental y las vistas de bandeja para distinguir notificación interna, envío de correo, apertura del enlace y acuse formal sin inferencias cruzadas.
