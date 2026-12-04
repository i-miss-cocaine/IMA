- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)

---

<!-- ID: T-UX-04 | Fuentes: completadas.md -->
### [ ] [T-UX-04] Indicador e Badge de Frescura de Datos Sincronizados con Trigger Manual
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Vistas de lista y datos dinámicos.
- **Descripción del Alcance:**
  1. `window.renderDataFreshnessBadge(containerId, lastSyncTimestamp)` muestra frescura de datos.
- **Criterios de Aceptación:**
  - Badge visible notificando tiempo transcurrido desde la última sincronización.
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)

---

<!-- ID: T-UX-05 | Fuentes: completadas.md -->
### [ ] [T-UX-05] Normalización Diacrítica Insensible a Tildes para Búsquedas y Filtros
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Búsquedas y filtros en frontend.
- **Descripción del Alcance:**
  1. `window.normalizeSearchString(str)` elimina marcas diacríticas usando NFD regex.
- **Criterios de Aceptación:**
  - Búsqueda "matematica" coincide con "Matemáticas".
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)

---

<!-- ID: T-UX-06 | Fuentes: completadas.md -->
### [ ] [T-UX-06] Omnibox Unificado Multi-Entidad con Atajo Global `Ctrl + K`
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#modal-global-omnibox`, `searchGlobalOmnibox`.
- **Descripción del Alcance:**
  1. Búsqueda omnibox atajo `Ctrl + K` / `Cmd + K`.
  2. Búsqueda multi-entidad con validación RBAC en servidor.
- **Criterios de Aceptación:**
  - Apertura rápida y filtrado seguro de registros.
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)

---

<!-- ID: T-UX-07 | Fuentes: completadas.md -->
### [ ] [T-UX-07] Indicador Discreto de Estado de Conexión En Línea / Offline
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `#online-status-badge`.
- **Descripción del Alcance:**
  1. Indicador discreto de estado en línea `#online-status-badge`.
- **Criterios de Aceptación:**
  - Badge discreto en esquina inferior izquierda sin tapar contenido principal.
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)

---

<!-- ID: T-UX-08 | Fuentes: completadas.md -->
### [ ] [T-UX-08] Botón y Flujo Discreto de Reporte de Problemas Técnicos
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#btn-global-report-issue`, `#modal-report-issue`.
- **Descripción del Alcance:**
  1. Botón flotante discreto e interactivo para reporte de problemas.
- **Criterios de Aceptación:**
  - Formulario discreto con validación y confirmación al usuario.
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)

---

<!-- ID: T-UX-09 | Fuentes: completadas.md -->
### [ ] [T-UX-09] Menú Lateral Responsivo Específico por Rol con Colapso Móvil Suave
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Dependencias Expuestas:** Paneles laterales de navegación.
- **Descripción del Alcance:**
  1. Menú lateral específico por rol con colapso responsivo móvil.
- **Criterios de Aceptación:**
  - Navegación fluida en escritorio y dispositivos táctiles.
- **Estado:** Pendiente
- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)

---

<!-- ID: T-UX-10 | Fuentes: completadas.md -->
### [ ] [T-UX-10] Completar la verificación funcional y automatizar las pruebas de experiencia de usuario
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `js/student.js`, `js/teacher.js`, `js/accounting.js`
- **Dependencias Expuestas:** Navegación global, paneles de control, búsqueda omnibox, menús laterales, notificaciones, formularios, protección de cambios no guardados, estado de conexión, reporte de problemas y estilos compartidos.
- **Descripción del Alcance:**
  1. Crear una matriz de pruebas automatizadas para las nueve subcapacidades identificadas como UX-01 a UX-09.
  2. Ampliar las pruebas para incluir los flujos funcionales completos, no solo la presencia de controles o la apertura de ventanas.
  3. Verificar que los componentes compartidos funcionen en los paneles reales de estudiantes, docentes, dirección, recursos humanos y contabilidad.
  4. Incorporar pruebas de regresión para navegación, permisos, búsqueda, notificaciones, formularios, estados de conexión y accesibilidad.
  5. Diferenciar resultados correctos, fallidos, no ejecutados y bloqueados.
