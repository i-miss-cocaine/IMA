  - [ ] Rechazar entradas ambiguas cuando no exista una interpretación segura.
  - [ ] Comprobar importes positivos, negativos, cero y valores con más decimales de los permitidos.
  - [ ] Comprobar fechas en formatos diferentes sin alterar su valor real almacenado.
  - [ ] Verificar fechas cercanas a medianoche en la zona horaria institucional sin desfasaje de días.
  - [ ] Comprobar que las fechas de eventos se muestran correctamente tras consultar los registros.
  - [ ] Exportar importes y fechas a hojas de cálculo y verificar que se conservan como datos tipados y no como cadenas de texto.
  - [ ] Confirmar que no quedan componentes relevantes utilizando formatos manuales incompatibles.
- **Estado:** [ ] Pendiente

---
---
### [TASK-062] [F26-Task05] [P0] [Caché y Sincronización - Implementar Invalidación Reactiva y Sincronización de Caché de Configuraciones]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `js/ui-common.js`
  - `js/config.js`
  - `js/api.js`
  - Hojas `ConfiguracionSistema`, `RegistroEventos`
- **Subcapacidad Relacionada:** F26-013.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `ConfiguracionSistema`, `manageInstitutionalDataCache`, motor de precedencia (`F26-Task01`), sesiones de usuario y componentes frontend consumidores de configuración.
- **Problema Detectado:**
  Después de modificar parámetros en `ConfiguracionSistema`, los clientes pueden conservar valores antiguos en memoria local hasta que se cierre la sesión o se recargue la página. Esto puede ocasionar comportamientos contradictorios entre módulos y usuarios que utilizan configuraciones diferentes durante un mismo período de operación.
- **Requisitos Funcionales:**
  1. Identificación y señalización de cambios:
     - Toda modificación de configuración debe generar una señal verificable de actualización con marca de versión incremental y timestamp ISO.
     - Registrar parámetro modificado, ámbito afectado, versión nueva, fecha, usuario responsable y módulos dependientes.
  2. Versionado y detección de obsolescencia:
     - Mecanismo para comprobar si la configuración local del cliente sigue vigente comparando su versión con la versión central (`configVersion`).
     - Determinar si el cambio requiere una recarga completa de sesión o solo actualizar el componente local.
  3. Invalidación reactiva:
     - Al guardar en backend (`saveSystemConfiguration`), purgar inmediatamente la caché en servidor (`CacheService`).
     - Emitir respuesta con la nueva versión para que el cliente invalide su caché local (`localStorage` / memoria).
     - Evitar que una configuración antigua sobrescriba una versión más reciente.
  4. Caché diferenciada por ámbito:
     - Respetar la jerarquía de precedencia: un cambio global invalida a todos los ámbitos que lo heredan; un cambio departamental solo invalida las sesiones de esa unidad; una preferencia personal solo afecta al usuario emisor.
  5. Resiliencia y fallos de sincronización:
     - Si el cliente pierde conexión, no declarar sincronización exitosa; registrar error y reintentar al reconectar.
     - Para operaciones críticas, el servidor debe validar la versión vigente de la configuración antes de autorizar la acción.
  6. Gestión de concurrencia:
     - Detectar colisiones si dos administradores modifican configuraciones simultáneamente e informar del conflicto sin sobrescrituras ciegas.
- **Cambios Necesarios:**
  - Incorporar versionado de configuraciones y marcas de tiempo en `ConfiguracionSistema`.
  - Adaptar `manageInstitutionalDataCache` para soportar purga selectiva por clave y ámbito.
  - Integrar la invalidación automática en `saveSystemConfiguration`.
  - Incorporar verificación de versión de configuración en las llamadas periódicas de `api.js` / `ui-common.js`.
  - Implementar validación de versión en operaciones críticas de backend.
- **Comportamiento Esperado:**
  Cuando un administrador modifica un parámetro, los usuarios afectados reciben la configuración vigente sin depender de cerrar sesión o recargar manualmente la aplicación. Los cambios se propagan únicamente a los ámbitos correspondientes.
- **Criterios de Aceptación:**
  - [ ] Abrir dos sesiones concurrentes con usuarios diferentes.
  - [ ] Modificar una configuración institucional desde una sesión y comprobar que la otra sesión detecta el cambio y actualiza el valor.
  - [ ] Modificar una configuración departamental y comprobar que solo afecta al ámbito correspondiente sin alterar otros departamentos.
  - [ ] Modificar una preferencia personal y comprobar que no invalida configuraciones ajenas.
  - [ ] Simular un fallo de red durante la actualización y comprobar que el cliente no declara una sincronización exitosa.
  - [ ] Recuperar la conexión y comprobar que se obtiene la versión vigente del servidor.
  - [ ] Modificar simultáneamente un parámetro desde dos sesiones y comprobar que se detecta el conflicto de concurrencia.
  - [ ] Comprobar que un cliente con una versión antigua no puede sobrescribir silenciosamente una configuración nueva.
  - [ ] Verificar que la invalidación de caché no elimina datos de negocio ajenos a la configuración.
  - [ ] Comprobar que las cachés de los servicios dependientes se actualizan correctamente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-063] P0 — PRIORIDAD CRÍTICA

