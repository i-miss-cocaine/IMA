  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del sistema, endpoints de personal, contratos y permisos
- **Descripción del Alcance:**
  Incorporar una suite integral automatizada `runPhase16HumanResourcesRegressionSuite` que valide de manera continua los contratos, vacaciones del Art. 348, desvinculación en cascada, prevención de jerarquías circulares y seguridad ABAC de la Fase 16.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas por componentes:
     - Expedientes y contratos: creación, deduplicación, renovaciones y cálculo de días para vencer.
     - Estructura organizativa: departamentos, cargos y detección de grafos circulares en dependencias.
     - Roles internos y áreas académicas: asignación múltiple de áreas sin oferta lectiva y delimitación de coordinadores.
     - Onboarding y offboarding: checklist obligatorio y revocación en cascada de accesos/sesiones al desvincular.
     - Vacaciones y asistencia: cálculo de antigüedad por escala legal hondureña, proyección futura y deducción exacta.
     - Seguridad y ABAC: verificación de que roles no autorizados no puedan acceder a expedientes ajenos ni a diagnósticos médicos.
     - Concurrencia e integridad: pruebas de aprobación simultánea de permisos y llamadas repetidas con idempotencia.
  2. Reporte de resultados con desglose de pruebas ejecutadas, casos superados, fallos y tiempo de ejecución.
- **Criterios de Aceptación:**
  - La suite de regresión valida los contratos y reglas de la Fase 16 con el 100% de éxito en entorno controlado.
  - Las pruebas operan sobre datos aislados sin alterar los registros reales de empleados.
  - No se introduce ninguna regresión sobre las suites de pruebas de fases anteriores (Fases 9, 10, 11 y 15).
- **Estado:** [ ] Pendiente

---

# PENDIENTES - FASE 17: PLANILLAS, COMPENSACIONES Y OBLIGACIONES LABORALES

## TAREAS CRÍTICAS (P0 - SEVERIDAD MÁXIMA, CONDICIONES CONTRACTUALES, NOVEDADES Y RETENCIONES DE LEY)

---
---
### [TASK-369] [ ] [F17-Task13] Implementar una suite automatizada de pruebas de cálculo, integración y regresión de planillas
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección G y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media-alta (Aseguramiento de calidad, prevención de regresiones y precisión matemática salarial)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Suites de pruebas del sistema, endpoints de nómina, horas extras y contabilidad
- **Descripción del Alcance:**
  Incorporar una suite integral automatizada `runPhase17PayrollAndCompensationRegressionSuite` que valide de manera continua la exactitud matemática de las planillas, retenciones hondureñas, horas extras, amortización de préstamos y la integración contable.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas por áreas temáticas:
     - Salarios contractuales: salarios diferenciados por empleado, vigencias contractuales y proporcionalidad en ingresos/salidas intermedias.
     - Horas extras y novedades: recargos del Art. 330 (25% diurna, 50% nocturna), deducciones de tardanzas y permisos sin goce.
     - Deducciones de ley y aportes patronales: techos y alícuotas del IHSS (3.5% obrero / ~7.2% patronal), RAP (1.5% obrero / 1.5% patronal) e INFOP (1.0% patronal).
     - ISR progresivo: proyección anual, deducción médica de L 40,000.00 y aplicación de tramos del Art. 22 de la Ley del ISR.
     - Amortización de préstamos: deducción de cuota y actualización de saldo al cierre sin duplicaciones.
     - Décimo tercer y décimo cuarto mes: cálculo completo y proporcional con anticipos deducidos.
     - Integración contable: verificación de balance por partida doble en el asiento generado (`totalDebe === totalHaber`).
     - Boletas y autoservicio: generación de PDF y aislamiento estricto ABAC frente a accesos ajenos.
  2. Reporte de resultados con desglose de pruebas ejecutadas, métricas de cobertura y prevención de regresiones en las Fases 9, 10, 11, 15 y 16.
- **Criterios de Aceptación:**
  - La suite de regresión valida los cálculos de planilla con 100% de éxito en entorno controlado.
  - Se ejecutan pruebas de estrés con salarios extremos y empleados con múltiples novedades sin desbordamientos aritméticos.
  - Las pruebas operan sobre datos aislados sin alterar las planillas reales de producción.
  - La suite no produce regresiones en las 53 pruebas previas verificadas del sistema.
- **Estado:** [ ] Pendiente

---

# PENDIENTES - FASE 18: COMPRAS, PROVEEDORES Y CONTRATACIÓN DE SERVICIOS

## TAREAS CRÍTICAS (P0 - SEVERIDAD MÁXIMA, RECEPCIONES PARCIALES, THREE-WAY MATCHING, INTERFAZ Y COMPROMISOS)

