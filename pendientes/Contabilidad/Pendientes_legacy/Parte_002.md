- **Evidencia de cierre:** recordPurchaseReceipt acumula cantidades conformes/rechazadas por partida, conserva saldos pendientes, permite recepciones sucesivas, bloquea sobre-recepción y solo marca RecibidaTotal al completar las cantidades conformes. Idempotencia persistente y rollback de Kardex/valoración/recepción/estado. Contrato accounting-purchase-receipt-partial.test.js PASS; Department Scope run 44985649501 SUCCESS (139 pasos), además de C1.944 run 44968525211 SUCCESS (137 pasos).

---

<!-- ID: F18-TASK02 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK02] Desarrollar el motor de validación documental y conciliación de tres vías
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Prevención de fraudes, sobreprecios y pagos indebidos a proveedores)
- **Componentes Afectados:** `backend/accounting-service/Code.gs` (`verifyThreeWayMatch`), `CuentasPorPagarGastos`.
- **Problema:** Las facturas se registran sin comparar los precios unitarios de la Orden de Compra ni las cantidades efectivamente ingresadas en la Recepción de Bodega.
- **Solución Propuesta:** Crear la función `verifyThreeWayMatch` que compare: 1) Ítems y precios en `OrdenesCompra`, 2) Cantidades conformes en `RecepcionesCompra`, y 3) Montos en la factura del proveedor. Si existe discrepancia de precio (> 0%) o cantidad no recibida, la factura se bloquea en estado `EnDisputa` o `RequiereAprobacionDiferencia`.
- **Criterios de Aceptación:** Ninguna factura de compra puede pasar a estado `Aprobada para Pago` si los precios o cantidades difieren de la orden y recepción sin una justificación autorizada.
- **Hallazgo de origen:** Brecha E.2; facturas sin conciliación entre orden, recepción y cobro.
- **Severidad:** Crítica. **Objetivo:** impedir aprobaciones de pago con diferencias no autorizadas.
- **Acción ejecutable:** implementar `verifyThreeWayMatch`; comparar partidas/precios de la orden, cantidades conformes recibidas y montos de factura; bloquear discrepancias para revisión autorizada.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `CuentasPorPagarGastos`, `OrdenesCompra`, `RecepcionesCompra`.
- **Dependencias/riesgos:** F18-Task01 y contratos de factura/recepción; riesgo de sobreprecio o pago por mercancía no recibida.
- **Alcance:** conciliación documental previa a aprobación; no sustituye autorización de pagos ni conciliación bancaria.
- **Criterios de aceptación:** ninguna factura con diferencia no justificada pasa a aprobada para pago; discrepancias quedan identificadas y sujetas a aprobación autorizada; coincidencias verificables permiten continuar el flujo.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Estado histórico anterior:** Completada en C1.945.
- **Estado:** Pendiente.
- **Evidencia de cierre:** recordAccountsPayableExpense registra facturas con snapshot de partidas, hash e idempotencia; verifyThreeWayMatch compara orden, recepciones conformes, proveedor, precios y montos y persiste EstadoConciliacion/DiferenciasJSON, bloqueando el pago ante discrepancias. Permisos, ámbito y lock revalidados; CI Department Scope run 44979718178 SUCCESS (138 pasos), incluidos contratos de cotización, recepción parcial, capitalización, expediente de compras, catálogo y sintaxis Apps Script.

---

<!-- ID: F18-TASK03 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK03] Construir la consola interactiva de compras y proveedores
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Crítica (Operatividad de la gestión de compras y eliminación de carga en Sheets)
- **Componentes Afectados:** `js/accounting.js` (`renderComprasModule`), `dashboard-contabilidad.html`.
- **Problema:** La pestaña `compras` es actualmente un texto estático sin controles interactivos.
- **Solución Propuesta:** Desarrollar en `js/accounting.js` la interfaz completa con subpestañas: Solicitudes de Compra, Cotizaciones, Órdenes de Compra, Recepciones de Mercancía y Directorio de Proveedores, con tablas dinámicas y modales de acción.
- **Criterios de Aceptación:** El encargado de compras y el contador pueden gestionar el ciclo completo de adquisición sin salir de la plataforma.
- **Hallazgo de origen:** Brecha E.3; pestaña de compras sin vistas operativas.
- **Severidad:** Crítica. **Objetivo:** permitir la gestión del ciclo de adquisición desde la plataforma.
- **Acción ejecutable:** sustituir la vista estática por submódulos de solicitudes, cotizaciones, órdenes, recepciones y proveedores, con tablas y modales conectados a operaciones autorizadas.
- **Archivos/módulos:** `js/accounting.js` (`renderComprasModule`), `dashboard-contabilidad.html`, servicios backend de contabilidad.
- **Dependencias/riesgos:** contratos backend, permisos por rol y tareas F18-Task01/02; riesgo de exponer operaciones sin autorización.
- **Alcance:** interfaz de gestión de compras; no duplicar reglas de negocio en el cliente.
- **Criterios de aceptación:** usuarios autorizados pueden consultar y ejecutar las operaciones habilitadas; errores y estados se reflejan desde respuestas backend; no se habilitan acciones fuera del rol.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** consola de compras conectada con submódulos de solicitudes, cotizaciones, órdenes, recepciones, conciliación documental, expediente 360° y proveedores. Se implementó carga de capacidades del servidor con cierre seguro ante error y protección contra respuestas asíncronas obsoletas; los controles de proveedor y las acciones dinámicas se muestran únicamente con permisos concedidos. Se agregó el modal de registro de factura vinculado a orden, partidas y recepciones, con clave idempotente; las discrepancias se envían al backend para persistirse bloqueadas, sin impedir que la UI registre diferencias para conciliación. Contrato de capacidades, carreras y fail-closed PASS; Department Scope run 44982602781 SUCCESS (139 pasos), Regional Formatting 44982602811 SUCCESS, UI Accessibility 44982602793 SUCCESS y Accounting Import Preflight 44982602789 SUCCESS.

