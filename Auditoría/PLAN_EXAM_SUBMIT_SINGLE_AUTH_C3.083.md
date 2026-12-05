# Plan — EXAM submitExam — contexto de autorización único C3.083

**Auditoría:** `Auditoría/AUDITORIA_EXAM_SUBMIT_SINGLE_AUTH_C3.083.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `9a84c09d0c0d5ec33877420da7dce0565ff22c45`

## Implementación
1. Refactorizar `submitExam` para reutilizar `getCachedRequestAuthorization_("submitExam", payload)`; si no existe cache, ejecutar una única validación fallback.
2. Obtener `getVerifiedExamIdentity_` una vez y validar que el actor sea Estudiante/Alumno.
3. Adquirir ScriptLock y reutilizar el actor en `getExamReadContext_(payload, undefined, actor)`.
4. Mantener dentro del lock `submitExamUnlocked_`, `assertExamResourceOwnershipForScope_`, examen activo, asignación, límite de intentos y escritura.
5. Eliminar limpieza de contexto y revalidación de permiso/identidad dentro del lock.
6. Añadir E2E a `tests/e2e/task-exam-departmental-isolation.e2e.test.js`: EX-B (DEP-B) enviado por STU-A (DEP-A) debe denegar sin fila nueva; contar permiso, claims, lock y liberación.
7. Ejecutar Node contracts/E2E, `node --check` y `git diff --check` mediante Actions.

## Aceptación
- `validateRolePermission` efectivo una vez por request cuando se entra por doPost.
- `getVerifiedRequestSessionClaims_` una vez para resolver identidad.
- No se borra el cache ni se revalida sesión/permiso dentro del lock.
- Ownership/estado mutable se vuelve a leer bajo lock.
- El examen de otro departamento no produce entrega ni filtración.
- Todos los tests y checks aplicables pasan.

## Restricciones
No debilitar guards ni retirar el lock. No modificar otras operaciones EXAM no incluidas en la evidencia de esta unidad. No usar stubs para sustituir el ownership del examen.
