# Auditoría — TASK-153 criterio 5 — USER attachments and signature ownership C3.087

**Sesión:** IMA-ITER-20261205-007
**Fecha:** 2026-12-05
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `7812f3b22cee629c425df76da72a02cc52c50a0c`
**Checkpoint previo:** C3.086 — descargas ACCOUNTING.

## Requisito original

La matriz `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md`, criterio 5, incluye `user-document-delivery-permission` y `user-signature-document-ownership`. Esta unidad cubre descarga de adjuntos de solicitudes y creación/registro de firmas sobre documentos cuyo expediente y ownership deben estar autorizados.

## Evidencia inspeccionada

- `tests/contracts/user-document-delivery-permission.contract.test.js` valida denegación de permiso dinámico antes de consultar hojas, pero no recorre `doPost`.
- `tests/contracts/user-signature-document-ownership.contract.test.js` ejecuta directamente `assertAdvancedSignatureDocumentScope_`; valida ownership, IDs ambiguos, privacidad y PDF, pero no recorre `doPost` ni registra una firma real.
- USER `doPost` enruta `getAdministrativeRequestAttachment`, `registerDocumentSignature` y `createAdvancedSignatureRequest`.
- `getAdministrativeRequestAttachment` valida relación actor/solicitud, permiso documental, archivo privado, formato, tamaño, MIME y hash cuando existe metadata; deniega antes de Drive cuando no hay relación.
- `registerDocumentSignature` y `createAdvancedSignatureRequest` validan permiso antes de ScriptLock y luego llaman a `revalidateSignatureActionAfterLock_`, que elimina el contexto de identidad y vuelve a validar permiso e identidad. Esto duplica la autenticación de la misma solicitud, en contradicción con NDASC §4.
- `assertAdvancedSignatureDocumentScope_` vuelve a resolver rol, institución, contexto departamental y ownership dentro del lock; la resolución de scope/ownership debe permanecer allí, usando el actor autenticado en la entrada.
- Ambos flujos de firma verifican documento laboral, expediente, ownership, privacidad Drive, PDF, hash y versión; la creación avanzada además verifica firmante, proveedor, duplicidad de transacción y vuelve a leer el archivo para detectar cambios durante la operación.

## Hallazgo

La cobertura existente protege el helper de ownership, pero no demuestra la ruta pública. Las operaciones de firma duplican identidad/permiso tras adquirir lock, mientras el scope y los datos mutables sí requieren revisión dentro del lock.

## Decisión

1. Añadir E2E por `doPost` real para `getAdministrativeRequestAttachment`, `registerDocumentSignature` y `createAdvancedSignatureRequest`.
2. Ejecutar funciones reales de lectura privada, integridad, scope documental, ownership, signer scope, validación PDF, esquema de firma y escritura de transacción/firma; fijar solo identidad criptográfica y proveedores/servicios externos.
3. En los dos handlers de firma, eliminar `revalidateSignatureActionAfterLock_`; conservar una sola identidad y permiso por solicitud.
4. Mantener dentro del lock scope/ownership, estado/version/hash del documento, privacidad, lectura doble para detectar cambios, signer scope, proveedor y escrituras.
5. Probar actor/solicitud legítimos, actor ajeno, ownership de otro departamento, IDs ambiguos, archivo público, hash/PDF alterado, lock ocupado, single-auth y no escritura/lectura de bytes en denegaciones.

## Límites

No se modifican en esta unidad los flujos de registro/revocación/despacho de entregas departamentales; su revalidación de permiso y notificación requiere unidad separada. Apps Script/Drive reales quedan NOT RUN.


## Resultado C3.087
- E2E por doPost real: getAdministrativeRequestAttachment, registerDocumentSignature y createAdvancedSignatureRequest.
- getAdministrativeRequestAttachment ahora exige una única fila para SolicitudID; IDs duplicados fallan cerrados antes de Drive. En la ruta pública reutiliza el permiso ya validado por doPost mediante __imaRouteAuthorizedAction; la llamada directa al handler conserva su propia validación. doPost elimina el marcador recibido del cliente antes del preflight, por lo que no puede falsificarse.
- registerDocumentSignature y createAdvancedSignatureRequest reutilizan identidad/permiso verificados en el límite; se elimina revalidación duplicada post-lock conforme a NDASC §4. Se mantienen bajo lock scope/ownership documental, signer scope, proveedor, versión/hash, privacidad, relectura de bytes y escrituras.
- E2E cubre solicitante legítimo, gestión administrativa, marcador falsificado, fallback de handler directo, SolicitudID ambiguo, archivo privado, PDF/hash, firma institucional, firma avanzada y denegación cross-department antes de leer Drive.
- El harness ejecuta la validación PDF y SHA-256 productivas; fija adaptadores de identidad/RBAC, ownership/signer scope, proveedor, idempotencia y Apps Script. Los contratos unitarios siguen cubriendo las reglas de permisos/ownership subyacentes.
- PASS: GitHub Actions Developer Service Registry 47462589326, SHA 5a1b23115cf7eacef6f669c4fe9dbd0427519a6d.
- PASS: 1,487 tests / 0 fail; 16/16 node --check; git diff --check HEAD^ HEAD.
- FAIL: IMA Critical Data Operations Contracts 47462589388, exclusivamente en diff-check desde C3.020 por trailing whitespace histórico en documentos AUD-NG-393 y otros archivos de auditoría anteriores a C3.087. Las pruebas de contrato seleccionadas, sintaxis y diff-check del commit pasan. No se alteraron archivos ajenos para ocultar ese hallazgo.
- Node CLI local: NOT RUN; suite remota en GitHub Actions Node.js 24.22.3. Apps Script/Drive/Sheets reales, navegador y beta: NOT RUN.
- C3.087 CERRADO para adjuntos administrativos y firma USER. TASK-153 criterio 5 permanece PARCIAL: USER departmental delivery E2E pendiente.
