- **Criterios de Aceptación:** Ninguna consulta ordinaria devuelve ni permite leer el secreto; las hojas operativas no contienen API keys en claro; las credenciales pueden rotarse/revocarse; los logs no registran valores secretos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-065 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-065] Aislar los datos de prueba y corregir la referencia de plantilla de PT22-02
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-065 (TASK-042 / F22-Task13)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs; tests/regression/academic-grading-suite.js; entorno de pruebas de Google Sheets/Drive
- **Dependencias Expuestas:** runPhase22DocumentManagementAndSACERegressionSuite, configureSchoolDocumentTemplate, generateSchoolDocument, PlantillasEscolares y DocumentosEscolaresEmitidos.
- **Descripción del Alcance:** Crear un entorno de prueba desechable o dobles de persistencia; generar IDs de plantilla una sola vez y reutilizar exactamente el mismo ID en los casos dependientes; limpiar los artefactos de prueba al finalizar sin tocar datos institucionales. Separar las pruebas de integración de cualquier Spreadsheet configurado para producción.
- **Criterios de Aceptación:** PT22-02 usa el ID creado por PT22-01; ejecutar la suite repetidamente produce resultados deterministas; las hojas y Drive institucionales no reciben registros de prueba; los fallos limpian o aíslan los artefactos; se conserva evidencia de entorno y resultados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-066 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-066] Autorizar cada decisión según identidad autenticada y etapa activa
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-066 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; modelo de workflows; SolicitudesTramites; FlujosAprobacion
- **Dependencias Expuestas:** processWorkflowDecision, validateRolePermission, _verifiedUserId, _verifiedRole, revisorId, etapaNombre y pasosEtapas.
- **Descripción del Alcance:** Derivar el actor exclusivamente de la sesión verificada; ignorar/rechazar revisorId enviado por cliente cuando no coincida con _verifiedUserId. Resolver en servidor la etapa activa desde la solicitud y la definición vigente del flujo; comprobar que el actor o su grupo tiene asignación y permiso para esa etapa antes de aceptar la decisión.
- **Criterios de Aceptación:** Manipular revisorId no altera al actor registrado; un usuario con rol general pero no asignado a la etapa es rechazado; una etapa arbitraria enviada por cliente se ignora/rechaza; delegaciones válidas quedan trazadas con titular y ejecutor.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-067 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-067] Aplicar una máquina de estados estricta basada en la definición persistida del workflow
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-067 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; FlujosAprobacion; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, FlujosAprobacion.pasosEtapas, estado actual, accionDecision y siguiente etapa.
- **Descripción del Alcance:** Cargar la definición publicada del workflow y calcular la etapa activa, acciones permitidas, grupos autorizados y siguiente responsable en servidor. Validar estado de origen y transición permitida con lista cerrada; rechazar acciones desconocidas y duplicidades de todas las decisiones que afecten una etapa, no solo APROBADO/RECHAZADO.
- **Criterios de Aceptación:** Una acción no definida se rechaza sin escritura; cada transición coincide con el flujo publicado; una etapa no activa no puede resolverse; se bloquean duplicados de aprobación, rechazo, devolución y derivación conforme a política.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-068 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-068] Hacer consistente la escritura del historial y el estado de cada trámite
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-068 (TASK-044 / F23-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, LockService, appendRow, setValue y getWorkflowHistory.
- **Descripción del Alcance:** Diseñar persistencia recuperable para que la decisión y el nuevo estado del trámite se confirmen como una sola operación lógica. Incorporar identificador de operación y estado de procesamiento, validar las escrituras y permitir recuperación segura ante fallo parcial sin duplicar ni perder el historial.
- **Criterios de Aceptación:** Fallos inducidos después de cada escritura no dejan estado contradictorio; cada decisión confirmada tiene exactamente una actualización de estado; la recuperación puede completarse de forma idempotente; el historial conserva las decisiones anteriores.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-069 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-069] Propagar claves idempotentes en fetchApi y controlar los reintentos de POST
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-069 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/api.js; backend/user-service/Code.gs; servicios consumidores de fetchApi
- **Dependencias Expuestas:** fetchApi, MAX_RETRIES, idempotencyToken, idempotencyKey, checkAndRegisterIdempotencyKey y saveIdempotentResult.
- **Descripción del Alcance:** Generar y conservar una clave de operación por solicitud lógica, propagarla en todos los intentos y exigirla para operaciones mutables/reintentables. Desactivar reintentos automáticos para acciones no idempotentes que no tengan clave o protocolo seguro de repetición. Mantener la misma clave en reintentos y una clave nueva para una operación legítima diferente.
- **Criterios de Aceptación:** Una respuesta perdida después de una escritura no crea un segundo registro; todos los reintentos de una operación usan la misma clave; una nueva acción del usuario usa otra clave; las mutaciones sin protección no se reintentan automáticamente.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-070 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-070] Persistir resultados idempotentes más allá del caché temporal
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-070 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; almacenamiento persistente de operaciones
- **Dependencias Expuestas:** CacheService, checkAndRegisterIdempotencyKey, saveIdempotentResult y doPost.
- **Descripción del Alcance:** Crear un registro durable de claves, usuario, acción, firma del payload, estado de operación, resultado y fecha de expiración/retención. Mantener CacheService solo como optimización, no como fuente de verdad. Definir política de retención, recuperación y manejo de resultados grandes o fallos de almacenamiento.
- **Criterios de Aceptación:** La misma clave recupera el resultado tras expirar/evictar caché y tras reinicio del servicio; claves con payload distinto se rechazan; los errores al guardar la clave no permiten reportar una operación como protegida; la retención se aplica según política auditable.
- **Ampliación C1.26 / FASE2-T19:** La ruta `createInstitutionalServiceRequest` utiliza `COMM_REQ_<idempotencyKey>` durante 600 segundos y devuelve el resultado cacheado sin comparar el usuario verificado, la acción ni una firma del payload. La clave no contiene identidad y `CacheService.getScriptCache()` es compartida por el proyecto; reutilizar la misma clave desde otra cuenta puede devolver la solicitud y los datos del primer solicitante. El registro durable y la protección idempotente deben abarcar esta ruta, no solo `IDEM_USER_<action>_<token>`.
- **Criterios adicionales:** Reutilizar una clave desde otro usuario nunca devuelve el resultado ajeno; misma identidad y payload idéntico devuelve el resultado idempotente; payload o identidad distintos se rechazan. Las claves, firmas y registros persistentes deben incluir la identidad verificada y conservar el aislamiento entre servicios/acciones.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-071 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-071] Reservar claves idempotentes de forma atómica antes de ejecutar operaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-071 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; almacenamiento persistente de operaciones
- **Dependencias Expuestas:** checkAndRegisterIdempotencyKey, saveIdempotentResult, LockService y doPost.
- **Descripción del Alcance:** Implementar reserva atómica por clave con estados EnProceso/Completada/Fallida y exclusión mutua o restricción única persistente. Si otra petición llega mientras la primera está en proceso, devolver estado recuperable o esperar el resultado, sin ejecutar la operación otra vez.
- **Criterios de Aceptación:** Dos solicitudes simultáneas con la misma clave producen un único efecto; una clave reservada no se puede ejecutar por segunda vez; fallos permiten recuperación controlada; la clave queda vinculada al resultado definitivo.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-072 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-072] Implementar pruebas funcionales de concurrencia, autorización e idempotencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-072 (TASK-044 y TASK-045 / F23-Task01 y F23-Task02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; js/api.js; entorno de pruebas aislado
- **Dependencias Expuestas:** processWorkflowDecision, fetchApi, checkAndRegisterIdempotencyKey, saveIdempotentResult, SolicitudesTramites y RevisionesDecisionesTramite.
- **Descripción del Alcance:** Sustituir las aserciones de presencia textual por pruebas reales con persistencia aislada. Cubrir revisor manipulado, etapa incorrecta, transición inválida, dos decisiones simultáneas, fallo entre escrituras, POST repetido tras pérdida de respuesta, clave con payload diferente, expiración de caché y solicitudes interservicio.
- **Criterios de Aceptación:** Las pruebas invocan las operaciones reales y verifican filas/resultados; una sola decisión gana la concurrencia; no hay efectos duplicados en reintentos; las operaciones no autorizadas se rechazan; cada criterio produce evidencia reproducible.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-073 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-073] Integrar el enrutador de fuentes en las operaciones reales de cada microservicio
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-073 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** resolveSpreadsheetSource, registerSpreadsheetSource, SPREADSHEET_ID y funciones de lectura/escritura.
- **Descripción del Alcance:** Incorporar la resolución dinámica en los puntos de acceso a datos de negocio, reemplazando el uso rígido de SPREADSHEET_ID donde corresponda. Cada operación debe resolver su fuente según contexto y abrir/utilizar el Spreadsheet autorizado, sin limitarse a exponer el endpoint de consulta.
- **Criterios de Aceptación:** Una operación real en cada microservicio usa la fuente asignada a su dominio/año; cambiar la partición cambia el destino de lectura/escritura de forma verificable; ninguna función sensible continúa usando la fuente principal por omisión cuando existe partición aplicable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-074 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-074] Centralizar el catálogo de fuentes para todos los microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-074 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; servicio central de configuración
- **Dependencias Expuestas:** CatalogoSpreadsheets, registerSpreadsheetSource, resolveSpreadsheetSource y SPREADSHEET_ID.
- **Descripción del Alcance:** Establecer una fuente de verdad institucional compartida para el catálogo de particiones y eliminar los registros locales divergentes por servicio. Definir acceso autenticado de lectura/escritura, contrato de sincronización y estrategia de migración que conserve referencias históricas.
- **Criterios de Aceptación:** Los tres servicios consultan el mismo catálogo; una modificación registrada queda visible consistentemente; no existen copias locales editables que puedan divergir; los registros previos conservan sus identificadores y trazabilidad.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-076 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-076] Bloquear fallback silencioso a la fuente principal cuando no existe una partición autorizada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-076 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** resolveSpreadsheetSource, SPREADSHEET_ID, política de fuentes predeterminadas y aislamiento por ciclo lectivo.
- **Descripción del Alcance:** Definir una política explícita de fuente predeterminada por dominio y servicio. Si no existe coincidencia ni fallback autorizado, devolver error de fuente no configurada; no resolver automáticamente al Spreadsheet principal de forma global.
- **Criterios de Aceptación:** Una fuente inexistente no provoca lectura de otra partición; el fallback solo opera si existe una regla vigente y autorizada; los ciclos lectivos quedan aislados y el error se registra de forma trazable.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-077 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-077] Validar disponibilidad, permisos, esquema y cambios históricos de las fuentes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-077 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; CatalogoSpreadsheets
- **Dependencias Expuestas:** registerSpreadsheetSource, resolveSpreadsheetSource, schemaVersion, SpreadsheetApp.openById y bitácora de fuentes.
- **Descripción del Alcance:** Antes de activar una fuente, verificar que el Spreadsheet exista, que el servicio tenga acceso y que cumpla el contrato de hojas/columnas esperado. Mantener historial inmutable de altas, cambios de ID, estado, esquema y propietario; serializar modificaciones concurrentes.
- **Criterios de Aceptación:** Una fuente inexistente/inaccesible/incompatible se rechaza; las versiones de esquema se comparan con el contrato; cada cambio conserva valores anteriores, actor y fecha; las altas concurrentes no generan registros duplicados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-078 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-078] Exigir metadatos verificados y permisos de mínimo privilegio al registrar servicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-078 (TASK-047 / F23-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/developer-service/Code.gs; CatalogoServicios; integración de cuentas Google/Apps Script
- **Dependencias Expuestas:** registerServiceInstance, cuentaPropietaria, endpointUrl, spreadsheetAsociado, permisosConcedidos y proyecto Apps Script.
