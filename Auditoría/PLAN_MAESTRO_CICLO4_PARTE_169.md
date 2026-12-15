# Plan Maestro IMA — Ciclo 4, parte 169

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-ENTITY-AUDIT-HISTORY-DATE-SAFETY-001  
**Criterio:** TASK-153 / criterio 6 — consulta segura de historial de cambios  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** d0332ed9dd292e6756e678da43e4c044c953b174
**Commit funcional:** 0b660826cecff513d7624a8f53c9f667f38fa5a4
**Commit funcional:** 0b660826cecff513d7624a8f53c9f667f38fa5a4

## Objetivo

Evitar que una fecha histórica inválida en `HistorialCambiosEntidad` interrumpa la consulta completa, preservando el comportamiento de acceso propio y acceso institucional.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Logging Cheat Sheet: la disponibilidad de los registros de auditoría debe mantenerse aun ante datos malformados; los datos de registro se validan al procesarse. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Normas_Desarollo.md §17.4–17.5: reutilizar identidad verificada por doPost, sin revalidación del token.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `getEntityAuditHistory`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgo:
1. El handler convierte `row[7]` con `toISOString()` sin validar fecha.
2. Una fila histórica corrupta puede lanzar excepción y bloquear toda la consulta.
3. El parseo de valores anteriores/nuevos ya tolera JSON inválido y devuelve objetos vacíos.
4. El acceso propio se distingue del acceso de personal institucional; se conserva esa política.

## Implementación inmediata

Serializar `fechaCambio` solo cuando `Date.getTime()` sea finito; en caso contrario devolver cadena vacía. Añadir E2E por doPost para registros válidos/corruptos, acceso propio y scope insuficiente.

Suite fuente: `tests/e2e/user-entity-audit-history-date-safety.e2e.test.js`.

## Criterios de aceptación

1. Fecha válida mantiene ISO 8601.
2. Fecha inválida/vacía no lanza excepción y se devuelve vacía.
3. JSON anterior/nuevo inválido conserva fallback `{}`.
4. Consulta propia funciona sin scope global.
5. Consulta de otra entidad sin scope institucional deniega antes de abrir Sheets.
6. Contexto autenticado se reutiliza sin revalidar token.

## Revisión estática

- Sintaxis visible: serialización condicional, VM y assertions inspeccionados.
- Integridad: cambio productivo limitado a campo fechaCambio.
- Lógica: fecha válida, inválida, JSON corrupto, entidad propia y scope.
- Seguridad: se conserva control de roles/scope existente.
- Concurrencia: lectura sin escrituras.
- Regresión: límite, filtros y orden histórico preservados.

**STATIC_REVIEW_PASS**: handler y suite fuente inspeccionados.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar hoja real y fechas históricas.

## Cierre

**TASK-153-USER-ENTITY-AUDIT-HISTORY-DATE-SAFETY-001: COMPLETADA** por revisión estática.
