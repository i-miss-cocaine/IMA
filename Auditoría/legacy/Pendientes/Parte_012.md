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
  - [X] Ejecutar dos decisiones simultáneas sobre una misma etapa y comprobar que solamente una se registra como decisión efectiva.
  - [X] Intentar aprobar una etapa desde una cuenta sin autorización y verificar su rechazo.
  - [X] Manipular los parámetros de siguiente responsable y siguiente estado desde el cliente y comprobar que son ignorados o rechazados en favor de la definición del servidor.
  - [X] Intentar aprobar una etapa que ya fue resuelta y comprobar detección de conflicto.
  - [X] Intentar avanzar una solicitud desde un estado anterior inválido.
  - [X] Simular un error durante el almacenamiento y comprobar que no se produce una transición inconsistente.
  - [X] Verificar que las decisiones válidas conservan su historial inalterado.
- **Estado:** [X] Completada

---
---
### [TASK-045] [X] [F23-Task02] [P0] [Motor de Workflows - Idempotencia de Solicitudes, Decisiones y Operaciones Institucionales]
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
  - [X] Enviar dos veces el mismo formulario con idéntica clave y verificar que se devuelve el mismo resultado sin duplicar registros.
  - [X] Repetir una solicitud después de una interrupción de conexión y recuperar el trámite original.
  - [X] Reutilizar una clave con contenido diferente y verificar el rechazo de la solicitud.
  - [X] Repetir una decisión de aprobación y comprobar que no se duplica la transición.
  - [X] Repetir una solicitud interservicio y verificar la idempotencia.
  - [X] Comprobar que no se generan registros ni acciones duplicadas.
  - [X] Verificar que dos solicitudes legítimas diferentes puedan procesarse independientemente.
- **Estado:** [X] Completada

---
---
### [TASK-046] [X] [F23-Task03] [P0] [Arquitectura Distribuida - Enrutador Universal de Spreadsheets y Resolución Dinámica de Fuentes de Datos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `CatalogoSpreadsheets`, `F23-Task04`.
- **Capacidades Relacionadas:** F23-008, F23-009.
- **Problema Detectado:**
  Existe un catálogo de fuentes distribuidas en el servicio contable, pero la resolución de datos no está estandarizada en todos los servicios. Persisten referencias rígidas a `SPREADSHEET_ID`, especialmente en servicios académicos y de usuarios. Esto limita la distribución de información por cuentas, departamentos, dominios y ciclos lectivos.
- **Requisitos Funcionales:**
  1. Establecer un mecanismo común (`resolveSpreadsheetSource`) para resolver la fuente de datos que corresponde a cada operación.
  2. Utilizar el catálogo de fuentes existente como referencia arquitectónica, conservando su funcionalidad y ampliándolo cuando sea necesario.
  3. Permitir registrar múltiples Spreadsheets por:
     - Dominio institucional.
     - Departamento.
     - Área de responsabilidad.
     - Ciclo lectivo.
     - Tipo de información.
     - Cuenta propietaria.
     - Servicio responsable.
  4. Permitir definir una fuente predeterminada cuando no exista una partición específica.
  5. Resolver automáticamente la fuente adecuada según el contexto de la consulta.
  6. Evitar que cada servicio tenga que mantener una tabla independiente de identificadores de Spreadsheets.
  7. Incorporar validaciones de existencia, disponibilidad, autorización y compatibilidad de esquema.
  8. Permitir registrar versiones de esquema.
  9. Detectar fuentes inexistentes, deshabilitadas, duplicadas o incompatibles.
  10. Mantener referencias históricas a las fuentes utilizadas por registros y operaciones anteriores.
  11. Permitir agregar nuevas fuentes sin modificar manualmente todas las funciones que consultan información.
- **Comportamiento Esperado:**
  Cuando un módulo solicite información de un dominio y ciclo lectivo determinados, el enrutador deberá identificar la fuente correspondiente y proporcionar acceso únicamente si el servicio tiene autorización.
  La ausencia de una fuente no debe provocar una lectura silenciosa desde un Spreadsheet incorrecto.
