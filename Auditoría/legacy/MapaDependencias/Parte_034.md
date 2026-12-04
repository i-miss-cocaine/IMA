### Grafo interservicio y ciclos
- Frontend: js/api.js consume SERVICE_URLS/SERVICE_REGISTRY de js/config.js; los dashboards usan scripts clásicos y dependen del orden de carga.
- Backend: única llamada UrlFetchApp.fetch detectada en USER, delegateToTaskService (línea 7955), hacia TASK. No se encontraron llamadas inversas TASK → USER ni otras llamadas UrlFetchApp.fetch en los otros cinco servicios inspeccionados.
- Grafo estático observado: USER → TASK; no hay ciclo en este grafo. Los ciclos dinámicos/runtime quedan no verificables.

### Dictamen TASK-639
Alcance estático satisfecho; sin cambios de código. Hallazgos AUD-NG-374..376 derivados a TASK-691..693. No se ejecutaron pruebas runtime, navegador, Apps Script, HTTP ni E2E.


## TASK-636 — avance Task-Service C1.306 (PM-01/P0)
- Estado: En ejecución; no Completada.
- Task-Service PUBLIC_ACTIONS vacío; consultas de tareas/actividad derivan profesorId/estudianteId de claims; proyectos propios, aulas por perfil/vínculo, publicaciones/materiales por contexto, preview y deleteFile con propiedad.
- getDriveStorageQuotaMetricsReport limitado a Administrador/Desarrollador.
- closeAcademicYear falla de forma cerrada con BACKUP_REQUIRED; AUD-NG-369 permanece abierto hasta implementar respaldo/restauración real.
- Pendiente: mutaciones de recursos, reconciliar AsignacionesDocentes, archivos no entregados, ACADEMIC público y pruebas por rol.
- Informe principal: Auditoría/AUDITORIA_TASK-636_C1.305.md; checkpoint C1.306 en Checkpoints_Parte_0002.txt.


## TASK-636 — C1.307: mutaciones Task-Service y asignaciones docentes
- Mutaciones de tareas, aulas, posts y materiales ligadas a claims/propietario; docentes deben tener asignación activa por OfertaID en AsignacionesDocentes y correspondencia con AulasVirtuales.
- Se bloquea publicación docente en General; autor/propietario se deriva del actor verificado.
- Evidencia: blob Task-Service 2df5dbdd08cc41fe400ac489d24eaac399418f56; verificaciones estáticas de llaves, claims, propietario y asignaciones.
- No ejecutadas: runtime Apps Script, Sheets/Drive, HTTP, pruebas por rol ni E2E.
- Pendiente: archivos no entregados/sesiones, ACADEMIC PUBLIC_ACTIONS y backup/restore. TASK-636 sigue En ejecución.


## TASK-636 — C1.308: propiedad de archivos y sesiones reanudables
- uploadFile/submitAssignment/saveSubmissionDraft requieren claims, ámbito de tarea y metadatos de propiedad. MetadatosArchivos amplía al final PropietarioUserId y DriveFolderId; no se infiere propiedad histórica.
- Se elimina ANYONE_WITH_LINK. deleteFile valida archivos propios no entregados; deleteSubmission exige profesor propietario o administración.
- Sesiones de carga asociadas a usuario/tarea con SessionKey UUID, controles de propiedad, finalización idempotente y fileId real entregado al frontend.
- Evidencia: Task-Service blob 07a7dc5720274622f17813104c037c7a63dda9c2; js/ui-common.js blob 68e9fe25b96b92735045bf3f699f9437494531d9; js/student.js blob b3bf2fac774d20f5eeb412e42f75452645080811.
- Verificación estática únicamente. Registros históricos sin propietario, runtime y pruebas por rol pendientes. AUD-NG-370 parcial; AUD-NG-369 abierto; cierre académico sigue bloqueado.

