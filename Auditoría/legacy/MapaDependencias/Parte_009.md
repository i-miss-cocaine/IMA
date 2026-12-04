### Contrato de prueba existente
- `js/ui-common.js:1846-1937` -> `window.runUXSuiteTests()`; produce nueve entradas UX-01..UX-09, con `addResult(id,name,success,detail)`, estado binario PASS/FAIL y resumen total/passed/failed/results.
- UX-01 -> `handleSessionExpired`; UX-02 -> `trackModalFocus`; UX-03 -> `setupUnsavedChangesProtection`; UX-04 -> `renderDataFreshnessBadge`; UX-05 -> `normalizeSearchString`; UX-06 -> `openGlobalOmniboxModal`; UX-07 -> `#online-status-badge` o `navigator.onLine`; UX-08 -> `openReportIssueModal`; UX-09 -> `openMobileHamburgerDrawer` y `toggleRoleMenuAccordionSection`.
- UX-01, UX-02, UX-03, UX-04, UX-06, UX-08 y UX-09 solo comprueban existencia de función; UX-05 una entrada fija; UX-07 usa un OR que acepta la propiedad navigator.onLine aunque no exista badge.
- La suite no modela SKIPPED/BLOCKED, no produce cobertura por escenario y no demuestra que los flujos se ejecuten en los paneles.

### Dependencias y componentes relacionados
- `js/ui-common.js:34-57` -> `updateOnlineBadge` y listeners online/offline.
- `js/ui-common.js:88-143` -> `trackModalFocus` y listener Escape (reconciliar AUD-NG-181).
- `js/ui-common.js:2202-2212` -> `normalizeSearchString`.
- `js/ui-common.js:3748-3836` -> `openReportIssueModal` y `submitProblemReportForm`.
- `js/ui-common.js:4937-5082` -> Omnibox (reconciliar TASK-481/TASK-482).
- `js/ui-common.js:5371-5430` -> protección de cambios no guardados (TASK-479).
- `js/ui-common.js:5438-5789` -> badge de frescura (TASK-480).
- `js/ui-common.js:4710-4924` -> navegación por rol (TASK-483).
- `tests/regression/academic-grading-suite.js` SHA 3433b707edd4a2f35c68368a3172932adc2a3b32: suite Node con fs.existsSync/includes; sin pruebas UX.
- `tests/regression/modular-dashboard-suite.js` SHA 0495e1d526a872c33310935a003a83d924d34683: verificaciones de archivos/contratos; sin pruebas UX.
- Dashboards revisados: `dashboard-direccion.html`, `dashboard-recursos-humanos.html`, `dashboard-contabilidad.html`, `student-dashboard.html`, `teacher-dashboard.html`. Cargan ui-common.js, sin invocación explícita encontrada para runUXSuiteTests.
- Módulos revisados: `js/student.js`, `js/teacher.js`, `js/accounting.js`; no contienen referencias directas a runUXSuiteTests ni a los helpers UX indicados.

### Hallazgo y reconciliación
- AUD-NG-187 / TASK-484: hacer que los nueve casos ejecuten flujos conductuales, incorporen fixtures aislados y reporten PASS/FAIL/SKIPPED/BLOCKED; cubrir cinco contextos de panel.
- AUD-NG-009 es la regla general de pruebas funcionales en regresión, no sustituye el trabajo específico UX.
- AUD-NG-162, AUD-NG-181, TASK-479, TASK-480, TASK-481, TASK-482 y TASK-483 conservan sus alcances funcionales y deben convertirse en dependencias de prueba, no duplicarse.
- T-UX-13/T-UX-20, T-UX-14, T-UX-17, T-UX-21, T-UX-22 y T-UX-23 son ampliaciones posteriores a incluir en la matriz de regresión.


## Navegación contextual e historial de vistas (T-UX-11, C1.51)

