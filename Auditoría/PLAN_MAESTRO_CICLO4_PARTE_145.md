# Plan Maestro IMA — Ciclo 4, parte 145

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-DELEGATION-EXPIRY-LOCK-001  
**Criterio:** TASK-153 / criterio 6 — integridad de permisos y revocación de delegaciones  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 4a22e346e854f6a854616cc401a6ad19898528d3
**Commit funcional:** 2f693bd47728a28cf07bdd31274abef51acfb77b

## Objetivo y hallazgo

La lectura de `getSecurityDelegations` realizaba una escritura de estado `Activa → Expirada` sin `ScriptLock`. En cambio, `revokeSecurityDelegation` modifica la misma fila bajo `ScriptLock` mediante `revokeSecurityDelegationRecordLocked_`. Una lectura que conserva una fila antigua puede competir con una revocación y sobrescribir su estado terminal.

## Investigación comparativa

- Google Apps Script, Lock Service: documenta que `getScriptLock()` excluye ejecuciones simultáneas del mismo script; `tryLock(timeout)` permite manejar el tiempo de espera y `releaseLock()` libera el recurso. https://developers.google.com/apps-script/reference/lock/
- Google Apps Script, clase Lock: recomienda liberar el bloqueo tan pronto como termina la sección crítica y ejecutar `SpreadsheetApp.flush()` antes de liberarlo cuando se escriben hojas. https://developers.google.com/apps-script/reference/lock/lock
- OWASP Authorization Cheat Sheet: recomienda mínimo privilegio, denegación predeterminada y validación de permisos en cada solicitud. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Decisión IMA: usar el mismo bloqueo de script que la operación de revocación, volver a leer la fila dentro del bloqueo y mutar solo si el estado autoritativo sigue siendo `Activa` y el vencimiento ya ocurrió. No se amplía el permiso institucional ni se confía en campos del cliente.

## Implementación

1. Detectar previamente si existe una delegación vencida visible al actor para evitar tomar el bloqueo en lecturas ordinarias.
2. Si hay candidata, adquirir `ScriptLock`; ante timeout devolver error retryable sin presentar una lectura potencialmente obsoleta como exitosa.
3. Releer la hoja dentro del bloqueo compartido con creación/revocación.
4. Volver a comprobar estado `Activa`, visibilidad y fecha de vencimiento antes de escribir `Expirada`.
5. Ejecutar `SpreadsheetApp.flush()` y liberar siempre el bloqueo en `finally`.
6. Mantener intactos los filtros personales, la autorización dinámica y el scope institucional global.
7. Añadir contrato estático que preserve estos invariantes y la interacción con la revocación.

## Criterios de aceptación

- La lectura no modifica registros si no hay expiraciones visibles.
- Toda escritura de expiración ocurre bajo `ScriptLock`.
- La fila se vuelve a leer dentro del lock antes de escribir.
- Un registro que ya esté `Revocada` no vuelve a `Expirada`.
- Un timeout devuelve error retryable y no expone resultado exitoso parcial.
- La autorización y filtros personales/institucionales existentes permanecen intactos.
- El lock se libera en `finally` y se hace flush antes de liberarlo.

## Revisión estática

- Archivos y símbolos: `backend/user-service/Code.gs` / `getSecurityDelegations`, `revokeSecurityDelegation`, `revokeSecurityDelegationRecordLocked_`; `tests/contracts/user-security-delegation-expiry-lock.contract.test.js`.
- Integridad: sustitución exclusiva del cuerpo de `getSecurityDelegations`; sin cambiar el dispatcher, helpers compartidos, formato de respuesta ni el contrato de revocación.
- Lógica: expiración normal, estado ya revocado, fecha inválida, delegación no visible, timeout y lectura sin escrituras.
- Concurrencia: expiración y revocación serializadas por el mismo ScriptLock; relectura bajo lock evita escribir sobre estado obsoleto; liberación garantizada.
- Seguridad: actor verificado y permiso dinámico se mantienen antes de leer; scope institucional solo amplía el listado cuando está explícitamente concedido.
- Sintaxis visible: inspección de delimitadores, strings, bloques y retornos del cuerpo modificado y del contrato fuente.

**STATIC_REVIEW_PASS**: inspección estática de implementación y contrato fuente.  
**RUNTIME_NOT_RUN**: no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA**: concurrencia real en Apps Script/Sheets y verificación visual de la consulta.

## Cierre

**TASK-153-USER-DELEGATION-EXPIRY-LOCK-001: COMPLETADA** por revisión estática. El cierre no afirma prueba de runtime ni beta real. La siguiente tarea elegible continúa la revisión de superficies globales USER restantes del criterio 6.
