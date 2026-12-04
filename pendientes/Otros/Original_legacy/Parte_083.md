- **Descripción del Alcance:** Requerir y validar propietario, proyecto Apps Script, endpoint desplegado, Spreadsheet, dominio, versión de contrato y permisos explícitos. Verificar control/acceso del responsable sobre los recursos antes de activar el servicio. Eliminar el permiso ["*"] como valor predeterminado; aplicar lista cerrada de privilegios de mínimo alcance.
- **Criterios de Aceptación:** No se activa un servicio sin recursos/propietario verificados; no se asignan permisos wildcard por omisión; un propietario no verificado es rechazado; cada servicio conserva projectId, endpoint, Spreadsheet y permisos efectivos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-080 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-080] Completar el historial de cambios de servicios con actor verificado y persistencia consistente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-080 (TASK-047 / F23-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/developer-service/Code.gs; CatalogoServicios; HistorialServiciosDistribuidos
- **Dependencias Expuestas:** registerServiceInstance, updateServiceStatus, updatedBy, _verifiedUserId, LockService y bitácora de cambios.
- **Descripción del Alcance:** Registrar altas y toda modificación de propietario, responsable, endpoint, Spreadsheet, dominio, versión, permisos y estado. Derivar actor de la sesión verificada; coordinar actualización del catálogo e historial como una operación recuperable y proteger cambios concurrentes.
- **Criterios de Aceptación:** Cada cambio conserva valor anterior/nuevo, actor autenticado, fecha y motivo; un fallo no deja el catálogo cambiado sin historial; altas también generan evento; no se acepta updatedBy arbitrario como prueba de identidad.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-081 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-081] Implementar pruebas funcionales de enrutamiento y registro multicuenta
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-081 (TASK-046 y TASK-047 / F23-Task03 y F23-Task04)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; entorno aislado
- **Dependencias Expuestas:** resolveSpreadsheetSource, registerSpreadsheetSource, registerServiceInstance, getCentralServiceRegistry, updateServiceStatus y CatalogoServicios.
- **Descripción del Alcance:** Sustituir comprobaciones includes por pruebas funcionales en Spreadsheets aislados y cuentas de prueba autorizadas. Verificar selección de partición real, aislamiento de ciclos, ausencia de fallback no autorizado, esquema incompatible, fuente deshabilitada, registro multicuenta, permisos, revocación, historial y duplicados.
- **Criterios de Aceptación:** Las pruebas consultan/escriben en la partición esperada; demuestran aislamiento entre dominios/ciclos; intentos sin permiso son rechazados; servicios de dos cuentas se registran con recursos verificados; los estados y el historial coinciden con las operaciones; ningún dato de producción se altera.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-082 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-082] Exigir sesión autenticada en el plano de control y rechazar roles declarados por el cliente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-082 (TASK-047 / F23-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/developer-service/Code.gs
- **Dependencias Expuestas:** doPost, ROLE_PERMISSIONS, authRole, verifySessionToken, registerServiceInstance y updateServiceStatus.
- **Descripción del Alcance:** Eliminar el fallback que utiliza payload.authRole cuando no existe token. Resolver el rol exclusivamente a partir de una sesión firmada y vigente, y rechazar solicitudes sin credenciales verificables. Aplicar el mismo principio a todas las acciones del plano de control y registrar el actor autenticado.
- **Criterios de Aceptación:** Un payload sin token se rechaza aunque declare Administrador; un token inválido/expirado se rechaza; el rol efectivo proviene de claims verificados; las acciones administrativas quedan cubiertas por pruebas RBAC negativas y positivas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-083 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-083] Integrar la verificación HMAC en el tráfico real de todos los microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-083 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs
- **Dependencias Expuestas:** createInterServiceEnvelope, verifyInterServiceEnvelope, doPost, UrlFetchApp/fetch y endpoints interservicio.
- **Descripción del Alcance:** Definir un punto único de creación y verificación de sobres e integrarlo en todas las llamadas entre servicios. Los endpoints que admitan tráfico interservicio deben exigir el sobre validado antes del despacho; las llamadas de salida deben firmar el payload y enviar el sobre completo.
- **Criterios de Aceptación:** Toda llamada entre servicios pasa por el protocolo; los endpoints rechazan sobres ausentes o inválidos; las llamadas internas existentes quedan migradas; la prueba de integración acredita comunicación entre despliegues separados.
- **Ampliación C1.29 / FASE2-01:** En USER, ACCOUNTING, ACADEMIC y DEVELOPER, `createInterServiceEnvelope` y `verifyInterServiceEnvelope` solo aparecen como definiciones, sin consumidores. Los doPost de USER, ACCOUNTING, ACADEMIC, TASK, EXAM y DEVELOPER no llaman a `verifyInterServiceEnvelope` antes del despacho. La única salida server-to-server observada, `delegateToTaskService`, envía `{action,payload}` JSON plano por UrlFetchApp.fetch, sin sobre firmado.
- **Criterios adicionales:** Migrar la ruta USER→TASK y todas las llamadas interservicio a un helper común; exigir sobre válido en el receptor antes del despacho; comprobar con dos deployments/proyectos reales que una llamada sin firma, con firma alterada o destino incorrecto se rechaza.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-084 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-084] Implementar gestión segura de secretos por servicio con rotación y revocación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-084 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; PropertiesService/gestor de secretos
- **Dependencias Expuestas:** getAuthTokenSecret, AUTH_TOKEN_SECRET, SPREADSHEET_ID, customSecret y catálogo de credenciales.
- **Descripción del Alcance:** Eliminar secretos derivados de identificadores públicos/configurables. Generar secretos aleatorios de alta entropía y gestionar claves por emisor/receptor con versión, vigencia, rotación solapada, revocación individual y auditoría de uso. No exponer secretos al frontend ni registrarlos en logs.
- **Criterios de Aceptación:** La ausencia de una clave configurada produce error seguro, no un fallback predecible; cada par de servicios utiliza credenciales administrables; la rotación permite transición controlada; revocar un servicio no invalida a los demás.
- **Ampliación C1.29 / FASE2-01:** `getAuthTokenSecret` cae a SHA-256 de `SPREADSHEET_ID + "_MASTER_AUTH_HMAC_SECRET"` cuando falta `AUTH_TOKEN_SECRET`. El mismo `SPREADSHEET_ID` está hardcodeado en USER, ACCOUNTING, ACADEMIC, TASK y EXAM; por tanto el fallback es predecible desde un identificador presente en el código y no separa servicios. No se acredita rotación/versión de claves ni revocación selectiva en el tráfico real.
- **Criterios adicionales:** Eliminar fallback determinista; requerir secretos aleatorios provisionados por servicio/emisor-receptor en PropertiesService, con versión, rotación solapada y revocación. La ausencia de secreto debe fallar de forma cerrada; probar que revocar una relación no invalida otras.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-085 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-085] Corregir el orden y la atomicidad de la protección anti-replay
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-085 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs
- **Dependencias Expuestas:** verifyInterServiceEnvelope, CacheService, requestId y registro persistente de solicitudes.
- **Descripción del Alcance:** Validar primero estructura, destinatario, vigencia y firma HMAC; solo después reservar el requestId mediante operación atómica y persistente o un mecanismo equivalente. Rechazar replays concurrentes y mantener la deduplicación por un período coherente con la ventana de validez y retención definida.
- **Criterios de Aceptación:** Una firma inválida no consume requestId; dos solicitudes concurrentes con igual requestId producen una sola aceptación; un replay dentro de la ventana se rechaza incluso ante evicción de caché; el registro permite auditoría posterior.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-086 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-086] Aplicar autorización por emisor, receptor, acción y versión de contrato
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-086 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; CatalogoServicios
- **Dependencias Expuestas:** verifyInterServiceEnvelope, CatalogoServicios, permisosConcedidos, sourceService, targetService, action y versión del protocolo.
- **Descripción del Alcance:** Separar autenticación de autorización. Comprobar que el emisor está registrado, activo y posee permiso explícito para la acción solicitada sobre el receptor; validar contrato y esquema por versión, con respuestas y errores normalizados.
- **Criterios de Aceptación:** Un servicio desconocido/inactivo es rechazado; una acción no autorizada se bloquea aunque el HMAC sea correcto; los payloads incompatibles se rechazan; se puede revocar un permiso por acción sin afectar otras relaciones.
- **Ampliación C1.29 / FASE2-01:** `verifyInterServiceEnvelope` solo comprueba campos, target, ventana temporal, anti-replay y HMAC; no valida que `sourceService` esté registrado/activo, ni permiso explícito por emisor-receptor-acción, ni versión/esquema de contrato. Además registra `requestId` en CacheService antes de verificar la firma, permitiendo que un paquete no autenticado consuma una clave de replay. `auditInterServiceCalls` devuelve siempre `auditLogs: []`; `auditServiceBackendIsolationAndDriveSecurity` devuelve flags hardcodeadas; la suite de arquitectura ejecuta funciones locales/mock y no prueba llamadas entre servicios.
- **Criterios adicionales:** Validar emisor, receptor, acción y versión/esquema contra catálogo confiable antes de ejecutar; verificar HMAC antes de reservar el nonce anti-replay; auditar tráfico real con correlationId. Las pruebas deben incluir emisor desconocido/inactivo, acción no autorizada, contrato incompatible, firma válida pero permiso insuficiente, replay y dos proyectos separados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-088 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-088] Incluir todos los datos probatorios y relaciones en el hash de cada evento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-088 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, recordWorkflowDecisionCorrection, verifyWorkflowDecisionAuditChain, observaciones, ipOrigen, motivoCorreccion y decisionIdOriginal.
- **Descripción del Alcance:** Definir un esquema canónico del evento que incluya identificadores, proceso, actor verificado, acción, fecha, IP/fuente confiable, observaciones, motivo, referencia a evento original y hash previo. Serializar de forma determinista y someter todos los campos probatorios a la función criptográfica.
- **Criterios de Aceptación:** Modificar cualquier campo probatorio provoca fallo de integridad; una corrección queda vinculada estructuralmente al evento original; los hashes se recalculan sobre el mismo esquema canónico en escritura y verificación.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-089 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-089] Autorizar y serializar las correcciones de decisiones históricas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-089 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite
- **Dependencias Expuestas:** recordWorkflowDecisionCorrection, validateRolePermission, _verifiedUserId, decisionIdOriginal, solicitudId, nuevaAccionDecision y LockService.
- **Descripción del Alcance:** Derivar actor de la sesión verificada y exigir permiso específico de corrección. Comprobar que la solicitud corresponde al evento original, validar el tipo de corrección y conservar una relación estructurada. Proteger lectura del último hash y append mediante exclusión mutua; impedir correcciones duplicadas o bifurcaciones.
- **Criterios de Aceptación:** Un actor sin permiso no corrige; revisorId manipulado no cambia al autor; una solicitud distinta del evento original es rechazada; acciones no permitidas se rechazan; dos correcciones simultáneas no crean ramas ni eventos duplicados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-090 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-090] Implementar pruebas funcionales de HMAC, anti-replay y auditoría histórica
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-090 (TASK-048 y TASK-049 / F23-Task05 y F23-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; cuatro microservicios; entorno de integración aislado
- **Dependencias Expuestas:** createInterServiceEnvelope, verifyInterServiceEnvelope, getAuthTokenSecret, verifyWorkflowDecisionAuditChain y recordWorkflowDecisionCorrection.
- **Descripción del Alcance:** Sustituir aserciones de presencia por pruebas reales entre despliegues aislados. Cubrir secretos ausentes/rotados/revocados, firma inválida, expiración, replay simple y concurrente, autorización por acción, manipulación/eliminación de eventos, hash previo roto, campos probatorios y correcciones cruzadas.
- **Criterios de Aceptación:** Las pruebas envían sobres reales entre servicios; verifican autenticación y autorización por separado; cada alteración del historial se detecta; las correcciones válidas quedan encadenadas; los escenarios negativos no producen efectos persistentes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-091 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-091] Conectar cada identificador del catálogo con su generador, filtros y servicio real
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-091 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** catalogMaster, getInstitutionalReportCatalog, generateInstitutionalReport, reportId, service, filters, supportedFormats, renderReportsCenterUI y triggerReportGeneration.
