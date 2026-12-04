### [ ] [F17-TASK10] Exportar nóminas para acreditación bancaria en formato ACH
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Tesorería institucional)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`.
- **Solución Propuesta:** Generar archivo de dispersión bancaria para pagos masivos de nómina en bancos locales.
- **Hallazgo de origen:** backlog G.3; no aparece una brecha específica en E, por lo que se conserva como requerimiento de backlog sin inventar hallazgo adicional.
- **Severidad:** Media. **Objetivo:** generar archivos de dispersión bancaria correctos y autorizados para pagos masivos.
- **Acción ejecutable:** implementar exportador ACH configurable por banco local, con cuenta destino validada, identificación del empleado, monto neto, referencia de planilla y controles de totales antes de permitir descarga.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PlanillasNomenclatura`, `BoletasPago` y módulo de tesorería/exportación.
- **Dependencias/riesgos:** especificaciones bancarias, datos de cuenta protegidos, autorización de planilla y conciliación; riesgo de transferencias erróneas o duplicadas.
- **Alcance:** archivo de dispersión; no ejecutar transferencias ni almacenar credenciales bancarias.
- **Criterios de aceptación:** formato cumple especificación bancaria seleccionada; suma de registros concilia con netos aprobados; cuentas inválidas se bloquean; archivo se genera solo desde planilla autorizada y queda auditado.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no hay evidencia de exportador ACH en el informe.

---

<!-- ID: F18-TASK09 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK09] Evaluar y calificar el desempeño de proveedores
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Gestión de la calidad del servicio de proveedores)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `ProveedoresActivos`.
- **Solución Propuesta:** Registrar calificaciones por puntualidad, calidad del producto y soporte, generando un score histórico por proveedor.
- **Hallazgo de origen:** sección G, mejora de control de calidad de proveedores.
- **Severidad:** Media. **Objetivo:** disponer de historial verificable de desempeño por proveedor.
- **Acción ejecutable:** registrar evaluaciones de puntualidad, calidad y soporte y calcular un score histórico consultable.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ProveedoresActivos`.
- **Dependencias/riesgos:** datos de órdenes, recepciones e incidencias; riesgo de puntuaciones sin evidencia o criterios consistentes.
- **Alcance:** evaluación histórica; no automatiza suspensión ni contratación del proveedor.
- **Criterios de aceptación:** cada evaluación identifica proveedor, periodo, criterios y evidencia; el score puede reconstruirse desde evaluaciones almacenadas.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita implementación.

---

<!-- ID: F18-TASK10 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK10] Crear visor consolidado del expediente digital de adquisición
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Auditoría interna y archivo documental)
- **Componentes Afectados:** `js/accounting.js`, `dashboard-contabilidad.html`.
- **Solución Propuesta:** Vista donde, ingresando el número de solicitud o de orden, se desplieguen todos los documentos vinculados (solicitud, cotizaciones, orden, recepción, factura, asiento y pago).
- **Hallazgo de origen:** sección G, necesidad de trazabilidad documental integral.
- **Severidad:** Media. **Objetivo:** consultar el ciclo documental de una adquisición desde una referencia única.
- **Acción ejecutable:** permitir búsqueda por solicitud u orden y desplegar documentos vinculados: solicitud, cotizaciones, orden, recepción, factura, asiento y pago.
- **Archivos/módulos:** `js/accounting.js`, `dashboard-contabilidad.html` y servicios de contabilidad.
- **Dependencias/riesgos:** relaciones e identificadores consistentes entre documentos y permisos por rol; riesgo de mostrar expedientes de otra unidad.
- **Alcance:** consulta consolidada y navegación documental; no modifica documentos fuente.
- **Criterios de aceptación:** una solicitud/orden válida muestra sus documentos asociados; documentos ausentes se identifican sin inventarlos; acceso respeta permisos.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita prueba del visor.

---

<!-- ID: F18-TASK11 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK11] Generar alertas de retrasos en entregas de compras
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media (Seguimiento operativo)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `OrdenesCompra`.
- **Solución Propuesta:** Alertar a compras cuando la fecha actual supere `fechaEntregaEstimada` de una orden pendiente.
- **Hallazgo de origen:** sección G, seguimiento de fechas estimadas de entrega.
- **Severidad:** Media. **Objetivo:** advertir oportunamente órdenes pendientes cuya fecha estimada ya venció.
- **Acción ejecutable:** comparar fecha actual con `fechaEntregaEstimada` de órdenes no completadas y notificar al área de compras, evitando alertas repetidas sin cambio de estado.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `OrdenesCompra`.
- **Dependencias/riesgos:** fechas válidas, estados de recepción y mecanismo institucional de notificación; riesgo de falsos positivos por órdenes cerradas o fechas incompletas.
- **Alcance:** alertas de retraso; no modifica automáticamente órdenes ni penaliza proveedores.
- **Criterios de aceptación:** solo órdenes pendientes vencidas generan alerta; órdenes recibidas/canceladas quedan excluidas; alerta conserva orden, fecha y estado que la originó.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita ejecución de alertas.

---

<!-- ID: F18-TASK12 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK12] Implementar suite automatizada de pruebas y regresión de compras
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Media-alta (Aseguramiento de Calidad)
- **Componentes Afectados:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`.
- **Solución Propuesta:** Implementar `runPhase18PurchasingAndSuppliersRegressionSuite` para validar el flujo completo desde la solicitud hasta el pago y asiento contable.

