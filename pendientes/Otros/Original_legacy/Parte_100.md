  - Hojas `MetricasRendimientoEndpoints`, `RegistroEventos`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F27-007, F27-001, F27-002.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Registro estructurado (`logStructuredEvent`) y medición de consumo.
- **Problema Detectado:**
  La plataforma cuenta con mecanismos de observabilidad y suites sintéticas de concurrencia, pero el monitoreo del rendimiento depende de pruebas puntuales. Falta telemetría continua que permita identificar cómo se comportan los endpoints y operaciones durante el uso normal de la plataforma: cuáles acciones son más lentas, qué servicios presentan mayor latencia, qué consultas consumen más tiempo en Google Sheets y qué operaciones provocan cuellos de botella.
- **Requisitos Funcionales:**
  1. Instrumentación continua de solicitudes en backend:
     - Registrar por llamada relevante: servicio, acción/endpoint, timestamp, duración en ms, código de respuesta, `correlationId`, operaciones de lectura/escritura a Sheets, llamadas externas y tamaño de respuesta.
     - Sanitizar registros para no capturar contraseñas ni datos sensibles.
  2. Métricas estadísticas de latencia:
     - Calcular sobre ventanas de tiempo: promedio, mínimo, máximo, mediana, percentil 90 (p90), percentil 95 (p95) y percentil 99 (p99).
     - No utilizar únicamente promedios para no ocultar operaciones atípicas lentas.
  3. Métricas de tasas de error:
     - Porcentaje de error por endpoint y servicio diferenciando fallos técnicos de errores de validación funcional.
  4. Detección automática de operaciones lentas:
     - Umbrales configurables por tipo de operación (ej. consulta simple > 1500ms, reporte masivo > 8000ms).
     - Desglosar tiempo consumido en: procesamiento JS, Google Sheets I/O, llamadas HTTP externas.
  5. Trazabilidad de solicitudes distribuidas mediante `correlationId`:
     - Analizar la traza completa de llamadas entre frontend y microservicios con sus duraciones parciales.
  6. Cuadro de mando administrativo de rendimiento:
     - Vistas: resumen general de latencia y errores, rendimiento por servicio, rendimiento por acción, tiempos de acceso a almacenamiento y procesos programados.
     - Filtros por servicio, acción, fecha y rango de latencia.
  7. Detección de anomalías y tendencias:
     - Identificar incrementos repentinos de latencia o picos anormales de solicitudes.
  8. Eficiencia y retención de métricas:
     - Agregación periódica de métricas y depuración controlada para no saturar el almacenamiento de hojas.
- **Cambios Necesarios:**
  - Incorporar interceptores de tiempo en `doPost` de cada microservicio backend.
  - Crear hoja `MetricasRendimientoEndpoints` para almacenar muestras agregadas.
  - Implementar servicio de análisis estadístico en `developer-service` (`getEndpointPerformanceMetrics`).
  - Crear panel visual de telemetría en la interfaz de desarrollador/administrador.
  - Establecer activador diario de agregación y rotación de métricas.
- **Comportamiento Esperado:**
  La plataforma permite identificar qué operaciones presentan problemas de rendimiento y dónde se origina la degradación, distinguiendo si la demora proviene del código interno, de Sheets o de APIs externas.
- **Criterios de Aceptación:**
  - [ ] Las operaciones backend instrumentadas registran su duración exacta en milisegundos.
  - [ ] Las métricas pueden agruparse por servicio, endpoint y ventana temporal.
  - [ ] El sistema calcula mediana, p90 y p95 cuando existe volumen suficiente de datos.
  - [ ] Es posible identificar en el panel las 5 operaciones más lentas del sistema.
  - [ ] Es posible identificar los endpoints con mayor tasa de fallos técnicos.
  - [ ] Las solicitudes distribuidas conservan y propagan su identificador de correlación.
  - [ ] El panel permite filtrar métricas por servicio, acción y rango de fechas.
  - [ ] Es posible comparar el rendimiento antes y después de una actualización o despliegue.
  - [ ] Las operaciones que superan sus umbrales generan eventos de advertencia en observabilidad.
  - [ ] La telemetría no almacena credenciales, tokens ni datos personales sensibles.
  - [ ] El volumen de registros de telemetría se mantiene acotado mediante políticas de retención.
