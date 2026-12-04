### [AUD-NG-113] Completar la clave Upsert de configuración académica con el parcial
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-113 (CONF-001).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión de configuración académica.
- **Dependencias Expuestas:** `updateAcademicConfig`, `ConfiguracionAcademica`, `hierarchicalAssignments`, `finalConfigMap`, `saveToAcademicHistory`.
- **Descripción del Alcance:** El Upsert actual busca `oldRow` por profesor, grado, sección, asignatura y tema, pero no incluye el parcial; la clave de `finalConfigMap` tampoco incluye el parcial. Al configurar el mismo contexto en otro parcial puede reutilizarse y sobrescribirse una fila de un periodo distinto. Incorporar el parcial normalizado a la clave de búsqueda y de persistencia, y conservar las filas del mismo profesor que pertenezcan a otros parciales al reconstruir la hoja. Mantener Parcial y Unidad como campos independientes.
- **Criterios de Aceptación:** Dos parciales con el mismo grado/sección/asignatura/tema/profesor generan dos contextos diferenciados; actualizar un parcial modifica exclusivamente su fila; no se pierden filas de otros parciales ni se crean duplicados al repetir la operación; pruebas cubren ruta jerárquica y ruta de producto cartesiano.
- **Estado:** [ ] Pendiente

