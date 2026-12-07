# Plan Maestro IMA — Ciclo 4, parte activa 096
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Alinear las transiciones de correo con el estado del enlace documental y asegurar que las comprobaciones metadata-only bajo ScriptLock no accedan a Drive.

## Auditoría integrada
1. `getIssuedDocumentSnapshot_` ya admite `options.skipDriveVerification` y devuelve metadatos del documento sin abrir Drive.
2. `validateDepartmentalDocumentDeliverySnapshot_` recibía `options`, pero no las transmitía a `getIssuedDocumentSnapshot_`. Los consumidores bajo `reserveLock`, `preflightLock` y `rearmDepartmentalDocumentEmailRetry_` pasaban `skipDriveVerification:true`, pero el helper ignoraba la opción y podía llamar Drive dentro de ScriptLock.
3. `cancelPendingDepartmentalDocumentEmailRetry_` cancelaba estados pendientes y en vuelo, pero no `Resultado_Desconocido`. Una revocación posterior al timeout podía dejar el estado ambiguo sin terminalizar, aunque ya no fuera rearmable.

## Implementación
- `validateDepartmentalDocumentDeliverySnapshot_` propaga `options` a `getIssuedDocumentSnapshot_`; los preflights bajo lock ahora usan la ruta metadata-only y los preflights externos conservan verificación completa de Drive.
- `cancelPendingDepartmentalDocumentEmailRetry_` incluye `Resultado_Desconocido` entre los estados cancelables al revocar el enlace, asigna `Cancelado_Enlace_No_Activo` y limpia el token de reserva.
- El rearme explícito sigue validando enlace activo, documento, hash, versión, consentimiento, destinatario, permiso y ámbito. El worker genérico no procesa estados terminales ni desconocidos.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Drive fuera de ScriptLock | La opción metadata-only no llegaba al lector de documento | Propagar `options` a `getIssuedDocumentSnapshot_` | Diff del validador |
| Revocación invalida toda reserva activa o ambigua | `Resultado_Desconocido` no se cancelaba al revocar | Añadirlo a estados terminales y limpiar token | Diff de `cancelPendingDepartmentalDocumentEmailRetry_` |
| Terminales no se reactivan genéricamente | Worker procesa solo Pendiente_Reintento; rearme es explícito | Se conserva ese límite | Inspección estática del worker/rearme |

## Verificación y límites
- PASS: revisión estática de propagación de `skipDriveVerification`.
- PASS: revisión estática de revocación para estados Pendiente_Reintento, Enviando_Correo y Resultado_Desconocido.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de revocación concurrente y verificación real de llamadas Drive dentro/fuera de locks.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Reconciliar expiración del enlace con la cola de correo cuando la reserva ya está en Resultado_Desconocido, y verificar que el estado documental y el estado de notificación converjan sin reenvío automático.
