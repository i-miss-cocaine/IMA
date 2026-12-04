## Fase 5 - Revalidación de notificaciones de admisión (TAREA-F5-011, C1.207)

- Se confirma la separación de despliegues USER y ACADEMIC en `js/config.js` (216-241): URLs distintas y directriz de un proyecto Apps Script por carpeta backend. La llamada global de ACADEMIC a `sendMultiChannelNotification` no constituye integración interservicio autenticada.
- Flujo adicional H10: USER/`sendMultiChannelNotification` guarda `targetUser/targetEmail` en `BandejaNotificaciones`; USER/`getAdmissionNotificationLogs` devuelve `usuarioDestino/emailDestino`; `js/secretary.js` los interpola en `container.innerHTML` sin escape en el destino (1384) y estado (1386). Riesgo estático de XSS almacenado.
- Tarea derivada local F5-011-A10: renderizado seguro del historial de notificaciones en Secretaría; ampliar AUD-NG-177/TASK-475 y AUD-NG-145. Criterios en el informe individual.
- Dictamen F5-011 revalidado: NO CUMPLE. A01-A10 permanecen pendientes; no se modificó código ni pruebas.


## C1.208 - TAREA-F5-012: seguimiento de aspirantes en Portal Familiar

### Rutas y contratos inspeccionados
- `student-dashboard.html` SHA 6379ea0ed39d71b89747a0280bb925fdf12202c1: contiene el dashboard de Estudiante, pero no declara los nodos `family-student-switcher-container`, `family-student-switcher`, `family-applicant-tracking-container` ni `family-consolidated-summary-container`.
- `js/student.js` SHA e2888cea60322e49a40b89adadb8010489605dcc: DOMContentLoaded limita student-dashboard a Estudiante/Alumno (27-35); `initFamilyStudentSwitcher` (184-250) exige nodos inexistentes, llama USER/getGuardianStudents y USER/getGuardianApplicants, y transforma errores a `{data:[]}`; invocación en 745. `renderApplicantTrackingPanel` (252-350) consulta lista familiar y luego usa ACADEMIC/getPublicAdmissionStatus como fallback público.
- USER `getGuardianApplicants` SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f, 3583-3622: actor verificado para Padre/Tutor/Responsable; filtra por email y por subcadena de UID en nombreResponsable; devuelve campos personales y observaciones sin clasificación pública. No consulta relación familiar activa.
- ACADEMIC `PUBLIC_ACTIONS` (265) permite getPublicAdmissionStatus/getAdmissionDraft sin token. getPublicAdmissionStatus (1510-1545) acepta código/DNI y devuelve nombre/estado/expedienteId. getAdmissionDraft (1482-1508) selecciona por emailResponsable/draftKey y devuelve draftData.
- ACADEMIC `validateContextualAccess` (465-523) no incluye solicitudId/expedienteId en targetStudentId; `getStudentDocuments` (10829-10890) filtra por IDs arbitrarios y devuelve Drive URLs/IDs; roles familiares tienen permiso estático para getStudentDocuments, pero no para uploadStudentDocument/getAdmissionInterviews.
- ACADEMIC `getAdmissionInterviews` (1645-1667) no tiene llamada desde js/student.js; no hay lectura familiar scoped de entrevistas/evaluaciones.
- USER `getFamilyConsolidatedSummary` (3629-3695) suma cargos por userId de estudiantes vinculados; ACCOUNTING `getAdmissionFinancialStatus` SHA 38b979d41596b85e888b4a7060b37bbac0840a28, 2339-2397 filtra por solicitudId. Ambos usan CargosEstudiante sin discriminador explícito; se considera separación parcial, no fuga probada.
- Suites revisadas: academic-grading-suite.js SHA a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683; sin pruebas F5-012.
### Dependencias existentes (sin duplicar)
- F5-009-A01/A03/A06/A08; AUD-NG-036 y AUD-NG-222 para vínculo/ABAC.
- AUD-NG-002 para PUBLIC_ACTIONS y borradores; AUD-NG-145 para bitácora/PII; AUD-NG-161 para pruebas.
- F5-006-A01/A03, TASK-140/TASK-142/TASK-146/TASK-153 para documentos y acceso.
- F5-007-A02/A05 para entrevistas, autorización y renderizado.
- F5-008-A04/A05 para consulta y respuesta familiar a ofertas; esta cobertura no se duplica.
### Dictamen
TAREA-F5-012 NO CUMPLE. Subtareas locales F5-012-A01..A08 pendientes. Hallazgos H1-H11 y matriz detallada en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-012.md.