### [AUD-NG-114] Implementar el ciclo de vida de fechas de ConfiguracionAcademica
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-114 (DATE-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión de periodos académicos.
- **Dependencias Expuestas:** `updateAcademicConfig`, `ConfiguracionAcademica.Fecha`, `ParcialActual`, `currentMonth`, `PeriodosAcademicos`.
- **Descripción del Alcance:** La ruta heredada asigna únicamente el nombre del mes actual a la columna Fecha y no actualiza la fecha del parcial anterior con un intervalo de inicio y fin. Implementar el ciclo requerido: al crear un parcial, registrar el mes de inicio; al configurar el siguiente, cerrar el periodo anterior con su intervalo (mes inicial - mes final), sin alterar registros de otros docentes ni perder la fecha inicial. Evaluar explícitamente la interoperabilidad con la tabla PeriodosAcademicos existente para evitar dos fuentes de verdad.
- **Criterios de Aceptación:** El primer registro conserva su mes de inicio; al pasar al siguiente parcial, el anterior obtiene el intervalo esperado y el nuevo registra el mes actual; la operación es idempotente y no cambia otros contextos; pruebas cubren cambio secuencial de parciales, repetición y periodos con datos heredados.
- **Estado:** [ ] Pendiente

### [AUD-NG-115] Aplicar el parcial vigente en todos los niveles de navegación docente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-115 (NAV-002).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/teacher.js`; `backend/academic-service/Code.gs`; pruebas de regresión de navegación docente.
- **Dependencias Expuestas:** `renderGrados`, `renderSecciones`, `renderAsignaturas`, `window.GLOBAL_SCOPE`, `GranularConfig`, `getAcademicConfig`.
- **Descripción del Alcance:** `renderGrados` usa `GLOBAL_SCOPE.GradoActual`, que el backend construye con filas de todos los parciales del profesor; `renderSecciones` filtra GranularConfig solo por grado. Aplicar el parcial activo también al conjunto de grados y secciones, derivando ambos desde registros de `GranularConfig` cuyo `parcial` coincida con `GLOBAL_SCOPE.ParcialActual`. Mantener el filtro actual de asignaturas por parcial, grado y sección.
- **Criterios de Aceptación:** Con dos parciales que contengan grados/secciones diferentes, la navegación del docente muestra únicamente grados, secciones y asignaturas del parcial activo; cambiar el parcial actualiza los tres niveles; no se recuperan elementos históricos como fallback; pruebas cubren datos multi-parcial.
- **Estado:** [ ] Pendiente

### [AUD-NG-116] Definir y verificar la semántica temporal de HistorialAcademico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-116 (POST-001).
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`; pruebas de transición de parcial.
- **Dependencias Expuestas:** `saveToAcademicHistory`, `HistorialAcademico.Fecha`, `ConfiguracionAcademica.Fecha`, `PeriodosAcademicos`.
- **Descripción del Alcance:** La implementación actual guarda en HistorialAcademico el mes de registro como instantánea y no modifica las filas históricas al configurar un parcial posterior. La tarea histórica solicitó confirmar si esa hoja debe representar un hito (snapshot) o un intervalo. Formalizar la decisión funcional antes de alterar datos históricos y contrastarla con el modelo PeriodosAcademicos; no inferir ni cambiar la semántica sin aprobación.
- **Criterios de Aceptación:** Existe una decisión documentada y aprobada sobre snapshot o intervalo; una prueba en entorno controlado realiza una transición real entre parciales y demuestra el comportamiento esperado; no se reescriben registros históricos productivos durante la validación.
- **Estado:** [ ] Pendiente


### [AUD-NG-117] Inspeccionar el libro de referencia y conciliar sus datos con el modelo académico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-117 (REQ-EXP-002).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/Spreadsheet/AREA DE INFORMATICA IMA.xlsx`; `backend/academic-service/Code.gs`; `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `ConfiguracionAcademica`, `HistorialAcademico`, `Tareas`, `Entregas`, claves primarias, índices y relaciones entre entidades.
- **Descripción del Alcance:** El libro XLSX de referencia está versionado en el repositorio, pero su contenido binario no pudo inspeccionarse con el conector GitHub disponible; tampoco se accedió al Spreadsheet operativo. Realizar la revisión manual del libro y contrastar las hojas, encabezados, tipos, claves, relaciones y registros con el modelo vigente de los microservicios. Documentar discrepancias sin modificar datos productivos.
- **Criterios de Aceptación:** Se registra inventario de hojas y columnas, claves primarias/foráneas o claves lógicas, duplicados y relaciones; se compara el libro de referencia con el esquema vigente 9/8 y los modelos Tareas/Entregas; se adjunta evidencia reproducible y se identifican divergencias; no se borran ni migran registros sin autorización.
- **Estado:** [ ] Pendiente

### [AUD-NG-118] Completar navegación jerárquica con secciones dinámicas y salto automático
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-118 (REQ-EXP-003).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/teacher.js`; `teacher-dashboard.html`; pruebas de regresión de navegación académica.
- **Dependencias Expuestas:** `initAssignmentBuilder`, `window.GLOBAL_SCOPE`, `GranularConfig`, `renderGrados`, `renderSecciones`, `renderAsignaturas`, `pushNav` y `renderCurrentLevel`.
- **Descripción del Alcance:** El constructor de asignaciones presenta secciones fijas A/B/C en lugar de derivarlas de la configuración académica vigente. La navegación observada agrega el nivel Secciones mediante pushNav y no se encontró una condición que omita automáticamente ese nivel cuando el grado tiene una sola sección. Derivar las secciones del contexto configurado y permitir el salto directo a Asignaturas cuando solo exista una sección autorizada, conservando el contexto grado/sección en el estado e historial de navegación.
- **Criterios de Aceptación:** Los grados con una sección pasan directamente a Asignaturas con la sección correcta; los grados con varias secciones muestran el selector; el constructor solo ofrece secciones realmente configuradas para el grado/parcial; atrás/adelante del navegador restaura el contexto; pruebas cubren cero, una y varias secciones.
- **Estado:** [ ] Pendiente


### [AUD-NG-119] Aislar el cierre de año al docente autenticado y sus entregas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-119 (REQ-EXP-005).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `js/teacher.js`.
- **Dependencias Expuestas:** `closeAcademicYear`, `validateRolePermission`, `validateContextualAccess`, `ROLE_PERMISSIONS`, `Tareas`, `Entregas`, `ConfiguracionAcademica` y DriveApp.
- **Descripción del Alcance:** La acción `closeAcademicYear` está permitida al rol Profesor y recibe `profesorId` desde el payload sin vincularlo a `_verifiedUserId`. Además, el bucle de Entregas elimina todas las filas, sin filtrar por las tareas del profesor. Vincular el cierre granular a la identidad verificada y resolver el propietario de cada entrega mediante su tarea antes de borrar filas o archivos. El cierre global debe quedar reservado a roles administrativos autorizados.
- **Criterios de Aceptación:** Un profesor solo puede cerrar su propio ámbito; no puede enviar el ID de otro docente; el cierre de un docente no elimina entregas, archivos, tareas ni configuración de terceros; solo roles administrativos pueden ejecutar el cierre global; una prueba con dos docentes demuestra aislamiento completo.
- **Estado:** [ ] Pendiente

### [AUD-NG-120] Implementar respaldo real y cierre completo de tareas y exámenes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-120 (REQ-EXP-005).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; `teacher-dashboard.html`; `js/teacher.js`.
- **Dependencias Expuestas:** `closeAcademicYear`, `generateAcademicArchiveZip`, `Examenes`, `PreguntasExamen`, `EntregasExamen`, `Tareas`, `Entregas`, DriveApp y `Log_Cierres`.
- **Descripción del Alcance:** La interfaz ofrece formatos ZIP/RAR/7Z y anuncia un respaldo, pero `closeAcademicYear` solo genera un identificador ficticio `BACKUP-` y registra el formato; no crea un archivo. La acción `generateAcademicArchiveZip` aparece en el enrutador pero no existe una función en el microservicio. El cierre elimina Tareas, Entregas y configuración, pero no Examenes, PreguntasExamen ni EntregasExamen. Completar el respaldo antes de la purga, definir formatos realmente soportados y sincronizar el alcance de limpieza con la interfaz. No borrar referencias de entrega si el movimiento del archivo a papelera falla.
- **Criterios de Aceptación:** El respaldo existe y puede verificarse antes de borrar datos; incluye manifiesto y conteos de tareas, entregas, exámenes y archivos; los formatos ofrecidos funcionan o se limitan a los soportados; el cierre limpia todos los módulos acordados; los errores de Drive producen resultado parcial y preservan referencias; el log registra el ID real del respaldo y resultados verificables.
- **Estado:** [ ] Pendiente

### [AUD-NG-121] Aplicar en servidor la penalización del 50% por entrega tardía
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-121 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `js/teacher.js`; pruebas de calificación.
- **Dependencias Expuestas:** `submitAssignment`, `gradeSubmission`, `EntregadaTarde`, `fechaLimite` y cálculo de calificación.
- **Descripción del Alcance:** `submitAssignment` identifica una entrega posterior a `fechaLimite` y cambia su estado a `EntregadaTarde`, pero no aplica el factor del 50%. `gradeSubmission` guarda directamente la calificación enviada por el cliente, sin cálculo ni validación server-side. Implementar la regla en servidor y conservar nota base y nota final para evitar manipulación desde el navegador o aplicación doble.
- **Criterios de Aceptación:** Una entrega a tiempo conserva el 100% de la nota base; una entrega tardía recibe exactamente el 50%; re-calificar no vuelve a reducir la nota; el servidor calcula el resultado independientemente del cliente; pruebas cubren límite horario, zona horaria y reintentos.
- **Estado:** [ ] Pendiente

### [AUD-NG-122] Aplicar ámbito docente en todas las operaciones de asistencia
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-122 (REQ-EXP-004).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de seguridad de asistencia.
- **Dependencias Expuestas:** `openAttendanceSession`, `saveClassAttendance`, `bulkApplyAttendanceStatus`, `getClassAttendance`, `saveDailyAttendance`, `getDailyAttendance`, `getBatchAttendanceRecords`, `validateContextualAccess` y `validateAcademicResponsibilityAndScopeAccess`.
- **Descripción del Alcance:** Las acciones de asistencia están permitidas al rol Profesor, pero las funciones reciben grado, sección, sesión y userIds desde el payload sin comprobar que correspondan a asignaciones del docente autenticado. `getDailyAttendance` ignora grado/sección y devuelve todas las filas del día; `getClassAttendance` filtra solo por sesionId y devuelve todo si se omite. Implementar autorización contextual server-side con `_verifiedUserId` y asignaciones docentes para lecturas y escrituras.
- **Criterios de Aceptación:** Un docente solo consulta y modifica sesiones, estudiantes, grados, secciones y asignaturas de su asignación vigente; los filtros se aplican en servidor; se rechazan sesiones ajenas y userIds fuera del grupo; Dirección/Administrador conservan el alcance institucional; pruebas negativas con dos docentes y grupos distintos.
- **Estado:** [ ] Pendiente

### [AUD-NG-123] Restringir la consulta de asistencia de padres y tutores a sus representados
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-123 (REQ-EXP-004).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; módulo de relaciones familiares.
- **Dependencias Expuestas:** `getDailyAttendance`, `getClassAttendance`, `getStudentAttendanceSummary`, `ROLE_PERMISSIONS`, `validateContextualAccess` y `RelacionesFamiliares`.
- **Descripción del Alcance:** Los roles Padre, Tutor y Responsable tienen permisos para consultar asistencia. `getDailyAttendance` devuelve todos los registros de una fecha, `getClassAttendance` puede devolver todos los registros si no se envía sesionId y `getStudentAttendanceSummary` acepta cualquier userId. La validación contextual restringe al propio estudiante, pero no comprueba la relación familiar de estos roles. Validar cada consulta contra los vínculos activos del titular y denegar consultas institucionales amplias.
- **Criterios de Aceptación:** Un padre/tutor solo puede consultar los estudiantes vinculados y vigentes; no puede consultar otro userId ni la asistencia completa de una fecha/grupo; estudiantes solo ven su propia información; pruebas cruzadas con dos familias.
- **Estado:** [ ] Pendiente

### [AUD-NG-124] Validar propiedad y conservar historial de rectificaciones de calificaciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-124 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; pruebas de calificaciones.
- **Dependencias Expuestas:** `getTeacherActivity`, `getTeacherExamActivity`, `gradeSubmission`, `gradeExamSubmission`, `EntregasVersiones`, `EntregasExamen` y `_verifiedUserId`.
- **Descripción del Alcance:** Los endpoints de calificación reciben entregaId y actualizan nota/estado/comentario directamente, sin comprobar que el examen o tarea pertenezca al docente autenticado ni conservar el valor anterior de la calificación. La tabla EntregasVersiones conserva versiones de entregas, pero no las rectificaciones de nota; EntregasExamen tampoco registra historial de cambios de calificación. Vincular la operación al docente propietario y añadir historial append-only de cambios.
