# Plan de implementación — TASK-153 / F41-08 — Inventario institucional

**Registro:** C3.039 · 2026-12-04
**Auditoría:** `Auditoría/AUDITORIA_TASK-153_INVENTARIO_C3.039.md`
**Rama exclusiva:** `NG_beta_0.0.0.1_work`
**Estado:** Subalcance cerrado en código/CI; TASK-153 global continúa abierta.

## Objetivo

Cerrar el subalcance de inventario conforme al modelo institucional existente, sin inventar ownership departamental, manteniendo autorización por acción, lecturas no mutantes y locks únicamente donde la mutación requiere serialización.

## Ejecución y resultado

1. **Modelo y alcance — completado.** Se verificó que `AlmacenesUbicaciones` no contiene `DepartamentoID` ni ownership departamental canónico. Se conserva ámbito institucional verificado; no se deriva desde `SedeCod` ni desde el cliente.
2. **Ubicaciones, Kardex y conteos — completado.** Las rutas aplicables validan permiso y ámbito institucional; las lecturas conservan filas legacy y no crean/migran hojas.
3. **Movimientos, transferencias y recepción — completado.** Se mantiene el lock de las mutaciones; la autorización y el ámbito se comprueban en el límite, sin repetir actor/permiso dentro del lock.
4. **Reposición — completado.** La consulta es una lectura institucional sin lock; la política de reposición es una mutación con lock y permiso específico.
5. **Valorización y exportaciones — completado.** `withInventoryValuationReadAccess_` pasa el mismo Spreadsheet validado a `getValuatedInventoryReportLocked_` y a los exportadores CSV/PDF. Contrato de una sola apertura. La privacidad PDF sigue siendo obligatoria.
6. **Lecturas operativas relacionadas — completado.** Las consultas de depreciación de activos y tarifas no adquieren lock ni crean hojas durante la lectura.
7. **Contratos — completado.** Se alinearon los contratos de ámbito institucional, transferencias, permisos de escritura, valoración, lecturas operativas y depreciación.
8. **Verificación — PASS en código/Node.** Developer Service Registry `47438815736`: `1421/1421` contratos Node PASS, `node --check` PASS y `git diff --check` PASS. La ejecución IMA Critical anterior ejecutó `109/109` contratos PASS, pero falló únicamente en el chequeo final de whitespace de estos documentos; el re-run después de su limpieza debe confirmar el cierre crítico.
9. **Registro — completado.** Auditoría, plan e índice de checkpoints actualizados. No se declara completada TASK-153 global.

## Archivos principales

- `backend/accounting-service/Code.gs`
- `tests/contracts/accounting-inventory-institution-scope.contract.test.js`
- `tests/contracts/accounting-inventory-transfer-scope.contract.test.js`
- `tests/contracts/accounting-inventory-write-permissions.contract.test.js`
- `tests/contracts/accounting-inventory-valuation-access.contract.test.js`
- `tests/contracts/accounting-operational-read-scope.contract.test.js`
- `tests/contracts/accounting-asset-depreciation-scope-permissions.contract.test.js`

## Siguiente tarea elegible

Continuar TASK-153 / F41-08 con `getNews`, `getIdempotencyPayloadSignature` y la prevención de duplicados del flujo de justificaciones de ausencia. No reabrir los subalcances cerrados en C3.037 y C3.039.
