       * Crédito: Inventario de Suministros (Activo Circulante).
     - Diferenciar consumos reales de transferencias internas entre almacenes (las transferencias entre bodegas no generan gastos institucionales).
     - Opción configurable: reconocimiento inmediato como gasto al entregar vs material en tránsito/asignado hasta su consumo efectivo.
  3. Devoluciones, repuestos y prevención de duplicados:
     - Contemplar devoluciones de materiales al almacén con reversión contable por partida doble.
     - Imputar los repuestos de órdenes de mantenimiento al departamento solicitante.
     - Evitar asientos duplicados bajo reintentos o reprocesos de solicitudes.
- **Criterios de Aceptación:**
  - Toda entrega de materiales cuenta con departamento y centro de costo asignado.
  - Se genera el asiento contable balanceado en `AsientosContables` al confirmar la entrega.
  - Las transferencias entre almacenes no originan asientos de gasto.
  - Las devoluciones de insumos revierten el gasto e incrementan el inventario contable.
  - Los asientos cumplen estricta partida doble (`totalDebe === totalHaber`).
  - No se generan contabilizaciones duplicadas por reintentos.
  - Se concilia el consumo físico en Kardex con el saldo de las cuentas de mayor contable.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7841-7879; clave TASK-189; asignación única: Contabilidad -->

---

