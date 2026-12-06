# Plan Maestro IMA — Ciclo 4, parte activa 053
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — entrega documental departamental: revocación y reintento de correo

### Hallazgo confirmado en código
La cola `retryFailedNotificationsQueue` reservaba el correo con `ScriptLock` y comprobaba consentimiento, dirección y enlace activo antes de la reserva. Sin embargo, después de liberar el lock y antes de `MailApp.sendEmail`, no comprobaba si una revocación concurrente había cancelado la reserva. `revokeDepartmentalDocumentDeliveryLink` revocaba el enlace y registraba el evento, pero no cancelaba los correos pendientes o reservados en `BandejaNotificaciones`.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se añadió `cancelPendingDepartmentalDocumentEmailRetry_`: localiza por clave idempotente `ENTREGA_DOCUMENTAL:<EntregaID>` y cancela filas `Pendiente_Reintento` o `Enviando_Correo`; actualiza fecha y sincroniza el estado documental a `ENLACE_NO_ACTIVO`.
- La revocación invoca la cancelación mientras mantiene el mismo `ScriptLock` que protege el cambio del enlace. Si la sincronización falla, deja evento de advertencia y no revierte la revocación.
- La cola realiza un segundo preflight bajo `ScriptLock`, justo antes del efecto externo. Comprueba identidad de fila, estado reservado, destinatario, consentimiento, dirección vigente, enlace y expiración. Si no pasa, cancela el intento y sincroniza el estado documental; no invoca MailApp.
- `MailApp.sendEmail` permanece fuera del lock. La documentación oficial de Apps Script confirma que LockService serializa secciones críticas y que MailApp es el servicio externo de envío. La revocación que gana antes del preflight impide iniciar el correo; una revocación que ocurre cuando MailApp ya está en ejecución no puede retirar un mensaje ya enviado.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Verificación |
|---|---|---|---|
| Revocación efectiva | La cola podía conservar reserva pendiente tras revocar | Cancelación por clave idempotente dentro del lock de revocación | Revisión manual del flujo revoke → fila pendiente/reservada → estado cancelado |
| No enviar sin enlace activo | No había última comprobación después de reservar | Preflight bajo el mismo lock antes de MailApp | Revisión manual del flujo reserva → revocación concurrente → preflight denegado |
| Consentimiento y destinatario actuales | Se validaban antes de reservar, no inmediatamente antes del envío | Revalidación preflight de consentimiento, email y enlace | Revisión manual de consentimiento revocado, email cambiado, enlace expirado y revocado |
| No duplicar/alterar estados | La finalización comprueba estado reservado y destinatario | Se conserva la protección de finalización; no se mantiene lock durante MailApp | Revisión manual de la rama de finalización y estado cambiado |
| Trazabilidad | La revocación solo registraba el evento del enlace | Se registra advertencia si la sincronización de cola/documento falla | Revisión manual de eventos y resultados de sincronización |

### Verificación y limitaciones
- **PASS — inspección manual de diff:** helper de cancelación, llamada dentro de la sección protegida por lock, preflight antes del envío y llamada externa fuera del lock presentes en el commit funcional.
- **PASS — trazabilidad estática:** estados de cancelación y sincronización documental revisados en el flujo.
- **BLOCKED — ejecución manual en Apps Script real:** no se dispone en esta sesión de despliegue, Spreadsheet institucional, cuentas de destinatario ni MailApp autorizado para ejecutar los escenarios de carrera y envío real.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- **Pendiente beta:** confirmar en entorno desplegado los escenarios de revocación antes del preflight, revocación durante el envío ya iniciado, consentimiento retirado, dirección cambiada, expiración y recuperación tras fallo de MailApp.
- **Límite explícito:** si la revocación ocurre después de que el preflight libera el lock y MailApp ya inició el envío, no existe una API para retirar el correo. La operación se considera iniciada bajo la autorización vigente del preflight; no se afirma cancelación retroactiva.

### Commits y estado
- Commit de norma: `837e96d04f3c8338da4b9811aa4b0b804c9f8bca`.
- Commit funcional: `1013c5f324ef21b31a9171d248cd17fbb9f57aa2`.
- **TASK-153 / C4-002: EN EJECUCIÓN.** No cerrar: quedan la validación manual en Apps Script real y los demás criterios originales de aceptación (registro, despacho, idempotencia/carreras integradas y efectos externos).
- Siguiente acción funcional: continuar C4-002, completar la auditoría focalizada de registro/despacho y cubrir cualquier brecha restante sin repetir lo ya implementado.