- **Criterios de Aceptación:**
  - [X] Registrar fuentes de diferentes dominios y ciclos lectivos.
  - [X] Resolver fuentes desde los servicios académico, usuario y contable de manera transparente.
  - [X] Comprobar que un ciclo lectivo no consulte datos de otro ciclo sin autorización explícita.
  - [X] Intentar consultar una fuente inexistente y verificar el manejo seguro del error.
  - [X] Deshabilitar una fuente y comprobar que se rechaza su utilización.
  - [X] Registrar una nueva partición sin tener que modificar cada consumidor.
  - [X] Comprobar la compatibilidad de esquemas entre particiones.
  - [X] Verificar que las referencias históricas no cambian al registrar nuevas fuentes.
- **Ampliación C1.29 / FASE2-01:** USER, ACCOUNTING, ACADEMIC, TASK y EXAM mantienen el mismo `SPREADSHEET_ID` literal. `resolveSpreadsheetSource` solo está definido en USER/ACCOUNTING/ACADEMIC y cada uno tiene una única llamada adicional; TASK y EXAM no lo implementan. En USER/ACCOUNTING/ACADEMIC la mayoría de accesos siguen usando `SpreadsheetApp.openById(SPREADSHEET_ID)` (más de 150 referencias por servicio). El `SERVICE_REGISTRY.resources.spreadsheetId` del frontend contiene IDs de ejemplo que no corresponden al ID operativo. No se acredita partición física ni resolución universal por servicio/dominio.
- **Criterios adicionales:** Cada servicio debe resolver su fuente autorizada por catálogo, dominio, cuenta y contexto; los accesos directos fijos deben migrarse o justificarse. Probar aislamiento de lecturas/escrituras entre USER, ACADEMIC, TASK, EXAM y ACCOUNTING con fuentes distintas; no aceptar IDs placeholder ni fallback a la hoja compartida.
- **Estado:** [X] Completada


**Ampliación C1.31 / FASE2-03 - Auditoría de resolución y catálogo académico (2026-11-05):**
- En `backend/academic-service/Code.gs`, `registerSpreadsheetSource` (líneas 11453-11496) exige dominio, año y spreadsheetId, pero la clave de actualización solo considera dominio+año. Aunque recibe `departamento` y `servicio`, no los persiste; tampoco registra área de responsabilidad, tipo de información ni cuenta propietaria. `schemaVersion` se almacena sin comprobar compatibilidad. No valida que el Spreadsheet exista, esté disponible o sea accesible por el servicio. Las actualizaciones sobrescriben la fila y no conservan historial de fuentes.
- `resolveSpreadsheetSource` (líneas 11499-11538) ignora departamento y servicio, resuelve únicamente por dominio+año y devuelve `status:"success"` con `resolved:false` y el `SPREADSHEET_ID` principal cuando no encuentra una partición. Esto puede dirigir una consulta al archivo equivocado y contradice el requisito de no realizar fallback silencioso.
- `getSpreadsheetCatalog` (líneas 11541-11566) devuelve todas las filas sin distinguir fuentes activas/inactivas ni aplicar un filtro contextual.
- El helper académico `getOrCreateSheet` (líneas 85-150) no inicializa encabezados para `CatalogoSpreadsheets`. En una instalación donde la hoja no exista, la primera alta puede quedar en la fila 1 y luego ser excluida por los `.slice(1)` usados por el resolver y el catálogo.
- Se confirma el resultado C1.29: el resolver continúa sin integración general en las operaciones de negocio; la mayoría de accesos académicos siguen abriendo el `SPREADSHEET_ID` fijo. No duplicar AUD-NG-083, AUD-NG-084 ni AUD-NG-086; conservar estos requisitos y esta evidencia como ampliación de TASK-046.
- **Criterios adicionales:** almacenar y resolver la clave compuesta completa (dominio, departamento, área, año, tipo de información, cuenta y servicio); inicializar esquema explícito; validar ID, permisos y versión; rechazar fuentes inexistentes/incompatibles; eliminar fallback implícito o exigir una fuente predeterminada configurada y autorizada; conservar historial; integrar el resolver en los consumidores de lectura/escritura; probar aislamiento con archivos distintos.

