- [P0] [Arquitectura Distribuida - Catálogo Institucional de Cuentas, Servicios y Permisos Distribuidos]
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

**Ampliación ciclo 2 — servicios personales y registro desde el portal de desarrollador:**
1. Incorporar en la consola de Desarrollador una interfaz para registrar servicios asociados a puestos y roles existentes; guardar cuenta Google propietaria, proyecto Apps Script, URL, Spreadsheet, carpeta Drive, dominio de datos, modalidad, estado y versión de contrato.
2. Modalidad individual: cada profesor, coordinador de área, secretaria y contador tendrá su propio servicio, proyecto/despliegue, Spreadsheet y carpeta Drive en su cuenta institucional.
3. Modalidad compartida: Padres y Estudiantes utilizarán la misma cuenta, servicio, despliegue, Spreadsheet y carpeta Drive; Tienda, Cafetería y Transporte podrán compartir esos mismos recursos.
4. El servicio maestro registrará las URL y permitirá enrutar a servicios alojados en cuentas distintas sin exigir que su operador sea propietario de la cuenta Google.
5. No agregar propiedades de comandos ni claves secretas dedicadas para comunicación interservicio. No crear flujos de autorización interactiva ni revalidaciones de sesión por función; el portal reutilizará el contexto establecido en login.
6. Desarrollador administra el plano técnico; no es Administrador ni obtiene por ello acceso institucional irrestricto.
7. Secretaría, Dirección, Coordinación y Administrador acceden conforme a sus facultades; docentes solo a sus clases/grados/secciones; estudiantes solo a sus notas, métricas y tareas; padres solo a estudiantes vinculados.
8. Notas, calificaciones, resultados de exámenes, jornalizaciones, sílabos, planes de clase, guías y exámenes deben respetar esos ámbitos.
9. Los requisitos originales de TASK-047/F23 sobre HMAC, sesión y credenciales se conservan como evidencia; su contradicción con el modelo nuevo debe resolverse técnicamente sin añadir secretos no autorizados ni publicar endpoints.
- **Reevaluación de dependencias C1.969:** `CatalogoServicios` y `CatalogoSpreadsheets` están presentes. F23-TASK03 y F23-TASK04 se conservan como referencias relacionadas; no se encontró acoplamiento runtime directo desde las funciones actuales del registro de servicios, por lo que no bloquean la UI ni el registro de metadatos. Deben revisarse antes de integrar flujos de asignación/orquestación.
- **Implementación C1.969:** registro UI desde la consola de Desarrollador y metadatos v2 para roles/puestos/modalidad/proyecto/Drive/acceso de dominio; migración append-only v1→v2 verificada por Node.js/CI (Developer Service Registry run 45319976509 SUCCESS). Pruebas reales multi-cuenta siguen pendientes.
- **Pendiente:** el servicio maestro aún no ejecuta llamadas autenticadas a los endpoints registrados ni se ha probado comunicación real entre cuentas/deployments. El campo `INSTITUTIONAL_DOMAIN` es metadato declarado; la restricción real del deployment requiere verificación en Google Workspace.
- **Compatibilidad de sesión:** no se agregan prompts interactivos ni se solicita un segundo login; el backend conserva la verificación silenciosa del token firmado y los permisos de acción en el punto de entrada. No se elimina esa verificación en esta iteración porque forma parte de AUD-NG-082 y del contrato de acciones protegidas.
- **Verificación C1.969:** Developer Service Registry Contract run 45319443700 — SUCCESS; Node.js 24, sintaxis Apps Script/contrato y pruebas de registro PASS. Regional Formatting, Department Scope, Hierarchical Configuration, Accounting Import Preflight y Academic Wellbeing Contract también reportaron SUCCESS en el mismo HEAD.
- **Corrección C1.970:** la consola se restringe a usuarios con rol Desarrollador y sesión de login presente; Administrador, Dirección, otros roles y acceso anónimo no heredan acceso al plano técnico. Se añade contrato Node.js de la barrera UI.
- **Verificación C1.972:** Developer Service Registry Contract 45320034556, Academic Wellbeing 45320213291, Regional Formatting 45320034406 y Department Scope 45320034461 — SUCCESS. Se corrigió la allowlist del test de límite UI; el fallo 45320034509 queda registrado como histórico.
- **Implementación C1.973:** la consola permite cambiar estado a registrado, activo, degradado, desconectado, suspendido o retirado; cada cambio utiliza `updateServiceStatus` y registra actor/motivo en `HistorialServiciosDistribuidos`.
- **Verificación C1.973:** Developer Service Registry 45321021206, Regional Formatting 45321021158 y Department Scope 45321021104 — SUCCESS. Contrato Node.js recorre los seis estados y rechaza valores inválidos.
- **Pendiente de ciclo de vida:** el servicio maestro todavía no enruta llamadas ni bloquea solicitudes reales a endpoints suspendidos/retirados; falta implementar resolver/router central y cambios auditados de propietario/recursos.
- **Avance C3.005 (parcial de TASK-047):** se normaliza el sobre {action,payload,correlationId}, se extrae el token del payload anidado y doPost deriva actor/rol exclusivamente de claims firmados; se rechazan solicitudes sin token, tokens inválidos/expirados y suplantación mediante authRole. Se implementa además el resolver central por ServiceID, bloqueo por estado y permiso de acción, actualización auditada de propietario/recursos/permisos, relaciones habilitables/revocables y auditoría de registros/relaciones huérfanas. El cliente dispone de fetchRegisteredServiceApi para resolución central.
- **Verificación C3.005:** GitHub Actions Developer Service Registry Contract, run 45325449960 — SUCCESS; Node.js 24.22.3; node --check en Code.gs, js/api.js y js/developer.js; 15/15 pruebas Node.js PASS, incluidos RBAC negativo/positivo, token ausente/inválido/expirado, spoofing de rol, permisos por acción, estados suspendidos/retirados/desconectados, relaciones activas/revocadas y detección de duplicados/huérfanos.
- **Pendiente real de TASK-047:** prueba autorizada entre dos cuentas Google y deployments Apps Script reales; verificación de restricciones de dominio y operación de la ruta en el entorno institucional. No se declara superada por pruebas mock/locales.
- **Cierre C3.013:** catálogo v2 y UI de registro por rol/puesto; alta y actualización auditadas; modalidades individuales/compartidas; resolución central por ServiceID o clave de servicio; selección por claims verificados de rol/correo/identidad; permiso explícito por acción; bloqueo por estado; relación revocable; versión de contrato validada en resolver y receptores; sesión del portal reutilizada sin prompt interactivo adicional.
- **Verificación local/CI C3.013:** Developer Service Registry Contract run 45382256118 — SUCCESS; Node.js 24; 49/49 pruebas PASS, incluidos asignación individual/compartida, identidad/rol, ambigüedad, versión incompatible, permisos, estados, contención y liberación de LockService; node --check en cinco receptores, developer-service, js/api.js y js/developer.js; git diff --check PASS.
- **Pendiente beta separado:** comunicación real entre dos cuentas Google/proyectos Apps Script, restricción efectiva del dominio institucional y acceso a Sheets/Drive reales. Registrado en beta_test.txt; no se declara probado ni bloquea el cierre de implementación conforme a NDASC §§6 y 14.
- **Estado:** [x] Completada (C3.013; implementación local y contractual)..

