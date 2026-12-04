### Hallazgos y tareas
- AUD-NG-186 / TASK-483: hallazgo original T-UX-09 de menú genérico, rutas incompletas y desktop no funcional.
- AUD-NG-194 / TASK-483: ampliación T-UX-13 por disparador móvil oculto debido al anidamiento en `nav.hidden.md:flex`, falta de estado activo accesible y mezcla de acción inmediata como enlace. No se crea tarea duplicada.
- T-UX-19 cubre accesibilidad general; T-UX-20 adaptación móvil; T-UX-11/TASK-485/486 historial/contexto. Se mantienen relacionados, no sustituyen la matriz de menú/rutas por rol.


===============================================================================
MAPA DE DEPENDENCIAS - AUDITORÍA T-UX-14
===============================================================================
Archivo: js/ui-common.js
SHA: 986938b8a311a41ed4cb3d135b66b6aaea4bed67
- openGlobalOmniboxModal (4937-4993): crea/reutiliza modal; registra input/debounce; depende de document, setTimeout y executeOmniboxSearch.
- closeGlobalOmniboxModal (4995-5009): oculta modal y restaura foco a omniboxActiveTrigger.
- executeOmniboxSearch (5011-5059): construye payload, invoca fetchApi(USER, searchGlobalOmnibox), procesa respuesta y escribe resultados en #omnibox-results-container mediante innerHTML.
- handleOmniboxResultClick (5062-5070): consume type/id; solo abre StudentFileModal para user/student_file; news/request solo producen toast.
- listener window keydown (5072-5082): consume Ctrl+K/Cmd+K/Escape; no filtra controles editables ni composición IME.
Dependencias salientes:
- fetchApi (js/api.js), showToast, openStudentFileModal, document/window, #modal-global-omnibox, #omnibox-search-input, #omnibox-results-container.
- TASK-482 debe resolver el sink de HTML/onclick y la consulta reflejada; TASK-491 debe resolver rutas, atajo contextual, orden y concurrencia.

Archivo: backend/user-service/Code.gs
SHA: 12079dd410aa6d8afbce55a4bc62a79dea605f9f
- normalizeString (841-844): normaliza minúsculas, NFD, marcas diacríticas y espacios externos.
- getUserVerifiedRole (1146-1164): deriva rol/identidad desde la sesión verificada.
- validateRolePermission (1253-1264): autoriza searchGlobalOmnibox para cualquier rol autenticado y delega alcance a la función.
- searchGlobalOmnibox (7992-8144): consulta ExpedientesEstudiantes, Matriculas, Usuarios, NoticiasPortal y SolicitudesTramites; filtra expediente por campos académicos, pero no aplica autorización contextual por registro a todas las entidades; agrega entidades por bloques y aplica límite global de 20.
Dependencias salientes:
- SpreadsheetApp/Spreadsheet ID, hojas de expediente/matrícula/usuarios/noticias/trámites, normalizeString, getUserVerifiedRole.
- getNews (3116-3148) y getAdministrativeRequests (5036-5069) contienen reglas de audiencia/titularidad que deben reconciliarse con la búsqueda.
Relaciones:
- TASK-481: autorización contextual por entidad y semántica de filtros.
- TASK-482: salida DOM segura y prevención XSS en consumidor.
- TASK-491: navegación real, atajos y resiliencia asíncrona.
- TASK-484: pruebas conductuales UX-01..UX-09.
===============================================================================


## Filtros avanzados, vistas guardadas y paginación coherente (T-UX-15, C1.55)

### js/ui-common.js
- SHA de respaldo: 986938b8a311a41ed4cb3d135b66b6aaea4bed67.
- `renderPaginatedTable`, líneas 1999-2067:
  - Entrada: containerId, data, options.pageSize/currentPage, options.fetchRemotePage, options.remotePagination, options.headers y options.renderRow.
  - Paginación local: calcula total sobre data y usa slice(startIndex, startIndex + pageSize).
  - Paginación remota: se activa por fetchRemotePage; data se trata como página recibida y total proviene de remotePagination.
  - Eventos: botones anterior/siguiente vuelven a renderizar localmente o llaman fetchRemotePage(targetPage, pageSize).
  - No recibe ni propaga filtros/ordenamiento como estado de consulta; no gestiona loading/error/retry ni corrige páginas fuera de rango.
