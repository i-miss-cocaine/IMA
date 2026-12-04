- **Dependencias Expuestas:** `getNews`, `createNews`, `updateNewsStatus`, `nav-news`, `renderNewsHTML`, `fetchNewsManagement`.
- **Descripción del Alcance:** Hay dos declaraciones de `getNews`; la posterior devuelve `noticias`, mientras la UI espera `data`. El frontend compara estado `Activo` y campo `fechaExpiracion`, pero el backend usa `Activa` y `fechaFin`. El formulario solo envía título/categoría/imagen/contenido, por lo que la audiencia queda Todos/Todas y no hay fecha de expiración. La consulta pública no filtra audiencia si no recibe grado/sección. Además, el backend usa rol `Secretaría` y el control de teacher.js compara `Secretaria`.
- **Criterios de Aceptación:** Un único contrato DTO; UI y backend comparten nombres de campos/estados; formulario captura audiencia, grado, sección y vigencia; consulta pública solo devuelve comunicados públicos, consulta autenticada filtra por audiencia; solo roles autorizados publican/gestionan; pruebas por audiencia, expiración y rol con/sin acento.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-144 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-144] Completar health checks ping-pong para todos los microservicios reales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-144 (REQ-EXP-017).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/api.js`; `js/developer.js`; `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; `backend/developer-service/Code.gs`; `backend/accounting-service/Code.gs`; `js/config.js`.
- **Dependencias Expuestas:** `checkMicroserviceHealth`, `checkAllMicroservicesHealth`, acción `ping`, `getServiceHealthDiagnostics`, `SERVICE_URLS`.
- **Descripción del Alcance:** El monitor mide round-trip para USER/ACADEMIC/TASK/EXAM, pero TASK y EXAM no implementan la acción ping; DEVELOPER tampoco y su getServiceHealthDiagnostics devuelve PASS fijo sin probar conectividad/permisos; ACCOUNTING sí tiene ping pero se omite del monitor y su URL está placeholder. La lista de servicios monitorizados no refleja la arquitectura actual de seis servicios.
- **Criterios de Aceptación:** Cada microservicio expone ping autenticado con timestamp y prueba real de acceso a su dependencia crítica; monitor dinámico incluye todos los servicios registrados; latencia y fallback distinguidos; no se muestran PASS simulados; endpoint placeholder se marca como no desplegado; pruebas online/offline/timeout por servicio.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-147 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-147] Completar el módulo de guías de estudio con CRUD real, filtros de audiencia y control de acceso
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-147 (REQ-DOC-001).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; student-dashboard.html; js/student.js; js/api.js; backend/academic-service/Code.gs; backend/task-service/Code.gs.
- **Dependencias Expuestas:** saveStudyGuide, getStudyGuides, toggleStudyGuideStatus, createOrUpdateStudyGuide, getStudyMaterials, createStudyMaterial, deleteStudyMaterial, MaterialesEducativos, PUBLIC_ACTIONS, validateRolePermission.
- **Descripción del Alcance:** Conectar el formulario de guías del docente y la vista dedicada del estudiante con operaciones backend existentes y verificables. Implementar creación, publicación, consulta, edición/sustitución y desactivación de guías con persistencia. Cada guía debe almacenar y filtrar por asignatura, grado, sección y parcial, y mostrarse únicamente a alumnos autorizados para ese ámbito. El acceso de lectura debe exigir autenticación y autorización de servidor; no debe depender de filtros enviados por el cliente. Implementar carga o asociación documental con validación de MIME para PDF, DOCX, TXT, XLSX y PPTX, y sanitización del contenido y de los enlaces antes de persistir/renderizar. Corregir el contrato entre js/api.js y el router del microservicio responsable; eliminar el uso de rutas públicas que expongan materiales fuera de su audiencia.
- **Criterios de Aceptación:** El docente autorizado puede crear, consultar, editar/sustituir y desactivar una guía; los cambios persisten tras recargar. El backend valida el rol y la asignación del docente, y filtra por asignatura/grado/sección/parcial. Un estudiante solo consulta guías de su ámbito; solicitudes sin sesión o con IDs manipulados son rechazadas. Solo se aceptan los MIME permitidos. Contenido y URL no ejecutan HTML/JavaScript no confiable. Pruebas de CRUD, permisos, aislamiento por ámbito, MIME inválido, sanitización y persistencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-148 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-148] Implementar gestión persistente de contenido de clases y presentaciones vinculadas por tema
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-148 (REQ-DOC-002).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; student-dashboard.html; js/student.js; js/config.js; js/data.js; js/api.js; backend/academic-service/Code.gs; backend/task-service/Code.gs.
- **Dependencias Expuestas:** PRESENTATION_INDEX, GLOBAL_SCOPE.TemaActual, getAcademicConfig, createStudyMaterial, getStudyMaterials, Google Drive, editor enriquecido, asociación de tareas y recursos complementarios.
- **Descripción del Alcance:** Implementar un registro persistente de contenido de clases organizado por tema y contexto académico. Cada registro debe incluir título, descripción, fecha de clase, contenido de editor enriquecido, asignatura, grado, sección, parcial/unidad, presentación adjunta en Google Drive, documentos complementarios y tareas asociadas. Permitir crear, editar, publicar, sustituir y consultar el material desde la interfaz docente y visualizarlo para los alumnos autorizados. Sustituir el índice estático como fuente de verdad por relaciones persistidas y cargar los registros desde el backend después de recargar la página.
- **Criterios de Aceptación:** El docente puede crear y editar contenido asociado a un tema y clase concretos; los adjuntos se almacenan en Drive y conservan su metadato/relación; las tareas y documentos complementarios quedan vinculados al tema; la vista estudiantil muestra solo recursos autorizados; las asociaciones sobreviven a recarga y cambios de sesión. Pruebas de CRUD, adjuntos, asociaciones, filtros y persistencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-149 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-149] Completar la creación polimórfica de tareas y validar contenido y fecha límite en servidor
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-149 (REQ-DOC-003).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; backend/task-service/Code.gs; js/student.js.
- **Dependencias Expuestas:** create-assignment-form, Quill, createTask, uploadFile, archivoUrl, fechaLimite, tipoRecurso, hoja Tareas.
- **Descripción del Alcance:** Implementar las tres modalidades de creación requeridas: A) editor de texto enriquecido; B) documento adjunto con validación de MIME y metadatos; C) ejercicios a desarrollar con su estructura e instrucciones. Definir y persistir un discriminador de modalidad que permita al estudiante visualizar cada tipo correctamente. Añadir validación de servidor para impedir el guardado si falta título, contenido válido (texto enriquecido no vacío, archivo válido o estructura de ejercicios completa, según modalidad) o fecha límite. La validación no debe depender de atributos HTML ni del comportamiento del cliente.
- **Criterios de Aceptación:** Las tres modalidades pueden crearse y consultarse tras recargar; el backend rechaza payloads sin título, sin contenido válido o sin fecha límite; rechaza modalidad desconocida o adjuntos con MIME no autorizado; las instrucciones/archivos se almacenan y se muestran correctamente en el dashboard estudiantil. Pruebas de cada modalidad, payload vacío directo, fecha límite ausente, MIME inválido y persistencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-152 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-152] Corregir el contrato de disponibilidad y bloquear entregas antes de la hora habilitada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-152 (REQ-DOC-006).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; js/student.js; backend/task-service/Code.gs; js/config.js; js/developer.js.
- **Dependencias Expuestas:** horaDisponible, fechaDisponible, createTask, getStudentTasks, getActivityHtml, submitAssignment, saveSubmissionDraft, estado de tarea, fechaLimite.
- **Descripción del Alcance:** Definir un contrato único de disponibilidad como fecha/hora completa con zona horaria explícita. Convertir el input del docente al campo persistido esperado y devolver exactamente el mismo nombre/formato en getStudentTasks. El cliente debe ocultar/deshabilitar la entrega antes de la disponibilidad, pero el backend también debe rechazar cualquier entrega final anticipada, sin confundir disponibilidad con fecha límite. Completar los estados de programación/publicación/disponibilidad/vencimiento/cierre y su transición controlada.
- **Criterios de Aceptación:** La fecha/hora configurada se persiste y se devuelve sin pérdida de zona horaria; la UI y backend usan el mismo contrato; submitAssignment rechaza entregas antes de la disponibilidad aun con llamada directa; la fecha límite sigue calculando tardanza de forma independiente; los estados reflejan correctamente programación, disponibilidad, entrega, vencimiento y cierre. Pruebas en límites exactos, antes/después, zona horaria y bypass del cliente.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-154 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-154] Implementar la jerarquía documental docente y normalización canónica de carpetas Drive
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-154 (REQ-DOC-008).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/task-service/Code.gs; backend/academic-service/Code.gs; js/student.js; js/ui-common.js.
- **Dependencias Expuestas:** DRIVE_FOLDER_ID, getOrCreateFolder, uploadFile, initiateResumableUpload, uploadChunk, reconstructFileParts, uploadResumableFile, DriveApp.
- **Descripción del Alcance:** Implementar el árbol Área/New Generation/Docentes/Asignaturas/[Nombre]/[Año]/Parcial I..IV/[Tipo]. Normalizar y sanitizar los nombres antes de buscar/crear carpetas para evitar duplicados por diferencias de mayúsculas, acentos o espacios. Aplicar el mismo destino a cargas normales y reanudables; completar el despacho y permisos de las acciones de carga; reconstruir y mover el archivo final al destino canónico y devolver el Drive fileId real, no una sessionKey.
- **Criterios de Aceptación:** Todos los tipos de archivo permitidos terminan en la carpeta correspondiente a su asignatura/año/parcial/tipo; variaciones triviales reutilizan la misma carpeta; las cargas grandes funcionan de principio a fin; la respuesta contiene Drive fileId/fileUrl válidos; no quedan archivos finales en carpetas temporales. Pruebas de ruta, duplicados, cargas pequeñas/grandes, reanudación y reemplazo.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-155 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-155] Completar y asegurar el registro de metadatos para todas las cargas documentales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-155 (REQ-DOC-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/task-service/Code.gs; backend/academic-service/Code.gs; js/student.js; js/ui-common.js.
- **Dependencias Expuestas:** MetadatosArchivos, logFileMetadata, uploadFile, initiateResumableUpload, reconstructFileParts, Drive ID, ruta Drive, MIME, tamaño, metadatos académicos.
- **Descripción del Alcance:** Registrar por cada archivo lógico un único registro completo con ID, título, nombre original, nombre físico, tipo de recurso, asignatura, grado, sección, parcial, año lectivo, tema, tarea, profesor, fechas, estado, Drive ID, ruta jerárquica, MIME y tamaño. Diferenciar nombre original y físico, obtener año lectivo/tema/tipo del contexto real, registrar el destino canónico y conectar el logger a todas las rutas de carga, incluida la reanudable. Los errores de metadatos deben generar un resultado controlado y trazable, no quedar ocultos.
- **Criterios de Aceptación:** Cada archivo final tiene un registro único y completo; los fragmentos temporales no generan registros duplicados como si fueran documentos independientes; la ruta guardada corresponde a la carpeta Drive real; la carga no se confirma sin metadatos consistentes o sin una cola de reintento verificable. Pruebas de uploadFile, carga reanudable, reemplazo, metadatos faltantes y persistencia.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-156 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-156] Implementar configuración administrativa de hora de publicación e intervalo post-clase
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-156 (REQ-DOC-010).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** developer-dashboard.html; js/developer.js; js/api.js; backend/academic-service/Code.gs; js/config.js; backend/task-service/Code.gs.
- **Dependencias Expuestas:** horaPublicacion, intervaloPostClase, ConfiguracionAcademica, updateAcademicConfig, getAcademicConfig, AUD-NG-152.
- **Descripción del Alcance:** Añadir al panel de desarrollador controles administrativos para configurar la hora de publicación y el intervalo post-clase, con validación de formato, unidad y rango. Persistir estos valores en configuración institucional, devolverlos desde el backend y hacerlos disponibles al flujo de programación de tareas. Esta tarea implementa la fuente administrativa de configuración; AUD-NG-152 implementa el contrato de disponibilidad y su enforcement en tareas.
- **Criterios de Aceptación:** El administrador puede consultar/actualizar los valores; los cambios persisten tras recargar y se aplican a nuevas programaciones; usuarios no autorizados no pueden modificarlos; la hora y el intervalo tienen zona horaria/unidad explícitas; pruebas de permisos, límites y propagación a TASK.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-157 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-157] Corregir el cálculo integral de desempeño y representar ausencia de datos sin valores ficticios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-157 (REQ-DOC-011).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/student.js; js/api.js; backend/academic-service/Code.gs; backend/task-service/Code.gs.
- **Dependencias Expuestas:** allActivitiesData, renderStudentProgress, compositeProgress, academicPerformance, deliveryRate, punctualityRate, getStudentAttendanceSummary, ICR, GP, Mastery, proyectos, AUD-NG-121.
- **Descripción del Alcance:** Definir un modelo analítico que integre notas por asignatura, tareas, proyectos y exámenes, utilizando la penalización tardía implementada por AUD-NG-121 sin volver a aplicarla. Separar el índice de asistencia del desempeño académico. Representar calificaciones pendientes, asignaturas sin evaluación y ausencia de registros de asistencia como no disponibles, no como cero ni 100%. Corregir el cálculo de progreso sin actividades y definir métricas ICR/GP/Mastery independientes, documentadas y no redundantes.
- **Criterios de Aceptación:** Los proyectos se incluyen en el conjunto analítico; una actividad sin nota no reduce el promedio a cero; sin actividades no se genera un porcentaje compuesto ficticio; sin registros de asistencia se muestra "Sin registros"/N/A; la asistencia permanece separada; ICR, GP y Mastery tienen fórmulas y fuentes independientes; pruebas con datos completos, parciales y ausentes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUDIT-CR-01 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_LOTE_C0.md ; completadas.md -->
### [ ] [AUDIT-CR-01] normalizeString
