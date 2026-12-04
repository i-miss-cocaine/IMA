- **Dependencias Expuestas:** `openGlobalOmniboxModal`, `closeGlobalOmniboxModal`, `executeOmniboxSearch`, `handleOmniboxResultClick`, listener global `keydown`, `fetchApi`, `searchGlobalOmnibox`, tipos `student_file`, `user`, `news`, `request`, rutas de dashboards/módulos y contenedor `#omnibox-results-container`.
  1. Mantener Ctrl+K/Cmd+K sin interceptar escritura ni atajos legítimos cuando el foco esté en input, textarea, select, elementos contenteditable, composición IME u otro contexto editable. Evitar aperturas repetidas por key-repeat y no cancelar eventos ajenos al Omnibox.
  2. Definir un mapa explícito y validado de tipo de resultado a destino real. Los tipos `news` y `request` deben abrir el registro correcto por su identificador y contexto; no basta con cerrar el modal y mostrar un toast. El tipo `user` no debe tratarse automáticamente como expediente estudiantil si su naturaleza/destino es distinto.
  3. Mantener la navegación segura para resultados válidos y rechazar tipos o destinos desconocidos sin presentar una navegación ficticia. Reutilizar la salida segura y la validación de datos exigidas por TASK-482.
  4. Aplicar una estrategia global de relevancia y límites por entidad antes del corte final. Los expedientes no deben ocupar todos los primeros 20 lugares e impedir que usuarios, noticias o trámites pertinentes aparezcan; preservar coincidencias exactas y criterios de orden definidos.
  5. Evitar que una respuesta de una consulta anterior sobrescriba los resultados de una consulta más reciente. Usar cancelación o identificador de solicitud/consulta y actualizar el DOM únicamente con la respuesta vigente.
  6. Si `fetchApi` no existe, falla la configuración o la solicitud no puede iniciarse, sustituir el indicador de carga por un estado de error recuperable y liberar el estado de espera. No dejar el Omnibox indefinidamente en “Buscando resultados”.
  7. Incorporar pruebas conductuales reproducibles para atajos en campos editables, navegación de cada tipo, orden y límite multi-entidad, respuestas fuera de orden, ausencia de `fetchApi`, error de red y recuperación. Reconciliar con TASK-484 para no duplicar el framework general de pruebas UX.
  - Ctrl+K/Cmd+K abre el Omnibox desde contextos no editables y no roba la escritura ni interrumpe composición/edición dentro de controles.
  - Cada tipo de resultado permitido abre el módulo y registro correctos; noticias y trámites no se limitan a un mensaje informativo.
  - Los tipos no reconocidos no ejecutan navegación arbitraria ni anuncian éxito.
  - Una búsqueda multi-entidad relevante conserva representación de las entidades autorizadas; el límite global no excluye sistemáticamente categorías por el volumen de expedientes.
  - Al escribir consultas consecutivas, solo la respuesta correspondiente a la última consulta modifica los resultados visibles.
  - La ausencia de `fetchApi`, un fallo de red o una respuesta inválida producen un estado visible de error y permiten volver a intentar.
  - Los casos positivos, negativos y de concurrencia quedan cubiertos por pruebas conductuales; los casos no ejecutados no cuentan como aprobados.
- **Relaciones y límites:** TASK-481 resuelve autorización/alcance de datos; TASK-482 resuelve XSS y salida segura; TASK-484 define pruebas conductuales UX-01..UX-09. TASK-491 cubre navegación y resiliencia del consumidor Omnibox sin duplicar esos alcances.

### [TASK-492] [T-UX-18 / AUD-NG-208] [P2] Normalizar los campos y estados visuales de formularios compartidos
- **Origen del Hallazgo:** Auditoria.txt (AUD-NG-208), auditoría T-UX-18, C1.61.
- **Severidad/Clasificación:** Medio / P2 (inconsistencia visual y funcional entre formularios equivalentes).
  - `js/ui-common.js` (contrato/helper compartido de campo, si corresponde).
  - `css/style.css` (tokens y estilos comunes de campo/estado).
  - Formularios consumidores en `student-dashboard.html`, `teacher-dashboard.html`, `js/accounting.js`, `dashboard-recursos-humanos.html`, `dashboard-secretaria.html` y demás vistas equivalentes que se identifiquen en el inventario.
