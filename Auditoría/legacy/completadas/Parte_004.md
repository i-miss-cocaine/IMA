- **Dependencias Expuestas:** `BitacoraEventos`, `js/api.js`, contratos de servicios y motor de eventos.
- **Descripción del Alcance:**
  1. Asignar un identificador de correlación a cada operación relevante.
  2. Propagarlo entre los servicios que participan en la misma operación.
  3. Registrar el servicio, la acción, el resultado, la duración y la referencia de la dependencia invocada.
  4. Registrar reintentos, conflictos, rechazos de autorización y recuperaciones.
  5. Diferenciar errores del cliente, errores de validación, fallos de dependencia y errores internos.
  6. Relacionar eventos automáticos con la operación que los originó.
  7. Evitar registrar tokens, contraseñas, datos financieros completos o información personal innecesaria.
  8. Establecer reglas de conservación y acceso a los registros.
  9. Facilitar la búsqueda de operaciones por identificador, tipo de acción, estado y periodo.
- **Criterios de Aceptación:**
  1. Una operación que atraviesa dos o más servicios puede reconstruirse mediante su identificador de correlación.
  2. Los registros distinguen éxito, fallo, reintento y recuperación.
  3. Un fallo de dependencia puede relacionarse con la operación que lo provocó.
  4. Los registros no exponen credenciales ni datos sensibles innecesarios.
  5. Un usuario sin permisos no puede consultar registros de auditoría restringidos.
  6. La ausencia de un registro esperado puede detectarse en las pruebas de integración.
- **Estado:** [X] Completada

### [X] [T-UX-02] Soporte Universal Tecla Escape para Cierre de Modales y Restauración de Foco
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 7)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Modales activos en la interfaz.
- **Descripción del Alcance:**
  1. Listener global `keydown` para capturar la tecla Escape (code 27).
  2. Cerrar modales activos ocultando elementos con clase `.hidden`.
- **Criterios de Aceptación:**
  - Presionar Escape cierra modales abiertos de forma limpia.
- **Estado:** [X] Completada

### [X] [T-UX-03] Módulo de Protección contra Pérdida de Cambios No Guardados en Formularios
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Formularios de edición en la app.
- **Descripción del Alcance:**
  1. `window.setupUnsavedChangesProtection(formElement)` detecta modificaciones sin guardar.
  2. Dispara confirmación `beforeunload` para evitar pérdida de datos accidental.
- **Criterios de Aceptación:**
  - Navegar fuera de un formulario sucio activa alerta de confirmación.
- **Estado:** [X] Completada

### [X] [T-UX-05] Normalización Diacrítica Insensible a Tildes para Búsquedas y Filtros
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Búsquedas y filtros en frontend.
- **Descripción del Alcance:**
  1. `window.normalizeSearchString(str)` elimina marcas diacríticas usando NFD regex.
- **Criterios de Aceptación:**
  - Búsqueda "matematica" coincide con "Matemáticas".
- **Estado:** [X] Completada

### [X] [T-UX-06] Omnibox Unificado Multi-Entidad con Atajo Global `Ctrl + K`
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#modal-global-omnibox`, `searchGlobalOmnibox`.
- **Descripción del Alcance:**
  1. Búsqueda omnibox atajo `Ctrl + K` / `Cmd + K`.
  2. Búsqueda multi-entidad con validación RBAC en servidor.
- **Criterios de Aceptación:**
  - Apertura rápida y filtrado seguro de registros.
- **Estado:** [X] Completada

### [X] [T-UX-09] Menú Lateral Responsivo Específico por Rol con Colapso Móvil Suave
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Dependencias Expuestas:** Paneles laterales de navegación.
- **Descripción del Alcance:**
  1. Menú lateral específico por rol con colapso responsivo móvil.
- **Criterios de Aceptación:**
  - Navegación fluida en escritorio y dispositivos táctiles.
- **Estado:** [X] Completada

### [X] [T-UX-10] Completar la verificación funcional y automatizar las pruebas de experiencia de usuario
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
- **Estado:** [X] Completada

### [X] [T-UX-11] Unificar la navegación contextual y conservar el estado de las vistas
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Dependencias Expuestas:** Encabezados institucionales, menú principal, menú lateral de sección, rutas de navegación, listas, vistas de detalle y manejo de sesión.
- **Descripción del Alcance:**
  1. Mantener una estructura de navegación consistente entre los paneles de control.
  2. Mostrar la ubicación actual dentro de la plataforma.
  3. Conservar el contexto de las listas al abrir y cerrar vistas de detalle.
  4. Permitir volver a la sección anterior sin perder innecesariamente el trabajo.
  5. Gestionar las rutas directas, los enlaces inválidos y las sesiones vencidas.
  6. Adaptar las opciones de navegación al rol y a los permisos efectivos.
