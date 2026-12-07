# Plan Maestro IMA — Ciclo 4, parte activa 099
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Alcance
Reconciliar el estado de correo cuando la cola ya confirma `Entregado`, incluso si el enlace documental se revocó o expiró después, sin reactivar el enlace ni alterar el estado de acceso.

## Auditoría integrada
La reconciliación de la cola entregada puede ocurrir después de que el enlace pase a `REVOCADO` o `EXPIRADO`. La evidencia de cola `Entregado` solo se alcanza después de finalizar la reserva bajo ScriptLock; una revocación concurrente anterior habría invalidado el token y evitado esa confirmación. Por tanto, la reconciliación debe conservar la verdad histórica del correo enviado, pero no puede restablecer el enlace ni cambiar su vigencia.

## Implementación
- `syncDepartmentalDocumentEmailRetry_` conserva la validación de notificación única, clave, destinatario y estado `Entregado`.
- Al sincronizar, identifica el estado actual del enlace y registra `DOCUMENT_EMAIL_RECONCILED_SENT_AFTER_LINK_TERMINAL` si está revocado o expirado.
- Solo modifica `EstadoCorreo`, `UltimoError` e historial de eventos; no modifica `EstadoEnlace`, fecha de expiración, fecha de revocación ni actor revocador.
- La operación sigue siendo idempotente cuando `EstadoCorreo` ya es `ENVIADO`.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Mantener verdad histórica de correo enviado | La reconciliación puede ocurrir después de revocación/expiración | Evento explícito de correo enviado después del estado terminal | `syncDepartmentalDocumentEmailRetry_` |
| No reactivar acceso | La sincronización no debe tocar el estado del enlace | Mutación limitada a estado de correo e historial | Inspección estática del helper |
| Idempotencia | La fila ya enviada no debe duplicar eventos | Retorno idempotente preservado | `EstadoCorreo === ENVIADO` |

## Verificación y límites
- PASS: inspección estática de que el helper no asigna `EstadoEnlace` ni fechas/actores de revocación.
- PASS: inspección estática de evento diferenciado cuando el enlace ya es terminal.
- NOT RUN: Node CLI, `node --check`, suites automatizadas y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual con revocación/expiración después del envío y fallo de sincronización entre hojas.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar la reconciliación de estados terminales de consentimiento/destinatario y el rearme explícito, garantizando que una nueva autorización no restaure versiones documentales obsoletas ni permisos revocados.
