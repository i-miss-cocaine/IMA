- **Dependencias Expuestas:** CuentasPorPagarGastos, recordSupplierPayment, recordCashBankMovement, MovimientosCajaBancos, cuentaBancariaId, comprobanteUrl y AsientosContables.
- **Descripción del Alcance:** Definir una entidad persistente de pagos de proveedores con identificador único, obligación, proveedor, factura, importe, fecha, método, cuenta bancaria, referencia, URL de comprobante, actor autenticado, estado, movimiento de caja asociado y asiento contable relacionado. Cada abono debe conservarse como registro individual sin depender de texto libre en Observaciones. Persistir los campos cuentaBancariaId y comprobanteUrl y relacionarlos con el movimiento y la obligación.
- **Criterios de Aceptación:** Dos abonos de una misma factura generan dos registros independientes; cada registro conserva todos los metadatos; el historial permite reconstruir fecha, importe, cuenta, referencia y comprobante; recargar consultas conserva los datos; ningún abono previo se sobrescribe al registrar otro.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-048] Rechazar cualquier pago o nota de crédito que exceda el saldo exacto de la obligación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-048 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** recordSupplierPayment, applySupplierCreditNote, TotalMonto, SaldoPendiente y TotalAbonado.
- **Descripción del Alcance:** Sustituir la tolerancia que permite exceder el saldo por una validación monetaria estricta basada en importes normalizados a dos decimales. El pago y la nota de crédito nunca podrán exceder el saldo disponible. Definir explícitamente el tratamiento de redondeos sin permitir que el agregado de abonos supere el total liquidable. Mantener invariantes verificables entre total, saldo, pagos y créditos.
- **Criterios de Aceptación:** Un saldo de L 100.00 rechaza L 100.01 y cualquier importe superior; L 100.00 exactos liquidan el saldo; después de cualquier operación SaldoPendiente nunca es negativo y TotalAbonado nunca supera el total pagadero; las pruebas cubren límites de centavos y errores de redondeo.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-049] Garantizar consistencia atómica entre pagos, movimientos de caja y asientos contables
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-049 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** LockService, recordSupplierPayment, applySupplierCreditNote, recordCashBankMovement, recordAccountingJournalEntry, CuentasPorPagarGastos, MovimientosCajaBancos y AsientosContables.
- **Descripción del Alcance:** Rediseñar la secuencia de persistencia para que la obligación, el movimiento financiero y el asiento contable formen una operación consistente. No devolver éxito si falta cualquiera de los registros obligatorios. Implementar control de estado de operación, recuperación/reconciliación idempotente o compensación documentada ante fallos parciales, evitando que una excepción posterior deje saldos modificados sin contrapartida.
- **Criterios de Aceptación:** Si falla la escritura de movimiento o asiento, la operación no se reporta como exitosa ni deja saldo final divergente; cada pago aceptado tiene exactamente un movimiento y un asiento balanceado; las notas de crédito aceptadas tienen su asiento correspondiente; reintentos no duplican ninguno de los registros; se prueban fallos inducidos en cada punto de persistencia.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-050] Hacer obligatoria la idempotencia y validar la unicidad de referencias bancarias de pagos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-050 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** doPost, checkAndRegisterIdempotencyKey, saveIdempotentResult, recordSupplierPayment, referenciaBancaria y entidad de pagos de proveedores.
- **Descripción del Alcance:** Exigir clave de idempotencia para registrar pagos o generar una clave de operación segura en servidor; persistir la relación entre clave, firma del payload y resultado. Validar unicidad de la referencia bancaria según banco/cuenta/proveedor y período definido, con normalización y control de concurrencia. Evitar depender exclusivamente del caché temporal.
- **Criterios de Aceptación:** Un reintento idéntico devuelve el resultado original sin crear otro pago; reutilizar la misma clave con payload distinto se rechaza; una referencia bancaria ya aplicada no puede crear un segundo egreso; la unicidad persiste tras expirar caché y recargar el servicio.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-051] Implementar registro central de notas de crédito y deduplicación global por proveedor
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-051 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento contable; dashboard-contabilidad.html; js/accounting.js
- **Dependencias Expuestas:** applySupplierCreditNote, CuentasPorPagarGastos, Observaciones, numeroNotaCredito, proveedorId, factura y AsientosContables.
- **Descripción del Alcance:** Crear un registro independiente de notas de crédito comerciales con número, proveedor emisor, factura relacionada, importe, fecha, motivo, documento soporte, obligación, actor, estado de aplicación y asiento contable. Aplicar una restricción de unicidad por emisor/proveedor y número de documento, con control concurrente. Registrar el importe aplicado y su relación con el saldo sin utilizar Observaciones como fuente de verdad.
- **Criterios de Aceptación:** Una nota no puede aplicarse dos veces a la misma obligación ni a obligaciones distintas; una nota de otro proveedor con igual numeración se evalúa conforme a la clave compuesta; cada aplicación conserva evidencia y asiento; el saldo no se reduce si la nota no queda registrada íntegramente.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-052] Persistir estados de vencimiento y validar fechas de las obligaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-052 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento contable; dashboard-contabilidad.html; js/accounting.js
- **Dependencias Expuestas:** getSupplierAccountsPayableSummary, FechaVencimiento, EstadoPago, EstadoAprobacion y CuentasPorPagarGastos.
- **Descripción del Alcance:** Validar formato y obligatoriedad de fecha de vencimiento según política; distinguir fecha ausente/inválida de una obligación corriente; persistir o derivar de forma consistente el estado Vencida sin confundirlo con EstadoPago; exponer listas y conteos por rangos de 7, 15 y 30 días, con reglas de inclusión documentadas.
- **Criterios de Aceptación:** Una fecha inválida no se clasifica como Corriente; una obligación con saldo positivo y fecha pasada se identifica como Vencida en consultas y reportes; una obligación pagada no aparece como vencida; las listas y conteos por período coinciden; los estados se reconstruyen correctamente tras recargar.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-053] Implementar la interfaz operativa de cuentas por pagar, pagos y notas de crédito
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-053 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** dashboard-contabilidad.html; js/accounting.js; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** fetchApi, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote y getSupplierAccountsPayableSummary.
- **Descripción del Alcance:** Incorporar una sección de cuentas por pagar en el dashboard contable con listado y filtros por proveedor, factura, estado y vencimiento; detalle de obligación e historial de pagos; formulario para registrar abonos con cuenta, referencia y comprobante; formulario para aplicar notas de crédito; consulta de vencimientos y saldos. Respetar RBAC, validación de formularios, bloqueo de doble envío y actualización del estado tras persistencia.
- **Criterios de Aceptación:** Un usuario autorizado consulta obligaciones y vencimientos; registra abonos parciales y observa el historial; aplica notas de crédito únicas; usuarios sin permisos no ven ni ejecutan acciones; los datos sobreviven a recarga y coinciden con backend; los controles impiden doble envío.
- **Estado:** [ ] Pendiente
 
