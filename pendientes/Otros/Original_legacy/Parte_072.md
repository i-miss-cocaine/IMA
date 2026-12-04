- **Criterios de Aceptación:** Las métricas corresponden al filtro visible; todos los eventos pueden recorrerse por páginas; delegaciones activas se cuentan con identidad verificada; los informes de privilegios/cuentas y auditoría son accesibles desde el panel; salud y errores se representan sin falsos ceros; no hay inyección HTML al renderizar registros; las pruebas de permisos, filtros, paginación, estados y seguridad pasan.
- **Relaciones y límites:** No reemplaza AUD-NG-145 (fuente, esquema, DTO, PII y trazabilidad), AUD-NG-219/TASK-498 (autoridad/ámbito/gestión de delegaciones) ni AUD-NG-160 (cachés). Se limita a la integración y presentación del panel.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección C & J)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `student-dashboard.html`, `teacher-dashboard.html`, `js/student.js`, `js/teacher.js`, `js/ui-common.js`
- **Dependencias Expuestas:** Servicios curriculares, tareas, exámenes, notificaciones y paneles actuales.
  1. Vista unificada de tareas pendientes, vencidas, entregadas y revisadas para el estudiante.
  2. Bandeja de revisiones pendientes para el docente ordenada por prioridad y vencimiento.
  3. Navegación fluida entre tareas, entregas y expediente digital autorizado.
  4. Indicadores de estado de sincronización offline e inconsistencias de red.
  5. Formulario adaptativo por tipo de actividad y área curricular.
  6. Cumplimiento estricto de accesibilidad WCAG 2.2 AA y controles táctiles responsivos.
  - El estudiante puede identificar qué actividades requieren atención sin revisar cada asignatura por separado.
  - El docente puede identificar y abrir las entregas pendientes de revisión.
  - Los filtros muestran resultados coherentes con las asignaturas autorizadas.
  - Los errores de sincronización se explican y permiten recuperar la operación cuando sea posible.
  - Las nuevas herramientas funcionan en pantallas móviles sin perder funciones esenciales.
  - Las mejoras no eliminan capacidades existentes de los paneles.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P2-03 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-F4-P2-03] C1.87 — Revisión de TAREA-F4-P2-03
### [AUD-NG-228] Corregir el contrato de API y los datos del directorio administrativo de usuarios
- **Origen del Hallazgo:** C1.87 / TAREA-F4-P2-03.
- **Severidad/Clasificación:** Medio (P2) · Integración frontend/backend · Administración.
- **Archivos Involucrados:** js/ui-common.js; js/api.js; js/config.js; backend/user-service/Code.gs; dashboard-direccion.html; dashboard-secretaria.html.
- **Dependencias Expuestas:** window.openUserManagementAdministrationModal, fetchApi(service, action, payload), SERVICE_URLS, getStudents, manageAccountState, Usuarios, estadoCuenta, filtros de directorio.
- **Descripción del Alcance:** El modal llama `fetchApi("getStudents", payload, "USER")` y `fetchApi("manageAccountState", payload, "USER")`, aunque la firma es `fetchApi(service, action, payload)` y SERVICE_URLS solo contiene claves de microservicio como USER/ACADEMIC/TASK. El helper busca `SERVICE_URLS.getStudents` o `SERVICE_URLS.manageAccountState`, no encuentra URL y devuelve error de configuración antes de enviar la petición. Además, getStudents ignora payload, devuelve únicamente userId/nombre/numeroLista de cuentas con rol Estudiante y excluye Desactivada; no devuelve email/rol/estadoCuenta ni aplica búsqueda por nombre/email/ID o filtro de estado. La UI espera esos campos y muestra valores por defecto (Estudiante/Activa), por lo que el estado real queda falseado y no puede administrar personal ni cuentas desactivadas. El modal interpola nombre/ID en innerHTML sin escape contextual; el nombre procede de Usuarios y debe renderizarse como texto inerte.
- **Criterios de Aceptación:**
  - Las llamadas respetan el contrato `fetchApi("USER", "getStudents", payload)` y `fetchApi("USER", "manageAccountState", payload)`, y una prueba confirma que la URL elegida es SERVICE_URLS.USER.
  - El endpoint del directorio devuelve únicamente campos autorizados y suficientes (ID, nombre, correo/rol/estado cuando corresponda), aplica filtros declarados y permite paginación o límites explícitos.
  - El directorio cubre el universo de cuentas que la administración está autorizada a gestionar, incluidos estados desactivados cuando el permiso de consulta lo permita; no confunde ausencia de campo con estado Activa.
  - La acción de cambio de estado presenta el estado real y verifica la respuesta del servidor antes de actualizar la fila.
  - Los valores de usuario se insertan mediante textContent/DOM seguro o escape contextual; pruebas con nombres/IDs maliciosos no generan nodos ni atributos ejecutables.
  - Pruebas conductuales cubren carga, URL/acción, filtros, respuesta vacía, errores, roles autorizados/denegados, cambios de estado y persistencia.
