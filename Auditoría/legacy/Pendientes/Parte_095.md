- **Criterios de Aceptación:** Un docente no puede calificar entregas de otro docente; cada rectificación conserva valor anterior/nuevo, actor, fecha y motivo; las consultas de actividad usan identidad verificada y ámbito asignado; pruebas cubren cambio de nota y acceso cruzado.
- **Estado:** [ ] Pendiente

### [AUD-NG-125] Preservar historial inmutable de correcciones de asistencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-125 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de asistencia.
- **Dependencias Expuestas:** `saveClassAttendance`, `saveDailyAttendance`, `RegistrosAsistencia`, actor autenticado y registro de auditoría.
- **Descripción del Alcance:** Las funciones de guardado actualizan en sitio los campos de asistencia de una sesión/estudiante y reemplazan la marca temporal; no conservan el estado anterior ni registran quién realizó la corrección. Añadir un historial append-only antes de modificar una fila existente, sin impedir correcciones autorizadas.
- **Criterios de Aceptación:** Cada corrección conserva estado/observación/justificación anterior y nuevo, actor, fecha y motivo; la fila actual refleja el último estado; los registros de auditoría no se editan ni borran; pruebas cubren múltiples correcciones y concurrencia.
- **Estado:** [ ] Pendiente

### [AUD-NG-126] Unificar el orden de actividades por fecha límite en la vista expandida
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-126 (REQ-EXP-006).
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/student.js`; pruebas de interfaz del dashboard estudiantil.
- **Dependencias Expuestas:** `renderSubjectNavigation`, `expandSubject`, `pendingActivities` y `renderActivitiesIntoContainer`.
- **Descripción del Alcance:** El resumen de la tarjeta ordena pendientes por fecha límite ascendente (próxima entrega primero), pero la vista expandida vuelve a ordenar todas las actividades en descendente, colocando fechas más lejanas antes que las próximas. Mantener un criterio único de prioridad en ambas vistas y ubicar fechas ausentes al final.
- **Criterios de Aceptación:** Tarjeta y vista expandida muestran las actividades pendientes en el mismo orden ascendente por vencimiento; las actividades sin fecha quedan al final; empates tienen orden estable; pruebas con fechas pasadas, próximas, futuras y nulas.
- **Estado:** [ ] Pendiente


### [AUD-NG-127] Eliminar secretos HMAC predecibles y exigir configuración segura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-127 (REQ-EXP-008).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `backend/accounting-service/Code.gs`; configuración de Script Properties de todos los microservicios que validan tokens.
- **Dependencias Expuestas:** `getAuthTokenSecret`, `SECRET_KEY`, `generateSessionToken`, `verifySessionToken`, `requestPasswordRecovery`, `resetPassword`, `DEBUG_MODE`.
- **Descripción del Alcance:** El secreto de sesión `AUTH_TOKEN_SECRET` se deriva, si falta, de `SPREADSHEET_ID` y una cadena pública fija; el ID está incluido en el código versionado. El mismo fallback está presente en ACCOUNTING. Los tokens de recuperación de USER usan además un secreto fallback literal conocido. Ambos servicios tienen DEBUG_MODE habilitado. Reemplazar ambos fallbacks por secretos criptográficamente aleatorios provisionados fuera del repositorio y hacer que el servicio falle cerrado si faltan. Rotar tokens existentes y revisar el modo DEBUG en despliegue productivo.
- **Criterios de Aceptación:** No hay secretos fallback en código; ausencia de Script Properties impide emitir/verificar tokens y devuelve error seguro; claves con entropía adecuada y rotación documentada; tokens firmados con la clave anterior quedan invalidados tras la rotación; DEBUG_MODE está desactivado en producción; pruebas demuestran que no se pueden falsificar sesiones ni recuperación de contraseña con valores públicos.
- **Estado:** [ ] Pendiente

### [AUD-NG-128] Eliminar bypass RBAC y vincular tickets a la identidad verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-128 (REQ-EXP-008).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`; pruebas de autorización.
- **Dependencias Expuestas:** `validateRolePermission`, `validateContextualAccess`, `getProblemTickets`, `submitProblemTicket`, `replyProblemTicket`, `getAutomationRules`, `_verifiedUserId`.
- **Descripción del Alcance:** La lista de acciones permitidas incondicionalmente en `validateRolePermission` omite la matriz RBAC y la validación contextual. Dentro de esa lista, `getProblemTickets` filtra por `payload.userId` y si falta devuelve todos los tickets; `replyProblemTicket` permite responder a cualquier ticket si no se envía userId; `submitProblemTicket` acepta un userId de cliente; `getAutomationRules` no realiza control de rol. Sustituir el bypass por permisos explícitos y usar exclusivamente `_verifiedUserId` para acciones personales.
- **Criterios de Aceptación:** Cada acción está asignada a roles explícitos; ausencia o falsificación de userId no amplía el acceso; usuario solo consulta/responde sus tickets; ticket de otro usuario requiere rol autorizado; solo Administrador/Desarrollador/Director acceden a reglas de automatización; las acciones no autorizadas devuelven `AUTH_PERMISSION_DENIED`; pruebas de IDOR y acceso cruzado.
- **Estado:** [ ] Pendiente


