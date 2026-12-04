<!-- Plan Maestro original; parte 060/071; offsets Unicode [963846,980590); contenido original contiguo. -->

Cada subcapacidad solo volverá a Completada cuando el servicio valide sesión/rol una vez en el punto de entrada, reutilice el contexto durante la operación, no haga llamadas de red para adquirir/liberar autorizaciones ni encadene otra llamada solo para reautorizar, y sus pruebas demuestren acceso permitido/denegado, sesión expirada y eliminación de cuenta sin exigir revocación de rol en mitad de una operación ya autorizada. Se mantienen las comprobaciones funcionales mínimas de campos, datos y almacenamiento, sin repetirlas por adjunto.

**Siguiente ejecución:** inventario de callsites y conteo de validaciones/llamadas en ACADEMIC, EXAM y TASK; después, refactorización focalizada y contratos locales de llamadas/latencia.


# Addendum de ejecución — C1.810 / primeras correcciones de autorización única

**Alcance:** primera iteración de implementación sobre los subflujos reabiertos por C1.809. No cierra TASK-153, TASK-134, TASK-142 ni AUD-NG-158; registra correcciones focalizadas que deben integrarse en una reevaluación más amplia.

- **TASK / calificación:** el dispatcher doPost conserva la única validación RBAC/sesión por acción. withAuthorizedTaskSubmissionMutation_ ya no vuelve a llamar validateRolePermission bajo ScriptLock; reutiliza el actor validado y lo pasa a getTaskServiceSubmissionAccess_. Se mantienen el lock, la búsqueda única de entrega/tarea y los controles funcionales de pertenencia para evitar calificar una entrega incorrecta.
- **TASK / edición:** updateTask reutiliza initialIdentity durante la escritura protegida; se retiró la segunda llamada a getVerifiedTaskIdentity_ después de adquirir el lock. Se conservan el lock, las reglas de asignación docente y el historial de cambio de fecha límite con rollback.
- **ACADEMIC / carga documental:** uploadStudentDocument conserva la comprobación de sesión/rol/contexto en el punto de entrada y la comprobación funcional inicial del expediente/solicitud. Bajo ScriptLock reutiliza actor, alcance y el mismo handle de Spreadsheet; ya no vuelve a verificar identidad ni ámbito ni abre otra vez el mismo Spreadsheet únicamente para repetir esas comprobaciones.
- **Pruebas:** los contratos TASK simulan la validación central del dispatcher una sola vez, verifican que el wrapper no reautoriza bajo lock y que el actor se reutiliza. El contrato ACADEMIC cambia las expectativas de revocación a mitad de una operación: una vez autorizada la acción, no se ejecuta una segunda autorización durante la misma ejecución. Los locks de integridad permanecen probados.
- **GitHub Actions:** Task-Service security local contracts, run 44144320345, commit probado 7dc642061d411de21686f2528766b5f46ddad596: SUCCESS. Academic-Service single authorization context, run 44144146101, commit probado 32ca74bea7038b14c3d99b48871cf92f5dd9de32: SUCCESS. Los comandos Node se ejecutaron en runners; CLI local NOT RUN.
- **Fallos transversales no atribuibles a esta iteración:** Department Scope run 44144146334 falla en Phase22 porque el contrato solicita configureSchoolDocumentTemplate, ausente en ACCOUNTING; Accounting Import Preflight run 44144146146 falla porque auditor-readonly-role.test.js espera un espaciado literal que no coincide con la declaración compacta de secureDocumentAction. Ambos se mantienen como incidencias separadas y no se alteran en esta iteración.
- **Límites:** no se ha validado Apps Script/Sheets/Drive reales ni despliegue beta. C1.810 no autoriza marcar como completadas las tareas reabiertas; TASK-134, TASK-142 y AUD-NG-158 siguen en Revisión requerida, y TASK-153/AUD-NG-386 continúa abierta.

**Siguiente tarea:** simplificar los flujos de carga de documentos/materiales/imágenes/videos: auditar uploadStudentDocument y los consumidores de materiales; retirar hash, validaciones binarias avanzadas y deduplicación por adjunto cuando no sean imprescindibles para almacenar/recuperar; conservar solo controles mínimos de formato/tamaño/procesamiento, el RBAC único y la asociación de fecha/usuario/registro.

# Addendum de ejecución — C1.811 / consulta documental de autorización única y retirada de autorización interservicio ACADEMIC