- `SAVED_TABLE_VIEWS_CACHE`, línea 2075: objeto global, escrito por saveView; no se encontró consumidor en los cuatro módulos principales revisados.
- `setupAdvancedTableFilters`, líneas 2128-2195:
  - Entradas: config.data, config.filterFields, config.onFilterChange.
  - Dependencias: normalizeSearchString (líneas 2198-2208), localStorage y SAVED_TABLE_VIEWS_CACHE.
  - `filterFields` se declara, pero no participa en applyFilters ni valida campos.
  - applyFilters recorre currentFilters y combina condiciones mediante AND; compara valores como texto normalizado y subcadena.
  - setFilter usa condición falsy para eliminar valores; item[field] || '' pierde 0 y false.
  - API pública: setFilter, removeFilter, clearAllFilters, saveView, loadSavedView, getActiveFilters. No genera UI de etiquetas/chips ni implementa ordenamiento.
  - saveView/loadSavedView guarda solo filtros en localStorage con clave saved_views_{containerId}; no incorpora identidad/rol/ámbito ni comparte vistas.
- Relación de navegación: TASK-486 conserva/restaura snapshots al navegar; T-UX-15/TASK-429 debe exponer un estado de lista serializable y coordinar su uso, sin duplicar el router/snapshot.
- Relación de reportes: TASK-249 gestiona vistas analíticas del visor de reportes; no cubre las vistas reutilizables de tablas operativas.
- Relación de bandejas: TASK-453 implementa filtros/paginación de bandejas documentales en backend; no sustituye el componente común.

### Módulos consumidores inspeccionados
- `js/teacher.js`: SHA c475fce5afcd28fca23e7b64398ad32b17773746; no se localizaron referencias directas a los helpers.
- `js/student.js`: SHA e2888cea60322e49a40b89adadb8010489605dcc; no se localizaron referencias directas.
- `js/accounting.js`: SHA a79ead4a54ad6fdb2f1e9df4775491ff7191a0c7; no se localizaron referencias directas.
- `js/secretary.js`: SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; no se localizaron referencias directas.

### Hallazgos
- AUD-NG-201 / TASK-429: filtro genérico incompleto y sin integración efectiva con paginación/tablas.
- AUD-NG-202 / TASK-429: persistencia de vistas de tabla sin aislamiento de usuario/rol/ámbito ni modelo de compartición.
- FASE2-07 ya documentó ausencia de consumidores de renderPaginatedTable y modo remoto no integrado; se conserva el antecedente sin duplicarlo.

## Bandeja unificada de notificaciones, tareas y aprobaciones (T-UX-16, C1.56)

### Frontend
- `js/ui-common.js` SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67, líneas 2081-2114: `consolidatePendingApprovalsAndNotifications(rawItems)` solo normaliza un array recibido; no agrega fuentes ni obtiene datos.
- El helper espera `id/codigo`, `fecha/timestamp` y `modulo/targetModule`; backend usa `notificacionId`, `fechaRegistro` y `enlaceAccion`. La transformación pierde identidad/fecha/destino y asigna valores sustitutos.
- No modela de forma completa origen, contexto, entidad relacionada, vencimiento ni acción requerida. `markAsRead` cambia estado local sin persistencia; `!!item.leido` trata `"false"` como verdadero.
- No se localizaron consumidores directos del helper en api.js, student.js, teacher.js, secretary.js ni accounting.js.

### Backend y persistencia
- `backend/user-service/Code.gs` SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f.
- `getUnifiedNotifications` (4033-4072) usa categoria/leido/userId sin declaración local; `getUserNotifications` delega en ella.
- `BandejaNotificaciones` se crea con nueve columnas (892); `createUserNotification` escribe nueve (5007-5030), pero `sendMultiChannelNotification` escribe doce en otro orden (4818-4885). Contrato de escritura/lectura incompatible.
- La deduplicación lectura+append no es atómica; `createUserNotification` no persiste una clave dedup. No se encontró `getUserWorkInbox`.

