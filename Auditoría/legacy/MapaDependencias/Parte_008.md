### Cliente y despacho
- js/api.js:fetchApi (11+) -> USER doPost (1351-1620): no se genera ni propaga requestId/correlationId. Los reintentos POST no tienen identidad estable.
- USER doPost -> logStructuredEvent (326-350) -> LogsSistema: esquema sin correlationId/requestId, dependencia ni duración; la redacción cubre solo claves de credenciales.
- js/api.js:window.logStructuredEvent (257+) -> acción recordStructuredLog: el dispatcher USER no contiene esa acción.
- USER:delegateToTaskService (7946-7964) -> TASK_SERVICE_URL: transmite JSON plano, no sobre HMAC; ante excepción retorna status success local. Reconciliar AUD-NG-083/AUD-NG-174.

### Trazabilidad
- USER:recordTraceabilityLog (4548-4573) -> BitacoraTrazabilidad. Solo se invoca mediante el dispatcher; no hay llamadas desde operaciones de negocio. errorDetails no se sanitiza.
- USER:getTraceabilityCorrelationLogs (4575-4616) -> BitacoraTrazabilidad. Filtros actuales: correlationId, estado y servicio; sin acción, intervalo temporal ni paginación segura.
- USER:getPaginatedAuditLogReport (4243-4364) -> BitacoraEventos + BitacoraTraceability. El segundo nombre no coincide con BitacoraTrazabilidad; el DTO de BitacoraEventos tampoco coincide con el encabezado real del productor registerAndDispatchEvent.
- createInterServiceEnvelope/verifyInterServiceEnvelope (1009-1055) están declaradas sin consumidores; el tráfico interservicio no queda correlacionado ni autenticado por ese helper.

### Conservación y permisos
- getRetentionPolicies (2120+) define AUDIT_LOGS=365 días; executeDataRetentionPolicyCheck (2203-2254) consulta BitacoraEventos con índices de fecha/severidad incompatibles y no aplica a LogsSistema/BitacoraTrazabilidad.
- purgeStructuredLogs (7967-7990) elimina todo LogsSistema sin retención por antigüedad ni preservación legal.
- ROLE_PERMISSIONS (926+) permite las rutas de trazabilidad a Administrador/Desarrollador y Director; getStructuredLogs no figura en permisos de Director. La autorización de escritura no valida identidad del servicio emisor.

### Reconciliación
- AUD-NG-145: bitácora, filtros, redacción y retención.
- TASK-278: correlationId/sagaId, visor unificado, reconstrucción cronológica, RBAC y paginación.
- AUD-NG-174: envelope API, correlación, errores y fallback.
- AUD-NG-083: integración HMAC en tráfico real.
- TASK-474: correlación/causation de eventos y productores autenticados.

 
## T-UX-02 / AUD-NG-181 - ciclo de vida de modales y foco (C1.44, 2026-11-05)

- `js/ui-common.js:87-143`: `trackModalFocus` mantiene una sola referencia global; Escape oculta IDs predefinidos y nodos con role=dialog/.modal/[data-modal], cierra todos los encontrados y restaura solo esa referencia.
- Captura de foco disponible en seis abridores: profile (157), dashboard settings (1630), omnibox (4938), shared detail (5315), administración de usuarios (5469) y seguridad (5618). Abridores como document reader (2628), contextual help (3086), report issue (3748), tickets (3889/4074), analytics chart (4604) y mobile drawer (aprox. 4755) no registran activador.
- Cobertura ausente: `index.html:391` / `js/index-ui.js:868-895` (`news-detail-modal`); `dashboard-direccion.html:421-455` / `js/secretary.js:462-465,808-813` (modal de responsabilidades y analíticas). Son overlays `.fixed.inset-0` sin role=dialog, .modal ni data-modal y no figuran en activeModals.
- Registro duplicado: auto-init ui-common.js:3490-3493 más llamadas DOMContentLoaded desde js/index-ui.js:11, teacher-dashboard.html:1469 y student-dashboard.html:401; falta guard de listener único.
- Prueba UX-02 (1846-1867) solo valida existencia de trackModalFocus, no comportamiento.
- Hallazgo AUD-NG-181; ampliar TASK-258. No crear TASK-479. AUD-NG-169 permanece como accesibilidad general de paneles.


