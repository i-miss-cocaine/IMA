# Plan Maestro IMA — Ciclo 4, parte activa 087
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Separar la eliminación compensatoria de adjuntos Drive de registerPhysicalFormReception de la sección crítica, conservando replay idempotente y rollback de filas/documentos.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — liberar lock al terminar el trabajo exclusivo; operaciones externas no relacionadas con la mutación protegida se difieren.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — minimizar llamadas a servicios durante operaciones de Sheets.

## Auditoría integrada
1. registerPhysicalFormReception sube/valida archivos antes del lock (correcto), pero si otra ejecución registra la misma IdempotencyKey, elimina los archivos recién cargados y retorna replay dentro del lock.
2. Si ocurre error durante el registro, primero revierte filas de evidencias/documentos y metadata de la solicitud, pero después ejecuta rollbackPrivateAttachment_ antes de liberar el lock.
3. La ruta de replay requiere retornar los IDs del registro existente, no los IDs de los archivos nuevos; el cleanup nuevo debe ocurrir después de liberar el lock y no debe ejecutar el resto del flujo de mutación.

## Implementación
Archivo: backend/user-service/Code.gs.
- Se introdujeron replayResponse, failure y cleanupCreatedAfterLock para controlar el resultado sin retornar antes del finally.
- El replay concurrente prepara la respuesta idempotente y evita ejecutar el flujo de escritura posterior.
- El catch conserva rollback de filas de evidencias, documentos físicos y metadata de la solicitud dentro del lock; solo marca el cleanup Drive para después.
- Después de lock.releaseLock(), se retiran los adjuntos temporales; luego se devuelve error, respuesta replay o éxito normal según corresponda.
- Se agregó una guarda estática para asegurar que replay/rollback limpien Drive después del lock.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Replay idempotente | cleanup Drive antes del return dentro del lock | respuesta almacenada y cleanup posterior al release | Commit 63b3a530848f7ec21aa47c4ad9e9863f03e015e2 |
| Rollback local | filas de evidencia/documento deben revertirse antes de permitir otra mutación | compensación Sheets permanece bajo lock | Diff del commit 63b3a530... |
| No prolongar lock por Drive | trash de archivos nuevos dentro de catch/replay | cleanup después del finally | Commit d4cf4b145c789a46dc68d40a60747b2674aad554 |

## Verificación y límites
- PASS estático: replayResponse evita que el flujo continúe a nuevas escrituras cuando existe replay concurrente.
- PASS estático: el catch no llama rollbackPrivateAttachment_; el cleanup se ejecuta después de releaseLock().
- PASS estático: los caminos de timeout siguen limpiando archivos sin haber adquirido lock.
- NOT RUN: Node CLI, node --check, contratos/E2E y GitHub Actions conforme a NDASC 1.12 §2.3.
- BLOCKED: beta manual para replay concurrente, fallo de escritura parcial y recuperación Drive.
- PENDIENTE: submitInstitutionalFormRequest aún realiza cleanup Drive y limpieza de adjuntos temporales de borrador dentro del lock en replay/error.
- TASK-153 permanece EN EJECUCIÓN.

## Siguiente tarea elegible
Separar rollback Drive y cleanupFormDraftAttachments_ de submitInstitutionalFormRequest, manteniendo la conversión/reconciliación de borradores y sus respuestas idempotentes.
