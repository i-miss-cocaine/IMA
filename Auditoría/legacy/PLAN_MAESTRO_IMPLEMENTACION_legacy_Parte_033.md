<!-- Plan Maestro original; parte 033/071; offsets Unicode [526779,543570); contenido original contiguo. -->

**Objetivo:** proporcionar a cada institución usuaria mecanismos configurables para definir su propio modelo de autorización, sin imponer desde IMA un organigrama, jerarquía, catálogo de cargos ni distribución universal de autoridad.

**Requisitos funcionales neutrales de la plataforma**
- Catálogos administrables y versionados por institución para roles, capacidades, responsabilidades, tipos de recursos/documentos, operaciones, ámbitos, unidades, membresías, delegaciones y políticas.
- Soporte de jerarquías organizativas y relaciones matriciales/funcionales configurables; la herencia de permisos debe ser explícita, limitada y evaluada en servidor.
- Separación entre identidad autenticada, rol, responsabilidad, ámbito, membresía, propietario institucional, custodio, responsable funcional, revisor, aprobador y firmante.
- Matriz configurable rol × recurso × operación × ámbito, con vigencias, precedencia, denegación por defecto, segregación de funciones y auditoría protegida.
- Resolución dinámica de ocupantes y delegaciones/suplencias temporales; conservación histórica de quién actuó y bajo qué configuración efectiva.
- Interfaces y validaciones para que administradores autorizados de cada institución creen, modifiquen, aprueben, versionen y revoquen su propia configuración.
- Ningún cargo, nombre de autoridad, jerarquía ni conjunto de roles se codifica como estructura obligatoria común a todas las instituciones.

**Plantillas y ejemplos no obligatorios**
- IMA puede ofrecer plantillas iniciales opcionales (por ejemplo, Dirección, Secretaría, Contaduría, Docencia o una autoridad institucional superior) como datos de ejemplo configurables. No son cargos obligatorios, no constituyen un organigrama universal y no se activan como autoridad real sin decisión/configuración de la institución.
- Un rol equivalente a Titular Institucional / Representante Legal (TIRL) puede existir si la institución lo define. Sus facultades jurídicas y representación efectiva dependen de la normativa, nombramiento e instrumento aplicables a esa institución; IMA solo registra y aplica la configuración aprobada. No se presupone que todas las instituciones tengan ese cargo ni que esté por encima de Dirección.
- Los límites de Contaduría, asistentes, Docencia, representantes, alumnos y demás colectivos se determinan mediante la política configurable de cada institución; IMA ofrece controles para aplicar restricciones, segregación y mínimo privilegio, sin imponer esas asignaciones como datos universales.

**Pruebas requeridas para el motor genérico**
- Aislamiento entre instituciones y departamentos configurados; ausencia de escalamiento horizontal/vertical.
- Herencia explícita, precedencia, conflictos, ausencia de configuración y denegación segura.
- Membresías múltiples, vigencias, revocación, delegación y cambio de ocupante sin reescritura histórica.
- Separación de autor, responsable, custodio, revisor, aprobador y firmante; prevención de autoaprobación y conflictos de segregación según política.
- Bloqueo de IDOR/API/lectura/descarga/exportación/firma cuando la matriz efectiva no autoriza.
- Configuración pendiente o inexistente sin conceder permisos implícitos; pruebas locales con instituciones y roles sintéticos.
- Ningún nombre personal o cargo de una institución concreta hardcodeado en reglas, código, plantillas obligatorias o workflows.

**Dependencias y límites**
- No se requiere ratificación institucional, organigrama, acta, estatuto ni documento de una institución usuaria para especificar, implementar o probar localmente este motor genérico.
- La institución debe aprobar sus propios valores y asignaciones antes de activarlos como configuración real/autoridad productiva. IMA no inventa esos datos ni actúa como autoridad institucional.
- No crear usuarios, membresías, permisos o asignaciones reales por inferencia. Las pruebas descritas son requisitos de implementación; su ejecución debe registrarse con evidencia.
- T153-S01 solo condiciona la selección de fuente canónica y reconciliación de datos institucionales reales; no bloquea el motor genérico ni tareas independientes ejecutables con datos sintéticos.
- Esta actualización es documental; no modifica código, esquemas ni datos productivos.


### 10.84 PM-00 — Triage de idempotencia y orden topológico (C1.414)

**Resultado de clasificación:** los requisitos originales de AUD-NG-071 y AUD-NG-069 están completos y tienen alcance técnico identificable; dejan de ser registros sin clasificación PM-00 y se asignan a PM-03, «Integración, procesos y eventos», coherente con el alcance ya descrito en la sección PM-03.