- **Criterios de Aceptación:**
  - Las nueve subcapacidades originales tienen casos de prueba identificables.
  - La búsqueda global se prueba con resultados válidos, búsquedas sin coincidencias, permisos insuficientes y errores de servicio.
  - El menú lateral se prueba en escritorio, móvil y distintos roles.
  - El centro de notificaciones se prueba con avisos leídos, no leídos, destinos inaccesibles y errores de carga.
  - El reporte de problemas se prueba desde la apertura del formulario hasta la confirmación real de recepción.
  - La protección de cambios no guardados se prueba al navegar, cerrar ventanas y abandonar formularios.
- **Estado:** Pendiente

---

<!-- ID: T-UX-13 | Fuentes: completadas.md -->
### [ ] [T-UX-13] Completar el menú lateral específico de cada panel
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Dependencias Expuestas:** Menú lateral de sección, encabezados institucionales y paneles de control.
- **Descripción del Alcance:**
  1. Organizar en un menú lateral las opciones de navegación propias de cada panel.
  2. Mantener separados los elementos comunes y las opciones exclusivas de cada rol.
  3. Diferenciar las opciones de navegación de las acciones inmediatas.
  4. Identificar visualmente la sección activa.
  5. Permitir contraer y expandir el menú en escritorio cuando corresponda.
  6. Proporcionar una presentación móvil adecuada.
- **Criterios de Aceptación:**
  - Las opciones de cada panel están inventariadas y vinculadas a rutas reales.
  - Las opciones específicas aparecen únicamente en los contextos autorizados.
  - La sección activa se identifica visualmente y mediante un estado accesible.
  - El menú se puede utilizar con teclado y controles táctiles.
  - En móvil, puede abrirse y cerrarse sin bloquear el contenido.
- **Estado:** Pendiente

---

<!-- ID: T-UX-14 | Fuentes: completadas.md -->
### [ ] [T-UX-14] Completar la búsqueda global y optimizar sus resultados
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Omnibox, modal de búsqueda global, normalizador de texto y servicio de búsqueda global.
- **Descripción del Alcance:**
  1. Mantener los atajos "Ctrl+K" y "Cmd+K", respetando los contextos en los que no deban interceptarse.
  2. Buscar en los tipos de registros que el usuario esté autorizado a consultar.
  3. Normalizar mayúsculas, minúsculas y diacríticos de manera coherente.
  4. Identificar el tipo de entidad y el contexto de cada resultado.
  5. Permitir navegar directamente al registro correcto.
  6. Gestionar consultas vacías, sin coincidencias y con caracteres especiales.
- **Criterios de Aceptación:**
  - Los atajos funcionan en los sistemas y navegadores compatibles.
  - El foco se coloca en el campo de búsqueda al abrir el omnibox.
  - Las búsquedas equivalentes con y sin tildes devuelven coincidencias pertinentes.
  - Se prueban nombres, identificadores, términos parciales y resultados ambiguos.
- **Estado:** Pendiente

---

<!-- ID: T-UX-18 | Fuentes: completadas.md -->
### [ ] [T-UX-18] Completar los componentes compartidos de formularios, tablas y vistas de detalle
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 7 & 8)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Formularios, tablas, listas, ventanas de detalle, mensajes de estado y estilos compartidos.
- **Descripción del Alcance:**
  1. Normalizar los estados visuales y funcionales de formularios.
  2. Mantener coherencia entre etiquetas, validaciones y mensajes de error.
  3. Unificar los estados de carga, éxito, error y ausencia de datos.
  4. Mantener un comportamiento consistente de tablas y acciones por fila.
- **Criterios de Aceptación:**
  - Los formularios equivalentes presentan etiquetas, validaciones y mensajes coherentes.
  - Las tablas muestran correctamente carga, resultados vacíos y errores.
  - Las acciones por fila operan sobre el registro correcto.
- **Estado:** Pendiente

---

