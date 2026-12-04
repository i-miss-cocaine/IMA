  - [ ] Las alertas repetidas de un mismo incidente se agrupan o actualizan, evitando duplicaciones.
  - [ ] El panel administrativo permite identificar con claridad los servicios y operaciones que consumen más recursos.
  - [ ] Una métrica sin datos suficientes se identifica como desconocida, no como consumo cero.
  - [ ] La propia medición no genera una cantidad de llamadas que contribuya significativamente al agotamiento de cuotas.
  - [ ] Los mecanismos de protección no bloquean operaciones críticas por estimaciones no verificadas.
  - [ ] Se comprueba la procedencia y fecha de cada límite registrado.
  - [ ] Las alertas y métricas continúan funcionando tras una interrupción y recuperación del servicio.
- **Estado:** [ ] Pendiente

---
---
### [TASK-065] [F27-Task02] [P0] [Resiliencia y Concurrencia - Cola Persistente de Procesamiento Asíncrono, Reintentos Controlados y Circuit Breaker]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - Hojas `ColaTareasAsincronas`, `CircuitBreakerEstados`
  - `js/api.js`
- **Subcapacidades Relacionadas:** F27-005, F27-006, F27-008.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Idempotencia, registro estructurado, concurrencia (`LockService`) y supervisión de servicios.
- **Problema Detectado:**
  La plataforma dispone de mecanismos de fallback en determinadas operaciones de delegación interservicios, pero los reintentos de llamadas externas pueden ejecutarse dentro del hilo sincrónico de la solicitud original. Esto provoca que una operación del usuario permanezca esperando mientras el sistema intenta comunicarse repetidamente con un servicio secundario, consumiendo tiempo de ejecución, arriesgando timeouts de 6 minutos y saturando servicios con fallos temporales.
- **Requisitos Funcionales:**
  1. Cola persistente de tareas en hoja `ColaTareasAsincronas`:
     - Registrar por tarea: `tareaId`, tipo de operación, servicio destino, fecha creación, fecha última ejecución, número de intentos, máx intentos, próxima ejecución, prioridad, estado (`Pendiente`, `EnProceso`, `Completada`, `Reintentable`, `Fallida`, `Suspendida`, `RequiereIntervencion`, `Cancelada`), `solicitudIdOriginal`, payload mínimo y resultado/error.
     - Almacenamiento persistente en base de datos independiente de variables en memoria o duración de ejecución.
  2. Clasificación formal de operaciones:
     - Sincrónicas obligatorias: validación de permisos, confirmación de matrícula, verificación de cobro, lectura de datos indispensables.
     - Asíncronas diferibles: notificaciones multicanal, envío de correos, generación de reportes secundarios, sincronizaciones externas no urgentes.
  3. Desacoplamiento de la solicitud original:
     - Validar la solicitud principal, persistir la tarea secundaria en cola, confirmar almacenamiento y retornar respuesta inmediata al usuario.
  4. Motor centralizado de reintentos con retroceso exponencial:
     - Diferenciar errores temporales (red, timeouts) de permanentes (403, 400).
     - Retroceso exponencial con variación aleatoria (`jitter`), límite máximo de intentos y de tiempo de permanencia.
     - No reintentar indefinidamente ni reintentar errores permanentes de datos o credenciales.
  5. Patrón Circuit Breaker por dependencia externa:
     - Estados: `Cerrado` (operación normal), `Abierto` (suspensión de llamadas no esenciales ante fallos recurrentes), `Semiabierto` (pruebas controladas de recuperación).
     - Configuración aislada por dependencia para que la caída de un proveedor no afecte a los demás.
  6. Control de concurrencia y prevención de duplicados:
     - Evitar que dos ejecutores procesen la misma tarea con `LockService`.
     - Detectar y recuperar tareas abandonadas por interrupción de Apps Script.
  7. Panel de administración y gestión manual:
     - Vista de tareas pendientes, fallidas, reintentos y estado de circuitos con opción de reintento manual idempotente.
