# Plan Maestro IMA — Ciclo 4, parte activa 025
**Tarea matriz:** C4-003 — deduplicación semántica y reconciliación global.  
**Fecha:** 2026-12-05 · **Norma única:** `Normas_Desarollo.md` 1.11.  
**Estado:** tres requisitos independientes preservados; relaciones con TASK-153 y servicios académicos registradas.

## Fuente y mapa histórico
Fuente primaria: `pendientes/Docente/Pendientes_legacy/Parte_020.md`, blob `5c7bd119b73215dc1e0e134294d16fdd87464d9b` (AUD-NG-122, AUD-NG-124, AUD-NG-150).  
Mapa histórico: AUD-NG-122 y AUD-NG-124 en `Auditoría/legacy/PLAN_MAESTRO_IMPLEMENTACION_legacy_Parte_013.md`; AUD-NG-150 en parte 005. AUD-NG-124 también se mantiene como alcance separado en referencias de la parte histórica 061. Ninguno de los tres IDs aparece en las partes activas 001–024; se incorporan aquí sin alterar las fuentes.

## Clasificación de relaciones
- AUD-NG-122: requisito de ámbito docente para asistencia académica. RELACIONADO con TASK-153 (aislamiento/ownership) pero no duplicado de TASK-008/F17-TASK02, que integra novedades económicas en nómina.
- AUD-NG-124: propiedad de calificaciones y auditoría append-only. RELACIONADO con TASK-153 y servicios TASK/EXAM, pero mantiene criterios propios de autoría docente e historial de rectificaciones.
- AUD-NG-150: clasificación de recursos informativos vs evaluables. RELACIONADO con los endpoints de TASK-Service; no es duplicado de AUD-NG-124 porque regula tipo de recurso y operaciones permitidas, no propiedad/historial de calificación.
- AUD-NG-140 se encuentra en la matriz TASK-153, parte activa 012; no se fusiona con estos tres IDs.

---

## AUD-NG-122 — Aplicar ámbito docente en todas las operaciones de asistencia
**Área:** Docente / Operación escolar · **Severidad:** Crítica · **Prioridad:** no explícita en fuente · **Estado:** Pendiente.  
**Componentes:** `backend/academic-service/Code.gs`, pruebas de seguridad de asistencia.  
**Dependencias:** `openAttendanceSession`, `saveClassAttendance`, `bulkApplyAttendanceStatus`, `getClassAttendance`, `saveDailyAttendance`, `getDailyAttendance`, `getBatchAttendanceRecords`, `validateContextualAccess`, `validateAcademicResponsibilityAndScopeAccess`.

### Requisitos
1. Todas las lecturas/escrituras de asistencia derivan el actor desde `_verifiedUserId` y las asignaciones docentes vigentes; no confiar en grado, sección, sesión ni userIds arbitrarios del payload.
2. `getDailyAttendance` debe filtrar grado/sección y ámbito; no devolver todas las filas del día.
3. `getClassAttendance` debe comprobar sesión y asignación del docente; omitir `sesionId` no puede devolver el conjunto global.
4. `openAttendanceSession`, `saveClassAttendance`, `bulkApplyAttendanceStatus`, `saveDailyAttendance` y `getBatchAttendanceRecords` validan contexto/ownership en servidor.
5. Dirección/Administrador conservan el alcance institucional autorizado.

### Criterios de aceptación
- Un docente solo consulta/modifica sesiones, estudiantes, grados, secciones y asignaturas de su asignación vigente.
- Los filtros se aplican en servidor; sesiones ajenas y userIds fuera del grupo se rechazan.
- Pruebas negativas con dos docentes y grupos distintos; no hay lectura global por filtros omitidos.

---

## AUD-NG-124 — Validar propiedad y conservar historial de rectificaciones de calificaciones
**Área:** Docente / Calificaciones y rúbricas · **Severidad:** Alta · **Prioridad:** no explícita en fuente · **Estado:** Pendiente.  
**Componentes:** `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, pruebas de calificaciones.  
**Dependencias:** `getTeacherActivity`, `getTeacherExamActivity`, `gradeSubmission`, `gradeExamSubmission`, `EntregasVersiones`, `EntregasExamen`, `_verifiedUserId`.

### Requisitos
1. Verificar que cada entrega/examen pertenece al docente autenticado y a su ámbito vigente antes de modificar nota, estado o comentario.
2. Derivar identidad desde `_verifiedUserId`; no confiar en IDs de entrega ni claims del cliente para autorizar.
3. Añadir historial append-only de rectificaciones de nota; conservar valor anterior/nuevo, actor, fecha y motivo.
4. Las consultas de actividad docente aplican identidad y ámbito asignado.
5. Mantener separados el historial de versiones de entregas y el historial de cambios de calificación; no asumir que `EntregasVersiones` cubre las rectificaciones de nota.

### Criterios de aceptación
- Un docente no puede calificar entregas de otro docente.
- Cada rectificación conserva valor anterior/nuevo, actor, fecha y motivo.
- Consultas y mutaciones usan identidad verificada y ámbito vigente.
- Pruebas cubren acceso cruzado, cambio de nota y persistencia append-only.

### Trazabilidad histórica
La parte histórica 061 mantiene AUD-NG-124 como alcance separado de AUD-NG-165 (privacidad/versiones/baja lógica) y AUD-NG-158 (autoría/ámbito). No se hereda cierre ni evidencia de esos otros requisitos.

---

## AUD-NG-150 — Separar guías informativas de tareas evaluables en el servidor
**Área:** Docente / Materiales y tareas · **Severidad:** Alta · **Prioridad:** no explícita en fuente · **Estado:** Pendiente.  
**Componentes:** `js/teacher.js`, `js/student.js`, `backend/task-service/Code.gs`, `teacher-dashboard.html`.  
**Dependencias:** `tipoRecurso`, `getStudentTasks`, `getActivityHtml`, `createTask`, `submitAssignment`, `gradeSubmission`, `archivoUrl`, `MaterialesEducativos`, hojas `Tareas` y `Entregas`.

### Requisitos
1. Mantener discriminador inequívoco para tarea evaluable, ejercicios, guía de estudio y material de apoyo.
2. El backend impide crear entregas, borradores, calificaciones o penalizaciones sobre tipos informativos, incluso mediante llamadas directas.
3. El DTO estudiantil incluye metadatos de archivo necesarios para mostrar/descargar guías y separa recursos informativos de la cola de tareas evaluables.
4. El formulario docente ofrece los tipos admitidos y persiste el discriminador; no depender de payloads arbitrarios.

### Criterios de aceptación
- Una guía/material se consulta y descarga, pero `submitAssignment`, `saveSubmissionDraft` y `gradeSubmission` rechazan operaciones evaluables para ese tipo.
- Tareas y ejercicios evaluables conservan el flujo normal.
- `getStudentTasks` devuelve los campos requeridos por el renderer.
- Pruebas directas de endpoints por tipo y verificación de que guías no generan entregas, notas ni penalizaciones.

---

## Restricciones de reconciliación
- Mantener los tres IDs separados: sus objetivos y criterios no son duplicados entre sí.
- Las relaciones con TASK-153 no permiten declarar automáticamente satisfechos sus criterios globales.
- No se registra evidencia de implementación o pruebas que no esté presente en las fuentes; estado de los tres requisitos: Pendiente.
- No se modificó código ni se retiraron documentos fuente.
