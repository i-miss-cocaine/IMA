# Plan Maestro IMA — Ciclo 4, parte 133

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-SIGNER-001  
**Criterio matriz:** TASK-153 / criterio 6 — validación de membresía y ámbito del firmante  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 34b9d42223348ca1276ac4658807a116df11d468

## Objetivo y hallazgo

Eliminar una segunda lectura completa de `MembresiasRolesRBAC` durante la validación de un firmante de firma avanzada, sin perder la detección de registros de membresía pertenecientes a otras instituciones.

`assertAdvancedSignatureSignerScope_` ya invoca `getUserRoleMembershipState_(signerId, institutionId)`, que lee la hoja y construye `userRows` con todos los registros del firmante. Después volvía a leer la misma hoja para calcular si el usuario tenía alguna membresía en cualquier institución. Esa condición puede derivarse de `userRows.length > 0` sin otra llamada al servicio Spreadsheet.

## Investigación comparativa

- Google Apps Script, *Best Practices*: minimizar llamadas a servicios y procesar en memoria los datos recuperados. https://developers.google.com/apps-script/guides/support/best-practices
- Google Apps Script, *Extend Google Sheets*: `getDataRange().getValues()` recupera el rango como matriz bidimensional para su procesamiento local. https://developers.google.com/apps-script/guides/sheets
- Decisión IMA: ampliar de forma aditiva el resultado del helper con `hasAnyRecords`; no usar caché global ni alterar la decisión de tenant.

## Implementación

Archivo: `backend/user-service/Code.gs`

- `getUserRoleMembershipState_` devuelve `hasAnyRecords: false` cuando no existe la hoja.
- Cuando existe la hoja, `hasAnyRecords` se calcula con `userRows.length > 0`, que incluye registros de cualquier institución.
- `hasRecords` conserva su significado actual: existen registros del usuario en la institución solicitada.
- `assertAdvancedSignatureSignerScope_` reutiliza `membershipState.hasAnyRecords` y elimina la segunda lectura de la hoja.
- Se conserva la denegación `SIGNATURE_SIGNER_MEMBERSHIP_INSTITUTION_MISMATCH` cuando hay registros solo en otros tenants.
- Los caminos de estudiante/tutor y la selección de membresía activa no cambian.

Contrato añadido: `tests/contracts/user-signature-membership-snapshot.contract.test.js`.

## Criterios de aceptación

1. La lectura de MembresiasRolesRBAC ocurre una sola vez en la validación del firmante.
2. `hasAnyRecords` refleja registros del usuario en cualquier institución, incluidos inactivos o no vigentes, igual que la búsqueda previa.
3. `hasRecords` continúa limitado a la institución solicitada.
4. Ausencia de hoja devuelve ambos indicadores en false.
5. Los registros de otro tenant siguen provocando denegación de mismatch cuando no hay membresía activa en el tenant solicitado.
6. No se altera identidad, rol, selección MembershipID, asignaciones de ámbito ni autorización.
7. No se introduce caché compartida.

## Revisión estática

- Sintaxis visible: inspección de las expresiones nuevas y del bloque condicional.
- Integridad: cambio aditivo en el retorno del helper y reemplazo de las tres líneas de lectura duplicada por una propiedad.
- Lógica: hoja ausente, hoja vacía, registros del mismo tenant, de otro tenant, y membresías activas/inactivas.
- Concurrencia: snapshot de la misma invocación; no se añade estado compartido ni se cambia el lock del flujo superior.
- Seguridad: la detección cross-tenant conserva el universo de filas previo; no se filtran ni amplían permisos.
- Regresión: se inspeccionan todos los retornos del helper y el consumidor `assertAdvancedSignatureSignerScope_`.

**STATIC_REVIEW_PASS** para el cambio focalizado.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions, conforme NDASC 1.15.  
**PENDIENTE_BETA:** escenarios Apps Script/Sheets reales registrados por separado; no bloquean el cierre de código.

## Cierre y continuidad

**TASK-153-RBAC-SIGNER-001: COMPLETADA** por revisión estática. TASK-153 global continúa abierta por las brechas E2E restantes de criterios 3 y 6. Continuar con el siguiente consumidor elegible.
