# Backlog consolidado — Estudiante

**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: TASK-193 | Fuentes: Pendientes.md ; pendientes/Estudiante/Pendientes.md -->

> **Ciclo 3:** requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` aplicable a cada tarea de este backlog. Los estados vigentes se actualizan conforme a la implementación y verificación; la evidencia histórica se conserva.
### [ ] [TASK-193] Portal OPAC de consulta y autoservicio para estudiantes y docentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.10) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Experiencia de usuario estudiantil, fomento de la lectura escolar y autoservicio digital)
- **Archivos Involucrados:**
  - `dashboard-estudiante.html`
  - `dashboard-profesor.html`
  - `js/student.js`
  - `js/teacher.js`
  - `backend/accounting-service/Code.gs` (`getLibraryBooks`, `getLibraryLoans`, `reserveLibraryBook`)
- **Dependencias Expuestas:** `getLibraryBooks`, `getLibraryLoans`, `reserveLibraryBook`, `F20-Task01`
- **Descripción del Alcance:**
  Los estudiantes y profesores no disponen de una vista amigable donde buscar libros en el catálogo escolar, verificar en qué estantería se encuentran físicamente, consultar la fecha límite de sus préstamos activos o solicitar la reserva de un libro prestado.
  Requerimientos Funcionales Detallados:
  1. Buscador bibliográfico escolar (OPAC):
     - Buscador intuitivo con filtros por título, autor, materia y disponibilidad.
     - Tarjetas de libros con portada, descripción, número de ejemplares disponibles y ubicación en la biblioteca.
  2. Panel personal de préstamos del usuario:
     - Listado de libros que el estudiante tiene actualmente en su poder con la fecha de devolución prevista y semáforo de vencimiento (verde: a tiempo, amarillo: vence hoy, rojo: atrasado).
     - Botón de solicitar renovación si las reglas lo permiten.
     - Botón de reservar si el libro no tiene ejemplares disponibles en estantería.
- **Criterios de Aceptación:**
  - Los alumnos y docentes pueden buscar y localizar obras en el catálogo desde su portal personal.
  - Cada usuario visualiza únicamente sus propios préstamos y fechas de entrega.
  - La interfaz se adapta limpiamente a dispositivos móviles y computadoras.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10034-10075; clave TASK-255; asignación única: Estudiante -->

---

<!-- ID: TASK-258 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-02.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-19.md ; Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-258] [F28-T05] [P1] Sistema Integral de Accesibilidad Visual, Foco Universal y Navegación por Teclado (WCAG 2.2 AA/AAA)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-181; ampliación de TASK-258. No crear TASK-479 para este mismo alcance.
- **Severidad:** Alto.
- **Objetivo:** garantizar que cualquier modal/drawer se cierre correctamente y restaure el foco sin romper overlays anidados.
- **Acción ejecutable:** sustituir la lista fija de IDs por un contrato genérico de overlays; cerrar solo el modal superior al pulsar Escape; mantener una pila de activadores; aplicar focus trap y devolver foco al activador visible; registrar listeners una sola vez y retirarlos al desmontar componentes.
- **Archivos/módulos afectados:** js/ui-common.js y consumidores/plantillas HTML de modales y drawers.
- **Dependencias y riesgos:** AUD-NG-169 para accesibilidad general; evitar cerrar todos los overlays o enfocar elementos dentro de padres ocultos.
- **Alcance:** ciclo de vida de modal/drawer, foco y teclado.
- **Criterios de aceptación:** todos los overlays declarados se cierran con Escape; en anidamiento se cierra solo el superior; foco permanece dentro del diálogo y vuelve al activador correcto; listeners no se duplican; pruebas DOM cubren overlays con/sin role, clase modal y data-modal.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas automatizadas de teclado, foco, anidamiento y desmontaje.
- **Hallazgo de origen:** AUD-NG-210 (ALTO/P1); parte de AUD-NG-211 (ALTO/P1).
- **Severidad:** Alta. **Objetivo:** permitir el uso de flujos principales mediante teclado y tecnologías de asistencia, con foco visible, orden lógico y controles con nombres accesibles.
- **Acción ejecutable:** hacer que menús se abran y cierren por teclado y actualicen `aria-expanded`; incorporar skip links funcionales; impedir que el foco quede oculto bajo cabeceras fijas; verificar contraste de foco en temas y estados; completar preferencias `prefers-contrast: more` y movimiento reducido; ampliar auditoría de nombres accesibles a controles/enlaces/SVG; sustituir nombres genéricos por etiquetas específicas; asociar labels, ayudas y errores; crear live announcer persistente; completar foco inicial, confinamiento y retorno de foco en diálogos.
- **Archivos/módulos:** `index.html`, `student-dashboard.html`, `teacher-dashboard.html`, demás vistas de panel; `css/style.css`; `js/ui-common.js` (`auditAndFixAccessibility`, `trackModalFocus`, diálogos y anuncios); componentes de menú y formularios.
- **Dependencias/riesgos:** TASK-492 para contrato de campos; TASK-493 para modal compartido; TASK-130 para ayudas; AUD-NG-169 para barreras en paneles académicos; AUD-NG-181 para Escape/restauración de foco. Riesgo de regresiones de navegación y accesibilidad parcial por revisar solo controles nativos.
- **Alcance:** navegación, foco, semántica y preferencias transversales; no duplicar las tareas especializadas de campos, modal o ayudas.
- **Criterios de aceptación:** flujos principales completables con Tab/Shift+Tab/Enter/Escape; menús operables por teclado con estado ARIA actualizado; skip link visible al enfocarse y funcional; foco nunca oculto por cabecera; nombres accesibles específicos para controles e iconos; labels/errores relacionados semánticamente; live announcements operativos; diálogos con foco inicial, confinamiento y retorno; preferencias de contraste/movimiento respetadas; revisión WCAG 2.2 AA con evidencias por vista y rol.
- **Prioridad:** P1. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe documenta menús hover-only, skip link ausente en vistas revisadas, semántica incompleta y helper que no cubre SVG/nombres/diálogos de forma suficiente.
- **Tipo:** Optimización Funcional y Cumplimiento Normativo.
- **Componentes Afectados:**
  - `js/ui-common.js` (`auditAndFixAccessibility`, trampeo de foco en modales)
  - Hojas de estilos y clases utilitarias de Tailwind
  - Componentes de formularios, modales, tablas y barras de navegación
- **Subcapacidades Relacionadas:** A01, A02, A03, A04, A05.
- **Estado de Partida:** Implementada parcialmente (Reglas dinámicas operativas, pero faltan indicadores de foco reforzados, atajos globales y estándares estrictos WCAG 2.2).
- **Dependencias:** [F28-T01], estructura del DOM, modales y diálogos interactivos.
- **Problema Detectado y Riesgos:**
  Aunque existen auditorías automáticas de atributos ARIA, los anillos de foco predeterminados del navegador resultan insuficientes en pantallas con luz solar intensa o para usuarios con debilidad visual. Asimismo, usuarios que navegan exclusivamente mediante teclado o tecnologías de asistencia sufren fatiga al carecer de atajos globales, o experimentan pérdidas de foco detrás de modales y encabezados pegajosos (*sticky headers*).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Sistema Visual de Foco de Alto Contraste (Cumplimiento WCAG 2.2 Criterio 2.4.11 y 2.4.13):*
     - Establecer indicador de foco visible de alto contraste universal: anillo de foco reforzado (`outline: 3px solid #2563eb; outline-offset: 2px; box-shadow: 0 0 0 4px rgba(37,99,235,0.25)` o clases Tailwind `focus-visible:ring-4 focus-visible:ring-blue-600 focus-visible:ring-offset-2`).
     - *Foco no oculto:* Garantizar mediante CSS (`scroll-margin-top: 5rem`) que ningún control enfocado quede tapado u oculto detrás de la barra superior fija (*header*) o drawers flotantes.
     - Diferenciación visual estricta entre el estado de foco (`focus`), estado activo (`active`) y estado seleccionado/marcado (`selected`/`checked`).
     - El indicador de foco debe mantener un ratio de contraste mínimo de 3:1 respecto a los colores de fondo adyacentes tanto en tema claro como en tema oscuro.
  2. *Navegación por Teclado y Atajos Globales No Invasivos:*
     - Implementar atajos de teclado estandarizados documentados en la plataforma:
       - `Alt + M`: Abrir / alternar menú lateral de navegación.
       - `Alt + S`: Abrir buscador global / omnibox de la institución.
       - `Alt + H`: Ir al inicio / dashboard principal del rol activo.
       - `Alt + A`: Abrir panel de ayuda de accesibilidad y listado de atajos.
       - `Escape`: Cerrar cualquier ventana modal, drawer o menú desplegable activo, retornando el foco exactamente al elemento interactivo que lo originó.
     - *Protección contra colisiones:* Los atajos deben deshabilitarse automáticamente cuando el usuario esté escribiendo dentro de campos de entrada de texto (`<input>`, `<textarea>`, `<select>` o `contenteditable`).
     - Evitar colisionar con atajos nativos del navegador o sistemas operativos (no usar combinaciones destructivas con `Ctrl`).
  3. *Trampeo y Enfoque Seguro en Ventanas Modales:*
     - Al abrir un modal, desplazar inmediatamente el foco al primer elemento interactivo o título con `tabindex="-1"`.
     - Confinar el tabulador dentro del modal abierto evitando que el usuario navegue por elementos del fondo inactivo.
  4. *Regiones ARIA Vivas y Anuncios Dinámicos:*
     - Disponer de un contenedor persistente accesible en el DOM: `<div id="aria-live-announcer" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>`.
     - Emitir mensajes textuales claros cuando ocurran cambios de estado dinámicos (ej. "Borrador guardado", "3 operaciones sincronizadas", "Buscando resultados...", "Error en el campo fecha").
  5. *Modo de Alto Contraste y Respeto de Preferencias del Sistema:*
     - Soportar consultas de medios `@media (prefers-contrast: more)` y `@media (prefers-reduced-motion: reduce)`.
     - Si el usuario prefiere movimiento reducido, desactivar automáticamente animaciones de transición, desvanecimientos y desplazamientos suaves.
