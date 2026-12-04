### Dependencias, estado y errores
- createClassSchedule y publishClassSchedules validan disponibilidad dentro de ScriptLock, pero escritores sin lock pueden modificar los mismos datos durante esas operaciones.
- getTeacherTeachingLoad (6773-6841) excluye solo Inactivo; Borrador/Cancelado pueden afectar la carga. Relación: AUD-NG-247/TASK-591.
- runConcurrencyAndConsistencySuite (3293-3325) prueba solo adquisición/liberación; runAcademicPlanningRegressionSuite (14080-14173) TC-F7-01..07 no cubre CA-F7-93..98.
- doPost registra excepciones como UNHANDLED_EXCEPTION, pero no clasifica de forma uniforme conflictos de planificación, versiones obsoletas, lock timeout y fallos parciales.
- AUD-NG-250 (ALTO/P1), relacionado con AUD-NG-247..249 y TAREA-F7-IMP-15.
- Nuevas tareas: TASK-605 (cobertura uniforme de bloqueo) y TASK-606 (versionado optimista obligatorio).
- Ampliaciones: TAREA-F7-IMP-15 (atomicidad/restauración/copia/generación/mantenimiento); TASK-602 (regresión CA-F7-93..98); TASK-587 (invalidación/frescura); TASK-591 (estado/carga); TASK-598 (conflictos dentro del lote).
- Detalle y aceptación verificable: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-15.md.


## Sustituciones docentes y reasignación de bloques (TAREA-F7-IMP-16)

### Modelo y esquema
- `HorariosClase` se declara con ocho columnas: HorarioID, OfertaID, DiaSemana, HoraInicio, HoraFin, AulaCodigo, DocenteUserId, Estado (índices 0..7). `createTeacherSubstitution` (6501-6568) usa r[8] como estado y desplaza los índices al invocar `checkScheduleConflict`; debe utilizar r[2]/r[3]/r[4], r[5] como aula y r[7] como estado.
- `AsignacionesDocentes` se inicializa con Motivo en índice 8, pero `assignTeacherToClass` puede inicializar SeccionKey en el mismo índice. Normalizar contrato/DTO.
- createTeacherSubstitution escribe Estado=Activa; getStudentSchedule/getIndividualCalendar/syncAcademicScheduleIntegrity esperan Temporal; getCoordinatorOverview espera Activo. Se requiere resolver un estado canónico.
- getTeacherSubstitutions (6570-6616) devuelve data, no sustituciones; calcula Vencida solo en respuesta, no filtra fecha de inicio ni persiste expiración.

### Flujo y consumidores
- createTeacherSubstitution acepta un único ofertaId/sustitutoUserId y devuelve solo clasesAfectadasCount; no vincula cada HorarioID ni permite preview/aplicación multibloque.
- getStudentSchedule (7986-8085) selecciona la primera sustitución Temporal por oferta sin fecha de vigencia; getIndividualCalendar (7925-7980) lista Temporal sin resolver período; syncAcademicScheduleIntegrity (7879-7924) ignora Activa.
- js/teacher.js (1908-1944, 2077-2157) busca botón/modal/campos ausentes en teacher-dashboard.html; si no encuentra oferta, intenta crear una oferta general como efecto lateral; motivo del prompt no se transmite.
- No hay llamada a dispatcher de notificaciones ni consumidor de getTeacherSubstitutions/historial en la UI.
- ROLE_PERMISSIONS permite create/get a Profesor; getTeacherSubstitutions sin filtros devuelve todas las sustituciones; autorizadoPor/forzarSustitucion proceden del payload sin guardia de autorización elevada.

### Hallazgos y dependencias
- AUD-NG-168 ampliado: índices/estados/esquema de sustituciones y conflictos.
- AUD-NG-251 nuevo: autorización contextual, actor y bypass no confiables.
- AUD-NG-245 ampliado: notificaciones de alta/cancelación/vencimiento.
- AUD-NG-246 ampliado: DOM y resolución del docente efectivo por período.
- AUD-NG-250 ampliado: bloqueo/atomicidad para mutaciones de sustitución.
- TASK-607 ciclo de vida y resolución efectiva por fecha; TASK-608 planificación y aplicación multibloque; TASK-609 autorización y atribución verificable.
- Ampliar TASK-584 (UI), TASK-585 (contrato/estados), TASK-586 (ABAC), TASK-567 (actor), TASK-577..583 (notificaciones), TASK-587 (caché), TASK-591 (carga/estado), TASK-598 (conflictos), TASK-602 (CA-F7-99..105), TASK-605/606 (lock/versiones), TASK-173 (jornada/turnos/ausencias).
- Detalle y aceptación verificable: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md.