---
---
### [TASK-047] [X] [F23-Task04] [P0] [Arquitectura Distribuida - Catálogo Institucional de Cuentas, Servicios y Permisos Distribuidos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `CatalogoServicios`, `CatalogoSpreadsheets`, `F23-Task03`.
- **Capacidades Relacionadas:** F23-023, F23-024, F23-008, F23-009.
- **Problema Detectado:**
  El catálogo actual de Spreadsheets y el registro de microservicios no proporcionan todavía una administración suficientemente completa de los servicios distribuidos y sus cuentas propietarias. La plataforma debe admitir que diferentes roles o departamentos administren sus propios proyectos Apps Script y sus propios archivos de almacenamiento, sin que la división de cuentas impida la comunicación institucional.
- **Requisitos Funcionales:**
  1. Ampliar el catálogo central para registrar cada servicio distribuido.
  2. Asociar cada servicio con:
     - Identificador único.
     - Departamento o rol responsable.
     - Cuenta propietaria.
     - Proyecto Apps Script.
     - Endpoint desplegado.
     - Spreadsheet asociado.
     - Dominio de datos.
     - Estado de disponibilidad.
     - Versión del contrato de comunicación.
     - Permisos concedidos.
  3. Permitir que un responsable registre un servicio bajo su cuenta de Google.
  4. Permitir que un responsable registre o asocie su Spreadsheet.
  5. Establecer relaciones entre los servicios y los recursos que administran.
  6. Permitir registrar varios servicios para un mismo departamento cuando sea necesario.
  7. Permitir que un servicio atienda más de un dominio de información si sus permisos lo autorizan.
  8. Incorporar estados de servicio: registrado, activo, degradado, desconectado, suspendido y retirado.
  9. Permitir habilitar y revocar relaciones de comunicación.
  10. Conservar el historial de cambios de propietario, responsables, endpoints y recursos.
  11. Detectar servicios duplicados y registros huérfanos.
- **Comportamiento Esperado:**
  El servicio central debe conocer qué servicios existen, quién los administra, qué datos gestionan y qué operaciones están autorizados a realizar.
  La incorporación de un nuevo departamento no debe requerir reconstruir manualmente la arquitectura de comunicación.
- **Criterios de Aceptación:**
  - [X] Registrar servicios de al menos dos cuentas de Google diferentes.
  - [X] Asociar a cada servicio su propio Spreadsheet.
  - [X] Consultar los servicios registrados desde el servicio central.
  - [X] Revocar un servicio sin eliminar su historial ni romper auditorías.
  - [X] Cambiar el responsable y verificar las autorizaciones actualizadas.
  - [X] Intentar registrar un servicio duplicado y verificar su rechazo.
  - [X] Consultar un servicio suspendido y comprobar que se bloquean peticiones.
  - [X] Comprobar que los permisos de almacenamiento y los privilegios institucionales se administran por separado.
- **Estado:** [X] Completada

---
---
### [TASK-048] [X] [F23-Task05] [P0] [Seguridad y Red - Protocolo Universal de Comunicación Interservicio y Gestión de Credenciales]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task04`.
- **Capacidades Relacionadas:** F23-010, F23-023, F23-025, F23-029.
- **Problema Detectado:**
  Existe comunicación mediante HMAC-SHA256, pero la autenticación y autorización no están estandarizadas para todos los servicios. La utilización de claves estáticas compartidas aumenta el riesgo de exposición y dificulta la revocación selectiva.
- **Requisitos Funcionales:**
  1. Establecer un protocolo común de comunicación entre los servicios.
  2. Identificar de manera inequívoca al servicio emisor y receptor.
  3. Firmar las solicitudes utilizando HMAC-SHA256 cuando corresponda al mecanismo de autenticación adoptado.
  4. Incluir identificador de solicitud, fecha de emisión, identificador de correlación y protección contra repetición.
  5. Validar la firma antes de ejecutar operaciones.
  6. Implementar control de vigencia de solicitudes.
