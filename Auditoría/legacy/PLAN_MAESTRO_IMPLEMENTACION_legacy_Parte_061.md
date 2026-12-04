<!-- Plan Maestro original; parte 061/071; offsets Unicode [980590,997198); contenido original contiguo. -->

### Continuación C1.813 — cierre de revisión docente y actualización de evidencia
- **AUD-NG-158:** revisión de createTask/updateTask/createStudyMaterial/deleteStudyMaterial y uploadFile completada en código/CI. createTask mantiene asignación docente, ámbito departamental y registro ResourceOwnership; se elimina el permiso dinámico redundante registerResourceOwnership porque la acción pública ya pasó RBAC en el dispatcher. updateTask conserva lock, actor verificado, titularidad/asignación y el historial append-only de fecha límite. Task-Service security run 44155426842 SUCCESS.
- **F34-TASK03:** revisión completada sin retirar ABAC funcional necesario. El token/rol se verifica una vez y se reutiliza el contexto; se mantienen asignación, oferta, período, matrícula y sesiones exactas. La revalidación de ámbito dentro del lock de la constancia se conserva por el requisito de revocación antes de escribir. Academic-Service run 44155827504 SUCCESS (incluye academic-teacher-justification-abac.test.js y academic-absence-justification-canonical.test.js). BETA-FUNC-102 permanece pendiente.
- **C1.812/C1.813 beta:** BETA-FUNC-110 se amplía para PDF/MP4, versionado/restauración sin hash obligatorio y privacidad Drive. Se añade BETA-FUNC-118 para dos docentes/dos aulas, acceso a tareas, carga genérica, materiales, autoría, soft-delete e idempotencia/lock. Ambas pendientes de despliegue beta; no bloquean la implementación local.
- **Estado:** Pendiente.
- **Siguiente:** C1.814 — revisar comentarios/notas, versiones, devoluciones y calificaciones en Task-Service. La revisión de createTask/updateTask queda cerrada para el mandato actual; no duplicar sus pruebas.



### C1.814 — revisión y estabilización de comentarios, versiones y mutaciones de entrega
- **Alcance:** Task-Service: `addSubmissionComment`, `getSubmissionComments`, `getSubmissionVersions`, `getSubmissionDocumentPreviewUrl`, `returnSubmissionForRevision`, `deleteSubmission`, `gradeSubmission` y `gradeSubmissionWithRubric`.
- **Autorización:** el dispatcher sigue siendo el único punto de autorización de rol por acción. El wrapper `withAuthorizedTaskSubmissionMutation_` reutiliza la identidad verificada y recibe la operación específica; la relación tarea/entrega se verifica bajo ScriptLock, sin volver a validar la sesión.
- **Integridad:** devolver para corrección actualiza el estado y registra comentario privado con actor real; si falla el comentario, revierte la fila. Eliminar entrega mueve el archivo a papelera y elimina la fila; si falla la fila, restaura el archivo. El preview reutiliza la identidad verificada. El historial de versiones no devuelve URL cruda de Drive.
- **Privacidad:** comentarios privados visibles solo para personal; estudiantes no pueden forjar autor/rol ni crear notas privadas. El preview requiere vínculo único entre fileId y entrega accesible.
- **Pruebas:** Task-Service security local contracts run 44158016729 SUCCESS (Node 22.23.4), incluidos 12 contratos nuevos de mutaciones/comentarios/versiones, historial de calificaciones/fechas, ownership, uploads y single-auth. `node --check js/teacher.js` PASS.
- **Hallazgo no resuelto:** deleteSubmission conserva eliminación física y no realiza cascada sobre EntregasVersiones/ComentariosEntregas. No se cambia la retención sin una regla explícita; C1.815 debe decidir conservación, soft-delete o purga.
- **Beta:** BETA-FUNC-122 pendiente para verificar permisos reales de Drive, comentarios, versiones, devolución, calificación y eliminación con rollback.
- **Estado:** Pendiente.
- **Siguiente:** C1.815 — definir la retención de historial al eliminar entregas y ejecutar BETA-FUNC-122.



