## Auditoría FASE2-06 - Motor de eventos intermodulares y despacho multicanal (C1.34)
- Archivo principal: backend/user-service/Code.gs (SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f).
- registerAndDispatchEvent (4618-4699): valida solo presencia de eventType/originService; deduplica por tipo + requestId opcional y solo cuando el evento previo ya está PROCESADO; ejecuta notificación antes de appendRow; no reserva atómicamente ni usa LockService; maxRetries no se utiliza.
- retryFailedEventsQueue (4700-4759): límite fijo de tres intentos, sin nextAttemptAt/backoff ni reclamación exclusiva; reintenta sin clave estable; GLOBAL se omite y se marca procesado; status success no representa el resultado real de cada evento.
- doPost (1351-1453): valida permiso de acción y expone registerAndDispatchEvent/retryFailedEventsQueue; el switch no demuestra productores integrados en los otros servicios.
- runInterdepartmentalIntegrationTestSuite (218-310): invoca la cola real, solo valida status success en INT-03, espera DTOs incompatibles en INT-04/INT-05 y devuelve status success aunque existan pruebas fallidas.
- Academic, Accounting, Task y Exam (SHAs daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc, 38b979d41596b85e888b4a7060b37bbac0840a28, 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe, 1d93296628fae31f680004f637897e2b1314a64c): no se encontraron llamadas a registerAndDispatchEvent; los helpers locales purgeSecurityCaches no son productores del bus general.
- sendMultiChannelNotification (4818-4932) solo persiste inbox y utiliza MailApp; no consume canal ni configuración de proveedores. configureNotificationChannel/getNotificationChannelConfigs (7526-7612) guardan y devuelven configuración, pero no están conectados al despachador. sendChannelNotificationTest simula respuesta del proveedor.
- Hallazgos: AUD-NG-176 (cola durable, integración, idempotencia y pruebas); AUD-NG-177 (secretos de proveedores y contenido HTML). Tareas: TASK-474 y TASK-475. AUD-NG-006 y AUD-NG-161 conservan sus alcances transversales y se amplían por referencia.
- Calidad: separación insuficiente entre registro, despacho y recuperación; estados y DTO implícitos; no existe prueba aislada que acredite el ciclo de vida del evento.


## FASE2-07 - Auditoría de dependencias (2026-11-05)
- USER/getOperationalCapacityMetrics depende de BitacoraTrazabilidad, sin productores transversales localizados; ampliar TASK-064 y AUD-NG-144/AUD-NG-145.
- ui-common.renderPaginatedTable no tiene consumidores localizados y su callback remoto no está integrado; los endpoints Academic/Accounting leen las hojas completas; ampliar TASK-429.
- Academic/Accounting duplican evaluateTransactionalStorageMigrationNeed con umbrales fijos y sin plan de migración; hallazgo AUD-NG-178.
- AUD-NG-163 permanece duplicada; no reabrir.


## FASE2-T03 - Contratos API y compatibilidad (C1.36)
- `js/api.js:11-181` (`fetchApi`): envía POST JSON {action,payload}; enriquece payload con requesterUserId/requesterRole del almacenamiento del navegador; no valida esquema de entrada/salida ni versión; ante fallos devuelve status success/data vacía/isFallback para lecturas.
- `backend/academic-service/Code.gs:20-25` y `backend/accounting-service/Code.gs:20-25`: `textResponse` asigna success si falta status, agrega timestamp y código genérico solo para errores; no fija envelope/version/correlationId ni mensaje público normalizado.
- `backend/academic-service/Code.gs:3915-3965`: `validateApiContractsTestSuite` cubre cuatro acciones locales; ping es sintético y PASS acepta status success o error. La suite devuelve status success aunque todasPruebasPasaron sea falso.
- `backend/user-service/Code.gs:1351-1620`: dispatcher por acción y autorización; catch devuelve err.message. No se encontró catálogo formal de contratos por operación.
- `backend/accounting-service/Code.gs:572-785`: dispatcher por acción con autorización e idempotencia opcional; no se identificó suite contractual equivalente.
- Reconciliación: ampliar AUD-NG-174 con catálogo de endpoints/consumidores, tipos, validación, efectos secundarios, idempotencia/repetición y compatibilidad versionada. No duplicar AUD-NG-007/AUD-NG-006/AUD-NG-161.


