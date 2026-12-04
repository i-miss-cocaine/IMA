- **Archivos:** backend/academic-service/Code.gs; backend/exam-service/Code.gs; js/teacher.js; js/student.js; teacher-dashboard.html.
- **Problema:** calificaciones identificadas solo por evaluacionId+userId; consultas sin filtro completo por periodo/asignatura; ponderaciones duplicadas/hardcodeadas; cálculo unificado con validaciones insuficientes; rúbricas/competencias sin esquema ni integración UI; cierre/publicación y rectificación sin transición/autoridad contextual verificable; recuperación CAT-GLOBAL; boletines desconectados de la fuente consolidada y equivalencia SACE no acreditada.
- **Criterios:** clave contextual estable; validar configuración de ponderaciones y notas; cálculo server-side único con pendientes distintos de cero; rúbricas analíticas y competencias vinculadas a catálogos; revisión/publicación/cierre/rectificación con permisos y transiciones verificadas; recuperación asociada a calificación real; boletines oficiales desde notas consolidadas y compatibilidad SACE demostrable.
- **Tareas relacionadas (no duplicadas):** AUD-NG-002 (propiedad y consulta), AUD-NG-158 (ABAC docente), AUD-NG-124 (historial de calificaciones de entregas, no del libro consolidado).
- **Estado:** Pendiente.

