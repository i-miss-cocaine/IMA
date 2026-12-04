- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.5), Sección D y Sección G (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Reportería gerencial, control de compromisos y auditoría contable)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`getAccountsReceivablePayableSummary`, `getPurchaseOrders`)
  - `CuentasPorPagarGastos`
  - `OrdenesCompra`
  - `PresupuestosInstitucionales`
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `CuentasPorPagarGastos`, `OrdenesCompra`, `PresupuestosInstitucionales`
- **Descripción del Alcance:**
  Las consultas actuales no proporcionan una visión consolidada suficiente de la cartera de compras, compromisos presupuestarios abiertos, entregas demoradas y saldos vencidos de cuentas por pagar a proveedores.
  Requerimientos Funcionales Detallados:
  1. Reportes consolidados de adquisiciones:
     - Compras por departamento, por centro de costo, por categoría de insumos y por proveedor.
     - Reporte de compromisos presupuestarios abiertos vs facturas ejecutadas.
     - Reporte de órdenes de compra con entregas parciales y saldos pendientes de recibir.
  2. Reporte de antigüedad de cuentas por pagar a proveedores:
     - Cartera vencida y corriente clasificada en franjas: Corriente (no vencida), 1-30 días, 31-60 días, 61-90 días y más de 90 días de mora con proveedores.
     - Desglose de notas de crédito aplicadas y facturas en disputa o bloqueadas.
     - Exportación de reportes a formatos Excel y PDF membretado con sumatorias matemáticas coincidentes.
- **Criterios de Aceptación:**
  - Los reportes de compras totalizan exactamente las sumas de las órdenes de compra emitidas.
  - El reporte de cuentas por pagar coincide con el balance de pasivos registrado en la contabilidad.
  - La clasificación de antigüedad de facturas se calcula exactamente según sus fechas de vencimiento.
  - Las exportaciones a Excel conservan el formateo numérico y los filtros aplicados en pantalla.
- **Estado:** [ ] Pendiente

---

## TAREAS COMPLEMENTARIAS (P3 - PORTAL DE PROVEEDORES, LICITACIONES Y OCR)

---
---
### [TASK-376] [ ] [F19-Task10] Identificación institucional de activos y materiales mediante códigos QR y códigos de barras
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-07), Sección C (2.7) y Plan de Trabajo F19-10
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Productividad en campo, toma ágil de inventarios, reducción de errores de digitación y escaneo móvil)
- **Archivos Involucrados:**
  - `CatalogoArticulos`
  - `ActivosPatrimoniales`
  - `AsignacionesActivos`
  - `InventariosKardex`
  - `backend/accounting-service/Code.gs` (nuevas funciones `generateItemQRCode`, `resolveItemByBarcode`)
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `CatalogoArticulos`, `ActivosPatrimoniales`, `F19-Task05`
- **Descripción del Alcance:**
  Los activos y materiales no disponen de mecanismos ópticos de identificación rápida. Las auditorías e inspecciones en bodegas o aulas dependen de búsquedas manuales o digitación propensa a errores.
  Requerimientos Funcionales Detallados:
  1. Generación de códigos QR y de barras:
     - Generar automáticamente identificadores QR para activos patrimoniales, insumos de catálogo, lotes y equipos bajo custodia.
     - Generar códigos de barras para artículos con identificación logística.
     - El código debe contener un identificador institucional seguro sin exponer datos confidenciales ni credenciales.
  2. Escaneo móvil y consulta rápida:
     - Herramienta de escaneo con cámara móvil o lectores ópticos externos.
     - Al escanear un activo, mostrar de inmediato: código patrimonial, descripción, categoría, marca, serie, estado operativo, ubicación, custodio actual, historial, garantías y mantenimientos.
     - Al escanear un material, mostrar: código, nombre, categoría, unidad, existencias por almacén, lotes y vencimientos.
     - Habilitar acciones según rol: consultar, registrar entrada/salida, transferir, inventario físico, asignar custodia, reportar daños.
  3. Impresión y reposición de etiquetas:
     - Generación de etiquetas imprimibles individuales o en lote con membrete institucional.
     - Configuración de formato y tamaños de etiquetas.
     - Reposición de etiquetas dañadas conservando el código original sin alterar identificadores.
- **Criterios de Aceptación:**
  - Cada activo y material puede disponer de su código QR institucional único.
  - El escaneo desde dispositivos móviles o lectores ópticos abre directamente la ficha del bien.
  - La consulta respeta estrictamente los permisos RBAC del usuario autenticado.
  - Se generan plantillas de impresión de etiquetas individuales y masivas.
  - Los códigos QR no exponen información privada ni datos sensibles en texto plano.
- **Estado:** [ ] Pendiente