**Identificador:** IMA-EXEC-20261117-ACADEMIC-DOCUMENT-READ-SINGLE-CHECK-01
**Checkpoint anterior:** C1.810.
**HEAD inicial verificado:** c6076cb5774951bd485ea8874356fa8343413583.
**HEAD final de código/contratos:** db2dcbbcfaab05770b587853fdec0e0f727c30db.

**Motivo y explicación:** C1.808 exige que una acción académica se autorice en su punto de entrada y no encadene servicios para volver a pedir permisos. También prohíbe multiplicar comprobaciones por cada archivo de una misma consulta. La antigua integración de referencias interdepartamentales T153-S05/C1.688–C1.692 dependía de una llamada ACADEMIC→USER con HMAC para solicitar un permiso adicional. Esa ruta contradice el mandato actualizado y sus cierres históricos se suspenden.

- **T153-S05 / C1.688–C1.692 reabierta:** sus hitos de consumidor ACADEMIC, consumidor ACCOUNTING y consola administrativa pasan de cierre histórico a **Revisión requerida**. Se mantiene la evidencia histórica, pero no se acepta la completitud anterior. El HEAD actual no contiene un consumidor de autorización de referencias en ACCOUNTING; la consola y los endpoints USER de concesiones permanecen en inventario para decidir su retirada o alcance separado. No se añadirán a CRUD académico.
- **ACADEMIC / getStudentDocuments:** se sustituyó el bucle de assertStudentDocumentScopeAccess_ por una sola llamada a assertStudentRequestScopeAccess_ para el expediente/solicitud de la consulta. Los documentos se filtran localmente por ese destino; la cantidad de adjuntos no multiplica comprobaciones de ámbito. Se preserva la comprobación funcional del vínculo expediente/solicitud cuando se consulta por ambos identificadores.
- **Autorización entre servicios:** se eliminó authorizeDepartmentReferenceReadViaUser_ y su fallback HMAC/UrlFetchApp.fetch de ACADEMIC. Si la comprobación local de ámbito deniega la consulta, se devuelve denegación sin solicitar concesión a USER. La ruta ordinaria ya no consume IMA_DEPARTMENT_REFERENCE_HMAC_SECRET ni crea un segundo viaje de autorización.
- **PREVIEW/DOWNLOAD:** se confirmó que js/secretary.js consume el endpoint directo getStudentDocumentFile; el contrato comprueba que no se invoquen createStudentDocumentAccessToken ni getSecureDocumentStream. La autorización por rol sigue en el dispatcher y la consulta directa conserva el acceso funcional al expediente/documento. TASK-142 continúa en Revisión requerida hasta completar la auditoría de todas las superficies y controles de carga.
- **Pruebas añadidas/actualizadas:** tests/security/departmental-resource-access.test.js ahora usa dos documentos del mismo expediente y afirma una sola comprobación de ámbito por consulta; tests/security/academic-department-reference-consumer.test.js afirma ausencia de llamada interservicio, denegación local y un único control por expediente/solicitud. Se conservan pruebas de no enumeración y aislamiento.
- **GitHub Actions:** Department Reference Consumers Local Contract run 44148585899, Node.js 24: **SUCCESS**; incluye contratos ACADEMIC/ACCOUNTING, regresión de acceso departamental y sintaxis. Accounting Import Preflight run 44148585966: **SUCCESS**. Department Scope run 44148585716: **FAILURE** únicamente en el paso histórico Phase 22 (configureSchoolDocumentTemplate no existe en ACCOUNTING); los pasos ejecutados antes del fallo, incluido academic departmental resource access, academic single authorization context, almacenamiento privado y contratos de integridad, pasaron. No se atribuye ese fallo a C1.811.
- **Verificación adicional:** Academic-Service single authorization context run 44147882353: **SUCCESS**; Task-Service security local contracts run 44147882405: **SUCCESS**. Los runners ejecutaron Node.js 24. CLI local NOT RUN; Apps Script/Sheets/Drive reales y despliegue beta NOT RUN.
- **Archivos de código/prueba:** backend/academic-service/Code.gs; tests/security/departmental-resource-access.test.js; tests/security/academic-department-reference-consumer.test.js. No se modificó ACCOUNTING ni USER en esta iteración.
- **Commits de código/contratos:** b38869c0d3469b73619f6fd5b32b20197b298de0; 40b5d4f6fba8016eb63258793080a0fc527343a2; 0bb3ea2389b5640f16ecf45b1b077d950ac5ac7e; e5fa4a25570300728bdfefe4ace8e52fc124a645; e298e0c972d4fbb2fe6e6f9ebdb3b1eb1630f787; 9e45acbb471c2795ef441f5c7779adf37cccebaa; db2dcbbcfaab05770b587853fdec0e0f727c30db.
- **Estado:** C1.811 es un incremento parcial de TASK-142/mandato C1.808. No cierra TASK-142 ni las tareas reabiertas por C1.809. T153-S05/C1.688–C1.692 queda Revisión requerida. AUD-NG-086 sigue descartada para CRUD académico; AUD-NG-084 conserva su alcance histórico de migraciones.
- **Rama base:** sin escrituras ni cambios.

