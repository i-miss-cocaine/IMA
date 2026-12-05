# Auditoría — TASK-153 — privacidad de preview de entregas TASK C3.084
**Fecha:** 2026-12-05
**Sesión:** IMA-ITER-20261205-004
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `c1bb369aa41bb8c70abf88ede1896d34baadb175`
**Criterio:** TASK-153 criterio 5 — no exponer URLs/metadata de archivos sin autorización y privacidad verificable.
## Hallazgos
1. `getSubmissionDocumentPreviewUrl` valida la relación única entre FileID y entrega, el acceso del actor y el ownership antes de consultar Drive.
2. La versión previa de la función devolvía preview/download URLs sin verificar que el archivo estuviera en papelera o que su sharing fuera privado.
3. La implementación en `9b896e84f812c5413f01144606c7b769463452a7` agregó verificación de `isTrashed()`, `getSharingAccess()` y `DriveApp.Access.PRIVATE`; si no se puede verificar, falla cerrado.
4. El catch original exponía `error.message` al cliente. Un error de Drive podía revelar IDs o detalles internos; se reemplaza por código y mensaje genéricos, conservando el detalle solo en Logger.
5. Los tests E2E existentes recorren doPost real y la función productiva; comprueban archivo privado, público, papelera, privacidad no verificable, actor ajeno y FileID ambiguo. Se añade regresión para errores internos de Drive.
## Riesgos/decisión
- No abrir Drive hasta que actor, entrega única, versión y ownership estén autorizados.
- Solo devolver URLs cuando el archivo exista, no esté en papelera y el sharing sea PRIVATE.
- En cualquier fallo no devolver URL, fileId, nombre ni metadatos del archivo.
- No cambiar ACL del archivo automáticamente; un archivo público se rechaza, no se modifica.
- El chequeo se repite en cada solicitud de preview/download URL. La autorización efectiva del contenido continúa dependiendo del ACL de Drive en el momento de acceso.
## Resultado C3.084
- GitHub Actions Developer Service Registry `47460014459`, SHA `a0607454a633c84ac77b8541790153694b1e4707`: SUCCESS.
- Suite contracts/E2E: 1,463 PASS / 0 FAIL.
- Node syntax checks y `git diff --check HEAD^ HEAD`: PASS.
- `isTrashed()` debe devolver explícitamente `false`; `undefined` y cualquier valor no booleano no se consideran archivo seguro.
- C3.084 CERRADO para preview TASK.

## Límites
Este alcance cubre únicamente generación de preview/download URL para entregas TASK. No demuestra el endpoint de descarga binaria, firmas, exportaciones ni los flujos equivalentes de ACADEMIC/ACCOUNTING/USER. Apps Script y Drive reales permanecen NOT RUN.

## Verificación adicional de fail-closed
El valor de `isTrashed()` debe ser exactamente `false` para continuar. `true` indica papelera; cualquier otro valor se trata como privacidad no verificable y no genera URLs.
