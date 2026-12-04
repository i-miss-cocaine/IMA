### [ ] [AUD-NG-021] Completar el cálculo anualizado del ISR con saldo pendiente y parámetros por ejercicio
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-021
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, PoliticasFiscales, PlanillasNomenclatura, retenciones ISR históricas
- **Descripción del Alcance:** Proyectar ingresos conforme a meses efectivos restantes, restar retenciones acumuladas y distribuir el saldo anual pendiente. Leer tramos, deducciones y vigencias desde parámetros fiscales versionados, sin constantes anuales hardcodeadas.
- **Criterios de Aceptación:** Casos de ingreso a mitad de año, aumento salarial y retenciones previas coinciden con cálculo independiente basado en tabla oficial del ejercicio; planillas históricas conservan los parámetros aplicados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-022 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-022] Parametrizar aportaciones patronales y demostrar su contabilización
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-022
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, PoliticasFiscales, PlanillasNomenclatura, AsientosContables
- **Descripción del Alcance:** Obtener porcentajes, techos, bases y vigencias patronales desde políticas versionadas. Integrar el gasto y pasivo patronal al asiento contable automático sin afectar el salario neto del trabajador.
- **Criterios de Aceptación:** Cada período usa parámetros vigentes; se preservan versiones históricas; el asiento patronal cuadra por partida doble y no se duplica ante reintentos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-023 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-023] Sustituir pruebas simuladas de compras e inventario por pruebas de comportamiento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-023
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs, tests/regression/
- **Dependencias Expuestas:** runPhase18PurchasingAndSuppliersRegressionSuite, runPhase19InventoryAndAssetsRegressionSuite, persistencia, Kardex, compras y activos
- **Descripción del Alcance:** Hacer que las pruebas ejerciten funciones de producción mediante dependencias aisladas, datos controlados y verificaciones de persistencia, permisos, concurrencia y rollback. Mantener separadas las pruebas de lógica pura y las de integración.
- **Criterios de Aceptación:** Cada criterio de aceptación de F18/F19 tiene una prueba que invoca el flujo real; las pruebas detectan errores de persistencia y no solo resultados calculados en variables locales.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-028 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-028] Completar el cálculo, cierre, boletas y contabilización de beneficios extraordinarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-028
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculateExtraordinaryPayroll, updatePayrollPeriodStatus, generatePayrollReceiptPDF, ContratosLaborales, ExpedientesLaborales, PlanillasNomenclatura, AnticiposPrestamosEmpleado, BoletasPago, AsientosContables, recordAccountingJournalEntry
- **Descripción del Alcance:** Ajustar el motor de décimo tercer y décimo cuarto mes para calcular el beneficio considerando la vigencia de cada contrato y los cambios salariales dentro del período de acumulación, conforme a la regla salarial aplicable. Corregir el cálculo de aportaciones patronales del cierre genérico para que los valores cero explícitos de beneficios extraordinarios no activen tasas de respaldo. Implementar la emisión y persistencia de una boleta PDF individual vinculada inequívocamente a planillaId y empleadoId. Generar asientos contables específicos y diferenciados para el pasivo y gasto de cada beneficio, conservando el ciclo de aprobación/cierre y evitando contabilizaciones duplicadas.
- **Criterios de Aceptación:** Los períodos con más de un contrato o cambio salarial se calculan por tramos y con base salarial verificable; los beneficios extraordinarios con aportaciones patronales en cero conservan esos ceros al aprobarse/cerrarse; cada empleado obtiene un PDF real almacenado y vinculado a la planilla y al beneficio correctos; cada planilla extraordinaria genera un asiento equilibrado con cuentas diferenciadas; la misma planilla no puede generar boletas o asientos duplicados; las pruebas cubren períodos completos, ingresos/salidas parciales, cambios contractuales, anticipos, aprobación y cierre.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-033 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-033] Validar importes contables y vincular las aprobaciones de compra con la identidad verificada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-033 (F11-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordAccountingJournalEntry, verifyAccountingIntegrity, approvePurchaseOrder, createPurchaseOrder, validateRolePermission, AsientosContables, OrdenesCompra
- **Descripción del Alcance:** Rechazar importes no numéricos, NaN e infinitos antes de calcular el equilibrio. Unificar los campos débito/crédito entre registro y verificación. Obtener al aprobador exclusivamente de _verifiedUserId y derivar al solicitante de la sesión verificada; impedir que userId, actorId, authenticatedUserId o solicitanteUserId del payload suplanten a los actores reales.
- **Criterios de Aceptación:** Un asiento con texto no numérico o valores no finitos es rechazado y nunca queda Asentado; el verificador detecta desequilibrios con los campos persistidos; el aprobador coincide con _verifiedUserId; no se puede crear o aprobar una orden atribuyéndola a otra persona; se prueban importes válidos, inválidos, desequilibrios y suplantación.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-041 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-041] Completar los datos oficiales de la orden y validar partidas, impuestos y total antes de generar el PDF
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-041 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; esquema de datos de ProveedoresActivos y OrdenesCompra
- **Dependencias Expuestas:** createPurchaseOrder, generatePurchaseOrderPDF, ProveedoresActivos, OrdenesCompra, detalleItems, solicitudId, cotizacionId, reglas fiscales ISV
- **Descripción del Alcance:** Completar los datos faltantes del proveedor y de entrega (incluyendo dirección y contacto), identificar correctamente departamento y solicitante, incorporar referencias a solicitud y cotización aprobadas, condiciones de pago, transporte, descuentos, exención y desglose fiscal, y total en letras. Validar estructura y valores de cada partida; no continuar con partidas vacías cuando el JSON sea inválido. Calcular o contrastar subtotal, impuestos y total con reglas fiscales aplicables y rechazar discrepancias en lugar de usar silenciosamente el monto almacenado.
- **Criterios de Aceptación:** El PDF contiene todos los campos documentales definidos en TASK-015; el departamento no se sustituye por centro de costo; el ISV solo se aplica cuando corresponde y admite exención; la suma de partidas, descuentos, transporte e impuestos coincide con el total persistido; JSON inválido, cantidades/precios inválidos o diferencias bloquean la emisión y producen un error identificable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-042 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-042] Conservar un historial inmutable de versiones documentales de cada orden de compra
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-042 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento documental en Google Drive; estructura de historial de órdenes
- **Dependencias Expuestas:** generatePurchaseOrderPDF, modifyPurchaseOrderAmount, OrdenesCompra.VersionDocumental, OrdenesCompra.ArchivoPdfUrl, historial documental, LockService
- **Descripción del Alcance:** Implementar un registro histórico por versión que conserve número, fecha, actor verificado, motivo, identificador/URL del archivo y estado de la versión. Cada nueva emisión o revisión debe crear un archivo distinto sin sobrescribir ni perder la referencia anterior. Serializar la asignación de versiones para evitar colisiones concurrentes y definir un esquema de numeración inequívoco.
- **Criterios de Aceptación:** Cada versión apunta a un archivo real e independiente; las versiones anteriores siguen accesibles y no se alteran; se puede consultar la secuencia completa de versiones y sus metadatos; solicitudes concurrentes no generan números duplicados ni sobrescriben archivos; el motivo de versión queda persistido.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-043 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-043] Implementar una máquina de estados con transiciones permitidas y bitácora completa
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-043 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; estructura de OrdenesCompra y bitácora de estados
- **Dependencias Expuestas:** approvePurchaseOrder, recordPurchaseReceipt, OrdenesCompra.EstadoOrden, RecepcionesCompra, LockService, reglas de transición
- **Descripción del Alcance:** Definir una matriz explícita de transiciones origen-destino y precondiciones por transición. Rechazar saltos de estado, retrocesos y cambios desde estados terminales salvo flujo formal de reapertura. Centralizar los cambios de estado de aprobación y recepción en una operación que registre estado anterior/nuevo, fecha, motivo y referencia de evidencia.
- **Criterios de Aceptación:** Solo se ejecutan transiciones expresamente permitidas; no se puede pasar de Borrador directamente a recepción o cierre; envío requiere aprobación; aceptación/rechazo del proveedor y recepción requieren sus evidencias; estados terminales bloquean cambios no autorizados; cada transición conserva actor, fecha, motivo y estado previo sin sobrescribir historial.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-044 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-044] Atribuir aprobaciones y transiciones a la identidad autenticada del usuario
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-044 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** validateRolePermission, doPost, _verifiedUserId, _verifiedRole, approvePurchaseOrder, OrdenesCompra.AprobadoPor, bitácora de estados
- **Descripción del Alcance:** Derivar el actor exclusivamente de _verifiedUserId y el rol de _verifiedRole establecidos por validateRolePermission. No aceptar authenticatedUserId, userId, actorId ni authRole del cliente como identidad o autoridad. Usar la identidad verificada para la regla de no autoaprobación y guardar el identificador real del aprobador en el registro y la bitácora.
- **Criterios de Aceptación:** Manipular IDs o roles del payload no altera la identidad ni permisos; la aprobación queda atribuida al usuario autenticado; la autoaprobación se bloquea comparando identidades verificadas; la bitácora conserva actor y rol verificados para cada transición.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-045 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-045] Exigir revisión, re-aprobación y nueva versión al modificar órdenes ya aprobadas o enviadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-045 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento documental e historial de órdenes
- **Dependencias Expuestas:** modifyPurchaseOrderAmount, approvePurchaseOrder, generatePurchaseOrderPDF, OrdenesCompra.DetalleItemsJSON, MontoTotal, EstadoOrden, VersionDocumental, ArchivoPdfUrl
- **Descripción del Alcance:** Impedir cambios directos de partidas o importes en órdenes aprobadas, emitidas, enviadas, aceptadas o parcialmente recibidas. Implementar una revisión formal que conserve la versión anterior, registre motivo y actor verificado, vuelva a someter los cambios a aprobación y, cuando corresponda, requiera aceptación del proveedor antes de continuar la recepción.
- **Criterios de Aceptación:** Una orden en curso no cambia silenciosamente de importe o partidas; la revisión crea una versión nueva y conserva la anterior; los cambios requieren re-aprobación según los umbrales; una orden enviada o aceptada no continúa con condiciones modificadas sin evidencia de comunicación/aceptación; el presupuesto se ajusta una sola vez y de forma trazable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-046 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-046] Exigir conciliación de tres vías satisfactoria antes de habilitar cualquier pago a proveedores
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-046 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** doPost, validateRolePermission, recordAccountsPayableExpense, verifyThreeWayMatch, recordSupplierPayment, CuentasPorPagarGastos.EstadoAprobacion y Observaciones.
- **Descripción del Alcance:** Hacer obligatoria la conciliación entre orden aprobada, recepción física conforme y factura para toda obligación vinculada a compras. Eliminar la posibilidad de dejar una obligación pagable por ausencia de orden/partidas o por un bypass no autorizado. Persistir el resultado de conciliación y exigir evidencia verificable de resultado satisfactorio antes de aceptar recordSupplierPayment. Los casos legítimamente exentos deberán tener una política explícita, permiso verificado y motivo persistido, sin aceptar flags de autorización arbitrarios del cliente.