---
---
### [TASK-370] [ ] [F18-Task11] Implementar seguimiento de entregas y alertas de retrasos
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.3) y Sección G (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Seguimiento operativo, cumplimiento de proveedores y gestión de alertas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `OrdenesCompra`
  - `RecepcionesCompra`
  - `backend/user-service/Code.gs` (servicio de notificaciones)
- **Dependencias Expuestas:** `OrdenesCompra`, `RecepcionesCompra`, `sendMultiChannelNotification`, `F18-Task01`
- **Descripción del Alcance:**
  El sistema no alerta automáticamente cuando la fecha estimada de entrega de una orden de compra ha vencido y todavía existen cantidades pendientes de recibir en bodega.
  Requerimientos Funcionales Detallados:
  1. Monitoreo de plazos y detección de demoras:
     - Comparar diariamente `fechaEntregaEstimada` de las órdenes en estado `Emitida`, `EnviadaProveedor` o `RecibidaParcial` contra la fecha actual.
     - Identificar órdenes con entrega vencida que mantengan cantidades pendientes de recibir.
     - Calcular los días de retraso acumulados por orden y por partida.
  2. Alertas y gestión de incidencias:
     - Disparar alertas automáticas al encargado de compras y al solicitante departamental.
     - Permitir registrar observaciones o compromisos de entrega reprogramados informados por el proveedor, conservando el historial de fechas anteriores.
     - Evitar notificaciones duplicadas por la misma incidencia de retraso mediante clave de deduplicación.
- **Criterios de Aceptación:**
  - Una orden con fecha de entrega superada y saldo pendiente genera una alerta visible en el panel de compras.
  - Las órdenes parcialmente recibidas mantienen la alerta de entrega demorada sobre los artículos faltantes.
  - Al completarse la recepción total, la alerta se desactiva automáticamente.
  - Las reprogramaciones de fecha de entrega conservan la fecha original para medir el índice de puntualidad.
- **Estado:** [ ] Pendiente

---
---
### [TASK-371] [ ] [F18-Task12] Implementar control de consumo y disponibilidad de contratos marco
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.1) y Sección G (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Gestión de suministros recurrentes y control de topes contractuales)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`manageSupplierContract`, `getSupplierContractAlerts`)
  - `ContratosProveedores`
  - `OrdenesCompra`
- **Dependencias Expuestas:** `ContratosProveedores`, `OrdenesCompra`, `F18-Task07`
- **Descripción del Alcance:**
  Existe gestión básica de contratos de proveedores y alertas de vencimiento, pero no se controla cuánto se ha consumido de un contrato marco de suministro recurrente (ej. papelería, internet, mantenimiento de fotocopiadoras, combustible) ni cuánto saldo disponible permanece.
  Requerimientos Funcionales Detallados:
  1. Contratos marco con límite económico y cantidades:
     - Permitir registrar contratos marco con proveedor, vigencia, importe máximo autorizado y condiciones comerciales pactadas.
     - Vincular las órdenes de compra emitidas con el contrato marco correspondiente.
     - Calcular en tiempo real: monto total contratado, monto consumido acumulado por órdenes emitidas y saldo disponible restante del contrato.
  2. Control de topes y alertas:
     - Bloquear o advertir la emisión de órdenes de compra que excedan el límite económico disponible del contrato.
     - Alertas preventivas al alcanzar el 80% y 95% del consumo del contrato marco.
     - La cancelación de órdenes de compra restituye el saldo disponible del contrato de forma automática.
- **Criterios de Aceptación:**
  - Asociar múltiples órdenes de compra a un contrato marco acumula correctamente el consumo económico.
  - Se genera una advertencia o restricción si una orden supera el saldo disponible del contrato marco.
  - Cancelar una orden de compra libera el monto comprometido en el contrato marco.
  - El panel de contratos permite consultar el saldo disponible y el historial de compras de cada acuerdo.
- **Estado:** [ ] Pendiente

---
---
### [TASK-372] [ ] [F18-Task13] Implementar sugerencias de compra basadas en existencias y niveles mínimos
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.4) y Sección G (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Continuidad operativa, abastecimiento oportuno y prevención de quiebres de stock)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`createPurchaseRequest`)
  - `InventariosKardex`
  - `SolicitudesCompra`
- **Dependencias Expuestas:** `InventariosKardex`, `SolicitudesCompra`, Módulo de Inventario
- **Descripción del Alcance:**
  El inventario registra movimientos en `InventariosKardex`, pero no genera sugerencias de compra automáticas cuando las existencias de materiales caen por debajo del stock mínimo institucional.
  Requerimientos Funcionales Detallados:
  1. Motor de sugerencias de reposición de inventario:
     - Monitorear las existencias disponibles por artículo y almacén contrastándolas con el `stockMinimo` configurado.
     - Considerar cantidades en tránsito (órdenes de compra emitidas pendientes de recibir) para no sobrecomprar.
     - Calcular la cantidad sugerida de compra: `cantidadSugerida = stockMaximo - stockDisponible - stockEnTransito`.
  2. Generación asistida de solicitudes:
     - Presentar bandeja de sugerencias de reposición agrupadas por categoría o proveedor habitual.
     - Permitir convertir una sugerencia en solicitud de compra interna (`createPurchaseRequest`) con un solo clic, sin generar órdenes de compra directas sin previa aprobación.
     - Evitar generar sugerencias duplicadas para artículos que ya cuenten con una solicitud de compra en trámite.
