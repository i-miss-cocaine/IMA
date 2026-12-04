     - Inventario: valor total del inventario, artículos activos, existencias por almacén, artículos bajo mínimo, agotados, sin rotación, con sobrestock, próximos a vencer, consumo mensual y rotación.
     - Activos: total de activos registrados, valor de adquisición, valor neto en libros, depreciación acumulada, asignados, disponibles, en mantenimiento, dados de baja y garantías por expirar.
     - Mantenimiento: órdenes abiertas, pendientes, vencidas, completadas, ratio preventivo vs correctivo, costos reales vs estimados, gastos por departamento y equipos con mayor tasa de falla.
  2. Filtros interactivos y exportación:
     - Filtros cruzados por período, almacén, departamento, categoría, tipo de activo y custodio.
     - Gráficos de evolución mensual y exportación a Excel y PDF con fecha de corte y actualización de datos visible.
- **Criterios de Aceptación:**
  - Los indicadores concuerdan exactamente con las cifras del Kardex y del registro de activos.
  - Los filtros interactivos actualizan las tarjetas y gráficos simultáneamente.
  - Se permite navegar desde cualquier indicador hasta los registros detallados de origen.
  - Se exportan reportes ejecutivos en formatos PDF y Excel.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16646-16677; clave TASK-466; asignación única: Contabilidad -->

---

<!-- ID: TASK-466 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-466] Gestión presupuestaria y análisis de costos de suministros y mantenimiento por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E y Plan de Trabajo F19-16
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Control del gasto departamental, comparativa planificado vs real y límites de consumo)
- **Archivos Involucrados:**
  - `MaterialesSolicitudes`
  - `MantenimientoOrdenes`
  - `AsientosContables`
  - `PresupuestosInstitucionales`
  - `backend/accounting-service/Code.gs` (`checkBudgetAvailability`, nueva función `getDepartmentalMaterialCostAnalysis`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `PresupuestosInstitucionales`, `MaterialesSolicitudes`, `F19-Task07`, `F19-Task15`
- **Descripción del Alcance:**
  Los consumos y reparaciones se registran operativamente pero no se contrastan contra los techos presupuestarios aprobados para cada área departamental de la academia.
  Requerimientos Funcionales Detallados:
  1. Techos presupuestarios por departamento:
     - Asignar presupuestos de suministros y mantenimiento por departamento y período (mensual, trimestral, anual).
     - Calcular automáticamente: Presupuesto aprobado, Gasto comprometido, Gasto ejecutado, Saldo disponible y Porcentaje de ejecución.
  2. Control previo y alertas de sobrecosto:
     - Al aprobar requisiciones de materiales u órdenes de reparación, contrastar contra el presupuesto disponible del centro de costo.
     - Alertas al alcanzar el 80% y 95% del presupuesto asignado.
     - Exigir autorización especial de Dirección/Administración cuando una solicitud supere el saldo presupuestario disponible.
     - Comparativas de variación presupuestaria y departamentos con sobrecostos recurrentes.
- **Criterios de Aceptación:**
  - Los gastos de materiales y reparaciones se imputan al presupuesto del departamento solicitante.
  - Se calculan los montos comprometidos y ejecutados en tiempo real.
  - Se alerta y exige autorización directiva ante solicitudes que excedan el presupuesto disponible.
  - Los reportes presupuestarios concuerdan con los asientos del libro diario contable.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16678-16708; clave TASK-467; asignación única: Contabilidad -->

---

<!-- ID: TASK-467 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-467] Optimización del ciclo de requisiciones internas y distribución de materiales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E y Plan de Trabajo F19-17
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Productividad operativa, solicitudes multirrenglón, entregas parciales y confirmación de recepción)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`createMaterialRequisition`, `getMaterialRequisitions`, `deliverMaterialRequisition`)
  - `MaterialesSolicitudes`
  - `CatalogoArticulos`
  - `InventariosKardex`
  - `js/accounting.js`
