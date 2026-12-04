- **Descripción del Alcance:** Definir una entidad persistente de pagos de proveedores con identificador único, obligación, proveedor, factura, importe, fecha, método, cuenta bancaria, referencia, URL de comprobante, actor autenticado, estado, movimiento de caja asociado y asiento contable relacionado. Cada abono debe conservarse como registro individual sin depender de texto libre en Observaciones. Persistir los campos cuentaBancariaId y comprobanteUrl y relacionarlos con el movimiento y la obligación.
- **Criterios de Aceptación:** Dos abonos de una misma factura generan dos registros independientes; cada registro conserva todos los metadatos; el historial permite reconstruir fecha, importe, cuenta, referencia y comprobante; recargar consultas conserva los datos; ningún abono previo se sobrescribe al registrar otro.

### [AUD-NG-048] Rechazar cualquier pago o nota de crédito que exceda el saldo exacto de la obligación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-048 (TASK-016 / F18-Task06)
- **Dependencias Expuestas:** recordSupplierPayment, applySupplierCreditNote, TotalMonto, SaldoPendiente y TotalAbonado.
- **Descripción del Alcance:** Sustituir la tolerancia que permite exceder el saldo por una validación monetaria estricta basada en importes normalizados a dos decimales. El pago y la nota de crédito nunca podrán exceder el saldo disponible. Definir explícitamente el tratamiento de redondeos sin permitir que el agregado de abonos supere el total liquidable. Mantener invariantes verificables entre total, saldo, pagos y créditos.
- **Criterios de Aceptación:** Un saldo de L 100.00 rechaza L 100.01 y cualquier importe superior; L 100.00 exactos liquidan el saldo; después de cualquier operación SaldoPendiente nunca es negativo y TotalAbonado nunca supera el total pagadero; las pruebas cubren límites de centavos y errores de redondeo.

### [AUD-NG-049] Garantizar consistencia atómica entre pagos, movimientos de caja y asientos contables
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-049 (TASK-016 / F18-Task06)
- **Dependencias Expuestas:** LockService, recordSupplierPayment, applySupplierCreditNote, recordCashBankMovement, recordAccountingJournalEntry, CuentasPorPagarGastos, MovimientosCajaBancos y AsientosContables.
- **Descripción del Alcance:** Rediseñar la secuencia de persistencia para que la obligación, el movimiento financiero y el asiento contable formen una operación consistente. No devolver éxito si falta cualquiera de los registros obligatorios. Implementar control de estado de operación, recuperación/reconciliación idempotente o compensación documentada ante fallos parciales, evitando que una excepción posterior deje saldos modificados sin contrapartida.
- **Criterios de Aceptación:** Si falla la escritura de movimiento o asiento, la operación no se reporta como exitosa ni deja saldo final divergente; cada pago aceptado tiene exactamente un movimiento y un asiento balanceado; las notas de crédito aceptadas tienen su asiento correspondiente; reintentos no duplican ninguno de los registros; se prueban fallos inducidos en cada punto de persistencia.

### [AUD-NG-050] Hacer obligatoria la idempotencia y validar la unicidad de referencias bancarias de pagos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-050 (TASK-016 / F18-Task06)
- **Dependencias Expuestas:** doPost, checkAndRegisterIdempotencyKey, saveIdempotentResult, recordSupplierPayment, referenciaBancaria y entidad de pagos de proveedores.
- **Descripción del Alcance:** Exigir clave de idempotencia para registrar pagos o generar una clave de operación segura en servidor; persistir la relación entre clave, firma del payload y resultado. Validar unicidad de la referencia bancaria según banco/cuenta/proveedor y período definido, con normalización y control de concurrencia. Evitar depender exclusivamente del caché temporal.
- **Criterios de Aceptación:** Un reintento idéntico devuelve el resultado original sin crear otro pago; reutilizar la misma clave con payload distinto se rechaza; una referencia bancaria ya aplicada no puede crear un segundo egreso; la unicidad persiste tras expirar caché y recargar el servicio.

### [AUD-NG-051] Implementar registro central de notas de crédito y deduplicación global por proveedor
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-051 (TASK-016 / F18-Task06)
- **Dependencias Expuestas:** applySupplierCreditNote, CuentasPorPagarGastos, Observaciones, numeroNotaCredito, proveedorId, factura y AsientosContables.
- **Descripción del Alcance:** Crear un registro independiente de notas de crédito comerciales con número, proveedor emisor, factura relacionada, importe, fecha, motivo, documento soporte, obligación, actor, estado de aplicación y asiento contable. Aplicar una restricción de unicidad por emisor/proveedor y número de documento, con control concurrente. Registrar el importe aplicado y su relación con el saldo sin utilizar Observaciones como fuente de verdad.
- **Criterios de Aceptación:** Una nota no puede aplicarse dos veces a la misma obligación ni a obligaciones distintas; una nota de otro proveedor con igual numeración se evalúa conforme a la clave compuesta; cada aplicación conserva evidencia y asiento; el saldo no se reduce si la nota no queda registrada íntegramente.

