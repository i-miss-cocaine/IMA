  - Pruebas negativas y positivas reproducibles para dos tenants, roles, sedes, IDs directos, archivos, búsquedas, exports, jobs, suspensión y revocación; fixtures/rollback aislados.
- **Dependencias:** TASK-694 (diseño, completada); TASK-153/T153-S01 (PM-01, bloqueada por decisión institucional); F29-TASK17 (P0, Pendiente); F37-TASK10 (P1, Pendiente). Respetar todas las dependencias originales y el orden topológico.
- **Puertas:** no iniciar implementación hasta resolver PM-00/PM-01 y las dependencias anteriores. No inferir ownership ni migrar expedientes mientras TASK-153/T153-S01 siga bloqueada.
- **Alcance/exclusiones:** entorno sandbox y datos sintéticos; no acceder ni modificar datos productivos; no alterar el catálogo departamental ni sustituir tareas F29/F37 existentes.
- **Prioridad:** P0 / crítico. **Estado:** Bloqueada; registrada para PM-02, no elegible para ejecución.
- **Informe principal:** `Auditoría/AUDITORIA_UNI-U01_TENANT_RUNTIME_C1.406.md` (AUD-NG-384).


- **Avance C1.434:** TASK Service protege getSubmissionComments, addSubmissionComment y getSubmissionVersions mediante contexto de entrega/tarea derivado de sesión firmada y ResourceOwnership. Personal requiere propiedad y ámbito; estudiantes quedan limitados a su propia entrega; tutores a relaciones académicas verificadas; comentarios privados no se muestran a usuarios no staff y la autoría no se acepta desde el payload. Contrato sintético añadido; ejecución local y resultado CI pendientes de verificación. TASK-153 permanece En ejecución.


### Avance C1.441 — TASK-153 / AUD-NG-386 / EXAM
- `createExam` ahora exige sesión firmada y ámbito departamental autorizado; deriva el creador de claims y registra ResourceOwnership antes del examen/preguntas.
- Escritura protegida por ScriptLock y rollback compensatorio. Contratos locales y parseo PASS; GitHub Actions run 42870106305 PASS en ambos contratos EXAM. La prueba beta continúa Pendiente beta.
- **Estado:** Pendiente.


### Avance C1.473 — TASK-153 / USER: contrato genérico de callback autenticado
- Se agrega recepción diferenciada de sobres SIGNATURE_PROVIDER:<ID> con HMAC por proveedor almacenado en Script Properties, vigencia temporal, destino/acción explícitos, payload mínimo y protección anti-replay bajo ScriptLock.
- La autenticación del mensaje no modifica transacciones ni equivale a validar una firma. El callback queda aceptado solo como mensaje autenticado pendiente de validación específica del proveedor; no se simula PSC ni se inventan resultados X.509/CRL/OCSP.
- Contratos locales: aceptación autenticada, replay, HMAC incorrecto, secreto ausente, timestamp vencido, destino incorrecto, campos extra en payload y lock ocupado. V8 aislado: 5 comprobaciones de comportamiento PASS; parseo JavaScript del servicio PASS.
- CI: Department Scope Contract run 42909005349 — SUCCESS; USER signature ownership, ACADEMIC, ACCOUNTING, ResourceOwnership ABAC, sintaxis Apps Script y voucher client PASS. Task-Service security local contracts run 42909005375 — SUCCESS.
- Commit: deda3ef0e2bff98b79f703fd6971940bce33df59 (servicio y contrato).
- Estado: Pendiente.


### Avance C1.474 — AUD-NG-063 / USER: protección de credenciales de proveedores de firma
- API_KEY y HMAC_SECRET se almacenan en Script Properties por proveedor; el HMAC comparte la propiedad que consume el callback. Las claves legacy de la columna D se migran bajo ScriptLock, se respeta la propiedad ya rotada y se limpia la celda tras persistir.
- Las respuestas solo exponen máscara/indicadores; se sanea el log RBAC; se rechazan secretos en configuracionJSON y URLs inseguras; endpoints legacy con credenciales se redaccionan. La consulta es de solo lectura y no presenta un PSC por defecto no configurado.
- V8 local 12 escenarios/17 aserciones PASS; parseo servicio/test PASS. CI Department Scope 42910740964, Task-Service 42910740844 e Identity Mapping 42910740991 — SUCCESS.
- AUD-NG-063 completada en código; BETA-FUNC-028 Pendiente beta. TASK-153 y AUD-NG-386 siguen En ejecución/abiertos.

