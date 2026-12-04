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

---
---
### [TASK-257] [F28-T04] [P1] Gestión Inteligente de Almacenamiento Local, Cuotas y Conservación de Datos Pendientes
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

---
---
### [TASK-258] [F28-T05] [P1] Sistema Integral de Accesibilidad Visual, Foco Universal y Navegación por Teclado (WCAG 2.2 AA/AAA)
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

---
---
### [TASK-259] BACKLOG DE DESARROLLO ESTRUCTURADO Y CONVERGENCIA TÉCNICA INTEGRAL
**Proyecto:** Plataforma Integral de Gestión Educativa · Fase 29
**Área:** Migración de datos, interoperabilidad, integridad histórica, conciliación, transición operativa y retiro de sistemas anteriores.
**Estrategia de Ejecución:** Conservación y ampliación de capacidades funcionales existentes (`createSystemBackup`/`restoreSystemBackup` con protección de notas en `academic-service`, `validateImportPreview` y `importDataWithColumnMapping` en `accounting-service`, compatibilidad oficial SACE, lectura batch en `developer-service`). Corrección prioritaria de las brechas críticas de aislamiento criptográfico, correspondencia de identidades, saldos iniciales, rollback con delta post-corte, y activación segura de cuentas migradas.
**Organización:** 28 tareas organizadas en 6 bloques temáticos, ordenadas estrictamente por secuencia de ejecución y agrupadas por prioridad consolidada (P0: 14 tareas críticas, P1: 11 tareas de alta prioridad, P2: 3 tareas de media prioridad).

---
---
### [TASK-260] BLOQUE 1. IDENTIDAD, INTEGRIDAD Y CONSERVACIÓN DE INFORMACIÓN

---
### [TASK-261] [F29-Task03] [P1] Motor Declarativo de Mapeo, Transformación y Homologación de Datos
- **Orden de Ejecución:** 3
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `applyDataTransformations`)
  - Catálogos de configuración institucional en `backend/developer-service/Code.gs`
  - Hoja: `PerfilesMapeoMigracion`, `HomologacionCatalogos`
- **Subcapacidades Relacionadas:** F29-03, F29-16.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task02].
- **Problema Detectado y Riesgos:**
  El mapeo actual permite relacionar columnas de origen con campos de destino, pero carece de un sistema completo de transformación de datos y homologación de catálogos, dificultando importar información de sistemas con formatos de fecha, monedas, nomenclaturas y escalas diferentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Perfiles de importación declarativos y versionados:*
     - Definir y guardar perfiles reutilizables por sistema de origen y tipo de entidad.
     - Versionar perfiles para rastrear con qué reglas se ejecutó cada migración histórica.
  2. *Transformaciones configurables de datos:*
     - Fechas y horas (conversión automática entre `DD/MM/YYYY`, `YYYY-MM-DD`, marcas epoch).
     - Monedas y números (separadores de miles/decimales en Lempiras `HNL` y Dólares `USD`).
     - Normalización de texto (nombres, apellidos, limpieza de espacios dobles, mayúsculas/minúsculas).
     - Teléfonos (formato +504), correos electrónicos, estados, valores booleanos y tratamiento de nulos/vacíos.
     - Separación de un campo en varios (ej. nombre completo a primer nombre, segundo nombre, apellidos) y combinación de campos.
  3. *Tablas de homologación de catálogos:*
     - Homologar nomenclaturas de grados, secciones, modalidades, carreras, asignaturas, períodos, tipos de matrícula y estados académicos mediante tablas administrables en hoja `HomologacionCatalogos`.
  4. *Trazabilidad de transformación:*
     - Almacenar el valor original y el valor transformado para fines de auditoría.
     - Vista previa interactiva del resultado transformado antes de confirmar la importación.
  5. *Interoperabilidad con plantillas SACE y formatos estándar:*
     - Completar compatibilidad SACE para importación y exportación bidireccional.
     - Compatibilidad con CSV, Excel (XLSX) y estructuras JSON.
- **Criterios de Aceptación:**
  - [ ] Se importan fechas en diferentes formatos sin alterar su valor cronológico real.
  - [ ] Los importes monetarios en Lempiras se interpretan con exactitud independientemente de separadores.
  - [ ] Nombres equivalentes de asignaturas y grados se homologan mediante catálogos sin alterar código.
  - [ ] Las transformaciones conservan el dato original y el transformado.
  - [ ] Un perfil guardado puede reutilizarse en sucesivas importaciones.
  - [ ] La vista previa muestra el resultado final exacto de las transformaciones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-262] [F29-Task07] [P1] Migración e Integridad Criptográfica de Documentos y Archivos Institucionales
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`verifyAndMigrateDriveDocumentsBatch`)
  - Google Drive API / Carpetas de almacenamiento institucional
  - Hojas: `DocumentosEscolaresEmitidos`, `ExpedientesAlumnos`
- **Subcapacidades Relacionadas:** F29-08, F29-21.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04].
- **Problema Detectado y Riesgos:**
  Los documentos institucionales se relacionan mediante URLs de Google Drive. Si las carpetas se reorganizan, los enlaces web se rompen. Asimismo, no existe una verificación criptográfica de que los archivos trasladados conservan su contenido íntegro sin alteraciones o corrupciones.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Identificador inmutable y metadatos:*
     - Almacenar el `driveFileId` persistente en lugar de enlaces web temporales.
