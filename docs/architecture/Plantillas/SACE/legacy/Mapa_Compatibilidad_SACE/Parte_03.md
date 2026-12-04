## 12. Orquestación local snapshot→plantilla→XLS candidato — C1.838

Se creó `js/sace-export-orchestrator.js` como módulo puro de composición en memoria. Recibe bytes de plantilla, snapshot de asistencia autenticado, los dos snapshots de calificaciones, IDs explícitos de parciales, equivalencias documentType→documentMarker, contexto de plantilla y configuración de escala. Invoca el proveedor, resuelve filas por identidad/nombre/marcador y ejecuta `prepareCandidateExport`.

Después de generar el archivo, vuelve a inspeccionar el XLS y verifica las 22 filas en las cinco celdas editables (inasistencias y notas de ambos parciales y recuperación), además de tamaño OLE, capacidad, fórmulas, validaciones y merges. Devuelve bytes en memoria con estado `candidate`, cantidad de filas y limitaciones; no escribe archivos, no descarga, no invoca SACE y no se integra a UI.

El contrato usa las tres plantillas XLS versionadas en el repositorio y snapshots/identidades/calificaciones/asistencia sintéticos. GitHub Actions 44542962606 SUCCESS. Demuestra la ruta de extremo a extremo local, no la compatibilidad oficial ni la carga real. Los mapeos documentales de prueba son ficticios; la equivalencia real debe ser aprobada con plantilla docente autorizada.


## 13. Directorio de identidad USER→Academic para el snapshot SACE — C1.839

Se corrigió el límite de servicio detectado en C1.838: Academic-Service y USER-Service usan almacenes independientes. Academic-Service no tiene una hoja `Personas` canónica y no debe leerla localmente. La acción `getSaceAttendanceSnapshot` ahora valida las matrículas en el libro académico y solicita la identidad al USER-Service por el envelope HMAC interservicio ya implementado (`createInterServiceEnvelope` / `verifyInterServiceEnvelope`, credential type `IMA_MIGRATION_HMAC_SECRET`). No se crea un secreto ni protocolo paralelo.

USER-Service solo acepta la acción `getSaceStudentIdentityDirectory` cuando el envelope viene de `ACADEMIC` y está dirigido a `USER`. Revalida el token de sesión, rol Profesor, UserID e institución; valida cuentas estudiantiles y Personas activas; devuelve únicamente UserID, identificación, tipo documental y nombre para la lista solicitada. No expone email ni teléfono. La protección HMAC, vigencia y replay usa el protocolo interservicio existente.

Se corrigió además el contrato de lectura de `PeriodosAcademicos`: el esquema canónico declara `TipoPeriodo` (con lectura compatible de `Tipo` legado), no un encabezado obligatorio `Tipo`. El endpoint ya no intenta leer `Usuarios` ni `Personas` desde el spreadsheet de Academic-Service.

**Límite operativo:** la integración requiere `IMA_USER_SERVICE_URL` configurada en Academic-Service y un credential ACADEMIC→USER activo/verificable en el catálogo HMAC de ambos servicios. Si falta cualquiera, la solicitud falla cerrada. BETA-EXAM-110 documenta esa prueba real.


## 14. Snapshots contextuales de calificaciones desde Exam-Service — C1.840

Se añadió getSaceGradebookSnapshot en Exam-Service como una acción de lectura autenticada para Profesor. La acción reutiliza withAuthorizedExamRead_ y getGradebookDataUnlocked_, por lo que mantiene el permiso de rol, el contexto institucional, la asignación docente y el bloqueo de lectura existente. No crea un mecanismo de autenticación ni una ruta de acceso alternativa.

El endpoint recibe el PeriodoID académico y el identificador de parcial que utiliza el libro como dos valores separados. La correspondencia se exige explícitamente desde Academic-Service (examPeriodMappings); no se deduce del orden ni del nombre del periodo. El endpoint comprueba que el cierre corresponde al mismo AnoID, PeriodoID/parcial, grado, sección y asignatura, exige un único cierre Cerrado y rechaza esquemas legacy que no permitan comprobar el año.

El DTO devuelve únicamente el roster solicitado (UserID, nombre, grado y sección), los resúmenes de calificación mínimos, el estado de cierre y el contexto. No devuelve correo, observaciones ni registros completos de calificaciones. Las recuperaciones del roster se mantienen visibles para que el proveedor bloquee mientras la semántica oficial siga sin resolverse.

Academic-Service añade requestSaceGradebookSnapshotFromExam_ y consulta ambos parciales usando el token de sesión del Profesor; Exam-Service vuelve a validar ese token, el rol, la asignación docente y la institución. La URL se configura en IMA_EXAM_SERVICE_URL. getSaceAttendanceSnapshot exige dos pares explícitos { periodoId, parcial } y devuelve gradebookSnapshots vinculados por periodoId, junto al snapshot de asistencia e identidad USER.

**Verificación local:** Actions 44548365751 (Academic-Service) SUCCESS. En Exam-Service, el nuevo contrato y la suite específica de Exam-Service pasaron en 44548848434; el workflow completo reportó FAIL solo en tres pruebas generales ajenas a este cambio (phase22-document-management-suite-contract, accounting-school-document-binary-integrity y session-token-expiry). La prueba de scope también conserva un fallo ajeno configureSchoolDocumentTemplate ausente. Estos fallos no se presentan como PASS ni alteran la evidencia de los contratos específicos.

**Límite:** la llamada HTTP entre los despliegues, la URL IMA_EXAM_SERVICE_URL y la sesión válida del entorno beta se verifican en BETA-EXAM-111. No hay UI, descarga ni exportación productiva.