### [AUD-NG-082] Exigir sesión autenticada en el plano de control y rechazar roles declarados por el cliente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-082 (TASK-047 / F23-Task04)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/developer-service/Code.gs
- **Dependencias Expuestas:** doPost, ROLE_PERMISSIONS, authRole, verifySessionToken, registerServiceInstance y updateServiceStatus.
- **Descripción del Alcance:** Eliminar el fallback que utiliza payload.authRole cuando no existe token. Resolver el rol exclusivamente a partir de una sesión firmada y vigente, y rechazar solicitudes sin credenciales verificables. Aplicar el mismo principio a todas las acciones del plano de control y registrar el actor autenticado.
- **Criterios de Aceptación:** Un payload sin token se rechaza aunque declare Administrador; un token inválido/expirado se rechaza; el rol efectivo proviene de claims verificados; las acciones administrativas quedan cubiertas por pruebas RBAC negativas y positivas.
- **Ampliación C1.293:** confirmado en DEVELOPER:145–180; si no llega token, doPost toma payload.authRole. ROLE_PERMISSIONS[Administrador] es ["*"], por lo que authRole=Administrador elude la sesión. No se verificó deployment activo.
- **Estado:** [x] Completada (C3.005)

- **Implementación C3.005:** developerNormalizeRequestEnvelope_ adapta el sobre HTTP anidado; doPost exige sesión firmada, toma identidad/rol de claims y elimina el fallback authRole. No se añadió login interactivo ni desafío adicional; se reutiliza el token de la sesión establecida.
- **Evidencia:** pruebas Node.js de ausencia de token (incluido authRole=Administrador), token inválido/expirado, rol falsificado y claims válidos; GitHub Actions run 45325449960 SUCCESS, 15/15 pruebas PASS.
### [AUD-NG-083] Integrar la verificación HMAC en el tráfico real de todos los microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-083 (TASK-048 / F23-Task05)
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs
- **Dependencias Expuestas:** createInterServiceEnvelope, verifyInterServiceEnvelope, doPost, UrlFetchApp/fetch y endpoints interservicio.
- **Descripción del Alcance:** Definir un punto único de creación y verificación de sobres e integrarlo en todas las llamadas entre servicios. Los endpoints que admitan tráfico interservicio deben exigir el sobre validado antes del despacho; las llamadas de salida deben firmar el payload y enviar el sobre completo.
- **Criterios de Aceptación:** Toda llamada entre servicios pasa por el protocolo; los endpoints rechazan sobres ausentes o inválidos; las llamadas internas existentes quedan migradas; la prueba de integración acredita comunicación entre despliegues separados.
- **Ampliación C1.29 / FASE2-01:** En USER, ACCOUNTING, ACADEMIC y DEVELOPER, `createInterServiceEnvelope` y `verifyInterServiceEnvelope` solo aparecen como definiciones, sin consumidores. Los doPost de USER, ACCOUNTING, ACADEMIC, TASK, EXAM y DEVELOPER no llaman a `verifyInterServiceEnvelope` antes del despacho. La única salida server-to-server observada, `delegateToTaskService`, envía `{action,payload}` JSON plano por UrlFetchApp.fetch, sin sobre firmado.
- **Criterios adicionales:** Migrar la ruta USER→TASK y todas las llamadas interservicio a un helper común; exigir sobre válido en el receptor antes del despacho; comprobar con dos deployments/proyectos reales que una llamada sin firma, con firma alterada o destino incorrecto se rechaza.

