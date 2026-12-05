# Auditoría — TASK-153 / F41-08 — Referencias documentales locales ACCOUNTING/ACADEMIC

**Fecha:** 2026-12-04  
**Sesión:** IMA-ITER-20261204-072  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.078  
**HEAD de entrada:** `7be9fcf0ce1139e96e37db1bfedca9ca63c28d59`

## 1. Alcance y requisitos vigentes
Revisar la autorización de lecturas de metadatos documentales entre departamentos en ACCOUNTING y ACADEMIC, manteniendo el aislamiento institucional, ownership único, política estricta por defecto, concesiones explícitas de solo lectura, allowlists de campos/documentos, revocación/expiración y auditoría fail-closed. Aplicar NDASC 1.8 §4 y anexos incorporados por referencia, en especial §17.8: identidad y permisos se verifican en el límite de la acción y el contexto se reutiliza durante la misma operación; no introducir autorización interservicio ni rondas redundantes.

## 2. Evidencia inspeccionada
- `backend/accounting-service/Code.gs`: `getEmployeeDocuments`, `authorizeAccountingDepartmentReferenceRead_` y helpers locales de ownership, política, concesiones y auditoría.
- `backend/academic-service/Code.gs`: `getStudentDocuments`, `assertStudentRequestScopeAccess_`, `authorizeAcademicDepartmentReferenceRead_` y helpers locales.
- Contratos: `department-reference-local-authorization.contract.test.js`, `department-reference-local-management.contract.test.js`, `developer-service-registry.contract.test.js`.
- Los contratos existentes cubren ambos servicios, acceso mismo departamento, bloqueo por defecto, concesiones exactas, revocación, caducidad, allowlists, ownership ambiguo, ausencia de departamento activo, fallo de auditoría y lock.
- La rama y HEAD coinciden con C3.078; no se detectó divergencia ni cambios ajenos pendientes.

## 3. Hallazgos accionables
1. **Medio — lock anidado en ACCOUNTING:** `getEmployeeDocuments` mantiene ScriptLock durante la operación y llama a `authorizeAccountingDepartmentReferenceRead_`, que vuelve a intentar adquirir el mismo ScriptLock. El helper debe reconocer el lock ya adquirido por su caller para evitar una segunda adquisición/timeout y conservar la sección crítica única.
2. **Medio — contexto repetido en ACCOUNTING:** `getEmployeeDocuments` elimina el contexto cacheado y revalida identidad y permiso después de adquirir el lock; el helper vuelve a obtener identidad/scope. Esto contradice NDASC 1.8 §4 para una misma operación. Reutilizar actor y scope ya verificados; mantener la autorización específica de lectura de referencia una sola vez.
3. **Bajo — permiso dinámico duplicado:** el helper ACCOUNTING consulta dos veces el mismo permiso para construir la decisión. Reutilizar el resultado único.
4. **Bajo — identidad repetida en ACADEMIC:** después de que el helper local ya obtuvo el actor verificado, el caller vuelve a invocar `getVerifiedAcademicIdentity_`. Reutilizar el actor devuelto internamente por el helper sin incluirlo en la respuesta pública.

## 4. Límites y preservación
No cambiar la política de aislamiento, roles, ownership, esquema de concesiones, campos permitidos, IDs de documentos, TTL/fechas, contratos públicos ni datos institucionales. No usar USER u otro servicio como autoridad de sesión. No ampliar acceso por departamento ni omitir RBAC documental estándar. No modificar flujos no relacionados.

## 5. Riesgos y pruebas requeridas
- Riesgo principal: lock anidado y doble consulta de identidad/permiso; preservar liberación del lock en todas las salidas.
- Verificar lock ya adquirido sin segundo intento, lock independiente en llamadas directas, actor/scope reutilizados, permiso de referencia consultado una vez, y ausencia de nueva lectura de identidad después del helper.
- Mantener pruebas negativas de concesión inválida, expiración, revocación, ownership ambiguo, scope ausente y fallo de auditoría.
- Ejecutar suite Node completa, `node --check` sobre fuentes modificadas y `git diff --check` mediante GitHub Actions si el entorno local no ofrece checkout ejecutable. Beta Apps Script/Sheets/Drive real permanece separada.

**Estado de auditoría:** hallazgos focalizados confirmados; listo para plan e implementación.


## 6. Reinspección del HEAD vigente — corrección de hallazgos
La lectura línea por línea del código actual corrige tres hipótesis de la primera pasada:
- **No hay lock anidado activo:** `getEmployeeDocuments` ya pasa `lockAlreadyHeld:true` y el helper ACCOUNTING adquiere/libera su propio lock solo cuando el caller no lo tiene.
- **ACCOUNTING ya reutiliza actor/scope y permiso único:** el caller valida identidad y permiso una vez antes del lock; pasa actor/scope al helper. El helper calcula `referencePermission` una sola vez. No existe revalidación de identidad/rol dentro del lock en el HEAD actual.
- **ACADEMIC ya reutiliza el actor de salida:** `getStudentDocuments` consume `referenceAccess._verifiedActor`; no vuelve a invocar identidad después del helper.

Hallazgos realmente pendientes:
1. **Reapertura redundante de SpreadsheetApp:** ambos helpers llaman `SpreadsheetApp.openById` aunque el consumidor ya abrió y conserva `ss`. Pasar el objeto de spreadsheet como contexto interno y reutilizarlo.
2. **Contexto cacheado ACADEMIC no pasado explícitamente:** `getStudentDocuments` ya tiene `request._imaVerifiedAcademicIdentity.actor` y `request._imaVerifiedDepartmentScope.scope` tras el control de alcance. Pasarlos al helper para evitar resolver de nuevo actor/scope; mantener fallback seguro para llamadas independientes.
3. **Permiso dinámico ACADEMIC duplicado:** `authorizeAcademicDepartmentReferenceRead_` consulta `getDynamicPermissionsForRole` dos veces. Calcular una vez y reutilizar el booleano.
4. **Departamento de propiedad ACCOUNTING:** devolver `departmentId` desde el ownership local en el resultado interno, para que RBAC documental no dependa de un fallback del payload.

La suite existente confirma el comportamiento actual de lock heredado y actor/scope ACCOUNTING. No se eliminarán controles ya correctos ni se añadirán locks.