## TASK-636 — C1.309: capacidades públicas ACADEMIC y ciclo de vida de archivos
- Academic-Service mantiene públicas solo ping, creación de solicitud y endpoints de seguimiento/borrador que validan capacidad opaca en cada handler.
- PublicAccessTokenHash se añade al final de SolicitudesAdmision; AccessTokenHash al final de BorradoresAdmision. Se deriva un token de 64 hex de dos UUID y se persiste solo SHA-256.
- getPublicAdmissionStatus ya no acepta DNI/ID secuencial y devuelve solicitud, fecha, año, grado y estado; no devuelve nombres ni expediente.
- saveAdmissionDraft/getAdmissionDraft requieren draftAccessToken; emailResponsable es dato de contacto, no credencial. Las filas históricas sin hash no se migran por inferencia.
- createAdmissionRequest siempre adquiere LockService; skipLock del payload no controla el candado. getServiceHealthDiagnostics exige claims Administrador/Desarrollador.
- Task-Service deleteFile comprueba Entregas y EntregasVersiones antes de DriveApp.setTrashed.
- Frontend no solicita ni muestra estado financiero cuando la consulta proviene de una capacidad pública.
- Evidencia: backend/academic-service/Code.gs; backend/task-service/Code.gs; js/student.js.
- TASK-636 En ejecución; AUD-NG-357/AUD-NG-370 parcialmente abiertos; AUD-NG-369 abierto. Runtime/Sheets/Drive/HTTP/navegador/pruebas por rol no ejecutadas.

## TASK-636 — C1.310: integración de capacidades en el formulario de admisión
- admision.html ya no envía draftKey/email como autorización: obtiene, conserva y reutiliza draftAccessToken devuelto por saveAdmissionDraft.
- El envío formal adjunta draftAccessToken para que createAdmissionRequest consuma el borrador correspondiente; tras éxito elimina el token local de borrador.
- La confirmación presenta la credencial privada de seguimiento, permite copiarla y la conserva localmente; el correo de confirmación sigue siendo el canal de recuperación fuera del navegador.
- handleTrackStatus usa getPublicAdmissionStatus con token y solo representa código interno, estado, grado/año y fecha; no representa PII ni estado financiero.
- El endpoint getAdmissionDraft está protegido, pero no se encontró consumidor frontend; el formulario mantiene su recuperación local. No se afirma recuperación cloud UI.
- Estado TASK-636 En ejecución; AUD-NG-357/AUD-NG-370 parcialmente abiertos; AUD-NG-369 abierto. Pruebas de navegador/runtime/HTTP/E2E no ejecutadas.


## TASK-636 — C1.311: AUD-NG-369 y cierre académico fail-closed
- Código histórico de Task-Service (commit 191ad227c481db62b759d544d8782e8f17c29f45; blob 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe): closeAcademicYear borraba globalmente Entregas y enviaba a papelera los activos Drive referenciados; Tareas/ConfiguracionAcademica se filtraban por profesorId cuando se suministraba y se borraban globalmente si faltaba. El backupId era sintético.
- Código actual mantiene guard de claims Administrador/Desarrollador y BACKUP_REQUIRED. C1.311 detecta que ROLE_PERMISSIONS aún incluía Profesor y el botón js/teacher.js llamaba el cierre con profesorId; se retira el permiso y se deshabilita el botón.
- Academic-Service createSystemBackup/verifyBackupIntegrity/restoreSystemBackup no satisface AUD-NG-369: checksum 32-bit con bypass Boolean(checksum), restore sin verificación previa/lock/rollback y clear de hojas completas. No reutilizar.
- Alcance histórico confirmado: Tareas, Entregas, ConfiguracionAcademica, Log_Cierres y activos Drive referenciados por Entregas. No se observó cierre de Examenes/PreguntasExamen/EntregasExamen.
- Cierre sigue fail-closed. Próximo: protocolo dedicado con manifiesto SHA-256, prevalidación, lock, rollback y restauración verificada de hojas y activos Drive; no ejecutar sobre producción.
- Checkpoint C1.311: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.311; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.311.


## TASK-636 — C1.312: protocolo dedicado de respaldo/restauración