- **Hallazgo de origen:** sección G, necesidad de asegurar el flujo integral de compras.
- **Severidad:** Media-alta. **Objetivo:** verificar regresivamente el ciclo desde solicitud hasta pago y asiento contable.
- **Acción ejecutable:** implementar `runPhase18PurchasingAndSuppliersRegressionSuite` con escenarios de solicitud, cotización, autorización, orden, recepción parcial/total, factura, conciliación, pago y asiento.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` y servicios de contabilidad cubiertos.
- **Dependencias/riesgos:** contratos y datos de prueba aislados; riesgo de falsos positivos si las pruebas solo verifican presencia de funciones.
- **Alcance:** pruebas automatizadas del flujo de compras; no sustituye pruebas manuales de aceptación ni pruebas de producción.
- **Criterios de aceptación:** suite ejecutable y repetible; cubre éxito, rechazo, diferencias, recepción parcial, pagos parciales y permisos; reporta fallos con evidencia y no altera datos reales.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica la suite como pendiente.

---

<!-- ID: F19-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK09] Registrar pólizas y controlar vencimiento de garantías de activos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.2.13, D, E/F19-13 y H P2.
- **Severidad:** Media. **Objetivo:** conservar cobertura y fechas de garantía/póliza asociadas a cada activo.
- **Acción ejecutable:** agregar proveedor, número de póliza/garantía, cobertura, inicio/fin, documentos y estado; generar alertas previas al vencimiento y permitir consulta por activo/proveedor.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ActivosPatrimoniales`, almacenamiento documental y dashboard de activos.
- **Dependencias/riesgos:** proveedor, documentos, fechas y permisos; riesgo de perder cobertura o divulgar documentos contractuales.
- **Alcance:** registro y seguimiento; no emitir ni renovar pólizas automáticamente.
- **Criterios de aceptación:** póliza vinculada a activo/proveedor; fechas validadas; documento protegido; alertas por vencer/vencida; historial de renovaciones preservado.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica ausencia de fechas de garantía y pólizas.

---

<!-- ID: F19-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK10] Controlar lotes y fechas de expiración de insumos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.2.8, D, E/F19-08 y H P2.
- **Severidad:** Media. **Objetivo:** evitar uso de insumos vencidos y mantener trazabilidad por lote.
- **Acción ejecutable:** permitir lote y caducidad opcionales por artículo/entrada; controlar existencias por lote y ubicación; alertar próximos vencimientos y bloquear salidas de lotes vencidos según política.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `InventariosKardex`, `CatalogoArticulos`, vistas de almacén.
- **Dependencias/riesgos:** F19-Task05, movimientos de entrada/salida, devoluciones y política de caducidad; riesgo de mezclar stock vencido y vigente.
- **Alcance:** insumos que requieren control de lote (laboratorio/enfermería); no exigir lote para artículos a los que no aplica.
- **Criterios de aceptación:** lotes únicos por artículo/proveedor; caducidad validada; saldo separado por lote/ubicación; alertas y bloqueos configurables; historial de consumo trazable.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente el registro de lotes/vencimientos.

