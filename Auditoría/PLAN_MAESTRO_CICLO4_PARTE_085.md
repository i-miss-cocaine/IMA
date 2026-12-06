# Plan Maestro IMA — Ciclo 4, parte activa 085
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Separar las compensaciones de archivos Drive de las secciones críticas de dos flujos de corrección documental, conservando bajo ScriptLock las compensaciones de filas/versiones de Sheets.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — liberar el lock tan pronto como finalice la sección crítica; `releaseLock()` permite continuar a ejecuciones que esperan.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — minimizar llamadas a servicios y agrupar operaciones de hojas.
- La API Drive `File.setTrashed(true)` es un efecto de servicio externo a la mutación de filas; su resultado no debe prolongar la exclusión mutua de las escrituras de versión.

## Auditoría integrada
1. submitRequestEvidenceCorrection_ compensaba registros y restauraba filas de evidencias previas dentro del lock (necesario para consistencia local), pero también llamaba rollbackPrivateAttachment_ para mover a papelera los archivos nuevos antes de liberar el lock.
2. submitFormCorrectionRevision hacía la misma operación: rollback de filas/versiones/auditoría y luego `rollbackPrivateAttachment_` antes del finally.
3. rollbackPrivateAttachment_ ejecuta File.setTrashed(true) y, si falla, registra recuperación Drive. Es una llamada Drive que no protege el invariante de versión en Sheets y puede ejecutarse después de liberar ScriptLock.
4. Los dos flujos ya tienen una ruta de éxito que no necesita compensación Drive; el cambio debe limitarse al catch y conservar el error original.

## Implementación
Archivo: backend/user-service/Code.gs.
- submitRequestEvidenceCorrection_: el catch conserva rollbackDocumentEvidence_ y restauración de estados de versiones dentro del lock; guarda failureCode, libera el lock y solo entonces ejecuta rollbackPrivateAttachment_ para archivos temporales.
- submitFormCorrectionRevision: el catch conserva la compensación de la cadena/auditoría y las filas de evidencia bajo lock; guarda el error original, libera el lock y luego ejecuta rollbackPrivateAttachment_ antes de propagar el error.
- El camino de timeout del lock ya ejecutaba rollback Drive sin poseer el lock y permanece igual.
- Se retiró la variable `committed` que quedó sin uso en submitRequestEvidenceCorrection_.
- Se ampliaron los contratos estáticos para comprobar que ambas compensaciones Drive ocurren después de `releaseLock()`; se corrigió el extractor de funciones para delimitar cada función por el siguiente encabezado.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No mantener lock durante operaciones Drive | rollbackPrivateAttachment_ dentro de catch bloqueado | diferir cleanup tras finally | Commit b80a3147290b1c83af6f9eefe71c2c7d9c517062 |
| Mantener rollback local atómico | evidencia y auditoría deben restaurarse antes de liberar | rollback de filas/versiones continúa dentro del lock | Diff b80a3147290b1c83af6f9eefe71c2c7d9c517062 |
| Evitar regresión de lock scope | contrato previo no cubría rollback Drive | dos guardas estáticas de orden lock-release/Drive cleanup | Commit b268d4abbae61db2b90a5bd37498d2b8b3ac374b; extractor corregido en 9d7a776ce40b90d0799f5fc9254b22dcb0177203 |

## Verificación y límites
- PASS estático: en ambos flujos rollbackPrivateAttachment_ queda después de lock.releaseLock().
- PASS estático: rollbackDocumentEvidence_, restauración de estados y compensación de auditoría permanecen dentro de la sección crítica.
- PASS estático: los retornos/errores conservan su forma externa: corrección de evidencias devuelve status error; subsanación de formularios vuelve a propagar el error original.
- NOT RUN: Node CLI, node --check, contratos y E2E, conforme a NDASC 1.12 §2.3 (verificación manual focalizada; no suites automatizadas rutinarias).
- NOT RUN: GitHub Actions; no se ejecutó CI por la política manual vigente.
- BLOCKED: beta manual de Sheets/Drive para forzar fallos de escritura, fallos de trash y reintentos concurrentes.
- PENDIENTE: otras rutas USER de alta/reintento aún pueden compensar Drive dentro de locks; reviewAbsenceJustification sigue incluyendo verificación Drive y UrlFetch bajo lock.
- TASK-153 permanece EN EJECUCIÓN; P47 no cierra el criterio global.

## Siguiente tarea elegible
Auditar los demás callers de rollbackPrivateAttachment_ y mover únicamente sus operaciones Drive posteriores al lock sin alterar idempotencia ni restauración local. Después diseñar reserva durable para reviewAbsenceJustification antes de sacar Drive/UrlFetch de su lock.
