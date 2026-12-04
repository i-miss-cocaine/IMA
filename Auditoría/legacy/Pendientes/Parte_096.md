- **Descripción del Alcance:** `configureSARAuthorizedCAI` registra rangos sin validar formato, inicio/fin, solapamientos o vencimiento. `createFiscalInvoice` acepta CAI inactivo si el cliente lo especifica, permite sobrescribir rangos/fecha/numeroFactura desde payload, no exige que el número coincida con el siguiente correlativo ni comprueba unicidad; tampoco verifica que reciboCajaId corresponda a un pago confirmado y no facturado. La tasa ISV también puede venir del cliente. La separación de hojas entre recibos internos y FacturasFiscales sí existe, pero el control fiscal debe ser autoritativo en servidor.
- **Criterios de Aceptación:** Solo se emite con CAI activo y vigente; rango autorizado proviene de la hoja y no del payload; el correlativo siguiente se genera en servidor y queda dentro del rango; no se permiten duplicados ni saltos no autorizados; el pago asociado existe, está confirmado y no tiene factura previa; tasas tributarias provienen de política configurada; pruebas de expiración, rango agotado, CAI inactivo y concurrencia.
- **Estado:** [ ] Pendiente

### [AUD-NG-136] Restringir estados de cuenta, comprobantes, recibos y facturas a la familia autorizada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-136 (REQ-EXP-011/012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`; módulo de relaciones familiares.
- **Dependencias Expuestas:** `validateContextualAccess`, `getStudentAccountStatement`, `getPaymentVouchers`, `generatePaymentReceiptPDF`, `getFiscalInvoices`, `uploadPaymentVoucher`, `getStudentEnrollmentHistory`, `RelacionesFamiliares`.
- **Descripción del Alcance:** Padre/Tutor/Responsable tienen permisos para consultar estados de cuenta, comprobantes, recibos y facturas, pero en ACCOUNTING validateContextualAccess solo restringe al Estudiante cuando se envía userId; no verifica vínculos familiares. getFiscalInvoices devuelve todas las facturas si no hay filtros y permite buscar cualquier facturaId; generatePaymentReceiptPDF busca cualquier reciboId/pagoId; getPaymentVouchers puede devolver todos los comprobantes si el familiar no envía userId. Además, ACADEMIC permite getStudentEnrollmentHistory a Padre/Tutor/Responsable; la función acepta userId del payload y solo lo sustituye para Estudiante/Alumno, mientras validateContextualAccess no valida relación familiar.
- **Criterios de Aceptación:** Estudiante solo accede a su cuenta/recibos/facturas/matrícula; Padre/Tutor/Responsable solo a hijos o representados vinculados activamente y con los permisos financieros aplicables; los identificadores de recibo/factura/matrícula no permiten IDOR; consultas sin filtros no devuelven información global; pruebas cruzadas entre familias y estudiantes.
- **Ampliación C1.73:** getStudentEnrollmentHistory (ACADEMIC) devuelve matrículas y cargos del userId indicado; los roles Padre/Tutor/Responsable están autorizados, pero no existe comprobación de vínculo familiar en el validador académico. Se incorpora al alcance de aislamiento financiero/familiar ya existente.
- **Estado:** [ ] Pendiente

### [AUD-NG-137] Unificar el nombre institucional en recibos y documentos financieros
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-137 (REQ-EXP-007).
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; configuración central de marca y plantillas documentales.
- **Dependencias Expuestas:** `generatePaymentReceiptPDF`, datos de institución, `manifest.json` y marca New Generation.
- **Descripción del Alcance:** Los encabezados de las páginas principales usan New Generation Bilingual School and Institute, pero los datos de recibo generados por el backend declaran `New Generation Christian Academy`. Centralizar el nombre oficial y consumirlo desde todos los documentos y vistas.
- **Criterios de Aceptación:** Recibos, facturas y documentos institucionales usan exactamente la marca oficial configurada; no quedan nombres alternativos o anteriores en los documentos generados; prueba de renderizado.
- **Estado:** [ ] Pendiente


