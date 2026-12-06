# Plan Maestro IMA — Ciclo 4, parte activa 057
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — recuperación autorizada de correos cancelados por políticas temporales

### Hallazgo confirmado
Cuando un envío documental había sido aceptado por la bandeja interna pero el correo se cancelaba por consentimiento retirado, dirección cambiada o destinatario temporalmente no válido, `retryDepartmentalDocumentDelivery` devolvía idempotencia solo por `ACEPTADO_POR_PLATAFORMA`. La fila de correo permanecía cancelada y la función no permitía rearmarla si luego se corregía la condición. La cola automática tampoco procesa estados `Cancelado_*`.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se añadió `rearmDepartmentalDocumentEmailRetry_`, ejecutada bajo ScriptLock y con revalidación de identidad, institución, departamento y permiso SHARE.
- Solo permite rearmar si el despacho original fue aceptado, el enlace continúa activo y vigente, el documento emitido conserva solicitud/destinatario/versión/hash, el archivo sigue privado e íntegro, la cuenta está activa, el consentimiento volvió a estar habilitado y existe una dirección actual.
- Localiza la notificación original por NotificacionID y clave idempotente; no crea una nueva notificación interna.
- Si la fila ya está pendiente o enviándose, responde idempotentemente; si ya fue entregada, informa ENVIADO. Si está cancelada y las condiciones volvieron a ser válidas, actualiza destinatario/email, vuelve a `Pendiente_Reintento`, sincroniza el estado documental y registra `DOCUMENT_EMAIL_RETRY_REARMED`.
- `retryDepartmentalDocumentDelivery` ya no retorna idempotencia ciega cuando el despacho está aceptado y el correo no fue enviado; delega a la recuperación controlada.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Verificación |
|---|---|---|---|
| Reintentar correo sin duplicar notificación | Reintento retornaba idempotencia y no rearmaba fila cancelada | Reutiliza NotificacionID y clave idempotente existentes | Revisión manual de búsqueda de fila y ausencia de appendRow |
| Consentimiento vigente | No se podía recuperar tras restaurar consentimiento | Revalidación actual bajo lock | Revisión manual de condición emailConsent |
| Email actualizado | La cola conservaba dirección anterior | Actualiza columna destino con dirección vigente | Revisión manual de actualización de columna 12 |
| Documento y enlace vigentes | Riesgo de rearmar un correo obsoleto | Snapshot helper, enlace y expiración obligatorios | Revisión manual de helper y condiciones |
| Permiso y ámbito | Reintento no tenía rama específica para correo aceptado | Revalidación actor/scope/SHARE bajo lock | Revisión manual de guardas |
| Idempotencia | Ejecuciones simultáneas podían duplicar rearmado | ScriptLock y estados Pendiente/Enviando/Entregado tratados idempotentemente | Revisión manual de estados y lock |

### Verificación y límites
- **PASS — inspección manual del diff:** helper, revalidación, búsqueda de notificación existente y ramas idempotentes revisadas.
- **PASS — revisión manual de caminos:** consentimiento restaurado, dirección cambiada, destinatario reactivado, documento alterado, enlace revocado y cola ya pendiente.
- **BLOCKED — prueba manual desplegada:** requiere usuario/consentimiento/Drive/Sheets institucionales y ejecución de la cola real.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- La función deja el correo en cola; no afirma que MailApp lo haya enviado. El worker de reintentos debe procesar la fila después.

### Commit y estado
- Commit funcional: `9129dc8685d3b1b8b98e25ff45e5e658e4d5c61e`.
- C4-002 / TASK-153 permanece EN EJECUCIÓN; no cerrar hasta verificar el worker y todos los criterios en beta.
