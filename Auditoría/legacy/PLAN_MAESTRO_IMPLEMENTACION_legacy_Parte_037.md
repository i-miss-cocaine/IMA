<!-- Plan Maestro original; parte 037/071; offsets Unicode [590593,607361); contenido original contiguo. -->

- **Autorización y aislamiento:** la resolución exige identidad ACADEMIC verificada y rol directivo permitido; la normalización Unicode NFD conserva variantes acentuadas como “Secretaría”. Después de adquirir `ScriptLock`, revalida `SOLICITUD_ADMISION` sin reutilizar el payload/cache; para `VincularExistente`, valida el `EXPEDIENTE_ESTUDIANTE` y exige que la propiedad corresponda al mismo departamento de la solicitud.
- **Concurrencia e integridad:** lectura/validación/decisión quedan dentro de una sección crítica. Una solicitud con marcador `[DUPLICADO_RESUELTO:]` no admite una segunda decisión; se rechazan solicitudes con expediente ya vinculado incompatible. La actualización de observación+expediente, o estado+canal+observación, se realiza mediante una sola escritura contigua.
- **Trazabilidad:** la fila de historial se anexa bajo el mismo lock. Si el historial no puede escribirse después de aplicar la resolución, la función devuelve `historyRecorded:false` y emite un evento estructurado de error; no oculta el fallo ni declara que el historial fue persistido. Rol y actor proceden de `ctx.actor` verificado.
- **Contratos locales:** se verifican las tres decisiones, repetición rechazada, expediente destino con ownership no autorizado, destino en otro departamento, rol no directivo, rol directivo acentuado válido (“Secretaría”), lock contencioso sin lecturas/escrituras, revalidación de solicitud dentro del lock, liberación del lock y fallo explícito de historial.
- **Ejecución:** GitHub Actions run `42894133956` — SUCCESS, Node 24. Contratos Department Scope, ACADEMIC (expediente/admisión/entrevistas/evaluaciones/resolución de duplicados), ACCOUNTING, ResourceOwnership ABAC y cliente voucher PASS; `node --check` de servicios Apps Script y sintaxis del cliente PASS.
- **Límites:** concurrencia y persistencia verificadas con lock/fixtures locales, no con Google Sheets real. Sin despliegue, URL beta ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits principales:** `cc60ed6e50cf411ac65490ef8cca6ca9542eafa0` (resolución), `89ca3edfc6cff41105c03fccc2d6a83188b2026c` (rol directivo explícito), `25bea9e9ed69460c1b2bf21ab2bf951f4a837ba5` (fixtures de escritura atómica), `07b22d3180461320052eda9958d677acf7355805` (normalización Unicode de roles) y `d2b818e2536f8fcad04317ba687b9e5392c44814` (regresión de rol “Secretaría”), `7648d34076df4b10545b3c6ce4e2cc4229fff5f3` (eliminación de marcas combinantes) y `94ec9a3294ff276bfce88941659a1c3f52a030e2` (aserción VM compatible con arrays de otro contexto).

### 10.117 TASK-153 / ACADEMIC — proteger la reapertura de solicitudes de admisión (C1.459)

- **Autorización y concurrencia:** `reopenAdmissionRequest` exige contexto ACADEMIC verificado y rol de gestión; adquiere `ScriptLock` antes de revalidar ownership y leer/mutar la solicitud. Si no obtiene el lock, falla antes de acceder a hojas. Libera el lock en `finally`.
- **Integridad del estado:** solo permite el estado destino `Reabierta`; rechaza solicitudes ya reabiertas, convertidas o vinculadas a un expediente. La escritura de estado, canal preservado y observación se realiza en un solo `setValues` contiguo.
- **Trazabilidad:** escribe el historial con el esquema canónico de nueve columnas de `HistorialCambiosEntidad`, validando encabezados antes del append. Si el esquema no coincide o falla el append, devuelve `historyRecorded:false` y emite `ADMISSION_REOPEN_HISTORY_FAILED`; no declara persistido un historial fallido.
- **Contrato local:** reapertura autorizada, propiedad revalidada bajo lock, estado y canal preservados, historial canónico, rechazo de segunda reapertura, conversión previa, estado destino manipulado, rol no gestor, lock contencioso sin lecturas y fallo de esquema de historial.
- **Ejecución:** GitHub Actions run `42894133956` — SUCCESS, Node 24. Contratos Department Scope, ACADEMIC expediente/admisión/conversión/entrevistas/evaluaciones/duplicados/reapertura, ACCOUNTING, ResourceOwnership ABAC y voucher client PASS; `node --check` de servicios Apps Script y sintaxis cliente PASS.
- **Límites:** pruebas locales con mocks/fixtures y lock controlado; sin Google Sheets real, servicios vivos, despliegue ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits:** `dfab2d1486dd7599e9ccadb890ff71003632c669` (código); `5ae37e4a1aea2b779df2d14b42274719c9b2eccc` y `94ec9a3294ff276bfce88941659a1c3f52a030e2` (contratos/fixtures).

