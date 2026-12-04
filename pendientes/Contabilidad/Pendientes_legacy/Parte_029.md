- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-098 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; generadores académicos y financieros
- **Dependencias Expuestas:** generateInstitutionalReport, ComprobantesPago, PagosAbonos, CalificacionesEstudiantes, rows y summary.
- **Descripción del Alcance:** Retirar filas, importes, nombres, promedios y porcentajes codificados como datos de muestra de las respuestas productivas. Cuando no existan datos, devolver colección vacía y métricas con semántica explícita de ausencia; los datos demostrativos deberán permanecer aislados del entorno productivo y claramente etiquetados.
- **Criterios de Aceptación:** Una fuente vacía nunca devuelve transacciones o alumnos ficticios; cada total se calcula exclusivamente con registros reales válidos; no aparecen constantes de muestra como resultados institucionales.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-130 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-130] Respetar permisos financieros y aplicar beneficios por periodo sin mutar consultas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-130 (REQ-EXP-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/student.js`; `student-dashboard.html`.
- **Dependencias Expuestas:** `getStudentEnrollmentHistory`, `getStudentAccountStatement`, `applyApprovedScholarshipsToCharges`, `tienePermisoFinanciero`, `tab-financial`.
- **Descripción del Alcance:** `getStudentEnrollmentHistory` devuelve cargos al estudiante sin validar `tienePermisoFinanciero`, y el dashboard muestra el saldo pendiente en el badge sin comprobar el permiso. `getStudentAccountStatement` aplica becas/descuentos modificando cargos durante una consulta de lectura; la función de aplicación no restringe los cargos al periodo de vigencia de la solicitud. Separar lectura y escritura, aplicar permisos financieros en servidor y limitar beneficios a cargos elegibles del periodo correspondiente.
- **Criterios de Aceptación:** Sin permiso financiero, el estudiante conserva acceso académico, pero no recibe saldos/cargos/comprobantes por UI ni API; las consultas no modifican hojas; los beneficios se aplican solo por una acción autorizada, al periodo/conceptos elegibles, con registro de quién/cuándo; pruebas de permiso habilitado/deshabilitado y periodos anteriores.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-133 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-133] Asegurar integridad e idempotencia atómica de pagos y abonos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-133 (REQ-EXP-010).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordStudentPayment`, `checkAndRegisterIdempotencyKey`, `saveIdempotentResult`, `CargosEstudiante`, `PagosAbonos`.
- **Descripción del Alcance:** `recordStudentPayment` no verifica que cargoId pertenezca al userId pagador, permite abonos superiores al saldo y no usa bloqueo transaccional propio. La idempotencia consulta CacheService y guarda el resultado después de ejecutar, sin reservar atómicamente la clave. El fallback de referencia `SIN-REF` puede convertir pagos distintos sin referencia en falsos duplicados. Validar propiedad y saldo, y hacer la reserva idempotente atómica.
- **Criterios de Aceptación:** El cargo pertenece al estudiante pagador; no se acepta sobrepago salvo que se registre explícitamente como crédito; cada pago tiene clave única no reutilizable; reintentos/concurrencia no duplican pagos; referencias vacías no colisionan; se conserva trazabilidad de pagos parciales, reversos y ajustes; pruebas concurrentes y de pago cruzado.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** Se confirma en `recordStudentPayment` (Accounting, 3891) que el flujo no adquiere LockService. La clave es opcional (`idempotencyKey || tokenTransaccion || referencia`); si no se proporciona, se omite la búsqueda de duplicados y se persiste igualmente. La búsqueda previa en `PagosAbonos` y el `appendRow` no forman una sección crítica, por lo que dos solicitudes simultáneas pueden superar la comprobación y registrar dos abonos. El wrapper de doPost tampoco resuelve la carrera: consulta CacheService antes del handler y guarda el resultado después.
- **Pruebas adicionales:** dos pagos simultáneos con la misma clave y sin clave; reintento tras respuesta perdida; error después de appendRow; cargo ajeno; sobrepago; referencias vacías y repetidas. Debe comprobarse un solo efecto observable en `PagosAbonos` y el estado/saldo del cargo.

- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-134 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-134] Conectar el portal financiero estudiantil y generar recibos PDF correlativos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-134 (REQ-EXP-011).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `student-dashboard.html`; `js/student.js`; `js/accounting.js`; `backend/accounting-service/Code.gs`; `js/config.js`.
- **Dependencias Expuestas:** `tab-financial`, `voucher-modal`, `uploadPaymentVoucher`, `generatePaymentReceiptPDF`, `PagosAbonos`, `ComprobantesPago`.
- **Descripción del Alcance:** El portal contiene pestaña financiera y modal de comprobante, pero `student.js` solo conecta las pestañas de actividades/progreso y no registra handlers para `tab-financial` ni `voucher-modal`; `js/accounting.js` no se carga en las páginas actuales. El backend sube comprobantes, pero comparte los archivos con ANYONE_WITH_LINK. `generatePaymentReceiptPDF` devuelve un objeto JSON, no un archivo PDF; el recibo usa un número aleatorio de seis dígitos, no correlativo.
- **Criterios de Aceptación:** El estudiante consulta cargos/vencimientos, sube comprobantes desde el portal y descarga un PDF real; los archivos de comprobantes permanecen privados y se sirven solo tras autorización; el recibo tiene correlativo secuencial único con bloqueo; la UI maneja estados de revisión/aprobación/rechazo; pruebas end-to-end.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-135 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-135] Endurecer CAI, rango y correlativo de facturación fiscal hondureña
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-135 (REQ-EXP-012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `configureSARAuthorizedCAI`, `createFiscalInvoice`, `AutorizacionesCAI`, `FacturasFiscales`, `PagosAbonos`.
- **Descripción del Alcance:** `configureSARAuthorizedCAI` registra rangos sin validar formato, inicio/fin, solapamientos o vencimiento. `createFiscalInvoice` acepta CAI inactivo si el cliente lo especifica, permite sobrescribir rangos/fecha/numeroFactura desde payload, no exige que el número coincida con el siguiente correlativo ni comprueba unicidad; tampoco verifica que reciboCajaId corresponda a un pago confirmado y no facturado. La tasa ISV también puede venir del cliente. La separación de hojas entre recibos internos y FacturasFiscales sí existe, pero el control fiscal debe ser autoritativo en servidor.
- **Criterios de Aceptación:** Solo se emite con CAI activo y vigente; rango autorizado proviene de la hoja y no del payload; el correlativo siguiente se genera en servidor y queda dentro del rango; no se permiten duplicados ni saltos no autorizados; el pago asociado existe, está confirmado y no tiene factura previa; tasas tributarias provienen de política configurada; pruebas de expiración, rango agotado, CAI inactivo y concurrencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-136 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-136] Restringir estados de cuenta, comprobantes, recibos y facturas a la familia autorizada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-136 (REQ-EXP-011/012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`; módulo de relaciones familiares.
- **Dependencias Expuestas:** `validateContextualAccess`, `getStudentAccountStatement`, `getPaymentVouchers`, `generatePaymentReceiptPDF`, `getFiscalInvoices`, `uploadPaymentVoucher`, `getStudentEnrollmentHistory`, `RelacionesFamiliares`.
- **Descripción del Alcance:** Padre/Tutor/Responsable tienen permisos para consultar estados de cuenta, comprobantes, recibos y facturas, pero en ACCOUNTING validateContextualAccess solo restringe al Estudiante cuando se envía userId; no verifica vínculos familiares. getFiscalInvoices devuelve todas las facturas si no hay filtros y permite buscar cualquier facturaId; generatePaymentReceiptPDF busca cualquier reciboId/pagoId; getPaymentVouchers puede devolver todos los comprobantes si el familiar no envía userId. Además, ACADEMIC permite getStudentEnrollmentHistory a Padre/Tutor/Responsable; la función acepta userId del payload y solo lo sustituye para Estudiante/Alumno, mientras validateContextualAccess no valida relación familiar.
- **Criterios de Aceptación:** Estudiante solo accede a su cuenta/recibos/facturas/matrícula; Padre/Tutor/Responsable solo a hijos o representados vinculados activamente y con los permisos financieros aplicables; los identificadores de recibo/factura/matrícula no permiten IDOR; consultas sin filtros no devuelven información global; pruebas cruzadas entre familias y estudiantes.
- **Ampliación C1.73:** getStudentEnrollmentHistory (ACADEMIC) devuelve matrículas y cargos del userId indicado; los roles Padre/Tutor/Responsable están autorizados, pero no existe comprobación de vínculo familiar en el validador académico. Se incorpora al alcance de aislamiento financiero/familiar ya existente.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-137 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-137] Unificar el nombre institucional en recibos y documentos financieros
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-137 (REQ-EXP-007).
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; configuración central de marca y plantillas documentales.
- **Dependencias Expuestas:** `generatePaymentReceiptPDF`, datos de institución, `manifest.json` y marca New Generation.
- **Descripción del Alcance:** Los encabezados de las páginas principales usan New Generation Bilingual School and Institute, pero los datos de recibo generados por el backend declaran `New Generation Christian Academy`. Centralizar el nombre oficial y consumirlo desde todos los documentos y vistas.
- **Criterios de Aceptación:** Recibos, facturas y documentos institucionales usan exactamente la marca oficial configurada; no quedan nombres alternativos o anteriores en los documentos generados; prueba de renderizado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-138 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-138] Corregir cierres de caja y conciliación bancaria por sesión/cuenta
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-138 (REQ-EXP-013).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordCashBankMovement`, `closeCashSession`, `getCashBankSummary`, `performBankReconciliation`, `MovimientosCajaBancos`, `CierresCaja`.
- **Descripción del Alcance:** `closeCashSession` suma todos los movimientos con estado Registrado sin filtrar por sesión/fecha ni distinguir efectivo de banco y no marca movimientos como cerrados; cierres posteriores vuelven a sumar movimientos históricos. `performBankReconciliation` concilia por referencia e importe sin cuenta, fecha ni estado de conciliación y no evita reutilizar una partida. `recordCashBankMovement` no usa bloqueo ni clave única.
- **Criterios de Aceptación:** Apertura/cierre con identificador y periodo; arqueo solo de movimientos de efectivo de la sesión; movimientos cerrados no vuelven a entrar en otro cierre; conciliación por cuenta, fecha, importe y referencia con estado único; bloqueo/idempotencia; pruebas de cierres consecutivos y partidas duplicadas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-139 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-139] Impedir bypass de autorización en cuentas por pagar y three-way match
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-139 (REQ-EXP-013).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordAccountsPayableExpense`, `verifyThreeWayMatch`, `recordPurchaseReceipt`, `modifyPurchaseOrderAmount`, `generatePurchaseOrderPDF`.
- **Descripción del Alcance:** `verifyThreeWayMatch` utiliza `authRole` del payload para autorizar diferencias; `recordAccountsPayableExpense` acepta `bypassConciliacion` sin validar autorización de servidor y deja aprobada una obligación si no se envía orden/partidas. No se verifica factura duplicada por proveedor. `generatePurchaseOrderPDF` devuelve una URL fija de dominio sin crear un archivo PDF real.
- **Criterios de Aceptación:** Usar exclusivamente `_verifiedRole`; el bypass requiere permiso explícito y motivo auditado; compras con orden exigen recepción y factura coincidentes; gastos sin orden usan flujo de aprobación independiente; factura de proveedor única; PDF real con URL verificada; pruebas de rol falsificado y bypass.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-141 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-141] Actualizar cálculo de nómina a parámetros legales hondureños vigentes y versionados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-141 (REQ-EXP-014).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; tabla de políticas de nómina.
- **Dependencias Expuestas:** `calculatePayrollPeriod`, deducciones IHSS/RAP/ISR, horas extras y aportaciones patronales.
- **Descripción del Alcance:** El cálculo usa IHSS trabajador 3.5%, patrono 7.2% y techo L 10,317.38; el último comunicado oficial IHSS revisado establece para 2025 5% trabajador, 8.7% patrono y techo L 11,903.13. El ISR usa tramos anteriores a la tabla progresiva SAR 2026. RAP se calcula con un techo fijo 10,317.38 sin distinguir los techos publicados por RAP y no se encontró el aporte patronal del 4% al Fondo de Reserva Laboral creado por Decreto 47-2024. Las horas extras se multiplican por 1.25 sin diferenciar jornada diurna/nocturna/feriado.
