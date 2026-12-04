<!-- Plan Maestro original; parte 066/071; offsets Unicode [1063775,1080759); contenido original contiguo. -->

- Sesión: IMA-ITER-20261124-011.
- Rama exclusiva: NG_beta_0.0.0.1_work.
- HEAD de entrada: 3ae320de74f4e44be510cd667ff5bbefea3ee2c0.
- Tarea: TASK-047 — registro y gestión central de servicios distribuidos por rol/puesto.
- Resultado: se completó el alcance local/contractual reutilizando el catálogo v2 y la consola existentes; se cerraron los pendientes de resolución por rol/puesto, selección individual/compartida, enrutamiento automático desde el cliente, validación de versión del contrato y cobertura de contención/liberación del lock. No se reescribieron filas históricas ni se añadieron secretos o autenticación interservicio personalizada.
- Archivos funcionales de esta continuidad: backend/developer-service/Code.gs, js/api.js, los receptores USER/ACADEMIC/ACCOUNTING/TASK/EXAM y tests/contracts/developer-service-registry.contract.test.js. La última unidad añadió una prueba reproducible de lock ocupado y liberación.
- Verificación: GitHub Actions Developer Service Registry Contract run 45382256118 — SUCCESS; Node.js 24; 49/49 pruebas PASS; node --check en USER, ACADEMIC, ACCOUNTING, TASK, EXAM, DEVELOPER, js/api.js y js/developer.js; git diff --check PASS.
- Revisión: el diff de la unidad de prueba quedó limitado al contrato; los cambios funcionales previos de enrutamiento/contrato se revisaron por consumidores y receptores. No se afirma prueba desplegada entre cuentas.
- Límite beta: faltan dos cuentas Google institucionales autorizadas y proyectos Apps Script desplegados para verificar conectividad privada real, propiedad efectiva, restricciones de dominio y acceso real a Spreadsheet/Drive. Escenarios registrados en beta_test.txt; estado Pendiente beta, no bloqueante para la implementación local.
- Estado: TASK-047 Completada en alcance local/contractual; beta pendiente.
- Siguiente tarea elegible: TASK-004 (PM-00A), catálogo de responsabilidades internas y asignaciones con separación estricta de RBAC.

## C3.014 — seguimiento de TASK-004 (PM-00A)

- Sesión: IMA-ITER-20261124-012.
- HEAD de código auditado: 8c49d5e9dfc2ed6d8973424c6fabe1aaa0190db4.
- Estado: En ejecución; no se declara cierre sin verificación local.
- CI: run 45387732320 SUCCESS; 68/68 pruebas Node.js PASS; ocho comprobaciones `node --check` PASS; `git diff --check` PASS.
- Verificación local: NOT RUN por ausencia de checkout local y fallo DNS al clonar; no se registra como aprobada.
- Revisión de integridad del árbol: tras detectar un árbol temporal incompleto en commits de reparación, el commit 8c49d5e restauró el árbol completo. Comparación con el padre íntegro b99bf8f confirma que solo cambiaron `backend/user-service/Code.gs` y `tests/contracts/internal-role-catalog.contract.test.js`; no hay eliminaciones de archivos ajenos a la tarea. La rama base no se modificó.
- Pendiente beta: prueba del panel RR. HH. contra USER Apps Script y persistencia real en Sheets; ver `beta_test.txt`.
- Siguiente acción: ejecutar localmente el contrato de TASK-004 y regresiones; solo después cerrar y recuperar el bloque original completo de TASK-505.