- **Siguiente iteración registrada:** revisar `createAdvancedSignatureRequest`; exigir proveedor de firma explícitamente configurado/activo y eliminar el fallback PSC-HN-DEFAULT. No simular PSC ni declarar validez criptográfica sin contrato/material oficial.

- **Avance C1.688 — referencias interdepartamentales de documentos de admisión:** `getStudentDocuments` ahora admite solicitudes de referencia limitadas identificadas únicamente por `solicitudId`; resuelve la propiedad como `SOLICITUD_ADMISION`, filtra documentos por la solicitud exacta y conserva el modo de metadatos allowlisted sin leer historial ni entregar archivos. Cuando se proporcionan expediente y solicitud, se mantiene la validación de correspondencia existente antes de autorizar. Se añadieron contratos positivos y negativos para solicitud-only y aislamiento entre solicitudes. GitHub Actions run 45994110313 — SUCCESS: 133/133 pruebas Node.js PASS, nueve `node --check` PASS y `git diff --check` PASS. Sin prueba local ni beta real.

- **Avance C1.689 — configuración efectiva del proveedor de firma:** `createAdvancedSignatureRequest` ya exigía un proveedor ID explícito, único y activo; se reforzó el guard para rechazar endpoints ausentes, no HTTPS, con credenciales incrustadas o con esquema de columnas alterado antes de crear la transacción. Se añadieron contratos para ID, duplicidad, estado, endpoint (incluido puerto HTTPS), esquema y garantía de que un proveedor incompleto no genera transacción. GitHub Actions run 45995155610 — SUCCESS: 136/136 pruebas Node.js PASS, nueve `node --check` PASS y `git diff --check` PASS. No se simula el proveedor PSC ni se declara firma/validación criptográfica real.

- **Avance C1.690 — separación entre referencia y contenido documental:** se añadió un contrato negativo que demuestra que una referencia interdepartamental de metadatos no concede acceso al endpoint de descarga; ante ownership denegado, getStudentDocumentFile_ responde de forma genérica y no intenta abrir el archivo en Drive. GitHub Actions run 45995520265 — SUCCESS: 137/137 pruebas Node.js PASS, nueve `node --check` PASS y `git diff --check` PASS. Sin beta real.


- **Avance C1.715 — simplificación de referencias ACCOUNTING/ACADEMIC:** se eliminaron las llamadas POST a USER ejecutadas por cada lectura de referencia. Los consumidores usan validadores locales puros con allowlist de metadatos y conservan el permiso/ámbito aplicado en la entrada de la acción. Respuesta marcada como LOCAL_ROLE_SCOPE, sin IDs de concesión ni auditoría ficticios. CI run 46533600234 PASS: 263/263 pruebas Node.js, nueve node --check, git diff --check. **Límite aceptado:** estas rutas ya no consultan concesiones individuales de USER; revocación inmediata y auditoría de cada lectura quedan pendientes. TASK-153 permanece En ejecución y sin checkpoint de cierre.


- **Avance C1.716–C1.717 — ACCOUNTING / Auditor y latencia:** se agregó un guard de solo lectura para Auditor antes de la matriz dinámica, de modo que los permisos dinámicos no habiliten mutaciones. En getAccountingMigrationFileAudit se eliminó la segunda llamada POST a USER; se conserva una sola resolución de identidad y un permiso local, reutilizando el payload original. CI: 46534059037 (264/264), 46534261299 (265/265) y 46534417638 (265/265; nueve node --check y git diff --check). TASK-153 permanece En ejecución.


- **Avance C1.718 — límites de Auditor:** ACCOUNTING exige ámbito institucional amplio para leer su auditoría de migración usando scope local, sin segundo POST a USER; si el Auditor solo tiene departamento asignado se deniega porque el registro aún no guarda DepartmentID. ACADEMIC bloquea a Auditor la descarga, vista previa y referencias interdepartamentales; conserva metadatos/listados permitidos. CI run 46534770047 PASS: 267/267 pruebas, nueve node --check y git diff --check. TASK-153 sigue En ejecución.


