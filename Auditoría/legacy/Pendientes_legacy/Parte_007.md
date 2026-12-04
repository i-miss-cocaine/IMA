  - Anular un pago revierte el saldo pendiente y el asiento contable sin eliminar el historial.
- **Estado:** [ ] Pendiente

---
---
### [TASK-017] [ ] [F18-Task07] Implementar el compromiso presupuestario formal al aprobar órdenes de compra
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
- **Estado:** [ ] Pendiente

---

## TAREAS DE ALTA PRIORIDAD (P1 - ACTIVOS FIJOS, CATÁLOGO DE PROVEEDORES Y EXPEDIENTE DIGITAL)

---
---
### [TASK-018] [ ] [F18-Task20] Implementar suite automatizada de pruebas y regresión integral de compras
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección G (P0) y Sección F
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento de calidad, prevención de regresiones e integridad en adquisiciones)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del ecosistema, contratos de API de compras, inventario y cuentas por pagar
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase18PurchasingAndSuppliersRegressionSuite` que valide de manera continua el ciclo de compras completo, recepciones parciales, Three-Way Matching, compromisos presupuestarios y asientos contables por partida doble.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas automatizadas:
     - Proveedores: registro, validación de RTN, contactos y bloqueo de inactivos.
     - Solicitudes y cotizaciones: creación, aprobación multinivel y comparativa de ofertas.
     - Órdenes de compra: prevención de autoaprobaciones (`AUTO_APPROVAL_BLOCKED`), umbral de L 50,000 (`HIGH_VALUE_APPROVAL_REQUIRED`) y generación de PDF.
     - Recepciones e inventario: recepciones parciales escalonadas sin cierre prematuro de orden e incremento exacto en `InventariosKardex`.
     - Facturas y Three-Way Matching: detección de diferencias de precio, bloqueo por cantidades no recibidas y conciliación exitosa de partidas conformes.
     - Cuentas por pagar: pagos parciales, saldo pendiente exacto y aplicación de notas de crédito comerciales.
     - Presupuesto y contabilidad: reserva y liberación de compromisos presupuestarios y verificación de balance por partida doble en `AsientosContables` (`totalDebe === totalHaber`).
  2. Prueba de flujo integral E2E (End-to-End):
     - Ejecutar en una sola prueba el ciclo: Solicitud -> Cotización -> Orden -> Recepción parcial 1 -> Recepción parcial 2 -> Inventario -> Factura con Three-Way Matching -> Aprobación -> Pago parcial -> Pago final -> Asiento contable.
  3. Aislamiento y reporte de resultados:
     - Operar sobre datos de prueba aislados sin alterar registros de producción ni las 53 pruebas de regresión previas.
- **Criterios de Aceptación:**
  - La suite de regresión valida el ciclo de adquisiciones con el 100% de éxito en entorno controlado.
  - Se detecta y alerta automáticamente el cierre prematuro de órdenes de compra.
  - Se bloquean facturas que intenten cobrar cantidades no recibidas físicamente.
  - Los asientos contables generados se validan como perfectamente equilibrados.
  - No se produce ninguna regresión en las pruebas de las fases anteriores (Fases 9, 10, 11, 15, 16 y 17).
- **Estado:** [ ] Pendiente

---

# PENDIENTES - FASE 19: INVENTARIO, ACTIVOS FIJOS Y MANTENIMIENTO INSTITUCIONAL

## TAREAS CRÍTICAS (P0 - INTEGRIDAD FÍSICA, CONTROL PATRIMONIAL Y TRANSFERENCIAS TRANSACCIONALES)

---
---
### [TASK-019] [ ] [F19-Task01] Corrección integral del control de existencias multialmacén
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
     - Las ubicaciones deben funcionar como entidades independientes; queda terminantemente prohibido utilizar el último saldo global del artículo como saldo de referencia local.
  4. Bloqueo transaccional y prevención de concurrencia:
     - Incorporar un mecanismo de bloqueo transaccional (`LockService.getScriptLock()`) para evitar que dos operaciones simultáneas consuman las mismas existencias o generen saldos negativos.
  5. Migración y compatibilidad de registros históricos:
     - Los movimientos históricos sin ubicación explícita deben conservarse y asignarse mediante una migración controlada a `Bodega General`, sin duplicar cantidades ni alterar los totales históricos.
  6. Detección automática de inconsistencias:
     - Detectar discrepancias entre el saldo calculado a partir de la suma acumulada de movimientos y el saldo registrado en la última fila del Kardex, permitiendo identificar y auditar los artículos y ubicaciones afectados.
- **Comportamiento Esperado:**
  Si existen 10 unidades de un artículo en Bodega A y 5 en Bodega B, el sistema debe mostrar:
  * Bodega A: 10
  * Bodega B: 5
  * Total institucional: 15
  Si se consumen 3 unidades de Bodega A, el resultado debe ser:
  * Bodega A: 7
  * Bodega B: 5
  * Total institucional: 12 (el movimiento no altera el saldo de Bodega B).
- **Criterios de Aceptación:**
  - Las existencias se calculan independientemente por ubicación física.
  - El consolidado institucional coincide exactamente con la suma matemática de sus ubicaciones.
  - Los consumos en una bodega no afectan los saldos de otras bodegas.
  - Los movimientos simultáneos bajo concurrencia no producen saldos negativos ni duplicaciones.
  - Las transferencias conservan la integridad estricta de las existencias.
  - Los registros históricos mantienen su trazabilidad y cantidades intactas.
  - Los conteos físicos y conciliaciones operan bajo el nuevo modelo por almacén.
  - Los reportes muestran correctamente los saldos individuales por ubicación y el consolidado institucional.
- **Estado:** [ ] Pendiente

---
---
### [TASK-020] [ ] [F19-Task02] Implementación del flujo completo de devolución y recepción de activos bajo custodia
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-06), Sección G (Defecto 2) y Plan de Trabajo F19-02
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Control patrimonial, cierre formal de responsabilidades de custodios, actas de devolución y reasignación de bienes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`assignAssetCustody`, nueva función `returnAssetCustody`, `getAssetAssignments`)
  - `ActivosPatrimoniales`
  - `AsignacionesActivos`
  - `MantenimientoOrdenes`
  - `js/accounting.js`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `AsignacionesActivos`, `ROLE_PERMISSIONS`. Requiere el registro de activos y asignaciones de custodia existentes.
- **Descripción del Alcance:**
  La plataforma permite asignar activos a custodios, pero no dispone de un procedimiento formal para registrar su devolución. No existe un historial completo de entrega, recepción, evaluación física, generación de actas de finiquito y liberación del activo para una nueva asignación.
  Requerimientos Funcionales Detallados:
  1. Devolución formal e independiente:
     - Implementar la función `returnAssetCustody` vinculada obligatoriamente a una asignación de custodia activa (`AsignacionesActivos`).
     - Registrar obligatoriamente: activo devuelto, custodio que realiza la entrega, responsable que recibe el activo, fecha y hora de entrega/recepción, ubicación de recepción, estado físico al momento de la devolución, accesorios y componentes entregados, observaciones y evidencias fotográficas o actas adjuntas.
  2. Estados de condición física al reingreso:
     - Registrar estados normalizados: `Nuevo`, `Bueno`, `Regular`, `Dañado`, `Incompleto`, `RequiereReparacion`.
     - Permitir comparar el estado físico registrado durante la asignación inicial con el estado observado durante la devolución.
  3. Gestión de incidencias y mantenimiento automático:
     - Si el activo presenta daños, faltantes o requiere reparación, registrar la incidencia y generar automáticamente la orden de mantenimiento en `MantenimientoOrdenes`.
     - El activo no debe quedar disponible para reasignación mientras se encuentre pendiente de inspección o en mantenimiento.
  4. Preservación histórica y generación de actas:
     - Mantener el historial inmutable de todas las custodias anteriores sin sobrescribir los registros de asignación previos.
     - Generar el acta formal de entrega-recepción que pueda consultarse, imprimirse y exportarse a PDF con identificadores únicos y firmas.
     - Permitir que un activo sea reasignado únicamente cuando su devolución haya sido aceptada formalmente y su estado operativo sea `available`.
- **Comportamiento Esperado:**
  Al seleccionar un activo asignado, el administrador inicia su devolución, inspecciona sus condiciones y registra observaciones. Si el activo está en buen estado, cambia a `available` y queda libre de custodio; si está dañado, cambia a `maintenance` y queda relacionado con su orden de trabajo técnica.
- **Criterios de Aceptación:**
  - Es imposible devolver un activo que no posea una asignación activa previa.
  - Cada devolución queda vinculada persistentemente a su asignación original.
  - Se conserva el historial completo e inalterado de custodios anteriores.
  - Se registra el estado físico de recepción y se documentan faltantes o averías.
  - Los activos dañados no pueden reasignarse como disponibles.
  - Se genera un acta verificable de entrega-recepción descargable en PDF.
  - Se rechazan devoluciones duplicadas de una misma asignación.
- **Estado:** [ ] Pendiente

---
---
### [TASK-021] [ ] [F19-Task03] Validación transaccional de transferencias entre almacenes
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-05), Sección F (PT-04) y Plan de Trabajo F19-03
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Consistencia de traslados físicos, prevención de existencias negativas, atocimidad y control de tránsito)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`transferInventoryStock`, `recordInventoryMovement`)
  - `InventariosKardex`
  - `AlmacenesUbicaciones`
  - Hoja `TransferenciasInventario`
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosKardex`, `AlmacenesUbicaciones`, `F19-Task01`
- **Descripción del Alcance:**
  `transferInventoryStock` genera los movimientos de salida y entrada, pero no verifica previamente de forma atómica que el almacén de origen tenga suficientes unidades del artículo solicitado en su ubicación específica.
  Requerimientos Funcionales Detallados:
  1. Validaciones previas indispensables:
     - Validar la existencia disponible en el almacén y ubicación de origen antes de autorizar cualquier movimiento.