## TAREA-F7-IMP-17 - Eventos institucionales, participantes y recursos
- CalendarioAcademico: inicializador 9 columnas; writer/reader 13 columnas sin SedeID. Ampliar AUD-NG-236/TASK-554.
- MantenimientoAulas: saveClassroomMaintenance escribe inicio r[2], fin r[3], motivo r[4], estado r[5], actor r[6]; createCalendarEvent usa r[6] como estado y r[3]/r[4] como fechas; slice(1) descarta primera fila sin cabecera. Ampliar AUD-NG-241/TASK-545/546.
- recursosReservados y gruposAfectados son texto libre, sin IDs ni relaciones verificables; disponibilidad no cubre aulas, capacidad, eventos, horarios y recursos compartidos. Ampliar TASK-549/555.
- js/secretary.js envía responsableUserId desde currentUser del cliente. dashboard-secretaria contiene botón/modal; dashboard-direccion tiene modal sin invocador. teacher UI no expone gestión de eventos.
- js/api.js fetchApi no envía token; validateRolePermission exige token. Ampliar AUD-NG-001/TASK-567.
- getAcademicCalendar confía en visibilidadRol del payload; omitirlo devuelve todos, Director/Administrador elimina filtro y no hay aislamiento de participantes. Nuevo AUD-NG-252/TASK-611.
- Sin update/cancel/delete, recurrencia, liberación, diff/historial ni dispatcher. Nuevo AUD-NG-253/TASK-610; ampliar AUD-NG-245/TASK-577..583.
- Suite no cubre CA-F7-106..111. TASK-612.
- Ampliar TASK-554/562, TASK-545/546/549, TASK-555, TASK-567; coordinar TASK-563.
- Detalle: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md.


## Restricciones curriculares y dependencias entre asignaturas (TAREA-F7-IMP-18 / AUD-NG-254/255)

- Almacenamiento: RestriccionesCurriculares con columnas RestriccionID, TipoRestriccion, AsignaturaOrigenID, AsignaturaDestinoID, Ambito, Grado, Seccion, Regimen, Estado, FechaRegistro y UsuarioRegistro. No contiene AnoID, PeriodoID, PlanID, TipoActividad ni recursos vinculados.
- CRUD: getCurricularConstraints (Code.gs:13509-13560) devuelve todos los registros e ignora anoId; saveCurricularConstraint (13562-13650) valida campos mínimos/pares y siempre appendRow. No hay actualización, desactivación, historial de cambios ni preview.
- Motor: checkScheduleConflict (7493-7693) lee RestriccionesCurriculares solo dentro de if(aulaCodigo). Toma la asignatura de params.asignaturaId/materia/asignatura, pero createClassSchedule, generateAutoSchedules y publishClassSchedules pasan OfertaID y no resuelven AsignaturaID/grado/sección. El lector usa rowH[1] como asignatura, rowH[7]/[8] como grado/sección y [9]/[10] como estado, incompatibles con el esquema estándar de HorariosClase.
- Defecto de salida: conflictos.push se ejecuta sin declarar conflictos en su ámbito; catch registra el error y continúa. El arreglo nunca se devuelve y el resultado final es hasConflict:false. No es una validación bloqueante.
- Tipos: solo hay ramas para CoRequisitoSimultaneo y ExclusividadHoraria. MallaCurricularDist almacena RequiereBloqueConsecutivo, pero el motor no lo consulta; tampoco se observan implementaciones para secuencia temporal, compartir recursos o separación obligatoria.
- Alcance/permisos: solo se comparan Ambito=Seccion/Grado; ámbitos no reconocidos no filtran. ROLE_PERMISSIONS permite get/save a Profesor. validateContextualAccess solo comprueba ámbito con scopeType/requestedValue, que la UI no envía. UsuarioRegistro procede de payload.userId/usuario, no de _verifiedUserId.
- Interfaz: js/teacher.js (1512-1595) define handlers; teacher-dashboard.html no contiene botón, modal, formulario ni IDs curr-constraint-*. fetchApi (js/api.js:1-100) no transmite token y los endpoints son privados. AUD-NG-246/AUD-NG-001.
- Pruebas: TC-F7-03 comprueba solo status y forma de array; tests/regression/academic-grading-suite.js no contiene casos curriculares ni CA-F7-112..116.
- Hallazgos: AUD-NG-254 (motor no efectivo) y AUD-NG-255 (modelo/ámbito/ciclo de vida); ampliar AUD-NG-001, AUD-NG-168, AUD-NG-236, AUD-NG-239, AUD-NG-246, AUD-NG-248 y AUD-NG-250.
- Tareas: TASK-613 modelo/ciclo de vida; TASK-614 motor integrado; TASK-615 UI conectada. Ampliar TASK-516, TASK-519, TASK-533, TASK-567, TASK-598, TASK-605 y TASK-606.
- Detalle, criterios CA-F7-112..116 y tareas ejecutables: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-18.md.


