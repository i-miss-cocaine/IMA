<!-- Plan Maestro original; parte 035/071; offsets Unicode [559606,575974); contenido original contiguo. -->

- **Hallazgo:** `getStudentTasks` podía devolver tareas por coincidencia de grado/sección sin exigir ResourceOwnership al estudiante. Además, los accesos directos a entregas/archivos de estudiantes y tutores verificaban relación o grado/sección, pero no volvían a comprobar la propiedad departamental del recurso.
- **Corrección del listado:** el ámbito de propiedad se deriva del estudiante objetivo verificado. Para tutores se deriva del estudiante vinculado mediante la relación autorizada; no se usa el ámbito propio del tutor. Las consultas de personal conservan su control y además se intersectan con el ámbito del estudiante objetivo.
- **Corrección de accesos directos:** `assertTaskServiceStudentCanAccessTask` ahora exige identidad sintética interna del estudiante, ámbito departamental activo y ResourceOwnership único para la tarea. `getTaskServiceSubmissionAccess_` reutiliza esa guarda para lecturas/comentarios/versiones y demás operaciones de entrega. `getSubmissionDocumentPreviewUrl` delega en el mismo contexto autorizado y rechaza relaciones ambiguas entre archivo y entrega.
- **Pruebas añadidas:** contrato sintético para listados de estudiante/tutor, resolución de ámbito del estudiante vinculado, denegación de tarea de otro departamento, acceso directo a entrega y delegación de vista previa al guard compartido.
- **Archivos:** `backend/task-service/Code.gs`; `tests/security/task-service-security-contract.test.js`; `tests/security/task-service-resource-ownership.test.js`.
- **Commits:** `aea722f2b516c683a83ebec6b758eac373bc7e9d`, `10d356c5fb74b33cfc4abb15a4dff039dcf28b8e`, `6de048068216cb2afbec3feb28fdbd5a94c8f7f9`, `0ca861b2c67717761a3ee09d1025a2e13b5db463`, `538d1dc5f732de3fc26faaeeabab907e51122740`, `1558e5c99b4fee58474a849bc8087d9c16914028`, `bf0c17fb261e59d8c5c68293c196ac6ef90a30c7`.
- **Verificación:** GitHub Actions run `42874101082` **PASS** en los dos contratos Node: `task-service-security-contract.test.js` y `task-service-resource-ownership.test.js`. El run `42873964908` había fallado por una aserción obsoleta del preview; se alineó la prueba con el guard compartido en `bf0c17f` y el run posterior pasó. Las pruebas locales en este entorno siguen NOT RUN por falta de checkout/runtime local; CI no se presenta como ejecución local.
- **Límites:** no se desplegó Apps Script ni se accedió a Sheets/Drive reales. La validación beta/despliegue queda para la fase correspondiente y no bloquea la continuación del desarrollo.
- **Estado:** Pendiente.


### 10.102 TASK-153 — endurecimiento de accesos directos a entregas y archivos TASK (C1.444)

- **Continuidad:** el backlog ya registra C1.443 para la cobertura de ResourceOwnership en listados de estudiante/tutor. Esta entrada documenta la extensión y consolidación de la misma frontera en accesos directos.
- **Corrección:** `getStudentTasks` valida el ámbito departamental del estudiante objetivo y, para consultas de personal, exige además el ámbito del actor. `assertTaskServiceStudentCanAccessTask` ahora exige ResourceOwnership y ámbito verificado antes de permitir acceso estudiantil a una tarea. `getTaskServiceSubmissionAccess_` reutiliza esa guarda para entregas, comentarios y versiones.
- **Archivos/preview:** `getSubmissionDocumentPreviewUrl` deja de implementar autorizaciones por rol separadas; localiza una única entrega y delega autorización en `getTaskServiceSubmissionAccess_` con operación `READ_CONTENT`. Los vínculos ambiguos se rechazan.
- **Pruebas:** se agregan escenarios sintéticos para estudiante/tutor y acceso directo, más aserciones sobre delegación de preview y rechazo de asociaciones ambiguas. Revisión estática de 10 condiciones de estructura/guardas: PASS.
- **Ejecución:** el contrato dinámico Node no se ejecutó en runtime local durante esta sesión; no se declara PASS. GitHub combined status y workflow runs para el último commit consultado no reportaron checks. La validación beta/despliegue queda en la fase beta y no bloquea el desarrollo.
- **Commits:** `538d1dc5f732de3fc26faaeeabab907e51122740` y `1558e5c99b4fee58474a849bc8087d9c16914028` (con los commits previos de C1.443 en la misma secuencia de trabajo).
- **Estado:** Pendiente.


