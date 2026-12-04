<!-- Plan Maestro original; parte 038/071; offsets Unicode [607361,623906); contenido original contiguo. -->

- **Integridad del documento (C1.466–C1.468):** `createAdvancedSignatureRequest` resuelve el DriveFileID del documento canónico después de validar ownership y calcula SHA-256 sobre los bytes reales. Rechaza archivo ausente, vacío o ilegible y hashes de cliente malformados o discordantes. La corrección del fixture de archivo ausente quedó aprobada por Department Scope Contract run 42901121407.
- **Identidad/ámbito del destinatario (C1.469):** `assertAdvancedSignatureSignerScope_` exige una cuenta `Usuarios` única y activa. El perfil de nombre/correo se toma del registro confiable, no del payload. Personal requiere asignación activa y vigente para el departamento propietario o alcance institucional de la institución configurada; estudiante requiere coincidencia PersonaID↔expediente; padre/madre/tutor/responsable requiere relación activa con el expediente y acceso al portal. La denegación ocurre antes de leer transacciones o acceder a bytes del archivo.
- **Contrato local/CI:** identidad ausente/duplicada/inactiva; ámbito departamental ajeno, inexistente o vencido; alcance institucional válido; estudiante SELF; tutor GUARDIAN con relación activa; relación/portal inactivos; nombre/correo canónicos; hash del archivo real, hash cliente discordante/malformado, ownership, lock e idempotencia. Department Scope run 42902550008, Identity Mapping run 42902550038 y Task-Service security run 42902550046 — SUCCESS; syntax-check Apps Script — SUCCESS.
- **Límites:** no se ejecutó PSC real, callback autenticado, validación criptográfica del proveedor, Drive/Apps Script real ni despliegue. La identidad del destinatario se comprueba contra los registros institucionales actuales; la validación criptográfica del firmante continúa pendiente de integración autenticada del proveedor.
- **Estado:** Pendiente.
- **Commits:** `78836e55b007feac17577d9d7888165e63af4724` (código y contratos C1.469); C1.466–C1.468 documentados en checkpoints anteriores.

### 10.125 TASK-153 / ACADEMIC — contrato conductual de conversión de admisión, ownership y compensación (C1.470)

- **Alcance:** se ejercita `convertAdmissionToStudent` como unidad de orquestación con hojas aisladas y dobles deterministas de los servicios dependientes; no se cambia código productivo.
- **Éxito:** registra ownership de `SOLICITUD_ADMISION` y `EXPEDIENTE_ESTUDIANTE`, crea expediente, matrícula/cargo y movimiento, enlaza documentos y marca la solicitud `Convertida`.
- **Fallo tardío:** fallo inyectado al actualizar el estado de admisión restaura el estado/expediente de la solicitud, el vínculo documental, movimiento, matrícula, expediente y ambos ownership.
- **Fallo intermedio:** si el segundo registro de ownership falla, revierte el expediente y el ownership de la solicitud.
- **Compensación incompleta:** si falla la eliminación de un ownership, devuelve `ADMISSION_CONVERSION_COMPENSATION_REQUIRED` con el error concreto y ejecuta las demás acciones de rollback.
- **Concurrencia:** lock no disponible evita lecturas de Sheets; una reentrada durante la conversión recibe lock ocupado y no realiza lecturas mientras el primer intento mantiene el lock.
- **Verificación local:** contrato conductual aislado ejecutado sobre el código de la rama — PASS, cinco escenarios. La prueba fue incorporada a `tests/security/academic-admission-ownership.test.js`.
- **CI:** Department Scope Contract run `42903670806` — SUCCESS; el paso de ACADEMIC admission ownership y los contratos de los demás servicios/syntax-check terminaron SUCCESS.
- **Límites:** no se modificó la función productiva ni se probó Apps Script/Sheets real. La persistencia real y los permisos/efectos externos siguen siendo beta; no bloquean este contrato local.
- **Estado:** Pendiente.
- **Commits:** `88b3462e969ec427f5b31fbcb7894c1fbbc49dff` (contrato); `08813b2dbcddbf2df23e2ed1d008052f425c252b` (ajuste de aserción de reentrada).


### 10.126 TASK-153 / ACADEMIC — aislamiento de evaluaciones y entrevistas de admisión (C1.471)

