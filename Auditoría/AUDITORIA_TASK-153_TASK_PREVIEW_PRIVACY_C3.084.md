# Auditoría — TASK-153 criterio 5 — TASK submission preview privacy C3.084

**Sesión:** IMA-ITER-20261205-004  
**Fecha:** 2026-12-05  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `4654a57679d7df137ca8ad35f4d380cdee6fd084`  
**Checkpoint previo:** C3.082 — IDs cruzados TASK/EXAM. C3.083 está reservado a EXAM `submitExam` single-auth.

## Requisito original

La matriz `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md`, criterio 5, exige que descarga, firma y exportación respeten el ámbito; sus evidencias incluyen `task141-document-access-hardening`. Esta unidad cubre el endpoint de vista previa/descarga de adjuntos de entregas TASK; no cierra el criterio global.

## Evidencia inspeccionada

- `tests/contracts/task141-document-access-hardening.contract.test.js` inspecciona ocultamiento de existencia y autorización de documentos en ACADEMIC, ACCOUNTING y USER; no invoca el handler TASK `getSubmissionDocumentPreviewUrl`.
- TASK `doPost` enruta `getSubmissionDocumentPreviewUrl` directamente al handler.
- El handler deriva identidad verificada, localiza una entrega única por FileID, comprueba que el archivo sea actual o una versión registrada y llama a `getTaskServiceSubmissionAccess_` con `READ_CONTENT`.
- `getTaskServiceSubmissionAccess_` comprueba identidad, vínculo estudiante/entrega/tarea, ámbito departamental y ownership de la tarea.
- Tras autorizar la entrega, `getSubmissionDocumentPreviewUrl` obtiene el archivo de Drive y devuelve `previewUrl` y `downloadUrl`, pero no verifica `isTrashed()` ni `getSharingAccess() === DriveApp.Access.PRIVATE`.
- El servicio TASK no contiene una comprobación general de privacidad para esta ruta. El respaldo sí rechaza activos públicos, pero no se ejecuta al abrir una vista previa.

## Hallazgo

La autorización de dominio puede ser correcta y, aun así, el endpoint puede devolver enlaces de un archivo con acceso público o en papelera. La privacidad por defecto al crear un archivo no es garantía de su estado actual; compartir manualmente un archivo no debe convertir la ruta en un canal que lo redistribuya.

## Decisión

Añadir verificación fail-closed del archivo en el handler TASK, después de resolver y autorizar la entrega y antes de construir URLs:
1. rechazar archivo inexistente/en papelera;
2. exigir API de sharing disponible y acceso exactamente `DriveApp.Access.PRIVATE`;
3. no devolver URLs si la comprobación falla;
4. conservar las comprobaciones actuales de identidad, entrega única, versión registrada, scope y ownership;
5. añadir E2E por `doPost` con entrega legítima, archivo privado, público, en papelera y archivo sin método de inspección de sharing.

No cambiar la política de permisos, esquemas ni lógica de ownership. No modificar otras rutas de archivos.

## Límites

Prueba en Node.js con mocks de Spreadsheet/Drive; no representa un despliegue Apps Script ni verifica ACL reales de Google Drive. La suite E2E de USER/ACADEMIC/ACCOUNTING permanece como cobertura pendiente para completar criterio 5.


## Resultado de ejecución C3.084
- Nueva suite: `tests/e2e/task-submission-document-privacy.e2e.test.js`, ejecuta el `doPost` real, `getSubmissionDocumentPreviewUrl` real y helpers productivos de entrega, identidad, scope y ownership.
- Caso positivo: entrega del propio estudiante, ownership válido y archivo privado → previewUrl/downloadUrl emitidos.
- Casos negativos: archivo público, archivo en papelera, API de sharing ausente, entrega ajena y FileID ambiguo → denegación; no se devuelven URLs. Los casos de entrega no autorizada/ambigua no abren Drive.
- Cambio productivo en `backend/task-service/Code.gs`: antes de devolver URLs exige `isTrashed()` y `getSharingAccess() === DriveApp.Access.PRIVATE`; ausencia/error de inspección falla cerrado con `DOCUMENT_FILE_PRIVACY_UNVERIFIABLE`; papelera `DOCUMENT_FILE_UNAVAILABLE`; sharing público/no privado `DOCUMENT_FILE_NOT_PRIVATE`.
- No se cambió sharing ni se hicieron públicos archivos; no se modificaron ownership, roles o permisos.
- GitHub Actions Developer Service Registry run `47459633347`, SHA `9b896e84f812c5413f01144606c7b769463452a7`: SUCCESS; suite combinada 1,461 PASS / 0 FAIL; Node syntax checks y `git diff --check HEAD^ HEAD`: PASS.
- Apps Script/Drive reales, CLI local y pruebas de navegador: NOT RUN.
- C3.084 CERRADO para TASK submission preview privacy. Criterio 5 de TASK-153 permanece PARCIAL hasta E2E de ACADEMIC, ACCOUNTING y USER.