- **Ampliación C1.28 / T-UX-27:** Extender la telemetría al rendimiento percibido en cliente: duración de operaciones UI frecuentes (omnibox, apertura de paneles, filtros, tablas, modales y formularios), tiempo hasta primer contenido y tiempo hasta datos confirmados. Correlacionar cuando sea posible con servicio/acción backend, sin almacenar PII ni valores de formularios. Actualmente solo se mide latencia de ping en checkMicroserviceHealth; no hay medición general de acciones del usuario.
- **Criterios adicionales:** Instrumentar una muestra representativa de operaciones en escritorio y móvil; reportar mediana/p90/p95, errores, cancelaciones y frescura del dato. Comparar antes/después de cambios y establecer umbrales verificables por operación.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10076-10133; clave TASK-256; asignación única: Otros -->

---

<!-- ID: TASK-253 | Fuentes: Pendientes.md -->
### [ ] [TASK-253] PLAN DE IMPLEMENTACIÓN Y BACKLOG ESTRUCTURADO DE TAREAS CONVERGENTES
**Proyecto:** Plataforma Integral de Gestión Educativa · Fase 28
**Área:** Accesibilidad Universal (WCAG 2.2 AA/AAA), Movilidad Responsive Multi-Dispositivo, Continuidad Operativa Offline, Sincronización Resiliente y Calidad Visual Institucional.
**Estrategia de Ejecución:** Conservación y ampliación de capacidades funcionales existentes (`auditAndFixAccessibility`, `IndexedDB` stores `documents`/`sync_queue`, resolución tripartita de conflictos `keep_local`/`accept_server`/`save_both`, drawer de navegación responsive). Corrección de brechas críticas de aislamiento criptográfico/sesión, formalización PWA con Service Worker, Background Sync con resiliencia fallback, cuotas de almacenamiento, diseño visual sobrio (inspirado en PowerSchool SIS y Moodle) y optimización avanzada de tablas, medios y reportes.

---

<!-- ID: TASK-254 | Fuentes: Pendientes.md -->
### [ ] [TASK-254] P1 — PRIORIDAD ALTA


---

<!-- ID: TASK-256 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-256] [F28-T03] [P1] Sincronización en Segundo Plano (Background Sync) y Recuperación Automática de Operaciones Pendientes
- **Tipo:** Ampliación de Infraestructura y Resiliencia Offline.
- **Componentes Afectados:**
  - `sw.js` (manejador de eventos `sync` y `periodicsync`)
  - `js/ui-common.js` (`syncOfflineQueue`, `queueOfflineAction`, `processQueueItems`)
  - `js/api.js` (cliente HTTP e inyección de encabezados de idempotencia)
  - IndexedDB store `sync_queue`
