  - Personal docente, coordinación, consejería, contabilidad y RR. HH. solo obtiene los registros incluidos en su ámbito y permisos efectivos; manipular grado, sección, departamento o IDs no amplía el alcance.
  - Personal administrativo conserva únicamente el acceso global expresamente autorizado para su función.
  - Noticias fuera de vigencia, retiradas o dirigidas a otra audiencia no aparecen en resultados.
  - Un usuario no puede consultar solicitudes ajenas cambiando parámetros, enviando filtros vacíos o combinando filtros parciales.
  - Una consulta vacía con `filterSeccion` u otro filtro produce el comportamiento definido para esa entidad; nunca devuelve noticias/trámites sin filtrar ni omite silenciosamente un filtro válido.
  - Los filtros de grado/sección/año/estado no se aplican a entidades que carecen de esos campos como si fueran filtros universales; el contrato declara y respeta su ámbito.
  - Pruebas negativas cubren IDs manipulados, filtros ausentes, vacíos, parciales y combinados, roles con distintos ámbitos y sesión inválida/expirada.

### [TASK-482] Renderizar resultados del Omnibox mediante salida segura por contexto
- **Origen del Hallazgo:** AUD-NG-185 en Auditoria.txt (T-UX-06, renderizado de resultados).
- **Archivos Involucrados:** `js/ui-common.js`; revisar el contrato de salida de `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `executeOmniboxSearch`, `handleOmniboxResultClick`, `#omnibox-results-container`, respuesta `searchGlobalOmnibox`, campos title/category/subtitle/icon/type/id y descripciones persistidas en `SolicitudesTramites`.
  1. Eliminar la concatenación de datos no confiables en `innerHTML` y atributos `onclick`.
  2. Construir el resultado con APIs DOM, `textContent` y `addEventListener`; si se conserva una plantilla HTML, aplicar escape específico para cada contexto.
  3. Validar `type` contra una allowlist y transportar el ID como dato, no como código ejecutable.
  4. Tratar también de forma segura la consulta reflejada en el mensaje de cero resultados.
  5. Mantener el estilo, la insignia de coincidencia exacta y el comportamiento de navegación sin introducir interpretación de marcado.
  - Una descripción de trámite que contenga etiquetas HTML, atributos de evento, comillas o secuencias de cierre se muestra como texto inerte.
  - Ningún campo recibido del backend puede crear nodos ejecutables ni modificar atributos/eventos del contenedor.
  - Los identificadores y tipos malformados son rechazados o no generan manejadores ejecutables.
  - La navegación válida continúa funcionando mediante listeners registrados de forma segura.
  - Pruebas de regresión verifican XSS almacenado y manipulación de atributos en título, subtítulo, categoría, icono, tipo, ID y consulta vacía.

