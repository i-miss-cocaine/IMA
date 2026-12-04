     - Las ubicaciones deben funcionar como entidades independientes; queda terminantemente prohibido utilizar el último saldo global del artículo como saldo de referencia local.
  4. Bloqueo transaccional y prevención de concurrencia:
     - Incorporar un mecanismo de bloqueo transaccional (`LockService.getScriptLock()`) para evitar que dos operaciones simultáneas consuman las mismas existencias o generen saldos negativos.
  5. Migración y compatibilidad de registros históricos:
     - Los movimientos históricos sin ubicación explícita deben conservarse y asignarse mediante una migración controlada a `Bodega General`, sin duplicar cantidades ni alterar los totales históricos.
  6. Detección automática de inconsistencias:
     - Detectar discrepancias entre el saldo calculado a partir de la suma acumulada de movimientos y el saldo registrado en la última fila del Kardex, permitiendo identificar y auditar los artículos y ubicaciones afectados.
- **Comportamiento Esperado:**
  Si existen 10 unidades de un artículo en Bodega A y 5 en Bodega B, el sistema debe mostrar:
  * Bodega A: 10
  * Bodega B: 5
  * Total institucional: 15
  Si se consumen 3 unidades de Bodega A, el resultado debe ser:
  * Bodega A: 7
  * Total institucional: 12 (el movimiento no altera el saldo de Bodega B).
- **Criterios de Aceptación:**
  - Las existencias se calculan independientemente por ubicación física.
  - El consolidado institucional coincide exactamente con la suma matemática de sus ubicaciones.
  - Los consumos en una bodega no afectan los saldos de otras bodegas.
  - Los movimientos simultáneos bajo concurrencia no producen saldos negativos ni duplicaciones.
  - Las transferencias conservan la integridad estricta de las existencias.
  - Los registros históricos mantienen su trazabilidad y cantidades intactas.
  - Los conteos físicos y conciliaciones operan bajo el nuevo modelo por almacén.
  - Los reportes muestran correctamente los saldos individuales por ubicación y el consolidado institucional.
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.
- **Seguimiento C1.957:** UI de conteo físico integrada en Kardex; backend/API/RBAC y conciliación por sede/ubicación verificadas. Node.js 24.22.3: contrato multialmacén y conteo físico PASS; contrato UI de almacenes y conteos PASS; sintaxis Apps Script/JS PASS en GitHub Actions. Department Scope run 45283096948 SUCCESS y UI Accessibility run 45283097143 SUCCESS sobre SHA 20107c19c30b03a0e8694d769d42b256a7a33fbf. BETA-FUNC-130 permanece Pendiente beta, no bloqueante.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1461-1501; clave TASK-020; asignación única: Contabilidad -->

---

<!-- ID: TASK-020 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-020] Implementación del flujo completo de devolución y recepción de activos bajo custodia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-06), Sección G (Defecto 2) y Plan de Trabajo F19-02
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Control patrimonial, cierre formal de responsabilidades de custodios, actas de devolución y reasignación de bienes)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`assignAssetCustody`, nueva función `returnAssetCustody`, `getAssetAssignments`)
  - `ActivosPatrimoniales`
  - `AsignacionesActivos`
  - `MantenimientoOrdenes`
  - `js/accounting.js`
- **Dependencias Expuestas:** `ActivosPatrimoniales`, `AsignacionesActivos`, `ROLE_PERMISSIONS`. Requiere el registro de activos y asignaciones de custodia existentes.
- **Descripción del Alcance:**
  La plataforma permite asignar activos a custodios, pero no dispone de un procedimiento formal para registrar su devolución. No existe un historial completo de entrega, recepción, evaluación física, generación de actas de finiquito y liberación del activo para una nueva asignación.
  Requerimientos Funcionales Detallados:
  1. Devolución formal e independiente:
     - Implementar la función `returnAssetCustody` vinculada obligatoriamente a una asignación de custodia activa (`AsignacionesActivos`).
     - Registrar obligatoriamente: activo devuelto, custodio que realiza la entrega, responsable que recibe el activo, fecha y hora de entrega/recepción, ubicación de recepción, estado físico al momento de la devolución, accesorios y componentes entregados, observaciones y evidencias fotográficas o actas adjuntas.
  2. Estados de condición física al reingreso:
     - Registrar estados normalizados: `Nuevo`, `Bueno`, `Regular`, `Dañado`, `Incompleto`, `RequiereReparacion`.
     - Permitir comparar el estado físico registrado durante la asignación inicial con el estado observado durante la devolución.
  3. Gestión de incidencias y mantenimiento automático:
     - Si el activo presenta daños, faltantes o requiere reparación, registrar la incidencia y generar automáticamente la orden de mantenimiento en `MantenimientoOrdenes`.
     - El activo no debe quedar disponible para reasignación mientras se encuentre pendiente de inspección o en mantenimiento.
  4. Preservación histórica y generación de actas:
     - Mantener el historial inmutable de todas las custodias anteriores sin sobrescribir los registros de asignación previos.
     - Generar el acta formal de entrega-recepción que pueda consultarse, imprimirse y exportarse a PDF con identificadores únicos y firmas.
     - Permitir que un activo sea reasignado únicamente cuando su devolución haya sido aceptada formalmente y su estado operativo sea `available`.
