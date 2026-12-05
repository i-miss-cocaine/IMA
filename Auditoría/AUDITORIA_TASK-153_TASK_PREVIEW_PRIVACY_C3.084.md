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