### [TASK-483] Completar el menú lateral responsivo y específico por rol en todos los dashboards
- **Origen del Hallazgo:** AUD-NG-186 en Auditoria.txt (T-UX-09; reconciliación con T-UX-13 y T-UX-20). Ampliación de evidencia: AUD-NG-194 (T-UX-13, disparador móvil oculto y estado activo/semántica incompletos).
- **Severidad/Clasificación:** Medio / P2.
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`, dashboards HTML.
- **Dependencias Expuestas:** `initRoleNavigationMenu`, `openMobileHamburgerDrawer`, `toggleRoleMenuAccordionSection`, `#main-header`, navegación desktop, `#desktop-sidebar-container`, `#btn-desktop-sidebar-toggle`, roles institucionales y rutas de dashboards.
  1. Sustituir el drawer genérico por una estructura de navegación derivada de la matriz de roles/rutas autorizadas. Separar enlaces comunes, opciones exclusivas por rol y acciones inmediatas.
  2. Incluir rutas reales para cada dashboard y rol (incluidos Coordinación, Dirección, Secretaría y Desarrollador cuando corresponda); no mostrar secciones completas de otros roles como menú común.
  3. Implementar una navegación desktop real con su contenedor y control de colapso, o eliminar los controles muertos si la arquitectura elegida es otra.
  4. Integrar la navegación móvil en los dashboards que usan encabezados alternativos o layouts dinámicos, sin depender exclusivamente de `#main-header`.
  5. Implementar apertura/cierre y acordeones con transición verificable, cierre por fondo/enlace y respeto a `prefers-reduced-motion`.
  6. Mantener estado accesible con `aria-expanded`, `aria-controls`, foco y navegación por teclado/táctil.
  7. Insertar el disparador móvil en un contenedor visible en el viewport objetivo. No anidar un botón `md:hidden` dentro de un `nav.hidden.md:flex` ni depender de un selector ausente.
  8. Representar las acciones inmediatas (por ejemplo, abrir un modal de gráficas) con controles de acción, no con enlaces `javascript:void(0)`.
  9. Identificar la ruta activa visual y semánticamente (por ejemplo, `aria-current="page"`) y mantener sincronizado el estado de los acordeones.
  - Cada rol solo ve las rutas que le corresponden y dispone de acceso a su dashboard principal.
  - Coordinación, Dirección, Secretaría y Desarrollador no quedan sin su ruta principal en el menú cuando este sea aplicable.
  - El menú desktop existe y su control colapsa/expande el contenedor real; no hay listeners asociados a IDs inexistentes.
  - El drawer se puede abrir, cerrar y recorrer en los dashboards aplicables, incluidos los layouts alternativos definidos en alcance.
  - En cada dashboard móvil aplicable, el disparador es visible y operable; el estilo de su padre no lo oculta y el botón no queda invisible en escritorio por una combinación contradictoria de clases.
  - El panel y los acordeones muestran una transición real; con movimiento reducido, la animación se desactiva sin impedir la interacción.
  - Los controles anuncian su estado expandido/contraído, la ruta activa se anuncia semánticamente y el foco se gestiona al abrir/cerrar.
  - Las acciones inmediatas son botones y las rutas de navegación son enlaces con destinos válidos.
  - Pruebas por rol y viewport verifican rutas visibles, rutas reales, ausencia de opciones ajenas y operación con teclado/táctil.