- Lecturas: getAdmissionEvaluations y getAdmissionInterviews filtran los registros por los IDs de solicitud con ownership autorizado; el contrato verifica que filas de solicitudes ajenas y sus notas no aparezcan en la respuesta. Una consulta específica denegada no abre la hoja privada.
- Escritura de evaluaciones: saveAdmissionEvaluation revalida el ownership de la solicitud dentro de ScriptLock después de adquirirlo y antes de abrir EvaluacionesAdmision o generar ID/append, cerrando la ventana TOCTOU de revocación.
- Programación de entrevistas: scheduleAdmissionInterview revalida ownership dentro del lock. Si un gestor asigna otro evaluador, la identidad canónica y su ámbito departamental se vuelven a comprobar dentro de la sección crítica antes de consultar solapamientos o escribir.
- Resultados: el contrato existente de recordInterviewOutcome mantiene identidad/ámbito antes de resolver el ID, ownership de solicitud antes de leer notas/detalles y actor evaluador o gestor antes de cambiar estado. No se alteran los estados funcionales permitidos en esta tarea.
- Verificación local: V8 aislado PASS para denegación sin efectos secundarios, filtrado de solicitudes ajenas y revalidación de evaluador gestor; parseo JavaScript de servicio y contrato PASS.
- CI: Department Scope Contract run 42905094147 — SUCCESS; todos los pasos del workflow PASS, incluidos ACADEMIC admission ownership y syntax-check.
- Límites: sin Apps Script/Sheets real, integración externa ni despliegue. TASK-153 continúa En ejecución; AUD-NG-386 permanece abierto por otras superficies.
- Commits: 06d818ee81124622ab4e394d5d30d3fec463b931 (servicio); 9d23739677c37732195528c961777bf20ff3df3a (contratos finales; incluye adaptación/corrección de fixtures).

### 10.127 TASK-153 / USER — protección de certificado de auditoría de conformidades (C1.472)

- generateSignatureAuditCertificate valida SOLICITUD_ADMISION/READ antes de consultar claves de firma cuando la búsqueda parte de una solicitud sin documento; el guard se ejecuta bajo ScriptLock. Las solicitudes denegadas reciben RESOURCE_NOT_FOUND sin abrir FirmasConformidades.
- Las referencias transactionId inexistentes o ambiguas sin un recurso previamente autorizado, y las denegaciones documentales, se normalizan a RESOURCE_NOT_FOUND para evitar oráculos de existencia/ámbito. Las consultas autorizadas conservan la detección explícita de ambigüedad dentro de su propio ámbito.
- Se omite ipOrigen del resumen. El objeto declara que es RESUMEN_AUDITORIA_NO_PROBATORIO, que la verificación criptográfica no se ha realizado y que requiere validación autenticada del proveedor. Se explica el alcance limitado del hash SHA-256 del resumen.
- Contrato local V8 PASS (8 escenarios); parseo del servicio y test PASS. Department Scope Contract run 42907619042 SUCCESS, incluidos USER signature ownership y syntax-check.
- BETA-FUNC-025 ampliada; sigue Pendiente beta. Sin PSC real, callback autenticado, Drive/Sheets real ni despliegue.
- El subalcance del certificado queda implementado; TASK-153 permanece En ejecución y AUD-NG-386 abierto por las rutas restantes.
- Commits: 836154141d9098882ca1e7046e9b94b6f89c2498 (código) y 0ff23efa8170a502c4044cb03ed4072e91cba196 (contrato); commits intermedios de la misma secuencia: be2978afb55199d4d91f9351a3cd6c39d8266454, 35f91c0a891ca0a1b16536a990e7bf4a9c4f86ae.
- **Corrección de solo lectura (C1.472-R1):** el endpoint usa `ss.getSheetByName` en vez de `getOrCreateSheet`; una hoja de firmas ausente no se crea ni modifica. Se valida el ownership documental y luego se devuelve `NO_SIGNATURES_FOUND`. Contrato local de hoja ausente PASS; Department Scope run 42908073626 SUCCESS. Commits: 2fa2c4068ebf296a2bc050c914165496ee9c1732; 811d7b54a1701e5dcb80828ba807c252228f508c.


### 10.128 TASK-153 / USER — contrato genérico autenticado de callback de proveedor de firma (C1.473)