- **Dependencias Expuestas:** `MaterialesSolicitudes`, `CatalogoArticulos`, `F19-Task05`, `F19-Task09`
- **Descripción del Alcance:**
  La entrega de materiales actual es un proceso directo de un solo paso que no contempla aprobaciones parciales, entregas diferidas por renglón ni confirmación formal de recepción por parte del docente solicitante.
  Requerimientos Funcionales Detallados:
  1. Ciclo de estados ampliado de solicitudes:
     - `Borrador`, `Enviada`, `PendienteAprobacion`, `AprobadaTotal`, `AprobadaParcial`, `EnPreparacion`, `EntregadaParcial`, `EntregadaTotal`, `Rechazada`, `Cancelada`.
     - Solicitudes multirrenglón con cantidades solicitadas, aprobadas y entregadas por cada artículo.
  2. Aprobaciones y entregas parciales:
     - Justificación de cantidades reducidas o partidas rechazadas.
     - Entregas escalonadas registrando entregas parciales y saldo pendiente de despacho.
     - Comprobante de entrega con firma o confirmación digital del solicitante.
     - Interfaz simplificada y amigable para docentes y personal escolar con historial de pedidos.
- **Criterios de Aceptación:**
  - Se admiten solicitudes con múltiples artículos en un solo envío.
  - Se pueden aprobar o entregar cantidades parciales conservando el remanente en seguimiento.
  - El solicitante puede confirmar la recepción física de sus materiales.
  - Las reservas de inventario se ajustan exactamente a las cantidades pendientes de entrega.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16709-16740; clave TASK-468; asignación única: Contabilidad -->

---

