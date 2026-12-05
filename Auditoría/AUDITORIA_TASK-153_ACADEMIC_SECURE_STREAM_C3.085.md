# Auditoría — TASK-153 criterio 5 — ACADEMIC secure document stream C3.085

**Sesión:** IMA-ITER-20261205-005
**Fecha:** 2026-12-05
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `a0607454a633c84ac77b8541790153694b1e4707`
**Checkpoint previo:** C3.084 — privacidad del preview TASK.

## Requisito original

La matriz `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md`, criterio 5, requiere que descargas, firmas y exportaciones respeten ownership, ámbito, permiso y privacidad. Esta unidad cubre el flujo ACADEMIC de emisión de token efímero y entrega binaria segura; no cierra el criterio global.

## Evidencia inspeccionada

- `tests/contracts/academic-student-document-secure-stream.contract.test.js` cubre token HMAC ligado a documento/versión/usuario/sesión/operación, single-use, replay, expiración, cambio de hash/versión/FileID, sesión, permiso, integridad, lock y dispatcher. No ejecuta el `doPost` real en un flujo completo de emisión→stream.
- ACADEMIC `doPost` enruta `createStudentDocumentAccessToken` y `getSecureDocumentStream`; difiere el permiso general para que cada handler lo resuelva según la operación.
- `getSecureDocumentStream` consume el token bajo ScriptLock, revalida sesión y permiso para esta acción, re-resuelve documento/scope/ownership y verifica SHA-256 antes de devolver bytes.
- `createStudentDocumentAccessToken` obtiene identidad antes del lock y vuelve a ejecutar `getVerifiedAcademicIdentity_` sobre un payload fresco dentro del lock, además de resolver claims y permiso allí. La segunda autenticación de la misma acción contradice NDASC §4: reutilizar el actor/contexto autenticado durante la operación.
- El lock protege acceso a Spreadsheet, ownership y emisión/consumo atómico del token; no requiere volver a verificar identidad. La comprobación de scope/ownership y metadatos del documento debe permanecer dentro del lock.
- `getStudentDocumentFile_` ejecuta verificación de integridad y `getPrivateStudentDocumentFile_` exige archivo privado y no eliminado.

## Hallazgo

Hay una revalidación redundante de identidad en `createStudentDocumentAccessToken`. La autenticación/claims y el permiso deben resolverse una sola vez al entrar a esa acción, reutilizando actor y claims bajo lock. Ownership, relación expediente/documento, versión y hash deben seguir comprobándose en la sección crítica.

## Decisión

1. Mover payload fresco, identidad verificada, claims de sesión y permiso al inicio de la acción, antes de adquirir lock.
2. Mantener una sola comprobación de identidad y una sola evaluación de permiso por solicitud.
3. Reutilizar actor y claims durante la sección crítica; no llamar otra vez a `getVerifiedAcademicIdentity_`, `getVerifiedRequestSessionClaims_` ni `validateRolePermission`.
4. Mantener bajo lock lectura del documento, scope/ownership, vínculo expediente/solicitud, metadatos de versión/hash y escritura del token efímero.
5. Añadir E2E por `doPost` real para emitir token y consumir stream, verificar replay, binding, sesión, cambio de ownership/version/hash, integridad, privacidad y conteo de verificaciones.

## Límites

La sesión/token de identidad real se fija como frontera de confianza del test; los helpers de scope/ownership, token HMAC, consumo, stream, integridad y privacidad deben ser productivos. Apps Script, CacheService, Spreadsheet y Drive desplegados permanecen NOT RUN.


## Resultado de ejecución C3.085
- Suite nueva: `tests/e2e/academic-secure-document-stream.e2e.test.js`; atraviesa `doPost` real, emisión de token y stream binario.
- Scope y ownership: ejecuta `getVerifiedAcademicDepartmentScope_`, `getVerifiedDepartmentScopeForSession_`, `resolveInternalResponsibilityForRoleScope_`, `assertResourceOwnershipForScope_` y guards productivos; solo la verificación criptográfica de sesión y servicios Apps Script son fronteras fixture.
- Se probaron token válido y entrega binaria SHA-256, replay, binding PREVIEW/DOWNLOAD, sesión distinta, cambio de ownership, cambio de versión/hash, archivo público/en papelera, lock ocupado y retry, permiso denegado y liberación de lock.
- Refactor productivo: `createStudentDocumentAccessToken` verifica identidad/claims/permiso una vez antes del lock; reutiliza el contexto dentro de la sección crítica. Ownership, scope, documento, versión/hash y escritura de token permanecen bajo lock.
- Se eliminó instrumentación diagnóstica temporal de la suite.
- GitHub Actions Developer Service Registry run `47460768629`, SHA `5d7318dc1f1abca497af9dcbbb2c979791b00494`: SUCCESS; 1,469 PASS / 0 FAIL; 16 Node syntax checks y `git diff --check HEAD^ HEAD`: PASS.
- GitHub Actions IMA Critical Data Operations Contracts run `47460583077`, SHA `4f7b33ac39a8598437832c82b7a4c307c46b6220`: FAIL en `Check task-scoped diff from C3.020 entry HEAD` por trailing whitespace/blank lines históricos en archivos legacy/pending no modificados por C3.085. No se limpiaron archivos ajenos para no alterar líneas fuera del alcance.
- Apps Script/CacheService/Sheets/Drive reales, CLI local y navegador: NOT RUN.
- C3.085 CERRADO para ACADEMIC secure stream; TASK-153 criterio 5 sigue PARCIAL hasta ACCOUNTING y USER.