- **Avance C1.719 — menos llamadas para importación:** la escritura de migración y la vista previa usan una sola acción USER authorizeAccountingImport para recibir identidad + permiso. El preflight departamental reutiliza ese actor verificado y deja de volver a consultar USER; si se ejecuta de forma independiente mantiene su fallback. CI run 46535647815 PASS: 271/271 pruebas, nueve node --check y git diff --check. TASK-153 sigue En ejecución.


- **Avance C1.720 — auditoría de migraciones por departamento:** se añadió DepartmentIDs a AuditoriaMigracionesArchivos con migración automática del encabezado anterior. Auditor departamental solo ve filas cuyos departamentos estén todos dentro de su ámbito; filas mixtas no se muestran parcialmente y las históricas sin departamento quedan para ámbito institucional amplio. CI run 46536087928 PASS: 273/273 pruebas, nueve node --check y git diff --check. TASK-153 sigue En ejecución.


- **Avance C1.721 — perfiles de mapeo:** importMappingProfileContext_ obtiene identidad y permiso con una sola llamada USER; el preflight de la ruta normal reutiliza el actor autorizado. El fallback queda solo para invocaciones internas sin contexto. CI run 46536406460 PASS: 274/274 pruebas, nueve node --check y git diff --check. TASK-153 sigue En ejecución.


- **Avance C1.722 — permisos locales:** ACCOUNTING deja de llamar a USER para autorizar importaciones. Preview, escritura y perfiles resuelven una identidad de sesión y verifican el permiso en MatrizPermisosRoles local; el preflight reutiliza el contexto. CI run 46536896759 PASS: 277/277 pruebas, nueve node --check y git diff --check. TASK-153 sigue En ejecución.


- **Avance C1.723 — importaciones sin autorización remota:** ACCOUNTING ya no consulta a USER para decidir el permiso de importación. Obtiene la identidad de sesión una vez y verifica el permiso en MatrizPermisosRoles local; preview, escritura, perfiles y preflight reutilizan ese contexto. CI run 46536896759 PASS: 277/277 pruebas, nueve node --check y git diff --check. Se preservó el commit paralelo 3c83179 (Academic merge preview con ámbito verificado), también con CI PASS. TASK-153 sigue En ejecución.


- Avance C1.724 — TASK-153, referencias compartidas: se corrigió una aprobación implícita en ACADEMIC/ACCOUNTING. Los adaptadores locales ya no autorizan una referencia por el mero hecho de que los campos/documentos estén allowlisted; deniegan si no pueden verificar concesión vigente, revocación y auditoría durable. No se añadió autorización interservicio por NDASC §17.8. Las referencias compartidas permanecen deshabilitadas de forma segura hasta resolver el ledger consistente local; TASK-153 sigue En ejecución. Node CLI local NOT RUN por fallo DNS; CI pendiente.


- Avance C1.725 — TASK-153, referencias compartidas: ACADEMIC/ACCOUNTING consultan USER solo cuando la lectura local queda fuera del ámbito departamental. Se reutiliza la sesión firmada existente; USER verifica ownership, tenant, política, concesión, allowlists, vigencia y revocación, y registra la decisión antes de responder. Los consumidores validan grantId/auditEventId y coincidencia exacta de campos/documentos, y devuelven solo metadatos. No se añade segundo login, prompt, HMAC ni secreto. TASK-153 sigue En ejecución; Node CLI local NOT RUN, CI pendiente.


- Avance C1.726 — TASK-153, documentos escolares emitidos: se protege generateSchoolDocument con identidad, ownership activo/único del estudiante, tenant y departamento; los documentos genéricos exigen ámbito institucional amplio; SolicitudID debe corresponder al expediente y el solicitante se toma de la sesión. Se revalida dentro del lock. verifySchoolDocumentByCUV verifica alcance antes de Drive, oculta recursos ajenos y ya no expone datos personales ni tokens de firma; registra la lectura. Node CLI local NOT RUN; CI/BETA pendiente.


- C1.726-A: primer CI de ownership escolar tuvo 282/285 pruebas; los 3 fallos fueron fixtures sin SPREADSHEET_ID en pruebas nuevas. Sintaxis y diff-check pasaron. Se corrigen fixtures y se repetirá CI antes de cerrar.