- **Dependencias Expuestas:** tokens CSS institucionales; controles HTML `label/input/select/textarea`; atributos `required/disabled/readonly`; estados de validación; T-UX-19 (semántica accesible); TASK-130 (ayudas contextuales); TASK-307 (reglas de validación de negocio); TASK-430 (sistema de diseño institucional).
  1. Definir un contrato común de presentación para etiquetas, controles y mensajes de validación de campos, sin trasladar al frontend reglas de negocio que pertenecen al backend.
  2. Unificar estados visuales default, focus, required/optional, disabled/readonly, invalid/error y valid/success para input, select y textarea, respetando el tipo nativo y la validación HTML.
  3. Proporcionar un patrón consistente para texto de ayuda y mensajes de error; no sustituir etiquetas por placeholders ni duplicar el catálogo de ayudas de TASK-130.
  4. Migrar formularios equivalentes de los paneles principales a las clases/contrato común y retirar divergencias locales solo cuando no alteren la lógica ni el diseño funcional del módulo.
  5. Coordinar las asociaciones label/control y error/control con los requisitos semánticos de T-UX-19, sin considerar el estilo visual como sustituto de accesibilidad.
  6. Mantener compatibilidad con temas institucionales y diseño responsivo.
  - Campos equivalentes en Estudiante, Docente, Contabilidad, RR. HH. y Secretaría comparten las mismas reglas de espaciado, tipografía, bordes y estados.
  - Los estados inválido/error y válido/éxito son distinguibles y consistentes; el mensaje no depende de alertas improvisadas ni de placeholders.
  - Campos requeridos, opcionales, deshabilitados y solo lectura se diferencian de forma uniforme sin cambiar sus reglas de negocio.
  - La validación HTML existente sigue funcionando y los errores de backend se presentan con el patrón común.
  - Las pruebas reproducibles cubren input/select/textarea, required, disabled, readonly, invalid, mensajes, teclado y viewports representativos.
  - Las pruebas no modifican datos productivos ni debilitan las validaciones del backend.
- **Relaciones y límites:** TASK-130 cubre ayudas permanentes y descripciones; TASK-307 cubre motor/reglas de validación de formularios institucionales; TASK-430 cubre sistema visual general; T-UX-19 cubre etiquetas y asociación semántica. TASK-492 se limita al contrato visual/funcional compartido de campos en los formularios generales; no duplica esas tareas.

### [TASK-493] [T-UX-18 / AUD-NG-209] [P1] Completar e integrar de forma segura el modal compartido de detalle
- **Origen del Hallazgo:** Auditoria.txt (AUD-NG-209), auditoría T-UX-18, C1.61.
- **Severidad/Clasificación:** Alto / P1 (componente de detalle incompleto y riesgo de inyección al renderizar datos no confiables).
  - `js/ui-common.js` (`renderSharedDetailViewModal`, `trackModalFocus` y consumidores de vistas de detalle).
  - `css/style.css` (estados visuales del modal compartido cuando corresponda).
  - Vistas/listados consumidores y `tests/regression/`.
