# Plan de implementación — TASK-153 criterio 5 — TASK preview file privacy C3.084

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_TASK_PREVIEW_PRIVACY_C3.084.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `4654a57679d7df137ca8ad35f4d380cdee6fd084`

## Objetivo

Impedir que el endpoint TASK de vista previa/descarga entregue URLs de archivos públicos, inexistentes, eliminados o cuyo estado de sharing no pueda verificarse, aun cuando la entrega y la tarea estén autorizadas.

## Implementación

1. Suite `tests/e2e/task-submission-document-privacy.e2e.test.js` ejecuta el `doPost` y `getSubmissionDocumentPreviewUrl` reales.
2. Ejecutar funciones reales de identidad TASK, resolución única de entrega/versiones, acceso a entrega, scope estudiantil y ownership de tarea. Fijar solo la frontera de autenticación y servicios Spreadsheet/Drive.
3. Caso positivo: actor autorizado, entrega única, archivo actual o versión registrada, archivo privado → URLs disponibles.
4. Casos negativos: archivo público, papelera, sharing API ausente, entrega ajena, ID ambiguo, archivo no registrado como versión → sin URLs y sin metadatos del recurso.
5. Corregir el handler con comprobación de papelera y sharing privado exacto antes de construir enlaces.
6. Mantener sin cambios los guards existentes; añadir aserciones para confirmar que no se abren archivos si la entrega no está autorizada.
7. Ejecutar `node --check`, suite completa `node --test tests/contracts/*.test.js tests/e2e/*.test.js`, diff-check y revisar el diff. Validar por GitHub Actions.
8. Registrar por separado el estado NOT RUN de Apps Script/Drive real y CLI local si no están disponibles.

## Aceptación

- La ruta pública atraviesa el `doPost` real y el handler productivo.
- Solo una entrega/versionado único y autorizado puede llegar a Drive.
- Solo archivos existentes, no eliminados y con sharing exactamente privado generan URLs.
- Cualquier otro estado falla cerrado y no devuelve previewUrl/downloadUrl.
- No se debilitan ni duplican las verificaciones de ownership y departamento.
- Suite Node/contratos/E2E, sintaxis y diff-check PASS en Actions.
- Ninguna modificación fuera de TASK preview handler y su suite, salvo registros de checkpoint.

## Restricciones

No hacer archivos públicos, no cambiar sharing automáticamente, no conceder permisos a destinatarios, no alterar ACL existentes. Rechazar estados no verificables; no "reparar" la privacidad de un archivo automáticamente.


## Resultado y evidencia
- Implementación productiva: `backend/task-service/Code.gs::getSubmissionDocumentPreviewUrl`.
- Suite E2E: `tests/e2e/task-submission-document-privacy.e2e.test.js`; compone router y helpers reales.
- Archivos públicos, en papelera o no verificables son rechazados antes de emitir URLs. Entrega ajena/ambigua se rechaza antes de abrir Drive.
- Commit de código: `9b896e84f812c5413f01144606c7b769463452a7`; suite: `7551e5efef635d84afb1d796eb510394dcde2ebe`.
- Actions `47459633347` sobre el SHA de código integrado: SUCCESS; 1,461 PASS / 0 FAIL; sintaxis Node y diff-check PASS.
- C3.084 CERRADO para la ruta TASK. Criterio 5 global continúa abierto para ACADEMIC/ACCOUNTING/USER. Apps Script/Drive real y CLI local NOT RUN.
