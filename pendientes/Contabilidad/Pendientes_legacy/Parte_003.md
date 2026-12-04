- **Archivos/módulos:** servicios User/Academic/Accounting/Developer, `createInterServiceEnvelope`, `verifyInterServiceEnvelope`, `getAuthTokenSecret`.
- **Dependencias/riesgos:** F23-Task10, gestor de secretos y catálogo; riesgo de spoofing, replay o privilegios excesivos.
- **Alcance:** protocolo entre servicios; helpers declarados no equivalen a integración.
- **Criterios de aceptación:** llamadas reales firman/verifican; secreto ausente falla cerrado; HMAC antes de reservar nonce; replay concurrente bloqueado; emisor activo/autorizado; target, TTL, versión y esquema validados; correlationId propagado.
- **Prioridad:** P0. **Estado:** Pendiente de ampliación.
- **Reconciliación:** TASK-048 está etiquetada F23-Task05, pero su alcance es HMAC, no SLA. AUD-NG-083 helpers no conectados; AUD-NG-084 fallback predecible; AUD-NG-085 reserva nonce antes de verificar firma; AUD-NG-086 no autoriza emisor/acción ni valida versión/esquema. Se asigna F23-Task07.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación en esta migración.

---

<!-- ID: F29-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK02] Separar saldos iniciales de facturas y movimientos históricos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** BR-29-02; F29-07; secciones C.7, E y G.
- **Severidad:** Crítica / P0. **Objetivo:** impedir que documentos históricos ya representados en el saldo inicial vuelvan a generar deudas vivas.
- **Acción ejecutable:** crear `SaldosInicialesCorte` por institución, cuenta, titular, moneda y fecha de corte; conciliar facturas/movimientos anteriores y posteriores al corte; bloquear contabilización duplicada; mantener referencias a documentos históricos sin reabrirlos como cargos pendientes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `PagosAbonos`, cuentas por cobrar/pagar, `SaldosInicialesCorte`, `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F29-Task07 (conciliación), F29-Task08 (cutover), TASK-133/AUD-NG-133 para integridad/idempotencia de pagos; riesgo de doble cobro o pérdida de saldos legítimos.
- **Alcance:** saldos y movimientos contables del corte; no alterar documentos históricos ni confundir saldo inicial con factura emitida en el sistema nuevo.
- **Criterios de aceptación:** corte fechado y aprobado; cada saldo enlaza a fuente y titular; facturas históricas excluidas de cargos vivos cuando ya están incluidas en saldo; conciliación monetaria exacta por moneda/cuenta; diferencias bloquean Go-Live; pruebas de migración repetida, abonos parciales, notas de crédito y documentos posteriores al corte.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H califica la información financiera como defectuosa por falta de corte de saldo inicial.

---

<!-- ID: F30-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK03] Versionar históricamente políticas y tarifas usadas en cálculos financieros
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F30-03; cambios de `ParametrosInstitucionales` que pueden alterar recálculos extemporáneos.
- **Severidad:** Crítica / P0. **Objetivo:** reproducir importes históricos con las políticas y tarifas vigentes al momento de emisión.
- **Acción ejecutable:** persistir versiones inmutables de aranceles, recargos, becas y políticas fiscales; asociar cada cargo/factura/periodo con su versión efectiva; impedir que consultas históricas utilicen valores actuales por defecto.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `ParametrosInstitucionales`, `ConceptosCobro`, `TarifasCobro`, `PoliticasFiscales`, `CargosEstudiante` y estados de cuenta.
- **Dependencias/riesgos:** F26-Task01 (ámbitos de configuración), F26-Task05/TASK-062 (versionado/rollback), F24-Task02 (diccionario semántico cuando aplique); riesgo de modificar retroactivamente saldos.
- **Alcance:** versionado de reglas y referencia desde transacciones; no recalcular documentos históricos con la tarifa actual.
- **Criterios de aceptación:** versiones efectivas por fecha/periodo; cargo guarda versión aplicada; recálculo histórico reproduce monto original; cambios requieren autorización y auditoría; pruebas de modificación de tarifa, mora, beca, impuestos y consulta de ciclos anteriores.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F30-03 advierte que las tarifas actuales pueden alterar estados de cuenta antiguos si no se fijan al emitir.

---

<!-- ID: F37-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK02] Crear catálogo de proyecciones y máscaras mínimas de atributos interdepartamentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F37-02/F37-04/F37-08; PT-F37-09/25; CAR-F37-02/CAR-F37-04/CAR-F37-08.
- **Severidad:** Crítica / P0. **Objetivo:** compartir solo los atributos necesarios para la operación del departamento receptor.
- **Acción ejecutable:** crear `CatalogoRelacionesInterdepartamentales` con entidad origen/destino, campos permitidos, propósito, rol, ámbito y vigencia; aplicar proyección server-side en consultas; bloquear retornos de filas completas cuando exista máscara.
- **Archivos/módulos:** servicios User/Academic/Accounting/Developer, `CatalogoRelacionesInterdepartamentales`, consultas de estudiantes, expedientes y pagos.
- **Dependencias/riesgos:** F30-Task02 (integridad relacional), AUD-NG-158 (ABAC), F29-Task17 (privacidad); riesgo de exposición de teléfonos, tutores secundarios, bienestar u observaciones no pertinentes.
- **Alcance:** minimización de campos y relaciones autorizadas; no sustituir RBAC ni asumir que ocultar columnas en frontend protege datos.
- **Criterios de aceptación:** proyecciones versionadas por propósito/departamento; campos se filtran en backend; Contabilidad recibe solo datos mínimos de matrícula; campos sensibles excluidos por defecto; pruebas de endpoints directos, cambio de rol y manipulación de filtros.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-F37-09/25 detectan acceso a expediente completo y retorno de objetos sin máscara.

---

<!-- ID: TASK-001 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-001] Corrección del motor de facturación fiscal SAR, clasificación tributaria y control de CAI
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.2) y Sección J (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Cumplimiento fiscal tributario SAR, prevención de sanciones legales e integridad documental)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `FacturasFiscales`
  - `ConceptosCobro`
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `ConceptosCobro`, `FacturasFiscales`, `ROLE_PERMISSIONS`, motor de emisión documental CUV
- **Descripción del Alcance:**
  El motor `createFiscalInvoice` aplica actualmente un cálculo genérico del 15% de ISV sin diferenciar adecuadamente la naturaleza tributaria de cada concepto. Además, no dispone de controles suficientes para impedir la emisión de documentos con un CAI vencido, agotado o fuera de su rango autorizado.
  Requerimientos Funcionales Detallados:
  1. Clasificación tributaria de conceptos:
     - Incorporar a `ConceptosCobro` los siguientes atributos obligatorios: `TipoTributario` (Exento, Gravado, No Sujeto), `TasaISV` (porcentaje aplicable), `CodigoTributario` (clasificación interna), `FechaVigenciaTributaria`, y `RequiereValidacionFiscal`.
     - Permitir configurar el tratamiento tributario individualmente para cada concepto desde la plataforma. Si existen disputas o cambios en la normativa tributaria sobre el tratamiento de un concepto, este debe ser 100% configurable sin alterar código duro.
     - Clasificar matrícula y colegiaturas conforme al tratamiento fiscal aplicable a los servicios educativos (Artículo 15 de la Ley del ISV de Honduras).
     - Permitir clasificar uniformes, materiales, transporte y servicios extracurriculares según su tratamiento tributario correspondiente.
     - No asumir que todos los conceptos educativos o relacionados con el colegio comparten automáticamente la misma condición fiscal.
  2. Cálculo tributario desglosado:
     - Calcular separadamente subtotal exento, subtotal gravado, ISV y total general.
     - Aplicar la tasa correspondiente a cada concepto de forma atómica.
     - Evitar que un concepto exento genere impuestos por defecto.
     - Permitir facturas mixtas que contengan simultáneamente conceptos exentos y gravados.
     - Conservar el desglose tributario original inmutable en la factura emitida.
  3. Administración de autorizaciones CAI:
     - Registrar CAI, rango inicial, rango final, fecha de autorización y fecha límite de emisión.
     - Controlar el número correlativo siguiente protegiéndolo con candados atómicos `LockService`.
     - Impedir emisiones cuando el CAI esté vencido o el rango autorizado esté agotado.
     - Alertar visual y programáticamente cuando el rango disponible esté próximo a agotarse (umbral configurable, ej. últimos 50 números).
     - Permitir administrar diferentes rangos autorizados y sus respectivos estados (`Activo`, `Agotado`, `Vencido`, `Inactivo`).
     - Mantener el historial de autorizaciones anteriores sin sobrescribirlas.
  4. Separación de documentos:
     - Diferenciar recibos internos de caja y facturas fiscales; no considerarlos equivalentes.
     - Mantener correlativos independientes para recibos y facturas fiscales.
     - Evitar que la generación de un recibo interno consuma un número del rango fiscal del SAR.
     - Vincular ambos documentos al mismo pago cuando corresponda.
  5. Validaciones fiscales:
     - No permitir modificar retrospectivamente la clasificación tributaria de una factura emitida.
     - Exigir un proceso de corrección fiscal documentado.
     - Validar RTN (14 dígitos en Honduras), datos del receptor y campos fiscales obligatorios.
     - Mantener la información histórica de las tasas y reglas aplicadas al momento exacto de la emisión.
- **Criterios de Aceptación:**
  - Una colegiatura clasificada como exenta no genera ISV bajo ninguna circunstancia.
  - Un concepto gravado aplica la tasa configurada exactamente.
  - Una factura mixta presenta correctamente los importes exentos y gravados desglosados.
  - Una factura no puede emitirse con CAI vencido (lanza error `CAI_EXPIRED`).
  - Una factura no puede superar el rango autorizado (lanza error `CAI_RANGE_EXHAUSTED`).
  - Dos usuarios que intenten emitir simultáneamente no pueden recibir el mismo correlativo.
  - Los recibos internos y las facturas fiscales mantienen numeraciones independientes garantizadas.
  - Una factura emitida conserva su desglose tributario original aunque posteriormente cambie la configuración del concepto en la base de datos.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 628-686; clave TASK-002; asignación única: Contabilidad -->

---

<!-- ID: TASK-002 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-002] Motor de generación masiva, programada y recurrente de mensualidades escolares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.1) y Sección J (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Ciclo de cobranza institucional, prevención de omisiones e integridad financiera)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `CargosEstudiante`
  - `TarifasPlanPago`
  - `DescuentosBecas`
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `TarifasPlanPago`, `CargosEstudiante`, `Matriculas`, `Usuarios`, `DescuentosBecas`, `LockService`
- **Descripción del Alcance:**
  Actualmente los cargos se generan principalmente durante la admisión o matrícula individual. No existe un proceso integral para generar las mensualidades de todos los estudiantes activos de un período académico de forma recurrente y masiva.
  Requerimientos Funcionales Detallados:
  1. Configuración del ciclo de cobros:
     - Permitir configurar un calendario de cobros por año lectivo (cantidades de cuotas, fechas de generación, fechas de vencimiento y períodos de gracia).
     - Permitir diferentes calendarios por nivel, grado, sección o modalidad educativa parametrizables desde la plataforma.
     - Admitir mensualidades con importes diferentes según el período (ej. meses con arancel diferenciado o cuotas extraordinarias).
     - Permitir suspender o modificar futuras generaciones sin alterar cargos históricos ya asentados.
  2. Generación masiva:
     - Crear la función `generateBatchMonthlyCharges` en `backend/accounting-service/Code.gs`.
     - Permitir seleccionar: Año lectivo, mes o período de cobro, nivel educativo, grado, sección, estudiantes individuales o grupos completos, y fecha de vencimiento.
     - Obtener las tarifas correspondientes desde `TarifasPlanPago`.
     - Identificar automáticamente los estudiantes matriculados y activos en el período.
     - Excluir estudiantes retirados, trasladados o con matrícula cancelada a la fecha efectiva.
     - Aplicar becas y descuentos aprobados (`applyApprovedScholarshipsToCharges`).
     - Crear los cargos con identificadores individuales únicos (`CRG-...`).
     - Vincular cada cargo al estudiante, año lectivo, tarifa y período correspondiente.
  3. Simulación previa:
     - Antes de generar cargos, presentar una vista previa interactiva que muestre cantidad de estudiantes afectados, desglose por concepto, descuentos aplicables, estudiantes sin tarifa configurada, estudiantes con cargos ya generados, importe total a cargar y posibilidad de excluir estudiantes antes de confirmar.
  4. Protección contra duplicados y consistencia:
     - Crear una clave única lógica basada en estudiante, concepto, período y año lectivo (`studentId_concepto_periodo_anoLectivo`).
     - No depender exclusivamente del nombre del concepto para identificar duplicados.
     - Impedir que dos ejecuciones simultáneas creen el mismo cargo mediante candado de script.
     - Registrar el identificador de la ejecución masiva (`BATCH-CRG-...`).
     - Permitir reanudar procesos interrumpidos sin repetir cargos previamente creados.
     - Generar un informe de registros creados, omitidos y fallidos.
  5. Automatización periódica:
     - Permitir programar generaciones mediante activadores basados en tiempo de Apps Script (cron mensual).
     - Modo dual: generación manual asistida y modo desatendido programado.
     - Permitir desactivar temporalmente la automatización desde la plataforma.
     - Evitar que una ejecución automática genere cargos fuera del calendario configurado.
  6. Control administrativo:
     - Registrar quién autorizó la generación, fecha, hora, período y parámetros utilizados, guardando el historial de ejecuciones.
- **Criterios de Aceptación:**
  - Se pueden generar mensualidades para toda una cohorte con una sola operación atómica.