- **Cambios Necesarios:**
  - Crear hojas `ColaTareasAsincronas` y `CircuitBreakerEstados`.
  - Implementar middleware en backend (`enqueueAsyncTask`, `processAsyncTaskQueue`, `executeWithCircuitBreaker`).
  - Separar acciones secundarias en `user-service`, `accounting-service` y `academic-service`.
  - Integrar activador programado (`Time-driven trigger`) para procesar la cola en segundo plano.
  - Conectar con firmas de idempotencia (`getIdempotencyPayloadSignature`).
- **Comportamiento Esperado:**
  Una falla de un servicio secundario deja una tarea pendiente y permite que la operación principal continúe cuando sea seguro. La plataforma procesa las tareas posteriormente, controla los reintentos y suspende temporalmente llamadas a servicios con fallos repetidos.
- **Criterios de Aceptación:**
  - [ ] Una tarea asíncrona permanece almacenada persistentemente después de finalizar la solicitud HTTP original.
  - [ ] La solicitud principal no espera innecesariamente a que se completen operaciones secundarias (respuesta < 2s).
  - [ ] Una tarea conserva su identificador y estado durante todo su ciclo de vida.
  - [ ] Los errores temporales generan reintentos conforme a la política de retroceso exponencial.
  - [ ] Los errores permanentes no generan ciclos de reintentos indefinidos.
  - [ ] Un servicio con fallos repetidos activa su Circuit Breaker pasando a estado Abierto.
  - [ ] El circuito semiabierto permite pruebas controladas de recuperación.
  - [ ] La recuperación del servicio restablece el procesamiento de tareas pendientes.
  - [ ] Una tarea no puede ejecutarse simultáneamente por dos trabajadores concurrentes.
  - [ ] Una interrupción abrupta de la ejecución no pierde la tarea en cola.
  - [ ] Una tarea con resultado incierto se verifica antes de repetirse.
  - [ ] Las operaciones secundarias fallidas no invalidan una operación principal ya completada con éxito.
  - [ ] El panel administrativo muestra los estados y resultados reales de la cola y permite reintentos seguros.
- **Estado:** [ ] Pendiente

---
---
### [TASK-066] P0 — PRIORIDAD CRÍTICA

---
### [TASK-067] [F28-T01] [P0] Aislamiento Multiusuario, Contexto Institucional y Protección Criptográfica de Borradores Locales
- **Tipo:** Corrección de Seguridad e Integridad de Datos.
- **Componentes Afectados:**
  - `js/ui-common.js` (funciones de auto-guardado en `auditAndFixAccessibility` y gestión de borradores)
  - `js/teacher.js`, `js/student.js`, `js/accounting.js`
  - Almacenamiento local del navegador (`localStorage` / `IndexedDB`)
  - Módulos de autenticación y cierre de sesión (`logoutUser`, refresco de sesión)
