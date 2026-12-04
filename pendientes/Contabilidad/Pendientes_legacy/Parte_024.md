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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13670-13707; clave TASK-377; asignación única: Contabilidad -->

---

<!-- ID: TASK-377 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-377] Control de lotes, números de serie y fechas de vencimiento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13708-13739; clave TASK-378; asignación única: Contabilidad -->

---

<!-- ID: TASK-378 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-378] Gestión de garantías, pólizas y cobertura de activos patrimoniales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13740-13773; clave TASK-379; asignación única: Contabilidad -->

---

<!-- ID: TASK-379 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-379] Sistema centralizado de alertas y notificaciones multicanal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13774-13807; clave TASK-380; asignación única: Contabilidad -->

---

<!-- ID: TASK-380 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-380] Gestión documental, expedientes y actas de inventario y patrimonio
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13812-13834; clave TASK-381; asignación única: Contabilidad -->

---

<!-- ID: TASK-381 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-381] Integración de colecciones bibliográficas con el inventario patrimonial
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
  Existe duplicidad conceptual entre los bienes de biblioteca y el inventario general. Las enciclopedias costosas, colecciones históricas o dispositivos de lectura digital (kindles/tablets) deben integrarse con el inventario patrimonial sin crear dos sistemas independientes de control.
  Requerimientos Funcionales Detallados:
  1. Vinculación opcional con código patrimonial:
     - Permitir que un ejemplar de biblioteca almacene un campo `ActivoPatrimonialID` cuando corresponda a un bien capitalizable institucional.
     - Las bajas por pérdida o daño irreparable en biblioteca deben actualizar de forma coordinada el estado en `ActivosPatrimoniales` y registrar el acta en `BajasBienes`.
- **Criterios de Aceptación:**
  - Un ejemplar marcado como activo patrimonial conserva su vínculo con la ficha de activos.
  - La baja formal en biblioteca actualiza el registro patrimonial sin generar inconsistencias contables.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13858-13880; clave TASK-383; asignación única: Contabilidad -->

---

<!-- ID: TASK-383 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-383] Solicitudes de adquisición bibliográfica y sugerencias de compra escolar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.12) y Plan de Trabajo P2
- **Prioridad:** P2