- **Relaciones y límites:** TASK-480/AUD-NG-183 conserva el registro global del modal (anidamiento dentro del renderer); AUD-NG-001 conserva la persistencia/transmisión del sessionToken; AUD-NG-219/TASK-498 conserva los flujos de delegación; AUD-NG-221/TASK-501 conserva la matriz de permisos. AUD-NG-228 se limita al contrato de carga/actualización y al DTO del directorio; no duplica esos alcances.
- **Estado:** [ ] Pendiente

### [TASK-508] [AUD-NG-228] Corregir contrato de carga y actualización del directorio administrativo
- **Origen:** C1.87 / TAREA-F4-P2-03.
- **Severidad:** Medio (P2).
- **Archivos:** js/ui-common.js; js/api.js; js/config.js; backend/user-service/Code.gs; dashboards de Dirección y Secretaría.
- **Descripción:** Corregir el orden de parámetros de fetchApi en el modal, alinear el DTO de getStudents con los campos y filtros que presenta la interfaz, mostrar el estado real de cada cuenta y proteger el renderizado de valores de usuario.
- **Criterios:** llamada al microservicio USER verificada; filtros por texto/estado efectivos; directorio con campos reales y universo autorizado; cambios de estado con confirmación y refresco; salida DOM segura; pruebas conductuales positivas y negativas.
- **Relaciones:** TASK-480/AUD-NG-183, AUD-NG-001, AUD-NG-219/TASK-498 y AUD-NG-221/TASK-501.

- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Medio · Interfaz · Usabilidad
- **Archivos Involucrados:** `js/ui-common.js`, Dashboards HTML
- **Estado:** Pendiente

---

<!-- ID: TAREA-F4-P2-04 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-F4-P2-04] C1.88 — Revisión de TAREA-F4-P2-04
### [AUD-NG-229] Serializar las actualizaciones concurrentes de perfiles de usuario
- **Origen del Hallazgo:** C1.88 / TAREA-F4-P2-04.
- **Severidad/Clasificación:** Medio (P2) · Integridad de datos · Concurrencia.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** updateUserProfile, hoja Usuarios, getDataRange, setValues, recordEntityChangeLog, LockService.
- **Descripción del Alcance:** `updateUserProfile` (2654-2695) lee la fila completa de Usuarios, crea una copia local, modifica campos parciales y escribe toda la fila con setValues sin adquirir LockService ni verificar versión/estado previo. Dos actualizaciones concurrentes sobre campos distintos del mismo usuario pueden leer la misma fila inicial y la última escritura sobrescribir cambios de la primera (lost update). El registro de auditoría se ejecuta después de la escritura y no convierte la operación en atómica.
- **Criterios de Aceptación:**
  - El read-modify-write de perfil se serializa con un lock adecuado o usa control de versión/compare-and-set que detecte conflictos.
  - Dos actualizaciones concurrentes de campos distintos no pierden datos; conflictos sobre el mismo campo se resuelven con política explícita.
  - La actualización, la invalidación de caché y el registro de cambios tienen resultado coherente y verificable; no se declara éxito si la persistencia o la auditoría requerida falla.
  - El lock se libera en finally y el tiempo de espera produce un error controlado; las escrituras de Sheets se confirman antes de liberar cuando corresponda.
  - Pruebas aisladas reproducen dos actualizaciones paralelas sobre la misma cuenta y verifican todos los campos finales y la trazabilidad.
- **Relaciones y límites:** TASK-118 conserva secuencias/duplicidad de email y el generador; AUD-NG-161 conserva la suite conductual de concurrencia; AUD-NG-218 conserva el contador de intentos de login; AUD-NG-219 conserva las transiciones de delegaciones. AUD-NG-229 se limita a la actualización concurrente de perfil; no duplica esos alcances.
- **Estado:** [ ] Pendiente

### [TASK-509] [AUD-NG-229] Hacer atómica la actualización de perfiles de usuario
- **Origen:** C1.88 / TAREA-F4-P2-04.
- **Prioridad:** P2 (Media).
- **Componentes:** backend/user-service/Code.gs; hoja Usuarios; LockService; historial de cambios.
- **Problema:** updateUserProfile hace read-modify-write de una fila completa sin exclusión mutua ni control de versión, permitiendo pérdida de cambios concurrentes.
- **Requisitos:** serializar o versionar la actualización; coordinar persistencia, auditoría e invalidación de caché; manejar timeout/conflicto; probar concurrencia real en datos aislados.
- **Relaciones:** TASK-118, AUD-NG-161, AUD-NG-218, AUD-NG-219.