- **Criterios de Aceptación:**
  - [ ] Todos los controles interactivos (botones, enlaces, inputs, selects, pestañas) presentan un indicador de foco claramente visible al navegar con la tecla Tab.
  - [ ] El elemento enfocado nunca queda oculto detrás de barras pegajosas fijas.
  - [ ] Los atajos de teclado (`Alt+M`, `Alt+S`, `Escape`) funcionan predeciblemente sin interferir con la digitación regular de textos.
  - [ ] Los modales confinan el foco correctamente y devuelven el foco al cerrarse.
  - [ ] Las operaciones críticas pueden completarse íntegramente utilizando exclusivamente el teclado y lectores de pantalla (NVDA/JAWS/VoiceOver).
- **Estado:** [ ] Pendiente
- **Ampliación de evidencia C1.44 / T-UX-02 (2026-11-05):** **AUD-NG-181** documenta que el manejador Escape de `js/ui-common.js:87-143` cierra solo los IDs incluidos en la lista fija o elementos que coincidan con `[role="dialog"]`, `.modal` o `[data-modal]`; no detecta todos los overlays `.fixed.inset-0`. Casos confirmados fuera de ambos selectores: `index.html:391` (`news-detail-modal`, abierto por `js/index-ui.js:868-895`), `dashboard-direccion.html:421` (`modal-role-responsibility-config`, abierto por `js/secretary.js:462-465`) y `dashboard-direccion.html:442` (`modal-academic-analytics`, abierto por `js/secretary.js:808-813`). Escape no cierra esos diálogos; el visor de noticias conserva además `document.body.style.overflow='hidden'` hasta su cierre propio. La restauración depende de una única variable global `lastActiveElementBeforeModal`; solo hay seis puntos de captura en ui-common.js (157, 1630, 4938, 5315, 5469 y 5618), mientras otros abridores como openDocumentReader (2628), openContextualHelpModal (3086), openReportIssueModal (3748), openMyTicketsModal (3889), openAdminTicketsModal (4074), openAnalyticsChartModal (4604) y openMobileHamburgerDrawer (aprox. 4755) no capturan el activador. El listener oculta simultáneamente todos los diálogos detectados, sin pila/topmost; en modales anidados puede enfocar un activador que queda dentro de un contenedor también oculto. Además, setupCommonUI registra el listener dentro de su función (92) y se ejecuta automáticamente en ui-common.js:3490, pero vuelve a invocarse desde js/index-ui.js:11 y desde los inicializadores DOMContentLoaded de teacher-dashboard.html:1469 y student-dashboard.html:401; no hay guard de registro único, por lo que se acumulan manejadores keydown en esas páginas. runUXSuiteTests (1861-1867) solo comprueba que trackModalFocus exista, no simula Escape ni valida cierre/restauración y puede producir un falso PASS. **Reconciliar con TASK-258**, que ya exige Escape universal, retorno exacto del foco, confinamiento de foco y navegación por teclado; no duplicar el alcance de accesibilidad general de AUD-NG-169.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12229-12258; clave TASK-330; asignación única: Estudiante -->

---

<!-- ID: TASK-330 | Fuentes: Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-330] [P1] Orientación automática de primera visita y aprendizaje progresivo por función
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Onboarding contextual y adopción progresiva)
- **Componentes Afectados:**
  - `js/ui-common.js` (`startInteractiveGuide`, `checkAndTriggerOnboardingGuide`)
  - Dashboards: `teacher-dashboard.html`, `student-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-08, F38-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-08, F38-11) y Matriz CAR-F38-08, CAR-F38-11.
- **Problema Detectado y Riesgos:**
  Las guías interactivas actuales solo se inician si el usuario abre manualmente el modal de soporte y presiona "Iniciar Guía Paso a Paso". Nuevos docentes o estudiantes que ingresan por primera vez no son orientados de forma proactiva, derivando en desorientación y consultas repetitivas a soporte.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y presentación progresiva no invasiva:*
     - Al cargar un módulo o panel por primera vez, consultar el estado de aprendizaje en el servidor; si la guía está en estado `Pendiente`, desplegar el tour paso a paso de forma discreta en la esquina inferior.