- **Criterios de Aceptación:**
  - Al abrir un registro desde una lista filtrada, regresar conserva los filtros y la página anterior.
  - Si el registro se abre mediante una ruta directa, la vista funciona sin depender de una navegación previa.
  - Los enlaces y controles de regreso conducen al destino correcto.
  - Una sesión vencida no produce una falsa confirmación de guardado.
  - Las rutas inválidas muestran una salida comprensible.
- **Estado:** [X] Completada

### [X] [T-UX-12] Consolidar los paneles de control por rol y departamento
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/student.js`, `js/teacher.js`, `js/accounting.js`
- **Dependencias Expuestas:** Paneles de estudiantes, docentes, dirección, recursos humanos y contabilidad; servicios de datos y permisos asociados.
- **Descripción del Alcance:**
  1. Definir el contenido funcional de cada panel según las responsabilidades reales del rol.
  2. Mostrar información prioritaria, tareas pendientes, avisos y accesos frecuentes.
  3. Diferenciar los indicadores de resumen de las listas operativas.
  4. Evitar mostrar datos irrelevantes, duplicados o desactualizados como si fueran actuales.
  5. Permitir acceso directo a las tareas que requieren atención.
  6. Respetar permisos tanto en la interfaz como en los servicios.
- **Criterios de Aceptación:**
  - Cada rol existente tiene un panel definido y comprobado.
  - Los indicadores corresponden al contexto, período y usuario correctos.
  - Los datos no disponibles se distinguen de los valores cero.
  - Los accesos conducen a operaciones reales.
  - Las acciones visibles respetan los permisos efectivos.
- **Estado:** [X] Completada

### [X] [T-UX-13] Completar el menú lateral específico de cada panel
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
- **Estado:** [X] Completada

### [X] [T-UX-14] Completar la búsqueda global y optimizar sus resultados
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
- **Estado:** [X] Completada

### [X] [T-UX-15] Implementar filtros avanzados, vistas guardadas y paginación coherente
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 5)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Tablas, listas, filtros, ordenamiento, paginación y preferencias de usuario.
- **Descripción del Alcance:**
  1. Permitir filtrar registros mediante campos pertinentes a cada módulo.
  2. Combinar varios filtros con resultados predecibles.
  3. Mostrar los filtros activos y permitir eliminarlos.
  4. Mantener los filtros durante la paginación y la navegación al detalle.
  5. Guardar vistas reutilizables cuando exista una necesidad real.
  6. Diferenciar vistas personales de vistas compartidas.
- **Criterios de Aceptación:**
  - La combinación de filtros produce resultados correctos.
  - El usuario puede eliminar filtros individualmente y restablecer la consulta.
  - La paginación conserva los criterios activos.
  - El ordenamiento es coherente con los datos mostrados.
- **Estado:** [X] Completada

### [X] [T-UX-16] Unificar los estados de notificaciones, tareas pendientes y aprobaciones
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 11 & 12)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Centro de notificaciones, tareas pendientes, aprobaciones, actividad reciente y servicios de origen.
- **Descripción del Alcance:**
  1. Identificar el tipo, el origen, la fecha y el contexto de cada aviso.
  2. Diferenciar notificaciones informativas de tareas que requieren acción.
  3. Proporcionar acceso directo al registro correspondiente.
  4. Mantener estados coherentes de leído y no leído.
  5. Evitar duplicados innecesarios.
  6. Presentar tareas pendientes y aprobaciones según el rol.
- **Criterios de Aceptación:**
  - Cada notificación contiene contexto suficiente para reconocer el evento.
  - Los enlaces conducen al destino correcto.
  - Los avisos de elementos inaccesibles no revelan información sensible.
  - Las notificaciones leídas y no leídas se mantienen correctamente.
- **Estado:** [X] Completada

### [X] [T-UX-17] Corregir y completar la protección de cambios no guardados
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `window.setupUnsavedChangesProtection`, formularios y navegación compartida.
- **Descripción del Alcance:**
  1. Detectar modificaciones reales respecto al estado inicial del formulario.
  2. Diferenciar formularios modificados de aquellos que ya fueron guardados.
  3. Advertir antes de abandonar una vista con cambios pendientes.
  4. Evitar advertencias innecesarias después de guardar correctamente.
  5. Gestionar formularios dinámicos y campos añadidos o eliminados.
- **Criterios de Aceptación:**
  - Modificar un campo y abandonar la vista genera una advertencia.
  - Cancelar la navegación mantiene los datos introducidos.
  - Guardar correctamente elimina la advertencia pendiente.
- **Estado:** [X] Completada

### [X] [T-UX-18] Completar los componentes compartidos de formularios, tablas y vistas de detalle
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 7 & 8)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`, `css/style.css`
- **Dependencias Expuestas:** Formularios, tablas, listas, ventanas de detalle, mensajes de estado y estilos compartidos.
- **Descripción del Alcance:**
  1. Normalizar los estados visuales y funcionales de formularios.
  2. Mantener coherencia entre etiquetas, validaciones y mensajes de error.
