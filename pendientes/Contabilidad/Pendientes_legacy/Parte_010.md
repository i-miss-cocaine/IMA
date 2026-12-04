- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Finanzas estudiantiles)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** BecasDescuentos, CuentasPorCobrar
- **Descripción del Alcance:**
  Aplicar reglas automáticas de becas y descuentos aprobados sobre los cobros periódicos de colegiatura en los estados de cuenta de los estudiantes.
- **Criterios de Aceptación:**
  - La mensualidad refleja de forma transparente el arancel base, el descuento/beca aplicado y el saldo neto a pagar.
- **Estado:** Pendiente

---

<!-- ID: F17-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK07] Crear catálogo dinámico de conceptos salariales, bonificaciones y deducciones voluntarias
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Flexibilidad administrativa)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`.
- **Solución Propuesta:** Crear la hoja `CatalogoConceptosPlanilla` permitiendo definir bonificaciones fijas/variables y deducciones voluntarias con código contable y tratamiento tributario.
- **Hallazgo de origen:** secciones B.2, F.1 y tabla D/F17-03; backlog G.2.
- **Severidad:** Alta. **Objetivo:** administrar conceptos de remuneración y deducción sin fijarlos como columnas rígidas.
- **Acción ejecutable:** crear `CatalogoConceptosPlanilla` con código, nombre, tipo, fórmula/base, recurrencia, vigencia, tratamiento tributario, cuenta contable, obligatoriedad y estado; permitir configuración autorizada de bonificaciones y deducciones voluntarias.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`, `PlanillasNomenclatura`, nueva hoja `CatalogoConceptosPlanilla`.
- **Dependencias/riesgos:** políticas fiscales, catálogo contable, roles RR. HH./contabilidad e historial de períodos; riesgo de conceptos mal clasificados o aplicados retroactivamente.
- **Alcance:** parametrización de conceptos de planilla; no permitir que la UI altere fórmulas legales protegidas sin autorización y versionado.
- **Criterios de aceptación:** conceptos configurables con código único y vigencia; tratamiento contable/fiscal explícito; conceptos aplicados quedan versionados por período; cambios no alteran planillas cerradas; permisos y auditoría activos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe indica que los conceptos continúan fijados en columnas de la hoja.

---

<!-- ID: F18-TASK05 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK05] Implementar matriz comparativa de cotizaciones y adjudicación por partidas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Alta (Optimización de costos y transparencia en adjudicaciones)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `js/accounting.js`, `CotizacionesCompra`.
- **Solución Propuesta:** Vista comparativa que evalúe simultáneamente hasta 5 cotizaciones por precio unitario, plazo, impuestos y condiciones, permitiendo adjudicar partidas a diferentes proveedores.
- **Hallazgo de origen:** sección G, recomendación de transparencia y comparación de cotizaciones.
- **Severidad:** Alta. **Objetivo:** permitir comparar ofertas bajo criterios homogéneos y justificar adjudicaciones.
- **Acción ejecutable:** comparar hasta cinco cotizaciones por precio unitario, plazo, impuestos y condiciones; permitir adjudicación por partida y conservar el resultado.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `js/accounting.js`, `CotizacionesCompra`.
- **Dependencias/riesgos:** cotizaciones vinculadas a una misma solicitud y permisos de adjudicación; riesgo de comparar ofertas no equivalentes.
- **Alcance:** comparación y adjudicación; no reemplaza aprobación de la orden.
- **Criterios de aceptación:** ofertas comparables aparecen lado a lado; criterios y adjudicación por partida quedan trazables; solo roles autorizados adjudican.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** `tests/security/accounting-purchase-quotation-adjudication.test.js` ejecutado en Node.js 24 mediante GitHub Actions; Department Scope Contract run `44986422407` SUCCESS en HEAD `51f57f063eeff551bc8cafe919577c034573e451`. El contrato cubre límite de cinco cotizaciones, comparación por partida, ofertas parciales/vencidas, adjudicación dividida, justificación, ofertas descartadas, snapshot inmutable, idempotencia, RBAC, sobreasignación, rollback y contención del lock. UI verificada en `js/accounting.js`: registro detallado y matriz lado a lado con plazo/condiciones, selección por partida/cantidad y emisión de acta/órdenes.

---

