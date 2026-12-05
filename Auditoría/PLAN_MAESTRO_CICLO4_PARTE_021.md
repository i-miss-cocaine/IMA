# Plan Maestro IMA — Ciclo 4, parte activa 021
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** consolidación canónica provisional; pendientes conflictos de aceptación y revalidación Ciclo 4.

## Método de esta consolidación
Los registros comparten el mismo entregable funcional y se reúnen bajo un ID canónico provisional. Los IDs originales se conservan como aliases de procedencia. No se heredan estados históricos de completado. Las diferencias materiales quedan explícitas; no se resuelven por suposición.

---

## TASK-012 — Control de recepciones parciales, entregas escalonadas y saldos pendientes
**ID canónico provisional:** TASK-012 · **Alias:** F18-TASK01  
**Área/módulo:** Contabilidad / Compras / Recepción e inventario  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Fuentes:** `pendientes/Contabilidad/Pendientes_legacy/Parte_005.md` (TASK-012, blob `429e41e2154f9ee1d3d6e1281cd1d407c5754a30`); `pendientes/Contabilidad/Pendientes_legacy/Parte_001.md` (F18-TASK01, blob `8aaaf9051a0066d92513032a8ca1e8c0441150f1`); Plan Maestro histórico partes 012 y 016.

### Objetivo
Evitar el cierre prematuro de órdenes después de la primera recepción y mantener cantidades solicitadas, recibidas, aceptadas, rechazadas, devueltas y pendientes por partida, con trazabilidad entre orden, recepción y movimientos de inventario.

### Requisitos funcionales y técnicos consolidados
1. Permitir múltiples recepciones por orden y entregas parciales de diferentes artículos en fechas distintas.
2. Mantener acumulados por partida de cantidades solicitadas, recibidas, aceptadas/conformes, rechazadas, devueltas y pendientes; derivar el estado de cada partida y de la orden.
3. Registrar cada recepción como documento independiente en `RecepcionesCompra`, con identificador único `REC-CMP-...`, fecha, responsable, observaciones y adjuntos.
4. Registrar faltantes, sobrantes, productos dañados, incorrectos o rechazados sin contarlos como unidades conformes.
5. Permitir devoluciones posteriores, conservar historial y ajustar existencias en `InventariosKardex`.
6. Mantener saldos pendientes aunque existan recepciones anteriores; permitir consultar todas las recepciones de la orden y sus detalles.
7. Evitar que doble clic, reintento o interrupción de conexión duplique recepciones o movimientos de inventario; mantener vínculo persistente entre orden, recepción y movimientos Kardex.
8. Estados: `PendienteRecepcion`, `RecibidaParcial`, `RecibidaTotal`, `EnDisputa`, `Cancelada`.
9. La orden solo pasa a `RecibidaTotal` cuando todas las partidas estén recibidas y conformes o las cantidades restantes hayan sido formalmente canceladas/resueltas mediante operación autorizada.
10. Componentes: `backend/accounting-service/Code.gs` (`recordPurchaseReceipt`), `OrdenesCompra`, `RecepcionesCompra`, `InventariosKardex`, `recordInventoryMovement`.

### Criterios de aceptación
- Orden de 10 unidades: recibir 5 deja 5 pendientes y estado `RecibidaParcial`; recibir 3 deja 2; recibir las 2 restantes cierra como `RecibidaTotal`.
- Varias partidas y fechas no cierran prematuramente la orden.
- Unidades dañadas/rechazadas no cuentan como conformes; las devoluciones conservan historial y ajustan Kardex.
- Recepciones repetidas no duplican inventario; cada recepción tiene ID único y vínculo con la orden.
- La sobre-recepción se rechaza salvo que una excepción esté formalmente autorizada y trazada, si tal excepción resulta admisible tras resolver el conflicto siguiente.

### Conflicto de aceptación abierto
- TASK-012 permite restringir la sobre-recepción o exigir autorización excepcional documentada.
- F18-TASK01 formula el criterio como no superar las cantidades autorizadas.
- Verificar la política aplicable y definir flujo, permiso, motivo y evidencia antes de decidir si existe una excepción. No asumir que está permitida.

### Evidencia histórica del alias F18-TASK01
Se documentó que `recordPurchaseReceipt` acumula cantidades conformes/rechazadas por partida, conserva saldos pendientes, permite recepciones sucesivas, bloquea sobre-recepción y solo marca `RecibidaTotal` al completar cantidades conformes; también se reportó idempotencia persistente y rollback de Kardex/valoración/recepción/estado. Contrato `accounting-purchase-receipt-partial.test.js` PASS; Department Scope run 44985649501 SUCCESS (139 pasos) y C1.944 run 44968525211 SUCCESS (137 pasos). Evidencia histórica, pendiente de revalidación Ciclo 4.

---