### Mecanismo compartido
- `js/ui-common.js:281-385` -> `handlePopState` dentro de `setupCommonUI`; procesa estados `dashboard-section`, `hierarchical-nav`, modales y estados de índice, pero no procesa `event.state.view`.
- `js/ui-common.js:4864-4902` -> `VIEW_STATES_CACHE` y `switchActiveView(viewId,pushHistory,stateParams)`; guarda scroll y parámetros del destino dentro del registro de la vista saliente; al restaurar solo lee scrollTop.
- `js/ui-common.js:4904-4917` -> `initNoLoopHistoryManager`; declara listener popstate para `state.view`, pero no se encontró invocación en módulos ni dashboards revisados.
- `switchActiveView` agrega `#viewId` al historial, pero no se encontró resolución inicial de `location.hash`; el ID inexistente termina en return silencioso.

### Navegación por panel
- `js/teacher.js:215-245` -> `window.navigateTo`, estado `dashboard-section`.
- `js/teacher.js:3220-3275` -> `pushNav`, `popNav`, `syncNavWithState`, stack jerárquico.
- `js/teacher.js:5997-6008` -> `history.replaceState` para el estado inicial del Docente.
- `js/student.js` SHA e2888cea60322e49a40b89adadb8010489605dcc: sin referencias a switchActiveView/VIEW_STATES_CACHE/history.pushState/replaceState/popstate.
- `js/accounting.js` SHA a79ead4a54ad6fdb2f1e9df4775491ff7191a0c7: sin referencias a los mecanismos de estado contextual indicados.
- Dashboards revisados: Dirección, RH, Contabilidad, Estudiante, Docente, Secretaría y Coordinación; no se encontró invocación de initNoLoopHistoryManager ni integración general del mecanismo switchActiveView.

### Hallazgos y relaciones
- AUD-NG-188 / TASK-485: inicializar y unificar router/historial; resolver URL directa, atrás/adelante, permisos y rutas inválidas.
- AUD-NG-189 / TASK-486: corregir snapshot y restaurar filtros, búsqueda, orden, página, selección y scroll; integrar stack de Docente.
- AUD-NG-162 mantiene el alcance de expiración; T-UX-13/TASK-483 cubre menú y rutas visibles; T-UX-15 cubre filtros/paginación, no la preservación contextual.


## Paneles de control por rol y departamento (T-UX-12, C1.52)

### Estudiante
- `js/student.js:5-19` -> `consolidateStudentDashboardSummary`; helper declarado sin consumidor.
- El helper cuenta pendientes mediante `!actividad.entregado`; el modelo de actividades procesado por el módulo utiliza `actividad.entrega.estado`. La integración requiere normalizar el contrato y separar tareas de exámenes.
- `student-dashboard.html` -> actividades, progreso, finanzas y guías; no se encontró componente que invoque el consolidado.

### Docente
- `js/teacher.js:117-134` -> `consolidateTeacherDashboardSummary`; helper declarado sin consumidor.
- `teacher-dashboard.html:127-172` -> panel principal de control de entregas con filtros y tabla; no presenta los indicadores calculados por el helper.
- `js/teacher.js` obtiene estudiantes, tareas, exámenes y entregas para reportes, pero no pasa esos datos al helper de resumen.

### Contabilidad
- `js/accounting.js:10-24` -> `consolidateAccountingDashboardSummary`; helper declarado sin consumidor.
- `js/accounting.js:1802-1811` -> `renderResumenModule` es texto estático, sin consulta ni render de indicadores.
- `dashboard-contabilidad.html:90-99` -> contenedor de módulo; no hay KPIs financieros reales en el resumen.
- El helper transforma objeto ausente/campos no numéricos en L 0.00 y cero facturas; debe distinguir no disponible de cero confirmado.

### Dirección
- `dashboard-direccion.html:62-73` -> `pending-approvals-count` inicial en cero y bandeja con texto estático.
- No se encontró consumidor de esos IDs en `js/secretary.js` ni `js/teacher.js`.
- `backend/accounting-service/Code.gs:999-1027` -> existe `getDiscountScholarshipRequests`, pero no está conectado a la bandeja cargada por Dirección.