- **Subcapacidades Relacionadas:** S01, S02, S03, S04, S05, O02.
- **Estado de Partida:** Implementada parcialmente (Sincronización dependiente de la pestaña abierta y evento `window.online`).
- **Dependencias:** [F28-T01], [F28-T02], IndexedDB, motor de idempotencia en backend.
- **Problema Detectado y Riesgos:**
  Actualmente, si un docente toma asistencia o asigna notas en un aula sin señal, guarda los datos en IndexedDB y cierra el navegador, las operaciones encoladas quedan estancadas hasta que el docente vuelva a abrir intencionalmente la aplicación en una zona con internet. Si el usuario olvida reabrir la app, los registros institucionales no se actualizan en el servidor.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integración formal con Background Sync API:*
     - Al encolar cualquier acción en `sync_queue` de IndexedDB (`queueOfflineAction`), solicitar el registro de sincronización en segundo plano al Service Worker: `registration.sync.register('sync-institutional-queue')`.
     - En `sw.js`, capturar el evento `sync` correspondiente al tag `'sync-institutional-queue'`.
     - Abrir la base de datos IndexedDB desde el worker, consultar los elementos en estado `'PENDING'` o `'RETRY'` y despacharlos secuencialmente a través de `fetch`.
  2. *Matriz de Compatibilidad y Estrategias Fallback:*
     - Reconocer que la Background Sync API no está disponible en todos los navegadores (ej. Safari en iOS/macOS).
     - Mantener operativas y coordinadas las estrategias redundantes de sincronización:
       a) Evento nativo `window.addEventListener('online')`.
       b) Evento de visibilidad/foco (`visibilitychange` o `window.onfocus`) al volver a interactuar con la app.
       c) Verificación automática al inicio de cada sesión y navegación de ruta.
       d) Disparador de sincronización manual accesible por el usuario: botón "Sincronizar ahora" con spinner de progreso.
     - No asumir jamás que la sincronización en segundo plano está garantizada en entornos sin soporte.
  3. *Estructura Inmutable de la Cola y Ciclo de Vida de Transacciones:*
     - Cada elemento de la cola debe registrar en IndexedDB:
       - `id`: Identificador único UUIDv4 local.
       - `action`: Nombre del endpoint/acción (`saveDailyAttendance`, `saveClassGrade`, etc.).
       - `payload`: Datos de la operación.
       - `authUserId`: Usuario propietario que generó la acción.
       - `institucionId`: Contexto institucional.
       - `timestamp`: Marca temporal de creación en cliente.
       - `intentos`: Contador numérico de reintentos.
       - `maxIntentos`: Límite configurado (predeterminado: 5).
       - `estado`: `'PENDING'`, `'IN_PROGRESS'`, `'COMPLETED'`, `'REQUIRES_INTERVENTION'`, `'FAILED_RECOVERABLE'`, `'FAILED_PERMANENT'`.
       - `ultimoError`: Descripción del error devuelto por la red o backend.
       - `ultimoIntento`: Marca temporal del último despacho.
       - `idempotencyKey`: Clave única para evitar duplicados en el servidor ante caídas de conexión durante la respuesta HTTP.
  4. *Algoritmo de Reintentos con Retroceso Exponencial (Exponential Backoff):*
     - Calcular el intervalo de espera: $espera = base 	imes 2^{intentos} + jitter$ (evitando sobrecarga sincronizada de peticiones).
     - Diferenciar errores transitorios (red caída, timeout 504, 503) de errores definitivos (401 no autorizado, 403 prohibido, 422 validación de negocio).
     - En caso de error definitivo, pausar el reintento automático y transicionar a `'REQUIRES_INTERVENTION'`.
  5. *Orden de Ejecución y Dependencias Causales:*
     - Procesar las transacciones respetando estrictamente el orden causal de creación (FIFO) para operaciones vinculadas al mismo registro o entidad (ej. creación de registro de matrícula previa a la asignación de cuota o cargo).
  6. *Interfaz y Feedback de Sincronización:*
     - Indicador flotante en cabecera: Mostrar badge con el número de operaciones pendientes.
     - Panel desplegable de estado de sincronización: Lista de operaciones en cola, hora de último intento, estado detallado y opción de resolución manual de conflictos o cancelación.
- **Criterios de Aceptación:**
  - [ ] En navegadores compatibles, al encolar una acción offline y cerrar la pestaña, el Service Worker ejecuta la sincronización en segundo plano al recuperar la conexión.
  - [ ] En navegadores sin Background Sync (iOS Safari), la cola se procesa automáticamente al recuperar red o reabrir la aplicación.
  - [ ] Las operaciones sincronizadas actualizan su estado a `COMPLETED` y no se duplican en el backend gracias a la clave de idempotencia.
  - [ ] Las operaciones con dependencias causales se procesan en el orden correcto.
  - [ ] Los fallos de validación o permisos pasan al estado `REQUIRES_INTERVENTION` sin bucles infinitos de reintentos.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10134-10175; clave TASK-257; asignación única: Otros -->

---