<!-- ID: TASK-468 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-468] Optimización del inventario físico y conciliaciones periódicas por ubicación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E, Sección F y Plan de Trabajo F19-18
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Auditoría continua, conteos cíclicos sin detener operaciones, conteos ciegos y precisión de inventario)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`createPhysicalInventoryCount`, `getPhysicalInventoryCounts`, `reconcilePhysicalCount`)
  - `InventariosConteosFisicos`
  - `InventariosKardex`
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosConteosFisicos`, `InventariosKardex`, `F19-Task01`, `F19-Task05`, `F19-Task08`, `F19-Task11`
- **Descripción del Alcance:**
  La conciliación de conteo físico está implementada pero opera de forma general, sin soportar conteos cíclicos por estantería/bodega, hojas de conteo ciego ni doble verificación en discrepancias significativas.
  Requerimientos Funcionales Detallados:
  1. Conteos cíclicos y programados:
     - Programar conteos por almacén, ubicación física, categoría o muestra rotativa sin paralizar la operación institucional.
     - Modalidad de "Conteo Ciego" (la hoja de captura no revela las cantidades teóricas al operador para evitar sesgos).
     - Registro de doble conteo independiente ante discrepancias mayores al 5%.
  2. Flujo de aprobación y registro de diferencias:
     - Desglose de faltantes, sobrantes, artículos desubicados y lotes vencidos.
     - Justificación obligatoria para la aplicación de ajustes y autorización según permisos RBAC.
     - Generación automática de ajustes en Kardex y contabilidad valorizada únicamente tras la aprobación formal.
     - Indicadores de precisión de inventario (Exactitud de Registro de Inventario - ERI) por almacén.
- **Criterios de Aceptación:**
  - Se pueden programar conteos cíclicos aislados por almacén o categoría.
  - Las hojas de conteo ciego ocultan el saldo teórico al capturista.
  - Las discrepancias requieren justificación y aprobación directiva antes de ajustar existencias.
  - Se impide conciliar dos veces el mismo proceso de conteo físico.
  - Se generan indicadores de exactitud de inventario en reportes periódicos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 16741-16773; clave TASK-469; asignación única: Contabilidad -->

---

<!-- ID: TASK-469 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-469] Gestión integral de bajas patrimoniales, disposición y recuperación de valor
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E, Sección G y Plan de Trabajo F19-19
- **Prioridad:** P3
- **Severidad/Clasificación:** Baja (Disposición final de bienes, cálculo de ganancia/pérdida contable, venta, donación o chatarrización)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`registerAssetDisposal`, `getAssetDisposals`)
  - `ActivosPatrimoniales`
  - `BajasBienes`
  - `AsientosContables`
  - `js/accounting.js`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `BajasBienes`, `AsientosContables`, `F19-Task04`, `F19-Task14`
- **Descripción del Alcance:**
  El registro actual de bajas asienta el acta en `BajasBienes` y marca `Disposed`, pero carece de un flujo estructurado de dictamen técnico previo, cálculo automático del valor en libros a la fecha de baja y reconocimiento contable de la ganancia o pérdida patrimonial resultante.
  Requerimientos Funcionales Detallados:
  1. Causas de baja y dictamen técnico:
     - Causas estructuradas: Obsolescencia, Daño irreparable, Pérdida/Extravío, Robo/Siniestro, Donación institucional, Venta de desecho, Destrucción autorizada.
     - Dictamen técnico previo con firmas de evaluación y reporte fotográfico obligatorio.
  2. Modalidad de disposición y efecto económico:
     - Registrar destino: donación, venta, reciclaje, destrucción o compensación de aseguradora.
     - En venta: registrar comprador, valor de rescate/venta, factura y medio de pago.
     - Integración con depreciación acumulada para determinar el valor neto en libros a la fecha efectiva de disposición.
     - Generar el asiento contable de baja por partida doble eliminando el costo de adquisición, cancelando la depreciación acumulada y reconociendo el ingreso por venta o la pérdida extraordinaria.
     - Bloquear definitivamente el activo dispuesto para impedir que vuelva a asignarse o a depreciarse.
- **Criterios de Aceptación:**
  - Toda baja patrimonial exige dictamen técnico y aprobación de Dirección.
  - Se calcula automáticamente el valor neto contable a la fecha exacta de disposición.
  - Se generan asientos contables por partida doble reconociendo pérdidas o recuperaciones.
  - Los bienes dados de baja quedan blindados contra reasignaciones o depreciaciones futuras.
  - El expediente histórico del bien permanece permanentemente accesible en los archivos de auditoría.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-014 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-014] Validar estado, prefijo y rango completo del CAI antes de emitir facturas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-014
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** createFiscalInvoice, AutorizacionesCAI, FacturasFiscales, LockService
- **Descripción del Alcance:** Rechazar CAI inactivos, vencidos o agotados incluso cuando se envíen explícitamente. Validar que el número propuesto respete prefijo, rango inicial/final y correlativo siguiente; no aceptar correlativos arbitrarios del cliente.
- **Criterios de Aceptación:** CAI inactivo o vencido siempre se rechaza; números fuera de prefijo/rango se rechazan; dos emisiones concurrentes reciben correlativos únicos y consecutivos; recibos internos no consumen correlativos fiscales.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-016 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-016] Corregir reversión parcial y validación de elegibilidad de reembolsos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-016
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** reversePayment, processPaymentRefund, PagosAbonos, CargosEstudiante, MovimientosCajaBancos, AsientosContables
- **Descripción del Alcance:** Modelar reversión parcial sin marcar el pago completo como revertido cuando conserva saldo aplicado. Calcular el saldo del cargo con importes netos reales y rechazar reembolsos de pagos anulados, revertidos o no confirmados.
- **Criterios de Aceptación:** Reversiones parciales sucesivas suman sin exceder el pago; el remanente permanece aplicado; el cargo refleja el saldo exacto; pagos no elegibles no admiten reembolso; los contra-asientos cuadran por importe.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-017 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-017] Corregir la variable de motivo y garantizar la continuidad del offboarding
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-017
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** processEmployeeOffboarding, Usuarios, ExpedientesLaborales, HistorialAdscripciones, AsignacionesAmbitosRoles, DocentesAreasAcademicas, CoordinacionesArea
- **Descripción del Alcance:** Sustituir las referencias no definidas motivoBaja por el dato validado motivoSalida. Añadir estado por etapa y reanudación idempotente para que un fallo posterior a desactivar la cuenta no deje una desvinculación incompleta sin trazabilidad.
- **Criterios de Aceptación:** La función no produce ReferenceError; cada etapa registra resultado; fallos parciales pueden reanudarse; la cuenta permanece desactivada; todas las adscripciones y responsabilidades se cierran; la operación repetida no duplica ni revierte pasos.
- **Estado:** [ ] Pendiente

---
- **Revisión de baseline C1.904:** no se encuentra processEmployeeOffboarding ni updateEmployeeLaborStatus en los ocho servicios backend actuales. La única coincidencia literal de motivoBaja en accounting-service corresponde al campo MotivoBaja de la baja de activos fijos; no es una variable de offboarding. La coincidencia motivoBaja en academic-service corresponde a la baja de asignación docente-área. Por tanto, no se sustituye ninguna variable a ciegas ni se marca la tarea completada; requiere reconciliar el endpoint/proceso vigente y definir el alcance de reanudación idempotente sobre el código real.



<!-- ID: AUD-NG-021 | Fuentes: Pendientes.md -->