### Ejecución C1.708 — TASK-153 — Aislamiento de horarios académicos
- Se protegieron `getAcademicOffers`, `getClassSchedules` y `exportBulkClassSchedules` con identidad firmada, ámbito departamental verificado y resolución de propietario mediante la relación oferta → asignatura → departamento. Ofertas sin propietario, IDs ambiguos y horarios duplicados quedan excluidos.
- Los docentes solo consultan ofertas/horarios con asignación activa vinculada a su identidad firmada; se ignoran identificadores de docente enviados por el cliente. Se retiró `getClassSchedules` del permiso de autoservicio estudiantil; el flujo de estudiante permanece en `getStudentSchedule`.
- Las consultas ya no reutilizan caché transversal por ámbito. La lectura de catálogos no inicializa hojas ausentes/vacías. La exportación CSV registra evento de auditoría y neutraliza celdas con fórmulas potenciales.
- Contrato nuevo `academic-schedule-department-scope.contract.test.js`: 12 casos; CI final run 46476948103 SUCCESS, 238/238 pruebas Node.js, 9 comprobaciones `node --check` y `git diff --check` PASS (runner Node.js 24.22.2). Run intermedio 46476234569 falló por expectativa incorrecta en fixture de ámbito; corregido sin reducir aserciones, rerun 46476524587 SUCCESS 236/236.
- Intento de checkout local no ejecutable por fallo DNS al resolver github.com; no se declara Node CLI local. GitHub Actions sí ejecutó Node CLI real sobre checkout aislado del commit.
- Revisión adicional encontró pendientes en `createClassSchedule`, `deleteClassSchedule`, `importBulkClassSchedules`, `getDepartmentAcademicPlanning` y `getPlanningQualityAndOccupancyReport`; no se consideran protegidos ni se cierra TASK-153.
- Se mantiene abierto el hallazgo de solicitudes de admisión sin expediente/propietario: `assertAcademicAdmissionRequestScopeAccess_` permite acceso institucional a registros no asignados. No se ha demostrado aislamiento por tenant de esas filas; no se infiere que el ID de hoja compartido las aísle.
- HEAD de trabajo verificado: `9b31c6cad64d55b4965d4d1a6588c2fdc09c2600`. Rama base `NG_beta_0.0.0.1` permanece en `44d9891132332e692dbe2ba8602b41f50a508a59`.
- TASK-153 continúa En ejecución. No emitir C3.018 hasta revisar las mutaciones/consultas restantes y resolver el límite de tenant de admisiones.

## C3.016 — cierre TASK-505 / AUD-NG-225 y continuidad PM-01

- Sesión: IMA-ITER-20261125-013.
- Rama exclusiva: NG_beta_0.0.0.1_work.
- HEAD funcional verificado: b4def610da72ffa4b04f0a03b515ac036c8963c7.
- Tarea cerrada: PM-00A / TASK-505 / AUD-NG-225 (TAREA-F4-P1-07 recuperada desde Auditoría/legacy/Pendientes.md).
- Revisión de continuidad: se reutilizaron los cambios vigentes posteriores a C3.015; no se repitió TASK-004. Se revisaron FK a responsabilidad activa, unicidad de asignaciones, actualizaciones parciales no destructivas, fechas ISO y vigencias, consultas activas/históricas, suplencias y solapamientos, revocación e historial, IDs/códigos, consola HR, lectura del rol desde Usuarios y rutas reales del dashboard.
- Cobertura nueva: dos contratos conductuales simulan solicitudes concurrentes serializadas por LockService; verifican que dos asignaciones con la misma clave no duplican filas y que altas concurrentes producen IDs y códigos únicos.
- GitHub Actions run 45746285013 — SUCCESS: 96/96 pruebas Node.js PASS; nueve comprobaciones node --check PASS; git diff --check PASS. Runner Node.js 24.22.3.
- Incidencia intermedia: run 45746207831 falló únicamente en git diff --check por una línea vacía final añadida al contrato. Se corrigió en b4def610da72ffa4b04f0a03b515ac036c8963c7 y se ejecutó de nuevo la suite completa; no se ocultó el fallo ni se redujeron aserciones.
- Ejecución local: no se declara. La verificación se realizó en runner GitHub Actions con checkout del commit verificado.
- Revisión del diff de esta iteración: el cambio funcional de prueba se limita a tests/contracts/internal-role-catalog.contract.test.js; la segunda corrección elimina únicamente la línea vacía final. No se eliminaron archivos ni se modificó código ajeno.
- Beta: la persistencia real USER Apps Script/Sheets y la navegación desplegada del dashboard quedan Pendiente beta en beta_test.txt; no bloquean el cierre de código/CI.
- Rama base: 44d9891132332e692dbe2ba8602b41f50a508a59, sin modificaciones.
- Siguiente tarea elegible: TASK-068 (PM-01, P0, orden 1). El backlog conserva criterios marcados y evidencia histórica, pero mantiene estado operativo Pendiente; se revalidará el código, los consumidores y la evidencia CI antes de decidir si requiere implementación o solo reconciliación verificable.


## Registro de ejecución C3.017 — TASK-068
- Sesión IMA-ITER-20261126-014; commit funcional verificado 19ece00509590ff4cc285ce33e184e7201033e75.
- Revalidación del requisito original: criterios de correspondencia, resolutores, homónimos, revisión humana, auditoría, relaciones e idempotencia satisfechos en código y contratos. La caché IndexedDB fue revalidada con pruebas de aislamiento por institución/fuente y persistencia exclusiva de mappings confirmados.
- Alineación normativa: las llamadas ACCOUNTING→USER/ACADEMIC y la titularidad laboral usan POST directo con sesión firmada; no se crean secretos HMAC interservicio. El rollback de titularidad conserva el contexto verificado.
- CI final 45939436440 SUCCESS: 120/120 Node tests, nueve node --check y git diff --check PASS. Runner Node.js 24; no se declara ejecución local.
- Integración de deployments privados y fuentes reales permanece en BETA-FUNC-008, no bloqueante para cierre local/contractual.
- TASK-068: Completada en código/CI. Siguiente elegible: TASK-153, PM-01 P0 orden 1; TASK-006 permanece en espera de acreditar F16-TASK02.