## 15. Consumo de gradebookSnapshots en el orquestador — C1.841

Se añadió prepareCandidateExportFromAcademicSnapshot al módulo js/sace-export-orchestrator.js. El wrapper consume directamente attendanceSnapshot.data.gradebookSnapshots, exige exactamente dos snapshots, rechaza periodoId duplicado, snapshots inválidos y discrepancia entre el periodoId de la entrada y el contexto interno.

Los parciales se seleccionan únicamente por partial1PeriodId y partial2PeriodId explícitos. El wrapper construye la entrada del orquestador interno con los snapshots recuperados del objeto Academic y no utiliza partial1Gradebook/partial2Gradebook si el llamador intenta suministrarlos por separado. Los IDs no se infieren del orden ni del nombre.

El contrato sace-export-orchestrator-contract.test.js ahora construye snapshots académicos con los dos gradebookSnapshots y ejecuta la composición binaria sobre las tres plantillas XLS del repositorio. Verifica las 22 filas D/E/F/G/H, el tamaño y estructura del archivo, y comprueba que un gradebook externo manipulado no sustituye los datos contenidos en el snapshot. Incluye rechazos para snapshots faltantes, periodos duplicados y contexto-periodo discordante.

**Verificación:** GitHub Actions 44549715550 — SACE template structure compatibility contract: SUCCESS. Pasaron sintaxis del orquestador y contrato, proveedor, estructura XLS y parcheo binario.

**Límite:** el orquestador sigue siendo una composición local interna y devuelve bytes con estado CANDIDATE. No se expone a UI, no descarga ni guarda archivos, no llama a SACE y no convierte el objeto recibido en una prueba de autenticidad de un servicio desplegado. La llamada real entre servicios se valida separadamente en BETA-EXAM-111.

Estado AUD-NG-167: [~] En progreso.
Siguiente acción: hacer explícita la política de inasistencias justificadas. El proveedor no debe asumir si una ausencia justificada cuenta para SACE; debe exigir una regla configurada y probada, conservando el bloqueo cuando no exista decisión institucional/plantilla oficial.


## 16. Política explícita de ausencias justificadas — C1.842

Se eliminó la decisión implícita de contar todas las ausencias justificadas. El proveedor ahora exige absencePolicy.justifiedAbsenceMode con uno de dos valores explícitos: COUNT o EXCLUDE. COUNT incluye las ausencias justificadas; EXCLUDE las omite. Las tardanzas y otros estados no incluidos en el catálogo de ausencias siguen sin incrementar el contador.

Cada registro de asistencia debe incluir el booleano justificado; si falta o no es booleano, el proveedor rechaza el cálculo. Si no se proporciona una política válida, también falla cerrado. La respuesta candidate conserva el modo seleccionado y declara que es una entrada explícita todavía no confirmada contra la regla oficial SACE. No se agregan valores predeterminados.

El parámetro se propaga desde prepareCandidateExportFromAcademicSnapshot hasta el proveedor. Los contratos prueban ambos modos, ausencia de política, modo inválido y estado de justificación faltante. Los fixtures son sintéticos; COUNT y EXCLUDE son opciones configurables, no equivalencias oficiales declaradas.

**Verificación:** GitHub Actions 44550379659 — SACE template structure compatibility contract: SUCCESS. Pasaron sintaxis y contratos del proveedor/orquestador, pruebas estructurales XLS y parcheo binario.

**Límite:** la selección institucional del modo queda pendiente de BETA-EXAM-112 y evidencia oficial autorizada. El resultado permanece CANDIDATE; no se habilita UI, descarga ni carga SACE.


## 17. Justificación de inasistencia: fuente canónica y sincronización — C1.843

El campo RegistrosAsistencia.Justificado no se considera por sí solo evidencia de una justificación aprobada. El flujo ordinario saveClassAttendance puede escribir ese booleano; por ello, el snapshot SACE ahora exige también JustificacionID y consulta JustificacionesAsistencia.

resolveSaceAttendanceJustification_ aplica estas reglas por cada registro de sesión/estudiante:
- Sin JustificacionID y Justificado=false: no se considera justificado, siempre que no exista una justificación canónica aprobada o pendiente de sincronización para ese mismo estudiante, periodo, sesión y fecha.
- Con JustificacionID: exige un único registro canónico, mismo estudiante y periodo, EstadoRevision=Aprobada, SyncEstado=SINCRONIZADO, sesión aprobada incluida y fecha afectada coincidente.
- Justificado=true sin enlace, enlace ausente/duplicado, estudiante/periodo/sesión/fecha discordantes, aprobación pendiente o sincronización pendiente: rechaza el snapshot.
- También rechaza una justificación aprobada y sincronizada que no esté enlazada al registro de asistencia, para evitar contarla accidentalmente como ausencia no justificada.

Academic-Service devuelve justificacionVerificada=true solo después de comprobar el vínculo canónico o la ausencia de una justificación aplicable. El proveedor exige ese indicador junto al booleano justificado. Los datos sintéticos verifican aprobación/sincronización y las rutas negativas.

**Verificación:** Actions 44552470318 — Academic-Service single authorization context: SUCCESS; 44551873276 — SACE template structure compatibility contract: SUCCESS. Pasaron los contratos del snapshot, proveedor y orquestador.

**Límite:** el snapshot real y las transiciones de justificación en Apps Script desplegado se validan en BETA-EXAM-113. La política COUNT/EXCLUDE sigue sin fuente oficial confirmada (BETA-EXAM-112); la plantilla oficial y recuperación también pendientes.