### [TASK-484] Implementar pruebas conductuales automatizadas para las nueve capacidades UX
- **Origen del Hallazgo:** AUD-NG-187 en Auditoria.txt (T-UX-10, suite UX-01 a UX-09).
- **Severidad/Clasificación:** Alto / P1 (falsa evidencia de cumplimiento y regresiones no detectadas).
- **Archivos Involucrados:** `js/ui-common.js`, `js/student.js`, `js/teacher.js`, `js/accounting.js`, dashboards HTML y `tests/regression/`.
- **Dependencias Expuestas:** `runUXSuiteTests`, `handleSessionExpired`, `trackModalFocus`, `setupUnsavedChangesProtection`, `renderDataFreshnessBadge`, `normalizeSearchString`, Omnibox, eventos `online/offline`, `openReportIssueModal`, `submitProblemReportForm`, `openMobileHamburgerDrawer`, API `fetchApi`, permisos y rutas.
  1. Sustituir las comprobaciones de presencia (`typeof`) por pruebas que invoquen el comportamiento real y verifiquen efectos observables. Mantener los nueve identificadores UX-01 a UX-09 y asociar cada uno con casos reproducibles.
  2. Implementar la suite en el entorno de pruebas existente (por ejemplo, un módulo dedicado bajo `tests/regression/`) con DOM/ventana simulados o navegador aislado, dependencias controladas, datos sintéticos, limpieza de listeners/estado y sin llamadas ni escrituras productivas.
  3. UX-01: probar token ausente, inválido, expirado/revocado y permiso insuficiente; verificar limpieza de sesión, redirección/aviso y que una denegación ordinaria no cierre la sesión. Reutilizar el contrato de AUD-NG-162, sin duplicar su corrección.
  4. UX-02: disparar Escape con cada tipo de modal/overlay cubierto, verificar cierre correcto, foco devuelto al disparador y que no se cierren vistas ajenas. Relacionar AUD-NG-181.
  5. UX-03: modificar/restaurar controles, cancelar navegación, guardar con éxito/fallo, resetear y agregar/eliminar campos dinámicos; comprobar cuándo existe realmente estado dirty. Relacionar TASK-479.
  6. UX-04: probar timestamps válidos, ausentes, futuros e inválidos; estados actualizado/desactualizado/pendiente/error y callback de actualización; una operación fallida no debe renovar la hora. Relacionar TASK-480.
  7. UX-05: probar mayúsculas, tildes, ñ, puntuación, espacios, cadenas vacías/nulas y equivalencia real en filtros/búsqueda; comprobar también que términos distintos no produzcan coincidencias falsas.
  8. UX-06: probar apertura por Ctrl+K/Cmd+K, foco, resultados válidos, sin coincidencias, permiso insuficiente, error de servicio, navegación y payloads malformados. Reutilizar TASK-481/TASK-482 y las ampliaciones T-UX-14.
  9. UX-07: simular eventos offline/online y comprobar el texto/estado visible del indicador y su actualización; no considerar suficiente que `navigator.onLine` exista. Reconciliar T-UX-22.
  10. UX-08: probar validación de campos, envío válido, confirmación de ticket real simulada, error funcional, rechazo de red, reactivación del botón y conservación de datos al fallar. Reconciliar T-UX-23.
  11. UX-09: probar navegación por rol y viewport (escritorio/móvil), enlaces/rutas permitidos, acordeones, apertura/cierre y ausencia de rutas ajenas. Relacionar TASK-483 y T-UX-13/T-UX-20.
  12. Ejecutar los casos sobre fixtures representativos de Estudiante, Docente, Dirección, Recursos Humanos y Contabilidad; incluir diferencias de carga/DOM y scripts entre dashboards.
  13. El reporte debe distinguir `PASS`, `FAIL`, `SKIPPED` y `BLOCKED`, mostrar caso, resultado esperado/obtenido y error; un caso no ejecutado o bloqueado nunca cuenta como aprobado. Documentar un comando reproducible e integrarlo al mecanismo de regresión/CI disponible.
  - Los nueve grupos UX-01 a UX-09 tienen casos conductuales identificables y ejecutables; ninguno se considera aprobado por la sola existencia de una función, archivo o elemento.
  - Cada grupo contiene escenarios positivos, negativos y de límite pertinentes; las aserciones comprueban estado DOM, eventos, navegación, payloads o respuestas esperadas.
  - UX-01 diferencia expiración/revocación de permiso insuficiente y prueba limpieza/redirección/aviso sin expulsión indebida.
  - UX-02 demuestra cierre por Escape y restauración correcta del foco en overlays representativos.
  - UX-03 demuestra dirty/clean real, navegación cancelada y guardado fallido/exitoso.
  - UX-04 demuestra timestamp efectivo y que el fallo de actualización no modifica la frescura.
  - UX-05 demuestra equivalencia de búsqueda y ausencia de falsos positivos.
  - UX-06 prueba éxito, vacío, autorización denegada, error de servicio y navegación sin ejecutar datos arbitrarios.
  - UX-07 demuestra cambios visibles al disparar offline/online, no solo soporte de la propiedad del navegador.
  - UX-08 demuestra validación, confirmación de recepción y recuperación ante fallo sin pérdida de campos.
  - UX-09 demuestra rutas y controles correctos en los cinco contextos/roles y en ambos viewports.
  - Las pruebas utilizan datos sintéticos y mocks controlados; no llaman servicios productivos ni generan tickets, cambios académicos o escrituras reales.
  - El resumen informa por separado aprobadas, fallidas, omitidas y bloqueadas; los errores de configuración/entorno no se convierten en PASS.
  - Existe una instrucción reproducible para ejecutar la suite y evidencia de su ejecución en el flujo de regresión/CI disponible.
  - Las pruebas se limpian tras cada caso y pueden repetirse sin depender del orden ni dejar listeners, timers, DOM o almacenamiento contaminado.
- **Relaciones y límites:** AUD-NG-009 (principio general de pruebas conductuales) es relacionado, pero esta tarea se limita a la suite UX-01..UX-09 de T-UX-10. AUD-NG-162, AUD-NG-181, TASK-479, TASK-480, TASK-481, TASK-482 y TASK-483 mantienen sus causas funcionales propias; TASK-484 debe probarlas y no reemplazarlas ni duplicarlas.

