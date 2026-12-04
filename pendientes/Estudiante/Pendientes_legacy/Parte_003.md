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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10176-10220; clave TASK-258; asignación única: Estudiante -->

---

<!-- ID: TASK-426 | Fuentes: Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-426] [F28-T06] [P2] Sistema de Preferencias Individuales de Visualización y Personalización de Accesibilidad
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** Optimización Funcional y Personalización.
- **Componentes Afectados:**
  - `js/ui-common.js` (gestor de temas y preferencias de accesibilidad)
  - `dashboard-*.html` (modal/panel de ajustes de accesibilidad)
  - Backend `user-service` (persistencia de preferencias en perfil de usuario)
- **Subcapacidades Relacionadas:** A01, A04, A05, P01.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias:** [F28-T05], perfil de usuario y almacenamiento local.
- **Problema Detectado y Riesgos:**
  Actualmente, las configuraciones visuales (como modo oscuro) se almacenan de manera local y básica. No existe un panel integral donde usuarios con diversas capacidades visuales o cognitivas puedan ajustar de forma persistente y personalizada la visualización del sistema a sus necesidades específicas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Panel Integral de Accesibilidad y Preferencias Visuales:*
     - Incorporar selector accesible en la barra superior o menú de usuario para configurar:
       - *Tamaño de Fuente Relativo:* Normal (100%), Grande (115%), Muy Grande (130%) aplicado mediante clases dinámicas sobre la raíz `html` sin romper las cuadrículas ni truncar textos.
       - *Contraste de Interfaz:* Estándar, Alto Contraste (bordes reforzados y fondos de máxima distinción), o Escala de Grises.
       - *Reducción de Movimiento:* Forzar desactivación de animaciones.
       - *Densidad de Información:* Compacta (para secretaría y contabilidad con tablas densas) o Cómoda/Espaciada (para lectura relajada o dispositivos táctiles).
       - *Tema Visual:* Claro, Oscuro, o Sincronizado con el Sistema Operativo.
       - *Tipografía de Fácil Lectura:* Opción para activar tipografía con mayor espaciado o apta para dislexia (ej. OpenDyslexic / Atkinson Hyperlegible).
  2. *Persistencia y Sincronización Multi-Dispositivo:*
     - Almacenar las preferencias en `localStorage` para aplicación instantánea durante el arranque del shell.
     - Sincronizar automáticamente las preferencias con el backend (`user-service` en la hoja `UsuariosConfiguracion`) cuando haya conexión, permitiendo que un docente o alumno mantenga su configuración visual al cambiar de equipo.
  3. *Restablecimiento y Aislamiento:*
     - Disponer de botón "Restablecer valores predeterminados".
     - Las preferencias de un usuario no deben afectar la sesión de otros usuarios en el mismo equipo.
- **Criterios de Aceptación:**
  - [ ] Las preferencias se aplican en tiempo real al modificarse en el panel sin requerir recarga completa de la página.
  - [ ] El escalado de fuentes no trunca textos ni solapa botones en ningún dashboard.
  - [ ] Las preferencias se conservan entre sesiones y se sincronizan en la nube para el usuario autenticado.
- **Estado:** [ ] Pendiente