---

<!-- ID: F18-TASK04 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK04] Generar órdenes de compra oficiales en PDF y ciclo de estados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Crítica (Formalización contractual y envío formal a proveedores)
- **Componentes Afectados:** `backend/accounting-service/Code.gs` (`generatePurchaseOrderPDF`), `OrdenesCompra`.
- **Problema:** Las órdenes solo existen como registros en la hoja de cálculo, sin documento descargable para enviar al proveedor.
- **Solución Propuesta:** Implementar `generatePurchaseOrderPDF` con membrete institucional, correlativo único, datos fiscales del proveedor, detalle de partidas, impuestos y firmas de autorización.

- **Hallazgo de origen:** backlog de la sección G, vinculado a formalización documental de órdenes; no se asigna una brecha E adicional no documentada.
- **Severidad:** Crítica. **Objetivo:** emitir un documento oficial, identificable y autorizable para el proveedor.
- **Acción ejecutable:** implementar `generatePurchaseOrderPDF` con membrete, correlativo único, datos fiscales, partidas, impuestos y firmas; vincular el documento al estado de la orden.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `OrdenesCompra`.
- **Dependencias/riesgos:** datos completos de proveedor/orden y flujo de autorizaciones; riesgo de emitir documentos inconsistentes o duplicados.
- **Alcance:** generación y trazabilidad del PDF; no sustituye aprobación multinivel.
- **Criterios de aceptación:** PDF descargable con los campos indicados, correlativo no duplicado y datos coincidentes con la orden autorizada.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** se implementó aprobación independiente de órdenes con bloqueo de autoaprobación y umbral multinivel (> L 50,000: Administrador/Director), revalidación de identidad/permisos/scope bajo lock y requisito de solicitud aprobada/adjudicada. La orden transita Borrador → Aprobada → Emitida → Confirmada → Recepción parcial/total. `generatePurchaseOrderPDF` crea PDF membretado con correlativo anual único, proveedor/RTN, partidas, descuentos, impuestos, transporte, total y firmas; persiste DriveFileId, SHA-256, fecha y usuario en `OrdenesCompra`. El archivo y carpeta quedan privados; descarga autenticada comprueba scope, actor, MIME, extensión, firma PDF y hash. Reintentos son idempotentes; rollback elimina el archivo si falla la persistencia. La UI ofrece aprobar, emitir, descargar y registrar confirmación con gating de capacidades.
- **Verificación:** Department Scope Contract run 44985337249 SUCCESS (140/140); Regional Formatting 44983281876 SUCCESS; UI Accessibility 44983281874 SUCCESS; Accounting Import Preflight 44984983035 SUCCESS; ACCOUNTING Transport Local 44984983036 SUCCESS; Identity Mapping/Transport Security 44984983052 SUCCESS; Hierarchical Configuration 44984983050 SUCCESS; Department Reference Consumers 44984983024 SUCCESS; Library Circulation Concurrency 44984983018 SUCCESS. Pruebas PDF, aprobación, idempotencia, privacidad, integridad, revocación de permisos/scope, cambio de actor, rollback y transiciones de estado ejecutadas en Node.js CI. No se ejecutó Apps Script/Drive real ni CLI local independiente.

---