### Coordinación
- `js/secretary.js:522-570` -> `loadCoordinatorDashboardData` consulta `getCoordinatorOverview`, pero fija el indicador de sílabos en `0 Pendientes` y el mensaje de lista en “Todas las jornalizaciones y sílabos están al día”.
- `backend/academic-service/Code.gs:6200-6224` -> `getCoordinatorOverview` solo devuelve ofertas, asignaciones y horarios; no expone el estado de sílabos/jornalizaciones.
- El contador de docentes, ofertas y vacantes sin asignación sí se calcula desde los datos devueltos; no se extiende el hallazgo a esos indicadores.

### Dashboard dinámico y responsabilidades
- `js/ui-common.js:5819-5863` -> `loadDynamicDashboard` genera tarjetas de módulos; “Acceder” es un span sin enlace/listener.
- `backend/user-service/Code.gs:9254-9293` -> `getUserDynamicDashboardConfig` usa mapa fijo de seis roles y fallback `mod_mis_clases`/`mod_mis_horarios` para roles no incluidos.
- `F8-Task12` (antes TAREA-AD-07) proporciona consola de roles/responsabilidades, pero la configuración devuelta no demuestra integración de módulos dinámicos ni accesos reales para todos los roles.
- T-UX-13/TASK-483 resuelve navegación lateral; no sustituye el destino funcional de cada módulo dinámico.

### Recursos Humanos: contrato de respuesta
- `dashboard-recursos-humanos.html:2360-2415` -> `loadHRDashboardData` espera `resLeaves.data`, `tipoSolicitud`, `userId` y estado `Pendiente`.
- `backend/accounting-service/Code.gs:8578-8606` -> `getVacationRequests` devuelve `solicitudes`, `tipo`, `expedienteId`; la creación registra `PendienteAprobacion`.
- Resultado: contador/lista no procesan la respuesta real y dejan valores iniciales.

### Recursos Humanos: autorización y aislamiento
- `backend/accounting-service/Code.gs:198-205` -> el rol `Empleado` tiene permiso de acción para `getEmployeeRecords` y `getLeaveVacationRequests`.
- `backend/accounting-service/Code.gs:420-432` -> `validateContextualAccess` aplica aislamiento a Estudiante/Alumno, no a Empleado.
- `backend/accounting-service/Code.gs:8152-8189` -> `getEmployeeRecords` solo filtra por IDs opcionales; sin filtros devuelve todos los expedientes.
- `backend/accounting-service/Code.gs:8578-8606` -> `getVacationRequests` solo filtra por expediente/estado opcionales; sin filtro devuelve todas las solicitudes.
- Los endpoints deben resolver titularidad desde `_verifiedUserId`; los parámetros de cliente no prueban identidad.

### Hallazgos y tareas
- AUD-NG-190 / TASK-487 -> integrar resúmenes reales de Estudiante, Docente y Contabilidad; alinear modelos y distinguir cero/no disponible.
- AUD-NG-191 / TASK-488 -> conectar Dirección, obtener pendientes reales de Coordinación y completar mapa/accesos del dashboard dinámico.
- AUD-NG-192 / TASK-489 -> alinear contrato de solicitudes de vacaciones entre RR. HH. y accounting-service.
- AUD-NG-193 / TASK-490 -> aplicar aislamiento por empleado en servidor para expedientes y solicitudes laborales.
- T-UX-16, F8-Task12, T-UX-13, T-UX-20 y TAREA-04 se conservan como dependencias relacionadas, no como sustitutos de las correcciones anteriores.


## Menú lateral por panel/rol y rutas (T-UX-13, C1.53)

