<!-- Plan Maestro original; parte 028/071; offsets Unicode [446040,462805); contenido original contiguo. -->

## 10.34 TASK-068 — C1.350: interfaz administrativa de correspondencia
- Se incorpora a dashboard-secretaria.html una consola para buscar candidatos, registrar referencias legadas, confirmar/rechazar con motivo, consultar historial y vincular cuenta↔Persona.
- Se agregan wrappers API y handlers; datos de servidor renderizados con textContent. Autorización definitiva en backend.
- Workflow local incluye secretary.js y verifica controles/handlers/wrappers. TASK-068 sigue En ejecución hasta validar caché IndexedDB, relaciones y múltiples referencias con funciones reales; transporte real sigue en BETA-FUNC-008.


## 10.35 TASK-068 — C1.351: pruebas locales de criterios de aceptación restantes
- Resolución directa y reversa prueba dos fuentes confirmadas para un mismo ID interno; excluye referencias pendientes y de otra institución.
- Búsqueda de candidatos prueba la relación familiar activa y el recorrido PersonaID→Usuario→Matrícula, sin mutar esas relaciones.
- IndexedDB cache prueba aislamiento por institución, normalización de tipo y rechazo de mappings no confirmados.
- C1.350 CI run 42714860009: success. C1.351 CI pendiente.


## 10.36 Corrección del fixture de relaciones — C1.352
- CI run 42715045824 falló porque el VM de findPersonMatches no tenía SPREADSHEET_ID; el fixture familiar además no reflejaba el vínculo por PersonaID en ResponsablesTutores.
- Se corrigen solo las pruebas locales; código de producción sin cambios. Repetir CI antes de validar cobertura de relaciones.


## 10.37 TASK-068 — C1.353: RBAC explícito para la consola de Secretaría
- Se agregan findPersonMatches y linkPersonAccount a IDENTITY_MANAGER_ACTIONS_; antes dependían de listas genéricas y podían denegarse antes de ejecutar requireIdentityManager_.
- Se prueban permisos positivos para Secretaría/Administrador y negativos para Docente; guardas de sesión verificada siguen dentro de cada función.
- C1.352 CI run 42715176076: success. C1.353 CI pendiente.


## 10.38 TASK-068 — C1.354: vinculación auditable con justificación obligatoria
- linkPersonAccount exige motivo de al menos 10 caracteres en backend, no solo en el formulario cliente, y registra la justificación recibida.
- Prueba local ejecuta la función real con mocks: motivo corto no muta, vinculación registra auditoría y no altera relaciones familiares.
- C1.353 CI run 42715322689: success. C1.354 CI pendiente.


## 10.39 Corrección del fixture de vínculo — C1.355
- CI run 42715475957 falló antes de ejecutar aserciones porque el contexto VM de linkPersonAccount no definía SPREADSHEET_ID. Se agrega al fixture; producción sin cambios. Nuevo CI pendiente.


## 10.40 TASK-068 — C1.356: auditoría de integridad de la tabla de correspondencias
- auditAndReconcileIdentityInconsistencies integra escaneo de esquema, claves compuestas duplicadas, filas incompletas y destinos inexistentes en mapeos confirmados.
- Incidencias se exponen en inconsistenciasIdentidad con estado PENDIENTE_REVISION; autoFix no altera mapeos.
- Fixtures locales prueban duplicado, destino huérfano, fila incompleta y que pendientes no se confunden con confirmados. C1.355 CI run 42715614599: success; C1.356 CI pendiente.


## 10.41 TASK-068 — C1.357: ampliar entidades admitidas empleado/curso
- Se confirman esquemas propietarios existentes en ACCOUNTING: ExpedientesLaborales y CatalogoCursosCapacitacion.
- Se habilitan ambos en el catálogo de destino de identidad, UI de Secretaría e importador; ACCOUNTING usa writer local con journal, upsert, idempotencia y compensación, sin transporte HTTP consigo mismo.
- Se agregan fixtures locales para ambos tipos; CI C1.356 run 42715880749: success; CI C1.357 pendiente.


## 10.42 Corrección de aserción del esquema curso — C1.358
- CI C1.357 run 42716327775 falló en una aserción de formato (espacios) del esquema CatalogoCursosCapacitacion, no en el código de producto.
- Se alinea la aserción con el literal canónico compacto de ACCOUNTING_MIGRATION_WRITER_SCHEMAS_; nuevo CI pendiente.


## 10.43 TASK-068 — C1.359: ampliar pruebas de writer ACCOUNTING
- Se prueban UPDATE/compensación con restauración de Date tipado para empleado y curso, además de inserción/idempotencia/conflicto.
- Se prueba sendMigrationOwnerRequest_ con rutas ACCOUNTING locales: write/compensate pasan al writer privado sin HTTP y las acciones no permitidas fallan cerrado.
- C1.358 CI run 42716471988: success. C1.359 CI pendiente.