<!-- ID: F18-TASK06 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK06] Completar gestión de cuentas por pagar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Alta (Tesorería institucional y control de flujo de caja)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `CuentasPorPagarGastos`.
- **Solución Propuesta:** Permitir registrar abonos parciales a facturas de proveedores, registrar notas de crédito por devoluciones y consultar la cartera por fecha de vencimiento.
- **Hallazgo de origen:** Brecha E.4; ausencia de abonos parciales, programación por vencimiento y notas de crédito.
- **Severidad:** Alta. **Objetivo:** controlar saldos, vencimientos y ajustes de obligaciones con proveedores.
- **Acción ejecutable:** registrar abonos parciales, notas de crédito por devoluciones y consultas de cartera por vencimiento, manteniendo saldo y trazabilidad.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `CuentasPorPagarGastos`.
- **Dependencias/riesgos:** facturas conciliadas (F18-Task02), permisos financieros y consistencia de saldos; riesgo de pagos duplicados o flujo de caja incorrecto.
- **Alcance:** ciclo de cuentas por pagar; no incluye conciliación bancaria.
- **Criterios de aceptación:** abonos reducen saldo sin excederlo; notas de crédito se aplican una sola vez; vencimientos y saldos pendientes se consultan correctamente.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** MovimientosCuentasPorPagar conserva pagos y notas de crédito con referencia, actor, fecha, hash e idempotencia; recordAccountsPayablePayment y recordAccountsPayableCreditNote validan aprobación/conciliación, saldo y duplicados; approveAccountsPayableInvoice registra aprobación autorizada y motivo; getAccountsPayablePortfolio consulta vencimientos, saldos y movimientos con filtro por fecha y ámbito. Migración append-only agrega metadatos de aprobación. Contratos Node 24, UI, expediente, ayuda de fechas y sintaxis pasan en Department Scope run 44990212024 SUCCESS. CLI local independiente y Apps Script/Sheets reales: NOT RUN.

---

<!-- ID: F18-TASK07 | Fuentes: AUDITORIAS/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md -->
### [ ] [F18-TASK07] Registrar compromisos presupuestarios al emitir órdenes de compra
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Severidad:** Alta (Control presupuestario preventivo)
- **Componentes Afectados:** `backend/accounting-service/Code.gs` (`checkBudgetAvailability`), `PresupuestosInstitucionales`.
- **Solución Propuesta:** Al aprobar una orden de compra, incrementar automáticamente el `montoComprometido` en la partida presupuestaria del centro de costo para bloquear sobregiros antes de la facturación.
- **Hallazgo de origen:** Brecha E.5; la consulta presupuestaria no registra el compromiso al emitir la orden.
- **Severidad:** Alta. **Objetivo:** prevenir sobregiros por órdenes concurrentes.
- **Acción ejecutable:** al aprobar/emitar una orden, reservar el monto en `montoComprometido` de la partida y centro de costo; impedir duplicación de reservas y definir liberación ante cancelación.
- **Archivos/módulos:** `backend/accounting-service/Code.gs` (`checkBudgetAvailability`), `PresupuestosInstitucionales`, `OrdenesCompra`.
- **Dependencias/riesgos:** F11-TASK14 (completada C1.952) (control presupuestario, PresupuestosInstitucionales y checkBudgetAvailability), autorización de órdenes y consistencia concurrente; riesgo de sobregiro o doble compromiso.
- **Alcance:** reserva presupuestaria vinculada a la orden; no sustituye el registro contable del gasto.
- **Criterios de aceptación:** aprobación actualiza el compromiso una sola vez; órdenes concurrentes no exceden el disponible; cancelación libera la reserva según estado y reglas auditables.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** Department Scope run 45267083587 SUCCESS; Node.js 24; contratos de presupuesto, ledger de compromisos, reservas multi-partida, rollback, aprobación/cancelación y sintaxis de servicios Apps Script PASS. CLI local independiente NOT RUN por ausencia de checkout local; Apps Script/Sheets/Drive reales PENDIENTE DE BETA.
- **Implementación:** approvePurchaseOrder reserva cada partida dentro del mismo ScriptLock, con clave idempotente, control de disponibilidad y rollback si falla la persistencia de la orden. cancelPurchaseOrder exige Director/Administrador y justificación, bloquea órdenes confirmadas/recibidas/facturadas y libera los compromisos de órdenes cancelables con rollback e idempotencia.

---