- **AUD-NG-071 → PM-03:** reserva atómica del lado servidor antes de ejecutar mutaciones. Las primitivas mencionadas existen en `backend/user-service/Code.gs`, pero la implementación observada consulta/guarda en `CacheService` y no reserva bajo `LockService` antes de ejecutar. El requisito se mantiene Pendiente.
- **AUD-NG-069 → PM-03:** generación/propagación de clave estable y política de reintentos del cliente. `js/api.js` reintenta hasta dos veces por fallos de red y no genera ni propaga `idempotencyKey`/`idempotencyToken`. El requisito se mantiene Pendiente.
- **Dependencia topológica añadida:** AUD-NG-071 precede a AUD-NG-069. La aceptación de reintentos POST seguros depende de que el servidor reserve la clave atómicamente; de lo contrario dos solicitudes concurrentes pueden ejecutar la mutación antes de guardar el resultado.
- **AUD-NG-006 → PM-08:** se conserva como criterio transversal de idempotencia por operación y verificación integrada. Su aceptación consume la implementación de AUD-NG-071 y AUD-NG-069; no se duplicará la implementación de esas capacidades ni se abrirá otra auditoría.
- **No se altera el alcance original ni se cambia el estado operativo de estas tareas.** No se crean IDs nuevos, no se declara ninguna tarea Completada y no se modificó código.

**Evidencia reutilizada:** `pendientes/Otros/Pendientes.md` (blob del HEAD, SHA `24347c3776521c930391f89e0430910554bf233b`); `backend/user-service/Code.gs` SHA `85d12dad06826fdc37660f47d92e6976ff28bfe7`; `js/api.js` SHA `c54d23ad1fc84add9e204a0233d824a2bfcc8ed3`; requisitos y evidencia previos de AUD-NG-006 en el mismo backlog y `Auditoría/MapaDependencias.md`. Revisión focalizada de dependencias conforme a metodología §19.6; no se repitió la auditoría original.

**Siguiente orden de implementación dentro de PM-03:** AUD-NG-071, después AUD-NG-069; AUD-NG-006 permanece como verificación integrada PM-08.


### 10.85 PM-00 — Clasificación de TASK-641 (C1.415)

TASK-641 se asigna a PM-08 (Pruebas integrales, resiliencia y observabilidad), ya que su alcance es la corrección y validación del ciclo de vida del Service Worker, precache, instalación, activación y operación offline. La sección PM-08 incluye expresamente resiliencia, pruebas de fallo/recuperación y regresión integrada.

**Evidencia vigente reutilizada:** el informe principal `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK03.md` (SHA `1e8d4518303d53f6f19ae73b4b818a22961cb9ca`) documenta AUD-NG-285 y los criterios CA-MOD-107/108. Los blobs actuales de `sw.js`, `css/style.css` y `manifest.json` coinciden exactamente con los SHA inspeccionados en ese informe; la evidencia del hallazgo continúa vigente. `sw.js` sigue solicitando `./css/styles.css`, mientras el archivo versionado es `css/style.css`.

**Estado:** TASK-641 permanece Pendiente. No se modifica el Service Worker ni se declara corregida la instalación. La tarea deberá ejecutarse cuando PM-08 sea la fase activa, respetando las puertas PM precedentes. Pruebas de navegador/Service Worker/offline siguen pendientes; no se simulan resultados.


### 10.86 PM-00 — Clasificación de AUD-NG-007 (C1.416)

AUD-NG-007 se asigna a PM-03 (Integración, procesos y eventos), no a PM-08, porque corrige la política de timeout/abort de la capa común de llamadas API y constituye una dependencia explícita de TASK-429 en PM-05. Esta ubicación mantiene la precedencia PM-03 → PM-05.

**Evidencia vigente:** `js/api.js` SHA `c54d23ad1fc84add9e204a0233d824a2bfcc8ed3`. `checkMicroserviceHealth` llama a `fetchApi` con `{ timeout: 6000 }`, pero `fetchApi` ignora `options.timeout` y configura 60000 ms fijos. Además, el temporizador se limpia en la respuesta HTTP, pero el `catch` de errores de red/reintento no lo limpia antes de programar el siguiente intento; esto deja timers activos y puede provocar abortos tardíos. El requisito original también exige limpiar el temporizador en éxito, error y reintento.