## Capacidad y distribución de estudiantes por sección (TAREA-F7-IMP-19 / AUD-NG-256)

- **Esquemas canónicos:** Matriculas (Code.gs:94) = MatriculaID, Fecha, UserId, Alumno, Grado, Seccion, Periodo, Tipo, Estado...; SedesAulas (105) = SedeID, NombreSede, AulaCodigo, NombreAula, Capacidad, TipoEspacio, Estado; HorariosClase (114) = HorarioID, OfertaID, DiaSemana, HoraInicio, HoraFin, AulaCodigo, DocenteUserId, Estado. createClassSchedule añade UltimaModificacion como novena columna.
- **Reporte defectuoso:** getSectionCapacityAnalyticsReport (13657-13810) lee Matriculas con [4]/[5]/[2]/[3] como año/estado/grado/sección; no filtra ofertas por AnoID; lee SedesAulas [1]/[3] como código/capacidad; lee HorariosClase [7]/[8]/[9] como grado/sección/estado y no hace join OfertaID -> OfertaAcademica. Defaults 35/30 y status success ocultan datos ausentes.
- **Validador:** checkScheduleConflict (7493-7691) cuenta matrícula comparando m[5] o m[0] contra OfertaID; no filtra año/grado/sección/estado y acepta estudiantesCount enviado por cliente. La lectura física de SedesAulas [2]/[4] es correcta, pero no se ejecuta si el conteo es 0/incorrecto.
- **Publicación:** createClassSchedule (6900-6990) pasa estudiantesCount del payload; publishClassSchedules (7008-7116) llama al validador sin conteo. La publicación no comprueba estado/AnoID de OfertaAcademica; el filtro anoLectivo usa substring sobre OfertaID.
- **Cupo administrativo:** checkEnrollmentCapacity (11147-11243) sí filtra Matriculas por Periodo/Grado/Seccion/Estado, pero usa capacidad 35 por defecto si no hay oferta/capacidad; reservas se agrupan por año/grado, no sección. createAcademicOffer (6180-6223) también aplica 35 cuando no se proporciona CapacidadMax.
- **Mutaciones:** createStudentEnrollment (11270-11351) y changeStudentSection (11403-11480) validan solo cupo administrativo y no revalidan aula/horario existentes. Reingreso/promoción reutilizan createStudentEnrollment; retiro/traslado cambian estado sin recalcular impacto. Nuevo AUD-NG-256.
- **Override:** forceCapacityOverride truthy evita checkEnrollmentCapacity en alta/cambio de sección, sin autorización específica adicional en las funciones. Ampliar AUD-NG-233/TASK-513 y AUD-NG-234/TASK-514.
- **UI/API:** js/teacher.js (1434-1495) define handlers y fija año 2026; teacher-dashboard.html no contiene botón, modal ni contenedor; fetchApi (js/api.js:11-60) no transmite token. Ampliar AUD-NG-246/AUD-NG-001.
- **Regresión:** TC-F7-04 solo exige status success y arreglo reportes; tests/regression/academic-grading-suite.js no contiene casos de capacidad por sección. Ampliar TASK-551.
- **Tareas:** TASK-616 revalidación posterior a mutaciones; ampliar TASK-548 (cálculo canónico), TASK-549 (alternativas compatibles), TASK-550 (UI), TASK-551 (CA-F7-117..121), TASK-513/514 (override/concurrencia).
- **Dictamen:** CA-F7-117..121 NO CUMPLE. Detalle y tareas ejecutables: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-19.md.


---

## TAREA-F7-IMP-20 — Rendimiento y escalabilidad de consultas de planificación (C1.252)

