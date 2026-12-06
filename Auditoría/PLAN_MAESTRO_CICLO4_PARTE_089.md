# Plan Maestro IMA — Ciclo 4, parte activa 089
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Retirar de ScriptLock la verificación Drive y las llamadas interservicio de reviewAbsenceJustification sin permitir que una corrección de evidencias se intercale entre el snapshot revisado y la decisión canónica.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — releaseLock libera ejecuciones en espera; Google recomienda liberar tan pronto como termina la necesidad de exclusión y ejecutar SpreadsheetApp.flush() antes de liberar cuando hay escrituras pendientes.
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/ — ScriptLock serializa secciones críticas del proyecto; no coordina por sí mismo una transacción distribuida con otro proyecto Apps Script.
- Google Apps Script Quotas: https://developers.google.com/apps-script/guides/services/quotas — los límites de ejecución son cuotas del servicio y pueden variar; la reserva usa TTL para recuperación de ejecuciones interrumpidas y debe validarse con el despliegue beta.

## Auditoría integrada
1. reviewAbsenceJustification mantenía ScriptLock durante verifyEvidenceDocumentRecord_/verifyLegacyRequestAttachmentForDecision_ (DriveApp) y callAcademicAbsenceService_ (UrlFetch), bloqueando mutaciones no relacionadas en el proyecto USER.
2. El ScriptLock USER no es una transacción distribuida con el lock del proyecto ACADEMIC. Liberarlo sin otra protección permitiría que submitRequestEvidenceCorrection_ actualizara versiones entre la verificación y la aprobación canónica.
3. Se necesita una reserva durable por SolicitudID + InstitutionID, creada bajo lock, respetada por correcciones y liberada tras la vinculación final; el token de reserva permite que un proceso no borre la reserva de otro.
4. El servicio ACADEMIC actualiza proyección de estado/sincronización, pero no necesita modificar los nuevos campos de reserva. La huella del request excluye campos de workflow que el servicio canónico actualiza y normaliza arrays JSON para evitar falsos conflictos de formato.

## Implementación
Archivos: backend/user-service/Code.gs; tests/contracts/user-evidence-registration-lock-scope.contract.test.js.
- Se añadieron columnas DecisionReservationID, DecisionReservationActorID, DecisionReservationAt y DecisionReservationAction a la hoja SolicitudesTramites, con TTL de 8 minutos.
- reviewAbsenceJustification ahora crea la reserva bajo ScriptLock, persiste con SpreadsheetApp.flush() y libera el lock antes de sincronizar el registro canónico, verificar bytes/privacidad/hash en Drive y enviar la decisión al servicio ACADEMIC.
- Tras el servicio externo, reacquire ScriptLock, vuelve a leer request y evidencias, compara fingerprints tenant-scoped, vincula la decisión con markEvidenceDecision_ y elimina la reserva antes de liberar.
- Si el servicio externo falla, clearAbsenceReviewReservation_ borra solo cuando coincide el token de operación. Si la ejecución cae o no logra finalizar, la reserva queda temporalmente y puede ser reclamada después del TTL.
- Si la preparación falla después de escribir la reserva pero antes de completar el contexto, el catch limpia el token bajo el lock que ya posee.
- submitRequestEvidenceCorrection_ verifica la reserva antes de subir archivos y vuelve a validarla bajo lock; una reserva activa bloquea la subsanación. Una reserva vencida puede ser reemplazada y se limpian sus columnas al escribir la nueva versión.
- getEvidenceSnapshotForDecision_ acepta recordsOverride para verificar exactamente los registros capturados bajo la reserva, sin releer la hoja en una fase distinta.
- Los fingerprints incluyen campos de identidad, solicitud, adjunto y enlace de evidencia; arrays FechasAfectadasJSON/EvidenciaIDsJSON se normalizan para evitar conflictos por espacios/orden serializado.
- Se valida que las cuatro columnas de reserva sean contiguas antes de escribir/borrar el bloque; esquema inesperado falla cerrado.
- La actualización de la versión de subsanación ejecuta SpreadsheetApp.flush() antes de liberar su lock.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| No mantener lock durante Drive/UrlFetch | verificación y ACADEMIC dentro del lock | reserva durable y dos fases | Commit 9215dc8720a36c4867ac3690119cfd91734df90b |
| Evitar carrera con subsanación | corrección podía cambiar evidencia entre snapshot y decisión | guard preflight + post-lock y token activo | Diff 9215dc...; tests estáticos |
| Evitar borrar reserva ajena | cleanup por error podía borrar una operación posterior | clear condicionado por token exacto | Commit 00c8fa9bbd58e989c8623dc6354029a35e75041d |
| Recuperar tras fallo previo a completar contexto | reserva podría quedar huérfana | catch limpia token parcial mientras conserva lock | Commit 6d5dce87329dac5941ef48acea9ad746636c6852 |
| Persistencia antes de liberar lock | actualización de evidencia sin flush explícito | flush antes de release en corrección | Commit b96c49f37237488256c25343aabc966b2d6c0f46 |
| Evitar regresión | faltaban guards de fases/reserva/flush | contrato estático ampliado a 15 casos | Commit d16bf19c8e8536d45d0c837706d5ae67fe738a49 |

## Verificación y límites
- PASS sintáctico: el archivo Code.gs completo y el contrato se compilaron mediante parser V8 (sin ejecutar el programa).
- PASS estático: reviewAbsenceJustification no contiene DriveApp ni UrlFetchApp; releaseLock ocurre antes de createCanonicalAbsenceJustification, verifyEvidenceDocumentRecord_ y reviewCanonicalAbsenceJustification.
- PASS estático: el lock final vuelve a comprobar token y fingerprints antes de markEvidenceDecision_; la corrección comprueba la reserva dos veces.
- PASS estático: el catch de preparación limpia una reserva parcial con el mismo token antes de liberar el lock.
- NOT RUN: Node CLI, node --check, ejecución de contratos/E2E y GitHub Actions, conforme NDASC 1.12 §2.3 (verificación manual focalizada; no suites rutinarias).
- BLOCKED: beta manual con dos revisores simultáneos, corrección durante revisión, caída entre aprobación ACADEMIC y vinculación USER, timeout del lock final, reserva expirada y metadata corrupta.
- Riesgo operativo controlado: si el lock final no se obtiene después de que ACADEMIC registró la decisión, la respuesta indica decisionRecorded=true y la reserva permanece hasta el TTL; el reintento debe reconciliar mediante la idempotencia canónica.
- Reserva con timestamp inválido falla cerrada como ABSENCE_REVIEW_RESERVATION_INVALID y requiere intervención operativa; no se borra automáticamente un token corrupto.
- TASK-153 permanece EN EJECUCIÓN hasta validación manual beta.

## Siguiente tarea elegible
Auditar el resto de los puntos de ScriptLock del servicio USER para llamadas Drive/UrlFetch y flush ausente; revisar especialmente operaciones de estado genérico que puedan mutar solicitudes de ausencia durante una reserva. Después ejecutar validación manual beta de las intercalaciones P47–P51.
