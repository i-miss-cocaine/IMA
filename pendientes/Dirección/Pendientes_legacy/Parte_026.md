- **Criterios adicionales:** Eliminar fallback determinista; requerir secretos aleatorios provisionados por servicio/emisor-receptor en PropertiesService, con versión, rotación solapada y revocación. La ausencia de secreto debe fallar de forma cerrada; probar que revocar una relación no invalida otras.

- **Ampliación C1.293 de AUD-NG-084:** el mismo fallback getAuthTokenSecret aparece también en DEVELOPER: se deriva del SPREADSHEET_ID placeholder y del literal _MASTER_AUTH_HMAC_SECRET cuando falta AUTH_TOKEN_SECRET. La presencia real de Script Properties no es observable desde esta auditoría; exigir fail-closed en los seis servicios.
- **Estado de ejecución C1.805:** En ejecución. USER, ACADEMIC, ACCOUNTING y DEVELOPER usan secretos HMAC dedicados y resolución contra `CatalogoCredencialesServicios`; se elimina el fallback de DEVELOPER a `AUTH_TOKEN_SECRET`, que permanece reservado para tokens de sesión. USER/ACADEMIC/DEVELOPER aceptan durante la transición la clave ACTIVE y versiones VERIFY_ONLY almacenadas bajo propiedades versionadas; la revocación de una versión no invalida la activa. ACADEMIC valida HMAC antes de reservar el requestId y serializa la reserva con ScriptLock.
- **Evidencia local/CI:** contratos Node.js en GitHub Actions Node 24.22.2; Accounting Import Preflight run 44099188130 SUCCESS 44/44; Identity Mapping run 44098993823 SUCCESS; Developer Service Registry run 44099042479 SUCCESS. Pruebas cubren clave antigua/nueva durante solapamiento, revocación selectiva, rechazo de firma inválida sin consumir requestId y replay.
- **Pendiente para cierre:** automatizar/procedimentar el alta y rotación coordinada de propiedades por despliegue, registrar auditoría de uso de credenciales sin exponer secretos y obtener evidencia autorizada de las Script Properties y deployments reales. No se afirma que los secretos estén provisionados en entornos desplegados.

- **Resolución normativa C3.007:** La provisión, rotación y revocación de secretos HMAC por par de servicios queda supersedida por Normas_Desarollo.md §17.8. No crear propiedades de secretos interservicio ni automatizar copias de claves entre proyectos. No eliminar ni modificar AUTH_TOKEN_SECRET destinado a firmar/verificar la sesión de usuario; ese secreto pertenece al login, no al canal interservicio. La evidencia de propiedades/deployments reales no se afirma ni se necesita para esta resolución normativa.
- **Estado:** Supersedida por norma vigente (NDASC §17.8); no implementar gestión de secretos HMAC personalizados.

### [AUD-NG-085] Corregir el orden y la atomicidad de la protección anti-replay
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-085 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Alto
- **Dependencias Expuestas:** verifyInterServiceEnvelope, CacheService, requestId y registro persistente de solicitudes.
- **Descripción del Alcance:** Validar primero estructura, destinatario, vigencia y firma HMAC; solo después reservar el requestId mediante operación atómica y persistente o un mecanismo equivalente. Rechazar replays concurrentes y mantener la deduplicación por un período coherente con la ventana de validez y retención definida.
- **Criterios de Aceptación:** Una firma inválida no consume requestId; dos solicitudes concurrentes con igual requestId producen una sola aceptación; un replay dentro de la ventana se rechaza incluso ante evicción de caché; el registro permite auditoría posterior.

- **Resolución normativa C3.008:** La protección anti-replay basada en sobres HMAC y reserva de nonce descrita en este hallazgo queda supersedida junto con AUD-NG-083 por Normas_Desarollo.md §17.8. No introducir requestId/nonce como token personalizado ni propiedades secretas para un protocolo interservicio que la norma vigente no permite. El hallazgo se conserva como antecedente histórico y no bloquea la implementación del registro central.
- **Estado:** Supersedida por norma vigente (NDASC §17.8); no implementar anti-replay de sobres HMAC interservicio.

### [AUD-NG-086] Aplicar autorización por emisor, receptor, acción y versión de contrato
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-086 (TASK-048 / F23-Task05)
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; CatalogoServicios
- **Dependencias Expuestas:** verifyInterServiceEnvelope, CatalogoServicios, permisosConcedidos, sourceService, targetService, action y versión del protocolo.
- **Descripción del Alcance:** Separar autenticación de autorización. Comprobar que el emisor está registrado, activo y posee permiso explícito para la acción solicitada sobre el receptor; validar contrato y esquema por versión, con respuestas y errores normalizados.
- **Criterios de Aceptación:** Un servicio desconocido/inactivo es rechazado; una acción no autorizada se bloquea aunque el HMAC sea correcto; los payloads incompatibles se rechazan; se puede revocar un permiso por acción sin afectar otras relaciones.
- **Ampliación C1.29 / FASE2-01:** `verifyInterServiceEnvelope` solo comprueba campos, target, ventana temporal, anti-replay y HMAC; no valida que `sourceService` esté registrado/activo, ni permiso explícito por emisor-receptor-acción, ni versión/esquema de contrato. Además registra `requestId` en CacheService antes de verificar la firma, permitiendo que un paquete no autenticado consuma una clave de replay. `auditInterServiceCalls` devuelve siempre `auditLogs: []`; `auditServiceBackendIsolationAndDriveSecurity` devuelve flags hardcodeadas; la suite de arquitectura ejecuta funciones locales/mock y no prueba llamadas entre servicios.
- **Criterios adicionales:** Validar emisor, receptor, acción y versión/esquema contra catálogo confiable antes de ejecutar; verificar HMAC antes de reservar el nonce anti-replay; auditar tráfico real con correlationId. Las pruebas deben incluir emisor desconocido/inactivo, acción no autorizada, contrato incompatible, firma válida pero permiso insuficiente, replay y dos proyectos separados.

