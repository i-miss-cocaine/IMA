  3. Permitir restablecer preferencias.
- **Criterios de Aceptación:**
  - Las preferencias se guardan en el ámbito anunciado.
  - Las vistas personalizadas se restauran correctamente.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P1-07 | Fuentes: completadas.md -->
### [ ] [TAREA-F4-P1-07] Implementar gestión institucional de roles, cargos, departamentos y asignaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Alto · Identidad · Backend
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TASK-044 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-044] TAREAS DERIVADAS DE AUDITORÍA — TASK-044 Y TASK-045 / FASE 23 (2026-11-04)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- [P0] [Motor de Workflows - Integridad Transaccional, Candados Atómicos y Autorización de Decisiones]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FlujosAprobacion`, `LockService`.
- **Capacidades Relacionadas:** F23-002, F23-013, F23-014.
- **Problema Detectado:**
  El procesamiento de decisiones de aprobación presenta riesgos de concurrencia y validación insuficiente de las transiciones. Dos revisores podrían intentar resolver simultáneamente una misma etapa. Además, la secuencia de aprobación no debe depender de información proporcionada por el cliente, como `siguienteAsignadoA` o `nuevoEstadoSolicitud`.
- **Requisitos Funcionales:**
  1. Proteger las decisiones mediante mecanismos de exclusión mutua adecuados (`LockService.getScriptLock()`) para evitar que dos operaciones modifiquen simultáneamente el mismo trámite.
  2. Antes de aceptar una decisión, recuperar el estado actual de la solicitud y comprobar que coincide con el estado esperado.
  3. Identificar la etapa activa a partir de la definición y el estado persistido del workflow.
  4. Validar que el usuario autenticado sea el responsable autorizado de esa etapa o pertenezca al grupo de aprobadores habilitados.
  5. Comprobar que la operación solicitada esté permitida para el estado actual.
  6. Impedir que el cliente determine libremente el siguiente responsable, la siguiente etapa o el estado final.
  7. Calcular las transiciones en el servidor utilizando la definición vigente del flujo.
  8. Impedir que una decisión se aplique dos veces.
  9. Registrar la decisión y actualizar el estado de la solicitud de manera consistente.
  10. Registrar quién realizó la operación, cuándo, sobre qué etapa y cuál fue su resultado.
  11. Diferenciar los errores de autorización, conflicto de estado, duplicación y fallo de almacenamiento.
- **Comportamiento Esperado:**
  Cuando dos revisores intenten resolver la misma solicitud simultáneamente, solamente una operación válida podrá completar la transición. La segunda deberá recibir un resultado de conflicto o de etapa ya resuelta, sin sobrescribir la decisión anterior.
  Una solicitud no podrá avanzar si el usuario no tiene autorización, si la etapa no está activa o si no se cumplen sus precondiciones.
- **Criterios de Aceptación:**
  - [ ] Ejecutar dos decisiones simultáneas sobre una misma etapa y comprobar que solamente una se registra como decisión efectiva.
  - [ ] Intentar aprobar una etapa desde una cuenta sin autorización y verificar su rechazo.
  - [ ] Manipular los parámetros de siguiente responsable y siguiente estado desde el cliente y comprobar que son ignorados o rechazados en favor de la definición del servidor.
  - [ ] Intentar aprobar una etapa que ya fue resuelta y comprobar detección de conflicto.
  - [ ] Intentar avanzar una solicitud desde un estado anterior inválido.
  - [ ] Simular un error durante el almacenamiento y comprobar que no se produce una transición inconsistente.
  - [ ] Verificar que las decisiones válidas conservan su historial inalterado.
- **Estado:** Pendiente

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
- **Archivos Involucrados:** backend/user-service/Code.gs; FlujosAprobacion; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, FlujosAprobacion.pasosEtapas, estado actual, accionDecision y siguiente etapa.
- **Descripción del Alcance:** Cargar la definición publicada del workflow y calcular la etapa activa, acciones permitidas, grupos autorizados y siguiente responsable en servidor. Validar estado de origen y transición permitida con lista cerrada; rechazar acciones desconocidas y duplicidades de todas las decisiones que afecten una etapa, no solo APROBADO/RECHAZADO.
- **Criterios de Aceptación:** Una acción no definida se rechaza sin escritura; cada transición coincide con el flujo publicado; una etapa no activa no puede resolverse; se bloquean duplicados de aprobación, rechazo, devolución y derivación conforme a política.

### [AUD-NG-068] Hacer consistente la escritura del historial y el estado de cada trámite
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-068 (TASK-044 / F23-Task01)
- **Archivos Involucrados:** backend/user-service/Code.gs; SolicitudesTramites; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, LockService, appendRow, setValue y getWorkflowHistory.
- **Descripción del Alcance:** Diseñar persistencia recuperable para que la decisión y el nuevo estado del trámite se confirmen como una sola operación lógica. Incorporar identificador de operación y estado de procesamiento, validar las escrituras y permitir recuperación segura ante fallo parcial sin duplicar ni perder el historial.
- **Criterios de Aceptación:** Fallos inducidos después de cada escritura no dejan estado contradictorio; cada decisión confirmada tiene exactamente una actualización de estado; la recuperación puede completarse de forma idempotente; el historial conserva las decisiones anteriores.

### [AUD-NG-069] Propagar claves idempotentes en fetchApi y controlar los reintentos de POST
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-069 (TASK-045 / F23-Task02)
- **Archivos Involucrados:** js/api.js; backend/user-service/Code.gs; servicios consumidores de fetchApi
- **Dependencias Expuestas:** fetchApi, MAX_RETRIES, idempotencyToken, idempotencyKey, checkAndRegisterIdempotencyKey y saveIdempotentResult.
- **Descripción del Alcance:** Generar y conservar una clave de operación por solicitud lógica, propagarla en todos los intentos y exigirla para operaciones mutables/reintentables. Desactivar reintentos automáticos para acciones no idempotentes que no tengan clave o protocolo seguro de repetición. Mantener la misma clave en reintentos y una clave nueva para una operación legítima diferente.
- **Criterios de Aceptación:** Una respuesta perdida después de una escritura no crea un segundo registro; todos los reintentos de una operación usan la misma clave; una nueva acción del usuario usa otra clave; las mutaciones sin protección no se reintentan automáticamente.

### [AUD-NG-070] Persistir resultados idempotentes más allá del caché temporal
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-070 (TASK-045 / F23-Task02)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; almacenamiento persistente de operaciones
- **Dependencias Expuestas:** CacheService, checkAndRegisterIdempotencyKey, saveIdempotentResult y doPost.
- **Descripción del Alcance:** Crear un registro durable de claves, usuario, acción, firma del payload, estado de operación, resultado y fecha de expiración/retención. Mantener CacheService solo como optimización, no como fuente de verdad. Definir política de retención, recuperación y manejo de resultados grandes o fallos de almacenamiento.
- **Criterios de Aceptación:** La misma clave recupera el resultado tras expirar/evictar caché y tras reinicio del servicio; claves con payload distinto se rechazan; los errores al guardar la clave no permiten reportar una operación como protegida; la retención se aplica según política auditable.
- **Ampliación C1.26 / FASE2-T19:** La ruta `createInstitutionalServiceRequest` utiliza `COMM_REQ_<idempotencyKey>` durante 600 segundos y devuelve el resultado cacheado sin comparar el usuario verificado, la acción ni una firma del payload. La clave no contiene identidad y `CacheService.getScriptCache()` es compartida por el proyecto; reutilizar la misma clave desde otra cuenta puede devolver la solicitud y los datos del primer solicitante. El registro durable y la protección idempotente deben abarcar esta ruta, no solo `IDEM_USER_<action>_<token>`.
- **Criterios adicionales:** Reutilizar una clave desde otro usuario nunca devuelve el resultado ajeno; misma identidad y payload idéntico devuelve el resultado idempotente; payload o identidad distintos se rechazan. Las claves, firmas y registros persistentes deben incluir la identidad verificada y conservar el aislamiento entre servicios/acciones.

### [AUD-NG-071] Reservar claves idempotentes de forma atómica antes de ejecutar operaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-071 (TASK-045 / F23-Task02)
- **Dependencias Expuestas:** checkAndRegisterIdempotencyKey, saveIdempotentResult, LockService y doPost.
- **Descripción del Alcance:** Implementar reserva atómica por clave con estados EnProceso/Completada/Fallida y exclusión mutua o restricción única persistente. Si otra petición llega mientras la primera está en proceso, devolver estado recuperable o esperar el resultado, sin ejecutar la operación otra vez.
- **Criterios de Aceptación:** Dos solicitudes simultáneas con la misma clave producen un único efecto; una clave reservada no se puede ejecutar por segunda vez; fallos permiten recuperación controlada; la clave queda vinculada al resultado definitivo.

### [AUD-NG-072] Implementar pruebas funcionales de concurrencia, autorización e idempotencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-072 (TASK-044 y TASK-045 / F23-Task01 y F23-Task02)
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; js/api.js; entorno de pruebas aislado
- **Dependencias Expuestas:** processWorkflowDecision, fetchApi, checkAndRegisterIdempotencyKey, saveIdempotentResult, SolicitudesTramites y RevisionesDecisionesTramite.
- **Descripción del Alcance:** Sustituir las aserciones de presencia textual por pruebas reales con persistencia aislada. Cubrir revisor manipulado, etapa incorrecta, transición inválida, dos decisiones simultáneas, fallo entre escrituras, POST repetido tras pérdida de respuesta, clave con payload diferente, expiración de caché y solicitudes interservicio.
- **Criterios de Aceptación:** Las pruebas invocan las operaciones reales y verifican filas/resultados; una sola decisión gana la concurrencia; no hay efectos duplicados en reintentos; las operaciones no autorizadas se rechazan; cada criterio produce evidencia reproducible.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2319-2352; clave TASK-045; asignación única: Dirección -->

---

<!-- ID: TASK-045 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-045] [P0] [Motor de Workflows - Idempotencia de Solicitudes, Decisiones y Operaciones Institucionales]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `SolicitudesTramites`, `RevisionesDecisionesTramite`, `F23-Task01`.
- **Capacidades Relacionadas:** F23-002, F23-015, F23-025, F23-026.
- **Problema Detectado:**
  El envío repetido de formularios y las llamadas interservicio pueden generar registros, tareas, decisiones o acciones duplicadas cuando el usuario vuelve a pulsar un botón, pierde la conexión o el servicio no responde a tiempo.
- **Requisitos Funcionales:**
  1. Incorporar identificadores únicos de operación para las solicitudes que puedan repetirse.
  2. Admitir una clave de idempotencia (`Idempotency-Key`) en los envíos de trámites y operaciones sensibles.
  3. Asociar cada clave con el usuario, tipo de operación y resultado correspondiente.
  4. Guardar la relación entre la clave y el registro generado.
  5. Si se recibe nuevamente la misma operación, devolver el resultado previamente registrado cuando corresponda.
  6. Rechazar la reutilización de una misma clave con un contenido diferente.
  7. Controlar la duplicación en las decisiones de aprobación.
  8. Extender la protección a las acciones interservicio y a las tareas generadas por eventos.
  9. Evitar que un reintento genere varias notificaciones o ejecute dos veces una operación externa.
  10. Definir una política de conservación de las claves procesadas.
- **Comportamiento Esperado:**
  Una operación debe poder repetirse técnicamente sin que sus efectos se dupliquen.
  Si una solicitud se registra correctamente, pero la respuesta no llega al navegador, el siguiente intento debe recuperar el resultado original y no crear otro trámite.
- **Criterios de Aceptación:**
  - [ ] Enviar dos veces el mismo formulario con idéntica clave y verificar que se devuelve el mismo resultado sin duplicar registros.
  - [ ] Repetir una solicitud después de una interrupción de conexión y recuperar el trámite original.
  - [ ] Reutilizar una clave con contenido diferente y verificar el rechazo de la solicitud.
  - [ ] Repetir una decisión de aprobación y comprobar que no se duplica la transición.
  - [ ] Repetir una solicitud interservicio y verificar la idempotencia.
  - [ ] Comprobar que no se generan registros ni acciones duplicadas.
  - [ ] Verificar que dos solicitudes legítimas diferentes puedan procesarse independientemente.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2397-2443; clave TASK-047; asignación única: Dirección -->

---

<!-- ID: TASK-047 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-047] TAREAS DERIVADAS DE AUDITORÍA — TASK-047 (HALLAZGO ADICIONAL), TASK-048 Y TASK-049 / FASE 23 (2026-11-04)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
