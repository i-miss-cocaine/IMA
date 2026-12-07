# Plan Maestro IMA — Ciclo 4, parte activa 106
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Auditar que la modalidad de acuse automático no se active por lectura de notificación interna y que permanezca limitada a la apertura autenticada del documento según configuración institucional.

## Resultado de auditoría
- `getDocumentDeliveryReceiptMode_` usa configuración específica de la institución, requiere una coincidencia única, respeta estado activo cuando existe columna de estado y solo acepta `EXPLICITO_CLIC_CONFIRMACION` o `AUTOMATICO_POR_LECTURA`.
- El modo por defecto es `EXPLICITO_CLIC_CONFIRMACION`.
- `openDepartmentalDocumentDelivery` es el único flujo que aplica el modo al registrar apertura; en modo automático escribe `RECIBIDO_AUTOMATICO_POR_LECTURA` y registra advertencia expresa de que no equivale a firma/acuse legal avanzado.
- `markNotificationAsRead` solo actualiza la columna `Leido`; no consulta configuración de acuse ni escribe apertura/acuse.
- `confirmDepartmentalDocumentReceipt` exige `confirmacionExplicita === true` y registra `RECIBIDO_CONFIRMADO`.

## Implementación
No se requirió cambio funcional: la auditoría no encontró una ruta que convierta la lectura de la notificación interna en apertura o acuse documental. Se añade un contrato fuente para preservar esta separación.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Acción | Evidencia |
|---|---|---|---|
| Acuse automático no deriva de lectura de notificación | Mark-read solo actualiza Leido | Se preserva; contrato fuente | `markNotificationAsRead` |
| Modo automático por institución | Configuración única y validada | Se preserva; contrato fuente | `getDocumentDeliveryReceiptMode_` |
| Acuse explícito exige acción | Confirmación requiere booleano explícito | Se preserva; contrato fuente | `confirmDepartmentalDocumentReceipt` |
| Advertencia legal | El modo automático incluye advertencia | Se preserva; contrato fuente | Evento/retorno de apertura |

## Verificación y límites
- PASS: inspección estática de la configuración institucional y modo por defecto.
- PASS: inspección estática de separación entre lectura, apertura y confirmación.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual para comprobar configuración institucional y trazabilidad real.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar la integridad de la apertura frente a cambios de enlace y destinatario durante el preflight externo y la escritura final, manteniendo el hash y la versión de apertura.
