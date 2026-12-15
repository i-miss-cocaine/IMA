# Plan Maestro IMA — Ciclo 4, parte 135

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-LOGIN-001  
**Criterio matriz:** TASK-153 / criterio 6 — selección de rol global con membresía vigente  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** b92d9318480da0be22a47155e45090c231d30ef6

## Objetivo y hallazgo

Evitar la segunda lectura de `MembresiasRolesRBAC` al validar el rol solicitado durante `loginUser`.

El flujo ya obtiene `membershipState` y asigna `availableMemberships = membershipState.memberships`. Si el cliente solicita `activeRoleId`, llamaba a `resolveUserRoleMembership_`, que vuelve a validar configuración y relee el estado de membresías del mismo usuario/institución. La lista disponible ya contiene solo membresías configuradas, activas, vigentes, únicas y del tenant solicitado.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y procesar en memoria los datos recuperados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: lectura en bloque con `getDataRange().getValues()` y operaciones posteriores sobre arrays. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: seleccionar desde el snapshot de membresías ya validado; no introducir caché global ni cambiar reglas de autenticación.

## Implementación

Archivo: `backend/user-service/Code.gs`

- Se conserva la condición que activa el flujo cuando hay `selectedRoleId` o existe la hoja RBAC.
- Se conserva la lectura de `membershipState` y la lista `availableMemberships`.
- La selección explícita filtra el snapshot por `roleId` y exige exactamente una coincidencia.
- La denegación `ROLE_MEMBERSHIP_NOT_ACTIVE` y su mensaje se conservan.
- La selección obligatoria entre múltiples roles y el rechazo cuando no hay roles activos permanecen intactos.

Contrato añadido: `tests/contracts/user-login-role-membership-snapshot.contract.test.js`.

## Criterios de aceptación

1. La selección explícita del rol no vuelve a llamar a `resolveUserRoleMembership_`.
2. Solo se acepta exactamente una membresía activa y vigente del rol solicitado.
3. Rol ausente, inactivo, vencido, futuro, duplicado o no configurado continúa denegado.
4. Sin rol explícito, múltiples membresías siguen exigiendo selección.
5. Sin membresías activas, se conserva `NO_ACTIVE_ROLE_MEMBERSHIPS`.
6. No cambian sesión, identidad, institución, rol ni permisos.
7. No se introduce caché compartida.

## Revisión estática

- Sintaxis visible: inspección de bloque y callback.
- Integridad: cambio de tres líneas a filtro local dentro de la rama selectedRoleId.
- Lógica: rol único, ausente/ambiguo, lista vacía y selección automática revisados.
- Concurrencia: snapshot de una invocación; sin estado compartido.
- Seguridad: la fuente continúa siendo `getUserRoleMembershipState_`, que filtra tenant, unicidad, rol configurado, estado y fechas.
- Regresión: inspección de `loginUser`, `resolveUserRoleMembership_` y helper de estado.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios Apps Script/Sheets de autenticación registrados por separado; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-LOGIN-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