<!-- ID: TASK-257 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-257] [F28-T04] [P1] Gestión Inteligente de Almacenamiento Local, Cuotas y Conservación de Datos Pendientes
- **Tipo:** Ampliación de Infraestructura y Resiliencia Offline.
- **Componentes Afectados:**
  - `js/ui-common.js` (módulo de almacenamiento y monitoreo de cuotas)
  - IndexedDB stores (`documents`, `sync_queue`, `offline_cache`)
  - CacheStorage (`caches`)
- **Subcapacidades Relacionadas:** O01, O02, O03, S01, S05.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** [F28-T01], [F28-T02], [F28-T03], StorageManager API (`navigator.storage`).
- **Problema Detectado y Riesgos:**
  Los navegadores móviles imponen límites estrictos de cuota para IndexedDB y CacheStorage (que varían según el espacio libre del dispositivo, desde decenas de MB hasta unos pocos GB). Si el almacenamiento local se llena, las escrituras fallan con excepciones de tipo `QuotaExceededError`. Sin una gestión proactiva, podrían perderse borradores recientes o transacciones críticas de asistencia y notas que no alcanzaron a sincronizarse.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Supervisión Proactiva de Cuota con StorageManager API:*
     - Consultar periódicamente `navigator.storage.estimate()` para obtener el espacio utilizado (`usage`) y el límite disponible (`quota`).
     - Solicitar almacenamiento persistente mediante `navigator.storage.persist()` para evitar que el navegador purgue los datos de la aplicación automáticamente ante escasez de espacio en el disco.
  2. *Categorización y Segmentación de Datos Almacenados:*
     - Clasificar el consumo de almacenamiento en 6 categorías bien diferenciadas:
       a) *Cola de Sincronización (`sync_queue`):* Operaciones offline pendientes (Prioridad Máxima de Retención).
       b) *Borradores Locales Aislados:* Datos en edición no confirmados (Prioridad Alta de Retención).
       c) *Datos Institucionales Estructurados:* Catálogos maestros de estudiantes, cursos y asignaturas para consulta offline.
       d) *Documentos y PDF Descargados:* Comprobantes, boletas y circulares cacheadas.
       e) *Caché de Shell y Recursos Estáticos:* HTML, CSS, JS del Service Worker.
       f) *Archivos Temporales y Miniaturas:* Vistas previas de imágenes y blobs procesados.
  3. *Jerarquía y Políticas de Purga Segura ante Cuota Excedida:*
     - **Regla Inquebrantable:** Prohibido purgar o eliminar automáticamente la cola de sincronización (`sync_queue`) ni los borradores pendientes no sincronizados.
     - Ante alertas de cuota (> 80% o error de escritura):
       - Fase 1: Limpiar archivos temporales, blobs en desuso y miniaturas cacheadas.
       - Fase 2: Purgar documentos PDF antiguos descargados que puedan re-descargarse del servidor.
       - Fase 3: Purgar cachés de versiones antiguas de recursos estáticos del Service Worker.
       - Fase 4: Si la cuota continúa en nivel crítico (> 95%), emitir alerta modal al usuario: "Almacenamiento del dispositivo casi lleno. Por favor sincronice sus operaciones pendientes y libere espacio en su equipo".
  4. *Políticas de Caducidad y Limpieza Selectiva:*
     - Establecer expiración TTL (Time-To-Live) para datos institucionales cacheados (ej. refrescar catálogos si tienen más de 7 días).
     - La limpieza durante el cierre de sesión no debe borrar operaciones pendientes en cola ni afectar los datos de otros perfiles de usuario.
- **Criterios de Aceptación:**
  - [ ] El sistema consulta el uso y cuota de almacenamiento en navegadores que soportan `navigator.storage`.
  - [ ] Bajo ninguna circunstancia de limpieza automática se eliminan transacciones pendientes de `sync_queue` ni borradores activos.
  - [ ] El sistema maneja de forma controlada las excepciones `QuotaExceededError` sin provocar pantallazos blancos ni caídas de script.
  - [ ] Los usuarios reciben advertencias comprensibles antes de que el espacio del navegador se agote totalmente.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10232-10272; clave TASK-261; asignación única: Otros -->

---

<!-- ID: TASK-260 | Fuentes: Pendientes.md -->
