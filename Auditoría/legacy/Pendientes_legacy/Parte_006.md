     - Conservar la relación entre cada recepción, la orden de compra original y sus movimientos de inventario en Kardex.
     - Permitir consultar todas las recepciones asociadas a una orden y el detalle de cada una.
  3. Estados del ciclo de recepción de órdenes:
     - `PendienteRecepcion`, `RecibidaParcial`, `RecibidaTotal`, `EnDisputa`, `Cancelada`.
     - La orden solo debe pasar a `RecibidaTotal` cuando todas sus partidas estén completamente recibidas y conformes, o cuando las cantidades restantes hayan sido formalmente canceladas o resueltas mediante una operación autorizada.
- **Criterios de Aceptación:**
  - Registrar una recepción de 5 unidades para una orden de 10 y comprobar que la orden pasa a `RecibidaParcial` manteniendo 5 pendientes.
  - Registrar una segunda recepción de 3 unidades y comprobar que quedan 2 pendientes.
  - Registrar las 2 unidades restantes y comprobar que la orden pasa a `RecibidaTotal`.
  - Recibir diferentes partidas en fechas distintas sin cerrar prematuramente la orden de compra.
  - Registrar unidades dañadas y verificar que no se contabilizan como recepción conforme.
  - Registrar una devolución y comprobar que se conserva el historial y se ajustan las cantidades en Kardex.
  - Intentar recibir cantidades superiores a las autorizadas genera una restricción o exige una autorización excepcional documentada.
  - Repetir una operación de recepción no duplica los movimientos de inventario.
  - Cada recepción conserva su identificador único y su vínculo persistente con la orden original.
- **Estado:** [ ] Pendiente