### [AUD-NG-052] Persistir estados de vencimiento y validar fechas de las obligaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-052 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Medio
- **Dependencias Expuestas:** getSupplierAccountsPayableSummary, FechaVencimiento, EstadoPago, EstadoAprobacion y CuentasPorPagarGastos.
- **Descripción del Alcance:** Validar formato y obligatoriedad de fecha de vencimiento según política; distinguir fecha ausente/inválida de una obligación corriente; persistir o derivar de forma consistente el estado Vencida sin confundirlo con EstadoPago; exponer listas y conteos por rangos de 7, 15 y 30 días, con reglas de inclusión documentadas.
- **Criterios de Aceptación:** Una fecha inválida no se clasifica como Corriente; una obligación con saldo positivo y fecha pasada se identifica como Vencida en consultas y reportes; una obligación pagada no aparece como vencida; las listas y conteos por período coinciden; los estados se reconstruyen correctamente tras recargar.

### [AUD-NG-053] Implementar la interfaz operativa de cuentas por pagar, pagos y notas de crédito
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-053 (TASK-016 / F18-Task06)
- **Archivos Involucrados:** dashboard-contabilidad.html; js/accounting.js; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** fetchApi, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote y getSupplierAccountsPayableSummary.
- **Descripción del Alcance:** Incorporar una sección de cuentas por pagar en el dashboard contable con listado y filtros por proveedor, factura, estado y vencimiento; detalle de obligación e historial de pagos; formulario para registrar abonos con cuenta, referencia y comprobante; formulario para aplicar notas de crédito; consulta de vencimientos y saldos. Respetar RBAC, validación de formularios, bloqueo de doble envío y actualización del estado tras persistencia.
- **Criterios de Aceptación:** Un usuario autorizado consulta obligaciones y vencimientos; registra abonos parciales y observa el historial; aplica notas de crédito únicas; usuarios sin permisos no ven ni ejecutan acciones; los datos sobreviven a recarga y coinciden con backend; los controles impiden doble envío.

### [AUD-NG-054] Sustituir pruebas simuladas de cuentas por pagar por pruebas funcionales sobre operaciones reales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-054 (TASK-016 / F18-Task06)
- **Archivos Involucrados:** backend/accounting-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression/
- **Dependencias Expuestas:** runPhase18PurchasingAndSuppliersRegressionSuite, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote, getSupplierAccountsPayableSummary, SpreadsheetApp y AsientosContables.
- **Descripción del Alcance:** Reemplazar o complementar REG-F18-06 y REG-F18-08 con pruebas aisladas que invoquen las funciones reales mediante dobles controlados de persistencia o un Spreadsheet de prueba. Verificar sobrepagos en límites de centavos, duplicidad de referencias, aplicación global de notas, bloqueo por conciliación, fallos de persistencia, asientos balanceados, vencimientos y recuperación de estado. No considerar aserciones de presencia de cadenas como evidencia funcional.
- **Criterios de Aceptación:** Las pruebas ejecutan las funciones de negocio reales; verifican valores persistidos y relaciones entre hojas; incluyen fallos inducidos y reintentos; prueban permisos y casos límite; la suite demuestra que ningún pago aceptado carece de movimiento o asiento; se documentan resultados reproducibles y cobertura por requisito.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1323-1355; clave TASK-017; asignación única: Contabilidad -->

---

<!-- ID: TASK-017 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-017] Implementar el compromiso presupuestario formal al aprobar órdenes de compra
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.6), Sección E y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Control preventivo del gasto, protección presupuestaria y concurrencia)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`approvePurchaseOrder`, `checkBudgetAvailability`)
  - `PresupuestosInstitucionales`
  - `OrdenesCompra`