Hallazgo nuevo: AUD-NG-167. Progreso de auditoría: 18/183; 165 pendientes. Siguiente tarea: TAREA-13.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `js/student.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Configuración curricular, servicios de tareas y exámenes, rúbricas, calificaciones y boletines.
- **Descripción del Alcance:**
  1. Relacionar tareas, exámenes y proyectos con criterios institucionales.
  2. Ponderaciones configurables por asignatura y periodo.
  3. Rúbricas analíticas con niveles de desempeño y comentarios cualitativos.
  4. Estados de calificación: pendientes, provisionales, publicadas, rectificadas, cerradas.
  5. Inalterabilidad de periodos cerrados y procedimientos autorizados de rectificación con historial auditorable.
  6. Reglas de recuperación, nivelación y reevaluación.
  7. Compatibilidad con boletines oficiales SACE y cuadro de honor.
- **Criterios de Aceptación:**
  - Las calificaciones se calculan de acuerdo con las ponderaciones configuradas.
  - Las notas pendientes no se interpretan como cero salvo que la regla institucional lo establezca.
  - Las rectificaciones preservan el historial anterior.
  - Los periodos cerrados no se modifican mediante operaciones ordinarias.
  - Los docentes no pueden modificar notas de estudiantes fuera de su ámbito autorizado.
  - Los boletines y los historiales coinciden con las calificaciones consolidadas.
  - Las escalas de distintos programas curriculares pueden coexistir sin confusión.
- **Estado:** Pendiente

---

<!-- ID: TAREA-13 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-13] Ampliación de criterios derivada de TAREA-13 (2026-11-05)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **AUD-NG-164:** usar OfertaAcademica como fuente canónica de ofertas; eliminar la divergencia de lectura con OfertasAcademicas y conservar IDs estables en área/asignatura/plan/oferta.
- **AUD-NG-158:** incorporar ABAC a asignación, consulta y baja de docentes por área/oferta/grado/sección/periodo; derivar actor de claims verificados para sustituciones, preferencias, horarios y excepciones; validar asignaciones vigentes antes de leer o modificar.

### [AUD-NG-168] Unificar el modelo de asignaciones docentes, carga horaria y planificación de horarios
- **Origen:** Auditoría de completadas.md / TAREA-13.
- **Severidad:** Alto (P1).
- **Archivos:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Problema:** las funciones de ofertas usan OfertaAcademica mientras la planificación departamental usa OfertasAcademicas; HorariosClase se escribe con una estructura que getClassSchedules interpreta con índices distintos; sustituciones consultan columnas equivocadas y usan estados Activa/Activo inconsistentes; carga, conflictos y ocupación ignoran año/periodo o incluyen estados no vigentes; asignación por área no está integrada en la interfaz; el mapa departamental representa un único docente por oferta.
- **Criterios:** fuente canónica de ofertas; relación docente-área-asignatura-oferta-grupo-año/periodo; asignaciones compartidas y sustituciones con vigencia; esquema único de horarios; filtros por año/periodo y estado; detección de conflictos verificable; carga calculada solo con bloques vigentes; reportes departamentales/vacantes basados en relaciones canónicas.
- **Tareas relacionadas (no duplicadas):** AUD-NG-164 (catálogo curricular y ofertas), AUD-NG-158 (ABAC docente y actor verificado).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-168. Progreso de auditoría: 19/183; 164 pendientes. Siguiente tarea: TAREA-14.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & D)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Tarea 08, catálogo de asignaturas, departamentos, oferta académica y horarios.
- **Descripción del Alcance:**
  1. Asignar responsables a los departamentos académicos.
  2. Asociar docentes con áreas, asignaturas, grados y secciones.
  3. Definir cargas horarias y límites configurables por docente.
  4. Detección automática de conflictos de horario y solapamiento de aulas.
  5. Asignaciones compartidas o docentes sustitutos.
  6. Vistas de planificación de carga académica por departamento y detección de vacantes.
- **Criterios de Aceptación:**
  - Cada asignación está vinculada a una asignatura, grupo, periodo y docente.
  - Los conflictos detectados se muestran antes de confirmar una asignación incompatible.
  - Los cambios no modifican retroactivamente las calificaciones ni las entregas históricas.
  - Los docentes visualizan únicamente sus asignaciones autorizadas.
  - La Dirección puede identificar vacantes, conflictos y carga académica por área.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-006 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-006.md ; completadas.md -->
### [ ] [TAREA-F6-006] Crear una plantilla de microservicio académico reutilizable para múltiples áreas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 plantilla reutilizable para siete áreas | Parcial | hay catálogo seed, pero está hardcodeado y no coincide con el frontend de doce áreas. |
| R2 áreas/asignaturas/grados/secciones configurables | Parcial | hay registro de áreas, asignaturas y ofertas; faltan catálogos relacionales de grado/sección y validación. |
| R3 relaciones mediante IDs inmutables | No cumple | tareas/exámenes usan nombres y no enlazan área/instancia/oferta/periodo; IDs Date.now sin unicidad. |
| R4 preservar historial ante cambios | No cumple | asignaciones y catálogo se actualizan in-place; falta versionado/snapshot. |
| R5 docentes/estudiantes/coordinadores con alcance específico | No cumple | consultas públicas y filtros de cliente; no se aplica ámbito de coordinador. |
| R6 instancias independientes por área | No cumple | registro de metadatos sin despliegue real; Spreadsheet compartido y URLs estáticas. |
| CA-037 | No cumple | defaultAreas está codificado y diverge del frontend. |
| CA-038 | Parcial | APIs para extensiones/asignaturas/ofertas, pero no CRUD completo ni validación de relaciones. |
| CA-039 | No cumple | IDs/relaciones no son completos ni inmutables. |
| CA-040 | No cumple | no hay historial versionado de asignaciones y relaciones. |
| CA-041 | No cumple | alcance de coordinación no se aplica en consultas/operaciones. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-009 (P1 · Modularización y Reutilización)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Plantilla genérica de servicio académico y coordinaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - Dashboards y configuraciones académicas
- **Dependencias Expuestas:** `getAcademicOffers`, `getTeacherAssignments`, `getAllTasks`, `getAllExams`, `saveQuestion`
- **Descripción del Alcance:**
  Implementar una plantilla genérica y reutilizable para microservicios académicos que permita desplegar áreas independientes (Comunicaciones, Inglés, Ciencias Sociales, Ciencias, Matemáticas, Informática, Contaduría y Finanzas) utilizando configuración parametrizada sin harcodeos en el código.

  Requisitos Funcionales:
  1. Desarrollar plantilla académica desacoplada que gestione: grados, secciones, asignaturas, asignaciones docentes, tareas, exámenes, entregas, calificaciones y retroalimentación.
  2. Configurar las 7 áreas académicas iniciales mediante registros de base de datos / parámetros JSON sin condicionales de nombres fijos (`if`/`switch`) en la lógica.
  3. Implementar modelo de relaciones por IDs inmutables (Grado -> Sección -> Asignatura -> Docente/Periodo -> Tarea/Examen -> Entrega).
  4. Garantizar que los cambios de docente, sección o año no alteren retroactivamente las calificaciones históricas.
  5. Soporte para coordinaciones académicas configurables (ámbito de supervisión por área, asignatura, grado o sección sin otorgar permisos administrativos generales).
  6. Permitir que cada instancia tenga su propio proyecto Apps Script, Spreadsheet, almacenamiento Drive y configuración aislada.
- **Criterios de Aceptación:**
  - CA-037: La plantilla no contiene nombres fijos de áreas, asignaturas, docentes o secciones en la lógica de negocio.
  - CA-038: Se pueden crear áreas, asignaturas, grados, secciones y coordinaciones desde configuración sin editar código.
  - CA-039: Cada instancia gestiona sus tareas, exámenes y entregas con aislamiento total de datos.
  - CA-040: Los estudiantes solo consultan sus asignaturas matriculadas y los docentes solo sus grupos autorizados.
  - CA-041: Un coordinador supervisa sus asignaturas asignadas sin obtener privilegios en áreas ajenas ni duplicar cuenta.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-031 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-006.md ; completadas.md -->
### [ ] [TAREA-F6-031] Crear una plantilla de microservicio académico reutilizable para múltiples áreas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-061 siete áreas y materias configurables | Parcial | siete seeds hardcodeados; no sincronizados con frontend ni catálogo de materias por área. |
| CA-062 crear áreas, materias, grados, secciones y asignaciones sin código | Parcial | APIs parciales; grados/secciones son texto, no entidades administrables. |
| CA-063 relaciones por IDs inmutables | No cumple | falta areaId/instanceId/ofertaId/periodoId en tareas/exámenes. |
| CA-064 preservar calificaciones históricas | No cumple | asignaciones y catálogo mutables; sin snapshots/versiones. |
| CA-065 estudiante solo consulta materias matriculadas | No cumple | acciones públicas y grado/sección del payload sin matrícula verificada. |
| CA-066 docente solo consulta grupos asignados | No cumple | getAllTasks/getAllExams públicos y getTeacherAssignments confía en docenteUserId. |
| CA-067 coordinador solo supervisa ámbito asignado | No cumple | scope opcional y no aplicado en servicios. |
| CA-068 instancia propia de Apps Script/Spreadsheet/Drive/config | No cumple | despliegue simulado, IDs opcionales y fallback a Spreadsheet compartido. |
| CA-069 múltiples roles sin duplicar cuenta ni heredar privilegios | Parcial | existen ámbitos, pero no roles activos integrados al token/validación. |
| CA-070 funciones y módulos siguen operativos por área | No cumple | no hay routing por instancia ni pruebas reales; las consultas pueden mezclar áreas. |
| CA-151 coordinador con ámbito configurable | Parcial | solo areaId/tipo/fechas; faltan subject/grade/section/period y enforcement. |
| CA-152 coordinación enlazada a relaciones/periodos | No cumple | el JSON de coordinación no conserva esos IDs. |
| CA-153 coordinador con otros roles sin ampliar privilegios | No cumple | token usa un solo rol y no hay intersección de permisos por ámbito. |
- **Origen del Hallazgo:** F6-009 / Modularización y reutilización de código
- **Prioridad:** P1
- **Estado:** Pendiente
- **Severidad/Clasificación:** Alta (Modularización y reutilización)
- **Archivos Involucrados:** Servicio de tareas y exámenes, dashboards de docentes y estudiantes, configuración académica, asignación de asignaturas, gestión de usuarios y despliegues académicos.
- **Descripción del Alcance:**
  Permitir que cada área académica disponga de un microservicio independiente utilizando una misma plantilla de código, sin mantener copias adaptadas manualmente para cada área. Los nombres de las áreas, asignaturas, grados, secciones, períodos y docentes deben ser configurables.

  A. Plantilla académica genérica:
  La plantilla debe contemplar las funciones existentes y previstas de: gestión de grados y secciones, gestión de asignaturas, asignación de asignaturas a grados y secciones, matrículas y relaciones académicas de estudiantes, asignación de docentes a asignaturas, grados, secciones y períodos, gestión de tareas, exámenes y evaluaciones, publicación, edición y consulta de actividades, fechas de apertura y cierre, estados de publicación, entrega y calificación, entregas de estudiantes y archivos adjuntos cuando corresponda, calificaciones, observaciones y retroalimentación, consultas de docentes sobre sus asignaciones autorizadas, consultas de estudiantes sobre las asignaturas en las que están matriculados, validaciones de integridad y relaciones entre entidades, registros de operaciones y diagnóstico, comunicación con los servicios de usuarios, matrículas, expedientes y demás dependencias institucionales necesarias.

  B. Áreas académicas iniciales:
  Configurar, como mínimo, estas 7 áreas y asignaturas iniciales:
  - Área 1. Comunicaciones: Español, Ortografía, Caligrafía, Literatura.
  - Área 2. Inglés: Spelling, Writing, Literature, Grammar, Otras asignaturas de inglés.
  - Área 3. Ciencias Sociales: Historia de Honduras, Estudios Sociales, Sociología, Educación Cívica, Otras asignaturas relacionadas.
  - Área 4. Ciencias: Química, Biología, Ciencias Naturales, Otras asignaturas científicas.
  - Área 5. Matemáticas: Matemáticas, Geometría, Física, Otras asignaturas relacionadas.
  - Área 6. Informática: Computación, Informática I, Informática Aplicada, Análisis y Diseño, Otras asignaturas de informática.
  - Área 7. Contaduría y Finanzas: Economía, Contabilidad, Otras asignaturas relacionadas.
  No incorporar mediante condiciones `if`, `switch` ni nombres fijos dentro de la lógica de negocio.

  C. Modelo de relaciones académicas:
  - Una institución puede tener varios grados.
  - Un grado puede tener varias secciones.
  - Un grado o sección puede tener varias asignaturas.
  - Una asignatura puede impartirse en distintos grados o secciones.
  - Una asignatura puede tener docentes diferentes según el grado, sección o período.
  - Un estudiante puede estar inscrito en varias asignaturas mediante sus relaciones de matrícula.
  - Un docente puede impartir varias asignaturas y atender diferentes secciones.
  - Cada tarea o examen pertenece a una asignatura y a una asignación académica específica.
