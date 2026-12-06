# Plan Maestro IMA — Ciclo 4, parte activa 086
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Continuar la reducción de llamadas Drive bajo ScriptLock en flujos USER que crean adjuntos y mutan solicitudes, manteniendo la compensación local de Sheets bajo exclusión mutua.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — la sección protegida debe limitarse al recurso compartido y liberar el lock al terminar.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — minimizar llamadas a servicios y agrupar operaciones de Sheets.
- Drive `File.setTrashed(true)` es una operación de almacenamiento separada de la restauración de filas; no se usa el servicio externo como parte de la sección crítica de compensación local.

## Auditoría integrada
1. submitStudentAbsenceJustification tenía cleanup Drive dentro del lock en conflicto de idempotencia, reintento y catch tras fallo de escritura. Las filas/evidencias sí requieren rollback local serializado; el trash de los adjuntos temporales no.
2. submitAdministrativeRequest llamaba rollbackPrivateAttachment_ desde catch mientras poseía el lock, aunque la compensación del archivo no depende del recurso compartido de Sheets.
3. submitJointFamilyPayment revertía las filas de comprobante/distribución y ejecutaba trash Drive antes de liberar el lock.
4. Los caminos de timeout ejecutaban cleanup sin haber adquirido lock; se conservan.

## Implementación
Archivo: backend/user-service/Code.gs.
- submitStudentAbsenceJustification: los casos de retry/conflicto guardan respuesta y flag de cleanup; el catch conserva rollback de filas de evidencia y difiere cleanup de adjuntos hasta después de submitLock.releaseLock().
- submitAdministrativeRequest: el catch conserva el error original, libera lock y luego retira el archivo temporal antes de propagarlo.
- submitJointFamilyPayment: el catch conserva rollback de filas de distribución/comprobante; retira el archivo solo después de lock.releaseLock().
- Se mantiene el cleanup de timeout fuera del lock porque no se adquirió exclusión.
- tests/contracts/user-evidence-registration-lock-scope.contract.test.js agrega guardas estáticas para estos tres flujos.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No ejecutar Drive bajo lock | cleanup en catch/retry de justificaciones | cleanup diferido y retorno preservado | Commit 928e9a628e73d9cceb39d0625e09f55cfd82ef64 |
| Preservar estado de solicitud | rollback local y error deben conservarse | rollback Sheets bajo lock; cleanup Drive después | Diff del commit 928e9a... |
| No bloquear pagos por trash Drive | compensación de archivo bajo lock financiero | diferir cleanup hasta después de release | Diff del commit 928e9a... |
| Evitar regresiones | faltaban guardas para esos callsites | tres contratos estáticos añadidos | Commit f31daca2446f3c49e8c5924635b86d64977978ec |

## Verificación y límites
- PASS estático: en los tres flujos, el catch ya no llama rollbackPrivateAttachment_ bajo lock; la compensación Drive aparece después de releaseLock().
- PASS estático: rollback de filas/versiones permanece dentro de la sección crítica.
- PASS estático: los caminos de timeout no poseen lock y mantienen cleanup inmediato.
- NOT RUN: Node CLI, node --check, contratos y E2E, conforme a NDASC 1.12 §2.3; no se ejecutan suites rutinarias.
- NOT RUN: GitHub Actions, conforme a verificación manual vigente.
- BLOCKED: pruebas manuales de Apps Script/Sheets/Drive con fallos de escritura y concurrencia real.
- PENDIENTE: registerPhysicalFormReception y submitInstitutionalFormRequest todavía tienen ramas de replay/error que hacen cleanup Drive bajo lock; reviewAbsenceJustification aún mantiene Drive/UrlFetch dentro de ScriptLock.
- TASK-153 continúa EN EJECUCIÓN; P48 es avance parcial.

## Siguiente tarea elegible
Separar el cleanup de Drive y adjuntos temporales de registerPhysicalFormReception y submitInstitutionalFormRequest de sus locks, preservando los retornos idempotentes y la recuperación del borrador.
