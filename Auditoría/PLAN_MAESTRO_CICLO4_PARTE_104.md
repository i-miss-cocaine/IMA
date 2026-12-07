# Plan Maestro IMA — Ciclo 4, parte activa 104
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Separar en las respuestas de notificaciones y bandeja los estados de notificación interna, lectura, correo, apertura del enlace y acuse formal.

## Auditoría integrada
`getUnifiedNotifications` clasificaba como multi-canal solo los estados `Pendiente_Reintento` y `Entregado`. Los estados incorporados por recuperación (`NO_SOLICITADO`, `Resultado_Desconocido`, `Enviando_Correo`, `Cancelado_*`) se interpretaban con el esquema legado, desplazando título, mensaje, categoría, lectura y fecha. La bandeja de salida exponía estado de correo, apertura y acuse, pero no la lectura/registro de la notificación interna.

## Implementación
- Se añade `isMultiChannelNotificationRow_` para reconocer todos los estados de cola actuales, incluidos terminales.
- `getUnifiedNotifications` usa la detección común y devuelve `estadoNotificacionInterna` y `estadoCorreo` por separado de `leido` y `fechaRegistro`.
- `getDepartmentalOutbox` realiza un join de una pasada por ID, clave de entrega y destinatario; devuelve `notificacionRegistrada`, `notificacionLeida`, `estadoNotificacionInterna` y `estadoCorreoCola`.
- Los campos `fechaApertura` y `estadoAcuse` permanecen independientes; no se infiere apertura ni recepción a partir del correo.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Leer correctamente todos los estados multi-canal | Estados nuevos se parseaban como esquema legado | Detección por estados completos y prefijo Cancelado_ | `isMultiChannelNotificationRow_` |
| Separar notificación interna y correo | Solo se exponía leído/fecha y estado correo no estaba disponible | Campos independientes en unified notifications | `getUnifiedNotifications` |
| Separar lectura, apertura y acuse | Outbox no exponía lectura de notificación | Join seguro por ID/key/recipient | `getDepartmentalOutbox` |

## Verificación y límites
- PASS: inspección estática de clasificación de todos los estados nuevos.
- PASS: inspección estática del join de bandeja y de campos separados.
- PASS: apertura y acuse no se derivan de estado de correo.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de vistas con estados Pendiente, NO_SOLICITADO, Cancelado, Desconocido y Entregado.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar las transiciones de lectura de notificación y apertura documental, garantizando que marcar como leída no actualice fechaApertura ni estadoAcuse.