## FASE2-T04 - Fuente de verdad institucional para catálogos y configuraciones (C1.37)
- js/config.js:2-74: catálogos locales de capacidades, módulos y responsabilidades; getters devuelven esos arrays estáticos.
- js/config.js:76-114: SERVICE_VERSIONS, CACHE_POLICIES y validación de versión. CACHE_POLICIES.INSTITUTIONAL_CATALOGS declara 43,200 s, pero no se consume en fetchInstitutionalCatalog; versionado/invalidez se mantiene en TASK-062.
- js/config.js:171-200: CURRICULAR_AREAS_CATALOG y ACADEMIC_DEPARTMENTS_CATALOG son copias locales; no se sincroniza departamento.
- js/config.js:808-825: fetchInstitutionalCatalog llama ACADEMIC/getInstitutionalCatalog; solo agrega áreas y devuelve success con catálogo estático ante ausencia de API, respuesta no válida o error.
- js/config.js:943-965: registerNewCurricularAreaServiceConfig inserta solo IDs nuevos; no actualiza metadatos/estado de existentes.
- backend/academic-service/Code.gs:108: CatalogoAsignaturas se define como ID, Nombre, Código, Área, CargaHorariaRef, Estado; el estado está en índice 5.
- backend/academic-service/Code.gs:3824-3883: getInstitutionalCatalog mapea estado de asignaturas desde índice 4 y no filtra inactivos; respuesta ALL usa objeto y tipos específicos arrays; no incluye departmentId.
- backend/academic-service/Code.gs:3885-3915: validateCatalogReference no verifica estado y solo admite data array; no se encontró llamado desde las mutaciones inspeccionadas.
- backend/academic-service/Code.gs:4084-4145, 4206-4235: registro/actualización de áreas sobrescribe fila, fuerza estado pendiente y cambio de estado muta el registro actual.
- backend/academic-service/Code.gs:5995-6027: getSubjectCatalog repite índice de estado incorrecto; createSubjectCatalogItem admite área por defecto General y genera ID basado en timestamp.
- backend/user-service/Code.gs:185-200: getSharedConfigurationsCatalog publica versiones estáticas, no fuente persistente de catálogos.
- Reconciliación: ampliar AUD-NG-175; no duplicar TASK-062 (versionado/invalidez), TASK-046/AUD-NG-083/084/086 (enrutamiento) ni AUD-NG-158 (estado/ámbito de áreas).


## FASE2-T05 - Identidad institucional, secuencias y relaciones entre servicios (auditoría C1.40)

### Fuente de numeración
- USER: generateInstitutionalId (1706-1743) utiliza la hoja compartida SecuenciasIDs y un ScriptLock local.
- ACADEMIC: generateInstitutionalId (2107-2154) implementa la misma lógica, también sobre SecuenciasIDs y con ScriptLock local.
- La hoja compartida no equivale a un lock compartido: no se acredita exclusión mutua entre los proyectos de microservicio. ACADEMIC acepta skipLock y varias funciones lo usan sin lock exterior visible.
- ACCOUNTING no utiliza el generador canónico para el documento escolar; generateSchoolDocument asigna DOC-EM-año-timestamp y un CUV separado.

### Identidad de personas y cuentas
- USER.Personas.PersonaID (columna A) y USER.Usuarios.UserId (A)/PersonaID (J) son claves diferentes. createPerson genera PER-timestamp; generateInstitutionalId puede generar PER-secuencia. linkPersonAccount escribe PersonaID sin validar que exista en Personas ni que el vínculo sea único.
- ACADEMIC.ExpedientesEstudiantes.ExpedienteID (A)/PersonaID (B) enlaza con la identidad de Persona por convención, pero convertAdmissionToStudent genera el PersonaID sin crear el registro maestro Personas. Si no recibe UserId, genera USR- y lo usa en matrícula sin crear/comprobar la cuenta Usuarios. Ante respuesta sin generatedId, el flujo contempla constantes fijas por entidad (EXP/STU/PER/USR/REL/INV/MAT/MOV-000001), sin reserva ni validación de unicidad. La detección de duplicado busca la identificación mediante includes en Observaciones, no en un campo de identidad dedicado.
- Matriculas.UserId, DocumentosEstudiante.ExpedienteID y DocumentosEscolaresEmitidos.targetEntityId dependen de estas claves, pero no existe un validador referencial transversal que compruebe existencia, tipo, estado y pertenencia antes de persistir.