- **Criterios de Aceptación:**
  - Una salida de inventario que reduzca el stock por debajo del mínimo genera la sugerencia de reposición.
  - El cálculo considera los pedidos en tránsito pendientes de entrega evitando compras redundantes.
  - La sugerencia puede convertirse en solicitud de compra interna conservando la justificación de stock crítico.
  - El proceso respeta la aprobación de compras y no genera órdenes emitidas automáticamente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-373] [ ] [F18-Task14] Implementar evaluación histórica del desempeño de proveedores
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección B (B.1) y Sección G (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Calidad en las adquisiciones, scoring de proveedores y evaluación de servicio)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `ProveedoresActivos`
  - `RecepcionesCompra`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `ProveedoresActivos`, `RecepcionesCompra`, `F18-Task09`
- **Descripción del Alcance:**
  El catálogo de proveedores no cuenta con un historial estructurado de calidad, puntualidad y cumplimiento. La selección de ofertas se realiza sin métricas históricas de desempeño del proveedor.
  Requerimientos Funcionales Detallados:
  1. Registro de evaluaciones de servicio y producto:
     - Registrar evaluaciones vinculadas a compras y recepciones reales en una escala de 1 a 5 estrellas.
     - Criterios evaluables: puntualidad en la entrega, calidad del producto entregado, cumplimiento de especificaciones técnicas, atención a reclamaciones y cumplimiento de condiciones comerciales.
     - Registrar observaciones, incidencias, devoluciones y usuario evaluador.
  2. Scoring e integración con cotizaciones:
     - Calcular el índice promedio de desempeño del proveedor (Score de Proveedor).
     - Mostrar el score histórico del proveedor en la matriz comparativa de cotizaciones (`F18-Task05`) como criterio de apoyo en la adjudicación.
     - Identificar proveedores con calificaciones deficientes recurrentes para someterlos a revisión o suspensión.
- **Criterios de Aceptación:**
  - Se puede registrar la evaluación de desempeño al confirmar una recepción de compras.
  - El perfil del proveedor muestra su calificación promedio histórica y el total de evaluaciones recibidas.
  - El score del proveedor es visible al comparar cotizaciones para respaldar la decisión de adjudicación.
  - Solo los roles autorizados de compras y almacén pueden registrar evaluaciones de proveedores.
- **Estado:** [ ] Pendiente

---
---
### [TASK-374] [ ] [F18-Task15] Incorporar un procedimiento formal para compras urgentes y excepcionales
- **Origen del Hallazgo:** `AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` / Sección G y Sección H (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Gestión de emergencias institucionales, trazabilidad de excepciones y control financiero)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`createPurchaseRequest`, `createPurchaseOrder`)
  - `SolicitudesCompra`
  - `OrdenesCompra`
- **Dependencias Expuestas:** `SolicitudesCompra`, `OrdenesCompra`, Flujos de aprobación directiva
- **Descripción del Alcance:**
  Las solicitudes actuales no contemplan una clasificación para compras de emergencia o imprevistos graves (ej. reparación urgente de bomba de agua, falla de servidores centrales), obligando a eludir los controles del sistema o a realizar compras no documentadas.
  Requerimientos Funcionales Detallados:
  1. Clasificación formal de compra urgente:
     - Incorporar bandera de tipo de compra: `Ordinaria` o `Urgente / Emergencia`.
     - Exigir justificación detallada de la urgencia y el impacto institucional de no ejecutar la compra de inmediato.
     - Flujo de aprobación expedito: enrutar directamente a la Dirección General para autorización de vía rápida.
  2. Regularización y control:
     - Permitir emitir la orden de compra con una sola cotización justificada cuando la urgencia lo amerite.
     - Exigir regularización documental posterior (carga de facturas, actas y fotos) sin eludir la verificación Three-Way Matching ni los controles presupuestarios.
     - Emitir registro de auditoría `EMERGENCY_PURCHASE_AUTHORIZED`.
- **Criterios de Aceptación:**
  - Una solicitud marcada como urgente exige obligatoriamente justificación y descripción de impacto.
  - Se enruta de inmediato a aprobación directiva con notificación prioritaria.
  - La excepción de cotización múltiple queda asentada formalmente con la firma del autorizador.
  - La compra urgente mantiene intactos los controles de recepción física y conciliación contable.
- **Estado:** [ ] Pendiente

---
---
### [TASK-375] [ ] [F18-Task16] Desarrollar reportes consolidados de compras, compromisos y cuentas por pagar