- backend/task-service/Code.gs incorpora tres acciones administrativas para crear, verificar y restaurar el respaldo académico; el acceso se vuelve a restringir por claims de Administrador/Desarrollador en cada handler.
- Las hojas incluidas son Tareas, Entregas y ConfiguracionAcademica; se capturan además Log_Cierres (solo verificación append-only), EntregasVersiones y MetadatosArchivos cuando existen.
- Los activos Drive se capturan recursivamente desde Entregas/EntregasVersiones, incluyendo hash SHA-256, tamaño, jerarquía y permisos. La restauración remapea IDs cuando debe recrear archivos.
- Prevalidación de manifiesto/activos, LockService, verificación post-restore y rollback compensatorio en memoria. La terminación abrupta aún no tiene recuperación durable.
- closeAcademicYear permanece BACKUP_REQUIRED; no hay ruta de borrado habilitada. Runtime y restauración aislada pendientes.


## TASK-636 — C1.313: recuperación durable de restauraciones interrumpidas

- Task-Service genera un respaldo compensatorio antes de mutar y registra en ScriptProperties el manifiesto de rollback, el manifiesto objetivo y el estado de la operación.
- El handler recoverTaskServiceAcademicYearRestore restaura el estado previo si el runtime se interrumpe; mientras exista un journal pendiente se bloquean nuevas restauraciones.
- Los errores capturados mantienen el journal si la compensación no se completa. El journal se elimina tras finalización o recuperación satisfactoria.
- Implementación estática; falta validar con interrupción forzada y entorno Apps Script/Sheets/Drive aislado. closeAcademicYear continúa BACKUP_REQUIRED.


## TASK-636 — C1.314: confirmación explícita para recuperación

- recoverTaskServiceAcademicYearRestore requiere claims Administrador/Desarrollador y confirmación explícita confirmed=true con código RECOVER-TASK-SERVICE-RESTORE.
- Se evita que una llamada administrativa accidental restaure el respaldo compensatorio sin confirmación adicional.
- Verificación estática; ejecución Node/runtime y pruebas aisladas pendientes. closeAcademicYear continúa BACKUP_REQUIRED.


## TASK-636 — C1.315: lock exclusivo y estado idempotente de restauración
- recoverTaskServiceAcademicYearRestore adquiere ScriptLock antes de leer/escribir el journal; taskServiceRestoreAcademicYearBackup_ admite lockAlreadyHeld para evitar doble adquisición.
- taskServiceCreateRestoreState_, taskServiceReadRestoreState_ y taskServicePersistRestoreState_ mantienen restoreId e idMap en un archivo Drive del respaldo compensatorio.
- taskServiceRestoreMarkerName_ y taskServiceFindRestoreMarker_ localizan copias creadas antes de que el runtime se interrumpa; los activos mapeados se validan por hash/tamaño, padre y nombre antes de reutilizarse.
- Dependencias de plataforma verificadas documentalmente: Drive File.setContent y Folder.getFilesByName/getFoldersByName. Apps Script runtime sigue pendiente.
- Contrato estático ampliado; 42/42 comprobaciones equivalentes pasaron. AUD-NG-369 abierto y closeAcademicYear continúa BACKUP_REQUIRED.


## TASK-636 — C1.316: contrato Node en CI y bloqueo de integración
- Workflow .github/workflows/task-service-backup-restore-contract.yml ejecuta el contrato en push a NG_beta_0.0.0.1_work con permisos contents:read y Node 24.
- Runs 42659818881 y 42659961195: completed/success; el segundo ejecuta Node 24 con actions v7 y elimina la advertencia de deprecación observada en el primer run.
- Dependencia pendiente para certificación: proyecto Apps Script aislado, Spreadsheet de prueba y árbol Drive de prueba con credenciales/deployment autorizados. No existen appsscript.json ni .clasp.json en el repo.
- No se deben ejecutar cierres/restores destructivos sobre datos reales. AUD-NG-369 abierto; closeAcademicYear sigue BACKUP_REQUIRED.