**Estado:** AUD-NG-007 permanece Pendiente. Se reutiliza el hallazgo existente; no se crea auditoría duplicada ni se modifica código. Su precedencia respecto a TASK-429 queda explícita en el registro maestro.

### 10.87 PM-00 — Resolución documental de AUD-NG-096 (C1.417)

AUD-NG-096 queda **Completada** como rectificación documental aditiva. TASK-050 permanece **Pendiente**. En el commit histórico `40c9e15f85224f716d0ddfa597b72e1142ed0191`, el blob Dirección `bd6b1e573e3eda36e34af2a8c83f0483673026a0` mostraba TASK-050 con encabezado `[X]` y campo interno `[ ] Pendiente`. En el HEAD previo `b055ecf685ad7a6a2d18bd11323767dd772bbe76`, el blob vigente `0f82e33a8c62a4bb31b9b1280d10d0838f213c94` ya mostraba ambos como pendientes. Se verificaron ocho criterios de aceptación sin marcar; por ello no hay evidencia de implementación/cierre de TASK-050. Se añade una nota de conciliación sin borrar ni reescribir el histórico. AUD-NG-091 a AUD-NG-096 permanecen vinculadas. No se crea auditoría recursiva ni ID duplicado. Cambio exclusivamente documental; sin código, datos, esquemas, permisos ni pruebas de producto.

### 10.88 PM-00 — Reconciliación vigente del inventario TASK-637 (C1.418)

Se revalida TASK-637 frente al árbol Git actual, sin repetir ni borrar el historial C1.299. El árbol de partida `9ad4b2ed33ea07fa0f63e5fe90f1d01cee8d9be1` tiene SHA `tree_recursivo`, no está truncado y contiene 1.051 blobs. El inventario anterior tenía 1024 filas parseables, 27 rutas ausentes y 31 metadatos de tamaño/SHA desactualizados. Se reconstruye la tabla completa desde el tree: 1.051 rutas únicas, cero omitidas/extras y metadatos exactos para los 1.050 archivos externos al inventario; la autorreferencia usa SHA `SELF` y tamaño UTF-8 exacto. `index.html` conserva SHA `cd742047cdc4948259dd721119429b04f78330ca`. El resumen por área se recalcula. Autoauditoría y Code Review documental aprobados; no se alteran archivos fuente ni se ejecutan pruebas productivas. TASK-637 queda Completada en C1.418.

### 10.89 PM-00 — Cierre de triage y reclasificación topológica (C1.419)

PM-00 queda sin tareas ejecutables pendientes tras clasificar los registros heredados. Este cierre afecta la cola de triage, no declara tareas de producto completadas.

- TASK-279 → PM-03: clasificación de incidencias y SLA. La dependencia «modelo de tickets y permisos validados» se hace trazable a AUD-NG-128 (PM-01). El modelo de tickets ya tiene handlers/hojas; TASK-279 no inicia hasta verificar AUD-NG-128.
- TASK-680 → PM-04: aprovisionamiento real depende de F8-TASK19/20 (PM-02) y F8-TASK22 (PM-04), además de entorno autorizado Drive/Script Properties. Conforme §10.83, catálogos/roles/plantillas configurables; ejemplos no obligatorios; motor genérico y pruebas sintéticas no requieren organigrama/documentos institucionales.
- TASK-681 permanece PM-03 con F8-TASK21 (PM-02), F8-TASK23 (PM-01), catálogo de servicios/contratos y permisos.
- TAREA-10 y TAREA-13 son agregados, no entregables autónomos. Hallazgos independientes ya clasificados: AUD-NG-165 PM-01; AUD-NG-168 PM-05; AUD-NG-149 y otros permanecen ligados a sus tareas.
- TASK-043/055/059/063/066/101/218/244/250/254/240/271/274/395/411/420/423/425/439/446/450/470 solo contienen encabezados sin objetivo, dependencias ni criterios independientes. Se excluyen de la cola ejecutable por §6.1; no se marcan completados.
- AUD-NG-096 y TASK-637/638/639 conservan sus cierres documentados. TASK-050 permanece Pendiente.
- Puerta de salida: los registros PM-00 ejecutables se cerraron documentalmente o reclasificaron por alcance/dependencias. PM-01 queda habilitada según PM-00 → PM-01.

Siguiente selección: aplicar §6.1 en PM-01 y verificar dependencias reales antes de elegir.

### 10.90 PM-01 — AUD-NG-128: autorización explícita de tickets y reglas de automatización (C1.420)