### 10.118 TASK-153 / ACADEMIC — serializar la incorporación a lista de espera (C1.460)

- **Concurrencia e idempotencia:** `addToWaitlist` adquiere `ScriptLock` antes de revalidar ownership, leer solicitudes/lista, calcular posición, generar ID y anexar. Si ya existe una entrada activa única para la solicitud, devuelve el mismo `esperaId`; si hay varias entradas activas, falla cerradamente.
- **Aislamiento:** revalida `SOLICITUD_ADMISION` bajo lock y exige que el ID esté en el conjunto de solicitudes autorizadas del actor. La posición solo considera entradas `En_Espera` pertenecientes a solicitudes visibles en el mismo alcance.
- **Integridad y compensación:** valida el objeto JSON y que los criterios de prelación sean booleanos; protege solicitudes convertidas o con expediente asociado. Si el append a la lista funciona pero falla la actualización de estado de la solicitud, elimina la fila recién insertada; si la compensación también falla, emite `WAITLIST_COMPENSATION_FAILED`.
- **Contrato local:** alta con puntaje/posición, reintento idempotente, lock contencioso sin lecturas, solicitud sin ownership, IDs de solicitud duplicados, duplicidad activa ambigua, criterio mal tipado, rollback de append tras fallo de estado y registro de fallo de compensación.
- **Ejecución:** GitHub Actions run `42894855396` — SUCCESS, Node 24. Contratos Department Scope, ACADEMIC (expediente/admisión/conversión/entrevistas/evaluaciones/duplicados/reapertura/lista de espera), ACCOUNTING, ResourceOwnership ABAC y voucher client PASS; sintaxis Apps Script y cliente PASS.
- **Límites:** fixtures y lock local; no se afirma concurrencia real de Google Sheets. Sin despliegue ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits:** `6009994e5df3fc45ddbadad9f782468dc65ba100` (código) y `314e07b4fa5cfeae005d69b1b417d66a44803851` (contrato).

### 10.119 TASK-153 / ACADEMIC — proteger la oferta de plazas de lista de espera (C1.461)

- **Autorización antes de datos:** `offerWaitlistSlot` valida contexto ACADEMIC sin solicitud, adquiere `ScriptLock` y resuelve inicialmente solo `EsperaID`/`SolicitudID`. Revalida el ownership de la solicitud bajo lock antes de leer fecha, criterios, observaciones o estado completo.
- **Concurrencia y estados:** serializa la transición y actualiza estado, expiración, justificación preservada, fecha de ingreso y última actualización en un único rango. Una oferta todavía vigente es idempotente y no se sobrescribe; una oferta vencida puede renovarse. Solo admite `En_Espera`, `Oferta_Expirada` o `Plaza_Ofrecida` ya vencida; fechas de expiración inválidas y otros estados fallan cerradamente.
- **Validación:** `horasVigencia` debe ser entero seguro positivo; conserva 72 horas por defecto.
- **Contrato local:** autorización antes de leer detalles, denegación de ownership, ID ambiguo, lock contencioso, oferta válida, reintento idempotente sin escritura, renovación vencida, estado inválido, expiración inválida y vigencia no positiva.
- **Ejecución:** GitHub Actions run `42895517906` — SUCCESS, Node 24. Contratos Department Scope, ACADEMIC (incluidas incorporación/oferta de lista de espera), ACCOUNTING, ResourceOwnership ABAC y voucher client PASS; sintaxis Apps Script y cliente PASS.
- **Límites:** lock y datos simulados localmente; no se afirma concurrencia real de Sheets. Sin despliegue ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits:** `7f3153e036d17ec6d070a67325b447f9c034422d` (código) y `239e360700728569e4a000ca542e837be77b1c25` (contrato).

### 10.120 TASK-153 / USER — proteger creación de solicitudes de firma avanzada (C1.462)