---
---
### [TASK-377] [ ] [F19-Task11] Control de lotes, números de serie y fechas de vencimiento
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-08, F19-10) y Plan de Trabajo F19-11
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Control sanitario, trazabilidad de insumos perecederos de cafetería, reactivos de ciencias y medicamentos de enfermería)
- **Archivos Involucrados:**
  - `CatalogoArticulos`
  - `InventariosKardex`
  - Hoja `InventariosLotes`
  - Hoja `InventariosSeries`
  - `backend/accounting-service/Code.gs` (`recordInventoryMovement`, `getInventoryKardex`, nueva función `getExpiringInventoryAlerts`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `CatalogoArticulos`, `InventariosKardex`, `F19-Task01`, `F19-Task05`, `F19-Task10`
- **Descripción del Alcance:**
  El inventario no discrimina lotes de adquisición, números de serie individuales ni fechas de vencimiento. Esto limita la trazabilidad y el control de calidad de insumos perecederos o reactivos de laboratorio.
  Requerimientos Funcionales Detallados:
  1. Modalidades de seguimiento por artículo:
     - Sin seguimiento individual, Seguimiento por lote o Seguimiento por número de serie.
     - Lotes: número de lote, proveedor, fecha de recepción, fabricación, vencimiento, cantidad recibida/disponible, ubicación y costo.
     - Números de serie: identidad individual única por unidad, impidiendo que el mismo número de serie exista simultáneamente en dos ubicaciones o custodias distintas.
  2. Estrategias de rotación y consumo:
     - Selección automática según PVPS/FEFO (First Expired, First Out) para insumos con caducidad.
     - Sugerir prioritariamente el lote con fecha de expiración más próxima utilizable.
     - Excepciones justificadas con autorización documentada para despachar lotes distintos.
  3. Alertas de caducidad y bloqueo de lotes:
     - Alertas preventivas configurables (30, 60 días antes del vencimiento).
     - Bloqueo automático para consumo de lotes vencidos o retirados por el proveedor.
     - Registro documentado de bajas por vencimiento o deterioro.
- **Criterios de Aceptación:**
  - Los artículos pueden configurarse con control por lote, serie o estándar.
  - Los números de serie son estrictamente únicos en la base de datos.
  - El motor de entrega selecciona automáticamente el lote más próximo a vencer (FEFO).
  - Se bloquea la entrega o consumo de lotes cuya fecha de vencimiento haya expirado.
  - Se reportan oportunamente los lotes en riesgo de caducidad.
  - Se mantiene la trazabilidad del destino de cada lote consumido o transferido.
- **Estado:** [ ] Pendiente

---
---
### [TASK-378] [ ] [F19-Task12] Gestión de garantías, pólizas y cobertura de activos patrimoniales
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-13), Sección C (2.13) y Plan de Trabajo F19-12
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Ahorro en reparaciones, soporte de proveedores, trazabilidad de siniestros y reclamos comerciales)
- **Archivos Involucrados:**
  - `ActivosPatrimoniales`
  - Hoja `ActivosGarantias`
  - `MantenimientoOrdenes`
  - `backend/accounting-service/Code.gs` (`manageAssetItem`, `getAssetItems`, nueva función `getAssetWarrantyAlerts`)
  - `js/accounting.js`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `MantenimientoOrdenes`, `ProveedoresActivos`, `F19-Task06`
- **Descripción del Alcance:**
  La ficha de activos no almacena información de pólizas ni fechas de cobertura de garantías de proveedores. Cuando un equipo falla, se corre el riesgo de incurrir en gastos de reparación que podrían tramitarse sin costo ante el fabricante o aseguradora.
  Requerimientos Funcionales Detallados:
  1. Ficha de garantías y pólizas de activos:
     - Proveedor o fabricante, número de garantía, póliza, fecha de adquisición, fecha de inicio y vencimiento de cobertura, tipo de cobertura, condiciones, exclusiones, costo de póliza, contacto de soporte y documentos adjuntos.
     - Múltiples coberturas simultáneas por bien (ej. garantía de fábrica y seguro contra robo o accidentes).
  2. Alertas e integración con órdenes de mantenimiento:
     - Alertas de garantías próximas a vencer en los siguientes 30 y 60 días.
     - Al reportar una falla en `MantenimientoOrdenes`, informar inmediatamente si el equipo cuenta con cobertura vigente y mostrar los contactos para tramitar el reclamo.
     - Registro de reclamos: fecha, falla, número de caso, respuesta del proveedor, resultado y costos cubiertos vs no cubiertos.
     - Evitar contabilizar como gasto de la institución los costos asumidos íntegramente por la garantía.
