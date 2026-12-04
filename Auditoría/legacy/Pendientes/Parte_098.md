- **Criterios de Aceptación:** Al seleccionar fechaClase, el formulario propone el día siguiente; el docente puede modificarlo; el servidor rechaza fecha límite anterior o fecha inválida; fechaClase y fechaLimite sobreviven a recarga. Pruebas de mismo día, día siguiente, cambio manual, fin de mes/año y fechas pasadas.
- **Estado:** [ ] Pendiente

### [AUD-NG-152] Corregir el contrato de disponibilidad y bloquear entregas antes de la hora habilitada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-152 (REQ-DOC-006).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; js/student.js; backend/task-service/Code.gs; js/config.js; js/developer.js.
- **Dependencias Expuestas:** horaDisponible, fechaDisponible, createTask, getStudentTasks, getActivityHtml, submitAssignment, saveSubmissionDraft, estado de tarea, fechaLimite.
- **Descripción del Alcance:** Definir un contrato único de disponibilidad como fecha/hora completa con zona horaria explícita. Convertir el input del docente al campo persistido esperado y devolver exactamente el mismo nombre/formato en getStudentTasks. El cliente debe ocultar/deshabilitar la entrega antes de la disponibilidad, pero el backend también debe rechazar cualquier entrega final anticipada, sin confundir disponibilidad con fecha límite. Completar los estados de programación/publicación/disponibilidad/vencimiento/cierre y su transición controlada.
- **Criterios de Aceptación:** La fecha/hora configurada se persiste y se devuelve sin pérdida de zona horaria; la UI y backend usan el mismo contrato; submitAssignment rechaza entregas antes de la disponibilidad aun con llamada directa; la fecha límite sigue calculando tardanza de forma independiente; los estados reflejan correctamente programación, disponibilidad, entrega, vencimiento y cierre. Pruebas en límites exactos, antes/después, zona horaria y bypass del cliente.
- **Estado:** [ ] Pendiente


### [AUD-NG-153] Completar las tarjetas estudiantiles con tema, recursos y estados coherentes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-153 (REQ-DOC-007).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** student-dashboard.html; js/student.js; backend/task-service/Code.gs; js/api.js.
- **Dependencias Expuestas:** renderSubjectNavigation, getActivityHtml, getStudentTasks, getStudyMaterials, tipoRecurso, tema, parcial, fechaLimite, archivoUrl.
- **Descripción del Alcance:** Completar el DTO de actividades con tema y metadatos de recursos; integrar en las tarjetas por asignatura las guías/materiales y tareas evaluables del parcial correspondiente. Excluir guías informativas de contadores de pendientes, prioridades, estados de vencimiento y penalizaciones. Mostrar por tarjeta título, asignatura, tema, parcial, fechas y estado inequívoco (pendiente, entregada, vencida), conservando la expansión por materia y el aislamiento académico.
- **Criterios de Aceptación:** Las tarjetas contienen todos los campos requeridos; guías y tareas aparecen diferenciadas y solo las tareas evaluables se cuentan como pendientes/vencidas; el enlace de descarga de guía funciona; filtros por parcial/asignatura/grado/sección siguen siendo correctos. Pruebas de guía sin entrega, tarea pendiente, tarea entregada, tarea vencida y cambio de parcial.
- **Estado:** [ ] Pendiente

### [AUD-NG-154] Implementar la jerarquía documental docente y normalización canónica de carpetas Drive
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-154 (REQ-DOC-008).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/task-service/Code.gs; backend/academic-service/Code.gs; js/student.js; js/ui-common.js.
- **Dependencias Expuestas:** DRIVE_FOLDER_ID, getOrCreateFolder, uploadFile, initiateResumableUpload, uploadChunk, reconstructFileParts, uploadResumableFile, DriveApp.
- **Descripción del Alcance:** Implementar el árbol Área/New Generation/Docentes/Asignaturas/[Nombre]/[Año]/Parcial I..IV/[Tipo]. Normalizar y sanitizar los nombres antes de buscar/crear carpetas para evitar duplicados por diferencias de mayúsculas, acentos o espacios. Aplicar el mismo destino a cargas normales y reanudables; completar el despacho y permisos de las acciones de carga; reconstruir y mover el archivo final al destino canónico y devolver el Drive fileId real, no una sessionKey.
- **Criterios de Aceptación:** Todos los tipos de archivo permitidos terminan en la carpeta correspondiente a su asignatura/año/parcial/tipo; variaciones triviales reutilizan la misma carpeta; las cargas grandes funcionan de principio a fin; la respuesta contiene Drive fileId/fileUrl válidos; no quedan archivos finales en carpetas temporales. Pruebas de ruta, duplicados, cargas pequeñas/grandes, reanudación y reemplazo.
- **Estado:** [ ] Pendiente

