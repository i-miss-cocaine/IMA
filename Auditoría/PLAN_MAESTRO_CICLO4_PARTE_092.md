# Plan Maestro IMA — Ciclo 4, parte activa 092
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Completar la auditoría de llamadas indirectas a Drive/Mail en el servicio USER: evitar limpieza de archivos temporales y notificaciones dentro de ScriptLock, conservando compare-and-swap, idempotencia, recuperación y consistencia de filas.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock.html — releaseLock permite continuar a ejecuciones en espera; la documentación recomienda liberar tan pronto como termina la sección exclusiva y ejecutar SpreadsheetApp.flush() antes de liberar cuando hay escrituras pendientes.
- Google Apps Script File: https://developers.google.com/apps-script/reference/drive/file.html — setTrashed(true) modifica el estado del archivo en Drive y requiere el scope Drive; se ejecuta fuera de los locks de estado cuando el archivo ya no está referenciado.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — minimizar llamadas a servicios y agrupar operaciones; las llamadas de Drive/Mail no deben alargar una sección crítica que solo necesita serializar cambios de Sheets.

## Auditoría integrada
1. saveFormDraftSubmission llamaba cleanupFormDraftAttachments_ dentro de ScriptLock en expiración, replay idempotente, conflicto CAS, reemplazo y rollback. purgeExpiredFormDrafts_ también ejecutaba DriveApp.setTrashed mientras el guardado mantenía el lock.
2. discardFormDraft marcaba el borrador como descartado y borraba adjuntos antes de liberar el lock.
3. createInstitutionalAnnouncement enviaba sendMultiChannelNotification dentro del lock después de guardar la fila; la notificación puede realizar MailApp/otros canales y no forma parte de la mutación atómica de la hoja.
4. Los demás envíos observados ya ocurrían después de liberar lock: submitAuthorizationRequest, requestPasswordRecovery, retryFailedNotificationsQueue y sendMultiChannelNotification. Los rollbacks de submitJointFamilyPayment/submitAdministrativeRequest ocurren solo si el lock no se obtuvo o después de liberarlo.

## Implementación
Archivo: backend/user-service/Code.gs.
- purgeExpiredFormDrafts_ acepta deferredCleanup; marca expiración y versionado bajo lock, y encola referencias de archivos para limpieza posterior.
- saveFormDraftSubmission reúne expiraciones, adjuntos creados que deben revertirse, replay/conflicto y adjuntos reemplazados en una cola local; SpreadsheetApp.flush y releaseLock ocurren antes de cleanupFormDraftAttachments_. La limpieza se ejecuta en finally incluso ante retornos tempranos.
- discardFormDraft persiste estado/version/fecha y hace flush bajo lock; cleanupFormDraftAttachments_ se ejecuta en finally después de releaseLock.
- createInstitutionalAnnouncement persiste y hace flush dentro del lock; construye payload de notificación y registro, libera el lock y luego ejecuta sendMultiChannelNotification/logStructuredEvent.
- Se conservan las ramas de rollback de subida que ocurren antes de adquirir lock (timeout) o después de liberarlo (fallo de persistencia).
- No se altera el contrato CAS de versionEdicion, las claves idempotentes, la unicidad de borrador activo ni la lista de adjuntos conservados.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Limpieza Drive fuera de lock al guardar borrador | purge/rollback/reemplazo limpiaban antes del release | cola diferida en finally | Commit 14ffec19535634d6209c01a95a12389bb79738a2 |
| Descartar borrador sin Drive bajo lock | cleanupFormDraftAttachments_ dentro de sección crítica | estado/flush/release y cleanup después | Commit 59aac7f099e6e06bad610b626acb1889f86f004b |
| Notificación fuera de lock | createInstitutionalAnnouncement enviaba antes de release | payload diferido y envío después | Commit ef98410c857381309c9461466ef526f19933362d |
| Prevención de regresión | faltaban contratos de orden de cleanup/notificación | contratos estáticos ampliados | Commit 3a0c2fbfbea869a01101a6ae7efc2eede6e3d658 y cc9d9383a7a30fa7cedc6998907a03435dff74a7 |

## Verificación y límites
- PASS sintáctico: parser V8 compiló Code.gs, contrato USER, E2E de firmas y contrato de borradores.
- PASS estático: cleanupFormDraftAttachments_ queda después de releaseLock en saveFormDraftSubmission/discardFormDraft; sendMultiChannelNotification queda después de releaseLock en createInstitutionalAnnouncement.
- PASS estático: el purgado de expirados recibe deferredCleanup; el writer ejecuta flush antes de release; rollback de adjuntos en timeout/fallo queda fuera de lock.
- Contratos conservados: 45 en user-evidence-registration-lock-scope.contract.test.js, 13 E2E de firmas y 8 de borradores; NOT RUN.
- NOT RUN: Node CLI, node --check, ejecución de contratos/E2E y GitHub Actions, conforme NDASC 1.12 §2.3 (método ordinario manual focalizado; no suites rutinarias).
- BLOCKED: beta manual de dos pestañas guardando el mismo borrador, expiración concurrente, descarte mientras otra pestaña consulta, notificación durante actualización y fallo de limpieza Drive con cola de recuperación.
- Las rutas directas restantes detectadas por análisis estático son: getOrCreatePrivateAttachmentFolder_ (Drive solo en inicialización/reparación serializada), getAdministrativeRequestAttachment (Drive después de locks de esquema), submitInstitutionalFormRequest (verificación antes del lock y cleanup posterior), requestPasswordRecovery/retryFailedNotificationsQueue/sendMultiChannelNotification (Mail después de locks).
- TASK-153 permanece EN EJECUCIÓN hasta beta manual.

## Siguiente tarea elegible
Auditar los flujos de recuperación de adjuntos y notificaciones para asegurar que los tokens de reserva, estados terminales y colas de recuperación no puedan confirmar una operación cuyo archivo o destinatario haya cambiado; priorizar rollback y reintentos idempotentes.
