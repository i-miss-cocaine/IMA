# Plan Maestro IMA — Ciclo 4, parte activa 026
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** cuatro tareas financieras familiares independientes, con dependencias/relaciones explícitas; pendientes de revalidación Ciclo 4.

## Fuentes y mapa
Fuente: `pendientes/Padre/Pendientes_legacy/Parte_001.md` (TASK-157/TASK-158, blob `6d8051ec957f114d2e90de6e0966d43d5ea12431`) y `Parte_002.md` (TASK-168/TASK-210, blob `9d84325c207eb534c4d196807662f193713c2b1a`).  
Mapa histórico: las cuatro claves aparecen en la parte histórica 016 del Plan Maestro. No estaban en las partes activas 001–025; se migran aquí sin cambiar sus IDs ni retirar fuentes.

## Clasificación semántica y relaciones
Estas tareas comparten el dominio de cobros familiares, pero no son duplicados:
- **TASK-157 (billetera):** mantiene ledger de créditos/saldos a favor y sus aplicaciones/reversos.
- **TASK-158 (pago conjunto):** liquida de forma atómica un comprobante para varios hijos/cargos; puede transferir excedentes a TASK-157.
- **TASK-168 (reasignación):** corrige la aplicación de un abono ya liquidado a otro cargo; puede transferir remanentes a TASK-157; no vuelve a registrar el ingreso de caja.
- **TASK-210 (cafetería/tienda):** consolida consumos y crédito familiar autorizado por PIN en estado de cuenta; no es la billetera de sobrepagos de TASK-157.
- **TASK-359 (Contabilidad):** endurece idempotencia, concurrencia y consistencia de operaciones financieras; es transversal/relacionado con TASK-157/158/168, no reemplaza sus reglas de negocio.
- **TASK-163:** notifica eventos financieros, incluidos créditos a billetera/reembolsos; es un flujo de comunicación, no el ledger ni la liquidación.
- **TASK-392:** catálogo central de servicios complementarios; se relaciona con TASK-210, pero no sustituye la conciliación financiera de cafetería/tienda.

No se fusionan las cuatro tareas. La relación entre ellas debe implementarse con IDs de operación, vínculos y compensaciones trazables, no mediante una única función que pierda sus límites de dominio.

---

<!-- ID: TASK-157 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-157] Sistema de billetera familiar, anticipos y créditos a favor
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.4) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Experiencia de usuario, gestión de anticipos y trazabilidad familiar)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `BilleteraSaldoFavor`
  - `CreditoFamiliarMovimientos`
  - `CargosEstudiante`
  - `PagosAbonos`
  - `js/student.js`
- **Dependencias Expuestas:** `BilleteraSaldoFavor`, `CreditoFamiliarMovimientos`, `CargosEstudiante`, `PagosAbonos`, Portal Familiar
- **Descripción del Alcance:**
  Los excedentes de pagos, anticipos y créditos derivados de devoluciones no cuentan con un sistema de almacenamiento y aplicación estructurado.
  Requerimientos Funcionales Detallados:
  1. Crear la entidad y hoja `BilleteraSaldoFavor` con: `WalletID`, `FamilyID`, `UserIdResponsable`, `SaldoDisponible`, `SaldoReservado`, `Moneda`, `Estado`, `FechaCreacion`, `UltimaActualizacion`.
  2. Crear el libro de movimientos independiente `BilleteraMovimientos` con: `MovimientoID`, `WalletID`, `TipoMovimiento` (`Credito`, `Debito`, `Reserva`, `Reverso`), `Monto`, `SaldoAnterior`, `SaldoNuevo`, `PagoOrigenID`, `CargoDestinoID`, `ReembolsoID`, `Fecha`, `UsuarioResponsable`, `Observaciones`.
  3. Implementar las funciones: `creditFamilyWallet`, `getFamilyWalletBalance`, `getFamilyWalletStatement`, `applyWalletBalanceToCharges`, y `reverseWalletMovement`.
  4. Permitir generar saldo a favor mediante: Sobrepagos, pagos anticipados, devoluciones convertidas en crédito, reasignaciones autorizadas y ajustes administrativos justificados.
  5. Permitir aplicar el crédito: A un hijo específico, a varios hijos de la misma familia, a mensualidades futuras, a cargos extraordinarios o a obligaciones seleccionadas manualmente.
  6. Incorporar preferencias parametrizables para aplicación automática: Aplicar primero a cargos vencidos; aplicar primero a la mensualidad más antigua; aplicar a todos los hijos o al beneficiario seleccionado; exigir autorización antes de utilizar créditos en determinados conceptos.
  7. Mantener un historial completo de aplicaciones y reversos inmutable.
  8. Mostrar el saldo disponible en el portal familiar (`student.js`), diferenciándolo visualmente de los saldos pendientes.
