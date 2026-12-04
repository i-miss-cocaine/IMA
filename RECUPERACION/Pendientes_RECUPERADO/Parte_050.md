  - Incorporar validación de dependencias relacionales en `developer-service`.
  - Implementar generador de respaldo previo automático antes de aplicar cambios.
  - Incorporar vista previa estructurada en el centro de recuperación.
  - Mantener intactas las validaciones de checksum SHA-256 y el código `confirmCode: "RESTORE-CONFIRMED"`.
- **Comportamiento Esperado:**
  Un administrador autorizado puede seleccionar una o varias hojas y recuperar su información sin sobrescribir innecesariamente las demás fuentes. Antes de ejecutar, conoce el alcance real de la operación y cuenta con respaldo previo automático.
- **Criterios de Aceptación:**
  - [ ] Es posible seleccionar una hoja específica del respaldo (ej. `targetSheets: ["AsignacionesDocentes"]`) y restaurarla aisladamente.
  - [ ] Las hojas no seleccionadas en `targetSheets` permanecen 100% intactas sin modificación de datos.
  - [ ] Una selección de hojas inválida o vacía es rechazada antes de modificar cualquier información.
  - [ ] La vista previa identifica con exactitud los elementos y filas que serán modificados.
  - [ ] Las dependencias obligatorias se identifican y advierten antes de ejecutar la restauración.
  - [ ] El checksum SHA-256 del archivo de respaldo se valida obligatoriamente antes de abrirlo.
  - [ ] Un archivo de respaldo corrupto o modificado es rechazado inmediatamente.
  - [ ] La protección de calificaciones históricas oficiales se mantiene activa e inalterable.
  - [ ] Se genera un respaldo de seguridad previo automático de las hojas afectadas antes de escribir.
  - [ ] Si la creación del respaldo previo falla, la restauración se cancela automáticamente.
  - [ ] La operación queda completamente documentada en el historial de auditoría con cantidades de registros afectados.
  - [ ] Un usuario sin rol `Administrador` o `Desarrollador` no puede ejecutar restauraciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-252] [F27-Task04] [P1] [Telemetría y Rendimiento - Telemetría Continua y Panel Unificado de Rendimiento por Servicio y Endpoint]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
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
- **Estado:** [ ] Pendiente

---
---
### [TASK-253] PLAN DE IMPLEMENTACIÓN Y BACKLOG ESTRUCTURADO DE TAREAS CONVERGENTES
**Proyecto:** Plataforma Integral de Gestión Educativa · Fase 28
**Área:** Accesibilidad Universal (WCAG 2.2 AA/AAA), Movilidad Responsive Multi-Dispositivo, Continuidad Operativa Offline, Sincronización Resiliente y Calidad Visual Institucional.
**Estrategia de Ejecución:** Conservación y ampliación de capacidades funcionales existentes (`auditAndFixAccessibility`, `IndexedDB` stores `documents`/`sync_queue`, resolución tripartita de conflictos `keep_local`/`accept_server`/`save_both`, drawer de navegación responsive). Corrección de brechas críticas de aislamiento criptográfico/sesión, formalización PWA con Service Worker, Background Sync con resiliencia fallback, cuotas de almacenamiento, diseño visual sobrio (inspirado en PowerSchool SIS y Moodle) y optimización avanzada de tablas, medios y reportes.

---
---
### [TASK-254] P1 — PRIORIDAD ALTA

---
### [TASK-255] [F28-T02] [P1] Implementación Integral de PWA: Manifiesto, Instalación y Ciclo de Vida del Service Worker
- **Tipo:** Ampliación de Infraestructura y Resiliencia Offline.
- **Componentes Afectados:**
  - `manifest.json` (nuevo archivo en raíz del proyecto)
  - `sw.js` (Service Worker en raíz para control de ámbito `/`)
  - Cabeceras HTML en vistas principales (`index.html`, `app/html/*.html`, dashboards)
  - `js/ui-common.js` (registro del Service Worker y control de instalación)