### [AUD-NG-155] Completar y asegurar el registro de metadatos para todas las cargas documentales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-155 (REQ-DOC-009).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/task-service/Code.gs; backend/academic-service/Code.gs; js/student.js; js/ui-common.js.
- **Dependencias Expuestas:** MetadatosArchivos, logFileMetadata, uploadFile, initiateResumableUpload, reconstructFileParts, Drive ID, ruta Drive, MIME, tamaño, metadatos académicos.
- **Descripción del Alcance:** Registrar por cada archivo lógico un único registro completo con ID, título, nombre original, nombre físico, tipo de recurso, asignatura, grado, sección, parcial, año lectivo, tema, tarea, profesor, fechas, estado, Drive ID, ruta jerárquica, MIME y tamaño. Diferenciar nombre original y físico, obtener año lectivo/tema/tipo del contexto real, registrar el destino canónico y conectar el logger a todas las rutas de carga, incluida la reanudable. Los errores de metadatos deben generar un resultado controlado y trazable, no quedar ocultos.
- **Criterios de Aceptación:** Cada archivo final tiene un registro único y completo; los fragmentos temporales no generan registros duplicados como si fueran documentos independientes; la ruta guardada corresponde a la carpeta Drive real; la carga no se confirma sin metadatos consistentes o sin una cola de reintento verificable. Pruebas de uploadFile, carga reanudable, reemplazo, metadatos faltantes y persistencia.
- **Estado:** [ ] Pendiente


### [AUD-NG-156] Implementar configuración administrativa de hora de publicación e intervalo post-clase
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-156 (REQ-DOC-010).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** developer-dashboard.html; js/developer.js; js/api.js; backend/academic-service/Code.gs; js/config.js; backend/task-service/Code.gs.
- **Dependencias Expuestas:** horaPublicacion, intervaloPostClase, ConfiguracionAcademica, updateAcademicConfig, getAcademicConfig, AUD-NG-152.
- **Descripción del Alcance:** Añadir al panel de desarrollador controles administrativos para configurar la hora de publicación y el intervalo post-clase, con validación de formato, unidad y rango. Persistir estos valores en configuración institucional, devolverlos desde el backend y hacerlos disponibles al flujo de programación de tareas. Esta tarea implementa la fuente administrativa de configuración; AUD-NG-152 implementa el contrato de disponibilidad y su enforcement en tareas.
- **Criterios de Aceptación:** El administrador puede consultar/actualizar los valores; los cambios persisten tras recargar y se aplican a nuevas programaciones; usuarios no autorizados no pueden modificarlos; la hora y el intervalo tienen zona horaria/unidad explícitas; pruebas de permisos, límites y propagación a TASK.
- **Estado:** [ ] Pendiente

### [AUD-NG-157] Corregir el cálculo integral de desempeño y representar ausencia de datos sin valores ficticios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-157 (REQ-DOC-011).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/student.js; js/api.js; backend/academic-service/Code.gs; backend/task-service/Code.gs.
- **Dependencias Expuestas:** allActivitiesData, renderStudentProgress, compositeProgress, academicPerformance, deliveryRate, punctualityRate, getStudentAttendanceSummary, ICR, GP, Mastery, proyectos, AUD-NG-121.
- **Descripción del Alcance:** Definir un modelo analítico que integre notas por asignatura, tareas, proyectos y exámenes, utilizando la penalización tardía implementada por AUD-NG-121 sin volver a aplicarla. Separar el índice de asistencia del desempeño académico. Representar calificaciones pendientes, asignaturas sin evaluación y ausencia de registros de asistencia como no disponibles, no como cero ni 100%. Corregir el cálculo de progreso sin actividades y definir métricas ICR/GP/Mastery independientes, documentadas y no redundantes.
- **Criterios de Aceptación:** Los proyectos se incluyen en el conjunto analítico; una actividad sin nota no reduce el promedio a cero; sin actividades no se genera un porcentaje compuesto ficticio; sin registros de asistencia se muestra "Sin registros"/N/A; la asistencia permanece separada; ICR, GP y Mastery tienen fórmulas y fuentes independientes; pruebas con datos completos, parciales y ausentes.
- **Estado:** [ ] Pendiente