- **Criterios de Aceptación:**
  - Cada activo puede registrar múltiples pólizas o garantías con fechas y condiciones.
  - Se generan alertas destacadas ante garantías próximas a expirar.
  - Al abrir una orden de reparación se despliega la vigencia de garantía del equipo.
  - Las reparaciones cubiertas por garantía diferencian el importe cubierto del costo asumido institucionalmente.
  - Se conserva el expediente de reclamos de garantía y resultados obtenidos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-379] [ ] [F19-Task13] Sistema centralizado de alertas y notificaciones multicanal
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-18), Sección C (2.18) y Plan de Trabajo F19-13
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Comunicación oportuna, abastecimiento ágil, atención prioritaria de fallas y alertas preventivas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs` (`sendMultiChannelNotification`, `retryFailedNotificationsQueue`)
  - `InventariosKardex`
  - `MaterialesSolicitudes`
  - `MantenimientoOrdenes`
  - `ActivosPatrimoniales`
  - `js/accounting.js`
- **Dependencias Expuestas:** `sendMultiChannelNotification`, `InventariosKardex`, `MantenimientoOrdenes`, `F19-Task06`, `F19-Task11`
- **Descripción del Alcance:**
  Las alertas de inventario bajo mínimos y asignación de órdenes de mantenimiento solo son visibles al ingresar a la pantalla contable. No existe una comunicación automatizada multicanal hacia los responsables operativos.
  Requerimientos Funcionales Detallados:
  1. Catálogo de eventos de notificación:
     - Inventario: stock mínimo alcanzado, stock agotado, existencias negativas detectadas, solicitud pendiente de aprobación, solicitud aprobada, material listo para entrega, transferencias pendientes de recibir, discrepancias en conteos físicos.
     - Activos: nueva asignación de custodia, devolución vencida o pendiente, activo reportado dañado, garantía próxima a vencer.
     - Mantenimiento: mantenimiento preventivo próximo o atrasado, orden urgente asignada a técnico, repuestos insuficientes, orden completada.
  2. Despacho multicanal y preferencias:
     - Canales: notificaciones internas de plataforma, correo electrónico institucional y WhatsApp (cuando esté habilitado).
     - Configuración de destinatarios por rol, usuario, departamento y tipo de evento.
     - Niveles de prioridad (informativo, advertencia, crítico) y prevención de notificaciones repetitivas mediante claves de deduplicación.
     - Centro de notificaciones interno con estados de leído/pendiente y registro de reintentos fallidos.
- **Criterios de Aceptación:**
  - Un quiebre de stock mínimo dispara automáticamente el aviso a los encargados configurados.
  - La asignación de órdenes de trabajo urgentes notifica de inmediato al personal técnico.
  - Se controlan duplicados mediante deduplicación diaria.
  - Los errores en el servicio de notificación no bloquean las transacciones contables o de inventario.
- **Estado:** [ ] Pendiente

---
---
### [TASK-380] [ ] [F19-Task14] Gestión documental, expedientes y actas de inventario y patrimonio
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-14), Sección C y Plan de Trabajo F19-14
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Respaldo probatorio, expedientes patrimoniales 360°, actas digitales y archivo seguro en Drive)
- **Archivos Involucrados:**
  - `InventariosKardex`
  - `ActivosPatrimoniales`
  - `AsignacionesActivos`
  - `BajasBienes`
  - `MantenimientoOrdenes`
  - Google Drive API
  - `js/accounting.js`
- **Dependencias Expuestas:** Google Drive API, `F19-Task02`, `F19-Task04`, `F19-Task06`, `F19-Task12`
- **Descripción del Alcance:**
  La plataforma registra movimientos y custodias, pero carece de un repositorio documental estructurado para archivar y vincular comprobantes de compra, pólizas, actas de custodia firmadas, fotografías de daños y actas de disposición patrimonial.
  Requerimientos Funcionales Detallados:
  1. Tipología documental y expedientes unificados:
     - Facturas de compra, comprobantes, garantías, manuales, fotografías de estado físico, actas de asignación, actas de devolución, actas de baja, reportes de mantenimiento y certificados de calibración.
     - Expediente patrimonial 360° por cada activo consultable desde su ficha técnica.
  2. Generación automática de actas PDF institucionales:
     - Acta de entrega de activos bajo custodia, acta de devolución y finiquito, acta de transferencia entre almacenes, acta de baja patrimonial y órdenes de mantenimiento.
     - Incluir identificador único, fecha, datos del responsable, firmas institucionales y evidencias fotográficas de antes/después.
     - Almacenamiento organizado en Google Drive bajo carpetas institucionales con referencias persistentes.
     - Preservar permanentemente los expedientes documentales de bienes dados de baja.
- **Criterios de Aceptación:**
  - Cada activo e insumo cuenta con acceso directo a su expediente documental.
  - Las asignaciones, devoluciones y bajas generan sus actas en PDF descargables.
  - Los archivos adjuntos se organizan automáticamente en carpetas estructuradas de Drive.
  - Los activos dados de baja conservan intacto su expediente probatorio histórico.
  - Se controlan los permisos de visualización documental de acuerdo con el rol del usuario.
- **Estado:** [ ] Pendiente

---

## TAREAS COMPLEMENTARIAS Y DE OPTIMIZACIÓN (P3 - DASHBOARDS GERENCIALES, PRESUPUESTOS, REQUISICIONES, CONTEOS Y DISPOSICIÓN)

---
---
### [TASK-381] [ ] [F20-Task11] Integración de colecciones bibliográficas con el inventario patrimonial
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.13) y Plan de Trabajo P2
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Control de activos institucionales, capitalización de colecciones valiosas y trazabilidad de bajas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `BibliotecaEjemplares`
  - `ActivosPatrimoniales`
  - `BajasBienes`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `BibliotecaEjemplares`, `F19-Task08`
- **Descripción del Alcance:**