### 10.103 TASK-153 / AUD-NG-385 — propiedad de aulas y aislamiento de archivos legacy en TASK (C1.445)

- **Aulas y contenido:** la revisión de HEAD confirma que `AulasVirtuales` se trata como recurso `AULA_VIRTUAL`; creación registra propiedad con rollback, listados filtran por ResourceOwnership para estudiantes/tutores/personal y operaciones sobre publicaciones/materiales de aula heredan la propiedad del aula. El contenido `General` requiere alcance institucional para crear/editar/eliminar; lectura permanece dentro de la hoja/tenant institucional autenticado.
- **Brecha adicional:** `readLegacyDocument` leía un Drive fileId/fileUrl sin verificar metadatos, tarea padre ni departamento. `getMultiPartFolderFiles` enumeraba cualquier carpeta de Drive por folderId y estaba enroutado en doPost; la carga legacy ya estaba deshabilitada.
- **Corrección:** `readLegacyDocument` exige identidad firmada, un registro activo y único en `MetadatosArchivos`, una tarea padre única y autorización por propietario estudiante/tutor o guard de tarea/ámbito para personal; errores se normalizan a RESOURCE_NOT_FOUND. `getMultiPartFolderFiles` queda explícitamente deshabilitado con `LEGACY_FOLDER_ENUMERATION_DISABLED`, sin invocar Drive.
- **Corrección de mutaciones de contenido:** `deletePost` ya no omite el guard del aula para administradores; `createStudyMaterial` exige el guard tanto para aula como para General. Las cinco mutaciones create/update/delete de publicaciones/materiales aplican `assertTaskServiceClassroomAccess`.
- **Pruebas añadidas:** contratos sintéticos para lectura de archivo propio, denegación de otro estudiante, metadatos duplicados, tarea padre duplicada, rechazo del guard de personal fuera de ámbito, endpoint de carpeta legacy sin acceso a Drive y denegación de mutaciones administrativas fuera del alcance. El contrato ya incluye parseo con `vm.Script`.
- **Verificación corregida en C1.446:** Task-Service security run 42875494405 PASS; Task-Service backup/restore run 42875483013 PASS; Department Scope Contract run 42876302825 PASS y run 42876368270 PASS (incluye propiedad de expedientes propios/tutores y relaciones de tutores); Task-Service security run 42876334741 PASS; EXAM run 42872609050 PASS. **Ejecución local Node:** NOT RUN por limitación de checkout/red; CI es remoto.
- **Beta:** BETA-FUNC-021 se amplía con escenarios de `readLegacyDocument` y `getMultiPartFolderFiles`; permanece Pendiente beta y se ejecutará en el entorno correspondiente. La validación beta/despliegue no bloquea el desarrollo.
- **Archivos:** `backend/task-service/Code.gs`, `tests/security/task-service-security-contract.test.js`, `tests/security/task-service-resource-ownership.test.js`, `backend/academic-service/Code.gs`, `tests/security/departmental-resource-access.test.js`, `tests/security/academic-student-expediente-ownership.test.js`, `.github/workflows/department-scope-contract.yml`, `beta_test.txt`.
- **Commits de código/pruebas/beta:** e7d036abad8ef6cecc19252057b2f4888a29dbd2; 6024d318162fe1f758f194ac00c1f23fea803076; 176c5b08974a8a44f1314ea8e65f3ca371541e77; 742fe9576062108c857cfb3e00fd0de59b5ef4a4; 2d5526565a8332cbbed8e80c92ab5427b2deb7cb; f71bebc496ffb6487cdefc3701d1f24043649bd3; dee57ca34414c591f4d8bb6342c2567a9bdb8a33; 87dbe7ecf4b3eaab69fc473d7a06df966f86b24c.
- **Estado:** Pendiente.


## 10.104 TASK-153 / ACADEMIC — propiedad del expediente propio, tutores y relaciones de tutoría (C1.446)