<!-- ID: F19-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK04] Implementar depreciación periódica de activos fijos y asientos contables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, C.2.12, D, E/F19-12 y H P1.
- **Severidad:** Alta. **Objetivo:** reflejar depreciación acumulada y valor neto en libros de los activos.
- **Acción ejecutable:** implementar cálculo lineal mensual por categoría con costo, valor residual, vida útil, fecha de puesta en servicio y fecha de baja; generar asientos de gasto/depreciación acumulada y conservar períodos contabilizados.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ActivosPatrimoniales`, `AsientosContables`, reportes de activos y contabilidad.
- **Dependencias/riesgos:** catálogo de categorías, política contable, vida útil y bajas; riesgo de depreciar activos no disponibles o duplicar asientos.
- **Alcance:** cálculo y contabilización de depreciación; no cambiar retroactivamente períodos cerrados sin ajuste autorizado.
- **Criterios de aceptación:** cálculo reproducible por período; no supera base depreciable; excluye activos fuera de servicio según política; asiento balanceado e idempotente; valor neto concilia con el auxiliar patrimonial.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara el motor ausente.

---

<!-- ID: F19-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK05] Crear catálogo maestro centralizado de artículos e insumos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** secciones C.2.1, D, E/F19-01 y H P1.
- **Severidad:** Alta. **Objetivo:** evitar que el Kardex cree artículos implícitos con nombres/unidades inconsistentes.
- **Acción ejecutable:** crear `CatalogoArticulos` con código único, nombre normalizado, categoría, unidad de medida, especificaciones, marca/modelo, costo de referencia, código de barras/QR y estado; exigir referencia válida al registrar movimientos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `CatalogoArticulos`, `InventariosKardex`, `js/accounting.js`.
- **Dependencias/riesgos:** Kardex existente, compras/recepciones, unidades y códigos históricos; riesgo de romper referencias antiguas o duplicar artículos.
- **Alcance:** catálogo maestro y validación de referencias; no borrar artículos históricos ni cambiar códigos sin migración trazable.
- **Criterios de aceptación:** alta/edición autorizada; código único; unidad/categoría obligatorias; movimientos referencian artículo existente; reportes consolidan por ID, no por texto libre; datos antiguos quedan vinculados o marcados para reconciliación.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** C1.717. El catálogo independiente, la referencia obligatoria en movimientos/solicitudes, el vínculo histórico por código y la reconciliación de registros antiguos cubren este alcance sin borrar el historial.

---

<!-- ID: F20-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK06] Implementar devolución con inspección física y derivación a incidencias
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, D/F20-19, F (PT-20-21), E.5 y G P1.
- **Severidad:** Alta. **Objetivo:** evitar que un ejemplar dañado se libere automáticamente como disponible.
- **Acción ejecutable:** extender la devolución para capturar condición física (Bueno, Deteriorado, Incompleto, DañadoIrreparable); actualizar disponibilidad; crear incidencia y estado maintenance cuando corresponda; derivar reposición si la pérdida es irreparable.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `processLibraryLoan`, `recordLibraryIncident`, `BibliotecaPrestamos`, `BibliotecaIncidencias`, `BibliotecaEjemplares`.
- **Dependencias/riesgos:** F20-Task01, incidencias, inventario patrimonial y permisos; riesgo de prestar de nuevo ejemplares dañados.
- **Alcance:** inspección y estado del ejemplar al devolver; no borrar el préstamo histórico.
- **Criterios de aceptación:** condición obligatoria al devolver; ejemplar dañado/incompleto no queda available; incidencia vinculada a préstamo/ejemplar; devolución idempotente; historial y responsable preservados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-20-21 fue rechazada porque la devolución marcaba available incondicionalmente.

---

<!-- ID: F20-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK09] Integrar notificaciones multicanal de vencimientos y disponibilidad de reservas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.1, D/F20-31..F20-35 y G P1.
- **Severidad:** Alta. **Objetivo:** avisar vencimientos próximos y disponibilidad de ejemplares reservados.
- **Acción ejecutable:** integrar biblioteca con `sendMultiChannelNotification`; programar aviso 24 horas antes del vencimiento y aviso de reserva disponible; deduplicar por evento/usuario y respetar preferencias.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, servicio multicanal, `BibliotecaPrestamos`, `BibliotecaReservas` y preferencias de usuario.