- **Hallazgo:** `createAdvancedSignatureRequest` validaba únicamente la presencia de identificadores y anexaba una transacción; no verificaba la propiedad departamental del documento ni protegía el chequeo de duplicados y el append frente a concurrencia.
- **Corrección:** el handler ejecuta `validateRolePermission` como defensa adicional, exige identidad verificada y adquiere `ScriptLock` antes de leer documentos, solicitudes, ownership y transacciones. El nuevo helper resuelve el documento por su ID canónico o DriveFileID; comprueba coherencia de `solicitudId` y la relación solicitud↔expediente; exige ownership de `EXPEDIENTE_ESTUDIANTE`, `SOLICITUD_ADMISION` o `DOCUMENTO_ESTUDIANTE` según el vínculo. Se almacena el ID canónico y se rechaza una solicitud `Pendiente` duplicada para el mismo documento/firmante. El evento de auditoría identifica al actor verificado.
- **Contrato local:** creación autorizada y canonicalización de Drive ID, ownership de expediente/solicitud, denegación de cruce departamental y ownership ausente, solicitud discordante, rol/identidad inválidos, lock contencioso sin acceso a Sheets y duplicidad pendiente.
- **Ejecución:** GitHub Actions run `42895590817` — SUCCESS, Node 24. El workflow ejecutó los contratos Department Scope, ACADEMIC expediente/admisión/entrevistas/evaluaciones/duplicados/reapertura/lista de espera, nuevo contrato USER de firma, ACCOUNTING, ResourceOwnership ABAC, voucher client y sintaxis de servicios/cliente.
- **Límites:** fixtures y lock local; no se afirma concurrencia real de Sheets. Sin despliegue, servicios vivos ni datos institucionales reales. Este subalcance cubre creación de la solicitud; quedan pendientes el callback/actualización de estado, registro de firma y certificado de auditoría.
- **Estado:** Pendiente.
- **Commits:** `bbd2d1389234233f9d75c8ddd0fb9697e8c5a434` (ownership y lock), `58d2a03f1d7f0c83e52e88c47f821c8d39256871` (RBAC en handler), `21fe586777cc6394effcdcbc639f8d5da1fa1374` (contrato) y `ce08eabc4821f7856c40be16b1bd7620891c75ac` (workflow).

### 10.121 TASK-153 / ACADEMIC — proteger y normalizar el reordenamiento de lista de espera (C1.462)

- **Autorización antes de detalles:** `reorderWaitlist` valida contexto y permiso sin resolver solicitud, adquiere `ScriptLock` y lee inicialmente solo `EsperaID`/`SolicitudID`. Revalida ownership del objetivo bajo lock; después obtiene el conjunto de solicitudes autorizadas y consulta metadatos de posición solo de esas filas.
- **Integridad del grupo:** solo permite reordenar entradas `En_Espera` del mismo año lectivo y grado. La posición destino debe ser entero seguro positivo dentro del tamaño del grupo. Recalcula el orden completo del grupo con desempate determinista por posición, fecha de ingreso y fila.
- **Compensación:** las escrituras de posición quedan bajo lock. Si una escritura falla, restaura las posiciones anteriores; si también falla la compensación, emite `WAITLIST_REORDER_COMPENSATION_FAILED`.
- **Contrato local:** orden del grupo completo, fila de otro departamento nunca leída en detalle ni modificada, ownership denegado antes de detalles, lock ocupado, estado no elegible, posición no entera/fuera de rango y rollback de escritura parcial/fallo de rollback.
- **Ejecución:** GitHub Actions run `42896093654` — SUCCESS, Node 24. Contratos Department Scope, ACADEMIC (expediente/admisión/conversión/entrevistas/evaluaciones/duplicados/reapertura/lista de espera), USER signature ownership, ACCOUNTING, ResourceOwnership ABAC y voucher client PASS; sintaxis Apps Script/cliente PASS.
- **Límites:** grupo y persistencia simulados localmente con mocks/fixtures y lock controlado; sin Google Sheets real, despliegue ni datos institucionales reales.
- **Estado:** Pendiente.
- **Commits:** `647c50e9a96c70d80809be56600716fac37b75f7` (código) y `be34332567dd0b93e101d260c7def03cbb95ea52` (contrato).

### 10.122 TASK-153 / USER — consultar estado de firma avanzada sin aceptar callbacks falsificados (C1.463)