### C1.815 — cierre de AUD-NG-165: privacidad, versiones y baja lógica de entregas
- **Requisito:** AUD-NG-165 de `pendientes/Docente/Pendientes.md`, derivado de TAREA-10. Mantiene separados los alcances de AUD-NG-002 (autenticación), AUD-NG-124 (calificaciones/rúbricas) y AUD-NG-158 (autoría/ámbito docente).
- **Resultado:** comentarios privados filtrados por rol/relación; autoría desde identidad verificada; denegaciones registradas sin contenido privado; versiones limitadas a propietario/docente autorizado; preview de versión actual e histórica con relación única; devolución bajo lock y rollback; eliminación lógica idempotente con trazabilidad y referencias conservadas; reentrega reactiva el mismo registro y crea nueva versión.
- **Verificación local:** Task-Service security local contracts run 44171548172 SUCCESS (Node 22.23.4), incluyendo 13 contratos de mutación, 30 de acceso, reentrega, ownership, grade history 14/14, deadline, upload, single-auth y `node --check js/teacher.js`. Backup/restore run 44171274487 SUCCESS.
- **Hallazgo externo independiente:** Department Scope run 44171274513 FAIL en Phase22 porque el contrato busca `configureSchoolDocumentTemplate` y esa función no existe en ACCOUNTING. No corresponde a Task-Service ni bloquea AUD-NG-165.
- **Beta:** BETA-FUNC-122 queda Pendiente beta; validar Drive/Sheets y permisos efectivos en despliegue. No se declara prueba beta ejecutada.
- **Estado:** Pendiente.
- **Siguiente tarea elegible:** revisar el siguiente pendiente del Plan Maestro, manteniendo AUD-NG-149/121/152 abiertos para sus requisitos propios y sin reabrir AUD-NG-165 por pruebas beta.


### C1.818 — AUD-NG-166: circuito de adjuntos de examen
- **Alcance:** completar la carga y recuperación de adjuntos sin añadir validaciones por archivo ajenas al flujo de autorización existente.
- **Cambios:** carga desde js/exam.js; configuración MIME y máximo de archivos en autoría docente; límite de 5 MiB por archivo; almacenamiento privado Drive; hoja AdjuntosExamen con referencias de entrega, examen, pregunta y estudiante; lectura de bytes dentro de getExamResultUnlocked_ tras autorización contextual; sanitización de nombre; rollback de archivos y filas si falla la persistencia; envíos ordinarios sin dependencia del servicio Drive.
- **Integridad:** el envío sigue usando ScriptLock existente; la lectura sigue usando el contexto de getExamResult y su comprobación de propiedad/ámbito; no se crea endpoint público ni URL Drive compartida. La nota continúa Pendiente de revisión para adjuntos.
- **Pruebas:** nuevo contrato Node de adjuntos con MIME inválido, discrepancia MIME, asociación, lectura, privacidad y rollback; workflow Exam-Service incluye el contrato. Run 44293396510 SUCCESS, incluyendo node --check de js/exam.js, js/teacher.js, js/results.js y regresiones de envío, permisos, ownership y resultados.
- **Correcciones realizadas por CI:** regex MIME, mock de Drive, expectativa del nombre saneado y eliminación de dependencia de Drive para envíos sin adjuntos; todos corregidos antes de la ejecución verde.
- **Pendiente:** verificación manual de UI/navegador, runtime desplegado Apps Script/Sheets/Drive y privacidad efectiva. AUD-NG-166 permanece abierta; no iniciar TAREA-12 hasta completar estos puntos.
- **HEAD de código:** a96385531fa128583e5c2d19d842d7957de0ef09. **Checkpoint anterior:** C1.817.


### C1.819 — revisión de permisos de Drive para adjuntos
- **Hallazgo de API:** Permission.NONE no puede combinarse con Access.PRIVATE según la documentación de DriveApp; se reserva la combinación NONE con Access.ANYONE. Se cambió a Access.PRIVATE y Permission.VIEW para mantener el archivo no público y no conceder acceso por enlace. Referencias oficiales: https://developers.google.com/apps-script/reference/drive/permission y https://developers.google.com/apps-script/reference/drive/access.
- **Prueba:** el contrato de adjuntos verifica la combinación soportada; Exam-Service Actions 44293858585 SUCCESS en cb71ca436b5135576b991a9544b94c2eae35635f.
- **Límite:** la política efectiva en la cuenta Drive desplegada debe verificarse en BETA-FUNC-123; el contrato simulado no sustituye la prueba real.


### C1.820 — auditoría de Node.js y Actions para AUD-NG-166
- **Cobertura del servicio:** 35/35 contratos Exam-Service PASS en Actions 44294486069. Se comprueba sintaxis de backend/exam-service/Code.gs con node --check desde stdin y de todos los .js bajo js/ y backend/.
- **Cobertura general:** 164 pruebas Node ejecutadas; 161 PASS, 3 FAIL ajenas al alcance: Phase22 busca configureSchoolDocumentTemplate (ACCOUNTING), accounting-school-document-binary-integrity busca ensureSchoolDocumentIssuedSchema_ (ACCOUNTING), y session-token-expiry falla USER/valid. No se cambiaron esas áreas.
- **CLI:** no existe paquete, directorio ni script CLI declarado.
- **Decisión:** AUD-NG-166 sigue abierta por pruebas de navegador y beta real de Drive/Sheets; no avanzar a TAREA-12 todavía.