---
### [TASK-064] [F27-Task01] [P0] [Observabilidad Preventiva - Monitor Preventivo de Cuotas, Límites de Ejecución y Capacidad de Servicios GAS]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Hojas `MonitoreoCuotasLimites`, `RegistroEventos`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F27-001, F27-005, F27-007.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Observabilidad existente (`getServiceHealthDiagnostics`, `logStructuredEvent`).
- **Problema Detectado:**
  La plataforma dispone de mecanismos para consultar el estado de los servicios, comprobar conectividad y registrar errores. Sin embargo, no cuenta con un sistema preventivo que permita detectar cuándo el consumo de cuotas, las ejecuciones o las llamadas a servicios externos se aproximan a sus límites operativos. Actualmente, el sistema detecta errores cuando ya se han producido, sin anticipación suficiente para evitar interrupciones por agotamiento de `UrlFetchApp`, cuotas de Sheets/Drive/Mail, exceso de ejecuciones o límites de concurrencia.
- **Requisitos Funcionales:**
  1. Inventario centralizado de límites y cuotas operativas:
     - Registrar límites aplicables a: `UrlFetchApp`, Google Sheets, Google Drive, Google Mail (`MailApp`), Google Calendar, servicios de almacenamiento, APIs externas, ejecuciones simultáneas, tiempo máximo de ejecución (6 min), activadores programados y límites por usuario/proyecto.
     - Registrar para cada cuota: servicio, identificador de cuota, unidad de medida, límite aplicable según tipo de cuenta Google Workspace, período de reinicio (diario/horario), fuente de información, fecha de actualización, umbral de advertencia (80%), umbral crítico y estado de disponibilidad.
     - Si un límite no puede consultarse por API, registrarlo como valor configurado documentado indicando procedencia y fecha.
  2. Medición activa del consumo:
     - Registrar por solicitud: cantidad de llamadas, servicio utilizado, timestamp, componente emisor, usuario/contexto, tipo de operación, resultado, duración, consumo estimado, errores asociados y reintentos.
     - Contabilizar tanto solicitudes exitosas como fallidas (que también consumen cuota).
     - Agrupar métricas por servicio, endpoint/acción, componente, día, ventana temporal y proceso.
  3. Umbrales preventivos configurables:
     - Estados: `Normal`, `Advertencia` (al 80%), `Crítico` (configurable), `Límite alcanzado`.
     - Identificar claramente en la UI si la métrica es oficial de Google o estimada por el sistema.
  4. Proyección analítica de agotamiento:
     - Estimar tiempo hasta el agotamiento según consumo acumulado, velocidad reciente, horarios pico y tiempo restante hasta el reinicio.
  5. Alertas automáticas desduplicadas:
     - Disparar alertas tempranas al alcanzar el 80% y umbral crítico, o ante tendencias de agotamiento anticipado.
     - Agrupar alertas repetitivas de un mismo incidente para evitar saturación de notificaciones.
  6. Panel de consumo y capacidad en UI:
     - Vista administrativa filtrable por servicio y período con porcentaje de utilización, procesos con mayor consumo y alertas activas.
  7. Protección preventiva no destructiva:
     - Posponer procesos no críticos, agrupar operaciones o limitar procesamiento simultáneo ante riesgo inminente de agotamiento, sin bloquear operaciones académicas o financieras esenciales basadas en estimaciones imprecisas.
- **Cambios Necesarios:**
  - Ampliar el sistema de observabilidad en `developer-service` (`checkGoogleApiQuotaUsage`, `recordResourceConsumption`).
  - Crear hoja `MonitoreoCuotasLimites` para inventario y agregados de consumo.
  - Integrar contadores de consumo en llamadas `UrlFetchApp`, `SpreadsheetApp` y `DriveApp`.
  - Incorporar motor de cálculo de proyecciones y umbrales preventivos.
  - Integrar alertas tempranas con `RegistroEventos` y centro de notificaciones.
  - Crear vista de capacidad en el panel de desarrollador/administrador.
- **Comportamiento Esperado:**
  El sistema detecta anticipadamente condiciones de consumo anormal y permite que los responsables actúen antes de que una cuota provoque una interrupción.
- **Criterios de Aceptación:**
  - [ ] Cada servicio supervisado tiene identificados sus límites aplicables o la condición por la que no pueden determinarse.
  - [ ] Las operaciones instrumentadas generan métricas de consumo en tiempo real.
  - [ ] El sistema calcula la utilización respecto al límite correspondiente de forma matemática exacta.
  - [ ] Al alcanzar el 80% del límite configurado, se genera una advertencia preventiva estructurada.
  - [ ] Al alcanzar el umbral crítico, se genera una alerta de alta prioridad hacia los administradores.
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
