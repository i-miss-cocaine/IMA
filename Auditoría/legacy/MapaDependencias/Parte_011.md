### CSS
- `css/style.css` SHA `f1ff84312ce70949a58eaa099b2aad0ff0a59cb6`, líneas 970-1050: existe estilo .skip-link, :focus-visible de 3 px, objetivos móviles de 44 px para un subconjunto de controles, estilos para [aria-live], media prefers-contrast:high y prefers-reduced-motion:reduce.
- No se encontró scroll-margin en la hoja; no se garantiza que el foco quede fuera de la cabecera fija.
- La regla de contraste usa `high`, no el valor `more` solicitado en TASK-258. No hay mediciones de contraste por tema ni pruebas con los colores reales.
- Los estilos [aria-live] no crean por sí mismos el contenedor persistente aria-live-announcer exigido por TASK-258.

### Vistas representativas y consumidores
- `index.html` SHA `cd742047cdc4948259dd721119429b04f78330ca`, líneas 25-60: Cursos/Contenido dependen de group-hover; aria-expanded permanece false en el marcado y no se observa apertura por foco. No hay skip link antes del header en el inicio del body.
- `student-dashboard.html` SHA `6379ea0ed39d71b89747a0280bb925fdf12202c1`, líneas 25-105: mismo menú dependiente de hover; botón close-profile-modal contiene SVG sin nombre accesible; labels del perfil no usan for ni envuelven los controles.
- `teacher-dashboard.html` SHA `cbb9e6a272a7d8ad33f99727303305d950533e71`, líneas 25-60 y 219-278: menú equivalente dependiente de hover; formularios representativos no acreditan asociación label/control uniforme.
- `dashboard-recursos-humanos.html` SHA `406bedbae5a5bb3b5c03e4ea7aaa95ed68aea8ee`, líneas 185-230: varios controles de incidencia comienzan sin label visible asociado y dependen de placeholder/tipo; los labels de controles hermanos no usan for.
- `dashboard-secretaria.html` SHA `fa0d8c23aace24a6acab2d4956398a7f5e1309b8`: consultado como vista departamental adicional; no se ejecutó el flujo en navegador.

### Reconciliación
- AUD-NG-210 y AUD-NG-211 son hallazgos de T-UX-19.
- TASK-258 es la tarea correctiva transversal pendiente para foco, teclado, modales, ARIA live y preferencias de contraste/movimiento.
- AUD-NG-181 ya cubre Escape/restauración de foco; AUD-NG-169 cubre accesibilidad funcional de paneles académicos.
- TASK-492 cubre campos y coordina asociación semántica; TASK-493 cubre el modal de detalle; TASK-130 cubre ayudas/descripciones; TASK-484 cubre pruebas conductuales UX-01..UX-09.
- No crear una tarea nueva ni duplicar esos alcances. T-UX-19 no se considera satisfecha mientras TASK-258 y las dependencias pertinentes sigan sin evidencia de aceptación.

### Límites de verificación
- Inspección estática/manual de archivos y fragmentos citados.
- No se ejecutaron navegador/DOM, Tab/Shift+Tab, lectores de pantalla, pruebas de contraste, zoom ni pruebas de formularios/errores en ejecución.
- La cobertura de páginas fue representativa, no exhaustiva.

## Adaptación móvil y overlays responsivos (T-UX-20, C1.63)
- Especificación: T-UX-20 exige paneles sin superposiciones/desbordamientos críticos, menú lateral táctil y tablas con datos/acciones accesibles.
- js/ui-common.js (SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67):
  - initRoleNavigationMenu (4723-4755) inserta el botón móvil dentro del primer #main-header nav si existe. En nav.hidden.md:flex el disparador queda oculto por el padre en móvil; AUD-NG-194/TASK-483 ya lo cubren.
  - openMobileHamburgerDrawer (4760-4890) crea un overlay fixed/inset con panel w-80 y overflow-y-auto; no se establece un max-width relativo al viewport estrecho.
  - El inicializador se ejecuta diferido desde DOMContentLoaded (4917-4921).
