# Plan Maestro IMA — Ciclo 4, parte activa 101
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Reducir la ventana entre la última comprobación de documento/destinatario y el efecto MailApp, manteniendo MailApp y Drive fuera de ScriptLock y liberando la reserva si el preflight final falla.

## Auditoría integrada
La cola realizaba una validación Drive completa antes de adquirir el lock y una comparación metadata-only dentro del lock. Después de liberar el lock, MailApp se ejecutaba inmediatamente. Aunque el postflight impedía confirmar una entrega obsoleta, el destinatario o documento podían cambiar después de la comparación bajo lock y antes del efecto externo. La llamada externa no puede hacerse atómica con Sheets sin mantener un lock prohibido durante MailApp.

## Implementación
- Se renombra el helper a `validateDocumentEmailRetrySnapshot_` porque se usa tanto antes como después del envío.
- Ambos caminos (envío inicial y reintento) hacen una validación completa adicional fuera de ScriptLock, inmediatamente antes de MailApp, comparando snapshot y destinatario contra el preflight reservado.
- Se incorpora `settleNotificationReservationAfterPreflightFailure_`: bajo lock comprueba ID, propietario, email, estado y token; libera el token y devuelve la fila a pendiente si el fallo es transitorio, o la mueve a estado terminal si el fallo es de política/documento.
- Si la reserva cambió, no se modifica la fila. Si la validación final falla, MailApp no se llama.
- Se conserva la validación posterior al envío para no confirmar Entregado cuando el estado cambió durante el efecto externo.
- El límite residual queda explícito: un cambio ocurrido después de la validación final y una vez iniciada la llamada MailApp no puede retirar un mensaje ya aceptado por el proveedor; el postflight evita confirmar el estado obsoleto.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Preflight lo más cercano posible al efecto externo | La última validación completa precedía al lock | Revalidación completa después de liberar lock y antes de MailApp | `validateDocumentEmailRetrySnapshot_` |
| No mantener lock en Drive/Mail | El efecto externo debe quedar fuera de sección crítica | Validación final fuera de lock; MailApp fuera de lock | Orden de llamadas en ambos flujos |
| Liberar reserva si preflight falla | Sin ruta común de asentamiento previo al envío | Helper CAS por ID/owner/email/token | `settleNotificationReservationAfterPreflightFailure_` |
| No confirmar cambios ocurridos durante MailApp | La llamada externa puede durar más que el preflight | Postflight preservado | Condición de finalización P56 |

## Verificación y límites
- PASS: inspección estática del orden reserva → lock release → preflight completo → MailApp → postflight → finalización.
- PASS: inspección estática de que el helper de asentamiento valida token y no ejecuta MailApp/Drive.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con cambio de consentimiento/dirección justo antes y durante MailApp.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Revisar la coherencia de las notificaciones internas frente a los estados terminales de correo, evitando que una deduplicación antigua informe éxito o estado de entrega incorrecto después de cancelaciones y reintentos explícitos.