- **Subcapacidades Relacionadas:** M01, M02, O01, O03, R03.
- **Estado de Partida:** Requiere mejoras (Existe IndexedDB para datos, pero falta PWA formal y Service Worker para recursos estáticos).
- **Dependencias:** [F28-T01], arquitectura de recursos estáticos, IndexedDB, contexto HTTPS seguro.
- **Problema Detectado y Riesgos:**
  Actualmente, si un usuario pierde la conexión antes de cargar la plataforma en su navegador móvil, el navegador arroja la pantalla de error nativa ("Sin conexión a Internet") porque no existe un Service Worker que sirva los recursos estáticos (HTML, CSS, JS, fuentes e iconos). Asimismo, los usuarios móviles no disponen de una experiencia de instalación nativa (PWA instalable en pantalla de inicio con ventana propia e icono institucional).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Manifiesto de Aplicación Web (`manifest.json`):*
     - Definir configuración completa: `name: "Plataforma Integral de Gestión Educativa"`, `short_name: "Gestión Educativa"`, `description: "Sistema institucional de gestión académica, administrativa y financiera"`.
     - `start_url: "./index.html"`, `scope: "./"`, `display: "standalone"`, `orientation: "any"`.
     - `theme_color: "#1e3a8a"` (azul institucional PowerSchool / Moodle), `background_color: "#f8fafc"`.
     - Iconografía institucional adaptable (*maskable* y estándar): proveer iconos en resoluciones 192x192, 512x512 y SVG vectorial, utilizando recursos institucionales reales, sin iconos temporales o genéricos.
     - Vincular `<link rel="manifest" href="manifest.json">` y meta tags de Apple Touch (`apple-touch-icon`, `mobile-web-app-capable`) en todos los archivos HTML.
  2. *Registro y ciclo de vida del Service Worker (`sw.js`):*
     - Registrar el Service Worker desde `ui-common.js` al iniciar la aplicación en contextos seguros (HTTPS o localhost).
     - Capturar y manejar errores de registro de forma silenciosa sin interrumpir la experiencia de usuario.
     - Controlar eventos `install` (precarga de shell estático), `activate` (limpieza atómica de cachés obsoletas `v1`, `v2`) y `message` (`skipWaiting`).
     - Prevención de desincronización: Evitar que versiones incompatibles de HTML, CSS y JS se ejecuten simultáneamente; ante una nueva versión disponible, emitir un banner discreto: "Nueva versión institucional disponible. [Actualizar]".
  3. *Estrategia de Caché Segmentada y Segura:*
     - *Caché Estática Inmutable (`Cache-First`):* Hojas de estilo Tailwind compiladas, fuentes tipográficas, iconos FontAwesome, logotipo institucional e imágenes del layout.
     - *Caché Dinámica de Interfaz (`Network-First` con Fallback a Caché):* Archivos HTML principales y JavaScript de lógica (`ui-common.js`, `api.js`, dashboards). Si falla la red, servir la última versión funcional en caché.
     - *Pantalla de contingencia offline:* Si se solicita una ruta HTML que no está en caché y no hay conexión, servir `app/html/offline-fallback.html` informando el estado sin conexión y permitiendo acceso a las funciones locales disponibles en IndexedDB.
     - *Exclusión estricta de caché de red:* Excluir tajantemente del `CacheStorage` las peticiones POST hacia Google Apps Script o endpoints de backend dinámicos, las cuales se gestionan única y exclusivamente a través de la cola persistente `sync_queue` de IndexedDB.
  4. *Experiencia de Instalación y Detección de Modo Standalone:*
     - Escuchar el evento `beforeinstallprompt`, almacenar el evento diferido y mostrar botón/opción accesible en el menú: "Instalar aplicación en dispositivo".
     - Detectar cuando la aplicación ya se ejecuta en modo standalone (`display-mode: standalone` o `window.navigator.standalone === true`) para optimizar la interfaz (eliminar prompts redundantes, ajustar espaciados de notch/safe-areas en iOS y Android).
- **Criterios de Aceptación:**
  - [ ] El manifiesto web cumple las especificaciones W3C y pasa las validaciones de Lighthouse PWA.
  - [ ] Los navegadores compatibles (Chrome, Edge, Safari iOS, Firefox Mobile) reconocen la plataforma como PWA instalable.
  - [ ] Al abrir la aplicación en modo avión sin conexión previa de red, la interfaz principal y los dashboards cargan exitosamente desde la caché del Service Worker.
  - [ ] Las actualizaciones de código en el servidor renuevan la caché sin dejar recursos huérfanos ni eliminar operaciones pendientes de IndexedDB.
  - [ ] Se verifica el comportamiento en Android, iOS y navegadores de escritorio.
- **Estado:** [ ] Pendiente

---
---
### [TASK-256] [F28-T03] [P1] Sincronización en Segundo Plano (Background Sync) y Recuperación Automática de Operaciones Pendientes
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