- USER incorpora una ruta de entrada diferenciada para mensajes cuyo sourceService sigue el contrato SIGNATURE_PROVIDER:<PROVEEDOR_ID>. La ruta se procesa antes del sobre interservicio ACCOUNTING y antes del RBAC de usuario.
- El contrato exige targetService=USER, action=signatureStatusCallback, requestId acotado, timestamp entero dentro de ±5 minutos, correlationId, firma HMAC-SHA256 y payload limitado a transaccionId, estadoProveedor y referencia de evento opcional.
- La clave se obtiene exclusivamente de Script Properties con nombre IMA_SIGNATURE_PROVIDER_<PROVEEDOR_ID>_HMAC_SECRET; el identificador del proveedor queda restringido a [A-Z0-9_-]. No se acepta ni persiste secreto enviado por el callback.
- La firma se verifica antes de reservar requestId en caché. La comprobación y reserva anti-replay quedan serializadas por ScriptLock; un mensaje inválido no puede envenenar el espacio de IDs. Los errores no exponen la clave ni el payload.
- La recepción autenticada solo devuelve SIGNATURE_CALLBACK_AUTHENTICATED_PENDING_VALIDATION. No lee ni modifica TransaccionesFirmaAvanzada, no cambia su estado y no afirma verificación X.509, CRL/OCSP, identidad ni validez criptográfica. La validación específica del PSC y la transición transaccional permanecen pendientes.
- Contratos locales: aceptación autenticada, replay, HMAC incorrecto, secreto ausente, timestamp vencido, destino incorrecto, campos extra en payload y lock ocupado. V8 aislado: 5 comprobaciones de comportamiento PASS; parseo JavaScript del servicio PASS.
- CI: Department Scope Contract run 42909005349 — SUCCESS; USER signature ownership, ACADEMIC, ACCOUNTING, ResourceOwnership ABAC, sintaxis Apps Script y voucher client PASS. Task-Service security local contracts run 42909005375 — SUCCESS.
- Commit: deda3ef0e2bff98b79f703fd6971940bce33df59 (servicio y contrato).
- BETA-FUNC-027 cubre la conexión real del proveedor y la validación de sus evidencias; permanece Pendiente beta. No se simula un PSC ni se inventa un protocolo de proveedor real.
- TASK-153 permanece En ejecución; AUD-NG-386 continúa abierto por validación criptográfica específica y otras superficies pendientes.


### 10.129 AUD-NG-063 / USER — protección de credenciales de proveedores de firma (C1.474)

- **Hallazgo:** `configureAdvancedSignatureProvider` persistía `apiKey` en texto claro dentro de `ConfiguracionFirmaAvanzada`; la hoja seguía exponiendo la credencial aunque la respuesta HTTP la enmascarara.
- **Corrección:** `API_KEY` y `HMAC_SECRET` se almacenan en Script Properties con claves por proveedor. El secreto HMAC comparte el nombre de propiedad que consume el callback. La omisión de credenciales conserva los valores actuales; su eliminación requiere flags explícitos. La escritura de secretos se revierte si falla la persistencia de configuración.
- **Migración:** bajo ScriptLock se migran los `apiKey` legacy desde la columna D, dando prioridad a una propiedad ya existente/rotada y limpiando la celda solo después de persistir. IDs/filas duplicadas o referencias inválidas se rechazan.
- **Protección de salida y entrada:** las consultas devuelven solo máscaras/indicadores; el log RBAC de denegación no registra secretos; se rechazan claves sensibles en `configuracionJSON`, endpoints sin HTTPS o con credenciales/tokens incrustados y HMAC secrets débiles. Endpoints legacy con credenciales se redaccionan.
- **No configuración ficticia:** `getAdvancedSignatureProviderConfig` es de solo lectura y devuelve lista vacía si no hay proveedor configurado; no crea hojas ni presenta un PSC por defecto no verificado.
- **Contrato local:** 12 escenarios / 17 aserciones V8 PASS; parseo de servicio y test PASS. CI Department Scope `42910740964`, Task-Service `42910740844` e Identity Mapping `42910740991` — SUCCESS.
- **Estado:** Pendiente.
- **Commit de código y pruebas:** `0053c0ecf8e99b0eaa60a594366eb91b3dc8d445`.
- **Siguiente unidad registrada:** revisar `createAdvancedSignatureRequest` para exigir un proveedor configurado/activo explícito y eliminar el fallback `PSC-HN-DEFAULT`, sin atribuir integración o validez PSC.
- **Addendum R1:** contrato de redacción del log RBAC para credenciales; 13 escenarios/26 aserciones locales PASS. El primer run 42911446883 falló por comparación de objetos entre contextos VM; corrección del test y repetición Department Scope run 42911571605 SUCCESS. Commit de test: `740b681f2b78f714b0b268d0717841232726ba3e`.

### 10.130 TASK-153 / AUD-NG-386 — serialización de submitExam (C1.477)

