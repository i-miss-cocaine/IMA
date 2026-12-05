# Plan de implementación — TASK-153 criterio 5 — USER attachments and signature ownership C3.087

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_USER_ATTACHMENTS_SIGNATURE_C3.087.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `7812f3b22cee629c425df76da72a02cc52c50a0c`

## Objetivo

Completar el recorrido público E2E de adjuntos y firmas USER, y corregir la doble autenticación de los handlers de firma conforme a NDASC §4.

## Implementación

1. Añadir `tests/e2e/user-secure-attachments-signatures.e2e.test.js`.
2. Ejecutar `doPost` real para `getAdministrativeRequestAttachment`, `registerDocumentSignature` y `createAdvancedSignatureRequest`.
3. Usar helpers reales de scope documental, ownership, privacidad Drive, lectura de bytes, integridad, hash, esquema y escritura; fijar identidad criptográfica, provider y servicios externos.
4. Refactorizar `registerDocumentSignature` y `createAdvancedSignatureRequest` para validar identidad/permiso una vez antes del lock y reutilizar el actor; mantener scope/ownership y estado mutable bajo lock.
5. E2E positivo: adjunto del solicitante, firma institucional y solicitud avanzada con documento PDF privado e íntegro.
6. E2E negativo: solicitud ajena, ownership cross-department, documento ambiguo, archivo público, PDF/hash inválido, lock ocupado y permiso denegado; verificar que no se leen bytes ni se escriben firmas/transacciones.
7. Verificar una sola identidad/permiso por solicitud y liberación de lock en éxito/error.
8. Ejecutar Node contracts/E2E, syntax checks, diff-check y revisar el diff. Validar GitHub Actions.

## Aceptación

- Router y handlers reales son ejercitados.
- La descarga solo entrega bytes a actor relacionado y autorizado, desde archivo privado e íntegro.
- La firma solo se registra para documento con expediente y ownership autorizados, PDF privado y hash/version válidos.
- Una identidad y permiso por solicitud; no se elimina ScriptLock ni las verificaciones de scope/ownership/bytes.
- Las denegaciones no filtran bytes ni escriben firma/transacción.
- Contratos, E2E, sintaxis y diff-check PASS.
- No se modifican operaciones de despacho/revocación de entregas departamentales en esta unidad.

## Restricciones

No hacer públicos archivos, no cambiar ACL, no relajar ownership, no eliminar relectura del archivo durante firma, no tocar flujos de notificación/entrega fuera del alcance.


## Resultado y cierre C3.087
- Implementados los tres recorridos USER por doPost real: adjunto administrativo, registro de firma y solicitud de firma avanzada.
- Reutilización de autorización de ruta para adjunto administrativo; llamada directa al handler mantiene fallback de permiso. SolicitudID ambiguo falla cerrado antes de Drive.
- Firma manual y avanzada: una identidad/permiso por solicitud; ScriptLock, ownership/scope, signer scope, hash, versión, archivo privado y relectura de bytes permanecen.
- GitHub Actions Developer Service Registry 47462589326: 1,487 PASS / 0 FAIL; 16 comprobaciones de sintaxis y diff-check PASS.
- IMA Critical Data Operations Contracts 47462589388: FAIL solo en diff-scoped desde C3.020 por whitespace histórico en documentos no modificados; todos sus tests seleccionados, syntax checks y diff-check HEAD^ HEAD PASS.
- CLI local, Apps Script/Drive/Sheets reales y beta: NOT RUN.
- Siguiente tarea elegible C3.088: USER departmental document delivery E2E (registro, outbox, apertura por destinatario, reintento y revocación).