- assertStudentExpedienteScopeAccess_ mantiene la identidad firmada del actor; para estudiante verifica que PersonaID coincida con el expediente; para tutor verifica relación activa y portal habilitado, resuelve una única cuenta activa de estudiante por PersonaID y usa el ámbito departamental de ese estudiante, no el del tutor.
- El acceso de ambos roles exige ResourceOwnership EXPEDIENTE_ESTUDIANTE antes de exponer expediente/documentos. La relación familiar no sustituye propiedad departamental; cuenta estudiantil ausente/duplicada, scope inválido o ownership ausente/ambiguo se deniegan.
- getStudentGuardians, saveStudentGuardian y unlinkStudentGuardian validan el expediente y el ámbito antes de leer PII de tutores o modificar relaciones.
- El workflow Department Scope Contract incorpora academic-student-expediente-ownership.test.js y los contratos de relaciones de tutores. Runs 42876302825 y 42876368270 PASS; el fixture anterior falló por helper/cuentas/scope de estudiante ausentes y se corrigió en 4f42dff. Task-Service run 42876334741 PASS; backup/restore 42875483013 PASS.
- BETA-FUNC-023 cubre acceso propio/tutor a expedientes y ahora incluye lectura/alta/baja de relaciones; permanece Pendiente beta.
- Pruebas locales NOT RUN; no se desplegó Apps Script ni se accedió a datos reales.
- Siguiente: migración determinista de aulas AULA_VIRTUAL existentes y auditoría de otras rutas de datos de estudiante, recursos institucionales/solicitudes de firma, referencias compartidas, filtros/importaciones y E2E.


### 10.105 TASK-153 / ACADEMIC — ownership en expedientes, tutores, informes y admisiones (C1.447)

- **Hallazgo SELF/GUARDIAN:** `assertStudentExpedienteScopeAccess_` verificaba PersonaID y relación familiar, pero no el departamento propietario para estudiante/tutor. Ahora exige ResourceOwnership `EXPEDIENTE_ESTUDIANTE`; el tutor resuelve la identidad y el rol real de la cuenta activa del estudiante relacionado y usa ese ámbito, nunca el del tutor.
- **Relaciones de tutores:** `getStudentGuardians`, `saveStudentGuardian` y `unlinkStudentGuardian` exigen permiso RBAC y acceso al expediente. La actualización de un tutor existente verifica todos sus expedientes activos vinculados para evitar modificar datos personales compartidos fuera del ámbito.
- **Consultas PII:** `findDuplicateStudents` y `getStudentFileAdministrativeReports` filtran por ownership; se corrige además la resolución PersonaID→UserID y la columna de fecha de nacimiento usada en la detección de duplicados. Exportaciones registran el actor de sesión, no `authUserId` del payload.
- **Admisiones:** `getAdmissionRequests` y `updateAdmissionStatus` aplican alcance y ownership; los documentos asociados a solicitudes usan la misma guarda. Solicitudes públicas aún no asignadas son visibles únicamente a scope institucional explícito, y cualquier historial de ownership (inactivo/ajeno/ambiguo) elimina esa excepción.
- **Pruebas añadidas:** contratos sintéticos para SELF/GUARDIAN, relación familiar, propiedad cruzada, endpoints de tutores, búsqueda de duplicados, cuatro tipos de informes, cola de admisiones y excepción de intake institucional.
- **Verificación estática:** 15 aserciones de estructura/guardas PASS. Contratos dinámicos añadidos; ejecución Node local NOT RUN; CI sin checks/workflow runs visibles para el HEAD consultado. No se declara PASS dinámico ni CI.
- **Beta:** BETA-FUNC-023 (expediente propio/tutor) y BETA-FUNC-024 (informes/duplicados/admisiones) añadidas, ambas Pendiente beta; estas pruebas desplegadas no bloquean desarrollo.
- **Pendiente siguiente:** `convertAdmissionToStudent` aún requiere validación y registro atómico de propiedad del expediente recién creado; revisar también evaluaciones/entrevistas de admisión y restantes endpoints de consulta.
- **Archivos:** `backend/academic-service/Code.gs`, `tests/security/academic-student-expediente-ownership.test.js`, `beta_test.txt`.
- **Commits:** 3d3d0015cbdd67a715a9fe60385fd82664e2f34d; b113a6f88b338c63f04ecc3531cd9efa85b8b257; 42ca04bad4209760bb883a20b0286a59b8054df9; 5874fa64f615f1dd1d691f60aea3e0b9ee9417b6; ea178e9ff2b70da97573a32a47bac650ef415fa0; 19a64b518ec4eee24b6f0c25b775f43e0058b90f; c77088ad8abd721453ebd3b3b92700ff9575cc86; df644f9a87838450a74f168e310ca423992b2be8; 9b7e619252f8c3489ea05980b58e570d1942148c; 1df0394c1953e19a7e67a8331aa4eebae8c795d2; 2ae88b8fca460911ed2e8f555b3cca9bf6a4a6ce; 589873ae6659c735c4a9ce8fd7ca61aba5224e77.
- **Estado:** Pendiente.


