- **Criterios de aceptación:** cada pendiente indica restricciones concretas; comparación antes/después por docente/aula/recurso y período; datos reproducibles por escenarioId.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-538 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-538] Definir políticas de carga docente por contrato y jornada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-240 / H3-H7.
- **Severidad:** Alto.
- **Objetivo:** resolver límites efectivos por docente sin inventar valores institucionales.
- **Acción ejecutable:** modelar contrato, jornada, vigencia, política institucional, límites semanales y separación de horas lectivas/adicionales; distinguir ausencia de política de límite explícito; versionar la regla aplicada.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; esquema institucional de políticas.
- **Dependencias y riesgos:** Usuarios, expedientes laborales, HorariosLaborales, AnosLectivos y reportes de carga.
- **Criterios de aceptación:** cada docente resuelve una política vigente trazable; sin política aplicable no se aplica un límite inventado; los cambios conservan vigencia e historial.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-539 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-539] Corregir el cálculo de carga lectiva por período y estado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-240 / H4-H5.
- **Severidad:** Alto.
- **Objetivo:** calcular carga semanal solo con asignaciones lectivas vigentes y aplicables.
- **Acción ejecutable:** aplicar anoId/período; definir estados computables; excluir borradores, cancelados e inactivos; resolver frecuencia de sesiones y duplicados; conservar exclusión del bloque editado.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs.
- **Dependencias y riesgos:** HorariosClase, OfertaAcademica, AnosLectivos, PeriodosAcademicos y versiones de horario.
- **Criterios de aceptación:** cambios de año/período no se mezclan; borradores/cancelados no inflan carga oficial; la frecuencia genera minutos semanales reproducibles.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-540 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-540] Implementar reglas de jornada, descansos y actividades adicionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-240 / H5.
- **Severidad:** Alto.
- **Objetivo:** evaluar carga laboral integral sin confundir horas lectivas y responsabilidades adicionales.
- **Acción ejecutable:** modelar límites diarios, número de sesiones, períodos consecutivos, descansos mínimos, disponibilidad parcial y actividades adicionales; aplicar solo reglas configuradas y vigentes.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; modelo de políticas y actividades.
- **Dependencias y riesgos:** HorariosLaborales, HorariosClase, calendario, jornada/contrato y responsabilidades institucionales.
- **Criterios de aceptación:** cada regla devuelve el cálculo y causa; descansos/tiempos libres no se contabilizan como docencia; responsabilidades adicionales se muestran separadas; sin política no se inventa una regla.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-546 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-546] Aplicar el ciclo de vida y la vigencia temporal del mantenimiento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-241 / H2-H3.
- **Severidad:** Alta.
- **Objetivo:** impedir asignaciones únicamente durante intervalos reales de indisponibilidad.
- **Acción concreta:** validar fechas y orden del intervalo; definir estados Programado, EnProceso, Completado y Cancelado; comparar fecha/intervalo de clase con mantenimiento; sincronizar estado del espacio sin bloqueos permanentes; conservar historial y actor de cada transición.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; SedesAulas; MantenimientoAulas.
- **Dependencias:** checkScheduleConflict, saveClassroomMaintenance, getClassroomResources, HorariosClase y calendario.
- **Alcance técnico:** intersección de intervalos, zona horaria institucional, validación de solapamientos y transición segura de estados.
- **Criterios de aceptación:** una asignación dentro del intervalo se rechaza; una asignación fuera del intervalo se permite; los intervalos inválidos se rechazan; completar/cancelar mantenimiento restablece la disponibilidad efectiva sin borrar historial.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-547 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-547] Modelar equipamiento y recursos compartidos o exclusivos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-241 / H4.
- **Severidad:** Alta.
- **Objetivo:** validar que el espacio y los recursos físicos satisfagan las necesidades de cada actividad.
- **Acción concreta:** sustituir el texto libre como única fuente por catálogo de recursos, cantidades, requisitos de actividad, compatibilidad y política de simultaneidad/exclusividad; integrar reservas y disponibilidad al validador.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; modelo de SedesAulas y catálogo físico de recursos; js/teacher.js.
- **Dependencias:** checkScheduleConflict, getScheduleConflictResolutionAlternatives, HorariosClase y catálogo institucional.
- **Alcance técnico:** relaciones espacio-recurso, requisitos por actividad, unidades disponibles y exclusividad por intervalo.
- **Criterios de aceptación:** un espacio incompatible se rechaza; un recurso exclusivo no se asigna a dos actividades simultáneas; recursos compartibles respetan cantidad disponible; las alternativas cumplen los mismos requisitos.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-549 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-549] Consultar ocupación, clases afectadas y alternativas compatibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-241 / H3-H4-H6.
- **Severidad:** Alta.
- **Objetivo:** mostrar la utilización real de espacios y permitir resolver indisponibilidades antes de confirmar cambios.
- **Acción concreta:** consultar reservas por día, semana, período y recurso; al crear/reprogramar mantenimiento, enumerar clases futuras afectadas; generar alternativas que validen fecha, capacidad, equipamiento, disponibilidad y exclusividad.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias:** HorariosClase, MantenimientoAulas, SedesAulas, checkScheduleConflict y getScheduleConflictResolutionAlternatives.
- **Alcance técnico:** consultas temporales, impacto antes/después y alternativas explicables sin mutaciones durante la vista previa.
- **Criterios de aceptación:** la ocupación coincide con reservas vigentes; las clases afectadas se identifican antes de confirmar; ninguna alternativa viola capacidad, equipamiento, mantenimiento o exclusividad.
- **Prioridad:** P1.
- **Estado:** Pendiente.

