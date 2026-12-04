  - `js/config.js`
  - `js/ui-common.js`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Subcapacidad Relacionada:** F26-001.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `ConfiguracionSistema`, motor de precedencia de `F26-Task01`, frontend común, servicios académicos y financieros, exportaciones y calendarios.
- **Problema Detectado:**
  La plataforma almacena parámetros regionales, incluyendo zona horaria y moneda, pero algunos componentes del frontend siguen construyendo formatos manualmente. Se identificó el uso de concatenaciones como `"L. " + monto`. Esto produce diferencias de presentación, errores de interpretación numérica y posibles inconsistencias entre tablas, formularios, documentos, reportes y operaciones financieras.
- **Requisitos Funcionales:**
  1. Formateador regional único y universal:
     - Implementar una capa común de formato en frontend (`RegionalFormatter`) que consulte la configuración institucional efectiva y permita formatear: moneda, números enteros, decimales, porcentajes, fechas, horas, instantes combinados y duraciones.
     - Configurar: código de moneda (HNL), símbolo monetario (`L.`), separador decimal (punto o coma según configuración), separador de miles, cantidad de decimales (2 por defecto en finanzas), formato de fecha (`DD/MM/YYYY`), formato de hora (12h/24h), idioma regional (`es-HN`) y zona horaria (`America/Tegucigalpa`, GMT-6).
     - Utilizar mecanismos regionales estándar (`Intl.NumberFormat`, `Intl.DateTimeFormat`) evitando concatenaciones manuales ad-hoc.
  2. Moneda institucional estandarizada:
     - Distinguir entre código ISO (`HNL`), símbolo de presentación (`L.`), precisión decimal y formato visual.
     - El símbolo no debe sustituir al código de moneda en los datos internos; los cálculos deben operar sobre valores numéricos (`float`) puros.
  3. Interpretación controlada de números (parsing seguro):
     - Interpretar entradas ambiguas de usuarios (`1,250.50` vs `1.250,50`) según la configuración regional activa.
     - Solicitar corrección explícita ante entradas numéricas que no puedan resolverse de forma segura.
  4. Fechas y horas:
     - Utilizar la zona horaria institucional como referencia común.
     - Distinguir fechas sin hora (fechas de nacimiento, fechas de matrícula) de marcas temporales con instante (timestamps de auditoría en UTC).
     - Evitar conversiones que desplacen un día por diferencias de huso horario en fechas sin hora.
  5. Integración con hojas de cálculo y exportaciones:
     - No confundir valores numéricos con cadenas formateadas en Google Sheets; persistir tipos nativos y asignar formatos de celda.
     - Evitar que una exportación a CSV/XLSX convierta importes en texto por añadir símbolos monetarios manualmente.
- **Cambios Necesarios:**
  - Crear el módulo `RegionalFormatter` en `js/ui-common.js` o `js/config.js`.
  - Eliminar progresivamente las concatenaciones manuales de símbolos monetarios (`"L. " + monto`) en `accounting.js`, `reports.js`, `teacher.js` y `student.js`.
  - Sustituir formateadores locales incompatibles.
  - Conectar la capa de formato con la configuración institucional y su resolución jerárquica.
  - Adaptar tablas, tarjetas, formularios, documentos, reportes y componentes financieros.
  - Incorporar funciones de interpretación y validación de entradas numéricas en formularios.
  - Revisar las conversiones de fechas entre frontend, backend y hojas de cálculo.
- **Comportamiento Esperado:**
  Los mismos valores deben mostrarse de forma coherente en toda la plataforma. Cambiar el formato regional debe modificar la presentación, sin alterar cantidades, fechas ni datos históricos.
- **Criterios de Aceptación:**
  - [ ] Mostrar un mismo importe en diferentes módulos y comprobar que utiliza exactamente el mismo formato.
  - [ ] Cambiar la moneda institucional y comprobar la actualización coherente de los componentes correspondientes.
  - [ ] Comprobar que el valor numérico original en base de datos no cambia al modificar el formato visual.
  - [ ] Introducir números con coma y punto y verificar su interpretación correcta según la configuración regional.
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
- **Ampliación C1.26 / FASE2-T19:** `js/config.js` declara `CACHE_POLICIES`, pero no se observa su consumo en `fetchApi` ni en `PersistenceManager`. Los TTL declarados (roles 21600 s, catálogos 43200 s y permisos de sesión 3600 s) no corresponden al comportamiento observado: no hay escritura de `user_role_`, el estado de cuenta usa 60 s y la matriz dinámica usa 600 s globales. `manageInstitutionalDataCache(FLUSH_GLOBAL)` solo registra un evento y no purga claves; `INVALIDATE_USER` ignora el booleano de `invalidateUserRoleCache` y devuelve éxito aunque la purga falle. La ruta `purgeSecurityCaches` está autorizada y enrutada, pero no existe una definición local en el único `Code.gs` del servicio. No se observó enlace de invalidación/versionado desde `saveSystemConfiguration`. En frontend, `PersistenceManager` conserva `updated_at` pero no aplica TTL ni expone estado de obsolescencia.
- **Criterios adicionales:** La política central debe reflejar los TTL y ámbitos realmente aplicados, ser consumida por backend y frontend y definir invalidación por clave/ámbito. Las operaciones de purga deben eliminar las claves pertinentes y devolver error si no se completan; no deben afirmar éxito por registrar un evento. Probar dos sesiones, cambios globales/departamentales/personales, fuente no disponible, caché local vencida y recuperación de conexión; los datos locales deben marcarse como obsoletos y no presentarse como confirmados.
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
