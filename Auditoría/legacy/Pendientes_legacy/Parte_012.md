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
- **Estado:** [ ] Pendiente

---
---
### [TASK-045] [F23-Task02] [P0] [Motor de Workflows - Idempotencia de Solicitudes, Decisiones y Operaciones Institucionales]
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-046] [F23-Task03] [P0] [Arquitectura Distribuida - Enrutador Universal de Spreadsheets y Resolución Dinámica de Fuentes de Datos]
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
  - [ ] Registrar fuentes de diferentes dominios y ciclos lectivos.
  - [ ] Resolver fuentes desde los servicios académico, usuario y contable de manera transparente.
  - [ ] Comprobar que un ciclo lectivo no consulte datos de otro ciclo sin autorización explícita.
  - [ ] Intentar consultar una fuente inexistente y verificar el manejo seguro del error.
  - [ ] Deshabilitar una fuente y comprobar que se rechaza su utilización.
  - [ ] Registrar una nueva partición sin tener que modificar cada consumidor.
  - [ ] Comprobar la compatibilidad de esquemas entre particiones.
  - [ ] Verificar que las referencias históricas no cambian al registrar nuevas fuentes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-047] [F23-Task04] [P0] [Arquitectura Distribuida - Catálogo Institucional de Cuentas, Servicios y Permisos Distribuidos]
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
  - [ ] Registrar servicios de al menos dos cuentas de Google diferentes.
  - [ ] Asociar a cada servicio su propio Spreadsheet.
  - [ ] Consultar los servicios registrados desde el servicio central.
  - [ ] Revocar un servicio sin eliminar su historial ni romper auditorías.
  - [ ] Cambiar el responsable y verificar las autorizaciones actualizadas.
  - [ ] Intentar registrar un servicio duplicado y verificar su rechazo.
  - [ ] Consultar un servicio suspendido y comprobar que se bloquean peticiones.
  - [ ] Comprobar que los permisos de almacenamiento y los privilegios institucionales se administran por separado.
- **Estado:** [ ] Pendiente

---
---
### [TASK-048] [F23-Task05] [P0] [Seguridad y Red - Protocolo Universal de Comunicación Interservicio y Gestión de Credenciales]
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
  7. Gestionar secretos fuera del código fuente y del navegador (`PropertiesService`).
  8. Incorporar rotación de claves sin interrumpir innecesariamente la comunicación.
  9. Permitir revocar credenciales de un servicio sin afectar a los demás.
  10. Establecer permisos por operación, no solamente por servicio.
  11. Separar consultas, modificaciones, operaciones administrativas y acciones sensibles.
  12. Mantener compatibilidad de versiones del protocolo.
  13. Evitar que una respuesta autenticada se interprete automáticamente como una autorización para modificar cualquier recurso.
  14. Validar el contenido y la estructura de cada solicitud y respuesta.
- **Comportamiento Esperado:**
  Un servicio debe poder comunicarse con otro servicio perteneciente a una cuenta diferente, siempre que exista una autorización explícita.
  Un servicio no debe poder suplantar a otro ni utilizar sus credenciales para acceder a operaciones ajenas.
- **Criterios de Aceptación:**
  - [ ] Comunicación autenticada entre dos cuentas diferentes con verificación de firma HMAC.
  - [ ] Rechazar solicitudes sin firma o con firma incorrecta.
  - [ ] Rechazar solicitudes expiradas por tiempo de vigencia.
  - [ ] Rechazar repetición de solicitudes (protección anti-replay).
  - [ ] Ejecutar rotación de credenciales sin interrupción de servicio.
  - [ ] Revocación individual de un servicio específico.
  - [ ] Rechazar intento de ejecutar una operación no autorizada.
  - [ ] Inspeccionar el frontend para comprobar que no contiene secretos ni claves de servicio.
  - [ ] Verificar que los errores no exponen claves ni tokens en texto plano.
- **Estado:** [ ] Pendiente

---
---
### [TASK-049] [F23-Task06] [P0] [Auditoría Criptográfica - Protección de Decisiones Históricas y Auditoría Anti-Manipulación]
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
  8. Mantener separados los registros de auditoría y los datos operativos modificables.
  9. Permitir registrar correcciones mediante nuevos eventos vinculados, sin reescribir silenciosamente el historial.
  10. Restringir las operaciones administrativas sobre los registros históricos.
- **Comportamiento Esperado:**
  Si una decisión histórica cambia de manera no autorizada, la verificación de integridad debe detectar la alteración.
  Las correcciones legítimas deben quedar documentadas como nuevos eventos vinculados al registro original.
- **Criterios de Aceptación:**
  - [ ] Crear una secuencia de decisiones encadenadas por hash.
  - [ ] Verificar la integridad matemática de la secuencia histórica.
  - [ ] Modificar un registro histórico de prueba y comprobar que la auditoría detecta la alteración.