- **Origen del Hallazgo:** Auditoría de la Fase 4 (AUDITORIA_FASE4_IDENTIDAD_PERMISOS_GOBIERNO.md)
- **Severidad/Clasificación:** Medio · Backend · Rendimiento
- **Archivos Involucrados:** `backend/*/Code.gs`
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-015 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-015] Implementar guardado automático de borradores y recuperación de solicitudes
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P2-02) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.2, Brecha P2-02)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/student.js`, `admision.html`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Hoja `BorradoresAdmision`, `localStorage`, `setupUnsavedChangesProtection`
- **Descripción del Alcance:**
  1. Implementar la función de guardado de borradores parciales de admisión (`saveAdmissionDraft`, `getAdmissionDraft`).
  2. Activar el guardado automático en segundo plano con técnica de *debounce* (cada 5 segundos tras modificar campos) y la opción de guardado manual.
  3. Guardar el estado del borrador de forma híbrida: copia local inmediata en `localStorage` y sincronización con la hoja `BorradoresAdmision` si el usuario está autenticado.
  4. Recuperar y rellenar automáticamente los datos guardados al abrir nuevamente el formulario tras una desconexión o recarga.
  5. Indicar visualmente la fecha y hora del último borrador guardado y el estado de sincronización ("Borrador guardado localmente / en la nube").
  6. Permitir guardar borradores con campos obligatorios incompletos (validaciones estrictas aplican únicamente al envío formal final).
  7. Reintentar silenciosamente las sincronizaciones de borradores fallidas por problemas de red.
  8. Convertir el borrador en solicitud formal al presionar "Enviar Solicitud", eliminando o marcando como consumido el borrador.
  9. Proteger los borradores guardados en `localStorage` evitando la exposición de datos personales en computadoras públicas.
  10. Resolver conflictos de versión si el mismo borrador se edita desde múltiples dispositivos.
- **Criterios de Aceptación:**
  - [ ] Un usuario puede cerrar la página a mitad del formulario y recuperar los datos al reingresar.
  - [ ] Se permite guardar un borrador sin haber completado todos los campos obligatorios.
  - [ ] El estado del borrador muestra claramente la fecha y hora de la última actualización.
  - [ ] Al confirmar el envío formal, el borrador se convierte en solicitud y se purga del almacenamiento temporal.
  - [ ] Errores de conexión no borran la copia local del borrador.
  - [ ] Múltiples reintentos de guardado no generan borradores duplicados en la base de datos.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-001 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-001] Restringir los controles de gestión de expedientes duplicados según los permisos efectivos del usuario
- **Origen del Hallazgo:** `Auditoria.txt` / `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 1 (P2 · Seguridad Operativa)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Seguridad operativa e interfaz)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `js/teacher.js`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `ROLE_PERMISSIONS`, `validateRolePermission`, `getStudentFile`, `findDuplicateStudents`, `mergeStudentFiles`
- **Descripción del Alcance:**
  El panel docente contiene la pestaña `#tab-stfile-duplicates` relacionada con la gestión de expedientes duplicados, aunque la resolución y fusión corresponde al personal administrativo autorizado. La mejora evita que el usuario encuentre opciones que no puede utilizar, preservando el acceso a las demás funciones autorizadas del expediente.

  Requisitos Funcionales:
  1. Identificar los permisos efectivos del usuario autenticado antes de construir o mostrar los controles de gestión de duplicados.
  2. Ocultar o deshabilitar la pestaña, los botones y las acciones de resolución o fusión para el rol `Profesor`.
  3. Mostrar dichos controles únicamente a los usuarios que dispongan de los permisos administrativos correspondientes.
  4. Reutilizar la matriz de permisos existente (`ROLE_PERMISSIONS` / `RoleCapabilities`). No crear reglas independientes que puedan divergir.
  5. Aplicar la restricción a todas las acciones relacionadas, incluidas las que se encuentren en menús contextuales, cuadros de diálogo y controles secundarios.
  6. Mantener la validación de autorización en el servidor. Ocultar elementos visuales no sustituye los controles del backend.
  7. No alterar la búsqueda general de estudiantes ni la edición de datos personales, gestión documental o consulta histórica autorizada.
  8. Actualizar correctamente la interfaz cuando cambie la sesión, el usuario autenticado o su contexto de permisos. Si el rol no puede determinarse o la sesión no es válida, no mostrar acciones administrativas.
- **Criterios de Aceptación:**
  - CA-001: Un usuario exclusivamente docente no visualiza la pestaña de duplicados ni sus acciones administrativas.
  - CA-002: Un usuario autorizado visualiza los controles correspondientes y puede utilizarlos según sus permisos.
  - CA-003: Una llamada directa al servicio por parte de un usuario no autorizado continúa siendo rechazada por el backend.
  - CA-004: Al cerrar sesión o cambiar de usuario, la interfaz no conserva controles correspondientes a la sesión anterior.
  - CA-005: La ocultación de los controles no afecta las demás pestañas ni las operaciones autorizadas del expediente.
  - CA-006: La interfaz mantiene su funcionamiento en dispositivos móviles y de escritorio.
  - CA-007: Las pruebas de regresión confirman que la gestión de duplicados continúa funcionando para los usuarios autorizados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-016 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-016] Supervisar la capacidad de almacenamiento y los fallos del repositorio documental
- **Origen del Hallazgo:** `Auditoria.txt` / `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 2 (P2 · Continuidad Operativa)
- **Prioridad:** P2
- **Severidad/Clasificación:** Bajo (Mejora operativa y mantenimiento preventivo)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Carpeta de Google Drive `Documentos_Estudiantes`
- **Dependencias Expuestas:** `uploadStudentDocument`, `DriveApp`, `PropertiesService`, `sendMultiChannelNotification`, `getStructuredLogs`
- **Descripción del Alcance:**
