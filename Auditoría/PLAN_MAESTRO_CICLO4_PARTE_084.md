# Plan Maestro IMA — Ciclo 4, parte activa 084
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance de esta iteración
Reducir la sección crítica de registro de evidencias sin retirar la serialización de versiones ni debilitar privacidad/integridad. Requisitos originales conservados: aislamiento institucional, integridad de bytes, versiones inmutables tras decisión, idempotencia y ScriptLock para mutaciones concurrentes; las llamadas externas no deben quedar dentro de la sección crítica cuando puedan separarse con seguridad.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — exclusión mutua para secciones críticas; liberar tan pronto como deje de necesitarse; flush antes de release cuando existan escrituras Spreadsheet pendientes.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — minimizar llamadas a servicios y agrupar lecturas/escrituras de Sheets.
- Límite de la comparación: LockService es una primitiva de concurrencia de plataforma, no un producto funcional comparable; reseñas de usuarios no son evidencia pertinente para decidir la semántica del lock.

## Auditoría integrada
1. registerDocumentEvidence_ verificaba mediante DriveApp el archivo subido (getFileById/getBlob/hash/MIME/privacidad) después de que varios callers ya habían adquirido ScriptLock. La comprobación repetía el trabajo hecho por createPrivateRequestAttachmentWithIntegrity_, que crea el archivo privado y verifica bytes, SHA-256, MIME, tamaño y privacidad antes de que el caller tome el lock.
2. La relectura de Drive dentro de registerDocumentEvidence_ prolongaba la sección crítica que debe proteger la asignación de versión, la jubilación de versiones previas y el append de la nueva evidencia.
3. registerDocumentEvidence_ releía SolicitudesTramites para obtener el estado dentro del caso de versionado, aunque ya había capturado una única fila coincidente por SolicitudID + InstitutionID.
4. reviewAbsenceJustification todavía mantiene su ScriptLock mientras verifica evidencias en Drive y ejecuta callAcademicAbsenceService_ (UrlFetch). No se elimina ese lock en esta iteración: el servicio ACADEMIC mantiene su propia transición/lock y la liberación prematura sin una reserva durable compartida podría permitir una subsanación concurrente entre snapshot y aprobación.
5. submitRequestEvidenceCorrection_ y submitFormCorrectionRevision_ todavía ejecutan rollbackPrivateAttachment_ (Drive) dentro de algunos catch bajo lock. Queda como siguiente subalcance para separar la compensación externa sin perder el rollback local.

## Implementación
Archivo: backend/user-service/Code.gs.
- createPrivateRequestAttachmentWithIntegrity_ ahora devuelve `storageIntegrityVerified: true` únicamente después de comprobar bytes almacenados contra fuente, SHA-256, tamaño, MIME y privacidad; también conserva el nombre original para no llamar Drive desde el registro.
- registerDocumentEvidence_ exige el marcador interno y metadatos consistentes (SHA-256, tamaño máximo 10 MiB y MIME) antes de mutar versiones. Ya no llama DriveApp ni lee blobs; conserva las comprobaciones tenant/solicitud, inmutabilidad de versión aprobada, estado de subsanación y escritura de versión.
- El estado de solicitud para la regla de versionado se reutiliza desde la fila ya filtrada por institución, eliminando una segunda lectura de la misma hoja.
- Los seis callsites actuales de registerDocumentEvidence_ son rutas internas que construyen el objeto de adjunto mediante createPrivateRequestAttachmentWithIntegrity_ antes de entrar a la sección de mutación.
- Se agregó un contrato estático focalizado que protege el marcador de verificación y la ausencia de llamadas Drive dentro de registerDocumentEvidence_.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Verificar bytes/privacidad antes de registrar | Verificación Drive redundante dentro del lock | Verificación en helper de almacenamiento pre-lock y marcador interno | Commit f13ee12e7b981273f231c3141395523973b18d24 |
| Serializar versiones y no retirar versión válida por upload inválido | Mutación de flags depende de verificación previa | Mantener toda mutación de versión/append bajo caller lock; metadata ya verificada | Commit 9e0ef7c94492273edf0c0a103ead610185f963b6 |
| Prevenir regresión del alcance crítico | Contrato no protegía la ausencia de Drive en registro | Nuevo contrato estático focalizado | Commit 1ab07d105d6209d9582c66f8f910b9c350dff69e |

## Verificación y límites
- PASS estático: el diff de producción se limita al helper de almacenamiento y registerDocumentEvidence_.
- PASS estático: registerDocumentEvidence_ no contiene DriveApp, getBlob, getSharingAccess ni isTrashed; conserva el append y las mutaciones de versión.
- PASS estático: el helper de almacenamiento establece el marcador solo después de validar hash, tamaño, MIME y privacidad.
- PASS estático: los seis callsites actuales son internos y preparan adjuntos mediante el helper verificado antes de llamar al registro.
- NOT RUN: Node.js CLI, node --check, contratos y E2E. NDASC 1.12 §2.3 establece verificación manual focalizada y no suites automatizadas rutinarias.
- NOT RUN: GitHub Actions; no se ejecutó CI por la misma política de verificación manual.
- BLOCKED: verificación funcional manual en Apps Script/Sheets/Drive y carrera real entre upload y corrección/aprobación; no hay entorno beta conectado desde esta sesión.
- PENDIENTE: reviewAbsenceJustification mantiene Drive/UrlFetch dentro de ScriptLock; se requiere diseño de reserva/idempotencia y recuperación antes de mover esas operaciones fuera del lock. También falta diferir rollback Drive de catch bajo lock.
- TASK-153 permanece EN EJECUCIÓN; P46 es un avance parcial, no un cierre del criterio global.

## Siguiente tarea elegible
Separar las compensaciones externas Drive de submitRequestEvidenceCorrection_ y submitFormCorrectionRevision_ después de liberar ScriptLock, y diseñar la reserva durable/idempotente que permita mover verificación Drive y llamada ACADEMIC de reviewAbsenceJustification fuera del lock sin abrir una carrera con subsanación concurrente.