- **Subcapacidades Relacionadas:** B01, B02, B03, B04, S04.
- **Estado de Partida:** Implementada parcialmente (Vulnerabilidad B03 detectada: claves planas `draft_${inp.id}` sin identificar usuario ni contexto).
- **Dependencias:** Mecanismo de autenticación, identificación de usuarios (`authUserId`), contexto institucional (`institucionId`), motor de almacenamiento local/IndexedDB.
- **Problema Detectado y Riesgos:**
  El sistema de guardado automático utiliza actualmente claves planas con la estructura `draft_${inp.id}` en `localStorage`. Esto no identifica al propietario del borrador. Cuando diferentes usuarios (docentes, secretaría, estudiantes o administradores) utilizan el mismo navegador o dispositivo físico institucional compartido (ej. tablets de aula, terminales de sala de profesores), un usuario subsiguiente podría visualizar, restaurar indebidamente o sobrescribir información confidencial ingresada por el usuario anterior (ej. calificaciones preliminares, actas disciplinarias o reportes de orientación estudiantil), provocando fuga grave de información y contaminación cruzada de datos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificación inequívoca del propietario y contexto institucional:*
     - Formatear obligatoriamente las claves de borrador con estructura modular y única:
       `draft_${institucionId}_${authUserId}_${formId}_${recordId}_${inp.id}` (o esquema objeto indexado equivalente en IndexedDB store `local_drafts`).
     - Parámetros obligatorios de aislamiento: ID del usuario autenticado (`authUserId`), ID de la institución/contexto institucional (`institucionId`), identificador del formulario (`formId`), identificador del registro en creación/edición (`recordId`), e identificador de sesión/pestaña si aplica.
     - Prohibición estricta: No utilizar jamás nombres visibles, alias o correos electrónicos como sustitutos del identificador interno único del usuario.
     - Si no existe una sesión autenticada válida, deshabilitar por completo la persistencia de borradores en disco local.
  2. *Estructura de almacenamiento y metadatos completos del borrador:*
     - Cada borrador debe almacenar una entidad con metadatos exhaustivos:
       - `propietarioId`: Identificador del usuario propietario.
       - `institucionId`: Contexto institucional activo.
       - `formId`: Identificador del formulario origen.
       - `recordId`: Registro relacionado (o `'new'` para altas).
       - `timestampCreacion`: Marca temporal ISO de creación inicial.
       - `timestampModificacion`: Marca temporal ISO de última modificación.
       - `versionBorrador`: Número secuencial de versión del borrador local.
       - `estadoGuardado`: `'guardando'`, `'guardado'`, `'error'`.
       - `estadoSincronizacion`: `'local'`, `'sincronizado'`, `'conflicto'`.
       - `campos`: Mapa asociativo de valores `{ [inputId]: valor }`.
     - Evitar colisiones entre formularios diferentes o instancias múltiples.
  3. *Recuperación selectiva y validación contextual:*
     - Al cargar un formulario, buscar y restaurar exclusivamente borradores cuyos metadatos coincidan exactamente con el `authUserId` y el `institucionId` de la sesión activa.
     - Ignorar e impedir la lectura de datos pertenecientes a otros usuarios o contextos.
     - Validación de vigencia: Comprobar que el usuario conserve permisos activos para acceder al registro y evitar restaurar borradores correspondientes a registros que ya fueron confirmados en el servidor, consolidados o eliminados.
     - Presentar diálogo de restauración controlada: Permitir al usuario identificar borradores recuperables (con fecha y hora legible) o descartarlos limpiamente.
  4. *Gestión ante cambio de usuario y cierre de sesión:*
     - Al cerrar sesión (`logoutUser`) o por expiración de token de sesión:
       - **Opción Configurable en Plataforma:** Política de conservación de borradores locales configurable a nivel de sistema o perfil de usuario:
         a) *Modo Estricto / Dispositivo Compartido:* Purga inmediata y segura de todos los borradores locales asociados al `authUserId` que cierra sesión.
         b) *Modo Dispositivo Personal / Privado:* Conservación cifrada de borradores asociados al usuario, manteniéndolos estrictamente aislados y bloqueados para cualquier otra cuenta que inicie sesión en el navegador.
       - Si existen operaciones pendientes no sincronizadas en cola (`sync_queue`), advertir explícitamente al usuario antes del cierre para evitar pérdida de trabajo y ofrecer opción de forzar sincronización.
       - Evitar que una transición de cuenta durante eventos de escritura en segundo plano asigne datos al usuario entrante.
  5. *Protección y cifrado de información sensible:*
     - Prohibición absoluta de almacenar contraseñas, tokens de autenticación (JWT/Bearer), datos bancarios confidenciales o credenciales en borradores locales.
     - Implementar ofuscación/cifrado ligero del lado del cliente (ej. Web Crypto API con clave derivada de sesión) para campos marcados como confidenciales (`data-sensitive="true"`).
     - Entender que el cifrado en cliente no sustituye la autorización y validación del servidor.
     - Suprimir volcado de valores de borradores en registros de consola de depuración (`console.log`).
  6. *Indicador visual de estado de borrador:*
     - Mostrar etiqueta o tooltip discreto en la barra de herramientas o pie de formulario indicando: "Borrador guardado localmente para tu usuario" junto a la marca temporal formateada y estado de persistencia.