- **Comportamiento Esperado:**
  Al seleccionar un activo asignado, el administrador inicia su devolución, inspecciona sus condiciones y registra observaciones. Si el activo está en buen estado, cambia a `available` y queda libre de custodio; si está dañado, cambia a `maintenance` y queda relacionado con su orden de trabajo técnica.
- **Criterios de Aceptación:**
  - Es imposible devolver un activo que no posea una asignación activa previa.
  - Cada devolución queda vinculada persistentemente a su asignación original.
  - Se conserva el historial completo e inalterado de custodios anteriores.
  - Se registra el estado físico de recepción y se documentan faltantes o averías.
  - Los activos dañados no pueden reasignarse como disponibles.
  - Se genera un acta verificable de entrega-recepción descargable en PDF.
  - Se rechazan devoluciones duplicadas de una misma asignación.
- **Seguimiento C1.958:** Backend y UI integrados; devolución vinculada a asignación activa, historial append-only, PDF privado con identidad del receptor, evidencias privadas sin alterar permisos de archivos externos, escalamiento automático a mantenimiento por daños/faltantes y liberación controlada a `available` al completar mantenimiento. Contratos Node.js 24, regresión de catálogo y sintaxis Apps Script/JS PASS en GitHub Actions run 45286954207 (SHA `acabdec1e2b378705418cbc903d2693db79de2da`).
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1502-1541; clave TASK-021; asignación única: Contabilidad -->

---

<!-- ID: TASK-021 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-021] Validación transaccional de transferencias entre almacenes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md` / Sección E (F19-05), Sección F (PT-04) y Plan de Trabajo F19-03
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Consistencia de traslados físicos, prevención de existencias negativas, atocimidad y control de tránsito)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`transferInventoryStock`, `recordInventoryMovement`)
  - `InventariosKardex`
  - `AlmacenesUbicaciones`
  - Hoja `TransferenciasInventario`
  - `js/accounting.js`
- **Dependencias Expuestas:** `InventariosKardex`, `AlmacenesUbicaciones`, `F19-Task01`
- **Descripción del Alcance:**
  `transferInventoryStock` genera los movimientos de salida y entrada, pero no verifica previamente de forma atómica que el almacén de origen tenga suficientes unidades del artículo solicitado en su ubicación específica.
  Requerimientos Funcionales Detallados:
  1. Validaciones previas indispensables:
     - Validar la existencia disponible en el almacén y ubicación de origen antes de autorizar cualquier movimiento.
     - Comprobar que: el artículo exista en el catálogo, el almacén de origen esté activo, el almacén de destino esté activo, la ubicación de origen corresponda al almacén indicado, la cantidad solicitada sea estrictamente mayor a cero, exista suficiente stock disponible no reservado, el artículo y su unidad de medida sean compatibles con la operación, y que origen y destino no sean idénticos.
  2. Identificador único y correlación documental:
     - Generar un identificador único de transferencia (`TRF-...`) que relacione los movimientos de salida del origen y entrada al destino.
  3. Ciclo de vida y estados de transferencia:
     - `Borrador`, `PendienteAprobacion`, `EnTransito`, `RecibidaTotal`, `RecibidaParcial`, `Rechazada`, `Cancelada`.
     - Para transferencias que requieran confirmación de recepción física, las existencias deben colocarse en estado `EnTransito` y no figurar como disponibles en el destino hasta la confirmación de recepción por el custodio receptor.
  4. Discrepancias en recepción y atomicidad:
     - Permitir registrar diferencias justificadas entre la cantidad despachada y la cantidad efectivamente recibida.
     - Control transaccional y reversión lógica de operaciones fallidas para impedir movimientos huérfanos.
     - Control de concurrencia para evitar transferencias simultáneas que superen las existencias locales disponibles.
- **Comportamiento Esperado:**
  Una transferencia de 10 unidades desde una bodega con 8 unidades disponibles debe ser rechazada inmediatamente antes de registrar cualquier movimiento. Una transferencia válida conserva la trazabilidad desde el despacho en origen hasta la recepción conforme en destino.
- **Criterios de Aceptación:**
  - Se valida el saldo específico de la ubicación de origen antes de operar.
  - No se producen salidas parciales ni saldos negativos por errores de validación.
  - Se registran correctamente las existencias en tránsito entre dependencias.
  - Se confirma la recepción física y se documentan discrepancias.
  - Salida y entrada comparten identificador de transferencia y trazabilidad.
  - No existen movimientos huérfanos bajo fallos o interrupciones de red.
  - Se garantiza integridad y bloqueo transaccional bajo solicitudes concurrentes.
- **Seguimiento C1.960:** TASK-021 completada. Además del flujo de despacho/recepción y rollback, se añadió idempotencia real de creación: clave validada, hash SHA-256 del payload canónico persistido en TransferenciasInventario, reintento idéntico devuelve el mismo TRF sin duplicar Kardex/ledger y reutilización de clave con payload distinto falla cerrada. Migración compatible del esquema existente. Contrato inventory-multilocation-kardex.test.js (reintento, conflicto de payload, clave inválida, ubicación/stock reservado/rollback) PASS en Department Scope run 45291514151; pasos 72, 73 y 75 PASS y estado de commit ima/department-scope-contract SUCCESS. UI Accessibility run 45291514101 SUCCESS. Department Scope run 45291514151 terminó SUCCESS; el estado ima/department-scope-contract del HEAD de código también quedó SUCCESS.
- **Estado histórico anterior:** Completada
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3601-3637; clave TASK-072; asignación única: Contabilidad -->

---

<!-- ID: TASK-072 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-072] [P0] Modelo de Corte Contable y Migración de Saldos Iniciales sin Duplicación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importFinancialInitialBalances`, `getStudentAccountStatement`, `reconcileInconsistentDataAndOperations`)
  - Hojas: `SaldosInicialesCorte`, `EstadoCuentaEstudiantes`, `PagosAbonos`