## Fase 5 - Integración financiera de admisiones (TAREA-F5-013, C1.209)

### Rutas y contratos inspeccionados
- ACCOUNTING `getAdmissionFinancialStatus` (2339-2397) consulta `CargosEstudiante` y `ComprobantesPago` por solicitudId; no verifica relación familiar. ROLE_PERMISSIONS (198-210) permite la acción a Padre/Tutor/Responsable.
- ACCOUNTING `createAdmissionCharge` (2398-2420, 2760-2780) permite monto/concepto/descuento del payload; usa columna UserId para solicitudId y columna FechaVencimiento para repetirlo; deduplicación no atómica. El permiso también se concede a roles familiares.
- ACCOUNTING `uploadPaymentVoucher`/`reviewPaymentVoucher` (4100-4220) es genérico; la revisión cambia estado antes de registrar pago. `recordStudentPayment` (3891-3965) no es un flujo transaccional específico de admisión.
- USER `submitJointFamilyPayment` (3700-3765) crea comprobante de pago conjunto para estudiantes; no acepta solicitudId. `submitFamilyScholarshipApplication` (3767-3810) escribe `BecasYDescuentosFamiliares`; ACCOUNTING aplica descuentos desde `SolicitudesDescuentoBeca`.
- USER `getFamilyConsolidatedSummary` (3629-3705) agrega estudiantes vinculados, no aspirantes. UI `loadApplicantFinancialStatus` (js/student.js 340-390) muestra consulta individual; no hay formulario de pago/beca asociado al aspirante.
- ACADEMIC `convertAdmissionToStudent` (2157-2382) crea expediente y matrícula/cargo inicial, pero no migra pagos, comprobantes ni becas de admisión.
- `tests/regression/academic-grading-suite.js` y `modular-dashboard-suite.js` no contienen cobertura F5-013.
### Dependencias existentes (sin duplicar)
- TASK-001/F15-Task01: ampliar configuración/clasificación de conceptos con conceptos de admisión.
- TASK-002/F15-Task02: ampliar atomicidad/idempotencia y convivencia de cargos de admisión y matrícula.
- TASK-003/F15-Task03: ampliar reversión/regularización de pagos de admisión.
- AUD-NG-036/AUD-NG-222 para vínculo/ABAC; AUD-NG-145 para trazabilidad financiera; AUD-NG-161 para pruebas.
- Coordinar F5-012-A01/A02/A03/A07. No crear IDs globales duplicados.
### Dictamen
TAREA-F5-013 NO CUMPLE. Subtareas locales F5-013-A01..A10 pendientes. Hallazgos H1-H11 y matriz de 14 requisitos/8 criterios en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-013.md.


## TAREA-F5-014 - trazabilidad de admisiones y notificaciones de auditoría (C1.210)

### Ruta de escritura y lectura de HistorialCambiosEntidad
- ACADEMIC/createAdmissionRequest -> LogsSistema (ADMISSION_CREATED); no llama recordEntityChangeLog.
- ACADEMIC/updateAdmissionStatus -> recordEntityChangeLog + logStructuredEvent; ACADEMIC/reopenAdmissionRequest -> ambos.
- ACADEMIC/convertAdmissionToStudent -> LogsSistema (ADMISSION_CONVERTED); no llama recordEntityChangeLog.
- ACADEMIC/uploadStudentDocument -> LogsSistema (DOCUMENT_UPLOADED); updateDocumentStatus/getStudentDocuments/getSecureDocumentStream no generan evento de auditoría de acceso.
- USER/recordEntityChangeLog (2715-2744) y USER/getEntityAuditHistory (2745-2795) esperan columnas [cambioId, entityType, entityId, accion, valoresAnteriores, valoresNuevos, ejecutadoPor, fechaCambio, correlationId].
- ACADEMIC/recordEntityChangeLog (1568-1595) escribe [HistorialID, Fecha, EntidadTipo, EntidadID, Accion, ValorAnteriorJSON, ValorNuevoJSON, UsuarioResponsable, CorrelationID]. USER/ACADEMIC comparten SPREADSHEET_ID; el lector interpreta las columnas académicas desplazadas y no encuentra solicitudId.
- Acción correctiva local: F5-014-A01. Unificar esquema y migrar sin perder filas.

