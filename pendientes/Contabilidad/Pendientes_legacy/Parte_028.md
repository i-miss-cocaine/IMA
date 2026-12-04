- **Criterios de Aceptación:** Una factura vinculada a compra no puede quedar Aprobada ni recibir pagos si no existe resultado satisfactorio de Three-Way Match; omitir orden o partidas no evita el control; una discrepancia bloquea pagos; un bypass no autorizado es rechazado; el resultado y actor autorizado quedan persistidos y son consultables.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-047 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-047] Crear un registro estructurado e inmutable del detalle de cada pago parcial a proveedores
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-047 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento contable; dashboard-contabilidad.html; js/accounting.js
- **Dependencias Expuestas:** CuentasPorPagarGastos, recordSupplierPayment, recordCashBankMovement, MovimientosCajaBancos, cuentaBancariaId, comprobanteUrl y AsientosContables.
- **Descripción del Alcance:** Definir una entidad persistente de pagos de proveedores con identificador único, obligación, proveedor, factura, importe, fecha, método, cuenta bancaria, referencia, URL de comprobante, actor autenticado, estado, movimiento de caja asociado y asiento contable relacionado. Cada abono debe conservarse como registro individual sin depender de texto libre en Observaciones. Persistir los campos cuentaBancariaId y comprobanteUrl y relacionarlos con el movimiento y la obligación.
- **Criterios de Aceptación:** Dos abonos de una misma factura generan dos registros independientes; cada registro conserva todos los metadatos; el historial permite reconstruir fecha, importe, cuenta, referencia y comprobante; recargar consultas conserva los datos; ningún abono previo se sobrescribe al registrar otro.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-048 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-048] Rechazar cualquier pago o nota de crédito que exceda el saldo exacto de la obligación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-048 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordSupplierPayment, applySupplierCreditNote, TotalMonto, SaldoPendiente y TotalAbonado.
- **Descripción del Alcance:** Sustituir la tolerancia que permite exceder el saldo por una validación monetaria estricta basada en importes normalizados a dos decimales. El pago y la nota de crédito nunca podrán exceder el saldo disponible. Definir explícitamente el tratamiento de redondeos sin permitir que el agregado de abonos supere el total liquidable. Mantener invariantes verificables entre total, saldo, pagos y créditos.
- **Criterios de Aceptación:** Un saldo de L 100.00 rechaza L 100.01 y cualquier importe superior; L 100.00 exactos liquidan el saldo; después de cualquier operación SaldoPendiente nunca es negativo y TotalAbonado nunca supera el total pagadero; las pruebas cubren límites de centavos y errores de redondeo.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-049 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-049] Garantizar consistencia atómica entre pagos, movimientos de caja y asientos contables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-049 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** LockService, recordSupplierPayment, applySupplierCreditNote, recordCashBankMovement, recordAccountingJournalEntry, CuentasPorPagarGastos, MovimientosCajaBancos y AsientosContables.
- **Descripción del Alcance:** Rediseñar la secuencia de persistencia para que la obligación, el movimiento financiero y el asiento contable formen una operación consistente. No devolver éxito si falta cualquiera de los registros obligatorios. Implementar control de estado de operación, recuperación/reconciliación idempotente o compensación documentada ante fallos parciales, evitando que una excepción posterior deje saldos modificados sin contrapartida.
- **Criterios de Aceptación:** Si falla la escritura de movimiento o asiento, la operación no se reporta como exitosa ni deja saldo final divergente; cada pago aceptado tiene exactamente un movimiento y un asiento balanceado; las notas de crédito aceptadas tienen su asiento correspondiente; reintentos no duplican ninguno de los registros; se prueban fallos inducidos en cada punto de persistencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-050 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-050] Hacer obligatoria la idempotencia y validar la unicidad de referencias bancarias de pagos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-050 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** doPost, checkAndRegisterIdempotencyKey, saveIdempotentResult, recordSupplierPayment, referenciaBancaria y entidad de pagos de proveedores.
- **Descripción del Alcance:** Exigir clave de idempotencia para registrar pagos o generar una clave de operación segura en servidor; persistir la relación entre clave, firma del payload y resultado. Validar unicidad de la referencia bancaria según banco/cuenta/proveedor y período definido, con normalización y control de concurrencia. Evitar depender exclusivamente del caché temporal.
- **Criterios de Aceptación:** Un reintento idéntico devuelve el resultado original sin crear otro pago; reutilizar la misma clave con payload distinto se rechaza; una referencia bancaria ya aplicada no puede crear un segundo egreso; la unicidad persiste tras expirar caché y recargar el servicio.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-051 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-051] Implementar registro central de notas de crédito y deduplicación global por proveedor
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-051 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento contable; dashboard-contabilidad.html; js/accounting.js
- **Dependencias Expuestas:** applySupplierCreditNote, CuentasPorPagarGastos, Observaciones, numeroNotaCredito, proveedorId, factura y AsientosContables.
- **Descripción del Alcance:** Crear un registro independiente de notas de crédito comerciales con número, proveedor emisor, factura relacionada, importe, fecha, motivo, documento soporte, obligación, actor, estado de aplicación y asiento contable. Aplicar una restricción de unicidad por emisor/proveedor y número de documento, con control concurrente. Registrar el importe aplicado y su relación con el saldo sin utilizar Observaciones como fuente de verdad.
- **Criterios de Aceptación:** Una nota no puede aplicarse dos veces a la misma obligación ni a obligaciones distintas; una nota de otro proveedor con igual numeración se evalúa conforme a la clave compuesta; cada aplicación conserva evidencia y asiento; el saldo no se reduce si la nota no queda registrada íntegramente.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-052 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-052] Persistir estados de vencimiento y validar fechas de las obligaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-052 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento contable; dashboard-contabilidad.html; js/accounting.js
- **Dependencias Expuestas:** getSupplierAccountsPayableSummary, FechaVencimiento, EstadoPago, EstadoAprobacion y CuentasPorPagarGastos.
- **Descripción del Alcance:** Validar formato y obligatoriedad de fecha de vencimiento según política; distinguir fecha ausente/inválida de una obligación corriente; persistir o derivar de forma consistente el estado Vencida sin confundirlo con EstadoPago; exponer listas y conteos por rangos de 7, 15 y 30 días, con reglas de inclusión documentadas.
- **Criterios de Aceptación:** Una fecha inválida no se clasifica como Corriente; una obligación con saldo positivo y fecha pasada se identifica como Vencida en consultas y reportes; una obligación pagada no aparece como vencida; las listas y conteos por período coinciden; los estados se reconstruyen correctamente tras recargar.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-053 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-053] Implementar la interfaz operativa de cuentas por pagar, pagos y notas de crédito
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-053 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** dashboard-contabilidad.html; js/accounting.js; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** fetchApi, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote y getSupplierAccountsPayableSummary.
- **Descripción del Alcance:** Incorporar una sección de cuentas por pagar en el dashboard contable con listado y filtros por proveedor, factura, estado y vencimiento; detalle de obligación e historial de pagos; formulario para registrar abonos con cuenta, referencia y comprobante; formulario para aplicar notas de crédito; consulta de vencimientos y saldos. Respetar RBAC, validación de formularios, bloqueo de doble envío y actualización del estado tras persistencia.
- **Criterios de Aceptación:** Un usuario autorizado consulta obligaciones y vencimientos; registra abonos parciales y observa el historial; aplica notas de crédito únicas; usuarios sin permisos no ven ni ejecutan acciones; los datos sobreviven a recarga y coinciden con backend; los controles impiden doble envío.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-054 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-054] Sustituir pruebas simuladas de cuentas por pagar por pruebas funcionales sobre operaciones reales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-054 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression/
- **Dependencias Expuestas:** runPhase18PurchasingAndSuppliersRegressionSuite, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote, getSupplierAccountsPayableSummary, SpreadsheetApp y AsientosContables.
- **Descripción del Alcance:** Reemplazar o complementar REG-F18-06 y REG-F18-08 con pruebas aisladas que invoquen las funciones reales mediante dobles controlados de persistencia o un Spreadsheet de prueba. Verificar sobrepagos en límites de centavos, duplicidad de referencias, aplicación global de notas, bloqueo por conciliación, fallos de persistencia, asientos balanceados, vencimientos y recuperación de estado. No considerar aserciones de presencia de cadenas como evidencia funcional.
- **Criterios de Aceptación:** Las pruebas ejecutan las funciones de negocio reales; verifican valores persistidos y relaciones entre hojas; incluyen fallos inducidos y reintentos; prueban permisos y casos límite; la suite demuestra que ningún pago aceptado carece de movimiento o asiento; se documentan resultados reproducibles y cobertura por requisito.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-079 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-079] Evitar que el catálogo devuelva servicios de ejemplo o éxito ante errores de lectura
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-079 (TASK-047 / F23-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/developer-service/Code.gs
- **Dependencias Expuestas:** getCentralServiceRegistry, CatalogoServicios, defaultServices y JSON.parse.
- **Descripción del Alcance:** Separar explícitamente datos de demostración de datos institucionales. Cuando el catálogo esté vacío, devolver una colección vacía o un estado de inicialización; ante errores de lectura/parseo, devolver error observable y registrar incidente sin presentar el fallback como inventario real.
- **Criterios de Aceptación:** Un catálogo vacío devuelve cero servicios reales; un error de lectura no se convierte en status success con datos de ejemplo; ningún propietario/Spreadsheet ficticio se presenta como registrado; las respuestas distinguen demo, vacío y error.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-096 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-096] Rectificar de forma aditiva el estado contradictorio de TASK-050
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-096 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** Pendientes.md; ChangesLogs.txt; Auditoria.txt
- **Dependencias Expuestas:** Encabezado [ ] de TASK-050, campo Estado [ ] Pendiente, criterios de aceptación y registro histórico de ChangesLogs.txt.
- **Descripción del Alcance:** Determinar el estado administrativo de TASK-050 a partir de la verificación funcional y la revisión correspondiente. Documentar la rectificación mediante una anotación aditiva y trazable, sin borrar ni reescribir el registro histórico original. No declarar cumplimiento mientras existan criterios de aceptación no satisfechos.
- **Criterios de Aceptación:** El inventario permite identificar inequívocamente el estado de TASK-050; la rectificación conserva el encabezado y contenido históricos; la decisión se apoya en evidencias y revisión formal; las tareas derivadas permanecen vinculadas a AUD-NG-091 a AUD-NG-096.
- **Resolución C1.417:** el histórico de TASK-050 presentaba `[X]` en encabezado y `[ ] Pendiente` en estado interno; el backlog canónico actual ya presenta ambos como pendientes y mantiene ocho criterios sin marcar. Se añade conciliación en el bloque TASK-050, sin reescribir historia ni cambiar su estado. AUD-NG-091 a AUD-NG-096 siguen vinculadas. Se cumplen los criterios de esta tarea documental.
- **Evidencia:** commit histórico `40c9e15f85224f716d0ddfa597b72e1142ed0191`, blob `bd6b1e573e3eda36e34af2a8c83f0483673026a0`; HEAD previo `b055ecf685ad7a6a2d18bd11323767dd772bbe76`, blob actual `0f82e33a8c62a4bb31b9b1280d10d0838f213c94`; ocho criterios de TASK-050 abiertos.
- **Estado:** Pendiente.

---

<!-- ID: AUD-NG-098 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-098] Eliminar datos ficticios de los resultados institucionales