- **Criterios de Aceptación:**
  - Un sobrepago genera crédito en la billetera por el excedente exacto.
  - El saldo disponible de la billetera nunca puede ser negativo.
  - Una aplicación reduce simultáneamente el crédito disponible y la deuda del cargo correspondiente.
  - No se puede consumir dos veces el mismo crédito (protección de concurrencia).
  - Se pueden aplicar fondos a diferentes hijos de la misma familia con autorización válida.
  - Una reversión restituye el saldo original de la billetera.
  - El estado de cuenta familiar refleja con transparencia los movimientos y saldo actual de la billetera.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6722-6759; clave TASK-158; asignación única: Contabilidad -->

---


<!-- ID: TASK-158 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-158] Liquidación atómica y distribución inteligente de pagos conjuntos multihijo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección E (Brecha E.5) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Integridad de saldos entre hermanos y recaudación unificada)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `DistribucionPagosConjuntos`
  - `PagosAbonos`
  - `CargosEstudiante`
  - `MovimientosCajaBancos`
  - `js/student.js`
  - `js/accounting.js`
- **Dependencias Expuestas:** `DistribucionPagosConjuntos`, `PagosAbonos`, `CargosEstudiante`, `ComprobantesPago`, `MovimientosCajaBancos`
- **Descripción del Alcance:**
  El backend permite registrar distribuciones familiares mediante `submitJointFamilyPayment`, pero falta completar el proceso de aprobación y liquidación de todas las obligaciones involucradas como una operación financiera atómica y consistente.
  Requerimientos Funcionales Detallados:
  1. Completar la integración bidireccional entre `submitJointFamilyPayment` y `reviewPaymentVoucher`.
  2. Permitir registrar un único pago familiar que cubra: varios hijos, varios cargos de un mismo hijo, mensualidades de diferentes períodos, cargos extraordinarios y diferentes conceptos de cobro.
  3. Crear una vista de distribución que muestre importe total recibido, asignación por hijo, cargos seleccionados, saldos anteriores, importe aplicado, saldos restantes y excedentes.
  4. Incorporar distribución automática con criterios configurables: primero obligaciones vencidas, cargos más antiguos, prioridad por estudiante o distribución proporcional.
  5. Permitir distribución manual y modificación por el contador previa a la aprobación.
  6. Ejecutar la aprobación de manera atómica: validar distribuciones, verificar estado pendiente de cargos, confirmar coincidencia de importes (+/- 0.01), registrar abonos individuales en `PagosAbonos`, actualizar estado de cargos en `CargosEstudiante`, asentar el movimiento único en `MovimientosCajaBancos` y marcar comprobante como `Aprobado`.
  7. Resiliencia y compensación: si falla alguna operación en una hoja, aplicar compensación idempotente para no dejar pagos a medias.
  8. Permitir transferir excedentes no asignados a la billetera familiar (`BilleteraSaldoFavor`).
  9. Asignar identificador único global de la operación familiar (`PAGO-FAM-...`).