**Siguiente tarea elegible (C1.812):** inventariar uploadStudentDocument y las cargas de materiales/archivos/imágenes/videos. Reducir SHA-256, inspección binaria, deduplicación y verificaciones repetidas por adjunto cuando no sean necesarias para guardar/recuperar; conservar solo validaciones mínimas de procesamiento/almacenamiento, rol en el punto de entrada y captura de fecha/usuario/registro. Después revisar notas y materiales docentes con el mismo criterio.

# Addendum de ejecución — C1.812 / simplificación de carga documental académica

**Identificador:** IMA-EXEC-20261117-ACADEMIC-UPLOAD-SIMPLIFICATION-01
**Checkpoint anterior:** C1.811.
**HEAD de partida recuperado:** c992e9c99886820c705027390c785db5e23ecca8; se preservó el avance concurrente de 15c4a91f60a4c5b803ed711602e4c6da678e.
**HEAD final de implementación/contratos:** a4c05140078902ebcf57d8665e4c1718b24f229e.

- uploadStudentDocument deja de calcular/verificar SHA-256 y de deduplicar por contenido en el flujo ordinario. Mantiene límite de 50 MiB, decodificación Base64, inferencia MIME, almacenamiento privado, asociación al expediente/solicitud, actor/fecha/versión, ScriptLock, historial y rollback.
- Se admite video junto con documentos e imágenes; se añadió rechazo mínimo de rutas/caracteres de control y extensiones ejecutables/doble extensión antes de escribir en Drive.
- Se eliminó verifyDocumentIntegritySha256 del servicio, dispatcher y RBAC. La lectura/restauración usa disponibilidad y privacidad del archivo, sin exigir hash por documento; el historial legacy se conserva.
- Pruebas: Academic-Service single authorization context run 44152560639 SUCCESS (Node 22.23.4); Accounting Import Preflight run 44152855886 SUCCESS (Node 24.22.2, 46 pasos); Department Reference Consumers run 44152616978 SUCCESS. Department Scope run 44152616945 falla en Phase22 por configureSchoolDocumentTemplate ausente en ACCOUNTING; no bloquea este incremento, cuyos contratos locales específicos pasaron.
- Node CLI local NOT RUN; Apps Script/Sheets/Drive reales y beta NOT RUN.
- TASK-142 permanece Revisión requerida. Este checkpoint no cierra notas/materiales docentes ni las subcapacidades reabiertas por C1.809.

**Nota de continuidad C1.813:** el estado anterior describía correctamente el corte de C1.812. La siguiente iteración incorporó uploadFile, createStudyMaterial, deleteStudyMaterial y getStudyMaterials en Task-Service; createTask/updateTask y los flujos de notas/calificaciones siguen abiertos.

# Addendum de ejecución — C1.813 / simplificación Task-Service de cargas y materiales docentes

**Identificador:** IMA-EXEC-20261117-TASK-MATERIAL-UPLOAD-SIMPLIFICATION-01
**Checkpoint anterior:** C1.812.
**HEAD inicial:** a4c05140078902ebcf57d8665e4c1718b24f229e.
**HEAD final de implementación y contratos:** 28e8b744482910ebe49a0b55f2cc962cc8c2702c.

**Explicación y relación con C1.812:** C1.812 cerró el subflujo de documentos del expediente, pero dejó pendientes los materiales docentes y las cargas generales de Task-Service. C1.813 continúa el mismo mandato C1.808 sobre esos caminos. No se amplía la autorización interservicio ni se añade una validación de contenido por cada archivo.

