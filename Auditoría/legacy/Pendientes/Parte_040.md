  El sistema permite registrar cotizaciones aisladas, pero no ofrece una comparación estructurada que facilite evaluar simultáneamente las ofertas de varios proveedores. Tampoco existe un mecanismo formal para adjudicar partidas a diferentes proveedores dentro de una misma solicitud.
  Requerimientos Funcionales Detallados:
  1. Matriz comparativa de cotizaciones:
     - Crear una vista comparativa tabular que agrupe todas las cotizaciones vinculadas a una misma solicitud de compra.
     - Comparar simultáneamente hasta 5 proveedores lado a lado (columnas: proveedores; filas: partidas solicitadas).
     - Parámetros comparables: precio unitario, cantidad cotizada, subtotal, descuentos, impuestos, fletes/transporte, total general, tiempo de entrega, condiciones de pago, garantías y cumplimiento de especificaciones técnicas.
     - Identificar visualmente partidas no cotizadas o cotizadas parcialmente por un proveedor.
  2. Adjudicación por partidas y dictamen:
     - Permitir adjudicar toda la compra a un solo proveedor o distribuir partidas entre diferentes proveedores según las mejores condiciones de precio, calidad o disponibilidad.
     - Registrar la justificación de la decisión cuando no se seleccione la oferta de menor precio (criterios técnicos, plazos de entrega urgentes, garantías superiores).
     - Registrar ofertas descartadas y motivos de rechazo.
     - Generar el acta de adjudicación formal con responsables de la evaluación y montos adjudicados.
     - Generar automáticamente las órdenes de compra individuales resultantes para cada proveedor seleccionado sin duplicar solicitudes.
- **Criterios de Aceptación:**
  - Se pueden comparar tres o más cotizaciones de una misma solicitud en una vista consolidada.
  - El sistema detecta y resalta partidas cotizadas parcialmente o no ofertadas por un proveedor.
  - Se pueden adjudicar diferentes partidas de una misma solicitud a proveedores distintos.
  - Las órdenes de compra resultantes conservan los importes, partidas y condiciones adjudicadas.
  - La decisión de adjudicación registra el responsable, fecha y justificación técnica.
  - Una cotización modificada con posterioridad no altera silenciosamente una adjudicación ya aprobada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-182] [ ] [F18-Task08] Integrar la recepción de compras con el registro de activos fijos
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.4), Sección D y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Control patrimonial institucional, capitalización de bienes y prevención de extravíos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`recordPurchaseReceipt`, `manageAssetItem`, `assignAssetCustody`)
  - `ActivosPatrimoniales`
  - `RecepcionesCompra`
  - `OrdenesCompra`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `RecepcionesCompra`, `OrdenesCompra`, `F18-Task01`
- **Descripción del Alcance:**
  Existe un registro de activos patrimoniales (`ActivosPatrimoniales`), pero la recepción de una compra de bienes duraderos (computadoras, proyectores, mobiliario, vehículos) no permite completar directamente el registro patrimonial del bien adquirido. Esto obliga a recapturar información manualmente y rompe la trazabilidad entre el activo y su factura/orden de origen.
  Requerimientos Funcionales Detallados:
  1. Identificación y capitalización desde la recepción:
     - Identificar partidas clasificadas como "Bienes Capitalizables / Activos Fijos" en la orden de compra.
     - Permitir iniciar el registro del activo directamente desde la recepción conforme en `RecepcionesCompra`.
     - Precargar automáticamente los datos de la compra: descripción del bien, proveedor, fecha de recepción, costo de adquisición, número de factura y orden de compra.
  2. Registro individualizado de bienes patrimoniales:
     - Registrar categoría patrimonial, marca, modelo, número de serie, ubicación física inicial y custodio asignado (`CustodioUserId`).
     - Si la partida comprende múltiples unidades (ej. 10 computadoras), permitir generar los 10 registros patrimoniales individuales con números de serie independientes.
     - Validar que no existan números de serie duplicados en `ActivosPatrimoniales`.
     - Diferenciar claramente entre bienes capitalizables (activos), consumibles de oficina y materiales inventariables.
     - Prohibir la capitalización de bienes que hayan sido rechazados o devueltos en la recepción.
- **Criterios de Aceptación:**
  - Recibir una compra de bienes capitalizables permite crear los registros en `ActivosPatrimoniales` con un flujo guiado.
  - Cada activo generado conserva su vínculo con la orden de compra, proveedor, recepción y factura.
  - Se pueden ingresar números de serie individuales para compras de múltiples unidades.
  - Se detecta y rechaza el registro de activos con números de serie previamente existentes.
  - Las compras de materiales consumibles no generan activos patrimoniales automáticamente.
  - La consulta del activo permite navegar directamente hacia su expediente de adquisición original.
- **Estado:** [ ] Pendiente

