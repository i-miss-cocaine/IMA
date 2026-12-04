# Plan de implementación — TASK-153 / F41-08 — Inventario institucional

**Registro:** C3.039 · 2026-12-04  
**Auditoría previa:** `Auditoría/AUDITORIA_TASK-153_INVENTARIO_C3.039.md`  
**Rama exclusiva:** `NG_beta_0.0.0.1_work`

## Objetivo
Cerrar el subalcance de inventario con el modelo institucional ya sustentado, reparar únicamente defectos de pruebas y evitar una apertura duplicada del Spreadsheet, sin inventar DepartamentoID ni reducir requisitos.

## Secuencia
1. Mantener `inventoryAssertInstitutionWideScope_` en los puntos de entrada y conservar permiso específico por acción.
2. Corregir la expresión regular inválida en `tests/contracts/accounting-inventory-institution-scope.contract.test.js`; comprobar que el contrato verifica ausencia de lock/ámbito departamental en la consulta de reposición.
3. Alinear el stub de identidad de `getInventoryReplenishmentSuggestions` con el accessor vigente (`catalogActor_`) y mantener una sola autorización, una validación de ámbito institucional, cero locks en lectura.
4. Eliminar la apertura redundante de Spreadsheet en valoración: pasar el objeto abierto y validado desde `withInventoryValuationReadAccess_` a `getValuatedInventoryReportLocked_` y sus consumidores CSV/PDF. No volver a abrir el servicio ni revalidar sesión.
5. Ampliar/ajustar contratos para demostrar una sola apertura, una sola autorización y una sola comprobación de ámbito; preservar la privacidad de exportación PDF y la compatibilidad legacy.
6. Ejecutar contratos focalizados y workflow Developer Service Registry; ejecutar IMA Critical Data Operations si el diff alcanza contratos compartidos. Corregir y repetir los fallos afectados.
7. Revisar diff, registrar resultados reales, checkpoint menor de 20.000 caracteres y commit por la tarea.

## Archivos previstos
- `backend/accounting-service/Code.gs`
- `tests/contracts/accounting-inventory-institution-scope.contract.test.js`
- `tests/contracts/accounting-operational-read-scope.contract.test.js`
- `tests/contracts/accounting-inventory-valuation-access.contract.test.js`
- Registro de auditoría y checkpoint.

## Criterios de aceptación
- Las rutas institucionales mantienen autorización por acción y scope verificado antes de leer/escribir.
- Ninguna ruta deriva departamento desde `SedeCod` o un selector cliente.
- Lecturas sin lock; mutaciones con lock donde corresponda, sin revalidaciones internas redundantes.
- Valoración y exportaciones abren Spreadsheet una sola vez por operación.
- Lecturas legacy no migran ni escriben.
- Contratos focalizados y workflows pertinentes terminan PASS; diff sin errores.
- No se marca TASK-153 global como completada: este cierre cubre solo el subalcance inventario.


## 7. Resultado de ejecución
**Estado del subalcance:** CERRADO en código y contratos. El código reutiliza el Spreadsheet ya validado; las lecturas no bloquean ni migran hojas; se conserva el ámbito institucional y permisos por acción.

**Evidencia:** workflow Developer Service Registry Contract `47438815736`, HEAD `95f14a9c80d31da6b61b75054a39d4e1c5f02ce2`, PASS: 1,421/1,421; runtime focalizado PASS para reporte, CSV y reposición; ver auditoría C3.039 §5.

**Límite:** solo se cierra el subalcance inventario. TASK-153 / F41-08 permanece abierta para recursos institucionales restantes y aceptación beta.