- C1.726-A2: se completa SPREADSHEET_ID en el fixture CUV restante; CI pendiente.


- C1.726 verificado: GitHub Actions 46550155782 SUCCESS; 285/285 Node tests, 9 node --check y git diff --check PASS. Queda pendiente la prueba BETA con Drive real/despliegue Apps Script; no se declara verificada en producción.


- **Avance C1.742 — TASK-153, auditorías USER/ACADEMIC, documentos e informes:** se limitaron las bitácoras y reportes globales por identidad/ámbito; la conciliación de identidades ahora usa lock y revalidación; la conciliación documental y alertas de vencimiento aplican ownership y resuelven el userId real. Se protegieron exenciones, estados y restauración de documentos con preflight y revalidación bajo lock. Importación/exportación de horarios filtra año lectivo y protege el lock. Los catálogos usan rol verificado; la agregación heredada generateInstitutionalReport queda fail-closed y remite a ACADEMIC/ACCOUNTING porque usaba fuentes sin ownership, esquema obsoleto y datos ficticios. CI run 46798190723 sobre SHA 8cef1fcdaae7e7b079fa3d1b3977159968257063: 761/761 pruebas, 11 node --check y git diff --check PASS. Node CLI local NOT RUN por DNS; beta Apps Script/Sheets/Drive pendiente. TASK-153 sigue En ejecución; C3.017 sigue último checkpoint formal. Siguiente: checkEnrollmentCapacity, merge/unmerge y enrutamiento de interfaz de informes.

### Avance C1.743 — TASK-153 — mutaciones de asignación docente
- Se protegieron assignTeacherToClass, assignTeacherToSection y createTeacherSubstitution con identidad verificada, ownership de oferta/sección, ámbito departamental, ScriptLock y revalidación antes de escribir. El actor de auditoría se deriva de sesión; se conservan las reglas de sección única y conflictos de horario.
- Se añadieron 13 escenarios contractuales. CI run 46877727428 sobre SHA e75cbc07856bc428aed163a220c1ec6f79a23dbf: 806/806 Node PASS, 11 node --check PASS y git diff --check PASS.
- Evidencia CI/REMOTO. Node CLI local NOT RUN; beta Apps Script/Sheets Pendiente. TASK-153 sigue En ejecución.

### Avance C1.744 — TASK-153 — lecturas de suplencias, calendario y reportes
- ACADEMIC: historial de suplencias limitado por identidad, rol docente y ownership departamental; calendario usa visibilidad del rol verificado, no el campo enviado por el cliente.
- USER/UI: reportes se enrutan al servicio propietario con allowlist explícita; visor escapa contenido dinámico. El catálogo contable solo muestra el listado de comprobantes a roles admitidos por ACCOUNTING y aclara que no es un estado de resultados consolidado.
- CI run 46879931440 sobre SHA 519606186c782dedbe0f0576ec9b0f093c542df6: 824/824 Node PASS, 11 node --check PASS, git diff --check PASS. Incidentes de fixtures corregidos sin retirar pruebas.
- Evidencia CI/REMOTO. Node CLI local NOT RUN; beta Apps Script/Sheets Pendiente. TASK-153 sigue En ejecución.

### Continuidad posterior a C3.036 — IMA-ITER-20261204-030 (avance parcial, TASK-153 abierta)
- Se corrigió `getUnifiedNotifications`: la consulta queda limitada a `_verifiedUserId` y ya no acepta `payload.userId` para leer la bandeja de terceros; filtros `categoria`/`leido` ahora se leen del payload validado y `unreadCount` se calcula únicamente sobre las notificaciones propias.
- Compatibilidad de lectura para los dos formatos persistidos de `BandejaNotificaciones`: esquema legado y esquema multicanal de `sendMultiChannelNotification`. El esquema multicanal se identifica por su estado de entrega, no por longitud de fila, porque Sheets devuelve filas rectangulares y rellena columnas antiguas.
- Se normalizan fechas inválidas a `null` y la lectura no crea la hoja si no existe.
- Contrato ampliado `tests/contracts/user-notification-ownership.contract.test.js`: identidad propia frente a `userId` falsificado, filtros, conteo no leído, mapeo multicanal, filas legadas con columnas añadidas, ausencia de identidad y fecha corrupta.