- **Implementación C3.009:** el resolver central rechaza servicios desconocidos/duplicados/inactivos, verifica permiso exacto por acción, asigna servicios individuales por rol+correo/puesto verificados y servicios compartidos por rol, valida relaciones activas cuando existe emisor explícito y compara versión de contrato. El cliente enruta ACADEMIC/TASK/EXAM/ACCOUNTING por clave de dominio y descriptor local; los cinco servicios receptores USER/ACADEMIC/ACCOUNTING/TASK/EXAM rechazan contractVersion distinta de v8.4.0. La actualización de permisos permite revocar una acción sin modificar las demás.
- **Resolución normativa:** no se implementa autenticación HMAC de un servicio emisor ni secreto interservicio; bajo NDASC §17.8 el principal de autorización es la sesión de usuario verificada en login, reutilizada para resolver la ruta y autorizada por rol/acción en el receptor. Las relaciones de servicio se conservan como restricciones de catálogo, no como prueba criptográfica de identidad del emisor.
- **Evidencia:** GitHub Actions Developer Service Registry Contract run 45326602592 — SUCCESS; `git diff --check`; `node --check` en los cinco servicios receptores, developer-service, js/api.js y js/developer.js; 23/23 pruebas Node.js PASS, incluidas asignación por rol/puesto, servicio compartido, ambigüedad, emisor inactivo, relación revocada y versión incompatible.
- **Estado:** [x] Completada (C3.009). La prueba real entre dos cuentas/proyectos separados permanece en AUD-NG-090/TASK-047, no se declara ejecutada.

### [AUD-NG-087] Verificar la continuidad real de la cadena y rechazar hashes ausentes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-087 (TASK-049 / F23-Task06)
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite; servicio de auditoría
- **Dependencias Expuestas:** verifyWorkflowDecisionAuditChain, hashPrevio, hashActual, hash génesis y checkpoints.
- **Descripción del Alcance:** Validar cada hash y además comprobar que hashPrevio coincida exactamente con hashActual del evento inmediatamente anterior, comenzando por el valor génesis. Marcar como inconsistencia cualquier hash vacío, enlace roto, evento eliminado o secuencia incompleta; al filtrar por solicitud, verificar el tramo global correspondiente sin perder continuidad.
- **Criterios de Aceptación:** Cambiar un dato, quitar un hash, alterar un enlace o eliminar una fila de prueba produce cadena inválida; una cadena completa se verifica de forma determinista; el último hash se compara con un checkpoint confiable.

- **Implementación C3.010:** Se verifica la cadena completa en orden global, no solo la solicitud filtrada; cada hashPrevio debe enlazar con el hashActual anterior desde el génesis. Hash ausente, enlace roto, ID duplicado, alteración o truncamiento final se detectan. El último ID/hash/total se compara con checkpoint interno persistido; las escrituras quedan bloqueadas si la integridad falla. El primer baseline se inicializa solo tras verificar el historial existente.
- **Evidencia CI:** GitHub Actions Developer Service Registry Contract run 45327820272 — SUCCESS; Node.js 24.22; 43/43 pruebas PASS; node --check en user-service, academic-service, accounting-service, task-service, exam-service, developer-service, js/api.js y js/developer.js; git diff --check PASS.
- **Estado:** [x] Completada (C3.010).

### [AUD-NG-088] Incluir todos los datos probatorios y relaciones en el hash de cada evento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-088 (TASK-049 / F23-Task06)
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, recordWorkflowDecisionCorrection, verifyWorkflowDecisionAuditChain, observaciones, ipOrigen, motivoCorreccion y decisionIdOriginal.
- **Descripción del Alcance:** Definir un esquema canónico del evento que incluya identificadores, proceso, actor verificado, acción, fecha, IP/fuente confiable, observaciones, motivo, referencia a evento original y hash previo. Serializar de forma determinista y someter todos los campos probatorios a la función criptográfica.
- **Criterios de Aceptación:** Modificar cualquier campo probatorio provoca fallo de integridad; una corrección queda vinculada estructuralmente al evento original; los hashes se recalculan sobre el mismo esquema canónico en escritura y verificación.