### Funciones y dependencias inspeccionadas
- `backend/academic-service/Code.gs:getClassSchedules` (6718-6770): lee HorariosClase completo; CacheService con clave por año/grado/sección/docente/oferta/aula y TTL 600 s; filtros aplicados en memoria; el año no restringe filas. Consumidor: `js/teacher.js:loadMasterSchedules` (664-682).
- `backend/academic-service/Code.gs:getStudentSchedule` (7986-8082): consulta HorariosClase, OfertaAcademica, CatalogoAsignaturas, AsignacionesDocentes y Usuarios completas; Matriculas completa cuando no llegan grado/sección. Consumidor: `js/student.js:fetchAndRenderStudentSchedule` (884-955); el parámetro bypassCache no es consumido.
- `backend/academic-service/Code.gs:getClassroomResources` (7694-7749): lee SedesAulas/MantenimientoAulas completas y vuelve a filtrar mantenimientos por cada aula. Consumidor: `js/teacher.js:loadClassroomResourcesTable` (2528-2548).
- `invalidateScheduleCache` (13814-13833): patrones eliminados no corresponden a la clave real de seis dimensiones. No se invoca desde createClassSchedule, deleteClassSchedule ni publishClassSchedules.
- Informes: getPlanningQualityAndOccupancyReport (3525-3595) y getSectionCapacityAnalyticsReport (13657-13810) leen hojas completas; el primero no aplica anoLectivo a HorariosClase.
- Suite interna runAcademicPlanningRegressionSuite (14109-14165): TC-F7-01..07 no miden rendimiento, paginación o caché.

### Hallazgos y relaciones
- AUD-NG-257: lectura completa y filtrado en memoria; complejidad adicional por recorrido de mantenimientos por aula. Relacionado con AUD-NG-168/236/241 y TASK-234.
- AUD-NG-258: invalidación de caché con claves incompatibles y sin invocación en mutaciones ordinarias. Relacionado con TASK-234.
- AUD-NG-259: ausencia de paginación, límites y rangos temporales. Relacionado con TASK-234/TASK-429.
- AUD-NG-260: ausencia de métricas y pruebas comparativas. Relacionado con TASK-234/TASK-252.

### Tareas ejecutables derivadas
- TASK-617: filtros de origen, lectura selectiva, intervalo temporal y paginación para consultas de planificación.
- TASK-618: contrato de caché e invalidación automática después de escrituras.
- TASK-619: telemetría, pruebas de volumen y comparativas de rendimiento antes/después.
- Ampliar TASK-234, TASK-252 y TASK-429; mantener separación respecto de las correcciones de esquema/semántica ya asignadas a AUD-NG-168/236/241.


---

## TAREA-F7-IMP-21 — Auditoría operativa y trazabilidad de planificación (C1.253)

### Dependencias y flujo inspeccionado
- `backend/academic-service/Code.gs:logStructuredEvent` (52-77) -> `LogsSistema`; el catch suprime fallos de escritura.
- `recordEntityChangeLog` (1568-1590) -> `HistorialCambiosEntidad` con nueve columnas. Sus llamadas actuales están en admisión/ciclo de vida, no en las mutaciones de horarios auditadas.
- Mutaciones: `createClassSchedule` (6900-6990), `deleteClassSchedule` (6992-7005), `publishClassSchedules` (7008-7116), `restoreScheduleVersion` (7224-7314), `copyClassSchedules` (7317-7395), `applyScheduleTemplate` (14000-14100), recursos/mantenimiento (7752-7838).
- `getAcademicPlanningAuditLogs` (13837-13890) lee solo HistorialCambiosEntidad; interpreta row[1] como entityType cuando el escritor ACADEMIC lo coloca en row[2]. No consume LogsSistema ni BitacoraTraceability/BitacoraTrazabilidad.
- `getAcademicAuditLogs` (7841-7869) es otro endpoint y consulta BitacoraAuditoriaEstructurada; no sustituye al lector de planificación.
- RBAC: getAcademicPlanningAuditLogs aparece en Profesor y Administrador wildcard; Director/Secretaría tienen getAcademicAuditLogs, no el endpoint de planificación. PUBLIC_ACTIONS no lo declara público; validateRolePermission exige token.
- `js/api.js:fetchApi` (39-57) solo añade requesterUserId/requesterRole; no envía token. `js/teacher.js` llama el endpoint con {}.
- UI: teacher.js 1390-1432 contiene controlador/loader; teacher-dashboard.html completo no tiene botón, modal ni contenedor. ChangesLogs 2547-2568 afirma lo contrario.
- Regresión: TC-F7-07 (14150-14151) solo valida status success y arreglo; una lista vacía puede pasar.

