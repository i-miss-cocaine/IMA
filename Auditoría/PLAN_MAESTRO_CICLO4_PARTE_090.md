# Plan Maestro IMA — Ciclo 4, parte activa 090
**Tarea matriz:** C4-002 / TASK-153 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Auditar las rutas restantes de firma y entrega documental que invocaban DriveApp bajo ScriptLock; separar verificación binaria y efectos externos de las mutaciones serializadas sin perder tenant, ownership, idempotencia, versionado ni consistencia de estados.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/lock — los locks coordinan secciones críticas del proyecto; las operaciones de red/Drive no deben prolongar el lock si el estado compartido puede validarse mediante snapshots.
- Google Apps Script Best Practices: https://developers.google.com/apps-script/guides/support/best-practices — reducir llamadas a servicios y minimizar operaciones costosas; el trabajo externo se separa de la sección crítica y se valida de nuevo antes de persistir.
- Google Apps Script Quotas: https://developers.google.com/apps-script/guides/services/quotas — las llamadas de servicio y límites de ejecución son cuotas; las rutas largas deben tolerar timeouts y reintentos sin duplicar efectos.

## Auditoría integrada
1. registerDocumentSignature y createAdvancedSignatureRequest leían Drive y validaban bytes dentro del mismo ScriptLock que comprobaba duplicados y escribía firmas/solicitudes.
2. assertAdvancedSignatureDocumentScope_ también podía leer Drive para documentos laborales; por tanto, mover solo las llamadas visibles no era suficiente. Se añadió skipBinaryRead y un snapshot verificado para el segundo pase sin Drive.
3. generateSignatureAuditCertificate y checkAdvancedSignatureStatus eran lecturas, pero retenían ScriptLock mientras verificaban archivos. No necesitan exclusión global para una lectura; se conserva una fase corta de autenticación y se revalida antes de devolver.
4. registerDepartmentalDocumentDelivery y dispatchDocumentDelivery_ verificaban Drive bajo el lock final. La entrega, apertura y confirmación necesitaban separar verificación de archivo y escritura final con comparación de metadatos.
5. openDepartmentalDocumentDelivery y confirmDepartmentalDocumentReceipt deben volver a comprobar destinatario, institución, vigencia del enlace, versión y hash después de la verificación Drive; de otro modo una revocación o cambio de fila podría intercalarse.
6. updateRequestStatus rechaza Justificación de Ausencia y exige endpoint dedicado; junto con la reserva P51 evita un bypass genérico de la reserva de revisión.

## Implementación
Archivo principal: backend/user-service/Code.gs.
- assertAdvancedSignatureDocumentScope_ acepta skipBinaryRead o verifiedSnapshot; la ruta laboral puede resolver tenant/ownership y validar el fileId sin leer Drive bajo lock.
- verifySignatureSourceFile_ verifica archivo privado, PDF, tamaño <=10 MB, SHA-256 y hace una segunda lectura fuera del lock para confirmar que los bytes no cambiaron.
- registerDocumentSignature y createAdvancedSignatureRequest usan dos locks breves: autenticación/ownership y snapshot; verificación Drive doble fuera; revalidación de identidad, permisos, ownership, versión/hash y escritura final bajo el segundo lock. El flush precede al release; logging queda fuera.
- generateSignatureAuditCertificate y checkAdvancedSignatureStatus conservan un lock corto de autenticación; validan Drive y leen los registros fuera; revalidan identidad antes de devolver el resultado.
- getIssuedDocumentSnapshot_ admite skipDriveVerification para devolver solo metadatos de Sheets; la ruta normal sigue validando Drive privado y SHA-256.
- registerDepartmentalDocumentDelivery hace dos verificaciones Drive fuera del lock y compara snapshot metadata-only bajo lock antes de crear la entrega.
- dispatchDocumentDelivery_ verifica Drive después del envío y antes del lock final; bajo lock compara fileId, solicitud, destinatario, versión y hash con el snapshot y la fila antes de cambiar estado.
- openDepartmentalDocumentDelivery y confirmDepartmentalDocumentReceipt usan dos fases: lectura/permiso bajo lock, Drive fuera, revalidación de identidad/tenant y fila bajo lock final; apertura y acuse son idempotentes y flush se ejecuta mediante writeDocumentDeliveryRow_.
- Se conserva la reserva y el flush de P51 en correcciones de evidencias y se añade flush al writer compartido de entregas.
- getAdministrativeRequestAttachment mantiene locks solo para migración de esquema y captura de filas; Drive se consulta después de liberar el lock.
- submitInstitutionalFormRequest valida bytes de adjuntos temporales antes del lock de mutación; registerDocumentEvidence_ solo consume metadatos de almacenamiento previamente verificados y no vuelve a Drive.
- retryFailedNotificationsQueue, sendMultiChannelNotification y requestPasswordRecovery liberan los locks de reserva/rate-limit antes de MailApp.sendEmail; las actualizaciones finales de cola vuelven a usar lock y token.
- updateRequestStatus conserva la denegación para Justificación de Ausencia; las decisiones de ausencia siguen en reviewAbsenceJustification.
- Excepción deliberada: getOrCreatePrivateAttachmentFolder_ conserva un lock corto alrededor de getRootFolder/getFoldersByName/createFolder y privacidad, porque serializa la creación única de la carpeta privada compartida. No se amplió su alcance.