### C1.844 — AUD-NG-167: consistencia concurrente del snapshot de asistencia
- Academic-Service captura sesiones, registros y justificaciones bajo el ScriptLock compartido por sus mutaciones; libera antes de las llamadas remotas y falla cerrado ante timeout. El contrato prueba lectura protegida, liberación, timeout y error de fuente.
- Academic-Service Actions 44561762541 SUCCESS en Node.js 22.23.4; sintaxis y 12 pasos del workflow PASS. Diferencia neta desde C1.843: tres archivos, sin cambios fuera de alcance. Rama base intacta.
- AUD-NG-167 permanece En progreso. Siguiente: revisar integración snapshot→proveedor/orquestador SACE y conteo; BETA-EXAM-107/113 y validaciones de plantilla/regla oficial siguen pendientes.

### C1.845 — AUD-NG-167: proveedor SACE rechaza sesiones no cerradas
- `countAbsencesForPeriod` exige un estado cerrado/finalizado/completado y un `fechaCierre` parseable para cada sesión recibida. El contrato cubre sesiones abiertas y timestamp ausente; el orquestador usa el mismo proveedor.
- SACE template structure compatibility contract 44562739416 SUCCESS en Node.js 22; sintaxis y contratos de plantilla, parcheo binario, proveedor y orquestador PASS. Diferencia neta: tres archivos, sin cambios fuera de alcance; rama base intacta.
- AUD-NG-167 permanece En progreso. Siguiente: probar la denegación extremo a extremo desde `prepareCandidateExportFromAcademicSnapshot` y continuar con mapeos/validaciones beta pendientes.

### C1.846 — AUD-NG-167: integración Academic→proveedor y contexto SACE
- El contrato ejecuta `getSaceAttendanceSnapshot` real en VM y pasa su salida al proveedor con los dos snapshots de calificaciones; valida conteos por parcial, identidad y mapeo documental.
- El orquestador valida un `academicTemplateContextMapping` explícito contra el contexto académico del snapshot y los metadatos de plantilla. Si falta, mantiene salida CANDIDATE con limitación; si contradice el snapshot/plantilla, rechaza. No presume equivalencia entre etiquetas académicas y SACE.
- Actions 44563404725 (Academic-Service) y 44564429486 (SACE template compatibility) SUCCESS; Node 22, sintaxis y contratos PASS. Rama base intacta.
- AUD-NG-167 sigue En progreso; siguiente: revisar efectos de generación binaria candidata y continuar solo mapeos respaldables; BETA-EXAM-105/106/107/108/110/111/112/113 pendientes.

### C1.847 — AUD-NG-167: integridad del candidato y coherencia temporal
- El contrato comprueba que el orquestador devuelve un buffer separado y no modifica el XLS fuente. El proveedor exige `AnoID` coincidente con el contexto y rangos de parciales no solapados/invertidos.
- SACE Actions 44564738163 y 44564960798 SUCCESS; Academic-Service Actions 44564960766 SUCCESS. Node 22.23.5, sintaxis y contratos PASS. Solo tres archivos cambiados desde C1.846; rama base intacta.
- AUD-NG-167 sigue En progreso; siguiente: revisar mapeos pendientes y separar evidencia local de validación oficial/beta.

### C1.848 — AUD-NG-167: bloqueo integral del snapshot local
- El ScriptLock se adquiere antes de leer año, periodos, asignatura, matrículas, sesiones, registros y justificaciones; USER/Exam quedan fuera del lock. `reconcileStudentLifecycleState` ahora usa el mismo lock.
- Contrato de snapshot y auditoría estática de escritores PASS. Academic Actions 44566020450 y cuatro workflows transversales PASS; Department Scope 44566020516 falla por `configureSchoolDocumentTemplate` ausente también en C1.843, ajeno al cambio.
- BETA-EXAM-107/113 se amplían con concurrencia real pendiente. AUD-NG-167 continúa en progreso.

### C1.849 — AUD-NG-167: año lectivo en el mapeo SACE
- assertAcademicTemplateContextMapping exige academic.anoId coincidente con el snapshot; test negativo cubre mapeo 2025 frente a snapshot 2026. No se inventa un campo de año en el XLS.
- SACE template compatibility Action 44567642763 y check structural-contract 135713668765 SUCCESS (Node.js 22, sintaxis y contratos).
- AUD-NG-167 continúa En progreso; siguiente: revisar campos restantes y mantener CANDIDATE hasta contar con evidencia oficial.