### Inicialización compartida: js/ui-common.js
- Blob SHA: `986938b8a311a41ed4cb3d135b66b6aaea4bed67`.
- `toggleRoleMenuAccordionSection(sectionId, containerId)`, líneas 4710-4721: alterna `hidden` en la sección elegida y oculta hermanas; no actualiza atributos ARIA.
- `initRoleNavigationMenu()`, líneas 4723-4755: obtiene `currentUser.rol` de localStorage/sessionStorage; fallback Estudiante. Busca `#btn-desktop-sidebar-toggle` y `#desktop-sidebar-container`, pero no existen en los 11 dashboards revisados. Inserta disparador en `#main-header nav` si existe o en `#main-header .container` como fallback.
- El disparador generado usa `md:hidden`. En ocho dashboards el nav padre usa `hidden md:flex`, por lo que el botón es invisible en móvil por el padre y en escritorio por su propia clase. Coordinación no tiene nav y el fallback lo inserta en el contenedor.
- `openMobileHamburgerDrawer()`, líneas 4757-4890: construye tres grupos estáticos y enlaces idénticos para todos los roles; el rol solo decide el grupo inicial. No consulta permisos ni la configuración dinámica del usuario.
- `DOMContentLoaded`, líneas 4917-4924: invoca el inicializador con demora de 600 ms.

### Dashboards y encabezados
- Dirección: `dashboard-direccion.html`, SHA `fefaa3bf7884288aef563cfb8aaf244e6cea8b7c`, líneas 15-34; nav `hidden md:flex`.
- Recursos Humanos: `dashboard-recursos-humanos.html`, SHA `406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee`, líneas 15-38; nav `hidden md:flex`.
- Contabilidad: `dashboard-contabilidad.html`, SHA `b7653b3bff71829f0f67cf47cb894413c56a444a`, líneas 15-39; nav `hidden md:flex`.
- Estudiante: `student-dashboard.html`, SHA `6379ea0ed39d71b89747a0280bb925fdf12202c1`, encabezado `#main-header`, nav `hidden md:flex`.
- Docente: `teacher-dashboard.html`, SHA `cbb9e6a272a7d8ad33f99727303305d950533e71`, encabezado `#main-header`, nav `hidden md:flex`.
- Secretaría: `dashboard-secretaria.html`, SHA `fa0d8c23aace24a6acab2d4956398a7f5e1309b8`, líneas 15-38; nav `hidden md:flex`.
- Coordinación: `dashboard-coordinacion.html`, SHA `08de8e4eb150ee9f6aad536ca08e8f76f2e0e896`, líneas 16-37; no tiene nav, usa fallback al contenedor.
- Cafetería: `dashboard-cafeteria.html`, SHA `12f8c828dd1f8f2c3be34e14d8c9478944c64d04`, líneas 15-38; nav `hidden md:flex`.
- Tienda: `dashboard-tienda.html`, SHA `60fb5c399b527f7d3a6e764332d8496e17643d5c`, líneas 15-38; nav `hidden md:flex`.
- Developer: `developer-dashboard.html`, SHA `2b69f1bf7ffbbe4902e81de14d6315cedb035a1e`; no carga `js/ui-common.js` ni tiene `#main-header`.
- Dashboard dinámico: `app/html/dashboards/dynamic-dashboard.html`, SHA `765a45e5666c24c430e841cb70c3d71d03cf9074`; carga `ui-common.js`, pero su header no tiene `id="main-header"`.

### Estilos y accesibilidad
- `css/style.css`, SHA `f1ff84312ce70949a58eaa099b2aad0ff0a59cb6`, líneas 175-201: backdrop/transiciones y clases `animate-fade-in-up`/`animate-fade-in-left`; el drawer solicita `animate-fade-in`, clase no definida.
- `css/style.css:1053-1063`: existe regla global `prefers-reduced-motion`; no compensa que el drawer/acordeón no tengan transición efectiva.
- Drawer sin `aria-current` para la ruta activa; acordeones sin `aria-expanded`/`aria-controls`; sin gestión de Escape, foco inicial, foco atrapado/restaurado ni `aria-modal`.
- “Gráficas de Rendimiento” abre modal desde un enlace `javascript:void(0)`; es una acción y debe ser botón.
- Los menús horizontales estáticos de algunos dashboards no sustituyen el sidebar común ni filtran opciones según permisos efectivos.