### 10.106 TASK-153 / ACADEMIC — impedir reutilización cruzada de expedientes en conversión de admisiones

- **Hallazgo:** `convertAdmissionToStudent` buscaba expedientes duplicados por identificación en toda la hoja y podía reutilizar el expediente coincidente sin verificar su ownership departamental antes de resolver PersonaID/cuenta estudiantil.
- **Corrección:** antes de reutilizar el expediente coincidente, exige `assertResourceOwnershipForScope_` para `EXPEDIENTE_ESTUDIANTE` con operación UPDATE y comprueba que el `departmentId` propietario coincide con el departamento destino. Ownership ausente, ambiguo o ajeno produce `RESOURCE_NOT_FOUND`; no se consulta la identidad vinculada ni se registra propiedad nueva para ese expediente.
- **Prueba añadida:** contrato dinámico sintético en `tests/security/academic-student-expediente-ownership.test.js` que fuerza coincidencia DNI entre solicitud D1 y expediente D2 y verifica denegación, una comprobación de ownership, cero consultas de identidad y cero escrituras de ownership.
- **Verificación ejecutada:** parseo/sintaxis del servicio y del archivo de prueba PASS; ejecución aislada de la función extraída desde el código fuente del HEAD con mocks PASS para el escenario de expediente ajeno. La suite Node completa no fue ejecutada desde checkout local; CI para el nuevo HEAD sin checks/workflow runs visibles. No se declara CI PASS.
- **Beta:** BETA-FUNC-024 incorpora el caso de coincidencia de identificación entre departamentos; Pendiente beta.
- **Commits:** `55e6c109f7870cb02358c8c20e2783140f42229e` (guard); `4a3df02770c3e96d140ae8b5c067d5ef23c3249a` (contrato); `e8e15cee160b584da43ecc22d38feff7596c72d5` (corrección del harness); `9100ba12deef98e3bc05be1a1e034f0fb85542e1` (beta).
- **Estado:** Pendiente.


### 10.107 TASK-153 / ACADEMIC — compensación de escrituras parciales en conversión de admisiones (C1.449)

- **Hallazgo:** convertAdmissionToStudent escribía ownership, expediente, vínculos familiares/invitaciones, referencias documentales, matrícula/cargos y movimiento antes de marcar la solicitud Convertida, pero no contaba con una compensación común ante un fallo posterior. Un error después de crear matrícula/cargo podía dejar una conversión parcial.
- **Corrección:** se incorpora una pila de compensaciones LIFO por invocación. Cada mutación de la conversión registra su reversión antes de continuar: ownership recién creado, expediente nuevo, vínculo de PersonaID, relación familiar, invitación, asociación documental, matrícula/cargos creados o matrícula previa modificada, movimiento y campos finales de la solicitud. Ante excepción, se ejecutan las compensaciones en orden inverso. Si alguna reversión falla, se eleva ADMISSION_CONVERSION_COMPENSATION_REQUIRED con el error original y los errores de compensación para impedir un falso reporte de rollback completo.
- **Compatibilidad:** registerStudentEnrollment acepta un journal interno opcional _rollbackActions; si no se proporciona conserva su comportamiento previo. Registra la restauración de una matrícula actualizada o eliminación de matrícula/cargos recién insertados.
- **Prueba local añadida:** contrato sintético que inyecta fallo al insertar MovimientosEstudiante después de crear expediente, ownership, matrícula y cargo. Comprueba que el estado de solicitud sigue Admitida, se restaura el vínculo de expediente y se eliminan expediente, ownership, matrícula y cargo.
- **Verificación ejecutada:** parseo/sintaxis de Code.gs y del test PASS; ejecución dinámica aislada de las funciones extraídas del HEAD con mocks PASS: fallo inyectado reproducido y compensación verificada en todas las hojas observadas. Suite Node completa no ejecutada desde checkout; no se declara PASS de suite ni CI.
- **Alcance:** no se amplía en esta iteración a idempotencia entre reintentos, migración de transacciones ni endpoints de evaluaciones/entrevistas. La compensación solo revierte mutaciones registradas por esta ejecución; si una operación externa o un append de Sheets falla después de persistir pero antes de devolver control, puede requerir conciliación manual. No hubo despliegue ni acceso a datos reales.
- **Estado:** Pendiente.


### 10.108 TASK-153 / ACADEMIC — idempotencia de reintentos de conversión (C1.450)

