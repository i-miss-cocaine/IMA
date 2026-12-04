# Auditoría y cierre — TASK-153 / F41-08 — Inventario institucional

**Registro:** C3.039 · 2026-12-04
**Sesión:** continuación de IMA-ITER-20261204-031
**Rama autorizada:** `NG_beta_0.0.0.1_work`
**HEAD de código verificado:** `95f14a9c80d31da6b61b75054a39d4e1c5f02ce2`
**HEAD de rama base verificado:** `44d9891132332e692dbe2ba8602b41f50a508a59` (sin cambios)
**Alcance:** ubicaciones, Kardex, reportes valorizados/exportaciones, conteos físicos, movimientos/transferencias, reposición y controles operativos de lectura relacionados.

## 1. Resultado

**Estado: subalcance inventario cerrado en código/CI.**

Se completó el subalcance de inventario institucional. No se declara completada TASK-153 en su totalidad: permanecen los demás subalcances indicados por el Plan Maestro.

## 2. Requisitos y decisión de modelo

- Se aplicó `Normas_Desarollo.md` como única normativa operativa, en particular el límite de autorización de una vez por acción y la separación entre lecturas y mutaciones.
- El esquema `AlmacenesUbicaciones` contiene `UbicacionID, SedeCod, NombreUbicacion, TipoArea, ResponsableUserId, Estado, Observaciones`; no contiene `DepartamentoID` ni una relación canónica de ownership departamental.
- No se infiere departamento desde `SedeCod`, nombre, responsable ni datos enviados por el cliente. Las operaciones de este modelo se mantienen bajo ámbito institucional verificado.
- `activeDepartmentId` no concede ni reduce acceso al inventario institucional.

## 3. Implementación y revisión

- Los puntos de entrada de ubicaciones, Kardex, conteos, movimientos, transferencias/recepción, valoración y reposición validan permiso específico y ámbito institucional.
- La autorización de identidad/acción se realiza una vez en el límite. Se retiraron revalidaciones redundantes dentro del lock en operaciones de inventario y activos; los locks permanecen en mutaciones que necesitan serialización.
- Las lecturas no adquieren locks y no crean/migran hojas ni completan encabezados de forma implícita. Las filas legacy se leen sin reescritura.
- La creación de requisiciones valida el departamento explícito antes del lock. Las órdenes de mantenimiento resuelven el ámbito del activo como comprobación de recurso, sin repetir autenticación/autorización.
- Reportes valorizados y exportaciones reutilizan el mismo objeto Spreadsheet validado en el límite; el helper de cálculo admite un objeto ya abierto y evita una segunda apertura.
- La exportación PDF conserva la exigencia de privacidad y elimina el archivo si no puede garantizarla.
- Las lecturas de depreciación de activos y tarifas de servicios se dejaron sin lock y sin creación de hojas durante la consulta.

## 4. Archivos de código y contratos

- `backend/accounting-service/Code.gs`
- `tests/contracts/accounting-inventory-institution-scope.contract.test.js`
- `tests/contracts/accounting-inventory-transfer-scope.contract.test.js`
- `tests/contracts/accounting-inventory-write-permissions.contract.test.js`
- `tests/contracts/accounting-inventory-valuation-access.contract.test.js`
- `tests/contracts/accounting-operational-read-scope.contract.test.js`
- `tests/contracts/accounting-asset-depreciation-scope-permissions.contract.test.js`

## 5. Verificación

- **Developer Service Registry Contract:** PASS en HEAD `95f14a9c80d31da6b61b75054a39d4e1c5f02ce2`, ejecución `47438815736`.
- **Node.js:** `1421/1421` contratos PASS mediante `node --test tests/contracts/*.test.js`.
- **Sintaxis:** `node --check` PASS para los archivos Apps Script y JavaScript incluidos en el workflow.
- **Diff:** `git diff --check` PASS en la ejecución Developer.
- **IMA Critical Data Operations:** la ejecución previa ejecutó `109/109` contratos PASS, pero terminó fallando el chequeo final de whitespace por espacios finales en estos documentos C3.039. Los espacios finales se eliminan en este registro; la ejecución crítica sobre el checkpoint actualizado queda pendiente de confirmación.
- **CLI:** el repositorio no contiene `package.json`, paquete CLI ni comando/entrypoint CLI independiente. No existe una prueba CLI separada que pueda ejecutarse; la validación disponible del proyecto es la suite Node de contratos y los chequeos de sintaxis del workflow.

## 6. Hallazgos y dependencias

- No se justifica agregar `DepartamentoID` al modelo de ubicaciones sin requisito y fuente de verdad.
- No quedan bloqueos de código/contratos para el subalcance inventario.
- La validación real con Apps Script, Google Sheets y Drive corresponde a los escenarios beta aplicables; no se usa una actividad institucional ajena a la plataforma como bloqueo de código.
- `BETA-FUNC-172` permanece pendiente para el subalcance de comunicados/noticias; no es requisito para cerrar el subalcance inventario.
- TASK-153 / F41-08 sigue abierta para los recursos restantes. El siguiente subalcance elegible es auditar `getNews`, `getIdempotencyPayloadSignature` y los duplicados del flujo de justificaciones de ausencia.