---

<!-- ID: TASK-552 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-552] Normalizar el modelo de programación y la configuración institucional de evaluaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-242 / H2-H3.
- **Severidad:** Alta.
- **Objetivo:** separar la fecha de aplicación de la fecha límite y representar el contexto completo de cada evaluación.
- **Acción ejecutable:** versionar/migrar el esquema de Examenes para incorporar fecha efectiva, hora/duración, año/período, grupo/oferta, tipo evaluativo, docente, aula y recursos; definir contrato de configuración institucional por ámbito sin introducir límites predeterminados no autorizados.
- **Archivos/módulos afectados:** backend/exam-service/Code.gs; backend/academic-service/Code.gs; hojas Examenes y ReglasAcademicas.
- **Dependencias y riesgos:** createExam/updateExam/getAllExams/getStudentExams; getAcademicRules/saveAcademicRule; compatibilidad de filas históricas y referencias de calificaciones.
- **Alcance:** migración no destructiva, identificadores estables, valores explícitos y compatibilidad de lectura con registros anteriores.
- **Criterios de aceptación:** FechaEvaluacion es independiente de FechaLimite; los campos requeridos tienen encabezados/versionado; el tipo distingue ordinario/recuperación/otro; las reglas se consultan por ámbito y no se inventa un límite cuando no existe.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-553 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-553] Implementar el motor configurable de carga, coincidencia y separación entre evaluaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-242 / H1-H2.
- **Severidad:** Alta.
- **Objetivo:** detectar incompatibilidades antes de crear o modificar una evaluación.
- **Acción ejecutable:** ampliar checkExamSchedulingConflict para aplicar límites diarios/por intervalo solo cuando estén configurados, períodos mínimos de separación, tipos evaluativos y ámbito compuesto de grupo (año, período, grado, sección/oferta); excluir el propio registro durante reprogramación y resolver estudiantes/grupos afectados desde fuentes autorizadas.
- **Archivos/módulos afectados:** backend/exam-service/Code.gs; hojas Examenes, OfertaAcademica, Matriculas y ReglasAcademicas.
- **Dependencias y riesgos:** TASK-552; estados de examen, períodos académicos y modelo de matrícula; evitar falsos positivos entre secciones homónimas.
- **Alcance:** un único motor compartido por creación, actualización, simulación y confirmación; no aceptar valores de conteo/grupo no verificados desde el cliente.
- **Criterios de aceptación:** límite ausente no bloquea por un valor inventado; límite configurado se aplica; separación temporal se respeta; solo colisiona el mismo grupo/contexto; se devuelve lista verificable de conflictos y afectados.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-555 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-555] Integrar conflictos de docentes, aulas y recursos físicos en la programación evaluativa
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-242 / H3; depende de los contratos de TASK-552 y amplía las tareas de espacios TASK-545..TASK-551.
- **Severidad:** Alta.
- **Objetivo:** impedir solapamientos de evaluaciones con disponibilidad docente, aulas y recursos reservables.
- **Acción ejecutable:** consultar docente asignado, horario, duración, aula, mantenimiento, reservas y recursos compartidos/exclusivos; validar conflictos por intervalo y grupo; devolver cada causa de incompatibilidad.
- **Archivos/módulos afectados:** backend/exam-service/Code.gs; backend/academic-service/Code.gs; hojas HorariosClase, SedesAulas, MantenimientoAulas y catálogo físico de recursos.
- **Dependencias y riesgos:** TASK-545..TASK-551 y TASK-552..TASK-554; no duplicar el catálogo físico de recursos ni la lógica común de disponibilidad.
- **Alcance:** consumir servicios/contratos comunes y evitar escrituras durante la validación.
- **Criterios de aceptación:** se detecta docente ocupado, aula ocupada/no disponible y recurso insuficiente/exclusivo; la validación no crea ni modifica reservas; las causas se muestran separadas y trazables.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-605 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-15.md -->
### [ ] [TASK-605] Unificar la exclusión mutua de todas las mutaciones de horarios y recursos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-250, secciones 3.1 y 3.6.
- **Severidad:** Alto.
- **Objetivo:** impedir que cualquier escritor relacionado cambie horarios, disponibilidad docente o recursos mientras otra operación está validando y confirmando una asignación incompatible.
- **Acción ejecutable:** centralizar la adquisición/liberación del bloqueo y aplicarla de forma consistente a creación, edición, eliminación, importación, publicación, generación automática, copia, restauración, plantillas, preferencias laborales, recursos y mantenimiento. Evitar rutas públicas que omitan la exclusión; reducir el trabajo dentro de la sección crítica y medir la espera/duración.
- **Archivos/módulos afectados:** `backend/academic-service/Code.gs`; pruebas de regresión relacionadas.
- **Dependencias y riesgos:** LockService, `checkScheduleConflict`, HorariosClase, SedesAulas, HorariosLaborales, MantenimientoAulas, TASK-587, TASK-598 y TAREA-F7-IMP-15. Un bloqueo global excesivo puede afectar operaciones no relacionadas; evaluar alcance y duración sin dejar escritores sin protección.
- **Alcance:** operaciones de planificación de horarios y recursos vinculados; no rediseñar otros servicios fuera de esta tarea.
- **Criterios de aceptación:** todos los escritores del conjunto usan un mecanismo común; dos operaciones concurrentes incompatibles no pueden confirmar ambas; el bloqueo se libera en éxito/error/timeout; el timeout tiene código estable y permite reintentar; se mide duración y no se introducen bloqueos anidados.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-607 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md -->
### [ ] [TASK-607] Implementar el ciclo de vida temporal y la resolución efectiva de sustituciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-168 ampliado.
- **Severidad:** Alto.
- **Objetivo:** garantizar que cada sustitución sea efectiva únicamente dentro de su intervalo y que al vencer se restituya la asignación titular para las fechas posteriores, manteniendo historial.
- **Acción ejecutable:** validar fechas obligatorias y ordenadas; definir estados canónicos (Programada/Activa/Vencida/Cancelada o contrato equivalente); resolver sustituto por fecha de la clase en todas las consultas; no elegir la primera fila sin considerar vigencia; persistir/derivar vencimiento de forma consistente; diferenciar sustitución temporal de reasignación permanente; conservar titular y versiones históricas.
