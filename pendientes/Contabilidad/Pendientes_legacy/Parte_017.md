- **Criterios de Aceptación:**
  - Al ingresar el número de orden o solicitud se despliega la secuencia completa de documentos relacionados.
  - Se puede navegar fluidamente entre la factura, su recepción de bodega y la orden de compra original.
  - Los totales de cantidades e importes del expediente coinciden exactamente con los documentos individuales.
  - Las órdenes con entregas o facturaciones parciales reflejan con claridad los saldos pendientes.
  - El expediente mantiene protegidos los documentos confidenciales conforme al rol del usuario que consulta.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7671-7723; clave TASK-185; asignación única: Contabilidad -->

---

<!-- ID: TASK-185 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-185] Motor integral de depreciación y gestión contable de activos fijos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-12), Sección G (Defecto 3) y Plan de Trabajo F19-04
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Cumplimiento contable institucional, cálculo de vida útil, amortización acumulada y balance patrimonial)
- **Archivos Involucrados:**
  - `ActivosPatrimoniales`
  - `AsientosContables`
  - `backend/accounting-service/Code.gs` (`manageAssetItem`, `getAssetItems`, `registerAssetDisposal`, nuevas funciones `calculateAssetDepreciation`, `getAssetDepreciationSchedule`)
  - Hoja `DepreciacionesActivos`
  - `js/accounting.js`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `AsientosContables`, `recordAccountingJournalEntry`, Plan de cuentas institucional
- **Descripción del Alcance:**
  Los activos patrimoniales están registrados, pero la plataforma no calcula su depreciación, vida útil restante, depreciación acumulada ni valor neto en libros, ni genera los asientos contables correspondientes en el libro diario.
  Requerimientos Funcionales Detallados:
  1. Ficha financiera completa de activos:
     - Código patrimonial, descripción, categoría contable, fecha de adquisición, fecha de puesta en funcionamiento, costo de adquisición, costos adicionales capitalizables, valor de adquisición total, valor residual estimado, vida útil en años/meses, método de depreciación, fecha de inicio, cuenta contable de activo, cuenta de depreciación acumulada, cuenta de gasto por depreciación, centro de costo o departamento responsable y moneda de registro.
  2. Métodos de depreciación configurables por categoría:
     - Línea Recta: distribución uniforme del importe depreciable durante la vida útil:
       `Importe Depreciable = Costo Capitalizado - Valor Residual`
       `Depreciación Mensual = Importe Depreciable / Vida Útil en Meses`
     - Saldo Decreciente: depreciación calculada sobre el valor en libros pendiente.
     - Unidades de Producción o Utilización: en función del desgaste o uso medible.
     - Políticas configurables por categoría de activo sin forzar un método universal.
  3. Calendario automático de depreciación:
     - Consultar depreciación mensual, anual, acumulada, valor neto en libros, vida útil transcurrida/restante y fecha estimada de finalización.
     - Registro de activos históricos de apertura con depreciación acumulada inicial y valor neto de apertura.
     - Evitar que un activo se deprecie por debajo de su valor residual configurado.
     - Suspender la depreciación en activos retirados, dados de baja o totalmente depreciados.
  4. Generación de asientos contables automáticos por partida doble:
     - Generar el asiento periódico:
       * Débito: Gasto por Depreciación (Centro de costo correspondiente).
       * Crédito: Depreciación Acumulada de Activo Fijo.
     - Validar estrictamente la partida doble (`Math.abs(totalDebe - totalHaber) <= 0.01`).
     - Protección contra contabilización duplicada del mismo período para el mismo activo.
     - Procedimiento de ajuste/reversión que preserve el asiento original en la auditoría.
     - Integración con bajas patrimoniales: al disponer de un activo, calcular su valor neto en libros a la fecha efectiva de baja y reconocer la ganancia o pérdida contable correspondiente.
  5. Reportes patrimoniales y conciliación:
     - Cuadro de depreciación por activo, acumulada por categoría, valor neto patrimonial, activos totalmente depreciados y conciliación entre el inventario patrimonial y el libro mayor.
- **Criterios de Aceptación:**
  - Se calculan correctamente los métodos configurados (línea recta, saldo decreciente, unidades).
  - Las políticas de depreciación son configurables por categoría de activo.
  - Se respeta estrictamente el valor residual como tope mínimo de valor en libros.
  - Se generan calendarios individuales y consolidados en pantalla.
  - Todos los asientos contables generados cumplen estricta partida doble.
  - Se bloquea la contabilización duplicada de un período ya procesado.
  - Se admiten activos adquiridos con anterioridad con saldo inicial de depreciación.
  - Las mejoras capitalizables actualizan la base de cálculo de forma trazable.
  - Las bajas reconocen el valor neto en libros a la fecha de disposición.
  - Los reportes patrimoniales coinciden exactamente con las cuentas contables de balance.