## 10.44 TASK-068 — C1.360: prueba de flujo real de correspondencia
- Fixtures locales ejecutan registerLegacyIdentifierMapping, resolveInternalIdFromLegacy, resolveLegacyIdFromInternal, reviewLegacyIdentifierMapping y getIdentityDecisionHistory.
- Se prueba registro de dos fuentes al mismo ID canónico, reintento idempotente, conflicto de destino, bloqueo mientras está pendiente, confirmación humana y bitácora completa.
- C1.359 CI run 42716679171: success. C1.360 CI pendiente.


## 10.45 TASK-068 — C1.361: inicialización segura y búsqueda no mutante
- Se corrige primer uso: ensureIdentityMappingSheet_ y ensureIdentityDecisionSheet_ crean hojas y agregan encabezados canónicos si están vacías; no alteran hojas con esquema incompatible.
- findPersonMatches lee Personas con getSheetOrThrow y no crea recursos en una operación de búsqueda.
- CI C1.360 run 42716865176: success. Pruebas locales nuevas de inicialización first-use; CI C1.361 pendiente.


## 10.46 TASK-068 — C1.362: cierre de cobertura relacional local
- Se agrega regresión explícita para preservar afiliaciones administrativas por UserId al vincular cuenta-Persona y se verifica que la auditoría de correspondencias no modifica registros.
- Cobertura relacional local incluye matrícula/Usuario/Persona, relación familiar/Persona y adscripción/UserId.
- C1.361 CI run 42717056863: success. C1.362 CI pendiente.


## 10.47 Cierre TASK-068 — C1.363
- TASK-068 se marca Completada tras cumplir los ocho criterios locales y CI C1.362 run 42717289902 success.
- El transporte real con deployments y dos fuentes permanece en BETA-FUNC-008 / AUD-NG-378, Pendiente beta y no bloqueante por §21.5.
- Próxima continuidad: TASK-636, reauditar y resolver AUD-NG-001/002/306/368/370/371 localmente; BETA-FUNC-007/AUD-NG-369 no bloquean por requerir entorno vivo.


## 10.48 TASK-636 — C1.364 / AUD-NG-370: migración histórica fail-closed
- Se incorpora reconciliación admin-only con dry-run predeterminado. Solo backfill de propietario/tarea/profesor cuando un FileId tiene una única relación exacta en Entregas o EntregasVersiones y la tarea existe.
- Metadatos ambiguos o sin referencia verificable no se modifican. No se infiere propiedad desde carpeta/nombre ni se accede a Drive en esta función.
- BETA-FUNC-009 registra pruebas reales de Drive/carga reanudable; Pendiente beta, no bloqueante.


## 10.49 TASK-636 — C1.365: rollback de backfill y harness Node
- La reconciliación de metadatos valida la bitácora y revierte owner/task/profesor si falla su escritura; fixture simula fallo de auditoría y exige rollback.
- El workflow usa vm.Script para parsear Apps Script .gs; se elimina node --check incompatible con esa extensión.
- C1.364 backup/restore CI run 42718141463: success; security workflow run 42718142238 falló en node --check, no alcanzó el test. C1.365 pendiente.


## 10.50 TASK-636 — C1.366: aislamiento del progreso de recuperación compensatoria
- Se amplía AUD-NG-369: el rollback no debe reutilizar el idMap de la restauración objetivo.
- La recuperación crea y persiste recoveryRestoreStateFileId/recoveryRestoreId independientes dentro de la carpeta del respaldo compensatorio; los reintentos reutilizan ese estado y los journals parciales fallan cerrados.
- Se añade fixture Node local para separación de estados y rechazo de fallback. CI pendiente de ejecución tras publicar.
- BETA-FUNC-010 cubre interrupciones reales y repetibilidad con Apps Script/Sheets/Drive aislados; Pendiente beta, no bloqueante para implementación local.
- TASK-636 permanece En ejecución; closeAcademicYear permanece BACKUP_REQUIRED.


## 10.51 TASK-636 — C1.367: protección de archivos citados en ArchivoUrl
- AUD-NG-370: deleteFile comprobaba FileID pero omitía ArchivoUrl en EntregasVersiones. Se corrige la búsqueda por ambos campos, con índices por encabezado y fallback legado 6/5.
- Se compensa setTrashed(true) si falla la escritura de Estado en MetadatosArchivos; rollback fallido devuelve error crítico explícito.
- Fixtures Node locales: referencia URL-only, FileID-only, borrado permitido y rollback por fallo de metadatos. CI C1.367 pendiente.
- BETA-FUNC-011: validación Drive/Sheets aislados, Pendiente beta y no bloqueante.
- AUD-NG-370 en revalidación; TASK-636 En ejecución.


