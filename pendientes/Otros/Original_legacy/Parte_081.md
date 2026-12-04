- **Descripción del Alcance:** Obtener tutor y usuario que responde exclusivamente de la sesión verificada. Comprobar en RelacionesFamiliares la relación legal vigente con el estudiante para consultar, crear y responder solicitudes. Impedir tutorUserId arbitrario o TODOS como sustituto de una relación autorizada. Registrar confirmaciones con identidad autenticada y metadatos generados en servidor, sin confiar en userId o ipMetadata del cliente.
- **Criterios de Aceptación:** Un tutor no consulta solicitudes de otro cambiando tutorUserId; no crea solicitudes para estudiantes sin relación autorizada; destinatarios colectivos requieren regla institucional verificable; confirmaciones se atribuyen al usuario autenticado y sus metadatos no son falsificables; se conservan controles de vencimiento y duplicidad.

- **Ampliación de evidencia C1.57 / T-UX-16 (2026-11-06):** getAuthorizationRequests (backend/user-service/Code.gs:6036-6098) permite eludir el filtro para roles no staff: descarta una fila solo si tutorId no es TODOS, tutorId no coincide con callerId y tutorUserId no coincide con callerId. Como tutorUserId procede del payload, el usuario puede enviar su propio ID y hacer falsa la condición para solicitudes de otros tutores. Derivar tutor exclusivamente de _verifiedUserId y validar relación legal vigente; no usar TODOS como autorización implícita. Se mantiene AUD-NG-036.

- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-037 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-037] Garantizar autorización de visibilidad y prevención atómica de traslapes en el calendario institucional
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-037 (F11-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs
- **Dependencias Expuestas:** checkCalendarEventOverlap, saveInstitutionalCalendarEvent, getInstitutionalCalendarEvents, persistencia y bloqueo del calendario, reglas de visibilidad
- **Descripción del Alcance:** Impedir que permitirTraslape omita validación salvo permiso especial verificado, motivo y registro auditable. Ejecutar comprobación y persistencia en sección crítica atómica. Aplicar visibilidad al usuario autenticado sin depender del filtro visibilidad enviado por el cliente.
- **Criterios de Aceptación:** Un usuario ordinario no fuerza permitirTraslape; excepciones registran actor y justificación; solicitudes concurrentes incompatibles no guardan ambos eventos; omitir o manipular visibilidad no expone eventos privados; se prueban conflictos por horario, espacio, organizador y participantes, además de concurrencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-038 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-038] Validar pertenencia del expediente antes de vincular citas de orientación y acompañamiento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-038 (F11-Task07)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** scheduleGuidanceAppointment, getAttendanceFollowupCases, expedientes de seguimiento, userId, casoId, notas públicas y confidenciales
- **Descripción del Alcance:** Validar que casoId exista, esté vigente y corresponda al estudiante indicado y al ámbito institucional del usuario que programa. Derivar o verificar el estudiante desde el expediente autorizado en lugar de aceptar una asociación arbitraria. Mantener la separación de notas y sus permisos de lectura.
- **Criterios de Aceptación:** No se vincula una cita de un estudiante con el expediente de otro; identificadores inexistentes o fuera del ámbito son rechazados; notas confidenciales siguen ocultas a roles no autorizados; se prueban casos válidos, inexistentes, cruzados y sin permisos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-039 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-039] Calcular alertas tempranas con datos académicos persistidos y notificaciones verificables
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-039 (F11-Task08)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** evaluateAndDispatchEarlyWarningAlerts, getEarlyWarningAlerts, calificaciones, tareas, períodos lectivos, configuración de umbrales, notificaciones institucionales, _verifiedUserId, _verifiedRole
- **Descripción del Alcance:** Consultar calificaciones, materias reprobadas y tareas pendientes desde fuentes académicas persistidas para el año lectivo solicitado. Eliminar la dependencia de mockFailingSubjects y mockMissingTasks enviados por el cliente. Leer umbrales de configuración institucional versionada. Implementar envío real de notificaciones o registrar resultado verificable por destinatario. Aplicar autorización por identidad y ámbito al consultar alertas.
- **Criterios de Aceptación:** Las alertas usan datos persistidos y filtrados por anolectivo; datos simulados del cliente no alteran resultados; umbrales son trazables a configuración vigente; cada destinatario tiene constancia de envío o fallo y no se declara notificado sin entrega; usuarios no consultan estudiantes fuera de su ámbito; se conserva deduplicación y se prueban períodos, umbrales y reintentos.
- **Ampliación de evidencia (C1.42 / FASE2-T07, 2026-11-05):** `evaluateAndDispatchEarlyWarningAlerts` (backend/academic-service/Code.gs:9264-9535) extrae `anolectivo` pero no lo usa para filtrar `RegistrosAsistencia` ni matrículas; el período se conserva como etiqueta y parte de la clave, no como filtro de fuente. `mockFailingSubjects` y `mockMissingTasks` siguen aceptándose desde el payload. `configureAutomationRules` (backend/user-service/Code.gs:6551-6604) escribe `ReglasAutomatizacionAlertas`, pero el evaluador académico no consume esa hoja; `notificadoA` es una cadena fija, no una constancia por destinatario, y la clave de deduplicación no incluye el año lectivo. Mantener este alcance en esta tarea existente, sin crear un hallazgo duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-040 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-040] Implementar generación real y almacenamiento verificable del PDF oficial de órdenes de compra
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-040 (TASK-015 / F18-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; almacenamiento documental en Google Drive
- **Dependencias Expuestas:** generatePurchaseOrderPDF, doPost, OrdenesCompra, Google Drive API, servicio de conversión PDF, permisos de archivo
- **Descripción del Alcance:** Sustituir la URL construida manualmente por la generación efectiva de un archivo PDF válido. Construir el documento a partir de datos persistidos, convertirlo a MIME application/pdf, almacenarlo en la ubicación institucional autorizada, recuperar su identificador y URL real, y persistir esa referencia solo después de confirmar la creación. Los errores de generación o almacenamiento deben devolver error y no un falso status success.
- **Criterios de Aceptación:** La operación produce un archivo descargable con MIME application/pdf; el archivo existe en Drive y su acceso respeta los permisos institucionales; la URL guardada corresponde al archivo real; fallos de conversión o almacenamiento no actualizan la orden ni reportan éxito; se verifica apertura y contenido del PDF generado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-055 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-055] Completar la validación binaria y estructural de todos los formatos autorizados
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-055 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; componente compartido de validación de archivos
- **Dependencias Expuestas:** validateFileBinaryIntegrity, Magic Bytes, MIME, PDF, JPEG, PNG, WEBP, ZIP/OOXML, uploadPaymentVoucher y submitInstitutionalFormRequest.
- **Descripción del Alcance:** Reforzar la detección de formato con firmas completas y reglas de correspondencia entre extensión, MIME y bytes reales. Exigir %PDF- completo; validar la estructura interna PDF/imagen y comprobar la integridad de paquetes DOCX/XLSX (ZIP y partes OpenXML requeridas), rechazando ZIP genérico, cabeceras truncadas, contenido desconocido y formatos incompatibles. No devolver valid:true para detectedFormat unknown. Mantener límites configurables y mensajes de rechazo específicos.
- **Criterios de Aceptación:** Un PDF sin el quinto byte esperado se rechaza; un archivo con cabecera parcial o contenido truncado se rechaza; un ZIP genérico no se acepta como DOCX/XLSX; WEBP/DOCX/XLSX deben coincidir con extensión y estructura; MIME falso no cambia la detección; los formatos no autorizados y desconocidos son rechazados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-056 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-056] Unificar la política de validación de adjuntos entre microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-056 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; arquitectura de servicios compartidos
- **Dependencias Expuestas:** validateFileBinaryIntegrity, uploadPaymentVoucher, submitInstitutionalFormRequest y política institucional de adjuntos.
- **Descripción del Alcance:** Definir un componente o contrato compartido de validación para todos los servicios que reciben archivos, evitando copias independientes. Asegurar que límites, extensiones, firmas, estructura, mensajes y versiones de política sean iguales y trazables en cada integración.
- **Criterios de Aceptación:** Los servicios consumen la misma política/versionado de validación; una batería común de archivos válidos e inválidos produce resultados idénticos; ningún endpoint conserva una implementación divergente o bypass no documentado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-057 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-057] Impedir adjuntos no validados y evitar respuestas exitosas tras fallos de Drive
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-057 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs
- **Dependencias Expuestas:** uploadPaymentVoucher, submitInstitutionalFormRequest, DriveApp, ComprobantesPago y SolicitudesTramites.
- **Descripción del Alcance:** Validar obligatoriamente todo archivo recibido, tanto Base64 como referencias externas, recuperando el contenido desde una fuente confiable antes de asociarlo al expediente. Rechazar cargas parciales (datos sin nombre o nombre sin datos), URL/ID no verificadas y fallos de almacenamiento. Diseñar persistencia consistente para que el registro no se confirme si el archivo no existe y es accesible; si una etapa posterior falla, limpiar o registrar de forma recuperable el archivo huérfano.
- **Criterios de Aceptación:** No se registra un comprobante/solicitud con adjunto inválido o no persistido; cada respuesta success contiene una referencia verificada; un fallo de Drive devuelve error y no crea un registro incompleto; los archivos huérfanos se evitan o quedan en cola de recuperación auditable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-058 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-058] Restringir los adjuntos institucionales a acceso privado autorizado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-058 (TASK-038 / F22-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/user-service/Code.gs; políticas de Google Drive y servicio de entrega de archivos
- **Dependencias Expuestas:** DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW, ComprobantesPago, SolicitudesTramites y RBAC/ABAC.
- **Descripción del Alcance:** Sustituir la compartición pública por enlace por almacenamiento privado y entrega mediada por un endpoint que verifique sesión, rol, vínculo con expediente y autorización contextual antes de emitir o servir el archivo. Revisar también los enlaces existentes conforme a una política de migración aprobada, sin eliminar evidencia histórica.
- **Criterios de Aceptación:** Un usuario no autenticado o sin relación autorizada no puede abrir el archivo; los permisos se comprueban en cada descarga; no se generan nuevos enlaces ANYONE_WITH_LINK; se conserva trazabilidad de acceso y migración.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-059 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-059] Calcular y verificar el hash SHA-256 sobre el PDF definitivo almacenado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-059 (TASK-039 / F22-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs; Google Drive; DocumentosEscolaresEmitidos
- **Dependencias Expuestas:** generateSchoolDocument, verifySchoolDocumentByCUV, computeDocumentSHA256, DriveApp y DocumentosEscolaresEmitidos.
- **Descripción del Alcance:** Generar el archivo PDF definitivo y recuperar sus bytes reales antes de calcular SHA-256. Persistir ID de archivo, versión y hash vinculados; al verificar por CUV, recuperar el archivo y recalcular su huella actual. Si el documento cambia, marcar discrepancia y exigir nueva versión/firma; no presentar una cadena de metadatos como hash del archivo.
- **Criterios de Aceptación:** El hash guardado coincide con los bytes descargados del PDF; modificar un byte hace fallar la verificación; la URL/ID apunta a un archivo real; cada versión conserva su hash independiente y las firmas no se heredan.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-060 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-060] Vincular cada firma a identidad verificada, documento existente y versión inmutable
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-060 (TASK-039 / F22-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/accounting-service/Code.gs; FirmasConformidades; DocumentosEscolaresEmitidos
- **Dependencias Expuestas:** registerDocumentSignature, validateRolePermission, _verifiedUserId, documentoHash, signatureHash y control de versiones.
- **Descripción del Alcance:** Derivar al firmante de la sesión autenticada, no de identificadores arbitrarios del cliente; recuperar el documento y versión vigentes en servidor; recalcular/verificar su hash antes de aceptar la firma; persistir la versión exacta, método de autenticación y transacción. Impedir firmas sobre documentos inexistentes, hashes suministrados sin verificación y duplicados por reintentos.
- **Criterios de Aceptación:** La firma queda vinculada a un documento/versión existente y hash recalculado; cambiar el documento invalida el intento; identidad e IP provienen de contexto confiable; la repetición de la misma operación no crea firmas duplicadas; una versión nueva exige nueva firma.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-063 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-063] Proteger secretos y credenciales de proveedores de firma
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-063 (TASK-041 / F22-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; ConfiguracionFirmaAvanzada; almacenamiento seguro de configuración
- **Dependencias Expuestas:** configureAdvancedSignatureProvider, getAdvancedSignatureProviderConfig, apiKey y permisos de acceso a hojas.
- **Descripción del Alcance:** Retirar credenciales en texto claro de hojas accesibles a operadores; almacenar secretos en un gestor de secretos o propiedades restringidas, con cifrado/rotación según capacidades del entorno. Exponer únicamente metadatos no sensibles y estado de configuración; registrar quién rota o revoca credenciales sin revelar el valor.