### [AUD-NG-158] Aplicar autorización contextual a escrituras docentes y conservar historial de fechas límite
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-158 (REQ-DOC-012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/task-service/Code.gs; backend/academic-service/Code.gs; js/api.js; pruebas de seguridad académica.
- **Dependencias Expuestas:** validateRolePermission, validateContextualAccess, getDynamicPermissionsForRole, createTask, updateTask, createStudyMaterial, AsignacionesDocentes, _verifiedUserId, fechaLimite, historial de tareas.
- **Descripción del Alcance:** Aplicar ABAC server-side a todas las escrituras docentes. Derivar profesorId/autorId exclusivamente de la sesión verificada y comprobar que asignatura, grado y sección pertenecen a asignaciones vigentes del docente. Verificar propiedad/ámbito antes de editar o eliminar una tarea/material. Añadir historial append-only de cambios de fecha límite con valor anterior/nuevo, actor verificado, timestamp y motivo. Coordinar con AUD-NG-001/AUD-NG-004 para token y secreto, y con TASK-085/TASK-142 para privacidad documental, sin duplicar esos alcances.
- **Criterios de Aceptación:** Un profesor no puede crear, editar ni eliminar tareas/materiales fuera de sus asignaciones aunque manipule el payload; el servidor deriva identidad y ámbito de claims verificados; updateTask rechaza tareas de otro profesor; cada cambio de fecha límite conserva historial inmutable con actor/fecha/motivo; pruebas negativas con dos docentes y dos secciones, modificación de IDs y múltiples cambios de fecha.
- **Estado:** [ ] Pendiente


### [AUD-NG-159] Proteger logoutUser y revocación de sesiones contra revocación arbitraria de cuentas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-159 (auditoría de completadas.md, TAREA-01).
- **Severidad/Clasificación:** Crítico (P0).
- **Archivos Involucrados:** backend/user-service/Code.gs; js/auth.js; js/api.js; js/ui-common.js.
- **Dependencias Expuestas:** PUBLIC_ACTIONS, validateRolePermission, logoutUser, revokeUserSession, verifySessionToken, generateSessionToken, loginUser, CacheService, handleLogout, handleSessionExpired, fetchApi.
- **Descripción del Alcance:** Eliminar el bypass de autenticación para logoutUser. Exigir un token de sesión válido y derivar userId/sessionId exclusivamente de sus claims verificados. El cierre ordinario debe revocar únicamente la sesión actual. Las revocaciones globales por userId deben quedar restringidas a una operación administrativa protegida, con motivo, actor verificado y auditoría. La interfaz debe invocar el cierre remoto antes de eliminar el estado local; no basta con borrar localStorage/sessionStorage.
- **Criterios de Aceptación:**
  - Una llamada sin token o con token inválido no puede revocar ninguna sesión.
  - Un usuario solo puede cerrar la sesión identificada por sus propios claims; manipular userId/sessionId en el payload no cambia el objetivo.
  - Una revocación global requiere rol/permiso administrativo explícito y deja actor, objetivo, motivo y timestamp auditables.
  - Un usuario puede autenticarse de nuevo después de una revocación de sesión ordinaria; el cierre de una sesión no bloquea tokens nuevos.
  - La UI llama logoutUser con la credencial vigente, espera respuesta y limpia el estado local; los errores de sesión revocada/expirada activan el manejador de cierre local.
  - Pruebas negativas: llamada anónima con userId ajeno, sessionId ajeno, token inválido más userId, token válido con IDs manipulados y revocación administrativa autorizada.
- **Relaciones:** AUD-NG-001 (propagación del token), AUD-NG-005 (revocación coherente entre servicios), TAREA-01, FASE2-T01 y TAREA-F4-P0-03.
- **Ampliación C1.74:** handleLogout en ui-common.js solo borra claves locales y redirige; no llama a logoutUser. handleSessionExpired también limpia estado local, pero api.js no invoca ese manejador al recibir AUTH_PERMISSION_DENIED ni un código específico de sesión revocada. auth.js no conserva sessionToken y api.js no lo transmite, según AUD-NG-001. La revocación backend sigue además limitada al ScriptCache USER, según AUD-NG-005.
- **Ampliación C1.86 / TAREA-F4-P2-02:** Se revalidó que `logoutUser` sigue incluido en `PUBLIC_ACTIONS` (USER 922-925) y acepta `userId/sessionId` del payload; si el token se proporciona, los claims solo rellenan los identificadores que falten, no sustituyen identificadores manipulados. `handleLogout` (ui-common.js 225-235) elimina datos locales y redirige sin llamar a logoutUser. Se confirma el alcance previamente registrado; no crear duplicado.
- **Estado:** [ ] Pendiente

### [AUD-NG-160] Revalidar el rol vigente o invalidar tokens después de cambios de privilegios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-160 (auditoría de completadas.md, FASE2-T01).
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/task-service/Code.gs; backend/exam-service/Code.gs.
- **Dependencias Expuestas:** generateSessionToken, verifySessionToken, claims.role, Usuarios, CacheService, dispatchSecurityEvent, revocación de sesiones.
- **Descripción del Alcance:** Garantizar que los cambios de rol o privilegios se apliquen a sesiones ya emitidas. Revalidar el rol/versión vigente desde una fuente autoritativa en cada servicio, o invalidar coordinadamente las sesiones activas cuando cambie el rol. No depender únicamente del claim role emitido al iniciar sesión.
- **Criterios de Aceptación:**
  - Un usuario degradado no conserva permisos del rol anterior mediante un token todavía vigente.
  - Los cambios de rol, asignación o revocación de privilegios se propagan a USER, ACADEMIC, ACCOUNTING, TASK y EXAM dentro del plazo documentado.
  - Los tokens antiguos se rechazan tras el cambio; los nuevos tokens reflejan el rol vigente.
  - Las cachés de rol/estado usan claves por usuario y versión y se invalidan coordinadamente.
  - Pruebas con token emitido antes del cambio, rol degradado/promovido, caché caliente/fría y llamadas directas a cada microservicio.
- **Relaciones:** AUD-NG-003 (vigencia de token), AUD-NG-005 (revocación y coherencia de estado), AUD-NG-159 (logout no autorizado), FASE2-T01 y TAREA-F4-P0-03.
