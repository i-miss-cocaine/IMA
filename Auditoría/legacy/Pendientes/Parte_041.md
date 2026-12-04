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
- **Estado:** [ ] Pendiente

---
---
### [TASK-187] [ ] [F19-Task06] Programación automática y administración del mantenimiento preventivo recurrente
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-188] [ ] [F19-Task07] Integración contable de consumos, entregas y movimientos de inventario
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-189] [ ] [F19-Task08] Implementación de un sistema integral de valoración económica del inventario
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-190] [ ] [F19-Task09] Implementación de reservas, disponibilidad y reposición inteligente de materiales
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
- **Estado:** [ ] Pendiente

---

## TAREAS DE PRIORIDAD MEDIA (P2 - TRAZABILIDAD, CÓDIGOS QR, LOTES, GARANTÍAS, NOTIFICACIONES Y EXPEDIENTES)

---
---
### [TASK-191] [ ] [F20-Task06] Flujo de devolución con inspección física y derivación a incidencias
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección F (PT-20-21) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Preservación del fondo bibliográfico, control de deterioro y reporte inmediato de averías)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processLibraryLoan`, `recordLibraryIncident`)
  - `BibliotecaPrestamos`
  - `BibliotecaEjemplares`
  - `BibliotecaIncidencias`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaEjemplares`, `F20-Task01`
- **Descripción del Alcance:**
  Al procesar una devolución con `accion: "Devolucion"`, el sistema cambia incondicionalmente el libro a `available` sin permitir evaluar el estado físico en que se entrega. Si el libro fue devuelto roto, rayado o sin páginas, vuelve a estar disponible para préstamo erróneamente.
  Requerimientos Funcionales Detallados:
