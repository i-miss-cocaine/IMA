### Flujo académico y eventos
- backend/academic-service/Code.gs: createClassSchedule (6900-6990) persiste el horario y escribe directamente en BandejaNotificaciones; no invoca el dispatcher USER.
- deleteClassSchedule (6992-7005) y publishClassSchedules (7008+) no generan notificación académica ni un registro detallado por cambio.
- backend/user-service/Code.gs: dispatchScheduleChangeNotifications (8858-8896) se enruta desde doPost, pero no tiene invocación desde el flujo académico; solo considera docenteUserId y no resuelve oferta/matrícula/familias.
- El dispatcher debe depender de un evento durable posterior a la confirmación académica, con snapshot anterior/nuevo, actor verificado, motivo y correlationId.

### Persistencia y trazabilidad
- USER y ACADEMIC comparten SPREADSHEET_ID.
- USER getOrCreateSheet inicializa BandejaNotificaciones con 9 columnas; sendMultiChannelNotification escribe 12. El helper ACADEMIC no inicializa cabecera para esa hoja. La consulta de logs usa data.slice(1), por lo que una primera fila de datos sin cabecera puede perderse.
- BitacoraNotificaciones no existe en el código inspeccionado. El almacenamiento efectivo es BandejaNotificaciones.
- USER y ACADEMIC implementan recordEntityChangeLog con órdenes incompatibles para las columnas de HistorialCambiosEntidad, pese a compartir la misma hoja. Los cambios de horario no invocan ese registro.
- sendMultiChannelNotification usa comprobación de duplicado por lectura+append sin lock; retryFailedNotificationsQueue carece de lock, contador de intentos y backoff; estado Entregado no se sustenta en recibo verificable.

### Seguridad e interfaz
- ROLE_PERMISSIONS de USER permite consulta/despacho a Director, pero Secretaría carece de getScheduleChangeNotificationLogs/dispatchScheduleChangeNotifications.
- js/secretary.js define loadScheduleChangeNotificationLogs sin invocador; dashboard-secretaria.html solo carga el script, sin control visible conectado.
- js/api.js fetchApi no envía token de sesión; ampliar TASK-567/AUD-NG-001, no duplicar autenticación.
- Historial debe filtrar por evento, oferta, rol y relaciones; minimizar destinatarios/correos y contenido visible.

### Tareas derivadas
- TASK-577: conectar eventos de cambios académicos a outbox durable.
- TASK-578: resolver destinatarios y aplicar privacidad por audiencia.
- TASK-579: unificar esquemas de BandejaNotificaciones, BitacoraNotificaciones e HistorialCambiosEntidad.
- TASK-580: deduplicación atómica y cola de reintentos segura.
- TASK-581: estados de notificación basados en evidencia y preferencias de canal.
- TASK-582: integrar historial en UI y restringir consultas por ámbito.
- TASK-583: regresión conductual CA-F7-63..68.
- TASK-567 ampliada: token y actor verificado en consultas de historial de notificaciones.


## Sincronización multiportal de horarios (TAREA-F7-IMP-11 / AUD-NG-246)

### Interfaz y consumidores
- teacher-dashboard.html carga js/teacher.js pero carece de schedules-table-body, schedule-builder-form, btn-load-schedules-list y sch-matrix-mode; loadMasterSchedules (664-682) retorna sin contenedor.
- student-dashboard.html carga js/student.js pero carece de student-schedule-container, btn-refresh-student-schedule y family-student-switcher-container; fetchAndRenderStudentSchedule (884-954) e initFamilyStudentSwitcher (184-260) retornan sin nodos.
- dashboard-secretaria.html carga js/secretary.js, pero no existe consumidor de getClassSchedules/getStudentSchedule. Se deja como brecha de alcance a definir.
- Los portales Docente y Estudiante sí cargan js/api.js.

### Contrato y estados
- HorariosClase se declara con 8 columnas; createClassSchedule agrega 9 valores y otras rutas heredadas 11. getClassSchedules interpreta r[7]/r[8]/r[9] como grado/sección/estado; para filas canónicas son Estado/UltimaModificacion/undefined.
- getStudentSchedule filtra solo Inactivo y puede devolver Borrador. getClassSchedules filtra Cancelado en índices 9/10 y no filtra estados canónicos.
- La fuente del horario estudiantil relaciona OfertaAcademica -> OfertaID -> HorariosClase; la fila debe estar publicada y activa.