- **Dependencias Expuestas:** `window.renderSharedDetailViewModal(config)`; `window.trackModalFocus`; `modalId/title/subtitle/badgeText/badgeColor/fields`; callbacks de acciones; identificador estable del registro; modal `role=dialog`; navegación y contexto de listas; T-UX-19; TASK-482; TASK-484; TASK-486.
  1. Definir y documentar un contrato de configuración validado que incluya los campos de detalle y una colección explícita de acciones permitidas, con etiqueta, estado y callback que reciba el ID/dato del registro correcto.
  2. Reemplazar la concatenación de valores de configuración no confiables en `innerHTML` y handlers inline por construcción DOM segura (`textContent`, atributos controlados y `addEventListener`) o escape específico y probado por contexto. Validar `modalId` y restringir colores/variantes a una allowlist.
  3. No ejecutar IDs, títulos, valores, colores ni datos del backend como código/atributos; las operaciones sensibles deben seguir verificando autorización en servidor.
  4. Implementar cierre coherente por botón, fondo y Escape, foco inicial/retorno del foco y ciclo de vida sin listeners duplicados. Coordinar la semántica completa de teclado/diálogo con T-UX-19.
  5. Integrar el componente en flujos reales de detalle de al menos dos módulos con datos sintéticos y acciones ligadas a IDs estables; coordinar el snapshot/restauración de la lista con TASK-486.
  6. Incorporar estados de contenido vacío y error cuando la consulta de detalle sea parte del contrato del consumidor; no presentar un detalle vacío como registro válido.
  - Títulos, subtítulos, etiquetas y valores que contengan HTML, comillas, atributos de evento o secuencias de cierre se muestran como texto inerte.
  - Valores de `badgeColor` y `modalId` no pueden alterar clases, atributos ni handlers fuera de las opciones permitidas.
  - Cada acción recibe el identificador del registro que originó el modal; dos registros abiertos sucesivamente no comparten accidentalmente callbacks ni IDs.
  - El modal abre, cierra por botón/fondo/Escape y devuelve el foco al disparador; no acumula listeners ni deja overlays activos.
  - Al navegar desde un listado a detalle y regresar, la restauración del estado se delega al contrato de TASK-486 sin sobrescribir filtros/página de la vista saliente.
  - Pruebas de regresión reproducibles cubren payloads malformados, XSS, acciones con IDs diferentes, doble apertura, cierre y foco. Usan DOM/fixtures controlados y no mutan datos productivos.
- **Relaciones y límites:** TASK-482 cubre salida segura del Omnibox; TASK-486 cubre snapshots/restauración de listas; T-UX-19 cubre accesibilidad general; TASK-484 cubre el framework de pruebas UX. TASK-493 se limita al modal compartido de detalle y su integración; no duplica esos alcances.

### [TASK-494] [T-UX-20 / AUD-NG-212 / AUD-NG-213] [P2] Normalizar la adaptación responsiva y la jerarquía de capas de modales y overlays móviles
- **Origen del Hallazgo:** Auditoría de T-UX-20, C1.63; Auditoria.txt (AUD-NG-212 y AUD-NG-213).
- **Severidad/Clasificación:** Medio / P2 (controles de diálogos parcialmente cubiertos por navegación fija y contenido de formularios que puede exceder el viewport).
  - css/style.css (jerarquía z-index, barra inferior móvil y reglas compartidas de overlays).
  - js/ui-common.js (ciclo de apertura/cierre de overlays y coordinación de capas, si corresponde).
  - index.html, student-dashboard.html y demás vistas que contengan modales extensos.
  - tests/regression/ (pruebas reproducibles de viewport y stacking).