<!-- ID: T-UX-19 | Fuentes: completadas.md -->
### [ ] [T-UX-19] Verificar la accesibilidad y corregir las barreras detectadas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 15)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Hojas de estilos, menús, formularios, tablas, modales, omnibox, notificaciones y botones con iconos.
- **Descripción del Alcance:**
  1. Evaluar las interfaces conforme a WCAG 2.2 nivel AA.
  2. Comprobar navegación por teclado, foco visible y orden lógico.
  3. Proporcionar nombres accesibles para controles e iconos.
  4. Asegurar que los formularios asocien correctamente etiquetas y errores.
- **Criterios de Aceptación:**
  - Los flujos principales pueden completarse sin ratón.
  - El foco es visible y sigue un orden lógico.
  - Los iconos funcionales tienen nombres accesibles.
- **Estado:** Pendiente

---

<!-- ID: T-UX-20 | Fuentes: completadas.md -->
### [ ] [T-UX-20] Completar la adaptación móvil y el comportamiento responsivo
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 16)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Paneles, encabezados, menús laterales, formularios, tablas, calendarios, modales y controles flotantes.
- **Descripción del Alcance:**
  1. Adaptar la distribución de cada panel al espacio disponible.
  2. Mantener accesibles las acciones principales.
  3. Permitir abrir y cerrar el menú lateral.
  4. Evitar desbordamientos y controles superpuestos.
- **Criterios de Aceptación:**
  - Los paneles se visualizan sin superposiciones ni desbordamientos críticos.
  - El menú lateral es operable con controles táctiles.
  - Las tablas mantienen accesibles sus datos y acciones importantes.
- **Estado:** Pendiente

---

<!-- ID: T-UX-21 | Fuentes: completadas.md -->
### [ ] [T-UX-21] Completar el indicador de frescura de datos y los estados de sincronización
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `window.renderDataFreshnessBadge`, listas, paneles y operaciones de actualización de datos.
- **Descripción del Alcance:**
  1. Mostrar la última actualización efectiva cuando el dato esté disponible.
  2. Diferenciar datos actualizados, desactualizados, pendientes y con error de sincronización.
  3. Proporcionar una acción de actualización manual cuando sea aplicable.
  4. Actualizar el indicador después de una sincronización confirmada.
- **Criterios de Aceptación:**
  - La fecha y hora mostradas corresponden a una actualización efectiva.
  - Una actualización fallida no renueva la marca de tiempo.
- **Estado:** Pendiente

---

<!-- ID: T-UX-22 | Fuentes: completadas.md -->
### [ ] [T-UX-22] Corregir el significado y el comportamiento del indicador de estado en línea
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 18)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `#online-status-badge` y la lógica de conectividad utilizada por la interfaz.
- **Descripción del Alcance:**
  1. Diferenciar conectividad del dispositivo, disponibilidad del servicio y presencia de un usuario cuando corresponda.
  2. Mostrar el estado únicamente con el significado que pueda verificarse.
  3. Presentar el indicador de forma discreta.
- **Criterios de Aceptación:**
  - Los estados representan hechos comprobables.
  - Se prueba la pérdida y recuperación de conexión.
- **Estado:** Pendiente

---

<!-- ID: T-UX-23 | Fuentes: completadas.md -->
### [ ] [T-UX-23] Completar el flujo de reporte de problemas y soporte
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 19)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#btn-global-report-issue`, `#modal-report-issue` y el servicio de recepción de reportes.
- **Descripción del Alcance:**
  1. Mantener un acceso discreto y fácil de encontrar.
  2. Solicitar una descripción comprensible del problema.
  3. Validar campos obligatorios y longitud significativa.
  4. Registrar el reporte en un destino real en `TicketsReporteProblemas`.
- **Criterios de Aceptación:**
  - El acceso se encuentra disponible en los contextos autorizados.
  - La descripción se valida antes del envío.
  - Los reportes válidos se registran en el destino correspondiente.
- **Estado:** Pendiente

---

<!-- ID: T-UX-24 | Fuentes: completadas.md -->
### [ ] [T-UX-24] Normalizar las acciones, los estados y la jerarquía visual institucional
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 17)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `css/style.css`, `js/ui-common.js`
- **Dependencias Expuestas:** `css/style.css`, encabezados, botones, formularios, tablas, tarjetas, modales, mensajes y menús.
- **Descripción del Alcance:**