### [AUD-NG-138] Corregir cierres de caja y conciliación bancaria por sesión/cuenta
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-138 (REQ-EXP-013).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordCashBankMovement`, `closeCashSession`, `getCashBankSummary`, `performBankReconciliation`, `MovimientosCajaBancos`, `CierresCaja`.
- **Descripción del Alcance:** `closeCashSession` suma todos los movimientos con estado Registrado sin filtrar por sesión/fecha ni distinguir efectivo de banco y no marca movimientos como cerrados; cierres posteriores vuelven a sumar movimientos históricos. `performBankReconciliation` concilia por referencia e importe sin cuenta, fecha ni estado de conciliación y no evita reutilizar una partida. `recordCashBankMovement` no usa bloqueo ni clave única.
- **Criterios de Aceptación:** Apertura/cierre con identificador y periodo; arqueo solo de movimientos de efectivo de la sesión; movimientos cerrados no vuelven a entrar en otro cierre; conciliación por cuenta, fecha, importe y referencia con estado único; bloqueo/idempotencia; pruebas de cierres consecutivos y partidas duplicadas.
- **Estado:** [ ] Pendiente

### [AUD-NG-139] Impedir bypass de autorización en cuentas por pagar y three-way match
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-139 (REQ-EXP-013).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordAccountsPayableExpense`, `verifyThreeWayMatch`, `recordPurchaseReceipt`, `modifyPurchaseOrderAmount`, `generatePurchaseOrderPDF`.
- **Descripción del Alcance:** `verifyThreeWayMatch` utiliza `authRole` del payload para autorizar diferencias; `recordAccountsPayableExpense` acepta `bypassConciliacion` sin validar autorización de servidor y deja aprobada una obligación si no se envía orden/partidas. No se verifica factura duplicada por proveedor. `generatePurchaseOrderPDF` devuelve una URL fija de dominio sin crear un archivo PDF real.
- **Criterios de Aceptación:** Usar exclusivamente `_verifiedRole`; el bypass requiere permiso explícito y motivo auditado; compras con orden exigen recepción y factura coincidentes; gastos sin orden usan flujo de aprobación independiente; factura de proveedor única; PDF real con URL verificada; pruebas de rol falsificado y bypass.
- **Estado:** [ ] Pendiente

### [AUD-NG-140] Vincular autoservicio, asistencia y recibos de nómina a la identidad verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-140 (REQ-EXP-014).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `getEmployeeSelfServicePortal`, `recordStaffCheckIn`, `getStaffAttendanceLogs`, `generatePayrollReceiptPDF`, `_verifiedUserId`, `_verifiedRole`.
- **Descripción del Alcance:** El autoservicio confía en `authRole` y `authUserId` del cliente; el registro de asistencia acepta `empleadoId` y horario esperado desde payload; el empleado puede consultar logs sin indicar empleadoId y obtener registros globales; la generación de recibo acepta empleadoId arbitrario y devuelve una URL de PDF no generada.
- **Criterios de Aceptación:** Empleado usa siempre `_verifiedUserId`; el horario esperado proviene de contrato/horario autorizado; solo RRHH/roles autorizados registran asistencia de terceros; el empleado solo consulta su asistencia/boleta; PDF real y privado; pruebas IDOR y suplantación.
- **Estado:** [ ] Pendiente

### [AUD-NG-141] Actualizar cálculo de nómina a parámetros legales hondureños vigentes y versionados
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-141 (REQ-EXP-014).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; tabla de políticas de nómina.
- **Dependencias Expuestas:** `calculatePayrollPeriod`, deducciones IHSS/RAP/ISR, horas extras y aportaciones patronales.
- **Descripción del Alcance:** El cálculo usa IHSS trabajador 3.5%, patrono 7.2% y techo L 10,317.38; el último comunicado oficial IHSS revisado establece para 2025 5% trabajador, 8.7% patrono y techo L 11,903.13. El ISR usa tramos anteriores a la tabla progresiva SAR 2026. RAP se calcula con un techo fijo 10,317.38 sin distinguir los techos publicados por RAP y no se encontró el aporte patronal del 4% al Fondo de Reserva Laboral creado por Decreto 47-2024. Las horas extras se multiplican por 1.25 sin diferenciar jornada diurna/nocturna/feriado.
- **Criterios de Aceptación:** Tasas y techos configurables/versionados por ejercicio, régimen y tipo de empresa; actualizar tabla ISR SAR 2026; IHSS/RAP/Reserva Laboral conforme a normativa vigente y excepciones aplicables; reglas diferenciadas de horas extras; trazabilidad de fuente/fecha de cada política; pruebas unitarias con casos oficiales y validación por responsable contable/legal.
- **Estado:** [ ] Pendiente

### [AUD-NG-142] Hacer transaccionales y auditables los movimientos de inventario, requisiciones y mantenimiento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-142 (REQ-EXP-015).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordInventoryMovement`, `transferInventoryStock`, `confirmTransferReceipt`, `deliverMaterialRequisition`, `reconcilePhysicalCount`, `manageMaintenanceOrder`, `registerAssetDisposal`, `manageAssetItem`.
- **Descripción del Alcance:** `confirmTransferReceipt` acepta cantidad recibida superior a la despachada e infla stock. `deliverMaterialRequisition` entrega solicitudes sin exigir estado aprobado, no usa lock y descuenta desde el nombre del departamento como si fuera almacén. `reconcilePhysicalCount` no bloquea ni impide repetir una conciliación, por lo que vuelve a aplicar ajustes. `manageMaintenanceOrder` puede descontar repuestos otra vez al actualizar una orden ya completada. `recordInventoryMovement` trata tipos desconocidos como ajuste absoluto de stock. La baja de activos carece de idempotencia/lock y el catálogo permite sobrescribir custodio/estado sin historial.
- **Criterios de Aceptación:** Recepción no supera cantidad despachada y discrepancias requieren motivo; requisición solo se entrega tras aprobación y desde almacén válido; conteo conciliado una sola vez bajo lock; repuestos se descuentan una sola vez por orden; tipos de movimiento whitelist; bajas idempotentes y autorizadas; cambios patrimoniales conservan historial; pruebas de doble ejecución y stock negativo/inflado.
- **Estado:** [ ] Pendiente