- **Criterios de Aceptación:**
  - Un comprobante familiar puede liquidar cargos de tres o más hijos en una sola acción.
  - Cada abono generado queda vinculado al estudiante y cargo correspondiente en `PagosAbonos`.
  - La suma de los abonos coincide exactamente con el importe distribuido.
  - No se puede aprobar dos veces el mismo comprobante conjunto.
  - Un fallo durante el proceso no deja pagos contabilizados parcialmente.
  - El libro de caja registra una única recepción de dinero por el importe total.
  - La distribución puede consultarse y auditarse en el portal familiar y en el panel contable.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6760-6794; clave TASK-159; asignación única: Contabilidad -->

---


<!-- ID: TASK-168 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-168] Reasignación administrativa de pagos y corrección de distribuciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_15_PAGOS_COBROS_FACTURACION.md` / Sección B (B.5) y Sección J (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Flexibilidad operativa y resolución de pagos mal aplicados)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `PagosAbonos`
  - `CargosEstudiante`
  - `DistribucionPagosConjuntos`
  - `BilleteraSaldoFavor`
- **Dependencias Expuestas:** `reassignPaymentAllocation`, `PagosAbonos`, `CargosEstudiante`
- **Descripción del Alcance:**
  El sistema permite registrar pagos, pero no dispone de un procedimiento administrativo controlado para reasignar abonos aplicados al cargo o al estudiante equivocado.
  Requerimientos Funcionales Detallados:
  1. Implementar la función `reassignPaymentAllocation` en `backend/accounting-service/Code.gs`.
  2. Permitir seleccionar: pago original, cargo de origen, cargo de destino, monto a reasignar, justificación obligatoria y usuario autorizador.
  3. Validaciones de seguridad: verificar que el abono exista y esté aplicado; comprobar que el monto no exceda el disponible; validar que el cargo destino exista y pertenezca al mismo estudiante o a un hermano con relación familiar autorizada.
  4. Reversión y reasignación limpia: actualizar el cargo de origen (restituyendo el saldo pendiente) y aplicar al cargo destino sin duplicar el movimiento de ingreso de efectivo en el libro de caja ni alterar el recibo global.
  5. Posibilidad de transferir saldos no reasignados directamente a la billetera familiar.
  6. Auditoría inmutable de la reasignación con registro de diffs contables.
- **Criterios de Aceptación:**
  - Una reasignación de pago no duplica los ingresos en caja ni en reportes contables.
  - El cargo de origen recupera exactamente su saldo pendiente no cubierto.
  - El cargo de destino recibe el abono correspondiente actualizando su estado a `Parcial` o `Pagado`.
  - Se rechaza cualquier intento de reasignar más dinero del efectivamente liquidado en el pago.
  - La operación queda registrada con trazabilidad completa de origen y destino.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7276-7313; clave TASK-174; asignación única: Contabilidad -->

---


<!-- ID: TASK-210 | Fuentes: Pendientes.md ; pendientes/Contabilidad/Pendientes.md -->
### [ ] [TASK-210] Consolidación de cafetería y tienda con estados de cuenta familiares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección C (1.14) y Plan de Implementación TAREA 30
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Consolidación financiera, prevención de doble cobro y conciliación de consumos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processFamilyCreditPurchase`, `createCafeteriaOrder`, `createStoreOrder`)
  - `CafeteriaPedidos`
  - `TiendaOrdenes`
  - `CargosEstudiante`
- **Dependencias Expuestas:** `CafeteriaPedidos`, `TiendaOrdenes`, `CargosEstudiante`, `F15-Task01`
- **Descripción del Alcance:**
  La cafetería, tienda y crédito familiar operan correctamente pero falta consolidar sus consumos con la facturación institucional para evitar discrepancias o dobles cobros.
  Requerimientos Funcionales Detallados:
  1. Consolidación financiera de consumos:
     - Conservar las reglas de crédito familiar autorizadas por PIN de tutores.
     - Vincular cada consumo con el estudiante y responsable financiero.
     - Consolidar los cargos en el estado de cuenta escolar impidiendo que una compra ya deducida del crédito familiar vuelva a generar un cargo manual en colegiatura.
     - Gestionar anulaciones y devoluciones con reversión del saldo de crédito familiar.