- **Hallazgo:** submitExam consultaba IntentosPermitidos y luego insertaba en EntregasExamen sin lock; solicitudes concurrentes podían observar el mismo conteo y exceder el límite.
- **Corrección:** submitExam adquiere ScriptLock con timeout de 5 segundos y ejecuta submitExamUnlocked_ bajo el lock. La revalidación de identidad, rol, examen, ownership, preguntas, respuestas y conteo queda dentro de la sección crítica, junto con appendRow. finally libera el lock.
- **Pruebas locales:** parseo V8 PASS; departmental-access y security-contract PASS en harness V8 aislado con stubs. Se simuló reentrada durante appendRow y se verificó una sola entrega. No se ejecutó runner Node nativo.
- **CI:** sin ejecución visible asociada al commit al consultar; no se declara PASS. **Beta:** BETA-EXAM-031 Pendiente beta para Apps Script/Sheets real.
- **Estado:** Pendiente.
- **Commits:** 6e410c7db8a135d7ffc7772167bd99998409f4f3; d9846a877facead35d4321955d3a0c408755271c; 843f6673a5eb12f732b70adc7162fdff266d9dc4; f118ce5e4f54dad255dc13f9621efb3e9e9e4261.

### 10.131 TASK-153 / AUD-NG-386 — serialización de updateExam, updateExamStatus y deleteExam (C1.478)

- **Hallazgo:** estas tres rutas obtenían el rowIndex/contexto autorizado antes de mutar sin lock. Una eliminación concurrente podía desplazar filas y permitir que una actualización escribiera sobre otro examen; deleteExam también podía decidir su baja según un conteo de entregas obsoleto.
- **Corrección:** wrapper withAuthorizedExamMutation_ adquiere ScriptLock (5 s), vuelve a resolver identidad, permiso, scope y ownership después de adquirirlo y mantiene el lock durante la actualización de Examenes/ResourceOwnership. Los tres handlers delegan en workers internos; deleteExam conserva la baja lógica cuando hay entregas y el rollback de ownership.
- **Pruebas locales:** parseo V8 PASS; departmental-access y security-contract PASS en harness V8 aislado. Se simula la eliminación del examen objetivo justo antes de adquirir lock y se verifica que no se modifica la fila siguiente; timeout fail-closed PASS.
- **Runner Node nativo/CI:** NOT RUN. **Beta:** BETA-EXAM-032 Pendiente beta para concurrencia real en Apps Script/Sheets.
- **Estado:** Pendiente.
- **Commits:** 07e32f50b8b104bbdbc94c52b726b7b23168774f; 9ac430c38f350ff2305dbd103d36e9fa80f3b3ac.
- **Siguiente subalcance:** inspeccionar manageQuestionBank como superficie separada de escritura de preguntas.

### 10.132 TASK-153 / AUD-NG-386 — seguridad de escritura de manageQuestionBank (C1.479)

- **Hallazgo:** manageQuestionBank confiaba únicamente en el permiso RBAC del dispatcher; no validaba ámbito/ownership del registro y leía índices antes de escribir sin lock. Alta de pregunta y ownership no eran una operación compensable.
- **Corrección:** wrapper withAuthorizedQuestionBankMutation_ adquiere ScriptLock (5 s) y revalida permiso, identidad firmada, scope y ownership bajo lock. Alta exige departamento explícito o único asignado y crea ResourceOwnership BANCO_PREGUNTA. Edición/baja requieren ownership activo, único y dentro del ámbito. Baja lógica desactiva ambos registros con compensación; alta elimina filas parciales incluso si appendRow persiste y lanza error.
- **Pruebas locales:** parseo V8 PASS; question-bank-security, security-contract y departmental-access PASS en harness V8 aislado. Cobertura de actor ajeno, departamento ajeno, legacy sin ownership, ownership duplicado, timeout, fila retirada antes de adquirir lock y rollback parcial.
- **CI/runner Node nativo:** NOT RUN (sin status/workflow visible asociado al commit consultado). **Beta:** BETA-EXAM-033 Pendiente beta.
- **Limitación:** las filas legacy sin ownership único quedan bloqueadas para edición/baja hasta registrar ownership correcto; no se asigna un departamento por inferencia.
- **Siguiente subalcance:** auditar getQuestionBank, su filtro de ownership y la exposición de claves de respuesta.
- **Commits:** a995fc574bd5730e1986a3af28250d7128b240d9; 6a4a9ab1922140cb0d09bc96a3d0b12ad0acebda; 1056e5ec7a330dfa7365c0adc5fe4c54b52074e4; 1ca0e5813a896116d4e8445dcfcbc8a97ad4bd55.
### 10.133 TASK-153 / AUD-NG-386 — seguridad de lectura de getQuestionBank (C1.480)