### Ejecución C1.709 — TASK-153 — Aislamiento departamental ACADEMIC

- Se completó una ampliación de alcance en ACADEMIC: altas, bajas lógicas e importaciones masivas de horarios; planificación departamental y reporte de ocupación; tenant de solicitudes de admisión. Las cinco funciones de horario ahora verifican identidad/ámbito y propietario de la oferta; los lotes se validan antes de persistir, los IDs ambiguos/duplicados se rechazan y las mutaciones se serializan con LockService. Los listados/reportes filtran por ofertas dentro del departamento y tenant autorizados.
- `assertAcademicAdmissionRequestScopeAccess_` ya no permite acceso a solicitudes sin ownership por el solo hecho de que el actor tenga alcance institucional global; requiere `ResourceOwnership` activo para el tenant y el departamento correspondiente.
- Contrato agregado: `tests/contracts/academic-schedule-mutation-scope.contract.test.js` (19 escenarios). CI run 46491215318 SUCCESS: 257/257 pruebas Node.js, nueve `node --check` y `git diff --check` PASS; runner Node.js 24.22.3.
- Commits: `9f8e1286`, `6b7251ad`, `d39cf784`, `a3ba0592`. HEAD de trabajo verificado: `a3ba0592fec72288beaac71f31b464b760e604ee`; rama base verificada: `44d9891132332e692dbe2ba8602b41f50a508a59`, sin cambios.
- Estado: TASK-153 continúa En ejecución. Esta iteración cubre el subalcance ACADEMIC, pero no satisface aún los requisitos transversales de los demás servicios, referencias compartidas, documentos/firmas y filtros/importaciones interservicio. No emitir C3.018 hasta que los criterios aplicables restantes tengan evidencia.


### Ejecución C1.710 — TASK-153 — Descarga documental interdepartamental

- USER incorpora la acción `authorizeDepartmentReferenceDownload` con permiso dinámico separado de `authorizeDepartmentReferenceRead`; el catálogo de permisos y el dispatcher `doPost` la exponen como acción independiente.
- El evaluador de concesiones admite `DOWNLOAD_REFERENCE` solo cuando la solicitud declara exactamente `contenidoDocumento` y un único ID de documento. Mantiene la validación de tenant, ownership activo/único, departamentos propietario/destino, política institucional, vigencia, revocación y allowlists exactas; el evento ALLOW/DENY debe persistirse antes de devolver autorización.
- ACCOUNTING conecta `getEmployeeDocumentFile` al permiso de descarga. Ante acceso departamental denegado, solo continúa si USER autoriza y audita la concesión exacta; después verifica privacidad del archivo, papelera, tamaño y MIME antes de devolver bytes. La consulta de metadatos conserva el permiso de lectura independiente.
- ACADEMIC conecta `getStudentDocumentFile_` al mismo permiso USER para `EXPEDIENTE_ESTUDIANTE` o `SOLICITUD_ADMISION`; la descarga compartida requiere la concesión exacta y no habilita escritura ni firma. El listado de metadatos ya usa `authorizeDepartmentReferenceRead`.
- Contratos ampliados en `tests/contracts/department-reference-authorization.contract.test.js`: permisos distintos, operación DOWNLOAD_REFERENCE, allowlist de contenido, auditoría previa, denegación sin concesión y descargas autorizadas en ACCOUNTING/ACADEMIC.
- CI final run 46495119622 SUCCESS: 265/265 pruebas Node.js PASS; nueve `node --check` y `git diff --check` PASS (runner Node.js 24). Los fallos intermedios de contrato se diagnosticaron y corrigieron sin reducir aserciones.
- Pruebas de deployments USER/ACCOUNTING/ACADEMIC, Drive privado real, revocación inmediata y dos departamentos quedaron registradas como BETA-FUNC-056 Pendiente beta; no bloquean la aprobación local.
- Commits principales: `e5421bd3` (acción/consumidor ACCOUNTING), `56dbb4ce` y `ac9d91ef` (correcciones del contrato), `832fcda0` (integración ACADEMIC), `66efdd35` y `2d194ebe` (contratos/verificación). TASK-153 continúa En ejecución; faltan otras superficies de recursos, referencias, filtros/importaciones y revisión transversal. No emitir C3.018.