- **Criterios de Aceptación:**
  - Toda compra autorizada se asienta una sola vez en el estado de cuenta o crédito familiar.
  - Se impiden cobros duplicados por el mismo consumo.
  - Los reportes de ventas coinciden exactamente con los movimientos registrados.
- **Requisitos de autorización y experiencia (decisión de producto C1.725):**
  - Mantener autenticación de credenciales al iniciar sesión y sesión persistente en el dispositivo; no exigir reingreso por consultas, transacciones ni actualizaciones ordinarias.
  - Definir un máximo configurable de sesiones/dispositivos activos por usuario y una política clara al alcanzar el límite.
  - Evitar verificaciones costosas o redundantes por acción; reutilizar el contexto de sesión validado y conservar controles esenciales de servidor ligeros, sin reautenticación visible por operación.
  - Incorporar PIN familiar separado para que un padre/madre/tutor autorizado apruebe el uso o autorización del crédito. El alumno no puede autoaprobar su propio crédito. No confundir este PIN con la autenticación de inicio de sesión.
  - El PIN no se almacena en texto claro. Aún debe definirse si la aprobación se realiza por compra o al autorizar un cupo, y el procedimiento de recuperación/cambio.
- **Auditoría de preparación C1.723:** los callsites actuales no implementan validación PIN, ownership del responsable, idempotencia financiera persistente ni reversión coordinada de crédito. Sin cambios de código en C1.723/C1.725.
- **Configuración de aprobación familiar (decisión C1.726):** desde Configuración → Opciones del Rol del panel del padre/tutor se podrá seleccionar la modalidad `POR_COMPRA` (cada pedido requiere aprobación explícita del tutor mediante PIN antes de aplicar el débito) o `POR_CUPO` (el tutor usa el PIN al autorizar/activar el cupo; las compras posteriores se permiten dentro de los límites aprobados sin solicitar el PIN en cada compra). La preferencia se guarda y aplica en servidor, asociada al tutor; no se confía en valores enviados por el estudiante ni en almacenamiento local del navegador. Si falta una configuración válida o la autorización no puede verificarse, el débito se deniega. El alumno nunca puede aprobar su propio consumo ni modificar la política del tutor.
- **PIN:** permanece separado de la sesión de inicio; nunca se almacena en texto claro. El procedimiento exacto de alta, cambio y recuperación del PIN se definirá dentro de la implementación segura sin habilitar vías de autoaprobación.
- **Implementación parcial C1.727:** modalidad POR_COMPRA/POR_CUPO persistida por tutor autenticado desde Opciones del Rol; validación server-side de rol y relación familiar; autorización de cupo limitada al tutor vinculado; lectura de autorizaciones aislada por tutor/estudiante; límites positivos y escritura serializada. Mientras el flujo PIN no esté implementado y verificado, los tres puntos de entrada de débito por crédito familiar rechazan la operación (fail-closed). No se marca completada la tarea.

- **Implementación parcial C1.728:** PIN familiar de 6 dígitos almacenado como HMAC-SHA256 con salt individual; cambio requiere PIN actual; cinco fallos bloquean 15 minutos; aprobación POR_CUPO verifica PIN y registra tutor/fecha; migración de esquemas y sanitización de logs. POR_COMPRA y la integración de débito/ledger continúan bloqueadas; no se habilita crédito todavía.
- **Implementación parcial C1.729:** el HMAC de PIN usa un secreto dedicado persistente distinto del secreto de sesión. El estado de cuenta incorpora consumos aprobados y reversos en sección separada, sin sumarlos a cargos de colegiatura; el padre/tutor solo consulta estudiantes vinculados por relación activa aprobada y el alumno solo su propia cuenta. POR_COMPRA, débito coordinado y reversos de pedidos siguen pendientes.