---

<!-- ID: F19-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK11] Integrar alertas multicanal de inventario y mantenimiento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones C.2.18, E/F19-18 y H P2.
- **Severidad:** Media. **Objetivo:** notificar oportunamente quiebres de stock y vencimientos/órdenes de mantenimiento a responsables.
- **Acción ejecutable:** integrar alertas de stock bajo y mantenimiento con `sendMultiChannelNotification`, usando destinatarios por bodega/rol, preferencias, deduplicación y registro de entrega.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `sendMultiChannelNotification`, `AlmacenesUbicaciones`, `MantenimientoOrdenes` y dashboard.
- **Dependencias/riesgos:** catálogo de ubicaciones, roles, preferencias y canales configurados; riesgo de spam o divulgación de información interna.
- **Alcance:** alertas por eventos; no crear un segundo motor de notificaciones.
- **Criterios de aceptación:** destinatarios correctos por ubicación; alertas únicas por evento; correo/WhatsApp solo si el canal está habilitado; fallos registrados; preferencias y permisos respetados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que las alertas solo se muestran en pantalla.

---

<!-- ID: F20-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK11] Integrar colecciones bibliográficas valiosas con inventario patrimonial
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, D/F20-41..F20-45 y G P2.
- **Severidad:** Media. **Objetivo:** controlar colecciones de valor patrimonial sin duplicar registros físicos.
- **Acción ejecutable:** permitir que ejemplares/colecciones designados se vinculen a `ActivosPatrimoniales` mediante referencia estable; reflejar custodio, ubicación, condición y baja sin crear una segunda ficha patrimonial.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `BibliotecaEjemplares`, `BibliotecaCatalogoObras`, `ActivosPatrimoniales`, `js/accounting.js`.
- **Dependencias/riesgos:** inventario patrimonial, QR, custodios y bajas; riesgo de doble contabilización o divergencia de ubicación/estado.
- **Alcance:** vínculo de ejemplares/colecciones seleccionadas; no capitalizar automáticamente cada libro de consumo.
- **Criterios de aceptación:** referencia patrimonial única; cambios de custodia/estado coherentes; bajas conservan historia; no se crean activos duplicados; permisos contables respetados.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara ausente la integración patrimonial.

---

<!-- ID: F20-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK13] Implementar solicitudes de adquisición bibliográfica y sugerencias de compra
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones D/F20-46..F20-50 y G P2.
- **Severidad:** Media. **Objetivo:** canalizar necesidades bibliográficas de docentes/estudiantes hacia compras institucionales.
- **Acción ejecutable:** permitir sugerencias con título, autor, ISBN, motivo y asignatura; someterlas a revisión/aprobación; convertir solicitudes aprobadas en requisición del módulo de compras sin duplicar catálogo ni orden.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `MaterialesSolicitudes` o entidad específica de adquisiciones bibliográficas, módulo de compras y portal de usuarios.
- **Dependencias/riesgos:** F20-Task03, catálogo de proveedores/compras, presupuesto y permisos; riesgo de duplicados o solicitudes no autorizadas.
- **Alcance:** solicitud y aprobación de adquisición; no emitir órdenes de compra automáticamente sin revisión.
- **Criterios de aceptación:** solicitud identifica solicitante y obra; duplicados se detectan; aprobación queda auditada; solo aprobadas se convierten a requisición; estado de compra es consultable.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe no acredita flujo de sugerencias/adquisiciones.

---

<!-- ID: TASK-165 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-165] Visor avanzado de comprobantes y documentos financieros