- css/style.css (SHA f1ff84312ce70949a58eaa099b2aad0ff0a59cb6):
  - .table-ima-container (413-436) ofrece scroll horizontal; no existe transformación compartida a tarjetas. TASK-429 ya lo exige.
  - .mobile-bottom-nav (443-459) es fixed, aparece en <=767px y tiene z-index:2100.
  - body usa overflow-x:hidden (67-78), lo que puede ocultar un desbordamiento en vez de resolver su causa.
  - La regla de 44px (1013-1021) solo alcanza botones, a.btn, input button/submit y select; no todos los enlaces/controles.
- Modales:
  - index.html SHA cd742047cdc4948259dd721119429b04f78330ca: profile-modal z-[70] (217-260); mobile-bottom-nav (301-324); news-detail-modal max-h-[90vh] y scroll interno (391-425).
  - student-dashboard.html SHA 6379ea0ed39d71b89747a0280bb925fdf12202c1: profile-modal z-[60] (74-115), voucher-modal z-[70] (240-275), submission-modal z-[60] con max-h-[90vh]/overflow-y-auto (281-310), mobile-bottom-nav (327+).
  - La capa 2100 de la barra inferior supera los z-index 60/70/80 de varios diálogos. Los formularios profile/voucher no tienen límite de altura ni scroll interno; submission/news sí implementan un patrón de contención.
- Calendario: js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746 (1220-1249) solo persiste filtros de categorías; js/secretary.js SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c (590-642) abre y envía un modal de evento. La revisión estática no acredita una interfaz calendario responsiva de extremo a extremo.
- Hallazgos nuevos: AUD-NG-212 (barra inferior por encima de modales) y AUD-NG-213 (modales largos sin max-height/scroll interno). TASK-494 cubre capas, scroll interno y pruebas en viewports; no duplica TASK-483/429/492/493/258/484.
- Límite: revisión estática/manual; no se ejecutaron pruebas reales de navegador, viewport, orientación, táctiles, stacking o scroll.

## Frescura de datos y estados de sincronización (T-UX-21, C1.64)
- T-UX-21 amplía T-UX-04 y queda cubierta por AUD-NG-183/TASK-480, que continúa pendiente.
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: renderDataFreshnessBadge abre en 5438 y cierra hasta 5789; las funciones openUserManagementAdministrationModal (5468) y openSecurityAndComplianceDashboardModal (5617) quedan anidadas en su cuerpo.
- El timestamp falsy se sustituye por la hora actual; fechas inválidas/futuras no se validan. El botón manual aparece aunque no haya callback; el callback trata solo success===false como fallo y puede aceptar undefined, usando la hora actual si no entrega timestamp. No se implementan claramente los cuatro estados ni timeout/exception robustos.
- Búsqueda estática de referencias: 15 archivos JS y 12 vistas HTML representativas; no se encontraron invocaciones externas del badge. Dirección (dashboard-direccion.html 188-198) y Secretaría (dashboard-secretaria.html 330-331) dependen de helpers globales que no se registran hasta invocar el badge.
- UX-04 (ui-common.js 1879-1885) es una comprobación nominal typeof, no una prueba conductual.
- No se crea tarea duplicada: TASK-480 ya cubre todas las correcciones y pruebas adicionales. No se modifica Pendientes.md.
- Verificación estática únicamente; no se ejecutaron navegador/DOM, red, Apps Script, sincronización real ni suites automatizadas.

