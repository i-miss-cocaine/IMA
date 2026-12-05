# Plan de implementación — TASK-153 criterio 5 — ACADEMIC secure stream C3.085

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_ACADEMIC_SECURE_STREAM_C3.085.md`
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `a0607454a633c84ac77b8541790153694b1e4707`

## Objetivo

Completar el recorrido E2E del proxy documental ACADEMIC y eliminar la doble autenticación de `createStudentDocumentAccessToken` sin debilitar scope, ownership, integridad, privacidad ni single-use.

## Implementación

1. Añadir `tests/e2e/academic-secure-document-stream.e2e.test.js`.
2. Ejecutar el `doPost` real para `createStudentDocumentAccessToken` y `getSecureDocumentStream`, con payloads/request independientes y token de sesión de fixture.
3. Usar funciones productivas de identidad/claims, scope de expediente, ownership, token HMAC, cache single-use, lock, resolución del documento, verificación SHA-256 y lector privado de Drive.
4. Fijar solo `verifySessionToken`/frontera de identidad y servicios Apps Script. No stubear scope, ownership, token, consumo, integridad ni decisión de stream.
5. Comprobar emisión y consumo válido; segunda lectura/replay; token ligado a usuario/sesión/operación/documento/versión; permiso de preview vs download; cambios de ownership/version/FileID/hash; archivo público/en papelera; lock ocupado; no filtración de URLs/bytes en respuestas denegadas.
6. Refactorizar `createStudentDocumentAccessToken`: validar identidad, claims y permiso una sola vez antes del lock y reutilizar contexto bajo lock; conservar scope/ownership y lectura de metadatos mutables dentro del lock.
7. Añadir contadores E2E que demuestren una verificación de identidad/claims y un permiso efectivo por solicitud, y que lock siempre se libere.
8. Ejecutar Node contracts/E2E, sintaxis, diff-check y revisar que no se modificaron líneas ajenas. Validar por GitHub Actions.

## Aceptación

- La ruta pública completa atraviesa el router real.
- Token HMAC efímero ligado a documento, versión, usuario, sesión y operación.
- Token se consume una vez bajo lock; replay, vencimiento, binding mismatch o cambio de ownership/hash/version no entrega bytes.
- El binario solo se entrega tras scope/ownership y SHA-256 válidos, desde archivo privado y no eliminado.
- Una sola identidad/claims/permiso por acción; comprobaciones de ownership y estado mutable permanecen bajo lock.
- Respuestas de denegación no revelan bytes, URLs ni datos privados.
- Suite completa, sintaxis y diff-check PASS en Actions.
- Apps Script/Drive reales y CLI local quedan explícitamente NOT RUN si no se ejecutan.

## Restricciones

No desactivar lock, no quitar consumo single-use, no relajar binding del token, no stubear ownership ni integridad, no cambiar roles o esquemas, no exponer endpoint binario heredado.


## Resultado y evidencia
- Código productivo: `backend/academic-service/Code.gs::createStudentDocumentAccessToken`; identidad/claims/permiso se resuelven una vez antes de ScriptLock y se reutilizan. El estado mutable y ownership siguen bajo lock.
- Suite E2E: `tests/e2e/academic-secure-document-stream.e2e.test.js`; doPost, scope y ownership reales, token HMAC y single-use reales, integridad SHA-256 y Drive privado.
- Actions Developer Service Registry `47460768629`: SUCCESS; 1,469 PASS / 0 FAIL; sintaxis y diff-check PASS.
- Actions IMA Critical Data Operations `47460583077`: FAIL por whitespace histórico de archivos legacy ajenos detectado contra el checkpoint C3.020; no se modificaron esos archivos.
- C3.085 CERRADO. Siguiente: ACCOUNTING employee documents/payroll receipt E2E, después USER attachments/signature E2E. Apps Script real y CLI local NOT RUN.