## Protección contra pérdida de cambios no guardados (T-UX-03 / T-UX-17 / C1.45)

### Frontend compartido
- `js/ui-common.js:5371-5430` -> `window.setupUnsavedChangesProtection(containerIdOrElement, options)`.
- Entrada: ID o elemento contenedor y `options.message`.
- Estado local: `isDirty`; operaciones: `markDirty`, `markClean`; binding: `bindInputs`.
- Controles enlazados: descendientes `input, textarea, select`, eventos `input/change`.
- Formularios: eventos `submit/reset` enlazados al formulario contenedor o a los formularios descendientes existentes al inicializar.
- Campos dinámicos: `MutationObserver` observa `childList/subtree` y vuelve a enlazar controles.
- Salida: objeto con `markClean`, `markDirty`, `isDirty` y `resetProtection`.
- Protección de navegación: cada invocación registra un listener independiente en `window.beforeunload`.

### Prueba UX
- `js/ui-common.js:1869-1875` -> caso UX-03 en `window.runUXSuiteTests`; actualmente comprueba solo la existencia de `setupUnsavedChangesProtection`, no el comportamiento.
- Reconciliar la mejora pendiente con AUD-NG-182/TASK-479. T-UX-17 y T-UX-10 figuran completadas, pero su cumplimiento funcional no queda demostrado por el código y la prueba existente.

### Relaciones y riesgos
- `submit` -> `markClean` inmediato, sin confirmación de persistencia; puede ocultar un guardado cancelado/fallido.
- `reset` -> `markClean` inmediato, sin comprobar cancelación.
- `MutationObserver` re-enlaza inputs, pero no agrega handlers submit/reset a subformularios insertados después de inicializar.
- No existe snapshot del estado inicial; revertir manualmente un valor no restaura clean.
- No existe teardown para el listener global ni para MutationObserver; una instancia retirada puede conservar estado y listener.
- Dependencias externas: DOM Form/Input/Textarea/Select, eventos DOM, MutationObserver, beforeunload y flujos de guardado de los formularios consumidores.


## Indicador de frescura de datos y actualización manual (T-UX-04 / T-UX-21 / C1.46)

### Componente compartido
- `js/ui-common.js:5438-5789` -> `window.renderDataFreshnessBadge(containerIdOrElement, lastUpdatedTimestamp, onRefreshCallback)`.
- Inserta `.data-freshness-badge-element` en el contenedor recibido; muestra antigüedad relativa y hora local.
- El botón `.btn-refresh-badge` solo recibe listener cuando se proporciona `onRefreshCallback`.
- El timestamp ausente se sustituye por `new Date()`; la confirmación del callback se considera fallida solo si `success === false`.
- La función exterior no se cierra hasta la línea 5789.

### Dependencias y consumidores
- `runUXSuiteTests` / UX-04: `js/ui-common.js:1879-1885`; solo comprueba que exista la función.
- `window.openUserManagementAdministrationModal` se declara en `js/ui-common.js:5468-5614`, dentro del renderer.
- `window.openSecurityAndComplianceDashboardModal` se declara en `js/ui-common.js:5617-5765`, dentro del renderer.
- Consumidores: `dashboard-direccion.html:188-198` y `dashboard-secretaria.html:330-331`; los botones omiten la acción cuando los helpers no están definidos.
- No se localizaron llamadas externas a `renderDataFreshnessBadge` en los 21 archivos JavaScript ni en los 13 HTML principales de dashboards revisados.

### Riesgos y reconciliación
- No hay integración del badge en las vistas revisadas ni callback de actualización conectado a operaciones reales.
- Sin timestamp se presenta la hora actual como si fuera una sincronización; timestamp inválido puede producir `Invalid Date`.
- Sin callback, el botón queda visible pero inerte; un callback ambiguo puede tratarse como éxito y renovar timestamp sin confirmación explícita.
- Los estados actualizado/desactualizado/pendiente/error de T-UX-21 no están modelados integralmente.
- El anidamiento de los helpers administrativos es una regresión colateral del límite incorrecto de `renderDataFreshnessBadge`.
- AUD-NG-183/TASK-480 concentra la corrección del renderer, integración, contrato de refresh, estados, pruebas y restauración de helpers.

 
## Normalización diacrítica frontend y búsqueda global (T-UX-05 / T-UX-06 / T-UX-14 / T-UX-15, C1.47)