## Pruebas / contratos
- tests/contracts/user-evidence-registration-lock-scope.contract.test.js: 33 verificaciones estáticas de fases, release antes de Drive/UrlFetch/MailApp, comparación de snapshots, metadata-only, flush, reserva y endpoint genérico.
- tests/e2e/user-secure-attachments-signatures.e2e.test.js: 13 escenarios; actualizados para dos locks, dos lecturas Drive fuera del lock y cambio de identidad entre fases.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Firmas sin Drive bajo lock | registerDocumentSignature/createAdvancedSignatureRequest retenían lock en bytes | dos fases y verifiedSnapshot | Commit 29a8752d81adaac9e5d8c6a0e20cb0b79cf9e484 |
| Auditoría/estado sin Drive bajo lock | funciones read-only retenían lock al verificar archivo | lock corto de autenticación, lectura fuera y revalidación final | Diff Code.gs y contratos P52 |
| Entrega documental sin Drive bajo lock | dispatch/open/confirm verificaban archivo dentro del lock final | snapshot Drive externo + metadata-only + lock final | Commits 7152c6611d8d9fa67054853c45fe300b2c25dcda y 969dc3104be683a512d57350256f632fccc42521 |
| Destinatario no cambia durante despacho | el destinatario podía cambiar entre envío y finalización | comparación recipientId/solicitudId/hash/version | Commit 2b59ec2eaf8016b6f600673f7c78a2d3e8a79265 |
| Notificaciones sin envío bajo lock | MailApp fuera de locks; reserva/estado se valida con lock | contratos de orden | Commit b72132c39627c0a40d507682db2797ee015e8058 |
| Regresión de firma avanzada | el segundo hash se verifica fuera de locks | E2E con dos lecturas y dos fases | Commit 7513e6db38bc3c72ec802f5e4ffe79441b446c7b |

## Verificación y límites
- PASS sintáctico: parser V8 compiló Code.gs, contrato y E2E completos; no ejecutó el código.
- PASS estático: las funciones de firma y entrega revisadas no contienen llamadas directas DriveApp/UrlFetchApp; los helpers de Drive se invocan antes/después de los locks o con skipDriveVerification.
- PASS estático: MailApp.sendEmail ocurre después de liberar locks de rate-limit/reserva/preflight y antes del lock final de estado.
- PASS estático: el lock de carpeta privada está limitado a la creación/verificación del singleton; getAdministrativeRequestAttachment libera locks de esquema antes de Drive.
- NOT RUN: Node CLI, node --check, ejecución de 33 contratos y 13 E2E, GitHub Actions; no se afirma resultado de ejecución.
- BLOCKED: pruebas beta reales con dos sesiones, revocación durante apertura/confirmación, cambios de destinatario durante dispatch, cambio de archivo entre dos lecturas, timeout y recuperación de estados.
- No se encontró workflow bajo .github/workflows en la rama al último inventario; no hay ejecución Actions declarada.
- TASK-153 permanece EN EJECUCIÓN hasta completar beta manual y validación de integraciones.

## Siguiente tarea elegible
Auditar los demás locks y llamadas indirectas de servicios en backend/user-service/Code.gs; revisar el helper getOrCreatePrivateAttachmentFolder_ y verificar si el singleton de carpeta puede resolverse con un ID persistido y una sección crítica todavía más estrecha, sin perder privacidad ni impedir duplicados.