### Caché y concurrencia
- getClassSchedules genera clave schedules_<año>_<grado>_<sección>_<docente>_<oferta>_<aula> y TTL 600 segundos.
- invalidateScheduleCache elimina patrones de cuatro segmentos que no coinciden con la clave de seis; createClassSchedule/deleteClassSchedule/publishClassSchedules no la invocan.
- getStudentSchedule genera lastSyncTime/freshnessToken por hora de consulta; UI no compara token ni descarta respuestas tardías.
- fetchApi transforma errores de red GET en success/data[].

### Seguridad
- validateRolePermission exige token; fetchApi no envía sessionToken/authToken/token.
- validateContextualAccess solo restringe userId propio para Estudiante/Alumno. No verifica vínculo activo de Padre/Tutor/Responsable ni ámbito docente/oferta/grado/sección.
- TASK-567/AUD-NG-001 se amplía para credenciales; TASK-586 cubre autorización contextual.

### Hallazgo y tareas
- AUD-NG-246 nuevo; relacionado con AUD-NG-001, AUD-NG-236, AUD-NG-237, AUD-NG-243, AUD-NG-244 y AUD-NG-245.
- CA-F7-69 NO CUMPLE; CA-F7-70 PARCIAL; CA-F7-71 NO CUMPLE; CA-F7-72 NO CUMPLE; CA-F7-73 NO CUMPLE; CA-F7-74 PARCIAL.
- TASK-584: conectar nodos y controles de horario.
- TASK-585: unificar esquema y filtros de estado.
- TASK-586: autorización contextual; TASK-567 se amplía para token.
- TASK-587: invalidación, revisión persistente y descarte de respuestas obsoletas.
- TASK-588: separar error, vacío y obsoleto.
- TASK-589: regresión conductual CA-F7-69..74.
- Todas Pendientes; criterios completos en el informe individual.


## Reportes de carga docente, ocupación y calidad de planificación (TAREA-F7-IMP-12 / AUD-NG-247)

### Funciones y datos fuente
- getTeachingHoursSummary (Code.gs:2798-2857) cuenta sesiones impartidas/canceladas/reprogramadas; no calcula carga planificada por día/semana/período/año.
- getTeacherTeachingLoad (Code.gs:6773-6837) suma bloques del docente, ignora anoId y excluye solo Inactivo; incluye Borrador/Cancelado.
- getCurricularAnalyticsReport (Code.gs:2927-2986) devuelve promedios de CalificacionesEstudiantes; area/asignatura/grado/programa/periodo no filtran los datos.
- getPlanningQualityAndOccupancyReport (Code.gs:3525-3596) no filtra anoLectivo; usa aulas activas * 40 horas como capacidad; incluye cancelados/borradores en ocupación; no calcula unión de intervalos ni disponibilidad efectiva.
- El reporte no integra huecos, conflictos pendientes, asignaciones para revisión ni evaluaciones/actividades por sección/período.

### Seguridad e interfaz
- ROLE_PERMISSIONS: Profesor puede getTeachingHoursSummary/getTeacherTeachingLoad, pero no getPlanningQualityAndOccupancyReport ni getCurricularAnalyticsReport; Director/Administrador sí tienen el reporte de calidad.
- validateContextualAccess no ata docenteUserId a _verifiedUserId para Profesor. getTeachingHoursSummary sin docenteUserId devuelve sesiones de todos los docentes.
- js/teacher.js define openPlanningQualityReportModal (1079-1139), pero teacher-dashboard.html no contiene modal-planning-quality-report, tbl-planning-quality-body, btn-open-planning-quality-report ni btn-export-planning-quality-csv. No existe invocador DOM.