### Ejecución C1.711–C1.712 — TASK-153 — Identidad, alcance y corrección de referencias

- **C1.711 — Búsqueda de identidad:** `findPersonMatches` ahora requiere contexto institucional/departamental verificado, permiso dinámico explícito y ownership activo, único y del tenant para `EXPEDIENTE_ESTUDIANTE`; los candidatos con ownership de otro departamento, IDs ambiguos o sin ownership quedan excluidos. Las operaciones de correspondencia global (`registerLegacyIdentifierMapping`, `resolveInternalIdFromLegacy`, `resolveLegacyIdFromInternal`, `resolveUserByLegacyId`, `reviewLegacyIdentifierMapping`, `getIdentityDecisionHistory` y `linkPersonAccount`) exigen permiso dinámico por acción y ámbito institucional amplio. La búsqueda de coincidencias admite ámbito departamental.
- **C1.712 — corrección normativa:** se revirtió la ampliación de descarga de contenido interdepartamental de C1.710 porque el contrato solo permite `READ_REFERENCE`; ACCOUNTING y ACADEMIC vuelven a limitar las referencias cruzadas a metadatos/campos e IDs allowlisted. No se permite exponer bytes, abrir Drive, descargar, firmar, editar, exportar ni modificar por medio de una referencia. Se retiró también la revalidación duplicada de permisos de firma dentro del lock para conservar el contexto de sesión/autorización de una sola validación conforme a NDASC 1.6. El registro C1.710 queda supersedido en ese alcance; BETA-FUNC-056 fue corregida a metadata-only.
- **Verificación final de esta corrección:** GitHub Actions run 46498303944 SUCCESS: 260/260 pruebas Node.js PASS, seis servicios backend y tres archivos JS con `node --check` PASS, y `git diff --check` PASS (Node.js 24.22.3).
- **Límites detectados que siguen abiertos:** las consultas de referencias metadata en ACCOUNTING/ACADEMIC todavía usan un endpoint USER para decidir concesiones; debe reemplazarse por evaluación local de contexto/ownership/grant sin autorización interservicio, conforme a NDASC 1.6 §17.8. TASK y EXAM conservan endpoints antiguos que aceptan IDs del cliente sin verificación local de sesión/ámbito/ownership. No se añadieron verificadores basados en secretos compartidos ni handshakes interservicio; se requiere una integración de contexto local compatible con la normativa antes de habilitar esas rutas.
- **Commits relevantes:** identidad `6e3ffea4`, alcance de correspondencia `a626aa6c`, contrato `b43e1dc7`; corrección metadata-only/sesión única `ec62e3f7`, limpieza `ada60c3b`; BETA-FUNC-056/057 actualizados en `fd4343cc`. TASK-153 continúa En ejecución; no emitir C3.018.


### Ejecución C1.713 — TASK-153 — Alcance de estudiante en EXAM

- La revisión del código y contratos confirmó que TASK y EXAM ya cuentan con verificación local de sesión firmada, identidad, ámbito departamental y ownership; la nota C1.712 que afirmaba ausencia de verificación local en TASK/EXAM queda corregida. TASK mantiene pruebas de estudiante, tutor, personal, ownership único, tenant y acceso a entregas/documentos.
- EXAM tenía una brecha específica en la selección de estudiante: el contexto para personal no enlazaba el `requestedStudentId` con el ownership del expediente, y el flujo tutor/estudiante derivaba el ámbito desde una identidad objetivo que no coincidía con la sesión autenticada. Se añadió `getExamStudentResourceScope_`, que valida claims firmados, tenant, relación única `ExpedienteID ↔ UserID` y ownership activo único; `getExamReadContext_` ahora aplica ese ámbito a estudiante/tutor y la intersección del ámbito del personal al estudiante solicitado.
- Contratos añadidos: derivación de ámbito estudiantil, denegación por expediente/ownership ambiguo o tenant distinto, acceso de tutor mediante relación y denegación de docente a estudiante de otro departamento. BETA-FUNC-058 registra validación desplegada pendiente.
- CI run 46499870089 SUCCESS: 264/264 pruebas Node.js PASS; seis servicios backend y tres archivos JS con `node --check` PASS; `git diff --check` PASS (Node.js 24.22.3).
- **Pendiente transversal:** los consumidores de referencias metadata en ACCOUNTING/ACADEMIC todavía usan USER para la decisión de concesión; NDASC 1.6 §17.8 requiere sustituir esa autorización interservicio por evaluación local del contexto, ownership y grant. TASK-153 sigue En ejecución; no emitir C3.018.