## Indicador de conectividad y estado de servicios (T-UX-22, C1.65)
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: setupCommonUI (5+) crea/actualiza #online-status-badge en eventos online/offline (35-61); auto-inicialización (3490-3494). navigator.onLine true produce “Conexión Estable”; false produce “Sin Conexión (Modo Local)”. La primera afirmación excede lo que mide la API; la segunda debe diferenciar conectividad de capacidad offline real.
- El evento online dispara syncOfflineQueue, pero no confirma la sincronización ni prueba disponibilidad del backend.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: checkMicroserviceHealth (207-237) ejecuta ping por servicio; checkAllMicroservicesHealth (245-252) solo enumera USER/ACADEMIC/TASK/EXAM. El badge no consume estos resultados.
- UX-07 (ui-common.js 1902-1907) aprueba si existe el elemento O navigator.onLine es booleano; no simula eventos ni comprueba texto/estado. AUD-NG-187/TASK-484 ya cubre las pruebas conductuales.
- AUD-NG-144 cubre la integridad y cobertura del health check; TASK-484 pruebas; TASK-494 capas de overlays. Se crea AUD-NG-214/TASK-495 solo para semántica y separación de estados, sin duplicar.
- La presencia de usuario no se deriva de conectividad; no se encontró señal de presencia en el indicador. No mostrarla sin heartbeat/sesión verificable.
- Inspección estática; no se ejecutaron navegador, eventos reales ni health checks.

## Flujo de reportes y tickets de soporte (T-UX-23, C1.66)
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: initProblemReportingUI (3583+) crea el acceso global y los modales; openReportIssueModal abre form-report-issue; submitProblemReportForm (3768+) valida descripción/resultado esperado con trim y mínimo 20 caracteres y llama fetchApi('USER','submitProblemTicket',payload).
- El payload de envío no incluye sessionToken/authToken/token.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9, fetchApi 39-58 solo agrega requesterUserId/requesterRole; no transmite credencial de sesión.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: validateRolePermission 1253-1294 llama getUserVerifiedRole y exige token antes de autorizar submitProblemTicket/getProblemTickets/replyProblemTicket; sin token, doPost rechaza antes de persistir.
- submitProblemTicket (400-468) tiene validación mínima y append a TicketsReporteProblemas/HistorialMensajesTickets, pero el flujo frontend no alcanza el handler por falta de token.
- AUD-NG-001 cubre propagación del token; AUD-NG-128 cubre identidad verificada/IDOR de tickets; TASK-484 cubre pruebas conductuales UX-08. No crear duplicados.
- UX-08 actual (ui-common.js 1912-1915) solo comprueba existencia de openReportIssueModal, no envío/persistencia.
- Inspección estática; no se ejecutaron navegador, Apps Script, HTTP ni escrituras productivas.

## Jerarquía de acciones y estados visuales (T-UX-24, C1.67)
- css/style.css SHA f1ff84312ce70949a58eaa099b2aad0ff0a59cb6 declara tokens semánticos primary/success/warning/danger/info y variantes .btn-ima-primary/cancel/danger/ghost (2-25, 284-348), pero el inventario de 12 vistas encuentra uso de btn-ima-* solo en student-dashboard.html y teacher-dashboard.html. Las otras vistas emplean clases Tailwind locales en botones equivalentes.
- No se encontraron clases compartidas alert/status/loading/empty; ui-common.js mezcla alert(), Swal.fire() y HTML/Tailwind ad hoc.
- Los estados de tickets no son homogéneos: renderMyTicketsList 3918-3923 y renderAdminTicketsUI 4121-4126 dan distinto tratamiento a “Información recibida” y “Se necesita información”.
- TASK-430 ya cubre el sistema visual general; se amplía con AUD-NG-215/T-UX-24. TASK-492 conserva estados de campos; TASK-493 modales de detalle; TASK-494 overlays; TASK-495 conectividad. No se crea una tarea duplicada.
- Inspección estática; no se ejecutaron capturas/navegador ni pruebas de contraste.

