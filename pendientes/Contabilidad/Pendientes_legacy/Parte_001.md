# Backlog consolidado — Contabilidad

**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: F11-TASK02 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->

> **Ciclo 3:** requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` aplicable a cada tarea de este backlog. Los estados vigentes se actualizan conforme a la implementación y verificación; la evidencia histórica se conserva.
### [ ] [F11-TASK02] Asegurar la integridad de los asientos contables y las autorizaciones multinivel
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Garantizar la integridad de los registros contables y el flujo de autorizaciones financieras
- **Hallazgo de origen:** sección 4.C.1 (partida doble declarada completa) y sección 5.8-9 (riesgo P0 de integridad contable y autorizaciones financieras).
- **Severidad:** Crítica. **Objetivo:** garantizar que los asientos estén equilibrados y que las operaciones financieras sensibles respeten las autorizaciones requeridas.
- **Acción ejecutable:** verificar validaciones de débito/crédito, atomicidad del registro, segregación de funciones, niveles de aprobación, rechazo de operaciones incompletas y trazabilidad de cada decisión; corregir las brechas demostradas.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `AsientosContables`, `ApprovalWorkflows` o el flujo financiero equivalente documentado.
- **Dependencias/riesgos:** catálogo contable, identidad/roles, concurrencia y persistencia transaccional; riesgo de asientos desbalanceados o autorizaciones indebidas.
- **Alcance:** integridad del asiento y autorización multinivel; no modificar el historial de pagos/recibos sin migración y respaldo verificables.
- **Criterios de aceptación:** se rechazan asientos no balanceados; no hay escrituras parciales ante error; cada aprobación corresponde a un rol autorizado y queda trazada; pruebas de concurrencia y rechazo cubren los casos críticos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** C1.951; `recordAccountingJournalEntry` exige identidad/permiso dinámico, revalida actor bajo ScriptLock y fuerza `CreadoPor` verificado; el núcleo valida cuentas activas del `PlanCuentas`, partidas individuales, equilibrio exacto a centavos, idempotencia y rollback de escritura. Lecturas del libro protegidas. `approvePurchaseOrder` queda expuesto por router, segregado por rol/umbral, exige justificación y persiste aprobador/fecha/motivo/rol atómicamente. Contratos Node.js 24 y sintaxis Apps Script: Department Scope run 44991489881 SUCCESS.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área IV (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad contable, prevención de fraude)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** AsientosContables, OrdenesCompra, ComprobantesEgresos
- **Descripción del Alcance:**
  Asegurar el principio de partida doble, validar el equilibrio entre débitos y créditos en cada asiento contable e implementar autorizaciones financieras multinivel según límites de monto antes de la afectación presupuestaria.
- **Criterios de Aceptación:**
  - Todo asiento desequilibrado es rechazado y las compras mayores al umbral requieren aprobación formal de Dirección.
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 234-248; clave F11-Task13; asignación única: Contabilidad -->

---

<!-- ID: F17-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK03] Calcular aportaciones patronales legales (IHSS, RAP e INFOP) y contabilizarlas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Costos laborales institucionales y cumplimiento con la seguridad social)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `PlanillasNomenclatura`, `AsientosContables`.
- **Problema:** Solo se calculan las retenciones obreras (3.5% IHSS y 1.5% RAP), omitiendo el costo patronal obligatorio: IHSS Patronal (~7.2%), RAP Patronal (1.5%) e INFOP (1.0%).
- **Solución Propuesta:** Calcular los aportes patronales sobre las bases legales vigentes e incorporarlos en el asiento contable de planilla como pasivos por pagar y gastos operativos sin deducirlos del salario neto del trabajador.
- **Hallazgo de origen:** secciones C, E.3, F.1/G y H.2 (P0); subcapacidad F17-13 de D.
- **Severidad:** Crítica. **Objetivo:** reflejar el costo patronal real y sus obligaciones por pagar sin reducir el salario neto del trabajador.
- **Acción ejecutable:** calcular IHSS patronal, RAP patronal e INFOP sobre las bases y parámetros oficiales vigentes para el período; separar aportes del trabajador y del patrono; versionar parámetros fiscales por vigencia; incorporar gastos y pasivos patronales al asiento contable y a los reportes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `updatePayrollPeriodStatus`, `getPayrollPeriodSummary`, `PoliticasFiscales`, `PlanillasNomenclatura`, `AsientosContables`, `recordAccountingJournalEntry`.
- **Dependencias/riesgos:** parámetros oficiales por ejercicio, bases de cotización, cuentas contables y períodos cerrados; riesgo de subestimar obligaciones y costo institucional.
- **Alcance:** aportes patronales ordinarios de planilla; no deducirlos del salario neto ni asumir tasas históricas como vigentes sin verificación oficial.
- **Criterios de aceptación:** parámetros versionados y efectivos por período; importes separados de deducciones obreras; asiento balanceado con cuentas diferenciadas de gasto/pasivo patronal; resumen muestra costo laboral total; auditoría reproduce cálculos.
- **Prioridad:** P0. **Estado:** Pendiente (reapertura/ampliación).
- **Reconciliación:** TASK-009/F17-Task03 fue declarada completada el 2026-11-02. AUD-NG-022 detecta parámetros hardcodeados sin vigencia y falta de evidencia del asiento patronal en el flujo inspeccionado; AUD-NG-141 advierte que los parámetros legales usados quedaron desactualizados. Ampliar TASK-009 con ambos hallazgos y verificar tasas oficiales vigentes antes de cerrar.
- **Evidencia de cierre:** pendiente para versionado normativo, contabilización verificable y reconciliación de AUD-NG-022/AUD-NG-141.

---

<!-- ID: F17-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK04] Implementar la tabla progresiva oficial del ISR para personas naturales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Cumplimiento tributario con el SAR)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `PoliticasFiscales`.
- **Problema:** El ISR aplica un 15% fijo sobre el excedente de L 20,000.00 en lugar de aplicar la tabla progresiva anual del Art. 22 de la Ley del ISR de Honduras.
- **Solución Propuesta:** Implementar el algoritmo de proyección anual de sueldos con deducción médica automática de L 40,000.00 y aplicación de tramos gravables progresivos (Exento, 15%, 20%, 25%), dividiendo la retención anual estimada entre los meses restantes del año fiscal.
- **Hallazgo de origen:** secciones C, E.3, F.1/G y H.2 (P0); subcapacidad F17-04 de D.
- **Severidad:** Crítica. **Objetivo:** calcular la retención anualizada conforme a la normativa fiscal vigente y al historial real de ingresos/retenciones del empleado.
- **Acción ejecutable:** parametrizar tramos, deducciones y vigencias fiscales por ejercicio; proyectar ingresos según los meses restantes, deducir conceptos permitidos, consultar retenciones acumuladas y calcular el saldo anual pendiente para distribuirlo en los períodos restantes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `configureFiscalPolicy`, `getFiscalPolicies`, `PoliticasFiscales`, `PlanillasNomenclatura` e historial de retenciones ISR.
- **Dependencias/riesgos:** tabla oficial SAR por ejercicio, contratos, ingresos variables, IHSS/RAP, retenciones previas y cambios de salario; riesgo de retención insuficiente/excesiva o parámetros fiscales obsoletos.
- **Alcance:** retención ISR de planillas ordinarias; no fijar permanentemente umbrales o deducciones médicas en código.
- **Criterios de aceptación:** tramos y deducciones configurables/versionados; cálculo considera ingresos proyectados, meses restantes y retenciones previas; cambios de salario recalculan saldo anual; cada período conserva la versión fiscal aplicada; resultados conciliables.
- **Prioridad:** P0. **Estado:** Pendiente (reapertura/ampliación).
- **Reconciliación:** TASK-010/F17-Task04 fue declarada completada el 2026-11-02. AUD-NG-021 detecta que el cálculo divide el impuesto anual entre 12 y no descuenta retenciones previas ni proyecta según los meses restantes; AUD-NG-141 registra parámetros fiscales desactualizados. Ampliar TASK-010 con estos hallazgos; no duplicar el motor progresivo inicial.
- **Evidencia de cierre:** pendiente para el recálculo anual dinámico, retenciones previas y parámetros oficiales vigentes.

---

<!-- ID: F17-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK05] Desarrollar el motor de liquidación del Décimo Tercer Mes y Décimo Cuarto Mes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Beneficios laborales obligatorios en Honduras)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `PlanillasNomenclatura`.
- **Problema:** No existe capacidad para procesar planillas extraordinarias de 13º mes (diciembre) y 14º mes de compensación social (junio Decreto 135-94).
- **Solución Propuesta:** Crear la función `calculateExtraordinaryPayrollPeriod` que calcule el salario ordinario completo o proporcional a los meses trabajados durante el período fiscal de acumulación.

- **Hallazgo de origen:** secciones C, E.4, G (P0) y H.2; subcapacidad F17-14 de D.
- **Severidad:** Crítica. **Objetivo:** calcular y procesar beneficios extraordinarios completos o proporcionales, con tratamiento contable y documental correcto.
- **Acción ejecutable:** completar `calculateExtraordinaryPayroll` considerando todos los contratos y cambios salariales vigentes durante cada período de acumulación; calcular salario ordinario/promedio según corresponda; generar boleta individual real y asiento contable en cuentas diferenciadas; impedir que el ciclo genérico aplique aportaciones patronales ordinarias a filas extraordinarias cuando no correspondan.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculateExtraordinaryPayroll`, `updatePayrollPeriodStatus`, `generatePayrollReceiptPDF`, `ContratosLaborales`, `PlanillasNomenclatura`, `AnticiposPrestamosEmpleado`, `BoletasPago`, `AsientosContables`.
- **Dependencias/riesgos:** períodos legales de acumulación, historial contractual, anticipos de beneficios, impuestos/exenciones y cuentas contables; riesgo de cálculo erróneo, doble pago o asiento incorrecto.
- **Alcance:** planillas extraordinarias 13º/14º; no usar sin validación el contrato más reciente para todo el período ni reutilizar sin ajustes el ciclo ordinario.
- **Criterios de aceptación:** cálculo por intervalos contractuales; proporcionalidad reproducible; anticipos deducidos una sola vez; aportes/retenciones aplicados conforme a la política legal vigente; boleta PDF realmente generada y vinculada al planillaId; asiento diferenciado balanceado; no se activan fallbacks patronales ordinarios.
- **Prioridad:** P0. **Estado:** Pendiente (reapertura/ampliación).
- **Reconciliación:** TASK-011/F17-Task05 fue declarada completada el 2026-11-02, pero AUD-NG-028 documenta selección del último contrato sin vigencia por intervalos, falta de boleta/archivo PDF real, asiento genérico y posible aplicación indebida de aportaciones patronales por fallback en `updatePayrollPeriodStatus`. Ampliar TASK-011 con AUD-NG-028; no duplicar la función inicial.
- **Evidencia de cierre:** pendiente para todos los defectos concretos de AUD-NG-028.