- **Implementación C3.011:** Los eventos nuevos v2 incluyen IDs, solicitud, etapa, actor verificado, acción, observaciones internas/públicas, fecha, fuente de ejecución, hash previo, vínculo/motivo de corrección, versión de esquema, rol y correlationId en JSON determinista SHA-256. No se inventa IP: IpMetadata queda vacío y FuenteEjecucion registra APPS_SCRIPT. Los registros legacy se verifican con su fórmula original y generan advertencia explícita porque no cubrían todos los campos v2; no se reescriben.
- **Evidencia CI:** GitHub Actions run 45327820272 — SUCCESS; Node.js 24.22; 43/43 pruebas PASS; node --check en siete archivos Apps Script/JS; git diff --check PASS.
- **Estado:** [x] Completada (C3.011).

### [AUD-NG-089] Autorizar y serializar las correcciones de decisiones históricas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-089 (TASK-049 / F23-Task06)
- **Dependencias Expuestas:** recordWorkflowDecisionCorrection, validateRolePermission, _verifiedUserId, decisionIdOriginal, solicitudId, nuevaAccionDecision y LockService.
- **Descripción del Alcance:** Derivar actor de la sesión verificada y exigir permiso específico de corrección. Comprobar que la solicitud corresponde al evento original, validar el tipo de corrección y conservar una relación estructurada. Proteger lectura del último hash y append mediante exclusión mutua; impedir correcciones duplicadas o bifurcaciones.
- **Criterios de Aceptación:** Un actor sin permiso no corrige; revisorId manipulado no cambia al autor; una solicitud distinta del evento original es rechazada; acciones no permitidas se rechazan; dos correcciones simultáneas no crean ramas ni eventos duplicados.

- **Implementación C3.012:** El actor procede exclusivamente de _verifiedUserId y el rol de claims verificados; revisorId del cliente se ignora. La corrección valida ID original, solicitud asociada, motivo y acción permitida; bloquea duplicados; conserva el evento original y añade uno nuevo vinculado. LockService serializa verificación/append; correlationId evita duplicados; se compensa el append si falla el checkpoint o la actualización del estado.
- **Evidencia CI:** GitHub Actions run 45327820272 — SUCCESS; Node.js 24.22; 43/43 pruebas PASS; node --check en siete archivos Apps Script/JS; git diff --check PASS.
- **Estado:** [x] Completada (C3.012).

### [AUD-NG-090] Implementar pruebas funcionales de HMAC, anti-replay y auditoría histórica
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-090 (TASK-048 y TASK-049 / F23-Task05 y F23-Task06)
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; cuatro microservicios; entorno de integración aislado
- **Dependencias Expuestas:** createInterServiceEnvelope, verifyInterServiceEnvelope, getAuthTokenSecret, verifyWorkflowDecisionAuditChain y recordWorkflowDecisionCorrection.
- **Descripción del Alcance:** Sustituir aserciones de presencia por pruebas reales entre despliegues aislados. Cubrir secretos ausentes/rotados/revocados, firma inválida, expiración, replay simple y concurrente, autorización por acción, manipulación/eliminación de eventos, hash previo roto, campos probatorios y correcciones cruzadas.
- **Criterios de Aceptación:** Las pruebas envían sobres reales entre servicios; verifican autenticación y autorización por separado; cada alteración del historial se detecta; las correcciones válidas quedan encadenadas; los escenarios negativos no producen efectos persistentes.

- **Resolución normativa C3.012:** las pruebas de HMAC/anti-replay entre servicios se conservan como antecedente, pero quedan supersedidas por Normas_Desarollo.md §17.8. Las pruebas de cadena SHA-256, alteración, eliminación, corrección, idempotencia y concurrencia sí se ejecutaron en Node.js. Falta la prueba real de dos proyectos Apps Script aislados con las cuentas institucionales; no se declara ejecutada.
- **Estado:** Pendiente exclusivamente por validación real entre proyectos/deployments; no bloquea las tareas locales independientes.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2486-2652; clave TASK-049; asignación única: Dirección -->

---

<!-- ID: TASK-049 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-049] [P0] [Auditoría Criptográfica - Protección de Decisiones Históricas y Auditoría Anti-Manipulación]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `RevisionesDecisionesTramite`, `F23-Task01`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-003, F23-012, F23-028.
- **Problema Detectado:**
  El historial de decisiones está implementado y verificado funcionalmente, pero los registros no disponen de garantías suficientes frente a modificaciones posteriores no autorizadas.
- **Requisitos Funcionales:**
  1. Conservar los registros históricos de decisiones.
  2. Evitar modificaciones y eliminaciones silenciosas de eventos anteriores.
  3. Incorporar un mecanismo de integridad criptográfica.
  4. Evaluar el encadenamiento de hashes entre eventos consecutivos (`hashPrevio`, `hashActual`).
  5. Registrar identificador del evento, proceso, actor, operación, fecha y datos relevantes.
  6. Permitir verificar la integridad de una secuencia histórica mediante una función de auditoría.
  7. Registrar intentos de modificación o eliminación no autorizada.