- uploadFile dejó de depender de validateTaskUploadFile_ y de una lista cerrada de MIME/extensiones para el contenido. Admite documentos, imágenes, videos y tipos genéricos; infiere MIME desde el data URI o extensión y conserva decodificación Base64 y límite operativo de 50 MiB.
- Se mantiene una protección mínima de nombre (rutas, caracteres de control y extensiones ejecutables/doble extensión) y se conserva la comprobación funcional de que el estudiante puede entregar a esa tarea o el docente puede administrar la tarea. Esta comprobación se hace una vez por acción de carga; no se inspecciona ni se reautoriza cada adjunto.
- La ruta de carpetas reutiliza el perfil devuelto por la comprobación de acceso del estudiante o los datos de la tarea para grado/sección; no vuelve a consultar el perfil del usuario solo para construir la ruta.
- createStudyMaterial registra campos, autor y fecha. Se conservan las asignaciones activas de aula para docentes y el permiso administrativo para materiales generales; no se consulta Drive para revalidar la existencia del archivo en el registro del material.
- deleteStudyMaterial conserva la titularidad del material y la eliminación lógica; getStudyMaterials conserva audiencia/estado/fecha y ámbito de aula. Son reglas funcionales de recurso, no verificaciones de integridad por archivo.
- createTask ya no solicita el permiso dinámico adicional registerResourceOwnership además del RBAC de entrada. Aún mantiene el ámbito departamental y el registro de ownership; no se declara terminado el flujo de creación/edición de tareas.
- uploadFile sigue guardando metadatos de asociación (tarea, usuario, fecha, MIME, tamaño y carpeta). El rollback se limita a retirar el archivo si falla el registro de sus metadatos; no se usa como autorización adicional.

**Archivos runtime y contratos:**
- backend/task-service/Code.gs
- tests/security/task-service-security-contract.test.js
- tests/security/task-service-resource-ownership.test.js
- tests/security/task-service-upload-contract.test.js
- tests/security/task-service-deadline-history.test.js

**Commits relevantes de C1.813:**
- e4ac52c15ecab7c9197c862dac594a0e6c35e970 — primera simplificación de upload/materiales.
- dd2abe52f85d1b60923de924a437aa5fe8d72762 — contratos de materiales y carga genérica.
- f4ad900af11a67a36fb152329d549019f65fc962 — preservación de ownership funcional de tarea/aula/material.
- 8059482c948c8f8da9298174e25c876ae2b919cf — fixture de asignación de aula.
- 5a9f9b70c9c071e810d22afbfe040811ce53e42f — documentación de límites RBAC/ownership.
- fb4429fd23a092c58fd66c18af1eb2011bf99f24 — evita una lectura adicional de perfil para construir la carpeta.
- dace282c98ccf4a93a68bd0e121bdf1af2da595e — elimina el permiso dinámico redundante registerResourceOwnership.
- 2ea6b4b86e744039681fada4ba46d1506c427611, d55d8d0da336ff1ebf1833e08fa64eeabec1ba7b, 1b1648a59aa23a8db1d2dcc04adb2aa0dbe4279d, 1223ccdc15a2cfc42621c680eb8418b0a0580c87 y 28e8b744482910ebe49a0b55f2cc962cc8c2702c — contratos de ownership, carga, aula, fixture administrativo y corrección del harness.

**Verificación CI:**
- Task-Service security local contracts, run 44155426842: SUCCESS. Pasaron task-service-security-contract, task-service-resource-ownership, task-service-grade-submission-history, task-service-deadline-history, task-service-upload-contract y task-service-single-auth-context.
- Task-Service backup and restore contract, run 44154540342: SUCCESS.
- Academic-Service single authorization context, run 44152560639: SUCCESS (C1.812).
- Accounting Import Preflight, run 44152855886: SUCCESS (C1.812).
- Department Reference Consumers, run 44152616978: SUCCESS (C1.812).
- Department Scope, run 44154540443: FAILURE solo en Phase 22 document management suite, porque el contrato busca configureSchoolDocumentTemplate y esa función no existe en ACCOUNTING. No se atribuye a C1.813.
- Node CLI local: NOT RUN; Node se ejecutó en GitHub Actions. Apps Script/Sheets/Drive reales y despliegue beta: NOT RUN.

**Estado:** C1.813 completa el subalcance de cargas/materiales docentes, pero no cierra AUD-NG-158, TASK-142 ni TASK-153. Se mantienen Revisión requerida las tareas reabiertas por C1.809. Se preservan las reglas funcionales de asignación de aula/tarea y autoría; no se añade validación de contenido por adjunto.

**Siguiente tarea elegible (C1.814):** revisar createTask/updateTask y los flujos de notas/calificaciones. Mantener RBAC por acción en el dispatcher y reutilizar actor/contexto; retirar revalidaciones o permisos dinámicos redundantes, y registrar los campos del formulario, fecha y usuario. Conservar solo existencia del registro, asignación funcional y controles de integridad de escritura que sean necesarios.




