# Plan Maestro IMA — Ciclo 4, parte 137

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-LEGACY-SCOPE-001  
**Criterio matriz:** TASK-153 / criterio 6 — asignaciones legacy y aislamiento institucional  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 100e102373a4dbe13f5335b6251ea2e3baef2a42

## Objetivo y hallazgo

Eliminar la doble lectura de `MembresiasRolesRBAC` al consultar asignaciones de ámbitos con esquema legacy.

En `_getInternalRoleAssignmentsData_`, el bloque legacy lee todas las filas para detectar registros del usuario en otros tenants y después llama a `getUserRoleMembershipState_`, que vuelve a abrir y leer la misma hoja. El snapshot puede incluir un indicador `hasOtherTenantRecords` calculado sobre todas las filas del usuario, preservando incluso instituciones vacías y registros inactivos.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y procesar en memoria los datos recuperados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: leer rangos como arrays y realizar el procesamiento en memoria. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: exponer una propiedad aditiva del snapshot y reutilizarla; no introducir caché global.

## Implementación

Archivo: `backend/user-service/Code.gs`

- `getUserRoleMembershipState_` añade `hasOtherTenantRecords`, calculado cuando cualquier fila del usuario tiene InstitutionID distinto al solicitado.
- La hoja ausente devuelve el indicador en false.
- El bloque legacy usa `initialized` para mantener `LEGACY_ROLE_SCOPE_TENANT_UNVERIFIED` cuando falta la hoja.
- El bloque usa `hasOtherTenantRecords` para conservar `ROLE_MEMBERSHIP_INSTITUTION_MISMATCH`.
- Se elimina la lectura directa previa; el snapshot también se usa para seleccionar la membresía legacy única.
- Los modos current/membership y el historial de asignaciones no cambian.

Contrato añadido: `tests/contracts/user-legacy-role-scope-membership-snapshot.contract.test.js`.

## Criterios de aceptación

1. El bloque legacy lee MembresiasRolesRBAC una sola vez por usuario.
2. Hoja ausente conserva LEGACY_ROLE_SCOPE_TENANT_UNVERIFIED.
3. Cualquier fila del usuario en otro tenant, incluso InstitutionID vacío, conserva mismatch.
4. Los registros locales siguen requiriendo exactamente una membresía vigente coincidente.
5. Si no hay registros externos y la membresía local no es única, conserva LEGACY_ROLE_SCOPE_MEMBERSHIP_AMBIGUOUS.
6. No se modifican filtros de asignación, rol, estado, fechas ni responsabilidad.
7. No se introduce estado compartido.

## Revisión estática

- Sintaxis visible: inspección del nuevo retorno y del bloque legacy.
- Integridad: modificación aditiva del helper y reemplazo del bloque de lectura redundante.
- Lógica: hoja ausente, tenant actual, tenant distinto, institución vacía, registros múltiples.
- Concurrencia: snapshot local; no se añade caché ni estado compartido.
- Seguridad: el control cross-tenant se conserva para cualquier fila del usuario, sin filtrar por estado.
- Regresión: inspección de `getUserRoleMembershipState_` y `_getInternalRoleAssignmentsData_`.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios legacy multiinstitucionales; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-LEGACY-SCOPE-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
