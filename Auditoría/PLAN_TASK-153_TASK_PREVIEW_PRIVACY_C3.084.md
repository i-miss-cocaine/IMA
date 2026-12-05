# Plan — TASK-153 — privacidad de preview de entregas TASK C3.084

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_TASK_PREVIEW_PRIVACY_C3.084.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `c1bb369aa41bb8c70abf88ede1896d34baadb175`

## Implementación
1. Verificar actor, entrega única, versión registrada y acceso/ownership antes de abrir Drive.
2. Comprobar que el archivo existe, no esté en papelera y tenga sharing `PRIVATE`.
3. Fallar cerrado cuando Drive no permita verificar privacidad; nunca devolver preview/download URL ni metadata.
4. Sanitizar errores inesperados: detalle solo en Logger, respuesta genérica al cliente.
5. Mantener E2E por doPost real para privado, público, papelera, sharing no verificable, estudiante ajeno, FileID ambiguo y excepción interna.
6. Ejecutar suite Node completa, sintaxis y diff-check en GitHub Actions.

## Aceptación
- Solo un archivo privado y autorizado genera URLs.
- Archivos públicos, en papelera, no verificables, ajenos o ambiguos no generan URLs ni metadata.
- No se consulta Drive para estudiante ajeno o FileID ambiguo.
- Los errores internos no revelan FileID, nombre ni mensaje de Drive.
- No se modifican ACL automáticamente.

## Continuidad
C3.084 cierra únicamente el preview de entregas TASK. C3.085 debe auditar y probar descargas binarias, firmas y exportaciones por servicio propietario; no marcar criterio 5 global como cerrado hasta completar esos flujos.


## Regresión fail-closed
Añadir caso donde `isTrashed()` devuelve `undefined`; solo el booleano `false` permite generar preview/download URLs.


## Resultado y evidencia
- Implementación final: `backend/task-service/Code.gs::getSubmissionDocumentPreviewUrl`.
- Regresiones E2E incluyen estado `isTrashed()` no booleano y excepción interna de Drive sin filtrar detalles.
- Actions `47460014459`: 1,463 PASS / 0 FAIL; sintaxis Node y diff-check PASS.
- C3.084 cerrado solo para preview TASK; descargas binarias, firmas, exportaciones y otros servicios siguen pendientes.