### Correlación y bitácora distribuida
- USER/recordTraceabilityLog (4548-4573) -> BitacoraTraceability; USER/getTraceabilityCorrelationLogs (4575-4615) consulta por correlationId/estado/servicio.
- El endpoint está en dispatcher, pero no se localizaron productores automáticos en ACADEMIC, ACCOUNTING, TASK o EXAM.
- js/api.js/fetchApi (1-181) no crea ni propaga correlationId.
- ACADEMIC status/reopen llaman recordEntityChangeLog sin correlationId compartido; el helper genera un CORR local.
- Acciones: F5-014-A03/A04; ampliar AUD-NG-145 y coordinar AUD-NG-083.

### Privacidad, integridad y consulta
- USER/sanitizeValueForAudit (2698-2713) y ACADEMIC/ACCOUNTING sanitizePayloadForLog solo cubren claves de credenciales; no DNI/identificación, email, teléfono o fecha de nacimiento.
- ACADEMIC recordEntityChangeLog no llama sanitizador.
- HistorialCambiosEntidad y BitacoraTraceability usan appendRow, sin protección de hoja/rango ni cadena hash verificable; ACL productiva no inspeccionada.
- USER/getEntityAuditHistory no está en ROLE_PERMISSIONS estática de Secretaría/Dirección; MatrizPermisosRoles externa puede modificar el resultado.
- getEntityAuditHistory usa limit, sin page/cursor; getPaginatedAuditLogReport solo lee BitacoraEventos/BitacoraTraceability, no HistorialCambiosEntidad.
- Acciones: F5-014-A05/A06/A08/A09; ampliar AUD-NG-145 y AUD-NG-222/TASK-502.

### UI y pruebas
- dashboard-secretaria.html carga config.js, persistence.js, api.js, ui-common.js y secretary.js. Ninguno define window.escapeHtml.
- secretary.js/loadAdmissionAuditTrail (1187-1225) interpola ejecutadoPor sin escape y deja fallback sin escape para accion/valoresNuevos.
- Las suites academic-grading-suite.js y modular-dashboard-suite.js no contienen F5-014 ni pruebas de esquema, diff, PII, RBAC, paginación, correlación, inmutabilidad o acceso documental.
- Acciones: F5-014-A10/A11; ampliar AUD-NG-161 y coordinar F5-011-A10/AUD-NG-145.

### Reconciliación
- F5-011-A07 (trazabilidad append-only) y F5-011-A10 (XSS del historial de notificaciones) se amplían por referencia, sin duplicar sus objetivos.
- F5-012-A07 cubre semántica del timeline y errores del Portal Familiar.
- F5-013-A09 cubre trazabilidad/contabilidad financiera.
- TASK-474/TASK-475 mantienen outbox/notificaciones y plantillas/PII; no sustituyen el registro de auditoría.
- AUD-NG-145 y AUD-NG-161 conservan sus causas transversales; AUD-NG-222/TASK-502 mantiene el motor ABAC.


## TAREA-F5-015 - guardado automático de borradores y recuperación de solicitudes (C1.211)

### Persistencia y recuperación
- admision.html/triggerAdmissionAutoSave (683-715) usa debounce de 3 s y solo entonces escribe localStorage; no cumple copia local inmediata ni debounce requerido de 5 s para sincronización.
- admision.html/restoreAdmissionDraftOnLoad (717-739) toma keys[0], no consulta ACADEMIC/getAdmissionDraft y no vincula el borrador a identidad autenticada. No hay recuperación nube en la interfaz.
- El fallback draft_local es común; las claves incluyen email o DNI; el formulario serializado incluye datos personales y no hay limpieza/expiración del prefijo.
- El helper setupUnsavedChangesProtection existe en ui-common.js, pero admision.html no lo inicializa.

### Seguridad y API
- ACADEMIC PUBLIC_ACTIONS (265) contiene saveAdmissionDraft/getAdmissionDraft; validateRolePermission (524-525) retorna autorizado antes de verificar token.
- saveAdmissionDraft (1433-1479) y getAdmissionDraft (1482-1506) confían en draftKey/emailResponsable; el lector devuelve draftData íntegro y el escritor puede actualizar una fila sin probar titularidad.
- AUD-NG-002 ya cubre la retirada de estas operaciones de PUBLIC_ACTIONS, la identidad por claims y la propiedad/capacidad opaca. Ampliar por referencia; no crear ID global duplicado.

