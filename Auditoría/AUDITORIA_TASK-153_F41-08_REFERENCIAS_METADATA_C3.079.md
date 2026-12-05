# Auditoría — TASK-153 / F41-08 — Reutilización de contexto en referencias documentales

**Fecha:** 2026-12-04  
**Sesión:** IMA-ITER-20261204-072  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.078  
**HEAD de entrada:** `7be9fcf0ce1139e96e37db1bfedca9ca63c28d59`

## 1. Alcance y requisitos vigentes
Revisar las lecturas de metadatos documentales entre departamentos en ACCOUNTING y ACADEMIC. Mantener aislamiento institucional, ownership único, política estricta por defecto, concesiones explícitas de solo lectura, allowlists, revocación/expiración y auditoría fail-closed. NDASC 1.8 §4 y §17.8 exigen verificar identidad/permisos en el límite de la acción y reutilizar el contexto dentro de la misma operación, sin autorización interservicio redundante.

## 2. Estado inicial verificado
- ACCOUNTING ya pasaba `lockAlreadyHeld:true` y el helper no adquiría un segundo lock cuando el caller mantenía la sección crítica.
- `getEmployeeDocuments` validaba identidad y permiso una vez antes del lock y pasaba actor/scope al helper; el permiso dinámico ACCOUNTING se evaluaba una vez.
- ACADEMIC ya reutilizaba `referenceAccess._verifiedActor` en el consumidor, sin una segunda consulta de identidad después del helper.
- Gaps reales: ambos helpers abrían otra instancia de SpreadsheetApp aunque el consumidor ya tenía `ss`; ACADEMIC no recibía explícitamente el actor/scope cacheados, repetía la consulta dinámica de permiso y ACCOUNTING no devolvía el departamento derivado del ownership local.

## 3. Implementación
- ACCOUNTING ahora recibe `spreadsheet:ss`, reutiliza el objeto ya abierto y devuelve `_verifiedActor` y `departmentId` derivados del contexto/ownership local.
- ACADEMIC acepta contexto interno opcional de `spreadsheet`, `actor` y `scope`; `getStudentDocuments` pasa los objetos cacheados del request. Los helpers conservan fallback seguro para llamadas independientes.
- ACADEMIC calcula `getDynamicPermissionsForRole` una sola vez y reutiliza el resultado.
- El consumidor ACCOUNTING usa el actor interno devuelto; no se expone actor ni scope en DTO público.
- Se extendieron los contratos de referencia local para medir aperturas de SpreadsheetApp, consultas de identidad/scope/permiso y lock heredado.

## 4. Pruebas y evidencia
- **PASS:** GitHub Actions `Developer Service Registry Contract`, run `47456130183`; `node --test tests/contracts/*.test.js`: 1,438 pruebas, 1,438 PASS, 0 FAIL.
- **PASS:** 16 comprobaciones `node --check` sobre servicios backend y scripts frontend.
- **PASS:** `git diff --check HEAD^ HEAD`.
- **PASS:** 8 verificaciones focalizadas V8 para reutilización de spreadsheet, actor/scope, lock y permiso único.
- **PASS:** contratos negativos existentes de política estricta, grant inválido/revocado/caducado, ownership ambiguo, falta de scope y fallo de auditoría.
- **NOT RUN:** beta real Apps Script/Sheets/Drive.

## 5. Límites preservados
No se cambiaron roles, grants, allowlists, vigencia, revocación, política fail-closed, operaciones públicas ni esquemas. No se agregaron locks ni llamadas a USER. Los helpers independientes conservan su lock y resolución local.

**Resultado:** C3.079 CERRADO. TASK-153 global permanece ABIERTA hasta completar matriz de aceptación transversal y pruebas E2E.


## 6. Matriz CI y límites de ejecución
- **PASS focalizado:** IMA Critical Data Operations, run `47455975622`: 109 + 14 + 11 = 134 contratos PASS; todos los pasos `node --check` y `git diff --check HEAD^ HEAD` PASS.
- **ADVERTENCIA CI:** el workflow Critical termina FAILURE únicamente en la comprobación de diff acumulado desde C3.020 por whitespace histórico en documentos legacy de unidades anteriores. El diff del commit de esta unidad pasa; no se alteraron esos archivos.
- **NOT RUN local:** clone/checkout local no disponible por fallo DNS; el árbol no contiene `package.json` ni entrypoint `cli/bin`. Node.js 24 y `node --test` se ejecutaron en Actions.

**Verificación local:** no se pudo completar checkout por DNS; no se declara ejecución local de Node/CLI. La ausencia de `package.json` y de entrypoint `cli/bin` fue confirmada en el árbol Git no truncado.