## 10.52 TASK-636 — C1.368: protección de audiencias públicas USER
- AUD-NG-365/AUD-NG-002 reabiertos: getNews y getInstitutionalAnnouncements confiaban en audiencia/grado/rol del payload y podían exponer contenido inactivo, borradores o dirigido a terceros.
- Se deriva el rol de getUserVerifiedRole; grado/sección de Usuarios; anónimos reciben solo contenido general activo/publicado y vigente; respuesta pública omite autorId/audiencia.
- Se amplía contrato Node con fixtures de spoofing y publicación/fecha; workflow incluye USER-Service. CI pendiente.
- BETA-FUNC-012: validación de servicios aislados, Pendiente beta y no bloqueante.
- TASK-636 En ejecución.


## 10.53 TASK-636 — C1.369: visibilidad segura de borradores en getPosts
- AUD-NG-002: getPosts solo reconocía boolean true; los valores string "true" de Sheets podían pasar como publicaciones visibles.
- Se normaliza el indicador de borrador; se mantiene rol derivado de claims y visibilidad docente sujeta a includeDrafts y aula autorizada.
- Fixtures Node cubren string/boolean, authRole falsificado, aula ajena y fecha programada. CI pendiente.
- BETA-FUNC-013: validación de tipos de datos reales en Sheets aislados; Pendiente beta y no bloqueante.
- TASK-636 En ejecución.


## 10.54 TASK-636 — C1.370: ajuste del contrato getPosts
- Code Review identifica que el fixture esperaba bloquear publicaciones programadas futuras para Profesor; el alcance autorizado permite al docente revisarlas en su aula.
- Se ajusta el test: Profesor recibe programadas; Estudiante no recibe borradores ni programadas; includeDrafts solo controla borradores.
- Sin cambios en permisos ni código productivo. CI C1.370 pendiente.


## 10.55 TASK-636 — C1.371: eliminación segura de proyectos propios
- AUD-NG-002: deleteProject podía coincidir con cualquier URL si fileId estaba vacío y absorbía errores, reportando success falso.
- Se exige propietario + identificadores coherentes; Drive se mueve a papelera antes de borrar fila y se compensa si falla Sheets; los errores no se absorben.
- Fixtures Node cubren propiedad, coincidencias, Drive/Sheets y rollback. CI pendiente.
- BETA-FUNC-014: prueba real aislada de Drive/Sheets, Pendiente beta y no bloqueante.
- TASK-636 En ejecución.


## 10.56 TASK-636 — C1.372: asignación docente activa en consultas
- AUD-NG-371: las consultas getStudentTasks/getAllTasks/getTeacherActivity y preview verificaban profesor creador, pero no oferta/aula vigente.
- Se unifica el control propietario + grado/sección/asignatura + aula/oferta activa y se aplica a lecturas, preview y mutaciones.
- Se agregan fixtures de asignación vigente/vencida/inactiva y aulas desactivadas. CI pendiente.
- BETA-FUNC-015: validación Apps Script/Sheets/Drive aislados; Pendiente beta y no bloqueante.
- TASK-636 En ejecución.


## 10.57 TASK-636 — C1.373: publicación vigente de posts y materiales
- AUD-NG-002: getStudyMaterials permitía materiales Activos con FechaPublicacion futura; getPosts/getStudyMaterials comparaban Eliminado de forma sensible a capitalización.
- Se normalizan estados; estudiantes/familia reciben solo Activo/Publicado vigente; Eliminado se excluye para todos.
- Fixtures Node cubren fechas futuras, borradores, eliminados, aula ajena y estado vacío. CI pendiente.
- BETA-FUNC-016: validación real en Sheets aislados; Pendiente beta y no bloqueante.
- TASK-636 En ejecución.


## 10.58 TASK-636 — C1.374: dependencia del fixture getPosts
- Code Review agrega normalizeString real al contexto VM del test getPosts; no hay cambios productivos.
- CI C1.374 pendiente.


## 10.59 TASK-636 — C1.375: orden del fixture getStudyMaterials
- Code Review alinea el array esperado con el orden lexicográfico real del resultado; sin cambios productivos.
- CI C1.375 pendiente.


## 10.60 TASK-636 — C1.376: claims de sesión fail-closed
- AUD-NG-001/002: USER/ACADEMIC/TASK aceptaban claims sin exp, userId o sessionId; la expiración era condicional a exp truthy.
- Los tres servicios ahora exigen claims completos, iat/exp válidos, exp futuro y TTL máximo de 24h; conservan revocación/estado de cuenta.
- Fixtures VM transversales añadidos; CI pendiente.
- BETA-FUNC-017: login/expiración/revocación real en servicios aislados; Pendiente beta.
- TASK-636 En ejecución.


