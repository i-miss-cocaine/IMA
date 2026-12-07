# Plan Maestro IMA — Ciclo 4, parte activa 102
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Mantener independiente la notificación interna de la entrega documental respecto del consentimiento/dirección de correo, y permitir que un destinatario habilite correo posteriormente mediante una acción explícita y autorizada.

## Auditoría integrada
`dispatchDocumentDelivery_` lanzaba error antes de llamar a `sendMultiChannelNotification` cuando el canal solicitado incluía correo pero el destinatario no tenía dirección o consentimiento. Esto bloqueaba también la notificación interna de plataforma, aunque son estados/canales independientes. Además, el estado de cola para una notificación sin email se registraba como `Entregado`, confundiendo ausencia de envío con entrega externa.

## Implementación
- El despacho siempre registra la notificación interna si el destinatario y la entrega son válidos.
- Si el canal solicitaba correo pero falta dirección o consentimiento, el email se suprime, se registra el motivo `DELIVERY_RECIPIENT_EMAIL_REQUIRED` o `EMAIL_CONSENT_REQUIRED` en el evento de despacho y el estado de correo queda `NO_SOLICITADO`.
- `sendMultiChannelNotification` usa `NO_SOLICITADO` cuando no hay destinatario de correo; no informa `Entregado` para un efecto que no ocurrió.
- `rearmDepartmentalDocumentEmailRetry_` acepta `NO_SOLICITADO` únicamente dentro del flujo explícito de reintento documental, que vuelve a validar link, documento, hash, versión, destinatario, consentimiento, dirección, permiso y ámbito.
- Se registra `DOCUMENT_EMAIL_RETRY_REARMED_AFTER_OPT_IN` para distinguir el rearme posterior al consentimiento de los reintentos por cancelación o resultado ambiguo.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Canal interno independiente | Falta de consentimiento bloqueaba todo el despacho | Suprimir solo email y registrar plataforma | `dispatchDocumentDelivery_` |
| Estado honesto del correo | Sin email se guardaba Entregado | Usar `NO_SOLICITADO` | `sendMultiChannelNotification` |
| Rearme tras opt-in | Estado no solicitado no era rearmable | Rearme explícito con preflight | `rearmDepartmentalDocumentEmailRetry_` |

## Verificación y límites
- PASS: inspección estática de que falta de consentimiento/dirección no lanza error antes de la notificación interna.
- PASS: inspección estática de que `NO_SOLICITADO` no se interpreta como `Entregado` ni entra al worker automático.
- PASS: inspección estática del rearme explícito y su validación previa.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con usuarios sin consentimiento, con consentimiento posterior y direcciones actualizadas.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar el estado de la bandeja interna y la respuesta deduplicada cuando el correo está `NO_SOLICITADO`, `Cancelado_*` o `Resultado_Desconocido`, asegurando que la interfaz no presente el estado del correo como estado de apertura/recepción documental.
