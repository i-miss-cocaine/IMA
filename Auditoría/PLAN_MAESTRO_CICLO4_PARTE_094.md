# Plan Maestro IMA — Ciclo 4, parte activa 094
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Evitar que la cola o el envío inicial confirmen como entregado un correo documental cuando el enlace, destinatario, consentimiento, archivo, hash o versión haya cambiado durante la llamada externa a MailApp.

## Auditoría integrada
El envío se reserva bajo ScriptLock, se libera el lock durante MailApp y la finalización compara ID, destinatario, estado y token de reserva. La revocación invalida el token, pero un cambio independiente del documento/archivo o de los metadatos del destinatario durante el efecto externo podía dejar el token intacto. En ese caso la finalización podía marcar Entregado sin volver a validar el snapshot actual.

## Implementación
- Se incorpora `validateDocumentEmailRetryAfterSend_`, que realiza validación completa fuera del lock y compara snapshot y destinatario contra el preflight original.
- `retryFailedNotificationsQueue` y `sendMultiChannelNotification` ejecutan esa comprobación después de MailApp y antes de la finalización.
- Si se detecta un cambio terminal (consentimiento, dirección, enlace, documento, archivo, hash o versión), se registra el estado terminal y se sincroniza el estado documental; no se confirma Entregado.
- Si la validación posterior falla por una causa no clasificada como terminal, se conserva Pendiente_Reintento, se limpia el token y se registra que el envío no pudo confirmarse. No se declara entrega.
- La finalización sigue condicionada al mismo ID de notificación, destinatario, estado Enviando_Correo y token de reserva. Los locks no cubren MailApp ni Drive.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No confirmar una entrega obsoleta | El documento/destinatario podían cambiar durante MailApp sin invalidar el token | Revalidación completa posterior y comparación de snapshot | `validateDocumentEmailRetryAfterSend_` |
| No sobrescribir revocaciones concurrentes | El token se invalida al cancelar una reserva; se debe conservar esa protección | Se mantiene comparación del token antes de finalizar | Condición de finalización en ambos flujos |
| Recuperar errores transitorios sin falso PASS | La comprobación posterior puede no estar disponible temporalmente | Pendiente_Reintento y token vacío; sin confirmar Entregado | Rama de error no terminal |
| Prevenir regresión | Faltaba contrato de orden MailApp → validación posterior | Aserción fuente en contrato de correo | `user-document-delivery-email-retry.contract.test.js` |

## Verificación y límites
- PASS: revisión estática del orden MailApp → validación posterior → finalización.
- PASS: revisión estática de que el estado Entregado solo se asigna cuando la validación posterior es satisfactoria y la reserva sigue vigente.
- PASS: revisión de que MailApp y Drive continúan fuera de ScriptLock.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual de cambio de archivo/destinatario durante envío y revocación concurrente en Apps Script/Sheets/Mail desplegados.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Verificar el protocolo de recuperación de reservas expiradas y la idempotencia ante resultado ambiguo de MailApp (envío aceptado pero finalización fallida), preservando la distinción entre correo realmente enviado y estado no reconciliado.