- **Dependencias Expuestas:** `PresupuestosInstitucionales`, `OrdenesCompra`, `checkBudgetAvailability`, `LockService`
- **Descripción del Alcance:**
  La disponibilidad presupuestaria se consulta mediante `checkBudgetAvailability`, pero la aprobación de una orden de compra no reserva formalmente el importe correspondiente en el presupuesto. Esto permite que múltiples órdenes concurrentes consuman la misma disponibilidad sin que el sistema detecte el sobregiro en tiempo real.
  Requerimientos Funcionales Detallados:
  1. Reserva atómica del compromiso presupuestario:
     - Al formalizar la aprobación de una orden de compra en `approvePurchaseOrder`, adquirir un candado de script (`LockService.getScriptLock()`) y verificar la disponibilidad presupuestaria real.
     - Si hay disponibilidad, incrementar automáticamente el campo `montoComprometido` en `PresupuestosInstitucionales` para la partida y centro de costo correspondientes.
     - Saldo disponible recalculado: `saldoDisponible = montoAprobado - montoComprometido - montoEjecutado`.
     - Impedir que dos órdenes concurrentes reserven fondos sobre el mismo saldo disponible simultáneamente.
  2. Ciclo de vida y liberación de compromisos:
     - Distinguir claramente: Presupuesto asignado, Importe comprometido (por órdenes aprobadas), Importe ejecutado (por facturas recibidas) e Importe disponible.
     - Al facturar o liquidar la orden, transferir el monto desde `montoComprometido` hacia `montoEjecutado`.
     - Si una orden de compra se cancela o reduce su importe mediante modificación autorizada, liberar inmediatamente el compromiso presupuestario no ejecutado.
     - Permitir autorizaciones extraordinarias de sobregiro presupuestario exclusivamente al rol `Director` o `Administrador`, emitiendo el log estructurado `BUDGET_OVERRUN_ALERT` con justificación obligatoria.
- **Criterios de Aceptación:**
  - Aprobar una orden de compra incrementa de inmediato el `montoComprometido` de la partida presupuestaria.
  - Una segunda orden procesada inmediatamente después consulta el saldo disponible ya descontado.
  - Se bloquea la aprobación de órdenes concurrentes que conjuntamente superen el presupuesto disponible.
  - La cancelación formal de una orden de compra libera el compromiso devolviendo los fondos a disponibilidad.
  - Reducir el importe de una orden ajusta la diferencia en el compromiso de forma trazable.
  - Las autorizaciones de sobregiro quedan auditadas con usuario directivo responsable y motivo.
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.
- **Cierre C1.954:** transferencia idempotente de compromisos a ejecución al aprobar facturas conciliadas; reducción autorizada de órdenes Aprobadas no emitidas con liberación proporcional del compromiso no ejecutado y ledger de auditoría append-only; excepciones extraordinarias de sobregiro solo para Director/Administrador, justificación obligatoria y log BUDGET_OVERRUN_ALERT. La reducción se bloquea después de emitir PDF, registrar recepción o factura, o crear ejecución; el backend conserva el cierre fail-closed y rollback.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1400-1460; clave TASK-019; asignación única: Contabilidad -->

---

<!-- ID: TASK-019 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-019] Corrección integral del control de existencias multialmacén
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-02), Sección G (Defecto 1) y Plan de Trabajo F19-01
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad física de inventarios, auditoría por bodega, prevención de saldos inconsistentes y desabastecimiento)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordInventoryMovement`, `getInventoryKardex`, `transferInventoryStock`)
  - `InventariosKardex`
  - `AlmacenesUbicaciones`
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosKardex`, `AlmacenesUbicaciones`, `recordPurchaseReceipt`. Es la base para las tareas posteriores de transferencias, lotes, valorización y consumo de materiales.
- **Descripción del Alcance:**
  El Kardex calcula el saldo de un artículo considerando los movimientos de todas las ubicaciones indistintamente, sin separar las existencias correspondientes a cada almacén. Esto ocasiona que el saldo de una bodega se mezcle con el de otras, generando información incorrecta sobre las existencias reales en cada instalación.
  Requerimientos Funcionales Detallados:
  1. Cálculo de existencias independiente y multidimensional:
     - Implementar un mecanismo de cálculo de existencias independiente por combinación estricta de:
       * Código del artículo (`itemCodigo`).
       * Almacén (`almacenId` / `sedeCod`).
       * Ubicación física (`ubicacionResponsable` / `ubicacionId`).
       * Lote, cuando corresponda.
       * Número de serie, cuando corresponda.
     - Cada movimiento debe actualizar exclusivamente el saldo de la ubicación física afectada.
  2. Saldos y estados simultáneos de inventario:
     - El sistema debe calcular y mantener simultáneamente en tiempo real:
       * Existencia por ubicación física.
       * Existencia consolidada por almacén.
       * Existencia total institucional.
       * Cantidad reservada (por solicitudes aprobadas no entregadas).
       * Cantidad disponible para consumo (`disponible = existenciaFisica - reservada`).
       * Cantidad en tránsito entre almacenes.
  3. Consultas y filtrado en Kardex:
     - Permitir filtrar por almacén, ubicación, artículo, categoría y período de fechas.
     - Cada fila de movimiento debe conservar: saldo anterior de la ubicación, cantidad del movimiento, saldo posterior de la ubicación, usuario responsable, fecha y hora exacta, documento de origen y referencia del movimiento relacionado (cuando exista).