### Seguridad y dependencias
- `markNotificationAsRead` (4993-5005) no comprueba propietario.
- `getDepartmentalWorkInbox` (3916-3939) confía en departamento/rol del payload y la rama direccion/administrador incluye todas las solicitudes.
- `getAuthorizationRequests` (6036-6098) conserva bypass por `tutorUserId` (AUD-NG-036); `processWorkflowDecision` (6757-6818) prioriza `revisorId` del cliente sobre identidad verificada (AUD-NG-024).
- Dependencias: TASK-221 bandeja unificada; TASK-227 eventos de workflow; TASK-316 multicanal/deduplicación; TASK-318 bandeja personal/SLA; TASK-045 idempotencia. No crear tareas paralelas.

### Hallazgos vinculados
- AUD-NG-203 (ALTO/P1) -> TASK-227/TASK-316: consulta backend rota y esquema 9/12 incompatible.
- AUD-NG-204 (CRÍTICO/P0) -> TASK-221/TASK-318: falta de aislamiento por propietario/departamento.
- AUD-NG-205 (ALTO/P1) -> TASK-221/TASK-318: normalizador desconectado e inexistencia de agregador personal.
- AUD-NG-206 (ALTO/P1) -> TASK-227/TASK-316/TASK-045: deduplicación no atómica y clave no persistida.
- Auditoría estática/manual; no se ejecutaron Apps Script, Sheets, navegador, roles reales, concurrencia, correo ni mutaciones persistentes. Dictamen: NO CUMPLE.


## Protección de cambios no guardados (T-UX-17, C1.60)

### Implementación compartida
- `js/ui-common.js` SHA `986938b8a311a41ed4cb3d135b66b6aaea4bed67`, líneas 5371-5430: `window.setupUnsavedChangesProtection(containerIdOrElement, options)`.
- Entrada: ID o elemento contenedor; `options.message` personaliza el texto de advertencia.
- Estado local: booleano `isDirty`; `markDirty` fija true y `markClean` fija false. No existe snapshot de valores iniciales ni comparación de estado.
- Controles: `input, textarea, select`; eventos `input/change`. No incluye contenteditable ni controles personalizados.
- Formularios: `submit/reset` se enlazan al formulario contenedor o a formularios descendientes existentes durante la inicialización; ambos limpian inmediatamente.
- Dinamismo: `MutationObserver(childList/subtree)` vuelve a ejecutar `bindInputs`; no registra submit/reset de subformularios añadidos posteriormente.
- Navegación: cada instancia agrega listener anónimo a `window.beforeunload`; no intercepta explícitamente transiciones SPA.
- API devuelta: `markClean`, `markDirty`, `isDirty`, `resetProtection`. No expone teardown ni desconexión del observer/listener.

### Pruebas y consumidores
- `runUXSuiteTests`, `js/ui-common.js:1869-1875`: UX-03 solo comprueba existencia de la función; no prueba comportamiento.
- Consumidores revisados: `js/api.js`, `js/student.js`, `js/teacher.js`, `js/secretary.js`, `js/accounting.js`; no se localizaron llamadas directas al helper. student.js conserva un beforeunload separado para cargas de archivos.

### Reconciliación
- T-UX-03 es el requisito inicial; T-UX-17 amplía la protección y está marcada [X] en completadas.md.
- AUD-NG-182/TASK-479 ya documenta la falta de snapshot, limpieza prematura, gestión dinámica, teardown y pruebas conductuales. Se revalidó TASK-479 en Pendientes.md y no se crea un duplicado.
- Dictamen T-UX-17: NO CUMPLE. Inspección estática/manual; no se ejecutaron navegador, DOM, guardado asíncrono, eventos cancelables ni suites.


## Componentes compartidos de formularios, tablas y detalle (T-UX-18, C1.61)

### Formularios
- `css/style.css` SHA `f1ff84312ce70949a58eaa099b2aad0ff0a59cb6`: tokens de color globales en líneas 1-34; estilos de controles `select` en 749-809; foco global en 996-1010. No hay clases comunes de campos, etiquetas, controles input/textarea ni errores de validación.
- Consumidores con estilos divergentes: `student-dashboard.html` SHA 6379ea0ed39d71b89747a0280bb925fdf12202c1 (form profile 82-105, p-3); `teacher-dashboard.html` SHA cbb9e6a272a7d8ad33f99727303305d950533e71 (form tareas 219-278, p-3/font-medium); `js/accounting.js` SHA a79ead4a54ad6fdb2f1e9df4775491ff7191a0c7 (form kardex 124-158, p-2/text-xs); `dashboard-recursos-humanos.html` SHA 406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee (form incidencias 190-258, p-2.5); `dashboard-secretaria.html` SHA fa0d8c23aace24a6acab2d4956398a7f5e1309b8 (form eventos 367-423, px-3 py-2/text-sm).
- Dependencias de mejora: `js/ui-common.js` para contrato/helper de campo; `css/style.css` para tokens/estados; consumidores HTML/JS de cada rol. T-UX-19 cubre semántica accesible; TASK-130 ayuda contextual; TASK-307 reglas de negocio de validación; TASK-430 sistema visual general.