### Validadores, auditoría y CUV
- generateInstitutionalUUID usa Math.random y no persiste ni comprueba colisiones.
- validateInstitutionalIdentifier identifica prefijos, pero siempre devuelve isValidFormat=true y no comprueba existencia/estado.
- auditInstitutionalIdentifierCollisions solo inspecciona cuatro tablas académicas, primera columna; no cubre personas, cuentas, expedientes, matrículas, documentos, contabilidad ni referencias cruzadas.
- ACCOUNTING.DocumentosEscolaresEmitidos tiene desalineación de esquema (8 encabezados frente a 15 valores); docId/correlativo/CUV no se vinculan con un contrato íntegro. La consulta CUV pública expone datos internos y no valida vigencia.

### Dependencias y reconciliación
- TASK-118: generador canónico, unicidad, prefijos, identidad interna y relaciones.
- TASK-351 / AUD-NG-059 / AUD-NG-061: CUV, integridad binaria y certificado.
- AUD-NG-161: exclusión mutua, bypass skipLock, colisiones y pruebas conductuales.
- No crear un hallazgo duplicado; las relaciones descritas son dependencias lógicas observadas, no claves foráneas ya garantizadas.


## Concurrencia y consistencia de operaciones (FASE2-T06, auditoría 2026-11-05)

### Academic
- `doPost` -> `validateRolePermission` -> `checkAndRegisterIdempotencyKey` -> dispatch de acciones; la sanitización de `skipLock` depende de `payload.isInternalCall`.
- `withConcurrencyLock` (3278-3294) -> `LockService.getScriptLock`; único consumidor observado: `runConcurrencyAndConsistencySuite` (3296-3327). No se encontró conexión con handlers de negocio.
- `createAdmissionRequest` (984-1100) -> `SolicitudesAdmision`, `SecuenciasIDs`; lock local y generador con skipLock dentro de sección crítica.
- `convertAdmissionToStudent` (2156-2380) -> `SolicitudesAdmision`, `ExpedientesEstudiantes`, `Usuarios`, `RelacionesFamiliares`, `InvitacionesVinculacion`, `DocumentosEstudiante`, `Matriculas`, `CargosEstudiante`; varias escrituras bajo lock local, sin transacción multihoja.
- `checkEnrollmentCapacity` (11026-11115) -> `OfertaAcademica`, `Matriculas`, `SolicitudesAdmision`; tryLock sin rama de error ante timeout (AUD-NG-179).
- `createStudentEnrollment` (11141-11221) -> `ExpedientesEstudiantes`, `Matriculas`, `OfertaAcademica`; lock local salvo bypass skipLock (AUD-NG-161/TASK-118).
- `registerStudentEnrollment` (12670+) -> `Matriculas` y `CargosEstudiante`; sin lock propio, reconciliado con AUD-NG-129.

### Accounting
- `doPost` -> validación de rol -> lectura de clave de idempotencia en CacheService -> ejecución -> guardado posterior del resultado; no hay reserva atómica (AUD-NG-006/AUD-NG-161).
- `recordStudentPayment` (3891-3968) -> `PagosAbonos` y `CargosEstudiante`; sin lock propio, reconciliado con AUD-NG-133.
- `recordInventoryMovement` (6050+) -> `InventariosKardex`; lock local de Accounting.
- `recordPurchaseReceipt` (6972-7140 aprox.) -> `OrdenesCompra`, `RecepcionesCompra`, `recordInventoryMovement` -> `InventariosKardex`; lock local, escritura multihoja sin idempotencia/recuperación (AUD-NG-180).
- `recordAccountsPayableExpense` (7557-7687) -> `CuentasPorPagarGastos` y `PresupuestosInstitucionales`; el lock presupuestario puede fallar después de insertar la obligación y el handler devuelve éxito (AUD-NG-179).
- `recordSupplierPayment` / `applySupplierCreditNote` -> `CuentasPorPagarGastos`, `MovimientosCajaBancos`, `AsientosContables`; atomicidad parcial ya documentada en AUD-NG-049.

### Ámbito de concurrencia
- `LockService.getScriptLock()` protege el proyecto Apps Script correspondiente; no coordina automáticamente deployments independientes Academic y Accounting aunque compartan el mismo Spreadsheet.
- Las operaciones multihoja necesitan estado durable de operación, idempotencia y estrategia de recuperación; un lock local solo serializa la sección crítica dentro de su proyecto.
- Reconciliar las brechas con AUD-NG-006, AUD-NG-023, AUD-NG-049, AUD-NG-129, AUD-NG-133, AUD-NG-161 y TASK-118; evitar registrar duplicados.