### [AUD-NG-054] Sustituir pruebas simuladas de cuentas por pagar por pruebas funcionales sobre operaciones reales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-054 (TASK-016 / F18-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression/
- **Dependencias Expuestas:** runPhase18PurchasingAndSuppliersRegressionSuite, recordAccountsPayableExpense, recordSupplierPayment, applySupplierCreditNote, getSupplierAccountsPayableSummary, SpreadsheetApp y AsientosContables.
- **Descripción del Alcance:** Reemplazar o complementar REG-F18-06 y REG-F18-08 con pruebas aisladas que invoquen las funciones reales mediante dobles controlados de persistencia o un Spreadsheet de prueba. Verificar sobrepagos en límites de centavos, duplicidad de referencias, aplicación global de notas, bloqueo por conciliación, fallos de persistencia, asientos balanceados, vencimientos y recuperación de estado. No considerar aserciones de presencia de cadenas como evidencia funcional.
- **Criterios de Aceptación:** Las pruebas ejecutan las funciones de negocio reales; verifican valores persistidos y relaciones entre hojas; incluyen fallos inducidos y reintentos; prueban permisos y casos límite; la suite demuestra que ningún pago aceptado carece de movimiento o asiento; se documentan resultados reproducibles y cobertura por requisito.
- **Estado:** [ ] Pendiente
 
---


---

## TAREAS DERIVADAS DE AUDITORÍA — TASK-038 A TASK-042 / FASE 22 (2026-11-04)