<!-- ID: F19-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK14] Hacer atómica e idempotente la conciliación de inventario físico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-142, REQ-EXP-015, evidencia sobre `reconcilePhysicalCount`.
- **Severidad:** Crítica. **Objetivo:** impedir que un mismo conteo aplique dos veces el ajuste al Kardex.
- **Acción ejecutable:** exigir estado previo conciliable; adquirir lock; registrar identificador único de conciliación; aplicar ajuste por ubicación una sola vez y marcar conteo como conciliado en la misma operación lógica.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `reconcilePhysicalCount`, `InventariosConteosFisicos`, `InventariosKardex`.
- **Dependencias/riesgos:** conteos por ubicación, F19-Task01 y auditoría de movimientos; riesgo de duplicar ajustes o conciliar conteos ya cerrados.
- **Alcance:** ejecución única de conciliación; no modificar conteos históricos ya conciliados sin rectificación autorizada.
- **Criterios de aceptación:** solo estados permitidos concilian; reintento devuelve el resultado previo sin nuevo movimiento; dos operadores concurrentes no duplican ajuste; saldo coincide con conteo aprobado; evento trazable.
- **Prioridad:** P0 (asignada por severidad crítica de AUD-NG-142). **Estado:** Pendiente. **Tipo:** nueva tarea derivada de hallazgo posterior.
- **Evidencia de cierre:** pendiente; AUD-NG-142 documenta ausencia de lock y validación de estado previo.

---

<!-- ID: F20-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK02] Conectar y activar el módulo de Biblioteca en la navegación institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.2, B, E.2, F (PT-20-44) y G P0.
- **Severidad:** Crítica. **Objetivo:** hacer accesible el módulo bibliotecario desde el dashboard institucional.
- **Acción ejecutable:** agregar botón de Biblioteca en `dashboard-contabilidad.html` y conectar `tab === 'biblioteca'` con `renderBibliotecaModule(container)` en `window.switchTab`; comprobar acceso de roles bibliotecarios autorizados.
- **Archivos/módulos:** `dashboard-contabilidad.html`, `js/accounting.js`, navegación del dashboard y permisos.
- **Dependencias/riesgos:** F20-Task01, inicialización de UI y RBAC; riesgo de vista huérfana o acceso no autorizado.
- **Alcance:** navegación y activación de las cinco subpestañas; no duplicar la vista ya desarrollada.
- **Criterios de aceptación:** botón visible a roles autorizados; selección abre la vista correcta; las cinco subpestañas funcionan; navegación de retorno y permisos se mantienen; usuarios sin acceso no pueden invocar acciones.
- **Prioridad:** P0. **Estado:** Pendiente de revalidación.
- **Reconciliación:** TASK-024/F20-Task02 registra el plan de acción ejecutado, pero no un cierre/verificación explícito. Confirmar conexión real y no duplicar el código de vista existente.
- **Evidencia de cierre:** pendiente; no se certifica el cierre por la sola anotación del plan ejecutado.

---

<!-- ID: F21-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md -->
### [ ] [F21-TASK01] Control estricto de cupos y prevención de sobrecupo en rutas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, C.1.6/C.1.7, E/F21-07 y F21-31, G.1 y H P0.
- **Severidad:** Crítica. **Objetivo:** impedir asignaciones que excedan la capacidad oficial y colisiones de horario.
- **Acción ejecutable:** validar capacidad real del vehículo desde el catálogo maestro al crear/editar asignaciones; usar lock y revalidación atómica de cupos; bloquear duplicados por estudiante/ruta/período y colisiones horarias.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `assignStudentTransport`, `manageTransportRoute`, `TransporteVehiculos`, `TransporteAsignaciones`.
- **Dependencias/riesgos:** F21-Task05, rutas, turnos y asignaciones vigentes; riesgo crítico de sobrecupo físico.
- **Alcance:** cupos y disponibilidad; no aceptar capacidad ingresada libremente desde el cliente.
- **Criterios de aceptación:** capacidad proviene del vehículo activo; operaciones concurrentes no superan cupo; duplicados y colisiones se rechazan; cambios de capacidad revalidan asignaciones existentes.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-029/F21-Task01 registra ScriptLock, validación de cupos, duplicados y colisiones con códigos `TRANSPORT_CAPACITY_EXCEEDED`, `DUPLICATE_TRANSPORT_ASSIGNMENT` y `TRANSPORT_SCHEDULE_CONFLICT`. Se conserva la implementación histórica; no se reejecutaron pruebas en esta normalización.
- **Evidencia de cierre:** registro TASK-029 y resultados reportados de 207/207 pruebas; no reejecutados aquí.

---

<!-- ID: F23-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_23_MOTOR_INSTITUCIONAL_FLUJOS_TRABAJO.md -->
### [ ] [F23-TASK07] Integrar protocolo HMAC interservicio real con secretos rotables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F23-010, F23-025 y F23-029; TASK-048 y AUD-NG-083..086.
- **Severidad:** Crítica. **Objetivo:** autenticar cada llamada entre servicios, impedir replay y autorizar emisor/receptor/acción.
- **Acción ejecutable:** conectar `createInterServiceEnvelope` a llamadas salientes y `verifyInterServiceEnvelope` antes del dispatcher; usar secretos aleatorios por par de servicios con rotación/revocación; validar HMAC antes de reservar requestId; autorizar sourceService/acción; incluir versión y correlationId.