**Selección:** AUD-NG-128, severidad Crítica, PM-01. Se elige tras C1.419 y §6.1: no declara dependencias previas; los controles de identidad/contexto ya existen y el defecto central está localizado en `validateRolePermission`.

**Evidencia vigente:** `backend/user-service/Code.gs` blob `85d12dad06826fdc37660f47d92e6976ff28bfe7`. La rama de autorización incondicional incluía `submitProblemTicket`, `getProblemTickets`, `replyProblemTicket` y `configureAutomationRules`. Los handlers de tickets ya derivaban autor/lector/respondedor de `_verifiedUserId` y filtraban propiedad para usuarios no administrativos; `configureAutomationRules` y `getAutomationRules` ya tenían guardias internas de rol. Se distingue la brecha central vigente de los controles parciales existentes.

**Política aplicada:** cuenta activa autenticada puede crear, consultar y responder sus propios tickets; la atención de tickets ajenos se limita a roles administrativos y se valida en el handler. Solo Administrador, Desarrollador y Director pueden consultar/configurar reglas de automatización. La lista administrativa se centraliza en `TICKET_ADMIN_ROLES_`.

**Cambios:** autorización central explícita para las acciones de tickets y reglas; reutilización de la política administrativa en handlers; prueba contractual Node para identidad verificada, cuentas inactivas, propiedad de ticket y acceso a reglas.

**Cierre C1.421:** AUD-NG-128 queda Completada. La prueba contractual y sus escenarios de autorización pasaron en entorno JS aislado con shim compatible; el servicio y el test compilan. No hay checks CI reportados por GitHub para el commit. Code Review interno aprobado; no se ejecutaron pruebas en Apps Script desplegado ni acceso a datos productivos.


### 10.91 PM-01 — AUD-NG-001: impedir suplantación de sesión desde payload (C1.422)

**Selección:** AUD-NG-001, severidad Crítica, PM-01. La integración login → almacenamiento ya existe, pero la revisión de `fetchApi` confirmó que un `sessionToken`, `authToken` o `token` aportado en el payload impedía inyectar el token persistido. Además, los campos `requesterUserId` y `requesterRole` solo se rellenaban si faltaban. Esto deja al consumidor controlar credenciales/metadatos de identidad en lugar de derivarlos de la sesión local.

**Corrección:** para acciones distintas de login/registro/recuperación, clonar el payload y sobrescribir siempre `sessionToken` con el token de `currentUser`; eliminar credenciales alternativas y derivar `requesterUserId/requesterRole` de `currentUser`. Si no existe sesión local, eliminar esos campos para que el servidor aplique su denegación por defecto. Las acciones `resetPassword` y recuperación conservan su capacidad propia y no reciben el token de sesión anterior.

**Evidencia:** `js/auth.js` blob `51a7e01fea0d70a3de7f71c58f46145fa04b4a4e`; `js/api.js` blob `c54d23ad1fc84add9e204a0233d824a2bfcc8ed3`; los cinco servicios backend verifican token firmado y rechazan `AUTH_PERMISSION_DENIED` cuando la autorización falla.

**Cierre C1.423:** AUD-NG-001 queda Completada en el alcance local/contractual. La prueba dinámica confirma prioridad del token persistido, rechazo de credenciales del payload, denegación sin token y preservación de la capacidad de recuperación. No hay checks CI reportados; la verificación de claims se simuló y no se ejecutó Apps Script productivo.

### 10.92 PM-01 — AUD-NG-003: expiración estricta de sesiones (C1.424)

**Selección:** AUD-NG-003, severidad Crítica, PM-01. No se identificó dependencia previa que impida verificar el requisito.

**Evidencia:** se revalidaron las funciones `verifySessionToken` en USER, ACADEMIC, ACCOUNTING, TASK y EXAM. Todas exigen claims `iat` y `exp` enteros seguros, `exp > iat`, expiración futura, vigencia máxima de 86400 segundos, tolerancia limitada para `iat` futuro y presencia de `userId`, `role` y `sessionId`. USER genera tokens con `iat` y `exp` separados por 86400 segundos.

**Pruebas:** `tests/security/session-token-expiry.test.js` cubre diez casos por cada uno de los cinco servicios (50 casos), más generación del token. Todas las aserciones pasaron en entorno JS aislado con shim compatible.

**Cierre:** AUD-NG-003 Completada en alcance local/contractual. No se ejecutó Apps Script desplegado, no se usaron tokens productivos y GitHub no reportó checks CI. No se modificó código funcional.

### 10.93 — Corrección de integridad documental C1.425