### Normalizador frontend
- js/ui-common.js:2202-2212 -> window.normalizeSearchString(str).
- Convierte a string, minúsculas, NFD, elimina marcas U+0300-U+036F, sustituye signos no alfanuméricos por espacios, colapsa espacios y recorta.
- Consumidor de búsqueda: renderAdminTicketsUI (4094-4112), que normaliza consulta, ticketId, nombreUsuario, areaFuncion y descripcion antes de usar indexOf. El input admin-ticket-search-input ejecuta el render al escribir.
- Consumidor de filtros: setupAdvancedTableFilters (2137-2150), que normaliza cada valor de filtro y campo del registro antes de comparar.
- Prueba UX-05: runUXSuiteTests (1885-1892), verifica la salida del normalizador.

### Normalización en backend y tareas posteriores
- backend/user-service/Code.gs:841-844 -> normalizeString(str), con lowercase + NFD + eliminación de U+0300-U+036F + trim.
- searchGlobalOmnibox (aprox. 7990-8142) normaliza la consulta al inicio y normaliza campos de expedientes, usuarios, noticias y trámites antes de buscar.
- T-UX-06 y T-UX-14 dependen del normalizador backend; no sustituyen el helper frontend.
- T-UX-15 utiliza normalizeSearchString desde el administrador de filtros avanzados.
- T-UX-10 incorpora el caso UX-05, pero el test valida la transformación de texto, no el flujo de búsqueda completo.

### Calidad y límites
- El criterio «matematica» encuentra «Matemáticas» por normalización simétrica y comparación indexOf.
- La regex \w es ASCII; algunos caracteres Unicode que no se descomponen a ASCII pueden perderse.
- La ñ se reduce a n y la puntuación se convierte en espacios; son decisiones más amplias que la aceptación mínima y pueden afectar búsquedas con nombres/identificadores especiales.
- Otros módulos mantienen normalizadores NFD locales para casos específicos; no existe centralización total de todos los usos de texto.
- Estado T-UX-05: CUMPLE; sin nuevo AUD-NG ni TASK.


## Omnibox multi-entidad, autorización y renderizado (T-UX-06, C1.48)

### Frontend
- `js/ui-common.js:4937-5009` -> `window.openGlobalOmniboxModal` / `window.closeGlobalOmniboxModal`: creación/reutilización del modal, input, debounce, foco y restauración.
- `js/ui-common.js:5011-5059` -> `window.executeOmniboxSearch`: llamada a `fetchApi('USER','searchGlobalOmnibox', payload)`, renderizado de resultados en `#omnibox-results-container`.
- `js/ui-common.js:5061-5070` -> `window.handleOmniboxResultClick`: abre expediente para `user/student_file`; otras entidades solo muestran toast.
- `js/ui-common.js:5072-5082` -> listener global Ctrl+K/Cmd+K/Escape.
- Riesgo: datos title/category/subtitle/icon/type/id se interpolan en HTML/atributos sin escape contextual. La descripción de una solicitud puede proceder de un usuario final. Depuración y corrección: TASK-482/AUD-NG-185.

### Backend y dependencias
- `backend/user-service/Code.gs:7992-8142` -> `searchGlobalOmnibox(payload)`; entidades: ExpedientesEstudiantes, Matriculas, Usuarios, NoticiasPortal y SolicitudesTramites.
- `backend/user-service/Code.gs:841-844` -> `normalizeString(str)`; normalización NFD en el servidor.
- `backend/user-service/Code.gs:1146-1164` -> `getUserVerifiedRole(payload)`; verifica token firmado y expone claims verificados en payload interno.
- `backend/user-service/Code.gs:1253-1264` -> `validateRolePermission(action,payload)`; la acción omnibox está autorizada para todo rol autenticado; la política por entidad debe imponerse dentro del buscador.
- `backend/user-service/Code.gs:1351-1365` -> `doPost(e)`; ejecuta validación de rol antes del dispatch.
- `backend/user-service/Code.gs:3116-3148` -> `getNews(payload)`; filtra noticias activas, vigencia y audiencia de grado/sección.
- `backend/user-service/Code.gs:5036-5069` -> `getAdministrativeRequests(payload)`; filtra por UserId/EstudianteID y fuerza claims para estudiantes.
- `backend/user-service/Code.gs:5134-5166` -> `submitAdministrativeRequest(payload)`; almacena descripción aportada por usuario en SolicitudesTramites.
- Dependencias de datos: encabezado de SolicitudesTramites en Code.gs:890 (SolicitudID, UserId, EstudianteID, TipoTramite, Descripcion, AdjuntoUrl, Estado, AsignadoA, ObservacionesAdmin, FechaSolicitud, FechaResolucion); NoticiasPortal en Code.gs:876 (incluye GradoAudiencia, SeccionAudiencia, FechaInicio, FechaFin y Estado).
- Brechas: búsqueda global no aplica aislamiento de solicitudes ni filtros de audiencia/vigencia a noticias. TASK-481/AUD-NG-184.
- Brecha XSS: salida del omnibox sin codificación contextual. TASK-482/AUD-NG-185.