## C1.318 — TASK-068 / correspondencia central de identidades
- HEAD 5adf18921f8dd59e05e7f5af6210c48370273af7; PM-01/P0/orden local 1; requisito pendientes/Dirección/Pendientes.md — TASK-068.
- User-Service findPersonMatches compara identificación/email/nombre; createPerson y linkPersonAccount no conservan IDs legados ni historial de decisiones.
- Accounting-Service importDataWithColumnMapping (15360–15414) solo valida identificador, cuenta filas y registra AuditoriaMigraciones; no persiste entidades ni usa correspondencias.
- Ausentes: hoja CorrespondenciaIdentificadores, resolvers bidireccionales, resolveUserByLegacyId, resolveCrossReferenceIdentifier y pruebas específicas.
- IndexedDB v4 no contiene store de correspondencias; no debe ser fuente de verdad.
- Hallazgos AUD-NG-377/378/379 dentro de TASK-068; no se crean tareas derivadas. Expediente único Auditoría/AUDITORIA_TASK-068_C1.318.md.


## C1.319 — TASK-068: arquitectura implementada parcialmente
- Fuente de verdad: CorrespondenciaIdentificadores en Spreadsheet maestro, 13 columnas; unicidad lógica por sistemaOrigen/tipoEntidad/idOriginalLegado/institucionId.
- HistorialDecisionesIdentidad append-only; altas PENDIENTE_REVISION; solo Secretaría/Administrador con token verificado pueden confirmar/rechazar con motivo.
- User-Service expone registerLegacyIdentifierMapping, resolveInternalIdFromLegacy, resolveLegacyIdFromInternal, resolveUserByLegacyId, reviewLegacyIdentifierMapping y getIdentityDecisionHistory. Resolución solo CONFIRMADA y ámbito IMA_INSTITUTION_ID.
- Accounting-Service resuelve referencias confirmadas; importDataWithColumnMapping se bloquea con DESTINATION_WRITER_NOT_CONFIGURED porque no existe contrato de escritura destino verificado.
- Requiere configurar IMA_INSTITUTION_ID idéntico en ambos Apps Script. IndexedDB no es fuente de verdad. Runtime y pruebas de dos fuentes pendientes.


## TASK-068 — C1.320, cliente de correspondencias
- IndexedDB v5 incorpora identity_mapping_cache; clave compuesta institucional/origen/tipo/ID legado y persistencia exclusiva de mapeos confirmados.
- js/api.js expone wrappers de alta, resoluciones, revisión e historial. El cliente no concede permisos ni convierte la caché en fuente de verdad.
- Pendiente verificar upgrade real, aislamiento y runtime; importación destino continúa bloqueada de forma segura.


## TASK-068 — C1.321, controles de lectura y confirmación
- Resolución/lectura no crea hojas; creación separada para escritura bajo ScriptLock.
- La revisión humana solo confirma persona/usuario cuando existe el ID en hoja y columna canónicas verificadas; tipos no soportados fallan cerrado.
- Motivo de bitácora sanitizado y limitado; hash de origen calculado en backend. Pruebas runtime pendientes.


## TASK-068 — C1.322, destinos permitidos para revisión
- Validadores versionados: Personas.PersonaID, Usuarios.UserId, ExpedientesEstudiantes.ExpedienteID, ResponsablesTutores.ResponsableID, CatalogoAsignaturas.AsignaturaID, Matriculas.MatriculaID y DocumentosEstudiante.DocumentoID.
- Empleado/curso/otros fallan cerrado hasta identificar contratos reales. USER/ACADEMIC comparten SPREADSHEET_ID en código versionado; instancia real no probada.


## TASK-068 — C1.323: límite de integración
- ACCOUNTING no contiene UrlFetchApp.fetch; no se acredita delegación hacia handlers ACADEMIC/USER.
- convertAdmissionToStudent y createStudentEnrollment conservan invariantes de dominio y no satisfacen contrato genérico de importación. registerStudentEnrollment no tiene lock observado y tampoco crea expediente/persona.
- No se habilita writer por inferencia; mantener DESTINATION_WRITER_NOT_CONFIGURED hasta definir contrato explícito por entidad.