<!-- ID: TASK-189 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-189] Implementación de un sistema integral de valoración económica del inventario
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-19) y Plan de Trabajo F19-08
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Valuación de existencias, estados financieros precisos, métodos PEPS/Promedio y auditoría contable)
- **Archivos Involucrados:**
  - `InventariosKardex`
  - `CatalogoArticulos`
  - `AsientosContables`
  - `backend/accounting-service/Code.gs` (`getInventoryKardex`, `recordInventoryMovement`, nueva función `getValuatedInventoryReport`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosKardex`, `CatalogoArticulos`, `AsientosContables`, `F19-Task01`, `F19-Task05`
- **Descripción del Alcance:**
  La plataforma permite consultar existencias físicas en unidades, pero no dispone de un sistema completo para determinar el valor monetario del inventario ni generar informes de valoración financiera por almacén, artículo y categoría contable.
  Requerimientos Funcionales Detallados:
  1. Métodos de valoración configurables:
     - PEPS (FIFO): identificar capas de adquisición y consumir primero las existencias de mayor antigüedad.
     - Costo Promedio Ponderado: recalcular el costo medio unitario tras cada entrada de compra valorizada.
     - Permitir asignar el método de valoración por categoría de artículo según las políticas institucionales.
  2. Trazabilidad de costos y transferencias:
     - Registrar el costo unitario de cada entrada vinculado a su orden de compra o factura.
     - Los traslados entre bodegas deben conservar el costo contable del inventario transferido.
     - Los ajustes por conteo físico deben reconocer el efecto económico monetario de sobrantes o faltantes.
  3. Informes y conciliación económica:
     - Consultar a cualquier fecha de corte: cantidad disponible, costo unitario, valor total por artículo, por almacén, por categoría y total institucional.
     - Conciliación entre el auxiliar valorizado de inventario y las cuentas de activo realizable del libro mayor.
     - Exportación a Excel y PDF con sumatorias matemáticas verificadas.
     - Prohibir alteraciones retroactivas de costos históricos sin procedimiento de ajuste trazable.
- **Criterios de Aceptación:**
  - Se encuentran operativos los métodos PEPS y costo promedio ponderado.
  - Las salidas de almacén reconocen el costo exacto según el método asignado.
  - Las transferencias entre almacenes conservan el valor contable de los bienes.
  - Los ajustes por conteo físico reflejan con precisión su impacto económico.
  - Se generan reportes de inventario valorizado a fechas históricas de corte.
  - Los totales valorizados coinciden con los balances contables de inventario.
  - Se exportan informes estructurados a Excel y PDF sin discrepancias.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7880-7915; clave TASK-190; asignación única: Contabilidad -->

---

<!-- ID: TASK-190 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-190] Implementación de reservas, disponibilidad y reposición inteligente de materiales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-04, F19-10) y Plan de Trabajo F19-09
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Continuidad operativa, abastecimiento oportuno, prevención de sobrecompras y gestión de compromisos)
- **Archivos Involucrados:**
  - `CatalogoArticulos`
  - `MaterialesSolicitudes`
  - `InventariosKardex`
  - `backend/accounting-service/Code.gs` (`createMaterialRequisition`, `deliverMaterialRequisition`, `createPurchaseRequest`, nueva función `getInventoryReplenishmentSuggestions`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `CatalogoArticulos`, `MaterialesSolicitudes`, `InventariosKardex`, `F19-Task01`, `F19-Task05`
- **Descripción del Alcance:**
  Aunque existen existencias mínimas y alertas de stock bajo, el sistema no diferencia las cantidades físicas de las comprometidas mediante solicitudes pendientes, ni dispone de un motor de planificación y reposición de compras.
  Requerimientos Funcionales Detallados:
  1. Segregación de estados de existencias:
     - Mantener en tiempo real: Existencia física, Existencia reservada, Existencia disponible, Existencia pendiente de recepción (órdenes de compra emitidas) y Existencia en tránsito.
     - Al aprobar una solicitud de material, reservar las unidades sin descontarlas físicamente del Kardex hasta su entrega real.
     - Liberar automáticamente las reservas al cancelar, rechazar o modificar la requisición.
     - Bloquear solicitudes que pretendan comprometer más unidades de las disponibles.
  2. Motor inteligente de reposición:
     - Puntos de reposición configurables por artículo y almacén (`StockMinimo`, `StockMaximo`, `StockObjetivo`).
     - Cálculo de la cantidad sugerida considerando: disponible, reservada, consumo promedio histórico, tiempo de entrega de proveedores y pedidos en tránsito.
     - Convertir sugerencias de reposición en solicitudes internas de compra (`createPurchaseRequest`) con un solo clic.
     - Indicadores de rotación de existencias, consumo promedio y días de cobertura estimados.
     - Evitar generar sugerencias duplicadas si ya existe una orden de compra en trámite que cubra la necesidad.
- **Criterios de Aceptación:**
  - Las reservas de material no alteran las existencias físicas hasta la entrega en almacén.
  - El sistema impide comprometer más unidades de las existencias disponibles reales.
  - La cancelación de solicitudes aprobadas restituye inmediatamente las existencias a disponibilidad.
  - Las sugerencias de reposición descuentan las compras en tránsito evitando sobrecompras.
  - Las sugerencias pueden convertirse en solicitudes de compra internas sin alterar órdenes aprobadas.
  - Se identifican oportunamente artículos con exceso de existencias y artículos con riesgo de quiebre.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8172-8198; clave TASK-200; asignación única: Contabilidad -->

---

<!-- ID: TASK-200 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-200] Facturación automática de servicios y cargos recurrentes en estados de cuenta
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-44), Sección C (1.16) y Plan de Implementación TAREA 12
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Automatización de cobros mensuales, integridad financiera y conciliación de servicios)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`assignStudentTransport`, nueva función `generateTransportMonthlyCharges`)
  - `TransporteAsignaciones`
  - `CargosEstudiante`
  - `ConceptosCobro`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `CargosEstudiante`, `ConceptosCobro`, `F21-Task01`
- **Descripción del Alcance:**
  La contratación de transporte no está vinculada con la generación automática de cargos en los estados de cuenta estudiantiles.
  Requerimientos Funcionales Detallados:
  1. Tarifas y cargos recurrentes:
     - Asociar a cada ruta su tarifa mensual según modalidad (completa ida/vuelta vs media tarifa).
     - Generar automáticamente los cargos mensuales en `CargosEstudiante` para las asignaciones activas.
     - Prorrateo automático en altas o cancelaciones a mitad de mes.
     - Prevención estricta de cargos duplicados mediante clave idempotente (`TRN-MES-AÑO-ESTUDIANTE`).
     - Al cancelar el servicio, detener la facturación de los períodos posteriores.
- **Criterios de Aceptación:**
  - Asignar transporte genera el cargo correspondiente en el estado de cuenta mensual.
  - Reprocesar la facturación no duplica cargos del mismo mes.
  - Cancelar el servicio detiene los cobros futuros de manera transparente.
- **Evidencia de implementación y verificación:** TransporteTarifas por ruta/modalidad; asignación vinculada a ConceptosCobro/CargosEstudiante; clave idempotente TRN-MM-YYYY-ESTUDIANTE; prorrateo de altas y cancelaciones con ajustes; cancelación bloquea períodos futuros. Contrato Node.js 24.22.2 y sintaxis Apps Script PASS en GitHub Actions.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8300-8322; clave TASK-205; asignación única: Contabilidad -->

---

<!-- ID: TASK-205 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-205] Administración centralizada de tarifas, contratos y condiciones de servicios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.16) y Plan de Implementación TAREA 17
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Políticas tarifarias configurables, vigencias contractuales y descuentos institucionales)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `ServiciosTarifas`
  - `CargosEstudiante`
- **Dependencias Expuestas:** `ConceptosCobro`, `CargosEstudiante`, `F21-Task13`
- **Descripción del Alcance:**
  Las tarifas de transporte y servicios están dispersas en código sin un catálogo maestro configurable con fechas de vigencia y condiciones comerciales.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro de tarifas:
     - Definir tarifas por servicio, modalidad, ruta, período y vigencias de fecha.
     - Configurar descuentos por hermanos, becas y reglas de cobro por alta o baja a mitad de período.
     - Un cambio de tarifa para un ciclo futuro nunca debe modificar cargos de períodos ya cerrados.
- **Criterios de Aceptación:**
  - Se administran tarifas con vigencia desde el panel contable.
  - Los cargos históricos permanecen inalterables ante cambios de tarifas.
- **Evidencia de implementación y verificación:** catálogo ServiciosTarifas administrable desde el panel contable; tarifas por servicio/modalidad/ruta/período y vigencias; descuentos familiares por hermanos y becas aprobadas con límite máximo; reglas de prorrateo de altas/bajas; integración de tarifas centralizadas al cálculo de transporte; conservación de cargos históricos. Se corrigió la actualización de una versión existente para que su vigencia no se solape con la siguiente versión.
- **Pruebas locales aisladas:** tests/security/accounting-service-tariffs.test.js PASS en Node.js 24; cubre versionado, inmutabilidad de cargos históricos, descuentos por hermanos/beca y límite, validación de entradas/rol y rechazo ante lock ocupado. Syntax-check Apps Script PASS.
- **CI:** Department Scope Contract 43614101832 SUCCESS; Department Reference Consumers 43614101548 SUCCESS; Identity Mapping 43614101542 SUCCESS.
- **Limitaciones:** CLI local independiente NOT RUN (sin checkout/runner local disponible); Apps Script/Google Sheets reales NOT RUN. BETA-FUNC-092 queda Pendiente beta.
- **Dependencias:** F21-Task13 describe transporte extraordinario/excursiones y no es prerrequisito técnico del catálogo de tarifas; se trata como referencia informativa, no bloqueante.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8425-8450; clave TASK-210; asignación única: Contabilidad -->

---

<!-- ID: TASK-270 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-270] [P1] Migración Histórica de Contabilidad, Cuentas por Cobrar y Obligaciones Administrativas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 18
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importAccountingHistoricalLedger`)
  - Hojas: `PlanCuentasContables`, `MovimientosCajaBancos`, `SaldosInicialesCorte`
- **Subcapacidades Relacionadas:** F29-07, F29-18.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03], [F29-Task06], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La migración contable carece de homologación del plan de cuentas y de trazabilidad entre facturas históricas, abonos parciales y el balance de apertura.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Homologación de cuentas contables y terceros:*
     - Mapear plan de cuentas legado con el catálogo estándar de la institución.
     - Conservar números originales de facturas, recibos y referencias bancarias.
  2. *Integración con el modelo de corte:*
     - Importar saldos de cuentas por cobrar y por pagar integrados con `SaldosInicialesCorte`.
     - Los movimientos históricos pueden consultarse sin duplicar saldos operativos.
- **Criterios de Aceptación:**
  - [ ] Los saldos iniciales contables coinciden con el balance de apertura aprobado.
  - [ ] Las facturas y pagos históricos conservan sus referencias y archivos de soporte asociados.
  - [ ] Se previene cualquier duplicación de obligaciones activas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12291-12322; clave TASK-332; asignación única: Contabilidad -->

---

<!-- ID: TASK-332 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-332] [P1] Guía interactiva especializada para conciliación bancaria
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