## Preferencias personales y personalización controlada (T-UX-25, C1.68)
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: loadUserSettingsInModal (1674-1700) carga solo notificaciones; renderRoleSettingsInModal (2214+) crea controles hardcodeados por rol sin persistencia; saveDashboardSettingsModal (2439-2498) guarda solo categorías/canal/frecuencia. No existe reset individual ni guardado de tema/layout/idioma/formato.
- El tab de identidad visual propone una paleta global sujeta a Dirección; no es preferencia individual.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: getUserSettings/saveUserSettings (7649-7735) persisten únicamente PreferenciasNotificacion; uiTheme se devuelve por defecto y no se lee/escribe. ROLE_PERMISSIONS (920-990) restringe get/save settings a Administrador/Desarrollador/Director, pese a que el modal ofrece la pestaña personal a otros roles.
- fetchApi no adjunta token (AUD-NG-001), por lo que el flujo de carga/guardado falla antes de llegar al handler hasta resolver esa dependencia.
- AUD-NG-202/TASK-429 ya cubre vistas guardadas de tablas con localStorage no aislado y configuración incompleta. TASK-422 cubre preferencias personales/herencia/reset; se amplía con AUD-NG-216. TASK-430 cubre identidad visual general.
- Inspección estática; no se ejecutaron sesiones multirol, persistencia en Sheets ni restauración entre dispositivos.

## Revalidación de actividad reciente contextual (T-UX-26, C1.69)
- El informe AUDITORIA_COMPLETADAS_T-UX-26.md ya existía; se revalida sin crear duplicados.
- js/ui-common.js mantiene SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67, igual al del informe histórico. recordRecentActivity/getRecentActivity conservan una clave localStorage global sin authUserId/institucionId; getRecentActivity filtra por role/GLOBAL y exceptúa ADMIN/DIRECCION.
- renderContextualRecentActivity sigue insertando title/description con innerHTML; pasa targetId a switchActiveView, pero switchActiveView (4864-4902) no lo consume.
- AUD-NG-173 sigue pendiente. TASK-067 cubre aislamiento multiusuario; TASK-221 es la fuente de verdad para pendientes accionables. No crear tarea nueva.
- Revalidación estática; no se ejecutaron pruebas runtime.

## Revalidación de rendimiento percibido (T-UX-27, C1.70)
- js/ui-common.js y js/api.js conservan los mismos SHAs del informe histórico. renderUIProgressSkeleton permanece definido en ui-common.js:5147 sin consumidores; no hay métricas generales de operaciones UI.
- fetchApi mantiene timeout fijo 60 s e ignora options.timeout; no existe deduplicación concurrente general. PersistenceManager proporciona caché opcional, no coalescencia de peticiones en vuelo. Omnibox aplica debounce 300 ms.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683 no cubre T-UX-27.
- TASK-252 telemetría UI, TASK-429 skeleton/deduplicación segura y AUD-NG-007 timeout siguen pendientes. No crear duplicados.


## Revalidación de navegación y retorno entre vistas (C1.71)
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67:
  - handlePopState (281-385) procesa tipos específicos de estado, pero no {view,params}.
  - VIEW_STATES_CACHE/switchActiveView (4864-4902) guarda params del destino dentro de la vista saliente; solo restaura scrollTop y no consume cached.params.
  - initNoLoopHistoryManager (4904-4917) está definido, pero la evidencia histórica y los SHA sin cambios no acreditan inicialización ni resolución de hash directo.
  - Un viewId inexistente provoca retorno silencioso.
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746: pushNav/popNav limpian studentSearchInput; navStack/history.state no conservan snapshot explícito de búsqueda/filtros/orden/página/selección/scroll. El nivel Alumnos incorpora data.students a data y luego al estado de historial.
- student.js, accounting.js, secretary.js y los siete dashboards cotejados mantienen los SHA de T-UX-11; la navegación común no muestra integración nueva.
- Dependencias: AUD-NG-188/TASK-485 (router e historial), AUD-NG-189/TASK-486 (snapshot/restauración), TASK-429/T-UX-15 (estado de filtros/paginación), TASK-493 (detalle), AUD-NG-173 (targetId). No crear tareas duplicadas.
- La revisión es estática; no se ejecutaron pruebas de navegador, recarga, eventos reales ni sesiones multiusuario.