### [TASK-485] Activar un enrutador contextual único con soporte de historial y rutas directas
- **Origen del Hallazgo:** AUD-NG-188 en Auditoria.txt (T-UX-11, navegación contextual).
- **Archivos Involucrados:** `js/ui-common.js`, `js/teacher.js`, dashboards HTML y módulos de navegación relacionados.
- **Dependencias Expuestas:** `switchActiveView`, `initNoLoopHistoryManager`, `handlePopState`, `window.navigateTo`, `pushNav`, `popNav`, `syncNavWithState`, `history.pushState`, `history.replaceState`, `popstate`, URL/hash, sesión y permisos efectivos.
  1. Definir un contrato único de rutas/estados para vistas, secciones de dashboard, navegación jerárquica y overlays; evitar gestores paralelos que no procesen los mismos tipos de estado.
  2. Garantizar que el consumidor de estados `{view, params}` se inicialice una sola vez antes de aceptar navegación. Actualmente `initNoLoopHistoryManager` está definido, pero no se encontró una invocación en los módulos y páginas inspeccionados.
  3. Resolver la ruta inicial desde URL/hash al cargar o recargar, además de procesar `popstate`; no depender de que el usuario haya llegado desde otra vista.
  4. Validar rutas contra un registro de vistas existentes y contra el rol/permisos efectivos. Una ruta inexistente o no autorizada debe mostrar una salida comprensible y no dejar la interfaz en estado ambiguo.
  5. Unificar o integrar explícitamente la navegación propia de `js/teacher.js` (`navigateTo`, `pushNav`, `popNav`, `syncNavWithState`) con el contrato compartido, sin romper el historial de modales ni crear ciclos de pushState/popstate.
  6. Integrar las páginas de Dirección, RH, Contabilidad, Estudiante, Docente y los demás dashboards cubiertos por el contrato.
  7. Reutilizar la diferenciación entre sesión vencida/revocada y permiso insuficiente de AUD-NG-162; la navegación no debe confirmar ni simular una operación guardada ante expiración.
  - La inicialización del gestor es explícita, idempotente y ocurre en todos los dashboards que lo requieren.
  - Abrir una vista y pulsar atrás/adelante restaura la vista correcta; no se ignoran los estados `view` ni se producen bucles de historial.
  - Una URL directa con ruta/hash válido abre la vista correspondiente tras carga y recarga, sin navegación previa.
  - Un hash/ruta inexistente o no autorizado produce una vista de error/retorno controlado; nunca un retorno silencioso que mantenga contenido incorrecto.
  - Los estados de modal, sección, vista y navegación jerárquica no se pisan ni cierran vistas ajenas.
  - Los paneles de Estudiante, Docente, Dirección, RH y Contabilidad usan el contrato común o un adaptador documentado que garantiza el mismo comportamiento.
  - Una sesión expirada durante una operación no muestra confirmación de guardado; los errores de permiso conservan la sesión válida.
  - Pruebas reproducibles cubren carga directa, recarga, atrás/adelante, ruta inválida, acceso denegado, sesión vencida y coexistencia con modales.
- **Relaciones y límites:** AUD-NG-162 cubre el contrato de expiración; T-UX-13/TASK-483 cubren menú/rutas visibles por rol. TASK-485 se limita al enrutamiento y ciclo de vida del historial, sin duplicar esas correcciones.

### [TASK-486] Preservar y restaurar el estado real de listas y vistas de detalle al navegar
- **Origen del Hallazgo:** AUD-NG-189 en Auditoria.txt (T-UX-11, conservación de contexto).
- **Archivos Involucrados:** `js/ui-common.js`, `js/teacher.js`, `js/student.js`, `js/accounting.js` y dashboards HTML.
- **Dependencias Expuestas:** `VIEW_STATES_CACHE`, `switchActiveView`, `stateParams`, `history.state`, filtros, búsqueda, ordenamiento, paginación, selección, scroll, vistas de detalle y `navStack`.
  1. Capturar el estado de la vista que se abandona (filtros, consulta, orden, página, pestaña, selección y scroll cuando aplique) antes de cambiar de destino.
  2. Corregir el contrato de `switchActiveView`: actualmente asigna al caché de la vista saliente el `stateParams` recibido para el destino y, al volver, solo restaura scroll; no consume `cached.params`.