- **Resolución C1.716:** ficha financiera y políticas configurables por categoría; métodos línea recta, saldo decreciente y unidades; apertura histórica; mejoras capitalizables; asientos automáticos por partida doble; reversión auditable; bajas con valor neto/resultado; calendario y conciliación patrimonial por activo, categoría y libro mayor. Se corrigieron el corte histórico, la idempotencia de mejoras y la revalidación del activo dentro de ScriptLock.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7724-7761; clave TASK-186; asignación única: Contabilidad -->

---

<!-- ID: TASK-186 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-186] Creación de un catálogo maestro institucional de artículos, materiales y suministros
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-01), Sección G y Plan de Trabajo F19-05
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estandarización de materiales, prevención de duplicados tipográficos, normalización de unidades de medida y control de adquisiciones)
- **Archivos Involucrados:**
  - Hoja `CatalogoArticulos`
  - `InventariosKardex`
  - `AlmacenesUbicaciones`
  - `MaterialesSolicitudes`
  - `backend/accounting-service/Code.gs` (nuevas funciones `manageCatalogItem`, `getCatalogItems`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosKardex`, `MaterialesSolicitudes`, `OrdenesCompra`, `F19-Task01`
- **Descripción del Alcance:**
  Los artículos se crean actualmente al vuelo en `InventariosKardex`. Esto provoca que si se ingresa un nombre con pequeñas variaciones tipográficas bajo el mismo código (o códigos distintos para el mismo producto), se originen discrepancias en los reportes de inventario y compras.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro independiente:
     - Ficha individual de artículo con: `ItemCodigo` (único institucional), `ItemNombre` (normalizado), `Descripcion`, `Categoria`, `Subcategoria`, `UnidadMedida`, `Marca`, `Modelo/Referencia`, `ImagenUrl`, `CodigoBarras`, `CodigoQR`, `EspecificacionesTecnicas`, `ProveedorHabitualId`, `CostoReferencial`, `CostoUltimaAdquisicion`, `CostoPromedio`, `StockMinimo`, `StockMaximo`, `PuntoReposicion`, `Estado` (`Activo`, `Inactivo`), `Observaciones`.
  2. Categorización dinámica y unidades de medida:
     - Categorías configurables sin alterar código: Material didáctico, Útiles escolares, Papelería y oficina, Equipos tecnológicos, Mobiliario, Material de laboratorio, Insumos de enfermería, Productos de limpieza, Cafetería y tienda, Herramientas, Repuestos, entre otros.
     - Unidades de medida configurables (unidad, paquete, caja, litro, galón, kilogramo, gramo, metro, rollo, resma).
     - Conversiones entre unidades compatibles (ej. una caja de 12 unidades se recibe como caja y se distribuye como 12 unidades individuales).
  3. Normalización y prevención de duplicados:
     - Normalización de nombres y códigos, evitando duplicados por diferencias de mayúsculas, tildes o espacios.
     - Búsqueda y sugerencias de artículos similares antes de registrar uno nuevo.
     - Importación y exportación a Excel con validación previa de códigos y unidades.
     - Desactivación lógica de artículos sin eliminar su historial de movimientos.
     - Relación clara con activos fijos cuando proceda, sin confundir consumibles con bienes patrimoniales.
- **Criterios de Aceptación:**
  - Existe el catálogo maestro `CatalogoArticulos` independiente del Kardex.
  - Cada artículo posee un código institucional único no repetible.
  - Las unidades de medida y factores de conversión son configurables.
  - Se detectan y alertan posibles duplicados antes de guardar.
  - Todas las operaciones de Kardex y solicitudes exigen la selección de artículos del catálogo.
  - Los artículos desactivados conservan su historial pero quedan bloqueados para nuevas operaciones.
- **Estado:** Pendiente.
- **Evidencia de cierre:** C1.717; contratos de catálogo, recepción parcial, capitalización y sintaxis en GitHub Actions Node.js 24.22.2.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7762-7802; clave TASK-187; asignación única: Contabilidad -->

---

<!-- ID: TASK-187 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-187] Programación automática y administración del mantenimiento preventivo recurrente
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-15), Sección C (2.15) y Plan de Trabajo F19-06
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Preservación de infraestructura, continuidad operativa, planificación de intervenciones y prevención de fallas mayores)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`manageMaintenanceOrder`, `getMaintenanceOrders`, nuevas funciones `schedulePreventiveMaintenancePlan`, `getPreventiveMaintenanceAlerts`)
  - Hoja `MantenimientoPlanes`
  - `MantenimientoOrdenes`
  - `ActivosPatrimoniales`
  - `InventariosKardex`
  - `js/accounting.js`
- **Dependencias Expuestas:** `MantenimientoOrdenes`, `ActivosPatrimoniales`, `InventariosKardex`, `F19-Task01`, `F19-Task05`
- **Descripción del Alcance:**
  La plataforma permite crear órdenes preventivas aisladas, pero no administra automáticamente los calendarios de mantenimiento ni calcula cuándo debe ejecutarse la siguiente intervención periódica en base a frecuencias preestablecidas.
  Requerimientos Funcionales Detallados:
  1. Planes de mantenimiento preventivo:
     - Asociar planes a: un activo específico, categoría de activos, instalación, ubicación física o conjunto de equipos.
     - Frecuencias configurables: diaria, semanal, quincenal, mensual, trimestral, semestral, anual, intervalo en días o unidades de uso/horas.
     - Registrar: fecha del último mantenimiento, fecha del próximo mantenimiento, frecuencia, responsable técnico, procedimiento, lista de actividades/checklist, repuestos necesarios, duración estimada, costo presupuestado y tiempo de inactividad previsto.
  2. Generación automática y alertas de vencimiento:
     - Generar automáticamente órdenes de trabajo en `MantenimientoOrdenes` al aproximarse la fecha programada.
     - Alertas preventivas escalonadas (30, 15, 7 y 1 día antes).
     - Al completar la intervención, actualizar la fecha del último mantenimiento y proyectar la nueva fecha según la frecuencia configurada.
     - Posponer intervenciones con justificación obligatoria conservando el historial.
     - Impedir órdenes duplicadas para un mismo ciclo de mantenimiento.
  3. Plantillas de mantenimiento e indicadores:
     - Plantillas estándar por tipo de activo (computadoras, aires acondicionados, vehículos, instalaciones eléctricas, laboratorios).
     - Descuento de repuestos consumidos en Kardex al resolver la orden.
     - Indicadores de cumplimiento: mantenimientos programados vs ejecutados, porcentaje de cumplimiento, costos acumulados y tiempo promedio de resolución.
- **Criterios de Aceptación:**
  - Se pueden configurar planes de mantenimiento con diferentes periodicidades.
  - Las órdenes se generan automáticamente según el cronograma.
  - No se duplican órdenes para un mismo ciclo preventivo.
  - Las fechas se recalculan automáticamente al completar la intervención.
  - Se identifican mantenimientos atrasados con alertas destacadas.
  - Los repuestos utilizados se descuentan de forma exacta en Kardex.
  - Se consultan indicadores de cumplimiento y costos acumulados por activo.
- **Resolución C1.792:** planes preventivos por activo/categoría/ubicación/grupo; frecuencias calendario y horas de uso; generación idempotente de órdenes al abrir el módulo; alertas 30/15/7/1 días y vencidas; avance del ciclo al completar, postergación justificada con historial, plantillas, consumo contable de repuestos e indicadores. Contrato Node 24 y sintaxis Apps Script verificados en GitHub Actions.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7803-7840; clave TASK-188; asignación única: Contabilidad -->

---

<!-- ID: TASK-188 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-188] Integración contable de consumos, entregas y movimientos de inventario
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-17), Sección C (2.17) y Plan de Trabajo F19-07
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Control de costos departamentales, exactitud contable en consumo de suministros y seguimiento presupuestario)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordInventoryMovement`, `deliverMaterialRequisition`, `createMaterialRequisition`)
  - `AsientosContables`
  - `MaterialesSolicitudes`
  - `InventariosKardex`
  - `js/accounting.js`
- **Dependencias Expuestas:** `MaterialesSolicitudes`, `AsientosContables`, `recordAccountingJournalEntry`, `F19-Task01`, `F19-Task05`
- **Descripción del Alcance:**
  Las entradas de compras están integradas con el inventario, pero los consumos de materiales y las entregas por departamento no generan automáticamente el reconocimiento contable correspondiente en el libro diario.
  Requerimientos Funcionales Detallados:
  1. Centros de costo y destino de consumo:
     - Incorporar departamento responsable y centro de costo en las requisiciones: Dirección, Secretaría, Administración, Docencia, Laboratorio, Biblioteca, Enfermería, Cafetería, Mantenimiento, Deportes, entre otros.
  2. Reglas de contabilización de consumo:
     - Al entregar materiales de bodega mediante `deliverMaterialRequisition`, generar el asiento contable:
       * Débito: Gasto Operativo / Materiales y Suministros (Centro de costo del departamento).