### Pruebas y reconciliación
- UX-06 de `runUXSuiteTests` (ui-common.js:1896-1904) comprueba presencia de función, no atajo ni búsqueda funcional.
- T-UX-14 añade requisitos de no interceptar campos editables, navegación directa y consultas vacías/especiales; quedan para su auditoría dedicada.
- T-UX-10 amplía las pruebas de flujo; se revisará en su turno.


## Navegación lateral por rol y drawer móvil (T-UX-09 / T-UX-13 / T-UX-20, C1.49)

### Componentes compartidos
- `js/ui-common.js:4710-4721` -> `toggleRoleMenuAccordionSection(sectionId,containerId)`; alterna `hidden` y cierra las secciones hermanas.
- `js/ui-common.js:4723-4755` -> `initRoleNavigationMenu()`; lee `currentUser.rol` desde almacenamiento cliente, intenta enlazar `btn-desktop-sidebar-toggle` con `desktop-sidebar-container` y agrega botón hamburguesa a `#main-header nav` o `#main-header .container`.
- `js/ui-common.js:4757-4890` -> `openMobileHamburgerDrawer()`; genera un drawer con tres grupos estáticos (Académico, Gestión, Servicios). El rol solo determina cuál grupo abrir inicialmente; no filtra enlaces ni construye un menú por rol.
- `js/ui-common.js:4917-4924` -> inicialización diferida en DOMContentLoaded.
- `js/ui-common.js:1918-1926` -> UX-09 prueba solo presencia de funciones.
- `css/style.css:175-190` -> `.mobile-menu-backdrop` tiene transición, pero el drawer no usa esa clase.
- `css/style.css:195-201` -> existen `.animate-fade-in-up` y `.animate-fade-in-left`, no una regla para `.animate-fade-in`; el panel del drawer tampoco declara transición.

### Dashboards
- `dashboard-cafeteria.html`, `dashboard-contabilidad.html`, `dashboard-direccion.html`, `dashboard-recursos-humanos.html`, `dashboard-secretaria.html`, `dashboard-tienda.html`, `student-dashboard.html`, `teacher-dashboard.html` y `dashboard-coordinacion.html` cargan `js/ui-common.js` y tienen `#main-header`; Coordinación carece de nav y recibe el botón por el contenedor.
- `developer-dashboard.html` no carga `js/ui-common.js` y no contiene `#main-header`, nav, aside ni botón hamburguesa compartido.
- `app/html/dashboards/dynamic-dashboard.html` carga `ui-common.js`, pero su header no tiene `id=main-header`, por lo que el selector de inserción no encuentra destino.
- En los 11 dashboards inspeccionados no aparecen `btn-desktop-sidebar-toggle` ni `desktop-sidebar-container`; la rama de colapso desktop no tiene elementos conectados.
- El drawer móvil omite destinos propios como dashboard-coordinacion.html, dashboard-direccion.html, dashboard-secretaria.html y developer-dashboard.html.

### Reconciliación y corrección
- T-UX-13 requiere opciones comunes/exclusivas por panel, rutas reales, sección activa, teclado/táctil y drawer móvil; T-UX-20 amplía la adaptación responsive. Ambas se revisarán formalmente después.
- TASK-253 contempla un drawer responsive/accesibilidad y TASK-430 coherencia visual del sidebar; no cubren la matriz de autorización/rutas observada.
- AUD-NG-186 / TASK-483 registra la brecha concreta para corregir la navegación por rol, el desktop sidebar y las transiciones.


## Suite de pruebas de experiencia de usuario T-UX-10 (C1.50)