- **Resolución normativa C3.006:** El criterio de exigir sobres HMAC y firma interservicio queda supersedido por Normas_Desarollo.md §17.8, que prohíbe introducir secretos, tokens compartidos o mecanismos personalizados de autenticación entre servicios. No implementar HMAC interservicio ni añadir propiedades secretas. Se conserva la sesión autenticada establecida en login, la resolución central de endpoints y los permisos explícitos por acción. La prueba real multi-cuenta sigue siendo pendiente de TASK-047 y no se considera aprobada.
- **Estado:** Supersedida por norma vigente (NDASC §17.8); no implementar el protocolo HMAC personalizado.

### [AUD-NG-084] Implementar gestión segura de secretos por servicio con rotación y revocación
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-084 (TASK-048 / F23-Task05)
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; PropertiesService/gestor de secretos
- **Dependencias Expuestas:** getAuthTokenSecret, AUTH_TOKEN_SECRET, SPREADSHEET_ID, customSecret y catálogo de credenciales.
- **Descripción del Alcance:** Eliminar secretos derivados de identificadores públicos/configurables. Generar secretos aleatorios de alta entropía y gestionar claves por emisor/receptor con versión, vigencia, rotación solapada, revocación individual y auditoría de uso. No exponer secretos al frontend ni registrarlos en logs.
- **Criterios de Aceptación:** La ausencia de una clave configurada produce error seguro, no un fallback predecible; cada par de servicios utiliza credenciales administrables; la rotación permite transición controlada; revocar un servicio no invalida a los demás.
- **Ampliación C1.29 / FASE2-01:** `getAuthTokenSecret` cae a SHA-256 de `SPREADSHEET_ID + "_MASTER_AUTH_HMAC_SECRET"` cuando falta `AUTH_TOKEN_SECRET`. El mismo `SPREADSHEET_ID` está hardcodeado en USER, ACCOUNTING, ACADEMIC, TASK y EXAM; por tanto el fallback es predecible desde un identificador presente en el código y no separa servicios. No se acredita rotación/versión de claves ni revocación selectiva en el tráfico real.