### Tablas
- `window.renderPaginatedTable(containerId,data,options)`, `js/ui-common.js:1998-2069`: render local/remoto, `options.renderRow(item,index)`, fila vacía fija; sin API para loading/error/retry ni contrato de ID/acción. Callback remoto solo recibe página/tamaño.
- `window.setupAdvancedTableFilters(containerId,config)`, `js/ui-common.js:2129-2199`: filtros locales y persistencia de filtros guardados. Defectos adicionales ya asignados a AUD-NG-201/AUD-NG-202 y TASK-429.
- `window.renderUIProgressSkeleton`, `js/ui-common.js:5147-5165`; CSS skeleton `603-639`: mecanismo genérico separado, no conectado a estados del paginador.
- `css/style.css:413-436`: solo estilos base de contenedor/encabezados/celdas `.table-ima`.
- TASK-429 conserva el alcance de integración, estados, reintento, paginación, filtros y orden. TASK-486 mantiene snapshots/restauración de listas al navegar.

### Modal compartido de detalle
- `window.renderSharedDetailViewModal(config)`, `js/ui-common.js:5303-5365`: contrato actual `modalId/title/subtitle/badgeText/badgeColor/fields`; no procesa acciones ni callbacks. El comentario menciona acciones por fila, pero no hay implementación.
- Renderiza `title/subtitle/badgeText/badgeColor/fields.label/fields.value/modalId` mediante concatenación y `innerHTML` sin escape/allowlist. Riesgo latente de inyección si recibe valores no confiables.
- Llama `trackModalFocus()` (definida en 88-91), pero no mueve foco al diálogo ni restaura el foco al cerrar por botón/fondo. Cierre por Escape depende del listener global en 92-145.
- No se localizaron consumidores en los 20 módulos JS distintos de ui-common ni en las 13 páginas HTML de panel/entrada revisadas.
- Reconciliación: TASK-493 cubre implementación segura, acciones por registro, integración y pruebas; TASK-482 se limita a salida segura del Omnibox; TASK-486 a snapshot/restauración; T-UX-19 accesibilidad; TASK-484 framework de pruebas UX.

### Pruebas
- `runUXSuiteTests`, `js/ui-common.js:1843-1936`, cubre UX-01..UX-09; no tiene caso de T-UX-18.
- Suites `tests/regression/academic-grading-suite.js` y `tests/regression/modular-dashboard-suite.js` no referencian los componentes revisados.
- Inspección estática/manual; no se ejecutaron navegador/DOM, pruebas de foco, XSS ni validación de estados reales.


## Accesibilidad, teclado y semántica de controles (T-UX-19, C1.62)

### Núcleo compartido
- `js/ui-common.js` SHA `986938b8a311a41ed4cb3d135b66b6aaea4bed67`:
  - `window.trackModalFocus` y listener Escape, líneas 87-143: referencia global única; los defectos de cobertura, pila de modales y restauración ya están en AUD-NG-181/TASK-258.
  - `window.runUXSuiteTests`, líneas 1843-1936: UX-02 solo comprueba existencia de trackModalFocus; no prueba teclado/foco ni conformidad WCAG.
  - `window.auditAndFixAccessibility`, líneas 5240-5299: recorre botones y enlaces role=button, asigna etiquetas heurísticas; no asocia labels/errors, no crea live announcer ni implementa focus trap. La lectura de icon.className.indexOf puede fallar cuando el icono es SVG (SVGAnimatedString). El fallback “Acción de interfaz” no identifica la acción concreta.
  - `window.renderSharedDetailViewModal`, líneas 5303-5365: role=dialog/aria-modal sin aria-labelledby, foco inicial ni confinamiento; su corrección está trazada en TASK-493.
- No se confirmó una invocación automática de auditAndFixAccessibility dentro de ui-common.js; no se certifica que el helper se ejecute en los flujos reales.