### Hallazgo, criterios y tareas derivadas
- AUD-NG-247 (ALTO/P1), relacionado con AUD-NG-001, AUD-NG-244, AUD-NG-245 y AUD-NG-246.
- CA-F7-75, CA-F7-76, CA-F7-77, CA-F7-78, CA-F7-79 y CA-F7-80: NO CUMPLE.
- TASK-590: carga docente planificada/ejecutada por día, semana, período y año.
- TASK-591: estados canónicos y separación de vigentes, borradores, cancelados e históricos.
- TASK-592: ocupación real por intervalos efectivos y disponibilidad configurada.
- TASK-593: filtros combinados y métricas de calidad/actividades por ámbito.
- TASK-594: autorización contextual por identidad, rol, asignaciones y delegaciones.
- TASK-595: conectar reporte completo en el portal docente.
- TASK-596: regresión conductual y consistencia de exportaciones CA-F7-75..80.
- Detalle de dependencias, archivos y aceptación: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-12.md.
- Pendientes.md se conserva; el blob íntegro de la ruta se verificó por SHA y la lectura ordinaria vacía fue un problema de lectura, no ausencia del objeto.


## Importación/exportación masiva de horarios (TAREA-F7-IMP-13 / AUD-NG-248)

### Flujo y contratos
- exportBulkClassSchedules (Code.gs:3403-3427): exporta CSV de ocho columnas, no filtra anoLectivo, no escapa comillas internas y omite UltimaModificacion. Devuelve schedules como JSON en la respuesta, pero la UI no descarga JSON.
- importBulkClassSchedules (Code.gs:3430-3517): requiere array no vacío; valida solo día/hora requeridos; aplica defaults a oferta, aula, ID y estado; no valida catálogos/referencias ni formato de horas.
- Contrato no unificado: createClassSchedule escribe Estado en índice 7 y UltimaModificacion en 8; import/export también usan Estado en 7 y solo ocho columnas; getClassSchedules (6718-6764) interpreta índices 7/8/9 como grado/sección/estado.
- checkScheduleConflict (7493-7700) revisa la hoja persistida, no el lote candidato; solo excluye Inactivo, y por eso Borrador/Cancelado participan. Invoca getTeacherTeachingLoad, relacionado con AUD-NG-247.

### Duplicados, atomicidad y registro
- existingMap no se actualiza al iterar filas entrantes; no detecta IDs repetidos dentro del mismo lote.
- Duplicados existentes se reportan pero permanecen en validos; se actualizan automáticamente. No hay operación explícita crear/actualizar/omitir.
- LockService.tryLock(15000) protege concurrencia, pero las escrituras se realizan mediante setValues/appendRow por fila sin rollback.
- La rama previsualizar retorna antes de escribir HorariosClase; la confirmación vuelve a ejecutar el endpoint y valida otra vez.
- Éxito registra BULK_SCHEDULE_IMPORTED; fallo cae en UNHANDLED_EXCEPTION genérico de doPost, sin estado de lote/fila ni reconciliación.

### Interfaz, permisos y pruebas
- js/teacher.js openBulkScheduleImportExportModal (864-989) define exportación CSV, parseo CSV/JSON, preview y confirmación.
- teacher-dashboard.html no contiene modal-bulk-schedule-import-export, btn-export-bulk-schedules-csv, btn-preview-bulk-schedule, btn-confirm-bulk-schedule-import, input-bulk-schedule-file ni bulk-import-result-box. No contiene invocador de openBulkScheduleImportExportModal.
- Parser CSV usa split(',') y elimina comillas; no maneja RFC 4180/campos quoted con coma o newline; no valida cabeceras.
- ROLE_PERMISSIONS estático: Administrador "*" y Director import/export; dynamic permission matrix puede sobrescribir, su configuración productiva no fue consultada.
- runAcademicPlanningRegressionSuite TC-F7-01..07 no cubre import/export; los dos archivos tests/regression tampoco.
- AUD-NG-248 (ALTO/P1), relacionado con AUD-NG-247, TAREA-F7-IMP-15 y TAREA-F7-IMP-01/02.
- Tareas derivadas: TASK-597 contrato/validación; TASK-598 conflictos intra-lote; TASK-599 duplicados/operaciones; TAREA-F7-IMP-15 ampliada para rollback; TASK-600 round-trip; TASK-601 UI; TASK-602 pruebas.
- Detalle y aceptación: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-13.md.


## Publicación y control de cambios masivos (TAREA-F7-IMP-14 / AUD-NG-249)

### Estados y previsualización
- getClassSchedules (Code.gs:6718-6764) lee estado desde r[9] || "Activo" y no excluye Borrador en r[7]; el contrato de createClassSchedule coloca Estado en r[7]. Borradores pueden aparecer vigentes. Relación: AUD-NG-246/247, TASK-585 y TASK-591.
- previewPublishImpact (3351-3400) solo cuenta borradores, docentes, aulas y conflictos; no compara contra VersionesHorarios ni produce deltas nuevos/modificados/cancelados, ni detalle por grupo/sección/asignatura/recurso.
- getScheduleVersions/compareScheduleVersions (7119-7221) existen en backend, pero la UI de versiones no está presente en teacher-dashboard.html.

