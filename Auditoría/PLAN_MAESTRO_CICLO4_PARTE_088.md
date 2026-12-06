# Plan Maestro IMA — Ciclo 4, parte activa 088
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Separar el cleanup de adjuntos temporales y archivos Drive de submitInstitutionalFormRequest de la sección crítica, preservando la conversión y recuperación idempotente de borradores.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — mantener exclusión mutua solo durante lectura/mutación de recursos compartidos y liberar antes de operaciones de almacenamiento ajenas a esa sección.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — reducir llamadas a servicios y agrupar operaciones de Sheets.

## Auditoría integrada
1. submitInstitutionalFormRequest tenía dos retornos dentro del lock: DRAFT_CONFLICT al reconciliar un borrador ENVIANDO sin solicitud persistida y replay de borrador ya convertido.
2. En el replay convertido se llamaba rollbackPrivateAttachment_ para archivos de la solicitud duplicada y cleanupFormDraftAttachments_ para archivos temporales del borrador antes de liberar el lock.
3. En el catch, tras compensar solicitud, borrador y registros de evidencia en Sheets, también se ejecutaba rollbackPrivateAttachment_ antes de releaseLock().
4. Las escrituras de estado del borrador y la solicitud deben seguir serializadas; solo se difieren los efectos Drive posteriores.

## Implementación
Archivo: backend/user-service/Code.gs.
- Se añadieron postLockResponse, failure, cleanupAttachmentsAfterLock y tempAttachmentsCleanupReason.
- DRAFT_CONFLICT y replay se guardan como respuestas diferidas y salen del bloque protegido por una señal interna; no continúan a crear una solicitud nueva.
- El catch mantiene rollback de solicitud, recuperación del borrador y rollbackDocumentEvidence_ bajo lock; guarda el error y difiere rollbackPrivateAttachment_.
- Después de releaseLock(), se retiran archivos de adjuntos nuevos y, cuando corresponde, los adjuntos temporales del borrador; luego se devuelve replay/DRAFT_CONFLICT o se propaga el error.
- La ruta de éxito sigue limpiando los adjuntos temporales del borrador después de liberar el lock.
- Se añadió contrato estático para proteger el orden releaseLock→cleanup de Drive y el retorno diferido.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Replay idempotente de borrador | cleanup Drive y return dentro del lock | respuesta almacenada; cleanup después de release | Commit b0e49c024ff3a85db57ee8dcf17b4bae5986cbbe |
| Recuperación de borrador | DRAFT_CONFLICT retornaba antes de limpiar el adjunto nuevo | respuesta diferida y cleanup post-lock | Diff del commit b0e49c... |
| Rollback de envío fallido | trash Drive dentro del catch bloqueado | rollback Sheets bajo lock; trash posterior | Diff del commit b0e49c... |
| Prevención de regresión | falta de guarda sobre cleanup de borrador | contrato estático añadido | Commit 0a7fa0979d527b35d0209888ee61af1bef4f8f70 |

## Verificación y límites
- PASS estático: los dos retornos tempranos quedan diferidos y no ejecutan el resto del flujo de alta.
- PASS estático: catch no llama rollbackPrivateAttachment_ ni cleanupFormDraftAttachments_; ambos quedan después de releaseLock().
- PASS estático: rollback de filas/evidencias y recuperación del estado del borrador permanecen bajo lock.
- PASS estático: siete flujos acumulados (corrección evidencia, corrección formulario, justificación ausencia, solicitud administrativa, pago familiar, recepción física y envío institucional) muestran cleanup Drive fuera del catch protegido.
- NOT RUN: Node CLI, node --check, contratos/E2E y GitHub Actions conforme NDASC 1.12 §2.3.
- BLOCKED: beta manual de conversión/replay de borradores, fallo de escritura, restauración de estado y cleanup de Drive.
- PENDIENTE: reviewAbsenceJustification mantiene verificación Drive y llamada UrlFetch ACADEMIC bajo ScriptLock. Requiere una reserva durable/expirable e idempotencia cross-service antes de liberar el lock.
- TASK-153 continúa EN EJECUCIÓN.

## Siguiente tarea elegible
Diseñar e implementar la reserva de decisión de reviewAbsenceJustification para mover verificación Drive y llamada interservicio fuera de ScriptLock, con exclusión de subsanaciones concurrentes, idempotencia y recuperación ante timeout/crash. No retirar el lock sin ese protocolo.
