# Auditoría — EXAM submitExam — contexto de autorización único C3.083

**Fecha:** 2026-12-05  
**Sesión:** IMA-ITER-20261205-003  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `9a84c09d0c0d5ec33877420da7dce0565ff22c45`  
**Normativa:** `Normas_Desarollo.md` §4

## 1. Hallazgo
`backend/exam-service/Code.gs::submitExam` valida permiso e identidad en preflight, adquiere ScriptLock, invalida `_imaAuthorizationCache` y vuelve a ejecutar `validateRolePermission` y `getVerifiedExamIdentity_` dentro del lock. Esto repite la validación de identidad/autorización dentro de una misma operación, en contradicción con NDASC §4.

## 2. Análisis de carrera
La razón técnica para mantener el lock es proteger el estado mutable de la entrega: examen activo, asignación del examen al estudiante, ownership único del recurso, intentos permitidos y escritura en `EntregasExamen`. Esas comprobaciones deben continuar dentro del lock.
No es necesario volver a autenticar al mismo actor ni repetir el permiso: `doPost` ya valida y almacena el permiso en `_imaAuthorizationCache`; `getCachedRequestAuthorization_` permite reutilizarlo. `getExamReadContext_(payload, undefined, actor)` acepta el actor verificado y vuelve a leer expediente/scope/ownership bajo lock. `submitExamUnlocked_` vuelve a comprobar ownership del examen antes de escribir.

## 3. Riesgo
La invalidación de contexto y la revalidación bajo lock aumentan la ventana de bloqueo, duplican lecturas de sesión y contradicen la norma de autenticación única. Eliminar esas revalidaciones sin conservar la comprobación de ownership/estado bajo lock sí introduciría una carrera; por eso el cambio debe limitarse a identidad y permiso.

## 4. Decisión
- Reutilizar `getCachedRequestAuthorization_("submitExam", payload)`; usar `validateRolePermission` solo como fallback para invocación directa sin cache.
- Obtener el actor verificado una vez.
- Bajo lock, llamar `getExamReadContext_` pasando el actor y mantener las validaciones de estudiante, expediente, scope, ownership y estado.
- No llamar `clearRequestAuthorizationContext_`, `validateRolePermission` ni `getVerifiedExamIdentity_` nuevamente dentro del lock.
- Añadir E2E por `doPost`: estudiante DEP-A intenta enviar examen DEP-B; no se escribe en `EntregasExamen`, permiso/claims se consultan una vez y el lock se libera.

## 5. Límites
No se cambian roles, permisos, ownership ni esquema de entregas. No se elimina el lock ni la comprobación de ownership. Apps Script desplegado y datos reales permanecen NOT RUN.


## Resultado de ejecución C3.083
- Se modificó `backend/exam-service/Code.gs::submitExam` para reutilizar `getCachedRequestAuthorization_("submitExam", payload)`, usar validación fallback solo si se invoca sin cache y conservar el actor ya verificado.
- Se eliminó la invalidación de contexto y la segunda validación de permiso/identidad dentro de ScriptLock.
- Se conservó el lock y se reevalúan dentro de él el expediente, scope, ownership, estado/intentabilidad del examen y escritura mediante `submitExamUnlocked_`.
- E2E por `doPost`: STU-A de DEP-A intenta enviar EX-B de DEP-B; denegado, sin nueva fila de entrega, con una validación efectiva de permiso/claims y liberación del lock.
- GitHub Actions Developer Service Registry run `47459633347`, SHA `9b896e84f812c5413f01144606c7b769463452a7`: SUCCESS; suite completa 1,461 PASS / 0 FAIL, Node syntax checks y `git diff --check HEAD^ HEAD`: PASS.
- Apps Script desplegado/datos reales y CLI local: NOT RUN.
- C3.083 CERRADO.
