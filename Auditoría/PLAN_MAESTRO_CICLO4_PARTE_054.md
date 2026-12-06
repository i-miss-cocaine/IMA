# Plan Maestro IMA — Ciclo 4, parte activa 054
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — preflight del envío inicial de correo y reserva de notificación

### Hallazgo confirmado
Después de crear una fila en `BandejaNotificaciones`, `sendMultiChannelNotification` llamaba directamente a `MailApp.sendEmail` sin reservar el estado `Enviando_Correo`, sin revalidar consentimiento/destinatario/enlace y sin comprobar si una revocación había cancelado la fila. La cancelación añadida en C4-002-P08 no era suficiente si el emisor ignoraba el estado actualizado. Además, un canal de correo podía continuar con una dirección vacía.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- `sendMultiChannelNotification` valida el enlace, consentimiento y dirección para entregas documentales bajo ScriptLock antes de crear la notificación.
- Tras registrar la fila pendiente, vuelve a adquirir el lock, comprueba ID/estado/destinatario de la fila, revalida la política documental y reserva `Enviando_Correo` con marca temporal.
- MailApp se ejecuta fuera del lock. La finalización vuelve a adquirir el lock y solo modifica la fila si ID, estado reservado y destinatario siguen coincidiendo. Si revocación u otro cambio alteró la reserva, no sobrescribe el estado cancelado y registra advertencia.
- La respuesta incluye `emailState`; `dispatchDocumentDelivery_` conserva el estado real (consentimiento revocado, dirección cambiada, enlace no activo, pendiente o enviado) en `EntregasDocumentales.EstadoCorreo`.
- Se rechaza explícitamente el canal de correo si el destinatario no tiene dirección registrada (`DELIVERY_RECIPIENT_EMAIL_REQUIRED`).

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Verificación |
|---|---|---|---|
| No enviar después de revocación previa al inicio | El envío inicial ignoraba la cancelación de la fila | Reserva y revalidación bajo el mismo ScriptLock usado por revocación | Revisión manual de secuencia alta → reserva → revoke → preflight |
| Consentimiento/destinatario vigentes | Se comprobaban antes de encolar, no al reservar el efecto externo | Segunda validación de consentimiento, email, enlace y expiración | Revisión manual de ramas de denegación |
| No mantener lock durante MailApp | Envío externo debía permanecer fuera de sección crítica | Lock de reserva, MailApp fuera y lock de finalización | Revisión manual de apertura/cierre de los tres tramos |
| No sobrescribir cancelación | El envío escribía Entregado sin verificar la reserva actual | Finalización condicional por ID/estado/email | Revisión manual de rama MAIL_RESERVATION_CHANGED |
| Canal correo utilizable | Email vacío podía aparentar canal habilitado | Error explícito si falta dirección | Revisión manual de preflight de destinatario |

### Verificación y límites
- **PASS — inspección manual del diff:** reserva, preflight, llamada externa fuera del lock, finalización condicional y propagación de emailState revisados.
- **PASS — revisión manual de ramas:** consentimiento revocado, dirección cambiada, enlace inactivo/expirado, correo sin dirección, fallo MailApp y cambio de reserva.
- **BLOCKED — prueba manual desplegada:** Apps Script, Spreadsheet institucional, usuario con correo/consentimiento y MailApp real no están disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- **Límite:** una revocación posterior a que el envío externo haya comenzado no puede retirar un correo ya aceptado por MailApp. La finalización no revierte la revocación ni reescribe la fila cancelada.

### Commit y estado
- Commit funcional: `2415e8682b6356fc9f11c3ea4b4fecfa35bdfdf9`.
- Corrección adicional de email vacío: `c7117a70eab982a82c8b07165cac96ea88844374`.
- C4-002 / TASK-153 permanece EN EJECUCIÓN. No cerrar hasta validar los efectos externos en beta y completar todos los criterios de registro, despacho, idempotencia, concurrencia y recuperación.