- **Dependencias Expuestas:** .mobile-bottom-nav; profile-modal; voucher-modal; submission-modal; news-detail-modal; overlays fixed/inset; z-index; max-height; overflow-y; safe-area-inset; TASK-258 (foco y accesibilidad); TASK-483 (drawer); TASK-493 (modal compartido de detalle); TASK-484 (pruebas UX).
  1. Definir una jerarquía común y verificable entre navegación fija inferior, drawer y diálogos. Mientras un modal esté abierto, la barra inferior no debe quedar visualmente por encima del overlay ni interceptar los clics/taps de sus controles; ocultarla/inertizarla o situar el diálogo en una capa superior mediante un contrato consistente.
  2. Adaptar los modales con formularios largos (incluidos los de perfil y comprobantes) al alto útil del viewport móvil. Aplicar altura máxima apropiada, desplazamiento vertical dentro del contenido del diálogo y mantener accesibles el título, cierre y acciones principales.
  3. Evitar que el desplazamiento del documento de fondo sustituya al desplazamiento interno del modal. Considerar áreas seguras del dispositivo y cambios de viewport/orientación sin dejar controles detrás de barras fijas.
  4. Aplicar las reglas a las vistas que usan los modales compartidos y los modales declarados directamente en HTML, sin alterar los contratos funcionales, validaciones o permisos de cada módulo.
  5. Coordinar la gestión de foco y cierre con TASK-258/TASK-493; esta tarea se limita a dimensiones, scroll, capas y operabilidad responsiva, no sustituye la accesibilidad semántica ni la seguridad del modal compartido.
  6. Añadir pruebas de regresión aisladas con fixtures sintéticos para stacking, apertura/cierre, scroll interno y visibilidad de acciones en viewports móviles y orientación horizontal.
  - Ninguna barra inferior, drawer u otro control flotante cubre ni intercepta acciones de un modal abierto.
  - Los modales extensos permanecen dentro del viewport útil y permiten recorrer todo su contenido sin que el botón de guardar/cancelar o el control de cierre quede inaccesible.
  - El scroll se produce dentro del contenido del modal y no deja el fondo desplazándose de forma independiente.
  - No hay desbordamiento horizontal crítico ni recorte vertical de contenido en viewports representativos de 320x568, 360x640 y 390x844, tanto en retrato como en paisaje.
  - La jerarquía de capas se conserva al abrir overlays anidados y al cerrar el superior; no quedan barras o overlays huérfanos.
  - Las pruebas verifican el estado DOM/estilos y la interacción táctil/teclado con datos sintéticos, sin escrituras productivas.
  - Las pruebas distinguen PASS, FAIL, SKIPPED y BLOCKED; un viewport no ejecutado no se cuenta como aprobado.
- **Relaciones y límites:** TASK-483 cubre el menú/drawer por rol; TASK-429 cubre tablas y modo móvil; TASK-492 cubre campos; TASK-493 cubre seguridad, acciones e integración del modal compartido de detalle; TASK-258 cubre foco y accesibilidad; TASK-484 cubre pruebas UX-01..09. TASK-494 se limita a la adaptación física/visual y jerarquía de capas de modales/overlays móviles, sin duplicar esas tareas.

### [TASK-495] [AUD-NG-214] [P2] Separar el estado de conectividad del dispositivo, disponibilidad de servicios y presencia de usuario
- **Origen del Hallazgo:** Auditoría de T-UX-22, C1.65; ampliación de UX-07 en AUD-NG-187/TASK-484.
- **Severidad/Clasificación:** Medio (el indicador presenta conectividad de red como estabilidad general del servicio).
  - js/ui-common.js (updateOnlineBadge y #online-status-badge).
  - js/api.js (consumo del resultado de health checks verificados, coordinado con AUD-NG-144).
  - Vistas que cargan ui-common.js y contextos donde se muestre el indicador.
  - tests/regression/ (integración con UX-07 de TASK-484).
- **Dependencias Expuestas:** navigator.onLine; eventos window online/offline; window.updateOnlineBadge; window.checkMicroserviceHealth; window.checkAllMicroservicesHealth; SERVICE_REGISTRY; AUD-NG-144 (health checks reales de servicios); TASK-484 (pruebas UX-01..09); #online-status-badge.
  1. Diferenciar explícitamente conectividad del navegador/dispositivo de disponibilidad real de Internet y de cada servicio backend. navigator.onLine y los eventos online/offline solo representan el estado de red que expone el navegador; no deben presentarse por sí solos como prueba de que USER/ACADEMIC/TASK/EXAM u otros servicios responden.
  2. Cambiar etiquetas ambiguas como “Conexión Estable” por estados que describan exactamente lo medido (por ejemplo, “Red disponible” / “Sin conexión de red”). Mantener la disponibilidad del backend como una dimensión independiente.
  3. Consumir únicamente resultados reales de health check autenticado para mostrar disponibilidad/degradación/indisponibilidad de servicios. Si no hay medición, mostrar “Estado del servicio no verificado” o equivalente; nunca inferir disponibilidad desde navigator.onLine ni desde fallback/success simulado. La cobertura completa de microservicios se delega a AUD-NG-144, sin duplicarla.
  4. Diferenciar estado local de conectividad de estados de cola (pendiente/en proceso/sincronizado/error). No afirmar “Modo Local” como capacidad operativa completa si el contexto no garantiza que las operaciones offline estén habilitadas y preservadas.