## Motor de eventos, notificaciones y automatización (FASE2-T07 / C1.42, 2026-11-05)

### User Service
- `doPost` (1351-1558) -> `validateRolePermission` -> `checkAndRegisterIdempotencyKey` -> dispatch. Expone `registerAndDispatchEvent`, `retryFailedEventsQueue`, `sendMultiChannelNotification`, `retryFailedNotificationsQueue`, `configureNotificationChannel`, `getNotificationChannelConfigs`, `configureAutomationRules`, `getAutomationRules`.
- `registerAndDispatchEvent` (4618-4699) -> `BitacoraEventos` y `sendMultiChannelNotification`; persiste después del efecto secundario; deduplica solo por tipo + originRequestId cuando el registro ya está PROCESADO; originService no está autenticado. AUD-NG-176/TASK-474.
- `retryFailedEventsQueue` (4700-4760) -> `BitacoraEventos`; no reserva filas, no aplica nextAttemptAt/backoff y trata GLOBAL como no-op que termina PROCESADO. AUD-NG-176/TASK-474.
- `retryFailedNotificationsQueue` (4761-4817) -> `BandejaNotificaciones` y `MailApp`; reintenta Pendiente_Reintento sin máximo/contador/backoff. Ampliación TASK-474.
- `sendMultiChannelNotification` (4818-4935) -> `BandejaNotificaciones`, `MailApp`; no consume CanalesProveedoresConfig ni PreferenciasNotificacion; estado de email pendiente puede retornar status success. AUD-NG-176/177, TASK-422/474/475.
- `getNotificationPreferences` (4973-4984) devuelve valores fijos; `getUserSettings`/`saveUserSettings` (aprox. 7645-7715) consultan y persisten PreferenciasNotificacion, sin integración visible en el despachador. TASK-422.
- `configureAutomationRules`/`getAutomationRules` (6551-6604) -> `ReglasAutomatizacionAlertas`; guardan y leen reglas, pero el evaluador académico revisado no consume esa hoja. AUD-NG-039.
- `configureNotificationChannel`/`getNotificationChannelConfigs` (7526-7612) -> `CanalesProveedoresConfig`; configuración y credenciales no tienen separación segura. AUD-NG-177/TASK-475.
- `runInterdepartmentalIntegrationTestSuite` (218-310) llama a la cola real; no es un fixture aislado y devuelve status success aunque haya pruebas fallidas. AUD-NG-161/TASK-474.

### Academic Service
- `evaluateAndDispatchEarlyWarningAlerts` (9264-9535) -> `RegistrosAsistencia`, `Matriculas`, `AlertasTempranas`, `CasosSeguimiento`; no filtra por año lectivo/período, acepta mocks del payload para notas/tareas, no consume reglas configuradas en User y registra destinatarios como texto. AUD-NG-039.
- `getEarlyWarningAlerts` (9537+) consulta AlertasTempranas; el alcance de usuario debe derivarse de identidad/ámbito verificado, no solo de filtros del payload. AUD-NG-039.

### Accounting Service
- `configureLateFeeRule` (1148-1198) y `getLateFeeRules` (1196-1222) -> `RecargosMoras`.
- `calculateLateFeesForAccount` (1223-1278) -> `getStudentAccountStatement` y `RecargosMoras`; calcula importes y devuelve DTO, sin persistir alerta ni emitir evento/notificación. TASK-404.

### Dependencias y reconciliación
- `BitacoraEventos` -> productor `registerAndDispatchEvent` -> `BandejaNotificaciones`/`MailApp`; el efecto precede al registro durable.
- `CanalesProveedoresConfig` no está conectado al despachador multicanal.
- `PreferenciasNotificacion` se persiste, pero no se aplica desde `sendMultiChannelNotification`.
- `ReglasAutomatizacionAlertas` se persiste, pero no es consumida por el evaluador de alertas académicas.
- Reconciliar con AUD-NG-006, AUD-NG-039, AUD-NG-161, AUD-NG-176/177, TASK-404, TASK-422 y TASK-474/475. No crear hallazgos duplicados.



## Trazabilidad y correlación de operaciones (FASE2-T08 / C1.43, 2026-11-05)