### Alcance, validación y persistencia
- openPublishImpactPreviewModal (js/teacher.js:992-1076) confirma con payload {modo, notificarCambios}; no transmite IDs, año/ofertas, versión ni token de preview.
- publishClassSchedules (Code.gs:7007-7116) filtra por ofertaIds o anoLectivo si se reciben; si faltan ambos publica todos los Borrador. No almacena ni filtra por propietario. Los borradores añadidos después del preview también pueden entrar.
- Revalida bajo LockService con checkScheduleConflict (7493-7691) y detiene conflictos detectados; excluye solo Inactivo y el bloque de restricciones curriculares silencia excepciones. Se relaciona con TASK-598/AUD-NG-248.
- Cambia estados con setValue por fila, sin rollback, staging ni ID de operación. La instantánea VersionesHorarios se intenta después; fallo se registra como WARN y la respuesta puede seguir siendo success. TAREA-F7-IMP-15 debe cubrir atomicidad y recuperación de publicación.
- publishClassSchedules no llama recordEntityChangeLog/HistorialCambiosEntidad; publisher procede de payload.authUserId y no se deriva explícitamente de _verifiedUserId.

### UI, permisos, notificaciones y pruebas
- teacher-dashboard.html (1-1475) no contiene modal-publish-impact-preview ni botón/invocador; js/teacher.js define la función pero no tiene llamada externa. Tampoco existe modal de consulta de versiones.
- ROLE_PERMISSIONS estático: previewPublishImpact para Administrador/Director; publishClassSchedules también en Subdirector/Secretaría/Secretaria/Profesor, sin permiso estático equivalente para preview. Matriz dinámica no inspeccionada.
- No existe llamada desde ACADEMIC a USER dispatchScheduleChangeNotifications/sendMultiChannelNotification. El UI anuncia notificaciones multicanal que no se producen en este flujo. Relación: TASK-577..TASK-583/AUD-NG-245.
- runAcademicPlanningRegressionSuite TC-F7-01..07 y suites regression no cubren CA-F7-87..92. TASK-602 se amplía.
- AUD-NG-249 (ALTO/P1), relacionado con AUD-NG-245..248 y TAREA-F7-IMP-15.
- Nuevas tareas: TASK-603 (diff real de impacto); TASK-604 (lote de publicación inmutable, propiedad/alcance y actor verificado).
- Ampliaciones: TASK-577..583, TASK-585/TASK-591, TASK-598, TASK-601, TASK-602, TASK-567 y TAREA-F7-IMP-15.
- Detalle y criterios verificables: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-14.md.


## Control de concurrencia y operaciones críticas (TAREA-F7-IMP-15 / AUD-NG-250)

### Mapa de escritores y bloqueos
- createClassSchedule (6900-6991), importBulkClassSchedules (3430-3525), publishClassSchedules (7008-7118), saveClassroomResource (7752-7796) y saveClassroomMaintenance (7797-7836) adquieren ScriptLock.
- deleteClassSchedule (6992-7007), generateAutoSchedules (6335-6458), copyClassSchedules (7317-7492), restoreScheduleVersion (7224-7317), applyScheduleTemplate (14000-14080) y saveTeacherWorkLoadPreferences (6842-6875) no comparten ese bloqueo.
- checkScheduleConflict (7493-7693) no bloquea por sí mismo; su seguridad depende del llamador. withConcurrencyLock (3277-3291) existe, pero no se aplica uniformemente a los escritores de planificación.
- getClassSchedules (6718-6768) no devuelve lastUpdated/revisión. createClassSchedule compara existingRow[8] únicamente si el cliente envía lastUpdated; js/teacher.js (738-747, 769-782) no lo envía.
- saveClassroomResource actualiza campos individuales sin versión esperada. saveClassroomMaintenance escribe MantenimientoAulas y SedesAulas en pasos separados sin rollback.
- publish/import/restore/copy/generate/template aplican escrituras múltiples secuenciales; no existe transacción/rollback/reconciliación uniforme.