---

<!-- ID: F18-TASK01 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK01] Implementar el control de recepciones parciales, entregas escalonadas y saldos pendientes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Crítica (Integridad en la recepción física de compras y control de inventario)
- **Componentes Afectados:** `backend/accounting-service/Code.gs` (`recordPurchaseReceipt`), `OrdenesCompra`, `RecepcionesCompra`.
- **Problema:** Al registrar la primera recepción, la orden se marca incondicionalmente como `RecibidaTotal`, impidiendo recepciones posteriores de los artículos faltantes.
- **Solución Propuesta:** Calcular la suma de cantidades recibidas por partida vs cantidades autorizadas en la orden. Si quedan ítems pendientes, establecer el estado de la orden en `RecibidaParcial` y registrar las cantidades pendientes de recibir.
- **Criterios de Aceptación:** Se pueden registrar múltiples recepciones sobre una misma orden de compra hasta completar el 100% de los artículos; solo al completar todas las partidas la orden pasa a `RecibidaTotal`.
- **Hallazgo de origen:** Brecha E.1; cierre prematuro de órdenes como `RecibidaTotal` sin conciliar cantidades.
- **Severidad:** Crítica. **Objetivo:** conservar la integridad de cantidades autorizadas, recibidas y pendientes.
- **Acción ejecutable:** acumular recepciones por partida; comparar contra cantidades autorizadas; mantener `RecibidaParcial` mientras existan saldos y cerrar solo al completar todas las partidas.
- **Archivos/módulos:** `backend/accounting-service/Code.gs` (`recordPurchaseReceipt`), `OrdenesCompra`, `RecepcionesCompra`.
- **Dependencias/riesgos:** consistencia transaccional de recepciones e inventario; riesgo de pérdida de saldos o cierre prematuro.
- **Alcance:** recepción parcial y cálculo de saldo por partida; no incluye conciliación de facturas (F18-Task02).
- **Criterios de aceptación:** permitir varias recepciones por orden; no superar cantidades autorizadas; saldo pendiente correcto; estado total únicamente al completar el 100%.
- **Prioridad:** P0. **Estado:** Pendiente.