### [AUD-NG-129] Unificar matrícula y rematrícula con cargos financieros por periodo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-129 (REQ-EXP-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/secretary.js`.
- **Dependencias Expuestas:** `convertAdmissionToStudent`, `registerStudentEnrollment`, `createStudentEnrollment`, `renewStudentEnrollment`, `Matriculas`, `CargosEstudiante`.
- **Descripción del Alcance:** Existen dos flujos distintos: la conversión de admisión llama a `registerStudentEnrollment` y genera cargos, mientras `createStudentEnrollment`/`renewStudentEnrollment` crea la matrícula con bloqueo e idempotencia pero no genera ni vincula el cargo del periodo. El control de duplicados del flujo antiguo usa estudiante+concepto, sin periodo como clave explícita. Unificar los flujos y asociar cada matrícula con sus cargos del mismo periodo lectivo.
- **Criterios de Aceptación:** Matrícula inicial y rematrícula generan una sola matrícula por estudiante/periodo y los cargos correspondientes; clave única por estudiante+periodo+concepto; las operaciones repetidas son idempotentes; becas, descuentos y exoneraciones se aplican según vigencia; historial por periodo permanece consultable; pruebas de reintento y concurrencia.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** `registerStudentEnrollment` (Academic, 12670) no adquiere LockService ni reserva una clave idempotente. Primero actualiza/añade la fila de `Matriculas` y después añade cargos a `CargosEstudiante` mediante escrituras separadas, sin rollback ni estado recuperable si falla una escritura intermedia. `existingCargos` se lee una sola vez antes del bucle y no se actualiza tras cada alta, por lo que conceptos repetidos en el mismo payload pueden superar la deduplicación local. La ruta nueva `createStudentEnrollment` sí bloquea, pero admite `skipLock`; doPost solo lo elimina cuando `isInternalCall` es falso y no acredita que esa bandera provenga de una llamada interna autenticada.
- **Criterios adicionales:** unificar ambas rutas en una operación atómica o con saga/reanudación explícita; bloquear la lectura-verificación-escritura de matrícula y cargos; reservar clave idempotente por estudiante+periodo+concepto; evitar duplicados dentro del mismo lote; no aceptar banderas de omisión de lock desde payload externo; reconciliar fallos parciales sin duplicar matrícula ni cargos.

- **Estado:** [ ] Pendiente

### [AUD-NG-130] Respetar permisos financieros y aplicar beneficios por periodo sin mutar consultas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-130 (REQ-EXP-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/student.js`; `student-dashboard.html`.
- **Dependencias Expuestas:** `getStudentEnrollmentHistory`, `getStudentAccountStatement`, `applyApprovedScholarshipsToCharges`, `tienePermisoFinanciero`, `tab-financial`.
- **Descripción del Alcance:** `getStudentEnrollmentHistory` devuelve cargos al estudiante sin validar `tienePermisoFinanciero`, y el dashboard muestra el saldo pendiente en el badge sin comprobar el permiso. `getStudentAccountStatement` aplica becas/descuentos modificando cargos durante una consulta de lectura; la función de aplicación no restringe los cargos al periodo de vigencia de la solicitud. Separar lectura y escritura, aplicar permisos financieros en servidor y limitar beneficios a cargos elegibles del periodo correspondiente.
- **Criterios de Aceptación:** Sin permiso financiero, el estudiante conserva acceso académico, pero no recibe saldos/cargos/comprobantes por UI ni API; las consultas no modifican hojas; los beneficios se aplican solo por una acción autorizada, al periodo/conceptos elegibles, con registro de quién/cuándo; pruebas de permiso habilitado/deshabilitado y periodos anteriores.
- **Estado:** [ ] Pendiente

