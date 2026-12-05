# Plan — TASK-153 / F41-08 — Reutilización de contexto de referencias documentales

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_F41-08_REFERENCIAS_METADATA_C3.079.md`  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD revalidado:** `9023d806544e3b26a38757dfa9cf5582c0feedef`

## Secuencia corregida
1. Mantener el lock heredado ACCOUNTING: `getEmployeeDocuments` ya pasa `lockAlreadyHeld:true`; el helper no adquiere ni libera el lock del caller.
2. Pasar `spreadsheet:ss` al contexto del helper ACCOUNTING; usarlo en vez de volver a abrir SpreadsheetApp.
3. Mantener actor/scope ACCOUNTING ya verificados y permiso único; no añadir revalidaciones.
4. Extender el helper ACADEMIC con contexto interno opcional (`spreadsheet`, `actor`, `scope`) y fallback para llamadas independientes.
5. En `getStudentDocuments`, pasar los objetos cacheados `request._imaVerifiedAcademicIdentity.actor` y `request._imaVerifiedDepartmentScope.scope`, junto con `ss`.
6. Calcular `getDynamicPermissionsForRole` una sola vez en el helper ACADEMIC; devolver `departmentId` desde ownership en ambos helpers.
7. Añadir contratos estáticos/deterministas de reutilización y preservar los contratos negativos existentes.
8. Ejecutar suite Node, `node --check`, `git diff --check` y GitHub Actions; registrar evidencia y checkpoint C3.079.

## Criterios de aceptación
- No hay apertura duplicada de SpreadsheetApp dentro de los helpers cuando el caller ya entrega `ss`.
- ACADEMIC reutiliza el actor y scope cacheados en el mismo request.
- Permiso dinámico ACADEMIC consultado una sola vez.
- ACCOUNTING conserva el lock del caller, actor/scope y permiso único existentes.
- `departmentId` procede del ownership verificado localmente.
- Fallback de helpers independientes mantiene su lock y validación local.
- No se modifica el DTO público, grants, allowlists, vigencia, revocación ni política fail-closed.

## Límites
No cambiar los flujos de negocio ni otros endpoints. No introducir autorización interservicio, secretos, nuevos locks o revalidación de identidad dentro de la sección crítica. Beta real Apps Script/Sheets/Drive permanece separada.