### C1.850 — AUD-NG-167: aislamiento de la salida candidata
- Nuevo contrato comprueba que no hay activación del exportador en dashboards/scripts, que Academic-Service y Exam-Service exponen únicamente snapshots SACE de lectura y que el orquestador no ejecuta I/O externo ni upload/download.
- Workflow SACE amplía paths de push y pull_request. Actions 44568433648 y 44568552763 SUCCESS; Node.js 22, sintaxis, estructura, parcheo, proveedor, orquestador y aislamiento PASS.
- AUD-NG-167 sigue En progreso; siguiente: revisar identidad/tipo documental, código de centro, jornada y recuperación sin presumir equivalencias oficiales.

### C1.851 — AUD-NG-167: faltantes de mapeo sin inferencias
- El orquestador expone que SedeID no tiene equivalencia oficial de código de centro SACE y que HorariosClase/OfertaAcademica no relacionan JornadaID; el proveedor mantiene mapeo documental explícito y bloquea recuperación no verificada.
- Contrato SACE Action 44568907040 SUCCESS (Node.js 22; sintaxis y suites SACE PASS). No se modifica el esquema de horarios de AUD-NG-168 ni se inventan códigos.
- AUD-NG-167 continúa En progreso; siguiente: revisar procedencia de metadatos de plantilla y correspondencia de parciales con snapshot.

### C1.852 — AUD-NG-167: semántica de encabezados SACE
- parseCompound ya valida todos los encabezados de columnas y rechaza cambios con SACE_HEADER_LAYOUT_MISMATCH. Se añadió una prueba que altera PARCIAL II en una copia binaria y confirma el rechazo sin mutar el XLS fuente.
- SACE Action 44569480900 SUCCESS; Node.js 22, sintaxis, estructura, parcheo, proveedor, orquestador y aislamiento PASS.
- AUD-NG-167 continúa En progreso; siguiente: hacer explícito en las limitaciones del candidato que procedencia/vigencia/año de plantilla no están acreditados.

### C1.853 — AUD-NG-167: procedencia y vigencia de plantilla
- El orquestador advierte en cada salida que la fuente oficial, fechas de vigencia y año aplicable no están verificados; el manifiesto permanece CANDIDATE con officialSourceVerified=false y effectiveFrom/effectiveTo nulos.
- El proveedor explicita que PeriodoID→parcial se suministra y no se infiere; Exam-Service separa el PeriodoID IMA de la etiqueta parcial SACE. Action 44569733548 SUCCESS (Node.js 22, contratos SACE completos).
- AUD-NG-167 continúa En progreso; siguiente: revisar la relación periodo↔parcial↔encabezado sin declarar equivalencia oficial.

### C1.854 — AUD-NG-167: mapeo de parciales
- El orquestador exige que cada gradebookSnapshot identifique I/II Parcial de forma coherente en el envelope y en el contexto Exam-Service; vincula esos labels con las columnas PARCIAL I/II del XLS candidato. El proveedor valida también orden y no solapamiento temporal.
- Pruebas negativas de mapeo invertido y discrepancia envelope/contexto PASS. SACE Action 44570312787 SUCCESS (Node.js 22; todas las suites del workflow).
- AUD-NG-167 sigue En progreso; siguiente: revisar año, PeriodoID y rangos temporales de asistencia/gradebook.

### C1.855 — AUD-NG-167: coherencia integrada de año y periodos
- El contrato del orquestador prueba que gradebooks y periodos comparten año, que los rangos no se solapan y que estas condiciones se cumplen desde el flujo snapshot→candidato. Se agregaron tres pruebas negativas integradas.
- SACE Action 44570594868 SUCCESS (Node.js 22; todas las suites SACE).
- AUD-NG-167 continúa En progreso; siguiente: revisar no mutación de snapshots y orden de operaciones.

### C1.856 — AUD-NG-167: no mutación y determinismo
- El contrato comprueba que snapshot, mapeos y gradebooks no se mutan y que llamadas repetidas con entradas idénticas generan el mismo XLS candidato byte a byte. El template fuente permanece intacto.
- SACE Action 44570887832 SUCCESS (Node.js 22; sintaxis y todas las suites SACE).
- AUD-NG-167 sigue En progreso; siguiente: revisar el cómputo de ausencias y la política explícita COUNT/EXCLUDE.