### [AUD-NG-131] Configurar y verificar el endpoint real del microservicio ACCOUNTING
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-131 (REQ-EXP-010 a REQ-EXP-012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/config.js`; `js/api.js`; configuración de despliegue Apps Script; `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `SERVICE_URLS.ACCOUNTING`, `SERVICE_REGISTRY.ACCOUNTING.endpointUrl`, `fetchApi`, health check.
- **Descripción del Alcance:** La URL configurada para ACCOUNTING contiene el identificador placeholder `AKfycbzAccountingSvc`, y el registro marca el servicio como ACTIVE. No se observó una URL de despliegue real ni una página que cargue `js/accounting.js`. Configurar el deployment real, validar el endpoint desde el cliente y no declarar ACTIVE un servicio no comprobado.
- **Criterios de Aceptación:** URL real de Apps Script configurada en SERVICE_URLS y SERVICE_REGISTRY; health check autenticado exitoso; fetchApi resuelve acciones del servicio; no quedan placeholders en configuración activa; prueba de integración que confirma lectura y escritura en el Spreadsheet esperado.
- **Estado:** [ ] Pendiente

### [AUD-NG-132] Corregir el motor de cargos mensuales y su deduplicación por periodo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-132 (REQ-EXP-010).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`; pruebas de generación de cargos.
- **Dependencias Expuestas:** `previewBatchMonthlyCharges`, `generateBatchMonthlyCharges`, `Matriculas`, `CargosEstudiante`, tarifas y conceptos.
- **Descripción del Alcance:** El preview interpreta columnas de `Matriculas` con índices que no corresponden al esquema escrito por `registerStudentEnrollment`/`createStudentEnrollment` (grado, sección, periodo, tipo, estado, beca y observaciones). Además, la deduplicación añade claves genéricas estudiante+concepto y estudiante+mes+año, bloqueando periodos futuros o conceptos distintos del mismo mes. Cuando no encuentra tarifa, aplica un monto fijo de 1200 en vez de reportar falta de configuración. Corregir el mapeo por encabezados y usar una única clave estudiante+concepto+mes+año; no inventar tarifas.
- **Criterios de Aceptación:** El preview usa campos correctos; puede generar el mismo concepto para meses distintos y varios conceptos para un mismo mes; no duplica el mismo concepto/periodo; tarifa faltante produce error/pendiente sin cargo; pruebas con varios grados, secciones, años y conceptos.
- **Estado:** [ ] Pendiente

### [AUD-NG-133] Asegurar integridad e idempotencia atómica de pagos y abonos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-133 (REQ-EXP-010).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordStudentPayment`, `checkAndRegisterIdempotencyKey`, `saveIdempotentResult`, `CargosEstudiante`, `PagosAbonos`.
- **Descripción del Alcance:** `recordStudentPayment` no verifica que cargoId pertenezca al userId pagador, permite abonos superiores al saldo y no usa bloqueo transaccional propio. La idempotencia consulta CacheService y guarda el resultado después de ejecutar, sin reservar atómicamente la clave. El fallback de referencia `SIN-REF` puede convertir pagos distintos sin referencia en falsos duplicados. Validar propiedad y saldo, y hacer la reserva idempotente atómica.
- **Criterios de Aceptación:** El cargo pertenece al estudiante pagador; no se acepta sobrepago salvo que se registre explícitamente como crédito; cada pago tiene clave única no reutilizable; reintentos/concurrencia no duplican pagos; referencias vacías no colisionan; se conserva trazabilidad de pagos parciales, reversos y ajustes; pruebas concurrentes y de pago cruzado.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** Se confirma en `recordStudentPayment` (Accounting, 3891) que el flujo no adquiere LockService. La clave es opcional (`idempotencyKey || tokenTransaccion || referencia`); si no se proporciona, se omite la búsqueda de duplicados y se persiste igualmente. La búsqueda previa en `PagosAbonos` y el `appendRow` no forman una sección crítica, por lo que dos solicitudes simultáneas pueden superar la comprobación y registrar dos abonos. El wrapper de doPost tampoco resuelve la carrera: consulta CacheService antes del handler y guarda el resultado después.
- **Pruebas adicionales:** dos pagos simultáneos con la misma clave y sin clave; reintento tras respuesta perdida; error después de appendRow; cargo ajeno; sobrepago; referencias vacías y repetidas. Debe comprobarse un solo efecto observable en `PagosAbonos` y el estado/saldo del cargo.

- **Estado:** [ ] Pendiente


### [AUD-NG-134] Conectar el portal financiero estudiantil y generar recibos PDF correlativos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-134 (REQ-EXP-011).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `student-dashboard.html`; `js/student.js`; `js/accounting.js`; `backend/accounting-service/Code.gs`; `js/config.js`.
- **Dependencias Expuestas:** `tab-financial`, `voucher-modal`, `uploadPaymentVoucher`, `generatePaymentReceiptPDF`, `PagosAbonos`, `ComprobantesPago`.
- **Descripción del Alcance:** El portal contiene pestaña financiera y modal de comprobante, pero `student.js` solo conecta las pestañas de actividades/progreso y no registra handlers para `tab-financial` ni `voucher-modal`; `js/accounting.js` no se carga en las páginas actuales. El backend sube comprobantes, pero comparte los archivos con ANYONE_WITH_LINK. `generatePaymentReceiptPDF` devuelve un objeto JSON, no un archivo PDF; el recibo usa un número aleatorio de seis dígitos, no correlativo.
- **Criterios de Aceptación:** El estudiante consulta cargos/vencimientos, sube comprobantes desde el portal y descarga un PDF real; los archivos de comprobantes permanecen privados y se sirven solo tras autorización; el recibo tiene correlativo secuencial único con bloqueo; la UI maneja estados de revisión/aprobación/rechazo; pruebas end-to-end.
- **Estado:** [ ] Pendiente

### [AUD-NG-135] Endurecer CAI, rango y correlativo de facturación fiscal hondureña
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-135 (REQ-EXP-012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `configureSARAuthorizedCAI`, `createFiscalInvoice`, `AutorizacionesCAI`, `FacturasFiscales`, `PagosAbonos`.