## 10.61 TASK-636 — C1.377: secreto HMAC privado
- AUD-NG-001/002: fallback AUTH_TOKEN_SECRET derivado de SPREADSHEET_ID era predecible.
- Se elimina fallback en USER/ACADEMIC/TASK/ACCOUNTING/EXAM/DEVELOPER; se exige Script Property privada de al menos 32 caracteres.
- Pruebas locales de secreto configurado/ausente/corto añadidas; CI pendiente.
- BETA-FUNC-018: provisionar misma clave privada en seis servicios y verificar interoperabilidad; Pendiente beta.
- TASK-636 En ejecución.


## 10.62 TASK-636 — C1.378: frontera pública y operaciones globales
- ACADEMIC mantiene solo ping y admisión con capacidades opacas en PUBLIC_ACTIONS; respuesta de estado minimiza PII y borradores almacenan hash.
- TASK getDriveStorageQuotaMetricsReport exige Administrador/Desarrollador verificado.
- closeAcademicYear permanece BACKUP_REQUIRED sin efectos destructivos.
- Se añaden contratos locales de estos límites; CI pendiente.
- BETA-FUNC-019: verificación real de capacidades, métricas y cierre; Pendiente beta.
- TASK-636 En ejecución.


## 10.63 Seguimiento CI TASK-030 — C1.379
- El test de ámbito de transporte usaba fechas futuras/activas ligadas al 10-11-2026 y fallaba al coincidir el reloj CI con ese día.
- Se estabilizan únicamente las fechas fixture (activa 2020–2099, futura 2099, expirada 2020); no hay cambio productivo.
- CI C1.379 pendiente.


## 10.64 TASK-636 — C1.380: claims y rol vigente
- Se extienden claims estrictos a los seis verificadores.
- USER/ACADEMIC/TASK/ACCOUNTING/EXAM comparan rol y estado actuales de Usuarios, con caché de 60s; rol obsoleto se rechaza.
- DEVELOPER mantiene claims estrictos; fallback authRole se rastrea a TASK-645/AUD-NG-289.
- Fixtures VM transversales añadidos; CI pendiente. BETA-FUNC-020 Pendiente beta.


## 10.65 TASK-636 — C1.381: fixture HMAC DEVELOPER
- CI C1.380 detectó que el harness VM no inyectaba Utilities.MacAlgorithm.HMAC_SHA_256, usado directamente por DEVELOPER.
- Se completa el stub del fixture sin cambios productivos ni relajación de HMAC.
- Backup/restore e identity mapping C1.380 success; security pendiente.


## 10.66 TASK-636 — C1.382: invalidación de caché de rol vigente
- C1.380 introdujo acct_role_; Code Review detectó que no se eliminaba con invalidación ni tras todas las mutaciones de rol/estado.
- Se amplía invalidateUserRoleCache y se invoca tras manageAccountState y registerUser(forceUpdate).
- Fixtures VM para claves y caminos de mutación; CI pendiente. BETA-FUNC-020 Pendiente beta.


## 10.67 Revalidación desde C1.316 — IMA-EXEC-20261110-0042Z-01

- Se conserva C1.316 como último checkpoint válido. Los commits C1.317–C1.382 permanecen físicamente en la rama de trabajo, sin reset ni pérdida de cambios, pero no se aceptan como evidencia de continuidad.
- Se auditó la iteración CI registrada en C1.316 para TASK-636. La iteración es válida; TASK-636 global sigue En ejecución.
- Se revalida TASK-068, PM-01, P0, orden local 1, requisito original `pendientes/Dirección/Pendientes.md` / `TASK-068`.
- Se corrigió el retorno de éxito para correspondencias confirmadas incompletas en USER y ACCOUNTING y se incorporó la clasificación explícita `COINCIDENCIA_INSUFICIENTE`.
- Se amplió la prueba local para ejecutar directamente el resolver ACCOUNTING contra el esquema compartido.
- Estado: Pendiente.
- Siguiente acción: TASK-153, PM-01, P0, orden local 1; requisito en `pendientes/Dirección/Pendientes.md` / TASK-153 y fuente histórica `RECUPERACION/Pendientes_RECUPERADO.md` líneas 6506–6548.


## 10.68 Cierre TASK-068 y selección siguiente — IMA-EXEC-20261110-0042Z-01

### Cierre de TASK-068
- CI 42732686635 (`identity-mapping-contract`) y 42732686509 (`task-service-security-contract`) concluyeron success.
- TASK-068 queda Completada localmente; `BETA-FUNC-008` sigue pendiente, no ejecutada y no bloqueante por §21.5.