- **Subcapacidades Relacionadas:** F29-04, F29-07, F29-12.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La plataforma no diferencia formalmente los saldos iniciales provenientes de un corte contable de las obligaciones históricas que los originaron. Si se importan facturas pendientes y un saldo inicial que ya las representa, el sistema duplica la deuda exigible a las familias (ej. un saldo de L 5,000 se convierte en L 10,000), provocando reclamos y distorsión en los estados financieros.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Entidad formal `SaldosInicialesCorte`:*
     - Columnas: `[saldoCorteId, estudianteId, responsableId, fechaHoraCorte, cuentaContable, concepto, montoDeudor, montoAcreedor, moneda, documentoSoporteRef, usuarioResponsable, estadoAprobacion, conciliadoConMayor]`
  2. *Diferenciación conceptual y política de corte:*
     - Diferenciar estrictamente:
       a) Movimientos históricos importados para consulta archivada.
       b) Obligaciones pendientes reconocidas al momento del corte (`SaldosInicialesCorte`).
       c) Movimientos financieros nuevos generados tras el corte.
     - **Opción Configurable en Plataforma (Política Financiera de Migración):**
       - Modo A (Corte Limpio): El estado de cuenta operativo arranca con el saldo inicial de corte; facturas previas se marcan como `HISTORICO_CERRADO` y no suman pasivo.
       - Modo B (Reconstrucción Completa): Se importan todas las transacciones históricas desde el origen y se calcula el saldo sin generar fila en saldos de corte.
     - Prohibición estricta de computar simultáneamente el saldo consolidado y las facturas históricas abiertas.
  3. *Conciliación con balance contable:*
     - La suma de saldos de corte debe alcanzar una diferencia de L 0.00 respecto a la cuenta de Cuentas por Cobrar del balance de apertura.
  4. *Tratamiento de nómina y obligaciones laborales:*
     - Importar saldos históricos de salarios, deducciones y prestaciones sin generar pagos operativos nuevos.
- **Criterios de Aceptación:**
  - [ ] Un saldo pendiente de L 5,000 no se convierte en L 10,000 al importar también facturas históricas.
  - [ ] Los documentos históricos pueden consultarse sin alterar el saldo operativo vigente.
  - [ ] Los saldos iniciales se aplican una sola vez por cuenta y estudiante.
  - [ ] Los estados de cuenta distinguen claramente movimientos anteriores y posteriores al corte.
  - [ ] La conciliación de saldos iniciales alcanza diferencia de L 0.00 con la contabilidad oficial.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4132-4169; clave TASK-088; asignación única: Contabilidad -->

---

<!-- ID: TASK-088 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-088] [P0] Integración Financiera de Biblioteca, Transporte, Tienda y Cafetería
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 6
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