### [AUD-NG-055] Completar la validación binaria y estructural de todos los formatos autorizados
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-055 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; componente compartido de validación de archivos
- **Dependencias Expuestas:** validateFileBinaryIntegrity, Magic Bytes, MIME, PDF, JPEG, PNG, WEBP, ZIP/OOXML, uploadPaymentVoucher y submitInstitutionalFormRequest.
- **Descripción del Alcance:** Reforzar la detección de formato con firmas completas y reglas de correspondencia entre extensión, MIME y bytes reales. Exigir %PDF- completo; validar la estructura interna PDF/imagen y comprobar la integridad de paquetes DOCX/XLSX (ZIP y partes OpenXML requeridas), rechazando ZIP genérico, cabeceras truncadas, contenido desconocido y formatos incompatibles. No devolver valid:true para detectedFormat unknown. Mantener límites configurables y mensajes de rechazo específicos.
- **Criterios de Aceptación:** Un PDF sin el quinto byte esperado se rechaza; un archivo con cabecera parcial o contenido truncado se rechaza; un ZIP genérico no se acepta como DOCX/XLSX; WEBP/DOCX/XLSX deben coincidir con extensión y estructura; MIME falso no cambia la detección; los formatos no autorizados y desconocidos son rechazados.
- **Estado:** [ ] Pendiente

### [AUD-NG-056] Unificar la política de validación de adjuntos entre microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-056 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; arquitectura de servicios compartidos
- **Dependencias Expuestas:** validateFileBinaryIntegrity, uploadPaymentVoucher, submitInstitutionalFormRequest y política institucional de adjuntos.
- **Descripción del Alcance:** Definir un componente o contrato compartido de validación para todos los servicios que reciben archivos, evitando copias independientes. Asegurar que límites, extensiones, firmas, estructura, mensajes y versiones de política sean iguales y trazables en cada integración.
- **Criterios de Aceptación:** Los servicios consumen la misma política/versionado de validación; una batería común de archivos válidos e inválidos produce resultados idénticos; ningún endpoint conserva una implementación divergente o bypass no documentado.
- **Estado:** [ ] Pendiente

### [AUD-NG-057] Impedir adjuntos no validados y evitar respuestas exitosas tras fallos de Drive
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-057 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs
- **Dependencias Expuestas:** uploadPaymentVoucher, submitInstitutionalFormRequest, DriveApp, ComprobantesPago y SolicitudesTramites.
- **Descripción del Alcance:** Validar obligatoriamente todo archivo recibido, tanto Base64 como referencias externas, recuperando el contenido desde una fuente confiable antes de asociarlo al expediente. Rechazar cargas parciales (datos sin nombre o nombre sin datos), URL/ID no verificadas y fallos de almacenamiento. Diseñar persistencia consistente para que el registro no se confirme si el archivo no existe y es accesible; si una etapa posterior falla, limpiar o registrar de forma recuperable el archivo huérfano.
- **Criterios de Aceptación:** No se registra un comprobante/solicitud con adjunto inválido o no persistido; cada respuesta success contiene una referencia verificada; un fallo de Drive devuelve error y no crea un registro incompleto; los archivos huérfanos se evitan o quedan en cola de recuperación auditable.
- **Estado:** [ ] Pendiente

### [AUD-NG-058] Restringir los adjuntos institucionales a acceso privado autorizado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-058 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; políticas de Google Drive y servicio de entrega de archivos
- **Dependencias Expuestas:** DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW, ComprobantesPago, SolicitudesTramites y RBAC/ABAC.
- **Descripción del Alcance:** Sustituir la compartición pública por enlace por almacenamiento privado y entrega mediada por un endpoint que verifique sesión, rol, vínculo con expediente y autorización contextual antes de emitir o servir el archivo. Revisar también los enlaces existentes conforme a una política de migración aprobada, sin eliminar evidencia histórica.
- **Criterios de Aceptación:** Un usuario no autenticado o sin relación autorizada no puede abrir el archivo; los permisos se comprueban en cada descarga; no se generan nuevos enlaces ANYONE_WITH_LINK; se conserva trazabilidad de acceso y migración.
- **Estado:** [ ] Pendiente

### [AUD-NG-059] Calcular y verificar el hash SHA-256 sobre el PDF definitivo almacenado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-059 (TASK-039 / F22-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; Google Drive; DocumentosEscolaresEmitidos
- **Dependencias Expuestas:** generateSchoolDocument, verifySchoolDocumentByCUV, computeDocumentSHA256, DriveApp y DocumentosEscolaresEmitidos.
- **Descripción del Alcance:** Generar el archivo PDF definitivo y recuperar sus bytes reales antes de calcular SHA-256. Persistir ID de archivo, versión y hash vinculados; al verificar por CUV, recuperar el archivo y recalcular su huella actual. Si el documento cambia, marcar discrepancia y exigir nueva versión/firma; no presentar una cadena de metadatos como hash del archivo.