## TASK-013 — Conciliación documental de tres vías entre orden, recepción y factura
**ID canónico provisional:** TASK-013 · **Alias:** F18-TASK02  
**Área/módulo:** Contabilidad / Compras / Cuentas por pagar  
**Prioridad:** P0 · **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN  
**Fuentes:** `pendientes/Contabilidad/Pendientes_legacy/Parte_005.md` y continuación en `Parte_006.md` (TASK-013, blob inicial `429e41e2154f9ee1d3d6e1281cd1d407c5754a30`); `pendientes/Contabilidad/Pendientes_legacy/Parte_002.md` (F18-TASK02, blob `aba9efee0e9cf6cb167bc85780e1bcbc6d736f86`); Plan Maestro histórico partes 012 y 016.

### Objetivo
Impedir que se registren, aprueben o paguen obligaciones por artículos no recibidos o por importes distintos de los autorizados; separar la recepción física del documento fiscal del proveedor.

### Requisitos funcionales y técnicos consolidados
1. Implementar `verifyThreeWayMatch` para comparar:
   - Orden de compra: partidas, cantidades, precios unitarios y condiciones autorizadas.
   - Recepción: cantidades efectivamente recibidas y aceptadas en bodega.
   - Factura: partidas, cantidades, precios, impuestos, descuentos y cargos facturados.
2. Comparar por identificador de producto/servicio, descripción, unidad de medida y relación con la orden.
3. Comparar cantidades pedidas, recibidas, aceptadas y facturadas; comparar precios unitarios, descuentos, impuestos, transporte y otros cargos; calcular diferencias absolutas y porcentuales.
4. Detectar artículos facturados que no figuran en la orden, cantidades facturadas superiores a las recibidas/aceptadas, precios superiores a los autorizados y diferencias de impuestos, descuentos o cargos.
5. Permitir facturación parcial de cantidades realmente recibidas y conformes, y facturas vinculadas a varias recepciones de una misma orden.
6. Bloquear el avance automático a pago ante diferencias no justificadas. Una resolución excepcional debe realizarla un responsable autorizado (Director/Administrador), con permiso verificado, usuario, fecha y justificación persistidos como `DiferenciaAutorizada`; no aceptar flags de autorización del cliente.
7. Separar por completo la recepción física de la factura fiscal. Eliminar la creación automática de facturas ficticias `FCT-REC-...`; la recepción produce su propio documento y movimiento de inventario, no una factura fiscal.
8. Estados: `PendienteConciliacion`, `Conciliada`, `ConDiferencias`, `EnDisputa`, `DiferenciaAutorizada`, `Rechazada`.
9. Dependencia funcional: TASK-012 (origen F18-TASK01). Componentes: `backend/accounting-service/Code.gs` (`recordAccountsPayableExpense`, `verifyThreeWayMatch`), `OrdenesCompra`, `RecepcionesCompra`, `CuentasPorPagarGastos`.

### Criterios de aceptación
- Orden por 10, recepción conforme por 8 y factura por 10: detectar las 2 unidades no recibidas y bloquear aprobación/pago automático.
- Factura con cantidad superior a lo recibido se bloquea; precio superior a lo aprobado muestra diferencia absoluta y porcentual.
- Factura parcial coincidente con cantidades recibidas se concilia.
- Diferencias de impuestos/cargos se desglosan.
- Autorizar una diferencia exige rol autorizado, usuario, fecha y justificación persistidos.
- Una recepción física no crea factura fiscal en `CuentasPorPagarGastos`.
- Reprocesar conciliación no duplica obligaciones ni asientos.
- Ninguna factura con discrepancia no autorizada puede pasar a aprobada para pago.

### Conflicto de aceptación abierto
- F18-TASK02 indica bloqueo ante cualquier diferencia de precio superior a 0% o cantidad no recibida, con estados `EnDisputa` o `RequiereAprobacionDiferencia`.
- TASK-013 contempla tolerancias monetarias parametrizables para redondeo (ejemplo ±L 0.05), pero prohíbe que oculten cantidades no recibidas.
- Definir tolerancia por concepto/moneda y autoridad de configuración. En todos los casos, cantidades no recibidas deben bloquearse; no convertir tolerancia monetaria en tolerancia de cantidad.

### Evidencia histórica del alias F18-TASK02
Se documentó que `recordAccountsPayableExpense` registra facturas con snapshot de partidas, hash e idempotencia; `verifyThreeWayMatch` compara orden, recepciones conformes, proveedor, precios y montos, persiste `EstadoConciliacion`/`DiferenciasJSON` y bloquea el pago ante discrepancias. CI Department Scope run 44979718178 SUCCESS (138 pasos). Evidencia histórica, pendiente de revalidación Ciclo 4.

---

## Trazabilidad y restricciones
- F18-TASK01 y F18-TASK02 se conservan como aliases históricos de TASK-012 y TASK-013; no se eliminan de los backlogs ni de la historia Git.
- Las prioridades originales P0 se conservan. Los estados anteriores de completado/evidencia son históricos y no cierran tareas en Ciclo 4.
- Los conflictos de aceptación permanecen abiertos hasta resolverse con fuente verificable; no se debilitan los controles de inventario ni de pago.
- No se modificó código en esta consolidación documental.