---
---
### [TASK-183] [ ] [F18-Task09] Ampliar el catálogo de proveedores con contactos múltiples y datos comerciales protegidos
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.1) y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión de proveedores, seguridad de información bancaria y control de pagos ACH)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`registerSupplier`, `manageSupplierContract`)
  - `ProveedoresActivos`
  - `ContratosProveedores`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `ProveedoresActivos`, `ContratosProveedores`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  El catálogo actual almacena únicamente información básica del proveedor (nombre, RTN, teléfono, email, rubro). No contempla múltiples contactos, direcciones diferenciadas ni información bancaria protegida requerida para la dispersión segura de pagos.
  Requerimientos Funcionales Detallados:
  1. Contactos múltiples y direcciones:
     - Permitir registrar varios contactos por proveedor con nombre, cargo, teléfono, correo y área (ventas, cobranzas, soporte, entregas).
     - Identificar un contacto principal y mantener el histórico de contactos reemplazados.
     - Registrar direcciones diferenciadas para facturación fiscal, entrega de mercancía y correspondencia.
  2. Condiciones comerciales:
     - Registrar plazos de crédito (contado, 15, 30, 60 días), moneda comercial, descuentos por pronto pago y tiempos habituales de entrega.
  3. Datos bancarios protegidos (Seguridad financiera):
     - Permitir registrar banco receptor, tipo de cuenta, número de cuenta y beneficiario para pagos por transferencia/ACH.
     - Enmascarar números de cuenta bancaria en listados generales (ej. `****-****-1234`).
     - Restringir la consulta de cuentas completas y su modificación exclusivamente a roles autorizados (`Contador`, `Director`, `Administrador`).
     - Todo cambio en las cuentas bancarias de un proveedor exige autorización documentada y emite un log de auditoría `SUPPLIER_BANK_ACCOUNT_MODIFIED`.
  4. Estados de proveedor y documentos:
     - Estados: `Activo`, `Inactivo`, `Suspendido`, `EnEvaluacion`.
     - Impedir emitir órdenes de compra a proveedores en estado `Suspendido` o `Inactivo`.
- **Criterios de Aceptación:**
  - Se pueden registrar y editar múltiples contactos para un mismo proveedor.
  - Se almacenan direcciones separadas de facturación y entrega física.
  - Los datos bancarios del proveedor están enmascarados y restringidos bajo permisos RBAC estrictos.
  - Modificar una cuenta bancaria genera una entrada de auditoría con usuario, fecha y valor anterior.
  - Se detectan posibles proveedores duplicados al validar el número de RTN (14 dígitos).
  - Un proveedor suspendido queda bloqueado para la emisión de nuevas órdenes de compra.
- **Estado:** [ ] Pendiente

---
---
### [TASK-184] [ ] [F18-Task10] Implementar el expediente digital unificado de adquisiciones
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.5), Sección D y Sección G (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Trazabilidad 360°, auditoría interna y archivo documental de compras)
- **Archivos Involucrados:**
  - `js/accounting.js`
  - `dashboard-contabilidad.html`
  - `SolicitudesCompra`
  - `CotizacionesCompra`
  - `OrdenesCompra`
  - `RecepcionesCompra`
  - `CuentasPorPagarGastos`
  - `AsientosContables`
- **Dependencias Expuestas:** Vistas de compras, Google Drive, AsientosContables, `F18-Task01`, `F18-Task02`, `F18-Task04`
- **Descripción del Alcance:**
  Los documentos de cada compra se encuentran dispersos en hojas independientes (`SolicitudesCompra`, `CotizacionesCompra`, `OrdenesCompra`, `RecepcionesCompra`, `CuentasPorPagarGastos`). No existe una vista centralizada que permita a los auditores y directores reconstruir la secuencia completa de una adquisición.
  Requerimientos Funcionales Detallados:
  1. Vista centralizada del expediente digital (Trazabilidad 360°):
     - Visualizar en una sola pantalla interactiva la cadena documental completa: Solicitud de compra -> Cotizaciones recibidas -> Matriz comparativa y adjudicación -> Aprobaciones directivas -> Orden de compra PDF -> Confirmación del proveedor -> Recepciones de bodega -> Facturas fiscales -> Conciliación Three-Way -> Pagos aplicados -> Asientos contables automáticos.
  2. Métricas y accesos directos del expediente:
     - Mostrar línea de tiempo con fechas, usuarios responsables y estados de cada etapa.
     - Contadores de control: cantidades pedidas, recibidas, facturadas y pendientes; importes autorizados, facturados y pagados.
     - Enlaces directos para abrir o descargar cada documento probatorio adjunto en Drive.
     - Búsqueda ágil de expedientes por número de solicitud, orden, número de factura o nombre del proveedor.
     - Preservar permanentemente el expediente documental aun cuando la orden haya sido cerrada o cancelada.
- **Criterios de Aceptación:**
  - Al ingresar el número de orden o solicitud se despliega la secuencia completa de documentos relacionados.
  - Se puede navegar fluidamente entre la factura, su recepción de bodega y la orden de compra original.
  - Los totales de cantidades e importes del expediente coinciden exactamente con los documentos individuales.
  - Las órdenes con entregas o facturaciones parciales reflejan con claridad los saldos pendientes.
  - El expediente mantiene protegidos los documentos confidenciales conforme al rol del usuario que consulta.
- **Estado:** [ ] Pendiente

---

## TAREAS DE PRIORIDAD MEDIA (P2 - ALERTAS DE ENTREGA, CONTRATOS MARCO, REPOSICIÓN Y REPORTES)

---
---
### [TASK-185] [ ] [F19-Task04] Motor integral de depreciación y gestión contable de activos fijos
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-186] [ ] [F19-Task05] Creación de un catálogo maestro institucional de artículos, materiales y suministros
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-01), Sección G y Plan de Trabajo F19-05
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estandarización de materiales, prevención de duplicados tipográficos, normalización de unidades de medida y control de adquisiciones)
- **Archivos Involucrados:**
  - Hoja `CatalogoArticulos`
  - `InventariosKardex`
  - `AlmacenesUbicaciones`
  - `MaterialesSolicitudes`