---
---
### [TASK-013] [ ] [F18-Task02] Implementar conciliación documental de tres vías entre orden, recepción y factura
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección E (Brecha E.2) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Prevención de fraudes, sobreprecios, control de egresos y conciliación de tres documentos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordAccountsPayableExpense`, nueva función `verifyThreeWayMatch`)
  - `OrdenesCompra`
  - `RecepcionesCompra`
  - `CuentasPorPagarGastos`
- **Dependencias Expuestas:** `OrdenesCompra`, `RecepcionesCompra`, `CuentasPorPagarGastos`, `F18-Task01`
- **Descripción del Alcance:**
  Actualmente, las facturas pueden registrarse sin comparar los importes autorizados en la orden de compra con las cantidades realmente recibidas. Esto permite que se tramiten obligaciones por productos no entregados o por precios diferentes a los aprobados. También se genera una obligación identificada como `FCT-REC-...` al registrar la recepción física, confundiendo el albarán de entrega con la factura fiscal del proveedor.
  Requerimientos Funcionales Detallados:
  1. Motor de conciliación de tres vías (Three-Way Matching):
     - Implementar la función `verifyThreeWayMatch` que compare:
       * Orden de compra: cantidades, precios unitarios y condiciones autorizadas.
       * Recepción: cantidades efectivamente recibidas y aceptadas en bodega.
       * Factura del proveedor: cantidades, precios, impuestos y cargos facturados.
     - Comparar cada partida mediante identificador de producto/servicio, descripción, unidad de medida y relación con la orden.
     - Comparar cantidades pedidas, recibidas, aceptadas y facturadas.
     - Comparar precios unitarios, descuentos, impuestos, transporte y otros cargos, calculando diferencias monetarias y porcentuales.
     - Configurar tolerancias autorizadas parametrizables por concepto (ej. +/- 0.05 Lempiras por redondeo), sin permitir que una tolerancia oculte cantidades no recibidas.
  2. Detección de discrepancias y bloqueos:
     - Detectar facturación de artículos que no aparecen en la orden de compra.
     - Detectar cantidades facturadas superiores a las recibidas y aceptadas en `RecepcionesCompra`.
     - Detectar precios unitarios superiores a los formalmente aprobados en la orden.
     - Detectar diferencias en impuestos, descuentos y cargos adicionales.
     - Permitir facturación parcial cuando corresponda a cantidades realmente recibidas y conformes.
     - Permitir facturas relacionadas con varias recepciones de una misma orden.
     - Bloquear el avance automático al pago cuando existan diferencias no justificadas.
     - Permitir que un responsable autorizado (Director / Administrador) revise y resuelva diferencias mediante aprobación documentada (`DiferenciaAutorizada`).
  3. Desacoplamiento de recepción y factura fiscal:
     - Separar completamente el registro de recepción física del registro de factura fiscal del proveedor.
     - Eliminar la generación automática de facturas ficticias (`FCT-REC-...`) al registrar recepciones; la recepción debe producir su propio documento y movimiento de inventario, sin simular una factura fiscal.
  4. Estados de conciliación:
     - `PendienteConciliacion`, `Conciliada`, `ConDiferencias`, `EnDisputa`, `DiferenciaAutorizada`, `Rechazada`.
- **Criterios de Aceptación:**
  - Registrar una orden de 10 unidades, una recepción de 8 y una factura de 10; el sistema detecta la discrepancia de 2 unidades no recibidas.
  - Registrar una factura por una cantidad superior a la recibida y comprobar que se bloquea su aprobación automática para pago.
  - Registrar un precio unitario superior al autorizado y comprobar que se identifica la diferencia porcentual y absoluta.
  - Registrar una factura parcial que coincide con las cantidades recibidas y verificar que se concilia satisfactoriamente.
  - Registrar una factura con impuestos o cargos diferentes y comprobar que se presenta el desglose detallado de diferencias.
  - La autorización de una discrepancia exige rol directivo autorizado registrando usuario, fecha y justificación.
  - Una recepción de bodega física no crea automáticamente facturas fiscales en `CuentasPorPagarGastos`.
  - Reprocesar la conciliación no duplica obligaciones contables ni asientos en el libro diario.
- **Estado:** [ ] Pendiente

---
---
### [TASK-014] [ ] [F18-Task03] Desarrollar la interfaz operativa completa del módulo de compras
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección E (Brecha E.3) y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Operatividad del usuario, eliminación de dependencia de Sheets y productividad administrativa)
- **Archivos Involucrados:**
  - `dashboard-contabilidad.html`
  - `js/accounting.js` (`renderComprasModule`)
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `dashboard-contabilidad.html`, `js/accounting.js`, Servicios de compras del backend, `F18-Task01`, `F18-Task02`
- **Descripción del Alcance:**
  La pestaña `compras` en `dashboard-contabilidad.html` presenta únicamente un mensaje de texto estático y no permite operar las funciones de compras desde la plataforma. Las capacidades existentes en el backend no están disponibles mediante una interfaz funcional para los usuarios finales.
  Requerimientos Funcionales Detallados:
  1. Panel principal con indicadores en tiempo real:
     - Solicitudes pendientes y en revisión, cotizaciones en espera, órdenes pendientes de aprobación, órdenes pendientes de entrega, recepciones parciales, facturas pendientes de conciliación, facturas pendientes de pago, cuentas por pagar por vencer, facturas vencidas y contratos por expirar.
  2. Secciones operativas interactivas:
     - Solicitudes de compra (creación, detalle, aprobaciones).
     - Cotizaciones (carga de ofertas, visualización de adjuntos).
     - Comparación y adjudicación de ofertas.
     - Órdenes de compra (emisión, seguimiento de estados, descarga PDF).
     - Recepciones de mercancía (registro de entregas totales y parciales).
     - Directorio de proveedores y contratos.
     - Facturas de proveedores y cuentas por pagar.
     - Seguimiento presupuestario por centro de costo.
  3. Búsqueda, filtros y usabilidad:
     - Búsqueda por identificador, descripción, proveedor, departamento y período.
     - Ordenamiento por fecha, monto y estado.
     - Modales de formulario interactivos con validación de campos obligatorios, mensajes descriptivos de error y confirmación de acciones irreversibles.
     - Deshabilitado preventivo de botones durante llamadas asíncronas para evitar dobles envíos.
     - Adaptación responsiva para pantallas de escritorio, tabletas y móviles.
- **Criterios de Aceptación:**
  - La pestaña `compras` deja de ser estática y renderiza las secciones operativas completas con datos del backend.
  - Un usuario autorizado puede crear, consultar y aprobar solicitudes de compra desde la interfaz.
  - Se pueden registrar cotizaciones, comparar ofertas y adjudicar proveedores visualmente.
  - El responsable de almacén o compras puede registrar recepciones totales y parciales desde la pantalla.
  - Contabilidad puede revisar facturas de proveedores y el resultado de la conciliación de tres vías.
  - Los usuarios sin permisos no pueden ejecutar operaciones mediante llamadas directas.
  - Las operaciones repetidas no generan registros duplicados en el backend.
- **Estado:** [ ] Pendiente

---
---
### [TASK-015] [ ] [F18-Task04] Implementar documentos PDF oficiales para órdenes de compra y ampliar su ciclo de estados
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.3), Sección E y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Formalización contractual de adquisiciones y emisión documental oficial)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`createPurchaseOrder`, `approvePurchaseOrder`, nueva función `generatePurchaseOrderPDF`)
  - `OrdenesCompra`
  - Almacenamiento documental en Google Drive
- **Dependencias Expuestas:** `OrdenesCompra`, Google Drive API, `createPurchaseOrder`, `approvePurchaseOrder`
- **Descripción del Alcance:**
  Las órdenes de compra se almacenan como registros planos en la hoja `OrdenesCompra`, pero no cuentan con un documento oficial descargable en PDF para formalizar y comunicar la adquisición al proveedor. Además, su ciclo de estados es rígido y no representa adecuadamente el envío, aceptación y recepción parcial.
  Requerimientos Funcionales Detallados:
  1. Generación de PDF oficial de Orden de Compra:
     - Implementar la función `generatePurchaseOrderPDF` en `backend/accounting-service/Code.gs`.
     - Estructura formal del documento: membrete y logotipo institucional de New Generation Christian Academy, número correlativo único (`ORD-CMP-...`), fecha de emisión, datos del proveedor (razón social, RTN, dirección, contacto), departamento y solicitante de origen, referencia a la solicitud y cotización aprobadas, tabla detallada de partidas (código, descripción, cantidad, unidad, precio unitario, subtotal), descuentos, desglose de impuestos (ISV 15% cuando aplique / exento), transporte, total general en Lempiras y letras, moneda, condiciones comerciales de pago, dirección y fecha estimada de entrega, y firmas de aprobación de Dirección/Contabilidad.
     - Versionado documental: si se modifica una orden emitida, generar una nueva versión identificable sin sobrescribir el archivo histórico anterior.
  2. Ampliación del ciclo de vida de estados de la orden:
     - Transiciones permitidas: `Borrador` -> `PendienteAprobacion` -> `Aprobada` -> `Emitida` -> `EnviadaProveedor` -> `AceptadaProveedor` / `RechazadaProveedor` -> `PendienteRecepcion` -> `RecibidaParcial` -> `RecibidaTotal` -> `EnDisputa` -> `Cerrada` -> `Cancelada`.
     - Validar que una orden no pueda enviarse al proveedor antes de contar con aprobación formal.
     - Registrar fecha y responsable de cada transición de estado en la bitácora de la orden.
- **Criterios de Aceptación:**
  - Se genera un documento PDF oficial con diseño profesional para toda orden de compra aprobada.
  - Los importes, impuestos y subtotales del PDF coinciden exactamente con los registros de la base de datos.
  - Una modificación de una orden aprobada genera una nueva versión conservando el archivo previo.
  - Se impide enviar al proveedor o emitir una orden que no haya sido formalmente aprobada.
  - Se pueden registrar la aceptación o rechazo formal del proveedor con fecha y motivo.
  - Una orden parcialmente recibida refleja con exactitud el estado `RecibidaParcial`.
- **Estado:** [ ] Pendiente

---
---
### [TASK-016] [ ] [F18-Task06] Ampliar la gestión de cuentas por pagar con abonos, vencimientos y notas de crédito
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.5), Sección E y Sección G (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Control de tesorería, prevención de pagos duplicados y gestión de notas de crédito)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordAccountsPayableExpense`, nuevas funciones `recordSupplierPayment`, `applySupplierCreditNote`)
  - `CuentasPorPagarGastos`
  - `AsientosContables`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `CuentasPorPagarGastos`, `AsientosContables`, `F18-Task02`, `recordAccountingJournalEntry`
- **Descripción del Alcance:**
  El sistema registra obligaciones en `CuentasPorPagarGastos`, pero no dispone de un control suficiente para administrar pagos parciales, saldos pendientes, notas de crédito comerciales de proveedores y programación de vencimientos. Esto dificulta el control de tesorería y aumenta el riesgo de sobrepagos o pagos duplicados.
  Requerimientos Funcionales Detallados:
  1. Registro estructurado de facturas y obligaciones:
     - Almacenar proveedor, número de factura oficial, fecha de emisión, fecha de recepción, fecha de vencimiento, importe original, impuestos, descuentos, total, moneda, saldo pendiente, estado de aprobación, estado de pago, relación con orden y recepción, y documento PDF adjunto.
  2. Pagos parciales y abonos a proveedores:
     - Permitir múltiples pagos asociados a una misma factura en diferentes fechas.
     - Registrar importe, fecha, medio de pago, cuenta bancaria de egreso, número de referencia bancaria y comprobante adjunto.
     - Calcular automáticamente el total pagado y el saldo pendiente de la obligación.
     - Bloquear cualquier intento de registrar un pago superior al saldo pendiente no liquidado.
     - Evitar pagos duplicados por reintentos o referencias bancarias ya utilizadas.
  3. Gestión de notas de crédito comerciales:
     - Registrar notas de crédito emitidas por proveedores por devoluciones de productos, descuentos por pronto pago o correcciones.
     - Asociar la nota de crédito a la factura correspondiente, reduciendo el saldo pendiente de pago.
     - Generar el asiento contable inverso correspondiente por partida doble en `AsientosContables`.
     - Impedir aplicar dos veces la misma nota de crédito.
  4. Programación de vencimientos y estados:
     - Consultar obligaciones por fecha de vencimiento, identificando facturas vencidas, próximas a vencer (7, 15, 30 días) y corrientes.
     - Estados de la obligación: `PendienteRevision`, `PendienteAprobacion`, `AprobadaParaPago`, `PagoParcial`, `Pagada`, `Vencida`, `EnDisputa`, `Anulada`.
     - Bloquear la emisión de pagos para facturas que no hayan superado la conciliación de tres vías (`F18-Task02`).
- **Criterios de Aceptación:**
  - Registrar una factura de proveedor y comprobar que su saldo inicial coincide con el monto total.
  - Aplicar dos pagos parciales consecutivos y verificar que el saldo pendiente disminuye exactamente por los montos pagados.
  - Al completar el 100% del saldo, la factura pasa automáticamente a estado `Pagada`.
  - Aplicar una nota de crédito comercial reduce el saldo pendiente y asienta el ajuste contable.
  - Se bloquea cualquier intento de pagar un monto superior al saldo pendiente de la factura.
  - Las facturas con discrepancias o en disputa quedan bloqueadas para pagos automáticos.
