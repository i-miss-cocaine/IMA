# Plan Maestro IMA — Ciclo 4, parte activa 058
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** `Normas_Desarollo.md` 1.12.

## TASK-153 — reconciliación idempotente de estado de correo y entrega documental

### Investigación funcional y referencia técnica
- Google Apps Script MailApp: https://developers.google.com/apps-script/reference/mail/mail-app — `sendEmail()` devuelve `void`; el código puede registrar que la llamada terminó sin excepción, pero no afirmar entrega en buzón ni lectura por el destinatario. La cuota diaria puede causar excepciones.
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/ — `getScriptLock()` serializa secciones críticas entre ejecuciones del script; `waitLock()` espera hasta timeout y `releaseLock()` libera el bloqueo. El lock protege la actualización local, no vuelve transaccional el servicio externo MailApp.
- Decisión: mantener estados separados para cola interna, aceptación de llamada MailApp y acuse documental; usar la fila de notificación como fuente operativa del estado del correo y reconciliar el registro documental al procesar reintentos idempotentes.

### Hallazgo confirmado
`rearmDepartmentalDocumentEmailRetry_` encontraba la notificación original y retornaba idempotencia para `Entregado`, `Pendiente_Reintento` o `Enviando_Correo`, pero no sincronizaba `EntregasDocumentales.EstadoCorreo`. Si una ejecución previa había actualizado la cola y fallado antes de sincronizar el registro documental, un nuevo reintento podía informar el estado de la cola y dejar el registro documental en `CANCELADO` o en un estado anterior.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Bajo el ScriptLock ya adquirido por `rearmDepartmentalDocumentEmailRetry_`, la rama `Entregado` sincroniza `EstadoCorreo=ENVIADO`, limpia `UltimoError` y registra `DOCUMENT_EMAIL_RETRY_RECONCILED_SENT` si el estado documental estaba desactualizado.
- Las ramas `Pendiente_Reintento` y `Enviando_Correo` sincronizan `EstadoCorreo=PENDIENTE_REINTENTO`, limpian el error anterior y registran `DOCUMENT_EMAIL_RETRY_RECONCILED_PENDING` cuando existe divergencia.
- Si ya coinciden los estados, la operación es idempotente y no añade eventos repetidos.
- No se crea otra notificación ni se vuelve a enviar correo desde esta función. El worker mantiene la responsabilidad de ejecutar el envío pendiente.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Estado documental coherente con cola | Idempotencia retornaba sin sincronizar | Reconciliación en ramas Entregado/Pendiente/Enviando | Commit `9a0f1098851acc0835bc3db5dedd76468caa6b2f` |
| No duplicar eventos | Reintentos repetidos podían volver a registrar el mismo cambio si se añadía sincronización no condicional | Evento solo si el estado documental difiere | Diff del commit |
| No duplicar correo/notificación | Recuperación debía limitarse a sincronización | No se añade fila ni se invoca MailApp | Diff del commit |
| Concurrencia | Reconciliación necesita exclusión mutua | Se reutiliza ScriptLock ya adquirido por el helper | Diff del commit |

### Verificación y límites
- Revisión manual del diff: confirmó que la escritura solo ocurre ante divergencia y dentro del lock existente. Esta revisión no constituye prueba funcional ejecutada.
- **BLOCKED:** escenarios manuales con Spreadsheet institucional, estados de cola reales y worker desplegado no disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- MailApp `sendEmail()` devuelve `void`; `ENVIADO` significa que la llamada terminó sin excepción y fue registrada por la aplicación, no acredita entrega al buzón, lectura ni recepción documental.

### Estado
C4-002 / TASK-153 permanece EN EJECUCIÓN. Pendiente verificación manual beta, criterios globales 3 y 6 de la matriz original, y recuperación de efectos externos parciales.