- **Hallazgo:** `checkAdvancedSignatureStatus` recibía `respuestaProveedor` desde el mismo payload de usuario y no existía una ruta de callback/webhook de proveedor autenticada en el servicio. El estado de hoja `Completada` se convertía directamente en `esFirmadoValido:true`, aunque no había prueba criptográfica de autenticidad.
- **Corrección:** la consulta rechaza cualquier `respuestaProveedor` suministrada por cliente con `SIGNATURE_CALLBACK_AUTHENTICATION_REQUIRED`; exige permiso e identidad verificados; protege lectura con `ScriptLock`; resuelve primero únicamente ID/documento/solicitud, verifica ownership documental y solo entonces lee la fila completa. El lock se libera en `finally`.
- **Semántica de confianza:** `esFirmadoValido` permanece `false` hasta implementar verificación criptográfica/proveedor autenticado. Si el estado almacenado es `Completada`, devuelve `verificacionCriptograficaPendiente:true` y `requiereValidacionAutenticadaProveedor:true`; el estado administrativo no se presenta como prueba de firma válida. No se implementó ni simuló un callback real del PSC.
- **Contrato local:** lectura autorizada, ownership antes de detalles, rechazo interdepartamental sin leer información privada, lock contencioso sin acceso a Sheets, rechazo temprano de respuesta del cliente, no exposición de referencia X.509 y estado Completada sin validar criptográficamente.
- **Ejecución:** GitHub Actions run `42898171738` — SUCCESS, Node 24. Ejecutó Department Scope, ACADEMIC expediente/admisión/entrevistas/evaluaciones/duplicados/reapertura/lista de espera, USER signature ownership, ACCOUNTING, ResourceOwnership ABAC, voucher client y sintaxis de servicios/cliente.
- **Corrección de fixture:** el primer run tras el cambio de semántica falló porque el test todavía esperaba `esFirmadoValido:true`; se actualizó el contrato para esperar `false` y verificación pendiente. La ejecución integral posterior terminó SUCCESS.
- **Límites:** la autorización/lectura se probó con mocks y fixtures locales; no se ejecutó proveedor externo, validación X.509 real, despliegue, servicio vivo ni datos institucionales reales. La integración de callback autenticado y la verificación criptográfica siguen pendientes.
- **Estado:** Pendiente.
- **Commits:** `e7e8588402d2e462b7a4e70161309f52d46ae70b` y `dafdbbb0526ee550d7d4ca462340e0351ee6742a` (contrato de consulta/callback); `31cc21b9572c47e792d0b3188237aeaaccd480a6` (no equiparar estado completado con validez); `4aa2a9a251e53ec0044956f66e7a32263ca86a98` (expectativa de verificación criptográfica pendiente).
### 10.123 TASK-153 / USER — endurecer el registro de conformidad documental manual (C1.464)

- **Revisión de confianza:** `registerDocumentSignature` no debe aceptar un firmante distinto del usuario autenticado ni permitir que un tipo de firma declarado por cliente se convierta en una firma avanzada. La implementación ya exige `firmanteId === actorUserId` verificado y rechaza tipos `avanzada`, `cualificada`, `qualified`, `X.509`, `CAdES` y `PKCS#7` con `SIGNATURE_PROVIDER_CALLBACK_REQUIRED`.
- **Propiedad y concurrencia:** bajo `ScriptLock`, verifica ownership del documento y solicitud antes de consultar `FirmasConformidades`; persiste el ID canónico del documento, el actor/rol verificados y el departamento propietario. Libera el lock en `finally`.
- **Idempotencia:** un registro único para la misma solicitud/documento/firmante se reutiliza solo si tipo y hash de documento coinciden exactamente; múltiples registros son ambiguos y un contenido/tipo diferente se rechaza como `SIGNATURE_ALREADY_REGISTERED`.
- **Contrato local añadido:** conformidad manual autorizada, canonicalización documental, identidad del firmante, auditoría con actor verificado, reintento exacto sin append, hash/tipo discordante, registros ambiguos, suplantación del firmante, tipo avanzado, ownership denegado y lock contencioso.
- **Ejecución:** GitHub Actions run `42898684084` — SUCCESS, Node 24. El workflow completo de Department Scope, ACADEMIC, USER signature ownership, ACCOUNTING, ResourceOwnership ABAC, voucher client y sintaxis terminó PASS.
- **Límites de semántica:** `documentoHash` sigue siendo un dato recibido por la API y no se recalcula contra bytes de Drive en este subalcance. `signatureHash` es una huella SHA-256 del registro/metadatos; no es una firma electrónica criptográfica ni acredita una identidad PSC. El endpoint conserva su denominación explícita de conformidad manual y prohíbe mecanismos avanzados.
- **Estado:** Pendiente.
- **Commit de pruebas:** `05f8498cb50efcffe9b6cf05b51633309a40865a`.

### 10.124 TASK-153 / USER — integridad de archivo fuente y validación del destinatario de firma avanzada (C1.466–C1.469)