### Sincronización, concurrencia y ciclo de vida
- js/api.js/fetchApi (11-181) reintenta hasta dos veces determinados errores de red, pero no mantiene cola durable ni reintenta al recuperar conexión. Devuelve JSON status:error como resultado ordinario.
- admision.html marca “Borrador guardado en nube” sin comprobar res.status.
- ACADEMIC/saveAdmissionDraft lee/encuentra y actualiza o appendRow sin LockService ni versión; dos altas simultáneas pueden duplicar y las ediciones concurrentes pueden sobrescribirse.
- ACADEMIC/createAdmissionRequest marca Consumido el borrador remoto (1090-1101); el submit del HTML no elimina la copia local. La restauración posterior puede revivir datos ya enviados.
- La UI no presenta guardado manual ni fecha/hora; la restauración solo asigna input.value para valores truthy y no restaura checked en checkbox/radio.

### Pruebas y acciones
- academic-grading-suite.js y modular-dashboard-suite.js no contienen F5-015 ni tests de save/get/BorradoresAdmision.
- Acciones locales: F5-015-A01 recuperación cloud autorizada; A02 persistencia inmediata/debounce; A03 privacidad y aislamiento local; A04 cola/reintentos y respuesta veraz; A05 guardado manual/indicador; A06 upsert atómico/conflictos; A07 limpieza del ciclo de vida; A08 serialización/restauración; A09 pruebas conductuales.
- Reconciliar seguridad con AUD-NG-002, pruebas con AUD-NG-161 y protección de formularios con T-UX-03/T-UX-17/T-UX-10. No duplicar IDs globales.

### Dictamen
TAREA-F5-015 NO CUMPLE. Hallazgos H1-H12 y nueve subtareas locales pendientes en AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-015.md.


## TAREA-F5-016 - accesibilidad WCAG 2.2 AA y adaptación móvil de admisiones (C1.212)

### Flujo de interfaz y stepper
- admision.html: stepper step-node-1..4 (71-97); form-step-1..4 (102-294). La especificación de completadas.md exige seis pasos; faltan requisitos documentales y confirmación/comprobante como pasos independientes.
- goToStep (453-509) valida solo el paso actual si avanza, enfoca el primer control del destino, establece aria-current después de navegar y calcula progressPct para cuatro pasos. Los nodos no se marcan con error/incompleto; la barra carece de role=progressbar y valores ARIA.
- updateSummaryCard (511-517) presenta cinco datos al entrar al paso 4. Los controles conservan valores al ocultar/mostrar sus secciones.
- handleAdmissionSubmit (539-585) deshabilita el botón y muestra spinner durante fetch; el estado se restablece en finally.

### Validación, semántica y lector de pantalla
- validateStep (414-450) solo implementa validación personalizada para pasos 1 y 2. No hay validación personalizada del paso 3. Los spans err-* no se vinculan con aria-describedby y los controles no reciben aria-invalid; el primer error no recibe foco.
- El stepper es un div genérico con aria-label; la barra no anuncia avance. aria-current no se inicializa en la carga. No hay región aria-live para cambios de paso/errores.
- El modal modal-confirm-admission se abre/cierra mediante clases (647-655). El helper puede añadir role=dialog/aria-modal tras goToStep, pero no define nombre accesible, foco inicial, confinamiento ni retorno al disparador.
- js/ui-common.js/auditAndFixAccessibility (5248-5300) inspecciona botones/enlaces role=button, ciertos diálogos y campos de modal-student-file; no verifica contraste, labels/errores, stepper, progreso, aria-live ni conformidad WCAG. admision.html solo lo llama dentro de goToStep (505-508), no al render inicial ni desde switchTab.

### Contraste y responsividad
- admision.html usa text-gray-400 y text-red-500 en texto pequeño. Con paleta Tailwind predeterminada: #9ca3af sobre blanco ≈2.54:1; #ef4444 sobre blanco ≈3.76:1. Ambos no alcanzan 4.5:1 para texto normal.
- Hay viewport meta, grids responsive y breakpoints globales en css/style.css; body usa overflow-x:hidden (67-78), que puede ocultar overflow sin corregir la causa. No se ejecutaron viewports 320px, orientación ni zoom.
- css/style.css ofrece :focus-visible y prefers-reduced-motion; existe prefers-contrast:high, pero la vista no demuestra el contraste efectivo de todos sus textos/estados ni el requisito TASK-258 de prefers-contrast:more.