### [AUD-NG-143] Corregir contrato de noticias, audiencia, vigencia y permisos de Secretaría
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-143 (REQ-EXP-016).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `js/teacher.js`; `js/index-ui.js`; `teacher-dashboard.html`.
- **Dependencias Expuestas:** `getNews`, `createNews`, `updateNewsStatus`, `nav-news`, `renderNewsHTML`, `fetchNewsManagement`.
- **Descripción del Alcance:** Hay dos declaraciones de `getNews`; la posterior devuelve `noticias`, mientras la UI espera `data`. El frontend compara estado `Activo` y campo `fechaExpiracion`, pero el backend usa `Activa` y `fechaFin`. El formulario solo envía título/categoría/imagen/contenido, por lo que la audiencia queda Todos/Todas y no hay fecha de expiración. La consulta pública no filtra audiencia si no recibe grado/sección. Además, el backend usa rol `Secretaría` y el control de teacher.js compara `Secretaria`.
- **Criterios de Aceptación:** Un único contrato DTO; UI y backend comparten nombres de campos/estados; formulario captura audiencia, grado, sección y vigencia; consulta pública solo devuelve comunicados públicos, consulta autenticada filtra por audiencia; solo roles autorizados publican/gestionan; pruebas por audiencia, expiración y rol con/sin acento.
- **Estado:** [ ] Pendiente

### [AUD-NG-144] Completar health checks ping-pong para todos los microservicios reales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-144 (REQ-EXP-017).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/api.js`; `js/developer.js`; `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; `backend/developer-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/config.js`.
- **Dependencias Expuestas:** `checkMicroserviceHealth`, `checkAllMicroservicesHealth`, acción `ping`, `getServiceHealthDiagnostics`, `SERVICE_URLS`.
- **Descripción del Alcance:** El monitor mide round-trip para USER/ACADEMIC/TASK/EXAM, pero TASK y EXAM no implementan la acción ping; DEVELOPER tampoco y su getServiceHealthDiagnostics devuelve PASS fijo sin probar conectividad/permisos; ACCOUNTING sí tiene ping pero se omite del monitor y su URL está placeholder. La lista de servicios monitorizados no refleja la arquitectura actual de seis servicios.
- **Criterios de Aceptación:** Cada microservicio expone ping autenticado con timestamp y prueba real de acceso a su dependencia crítica; monitor dinámico incluye todos los servicios registrados; latencia y fallback distinguidos; no se muestran PASS simulados; endpoint placeholder se marca como no desplegado; pruebas online/offline/timeout por servicio.
- **Estado:** [ ] Pendiente

### [AUD-NG-145] Conectar bitácora central real, filtros y sanitización de datos sensibles
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-145 (REQ-EXP-018).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/developer-service/Code.gs`; `js/developer.js`; `js/api.js`.
- **Dependencias Expuestas:** `logStructuredEvent`, `sanitizePayloadForLog`, `getStructuredLogs`, `getCentralizedLogs`, `renderStructuredLogsTable`.
- **Descripción del Alcance:** El backend USER devuelve campos ingleses (service/functionName/severity/errorCode/message/payload/userRole), pero developer.js espera campos españoles; la UI envía severidad/servicio/limit y el backend solo lee severity/startDate/endDate, por lo que los filtros no funcionan. La sanitización solo enmascara credenciales, no PII/RTN/cuentas/datos financieros. developer-service.getCentralizedLogs devuelve dos logs de muestra hardcodeados y marcar resuelto solo responde éxito sin persistir. La UI usa fallback con registros ficticios.
- **Criterios de Aceptación:** DTO único y filtros por servicio/severidad/fecha/límite funcionales; logs centrales leídos de fuente persistente; marcar resuelto persiste auditoría sin alterar evento original; sanitización de PII y datos financieros definida por esquema; sin registros ficticios como fallback; pruebas de filtros, campos y sanitización.
- **Ampliación C1.84 / TAREA-F4-P1-09:** La vista \`openSecurityAndComplianceDashboardModal\` (js/ui-common.js 5616-5760) construye filas mediante \`innerHTML\` e interpola directamente \`evt.eventId\`, \`evt.eventType\`, \`evt.userId\`, \`evt.module\`, \`evt.action\`, \`evt.details\` y \`err.message\`, sin escape contextual visible. Debido al desajuste de columnas ya documentado, \`evt.module\` puede recibir el JSON de \`eventData\` de \`registerAndDispatchEvent\`; si contiene marcado, el navegador podría interpretarlo como HTML. No se ejecutó prueba XSS en navegador. Se amplía AUD-NG-145 por renderizado seguro de datos de bitácora; no crear un hallazgo de logs duplicado.
