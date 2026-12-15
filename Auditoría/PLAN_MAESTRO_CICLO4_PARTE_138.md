# Plan Maestro IMA — Ciclo 4, parte 138

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-HISTORY-001  
**Criterio matriz:** TASK-153 / criterio 6 — consulta histórica de asignaciones RBAC  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** b412aefd6f2314963889a485ff5a660ac4471a8f

## Objetivo y hallazgo

Evitar que `_getInternalRoleAssignmentsData_` lea la hoja `MembresiasRolesRBAC` una vez por cada asignación al consultar el historial (`soloVigentes === false`).

El modo histórico necesita el estado literal de la membresía, incluyendo estados no activos. Actualmente, cada fila de asignación realiza una lectura completa y un filtro por MembershipID, UserID, RoleID e InstitutionID. Esto produce lecturas repetidas proporcionales al número de asignaciones.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y realizar procesamiento en memoria. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: recuperar el rango en una matriz y procesar búsquedas en memoria. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: construir un índice local lazy por clave compuesta; conservar el estado literal, contar duplicados y no usar caché persistente.

## Implementación

Archivo: `backend/user-service/Code.gs`

- Se añade `historicalMembershipIndex` local a la consulta, inicializado solo cuando el modo histórico encuentra una asignación que requiere estado RBAC.
- Se lee `MembresiasRolesRBAC` como máximo una vez por consulta.
- La clave compuesta conserva MembershipID, UserID, RoleID e InstitutionID, cada uno normalizado con trim como en el filtro anterior.
- Cada clave almacena conteo y estado literal de la primera fila.
- Una coincidencia devuelve el estado; cero devuelve MISSING; más de una devuelve AMBIGUOUS.
- El modo de vigentes, el caché existente por usuario/tenant y el esquema legacy no cambian.

Contrato añadido: `tests/contracts/user-role-assignment-history-membership-index.contract.test.js`.

## Criterios de aceptación

1. En modo histórico, la hoja RBAC se lee como máximo una vez por invocación.
2. La clave de búsqueda incluye exactamente MembershipID, UserID, RoleID e InstitutionID.
3. Una coincidencia conserva el estado literal original.
4. Cero coincidencias devuelve MISSING.
5. Más de una coincidencia devuelve AMBIGUOUS.
6. La hoja ausente conserva MISSING.
7. El modo soloVigentes y sus filtros de membresía activa no cambian.
8. No se introduce caché entre solicitudes.

## Revisión estática

- Sintaxis visible: inspección de bucles, JSON.stringify, mapa y retornos.
- Integridad: cambio limitado a la rama histórica y a la inicialización local.
- Lógica: cero/una/múltiples coincidencias, hoja ausente y claves con campos vacíos.
- Concurrencia: índice local por invocación; sin estado compartido.
- Seguridad: la clave conserva todos los campos de tenant/ownership; no se amplían registros visibles.
- Regresión: inspección del modo histórico, modo vigente, caché activa existente y esquema legacy.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** medición y equivalencia histórica con múltiples asignaciones; no bloquea el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-HISTORY-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
