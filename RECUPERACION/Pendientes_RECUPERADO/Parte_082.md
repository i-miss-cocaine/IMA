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

---
---
### [TASK-466] [ ] [F19-Task16] Gestión presupuestaria y análisis de costos de suministros y mantenimiento por departamento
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

---
---
### [TASK-467] [ ] [F19-Task17] Optimización del ciclo de requisiciones internas y distribución de materiales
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

---
---
### [TASK-468] [ ] [F19-Task18] Optimización del inventario físico y conciliaciones periódicas por ubicación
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

---
---
### [TASK-469] [ ] [F19-Task19] Gestión integral de bajas patrimoniales, disposición y recuperación de valor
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

## TAREAS DE ASEGURAMIENTO Y CALIDAD (P0 - SUITE INTEGRAL DE REGRESIÓN DE INVENTARIO Y PATRIMONIO)

---
---
### [TASK-470] P3 — PRIORIDAD BAJA

---
### [TASK-471] [F23-Task25] [P3] [Consultas y Trazabilidad - Optimización de Consultas y Visualización del Historial de Procesos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `RevisionesDecisionesTramite`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-003, F23-020.
- **Problema Detectado:**
  El historial está completo y verificado, pero necesita optimización para consultas extensas y expedientes con numerosos eventos.
- **Requisitos Funcionales:**
  1. Implementar paginación en la consulta de historial de trámites (`getWorkflowHistory`).
  2. Permitir filtrar el historial por etapa, revisor, rango de fechas y tipo de decisión.
  3. Consultar y reconstruir el historial completo de un trámite distribuido entre múltiples particiones.
  4. Presentar con claridad decisiones, fechas, firmas y observaciones registradas.
  5. Separar observaciones públicas (visibles al solicitante) de observaciones internas reservadas.
  6. Permitir localizar el evento de auditoría original a partir de una tarea en la bandeja unificada.
  7. Mantener estricto orden cronológico en la línea de tiempo.
  8. Evitar consultas innecesarias a hojas de cálculo secundarias si no hay eventos registrados.
- **Criterios de Aceptación:**
  - [ ] Consultar expedientes con historiales extensos (> 50 eventos) y verificar paginación fluida.
  - [ ] Aplicar filtros combinados y verificar exactitud de los eventos devueltos.
  - [ ] Comprobar el orden cronológico estricto de las transiciones.
  - [ ] Verificar que los solicitantes no pueden visualizar observaciones internas marcadas como confidenciales.
  - [ ] Comprobar que la paginación no omite ni duplica eventos históricos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-472] [F23-Task26] [P3] [Firmas Institucionales - Optimización de Firmas y Conformidades dentro de los Procesos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FirmasConformidades`, `F23-Task06`, `F23-Task24`.
- **Capacidades Relacionadas:** F23-017.
- **Estado de Partida:** Completa y verificada. No requiere reconstrucción.
- **Requisitos Funcionales:**
  1. Conservar el mecanismo existente de registro de firmas y conformidades en `FirmasConformidades`.
  2. Mantener la vinculación estrecha entre firma, documento emitido, usuario firmante, proceso y etapa del workflow.
  3. Preservar los mecanismos de integridad criptográfica existentes (cálculo y validación de hash SHA-256).
  4. Permitir consultar y previsualizar las conformidades firmadas directamente desde el historial del proceso.
  5. Mejorar la presentación visual del estado de firma en la interfaz institucional.
  6. Diferenciar claramente los estados: `Pendiente de Firma`, `Firmado`, `Rechazado`, `Firma Inválida / Revocada`.
  7. Evitar registrar dos veces la misma conformidad sobre una etapa resuelta.
  8. Mantener inalterables las firmas históricas aunque el flujo cambie de versión o estructura.
- **Criterios de Aceptación:**
  - [ ] Firmar digitalmente una etapa de workflow de prueba.
  - [ ] Consultar la conformidad y verificar su vinculación con el documento y la decisión.
  - [ ] Intentar firmar dos veces la misma etapa y comprobar que se bloquea la duplicación.
  - [ ] Publicar una nueva versión del flujo y comprobar que las firmas de instancias previas permanecen válidas.
  - [ ] Verificar que la verificación criptográfica confirma la autenticidad de la firma registrada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-473] [F23-Task27] [P3] [Calidad y Testing - Ampliación de Pruebas Automatizadas de Integración y Regresión]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas implementadas de la Fase 23 (`F23-Task01` a `F23-Task26`).
- **Capacidades Relacionadas:** F23-032 y todas las subcapacidades de la Fase 23.
- **Problema Detectado:**
  La suite de pruebas existente está implementada parcialmente y no cubre suficientemente los escenarios de concurrencia, multicuenta, recuperación y ejecución distribuida.
- **Requisitos Funcionales:**
  1. Ampliar las pruebas automatizadas de definiciones, validación estructural y transiciones de flujos.
  2. Validar exhaustivamente permisos y roles RBAC/ABAC sobre cada etapa.
  3. Ejecutar pruebas de estrés con decisiones simultáneas concurrentes para validar `LockService`.
  4. Probar escenarios de solicitudes duplicadas para verificar el motor de idempotencia.
  5. Probar procesos paralelos con compuertas de bifurcación y convergencia AND/OR.
  6. Validar condiciones de enrutamiento basadas en reglas de negocio y montos.
  7. Probar temporizadores, vencimientos de SLA y escalamiento jerárquico automático.
  8. Probar delegaciones temporales de aprobación por ausencia.
  9. Probar comunicación autenticada entre microservicios de diferentes cuentas mediante HMAC.
  10. Probar revocación de credenciales y aislamiento de servicios no autorizados.
  11. Probar simulación de servicios caídos o desconectados.
  12. Validar colas de reintentos con retroceso exponencial.
  13. Probar recuperación y reanudación de trabajos extensos interrumpidos.
  14. Verificar la integridad de la cadena criptográfica de hash en el historial de auditoría.
