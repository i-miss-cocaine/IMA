- **Criterios de Aceptación:** El hash guardado coincide con los bytes descargados del PDF; modificar un byte hace fallar la verificación; la URL/ID apunta a un archivo real; cada versión conserva su hash independiente y las firmas no se heredan.
- **Estado:** [ ] Pendiente

### [AUD-NG-060] Vincular cada firma a identidad verificada, documento existente y versión inmutable
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-060 (TASK-039 / F22-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/accounting-service/Code.gs; FirmasConformidades; DocumentosEscolaresEmitidos
- **Dependencias Expuestas:** registerDocumentSignature, validateRolePermission, _verifiedUserId, documentoHash, signatureHash y control de versiones.
- **Descripción del Alcance:** Derivar al firmante de la sesión autenticada, no de identificadores arbitrarios del cliente; recuperar el documento y versión vigentes en servidor; recalcular/verificar su hash antes de aceptar la firma; persistir la versión exacta, método de autenticación y transacción. Impedir firmas sobre documentos inexistentes, hashes suministrados sin verificación y duplicados por reintentos.
- **Criterios de Aceptación:** La firma queda vinculada a un documento/versión existente y hash recalculado; cambiar el documento invalida el intento; identidad e IP provienen de contexto confiable; la repetición de la misma operación no crea firmas duplicadas; una versión nueva exige nueva firma.
- **Estado:** [ ] Pendiente

### [AUD-NG-061] Persistir y emitir certificados probatorios solo para procesos de firma completados
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-061 (TASK-040 / F22-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/accounting-service/Code.gs; FirmasConformidades; DocumentosEscolaresEmitidos; Google Drive
- **Dependencias Expuestas:** generateSignatureAuditCertificate, registerDocumentSignature, checkAdvancedSignatureStatus y verifySchoolDocumentByCUV.
- **Descripción del Alcance:** Definir estados terminales y transiciones válidas; generar automáticamente el certificado al completar todas las firmas requeridas; persistirlo como artefacto independiente y vincularlo al documento/versión y expediente. Incluir solo firmantes y eventos confirmados, ordenar por timestamp/orden de flujo, incorporar CUV y hash real del PDF, y conservar hash del certificado para verificación posterior. No etiquetar Pendiente, Cancelada, Rechazada o Expirada como completada.
- **Criterios de Aceptación:** Solo una transacción efectivamente completada genera certificado; el archivo persiste y puede recuperarse; su hash se verifica; estados cancelados/rechazados/vencidos no aparecen como completados; la pista coincide con el historial real y conserva el orden de firma.
- **Estado:** [ ] Pendiente

### [AUD-NG-062] Implementar comunicación real y verificación criptográfica de proveedores PSC
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-062 (TASK-041 / F22-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; integración PSC; TransaccionesFirmaAvanzada; ConfiguracionFirmaAvanzada
- **Dependencias Expuestas:** createAdvancedSignatureRequest, checkAdvancedSignatureStatus, UrlFetchApp, HMAC/firma del proveedor, certificados X.509 y sellado de tiempo.
- **Descripción del Alcance:** Implementar adaptadores reales por proveedor para crear, consultar y recuperar transacciones/documentos. Autenticar callbacks o respuestas mediante el mecanismo oficial del PSC; validar emisor, firma, cadena de certificados, vigencia, revocación, sellado de tiempo y hash del documento. Rechazar cualquier cambio de estado originado por datos de cliente no autenticados y aplicar idempotencia/transiciones terminales.
- **Criterios de Aceptación:** No se crea una transacción como enviada sin confirmación del proveedor; un callback manipulado es rechazado; una firma solo se marca completada tras validar evidencia del PSC y hash coincidente; reintentos no duplican operaciones; se conservan respuestas/certificados verificables.
- **Estado:** [ ] Pendiente

### [AUD-NG-063] Proteger secretos y credenciales de proveedores de firma
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-063 (TASK-041 / F22-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; ConfiguracionFirmaAvanzada; almacenamiento seguro de configuración
- **Dependencias Expuestas:** configureAdvancedSignatureProvider, getAdvancedSignatureProviderConfig, apiKey y permisos de acceso a hojas.
- **Descripción del Alcance:** Retirar credenciales en texto claro de hojas accesibles a operadores; almacenar secretos en un gestor de secretos o propiedades restringidas, con cifrado/rotación según capacidades del entorno. Exponer únicamente metadatos no sensibles y estado de configuración; registrar quién rota o revoca credenciales sin revelar el valor.
- **Criterios de Aceptación:** Ninguna consulta ordinaria devuelve ni permite leer el secreto; las hojas operativas no contienen API keys en claro; las credenciales pueden rotarse/revocarse; los logs no registran valores secretos.
- **Estado:** [ ] Pendiente

### [AUD-NG-064] Sustituir pruebas superficiales de Fase 22 por pruebas funcionales verificables
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-064 (TASK-042 / F22-Task13)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; backend/developer-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression/
- **Dependencias Expuestas:** PT22-01 a PT22-12, PT22-DEV-01 a PT22-DEV-03, generateSchoolDocument, validateFileBinaryIntegrity, registerDocumentSignature, generateSignatureAuditCertificate y checkAdvancedSignatureStatus.
- **Descripción del Alcance:** Implementar pruebas que invoquen operaciones reales en entorno aislado y verifiquen bytes, archivos, persistencia, estados, permisos, hashes, certificados y respuestas PSC. Reemplazar casos que solo calculan un hash local o verifican la longitud/cadena por aserciones sobre resultados y datos persistidos. Eliminar resultados hardcodeados pass:true y validaciones de presencia como sustituto de pruebas.
- **Criterios de Aceptación:** Cada criterio de TASK-038 a TASK-041 tiene al menos una prueba funcional reproducible; se prueban archivos falsificados/corruptos, cambios de bytes, duplicados, estados no terminales, callback falsificado y permisos; los casos fallidos producen FAIL; no hay expected/actual constantes que se aprueben sin ejecutar la comprobación.
- **Estado:** [ ] Pendiente

### [AUD-NG-065] Aislar los datos de prueba y corregir la referencia de plantilla de PT22-02
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-065 (TASK-042 / F22-Task13)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; tests/regression/academic-grading-suite.js; entorno de pruebas de Google Sheets/Drive
- **Dependencias Expuestas:** runPhase22DocumentManagementAndSACERegressionSuite, configureSchoolDocumentTemplate, generateSchoolDocument, PlantillasEscolares y DocumentosEscolaresEmitidos.
- **Descripción del Alcance:** Crear un entorno de prueba desechable o dobles de persistencia; generar IDs de plantilla una sola vez y reutilizar exactamente el mismo ID en los casos dependientes; limpiar los artefactos de prueba al finalizar sin tocar datos institucionales. Separar las pruebas de integración de cualquier Spreadsheet configurado para producción.
- **Criterios de Aceptación:** PT22-02 usa el ID creado por PT22-01; ejecutar la suite repetidamente produce resultados deterministas; las hojas y Drive institucionales no reciben registros de prueba; los fallos limpian o aíslan los artefactos; se conserva evidencia de entorno y resultados.
- **Estado:** [ ] Pendiente

---


---

## TAREAS DERIVADAS DE AUDITORÍA — TASK-044 Y TASK-045 / FASE 23 (2026-11-04)

### [AUD-NG-066] Autorizar cada decisión según identidad autenticada y etapa activa
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-066 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; modelo de workflows; SolicitudesTramites; FlujosAprobacion
- **Dependencias Expuestas:** processWorkflowDecision, validateRolePermission, _verifiedUserId, _verifiedRole, revisorId, etapaNombre y pasosEtapas.
- **Descripción del Alcance:** Derivar el actor exclusivamente de la sesión verificada; ignorar/rechazar revisorId enviado por cliente cuando no coincida con _verifiedUserId. Resolver en servidor la etapa activa desde la solicitud y la definición vigente del flujo; comprobar que el actor o su grupo tiene asignación y permiso para esa etapa antes de aceptar la decisión.
- **Criterios de Aceptación:** Manipular revisorId no altera al actor registrado; un usuario con rol general pero no asignado a la etapa es rechazado; una etapa arbitraria enviada por cliente se ignora/rechaza; delegaciones válidas quedan trazadas con titular y ejecutor.
- **Estado:** [ ] Pendiente

### [AUD-NG-067] Aplicar una máquina de estados estricta basada en la definición persistida del workflow
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-067 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; FlujosAprobacion; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, FlujosAprobacion.pasosEtapas, estado actual, accionDecision y siguiente etapa.
- **Descripción del Alcance:** Cargar la definición publicada del workflow y calcular la etapa activa, acciones permitidas, grupos autorizados y siguiente responsable en servidor. Validar estado de origen y transición permitida con lista cerrada; rechazar acciones desconocidas y duplicidades de todas las decisiones que afecten una etapa, no solo APROBADO/RECHAZADO.
- **Criterios de Aceptación:** Una acción no definida se rechaza sin escritura; cada transición coincide con el flujo publicado; una etapa no activa no puede resolverse; se bloquean duplicados de aprobación, rechazo, devolución y derivación conforme a política.
- **Estado:** [ ] Pendiente

### [AUD-NG-068] Hacer consistente la escritura del historial y el estado de cada trámite
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-068 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, LockService, appendRow, setValue y getWorkflowHistory.
- **Descripción del Alcance:** Diseñar persistencia recuperable para que la decisión y el nuevo estado del trámite se confirmen como una sola operación lógica. Incorporar identificador de operación y estado de procesamiento, validar las escrituras y permitir recuperación segura ante fallo parcial sin duplicar ni perder el historial.
- **Criterios de Aceptación:** Fallos inducidos después de cada escritura no dejan estado contradictorio; cada decisión confirmada tiene exactamente una actualización de estado; la recuperación puede completarse de forma idempotente; el historial conserva las decisiones anteriores.
- **Estado:** [ ] Pendiente

### [AUD-NG-069] Propagar claves idempotentes en fetchApi y controlar los reintentos de POST
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-069 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/api.js; backend/user-service/Code.gs; servicios consumidores de fetchApi
- **Dependencias Expuestas:** fetchApi, MAX_RETRIES, idempotencyToken, idempotencyKey, checkAndRegisterIdempotencyKey y saveIdempotentResult.
- **Descripción del Alcance:** Generar y conservar una clave de operación por solicitud lógica, propagarla en todos los intentos y exigirla para operaciones mutables/reintentables. Desactivar reintentos automáticos para acciones no idempotentes que no tengan clave o protocolo seguro de repetición. Mantener la misma clave en reintentos y una clave nueva para una operación legítima diferente.
- **Criterios de Aceptación:** Una respuesta perdida después de una escritura no crea un segundo registro; todos los reintentos de una operación usan la misma clave; una nueva acción del usuario usa otra clave; las mutaciones sin protección no se reintentan automáticamente.
- **Estado:** [ ] Pendiente

### [AUD-NG-070] Persistir resultados idempotentes más allá del caché temporal
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-070 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; almacenamiento persistente de operaciones
- **Dependencias Expuestas:** CacheService, checkAndRegisterIdempotencyKey, saveIdempotentResult y doPost.
- **Descripción del Alcance:** Crear un registro durable de claves, usuario, acción, firma del payload, estado de operación, resultado y fecha de expiración/retención. Mantener CacheService solo como optimización, no como fuente de verdad. Definir política de retención, recuperación y manejo de resultados grandes o fallos de almacenamiento.
- **Criterios de Aceptación:** La misma clave recupera el resultado tras expirar/evictar caché y tras reinicio del servicio; claves con payload distinto se rechazan; los errores al guardar la clave no permiten reportar una operación como protegida; la retención se aplica según política auditable.
- **Ampliación C1.26 / FASE2-T19:** La ruta `createInstitutionalServiceRequest` utiliza `COMM_REQ_<idempotencyKey>` durante 600 segundos y devuelve el resultado cacheado sin comparar el usuario verificado, la acción ni una firma del payload. La clave no contiene identidad y `CacheService.getScriptCache()` es compartida por el proyecto; reutilizar la misma clave desde otra cuenta puede devolver la solicitud y los datos del primer solicitante. El registro durable y la protección idempotente deben abarcar esta ruta, no solo `IDEM_USER_<action>_<token>`.
- **Criterios adicionales:** Reutilizar una clave desde otro usuario nunca devuelve el resultado ajeno; misma identidad y payload idéntico devuelve el resultado idempotente; payload o identidad distintos se rechazan. Las claves, firmas y registros persistentes deben incluir la identidad verificada y conservar el aislamiento entre servicios/acciones.
- **Estado:** [ ] Pendiente

### [AUD-NG-071] Reservar claves idempotentes de forma atómica antes de ejecutar operaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-071 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; almacenamiento persistente de operaciones
- **Dependencias Expuestas:** checkAndRegisterIdempotencyKey, saveIdempotentResult, LockService y doPost.
- **Descripción del Alcance:** Implementar reserva atómica por clave con estados EnProceso/Completada/Fallida y exclusión mutua o restricción única persistente. Si otra petición llega mientras la primera está en proceso, devolver estado recuperable o esperar el resultado, sin ejecutar la operación otra vez.
- **Criterios de Aceptación:** Dos solicitudes simultáneas con la misma clave producen un único efecto; una clave reservada no se puede ejecutar por segunda vez; fallos permiten recuperación controlada; la clave queda vinculada al resultado definitivo.
- **Estado:** [ ] Pendiente

### [AUD-NG-072] Implementar pruebas funcionales de concurrencia, autorización e idempotencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-072 (TASK-044 y TASK-045 / F23-Task01 y F23-Task02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; js/api.js; entorno de pruebas aislado
