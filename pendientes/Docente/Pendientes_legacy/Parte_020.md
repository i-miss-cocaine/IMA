- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateContextualAccess, validateRolePermission, getAcademicConfig, updateAcademicConfig, _verifiedUserId.
- **Descripción del Alcance:** El rol Profesor puede leer y actualizar la configuración, pero getAcademicConfig confía en payload.profesorId y updateAcademicConfig en fullScope.profesorId. El control contextual no vincula esos campos con _verifiedUserId.
- **Criterios de Aceptación:** Para Profesor, el backend deriva profesorId de la sesión y rechaza IDs de terceros; los roles administrativos usan una política explícita; pruebas negativas demuestran que un docente no puede leer ni modificar la configuración de otro.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-113 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-113] Completar la clave Upsert de configuración académica con el parcial
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-113 (CONF-001).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión de configuración académica.
- **Dependencias Expuestas:** `updateAcademicConfig`, `ConfiguracionAcademica`, `hierarchicalAssignments`, `finalConfigMap`, `saveToAcademicHistory`.
- **Descripción del Alcance:** El Upsert actual busca `oldRow` por profesor, grado, sección, asignatura y tema, pero no incluye el parcial; la clave de `finalConfigMap` tampoco incluye el parcial. Al configurar el mismo contexto en otro parcial puede reutilizarse y sobrescribirse una fila de un periodo distinto. Incorporar el parcial normalizado a la clave de búsqueda y de persistencia, y conservar las filas del mismo profesor que pertenezcan a otros parciales al reconstruir la hoja. Mantener Parcial y Unidad como campos independientes.
- **Criterios de Aceptación:** Dos parciales con el mismo grado/sección/asignatura/tema/profesor generan dos contextos diferenciados; actualizar un parcial modifica exclusivamente su fila; no se pierden filas de otros parciales ni se crean duplicados al repetir la operación; pruebas cubren ruta jerárquica y ruta de producto cartesiano.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-115 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-115] Aplicar el parcial vigente en todos los niveles de navegación docente
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-115 (NAV-002).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/teacher.js`; `backend/academic-service/Code.gs`; pruebas de regresión de navegación docente.
- **Dependencias Expuestas:** `renderGrados`, `renderSecciones`, `renderAsignaturas`, `window.GLOBAL_SCOPE`, `GranularConfig`, `getAcademicConfig`.
- **Descripción del Alcance:** `renderGrados` usa `GLOBAL_SCOPE.GradoActual`, que el backend construye con filas de todos los parciales del profesor; `renderSecciones` filtra GranularConfig solo por grado. Aplicar el parcial activo también al conjunto de grados y secciones, derivando ambos desde registros de `GranularConfig` cuyo `parcial` coincida con `GLOBAL_SCOPE.ParcialActual`. Mantener el filtro actual de asignaturas por parcial, grado y sección.
- **Criterios de Aceptación:** Con dos parciales que contengan grados/secciones diferentes, la navegación del docente muestra únicamente grados, secciones y asignaturas del parcial activo; cambiar el parcial actualiza los tres niveles; no se recuperan elementos históricos como fallback; pruebas cubren datos multi-parcial.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-118 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-118] Completar navegación jerárquica con secciones dinámicas y salto automático
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-118 (REQ-EXP-003).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/teacher.js`; `teacher-dashboard.html`; pruebas de regresión de navegación académica.
- **Dependencias Expuestas:** `initAssignmentBuilder`, `window.GLOBAL_SCOPE`, `GranularConfig`, `renderGrados`, `renderSecciones`, `renderAsignaturas`, `pushNav` y `renderCurrentLevel`.
- **Descripción del Alcance:** El constructor de asignaciones presenta secciones fijas A/B/C en lugar de derivarlas de la configuración académica vigente. La navegación observada agrega el nivel Secciones mediante pushNav y no se encontró una condición que omita automáticamente ese nivel cuando el grado tiene una sola sección. Derivar las secciones del contexto configurado y permitir el salto directo a Asignaturas cuando solo exista una sección autorizada, conservando el contexto grado/sección en el estado e historial de navegación.
- **Criterios de Aceptación:** Los grados con una sección pasan directamente a Asignaturas con la sección correcta; los grados con varias secciones muestran el selector; el constructor solo ofrece secciones realmente configuradas para el grado/parcial; atrás/adelante del navegador restaura el contexto; pruebas cubren cero, una y varias secciones.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-119 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-119] Aislar el cierre de año al docente autenticado y sus entregas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-119 (REQ-EXP-005).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `js/teacher.js`.
- **Dependencias Expuestas:** `closeAcademicYear`, `validateRolePermission`, `validateContextualAccess`, `ROLE_PERMISSIONS`, `Tareas`, `Entregas`, `ConfiguracionAcademica` y DriveApp.
- **Descripción del Alcance:** La acción `closeAcademicYear` está permitida al rol Profesor y recibe `profesorId` desde el payload sin vincularlo a `_verifiedUserId`. Además, el bucle de Entregas elimina todas las filas, sin filtrar por las tareas del profesor. Vincular el cierre granular a la identidad verificada y resolver el propietario de cada entrega mediante su tarea antes de borrar filas o archivos. El cierre global debe quedar reservado a roles administrativos autorizados.
- **Criterios de Aceptación:** Un profesor solo puede cerrar su propio ámbito; no puede enviar el ID de otro docente; el cierre de un docente no elimina entregas, archivos, tareas ni configuración de terceros; solo roles administrativos pueden ejecutar el cierre global; una prueba con dos docentes demuestra aislamiento completo.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-121 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-121] Aplicar en servidor la penalización del 50% por entrega tardía
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-121 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `js/teacher.js`; pruebas de calificación.
- **Dependencias Expuestas:** `submitAssignment`, `gradeSubmission`, `EntregadaTarde`, `fechaLimite` y cálculo de calificación.
- **Descripción del Alcance:** `submitAssignment` identifica una entrega posterior a `fechaLimite` y cambia su estado a `EntregadaTarde`, pero no aplica el factor del 50%. `gradeSubmission` guarda directamente la calificación enviada por el cliente, sin cálculo ni validación server-side. Implementar la regla en servidor y conservar nota base y nota final para evitar manipulación desde el navegador o aplicación doble.
- **Criterios de Aceptación:** Una entrega a tiempo conserva el 100% de la nota base; una entrega tardía recibe exactamente el 50%; re-calificar no vuelve a reducir la nota; el servidor calcula el resultado independientemente del cliente; pruebas cubren límite horario, zona horaria y reintentos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-122 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-122] Aplicar ámbito docente en todas las operaciones de asistencia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-122 (REQ-EXP-004).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de seguridad de asistencia.
- **Dependencias Expuestas:** `openAttendanceSession`, `saveClassAttendance`, `bulkApplyAttendanceStatus`, `getClassAttendance`, `saveDailyAttendance`, `getDailyAttendance`, `getBatchAttendanceRecords`, `validateContextualAccess` y `validateAcademicResponsibilityAndScopeAccess`.
- **Descripción del Alcance:** Las acciones de asistencia están permitidas al rol Profesor, pero las funciones reciben grado, sección, sesión y userIds desde el payload sin comprobar que correspondan a asignaciones del docente autenticado. `getDailyAttendance` ignora grado/sección y devuelve todas las filas del día; `getClassAttendance` filtra solo por sesionId y devuelve todo si se omite. Implementar autorización contextual server-side con `_verifiedUserId` y asignaciones docentes para lecturas y escrituras.
- **Criterios de Aceptación:** Un docente solo consulta y modifica sesiones, estudiantes, grados, secciones y asignaturas de su asignación vigente; los filtros se aplican en servidor; se rechazan sesiones ajenas y userIds fuera del grupo; Dirección/Administrador conservan el alcance institucional; pruebas negativas con dos docentes y grupos distintos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-124 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-124] Validar propiedad y conservar historial de rectificaciones de calificaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-124 (REQ-EXP-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; pruebas de calificaciones.
- **Dependencias Expuestas:** `getTeacherActivity`, `getTeacherExamActivity`, `gradeSubmission`, `gradeExamSubmission`, `EntregasVersiones`, `EntregasExamen` y `_verifiedUserId`.
- **Descripción del Alcance:** Los endpoints de calificación reciben entregaId y actualizan nota/estado/comentario directamente, sin comprobar que el examen o tarea pertenezca al docente autenticado ni conservar el valor anterior de la calificación. La tabla EntregasVersiones conserva versiones de entregas, pero no las rectificaciones de nota; EntregasExamen tampoco registra historial de cambios de calificación. Vincular la operación al docente propietario y añadir historial append-only de cambios.
- **Criterios de Aceptación:** Un docente no puede calificar entregas de otro docente; cada rectificación conserva valor anterior/nuevo, actor, fecha y motivo; las consultas de actividad usan identidad verificada y ámbito asignado; pruebas cubren cambio de nota y acceso cruzado.
- **Estado:** Pendiente.

---

<!-- ID: AUD-NG-150 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-150] Reforzar la separación entre guías informativas y tareas evaluables en el servidor
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-150 (REQ-DOC-004).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/teacher.js; js/student.js; backend/task-service/Code.gs; teacher-dashboard.html.
- **Dependencias Expuestas:** tipoRecurso, getStudentTasks, getActivityHtml, createTask, submitAssignment, gradeSubmission, archivoUrl, MaterialesEducativos, hoja Tareas, hoja Entregas.
- **Descripción del Alcance:** Mantener una clasificación inequívoca de tarea evaluable, ejercicios, guía de estudio y material de apoyo. El backend debe impedir crear entregas, borradores, calificaciones o penalizaciones sobre tipos informativos. El DTO estudiantil debe incluir los metadatos de archivo necesarios para mostrar/descargar la guía y separar los recursos informativos de la cola de tareas evaluables. El formulario docente debe ofrecer los tipos admitidos y persistir el discriminador sin depender de payloads arbitrarios.
- **Criterios de Aceptación:** Una guía/material de apoyo se consulta y descarga, pero submitAssignment/saveSubmissionDraft/gradeSubmission rechazan operaciones evaluables para ese tipo. Las tareas y ejercicios evaluables conservan su flujo normal. getStudentTasks devuelve los campos requeridos por el renderer. Pruebas directas de endpoints para cada tipo y verificación de ausencia de entregas/notas/penalizaciones para guías.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-151 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-151] Calcular y validar la fecha límite a partir de la fecha impartida
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-151 (REQ-DOC-005).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** teacher-dashboard.html; js/teacher.js; backend/task-service/Code.gs.
- **Dependencias Expuestas:** create-task-class-date, create-task-due-date, fechaClase, fechaLimite, createTask, updateTask, hoja Tareas.
- **Descripción del Alcance:** Implementar la sugerencia de fecha límite como el día calendario siguiente a fechaClase, permitir modificación manual y persistir fechaClase junto a fechaLimite. Validar en servidor que ambas fechas sean válidas y que fechaLimite no sea anterior a fechaClase, tanto al crear como al editar una tarea.
- **Criterios de Aceptación:** Al seleccionar fechaClase, el formulario propone el día siguiente; el docente puede modificarlo; el servidor rechaza fecha límite anterior o fecha inválida; fechaClase y fechaLimite sobreviven a recarga. Pruebas de mismo día, día siguiente, cambio manual, fin de mes/año y fechas pasadas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-153 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-153] Completar las tarjetas estudiantiles con tema, recursos y estados coherentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-153 (REQ-DOC-007).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** student-dashboard.html; js/student.js; backend/task-service/Code.gs; js/api.js.
- **Dependencias Expuestas:** renderSubjectNavigation, getActivityHtml, getStudentTasks, getStudyMaterials, tipoRecurso, tema, parcial, fechaLimite, archivoUrl.
- **Descripción del Alcance:** Completar el DTO de actividades con tema y metadatos de recursos; integrar en las tarjetas por asignatura las guías/materiales y tareas evaluables del parcial correspondiente. Excluir guías informativas de contadores de pendientes, prioridades, estados de vencimiento y penalizaciones. Mostrar por tarjeta título, asignatura, tema, parcial, fechas y estado inequívoco (pendiente, entregada, vencida), conservando la expansión por materia y el aislamiento académico.
