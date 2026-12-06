# Plan Maestro IMA — Ciclo 4, parte activa 083
**Tarea matriz:** C4-002 / TASK-153 · **Criterios relacionados:** 1, 2 y 5 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Corregir el flujo de aprobación de justificaciones que todavía dependen de un adjunto heredado y revisar que la política de advertencia de integridad no convierta fallos de privacidad o validación binaria en evidencia aceptable.

## Investigación comparativa
- Google Apps Script Drive File: https://developers.google.com/apps-script/reference/drive/file — getBlob(), getMimeType(), getSharingAccess() y getName() permiten inspeccionar bytes, tipo y privacidad del archivo; el servicio requiere los permisos Drive correspondientes.
- AWS SaaS Architecture Fundamentals, Tenant Isolation: https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/tenant-isolation.html — la identidad autenticada no basta; la consulta del archivo debe quedar asociada al tenant del recurso.

## Auditoría integrada única
1. getEvidenceSnapshotForDecision_ invocaba getAdministrativeRequestAttachment con _verifiedUserId/_verifiedRole pero sin sessionToken. El endpoint público reconstruye identidad desde token y rechazaba esa llamada interna; la aprobación de adjuntos heredados podía fallar con VERIFIED_IDENTITY_REQUIRED.
2. Reutilizar el endpoint público con un token dentro de la misma operación habría provocado una segunda autenticación dentro del lock, contraria a la reutilización del contexto verificado. Se decidió extraer una verificación interna de bytes que recibe la fila y mapa ya resueltos por el flujo autorizado.
3. El tratamiento anterior de política ADVERTENCIA_VISUAL_REVISOR convertía cualquier error del adjunto en advertencia, incluso archivo público, ausente o binario inválido. Solo deben degradarse a advertencia la ausencia histórica de hash y una discrepancia de hash expresamente admitida por la política.
4. El request y la evidencia se vinculan por solicitud e institución; el nuevo helper vuelve a comprobar InstitutionID y SolicitudID antes de consultar Drive.

## Implementación
Archivo: backend/user-service/Code.gs.
- Se añadió verifyLegacyRequestAttachmentForDecision_ para validar la fila/tenant, extraer el Drive ID, comprobar archivo privado, bytes no vacíos y límite de 10 MB, formato permitido, MIME y metadatos persistidos.
- Cuando existe hash persistido, exige SHA-256, versión, tamaño, MIME y estado válidos; discrepancias se registran con logEvidenceTampering_ y solo se permiten como advertencia bajo ADVERTENCIA_VISUAL_REVISOR.
- getEvidenceSnapshotForDecision_ usa el helper privado y deja de reingresar a getAdministrativeRequestAttachment; no duplica autenticación ni depende de un token inexistente en el contexto interno.
- La política de advertencia ahora solo admite estados explícitamente degradables: LEGACY_UNVERIFIED o EVIDENCE_TAMPERING_DETECTED. Archivo público, ausente, no disponible, binario inválido o metadatos inválidos continúan bloqueados.
- reviewAbsenceJustification pasa la fila y el mapa ya autorizados al verificador interno; no cambia el contrato público.

## Pruebas añadidas/actualizadas
- tests/contracts/user-legacy-evidence-decision.contract.test.js: escenarios de adjunto heredado íntegro, tenant cruzado, archivo público bajo política de advertencia, hash alterado en política estricta, hash alterado con advertencia, binario inválido y ausencia histórica de hash.
- tests/e2e/user-secure-attachments-signatures.e2e.test.js: incluye revalidateSignatureActionAfterLock_, espera dos validaciones para la acción de firma (preflight y post-lock) y agrega carrera de cambio de identidad mientras se espera ScriptLock.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Aprobación de adjunto heredado | Llamada interna sin token fallaba autenticación | Verificación privada con contexto ya autorizado | Commit 9c0bdea8c6fe8cee56b1f33440ea6b968b953594 |
| Privacidad y tenant | La lectura debe confirmar institución y archivo privado | Filtro tenant + Drive PRIVATE + validación binaria | Contrato nuevo y diff |
| Advertencia limitada | Política podía degradar cualquier error a advertencia | Allowlist de estados degradables | Commit 60fdfeeff95750f3d98caf70387f06740710a750 |
| Revalidación post-lock de firma | Test no cargaba helper y esperaba una sola validación | Actualización E2E con carrera de identidad | Commit cd01c6c67394b7a763b0a04a0a0697dc43554e90 |

## Verificación y límites
- PASS estático: la aprobación heredada ya no llama al handler público ni intenta autenticar con un token ausente.
- PASS estático: el helper verifica tenant, privacidad, tamaño, MIME, formato y hash cuando está disponible.
- PASS estático: la política de advertencia no admite errores de acceso ni binarios inválidos.
- PASS estático: los tests nuevos/actualizados cubren los casos positivos, negativos y de cambio de identidad.
- NOT RUN: Node.js CLI, node --check y suites locales. Node v22.16.0 está disponible, pero git clone del repositorio falló por DNS: Could not resolve host: github.com; no se ejecutó código de test.
- NOT RUN: GitHub Actions. No hay archivos .github/workflows en el árbol de esta rama y la consulta de runs push para el SHA 60fdfeeff95750f3d98caf70387f06740710a750 devolvió cero ejecuciones; no existe un dispatch disponible en la integración.
- BLOCKED: beta Apps Script/Sheets/Drive para aprobar adjunto heredado real, políticas institucionales y aislamiento entre instituciones.
- TASK-153 permanece EN EJECUCIÓN; las pruebas locales no se declaran PASS y esta iteración no cierra la tarea matriz.

## Siguiente tarea elegible
Auditar la duración y el alcance de ScriptLock en reviewAbsenceJustification y demás flujos de evidencias: detectar llamadas Drive/interservicio dentro de locks, valorar intercalaciones de decisión/corrección y separar efectos externos de secciones críticas sin perder idempotencia ni consistencia.