- **Criterios de Aceptación:**
  - [ ] Dos cuentas de usuario diferentes que utilicen el mismo equipo/navegador no comparten ni pueden visualizar los borradores del otro.
  - [ ] Dos formularios diferentes del mismo usuario conservan borradores aislados e independientes sin colisiones.
  - [ ] Dos registros diferentes dentro de una misma entidad no mezclan información de recuperación.
  - [ ] Al cambiar de usuario, la interfaz no presenta datos ni campos pre-rellenados de la sesión previa.
  - [ ] Los borradores pendientes legítimos no se eliminan silenciosamente sin confirmación o sin política de conservación documentada.
  - [ ] La manipulación manual de identificadores en el almacenamiento local del navegador (`localStorage`/`IndexedDB`) no permite vulnerar la seguridad ni restaurar datos sin sesión activa coincidente.
  - [ ] La restauración de un borrador no altera de forma automática los registros oficiales en la base de datos hasta que el usuario envíe formalmente el formulario.
  - [ ] Se verifica el comportamiento correcto en escenarios de pestañas múltiples y sesiones concurrentes.
  - [ ] Se mantiene total compatibilidad retroactiva con los formularios que ya invocan `auditAndFixAccessibility`.
- **Ampliación C1.27 / T-UX-26:** Incluir la clave global `INSTITUTIONAL_RECENT_ACTIVITY_LOG_V1` de `js/ui-common.js` en el aislamiento multiusuario. Actualmente `recordRecentActivity` y `getRecentActivity` leen/escriben la misma clave de `localStorage` sin `authUserId` ni `institucionId`; cambiar de cuenta en el mismo navegador puede mostrar actividad de la sesión anterior. La segregación debe basarse en identificadores internos autenticados, no en el rol o nombre visible, y el cierre/cambio de sesión debe aplicar la política de conservación/purga correspondiente.
- **Criterios adicionales:** Probar dos usuarios y dos instituciones en el mismo navegador, pestañas concurrentes, logout, expiración y cambio de cuenta; confirmar que no se comparten títulos, descripciones, IDs ni destinos de actividad.
- **Estado:** [ ] Pendiente

---
---
### [TASK-068] [F29-Task01] [P0] Sistema Centralizado de Correspondencia de Identificadores y Resolución de Identidades
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resolveCrossReferenceIdentifier`)
  - `backend/user-service/Code.gs` (`resolveUserByLegacyId`, `auditAndReconcileIdentityInconsistencies`)
  - Hoja de cálculo maestra: Nueva hoja `CorrespondenciaIdentificadores`
  - Base de datos en IndexedDB / Caché de identidades
- **Subcapacidades Relacionadas:** F29-01, F29-05, F29-09, F29-11.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** Ninguna (Base para las demás tareas).
- **Problema Detectado y Riesgos:**
  La plataforma importa identificadores de manera plana y no conserva una relación persistente entre los identificadores originales de los sistemas anteriores y los identificadores internos actuales. Esto permite que una misma persona o entidad termine registrada varias veces cuando se importa desde fuentes diferentes o se repite una migración. También existe riesgo de colisión cuando dos estudiantes comparten nombre completo, cuando una fuente no contiene RNE o cuando los sistemas anteriores utilizan códigos internos distintos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente `CorrespondenciaIdentificadores`:*
     - Columnas mínimas obligatorias:
       `[idMapeo, sistemaOrigen, tipoEntidad, idOriginalLegado, idNuevoPlataforma, institucionId, hashRegistroOrigen, fechaMigracion, versionMapeo, estadoCorrespondencia, metodoCoincidencia, nivelConfianza, migradoPor]`
