<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_005.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 006

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_005.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 005/007; offsets Unicode [64517,80925); contenido original contiguo. -->

### TASK-153 — seguimiento C1.390–C1.391
- uploadPaymentVoucher ahora valida sesión y propietario; getPaymentVouchers filtra por propietario y ámbito; reviewPaymentVoucher valida actor y propietario antes de revisar.
- Nuevas cargas de comprobantes se guardan privadas; tutor solo accede con relación activa y portal habilitado.
- Identity mapping 42738762937 success; Department Scope 42738862173 success. La primera ejecución de Department Scope C1.390 falló por la firma de llamada en el test y fue corregida en C1.391.
- Sigue pendiente el preview seguro de archivos privados, la limpieza de enlaces públicos históricos, propiedad departamental de expedientes estudiantiles, referencias compartidas y operaciones granulares.
- TASK-153 permanece En ejecución; no se crea un nuevo ID F41-08/E2E-41-09.



### TASK-153 — seguimiento C1.393
- Se incorpora getPaymentVoucherFile en ACCOUNTING con autorización de propietario y ámbito, file ID derivado de la fila ComprobantesPago y respuesta Base64.
- Se rechaza file ID proporcionado por el cliente; se valida estado en papelera, tamaño máximo 10 MiB y MIME/extensión permitidos.
- Pruebas directas: estudiante propio/IDOR, tutor vinculado, personal departamental, rol institucional, sesión inválida y comprobante inexistente.
- CI identity mapping 42739904392 y Department Scope 42739904420 success; el segundo ejecutó los contratos de Academic y Accounting.
- Pendiente integrar UI, revisar y revocar permisos públicos históricos y probar Drive/Apps Script real. TASK-153 continúa En ejecución.


### TASK-153 — seguimiento C1.395
- Se habilita Matrícula y Finanzas en student-dashboard para consultar comprobantes propios mediante ACCOUNTING.getPaymentVouchers.
- Ver comprobante llama getPaymentVoucherFile por comprobanteId, transforma Base64 en Blob URL y revoca el URL local al cerrar.
- Contrato cliente estático y node --check js/student.js agregados al workflow Department Scope.
- CI 42740584865 success; también ejecutó pruebas de ámbito Academic y Accounting.
- No se ha probado navegador real ni Apps Script/Drive; UI de tutor/personal y revocación de enlaces históricos siguen pendientes. TASK-153 permanece En ejecución.


### TASK-153 — seguimiento C1.397–C1.398
- Se oculta comprobanteUrl de la respuesta getPaymentVouchers; solo se expone tieneComprobante.
- Se unifica la respuesta del endpoint getPaymentVoucherFile para IDs inexistentes y fuera de ámbito (RESOURCE_NOT_FOUND).
- Pruebas adicionales: no exposición URL, no enumeración IDOR/interdepartamental, archivo en papelera, archivo vacío y MIME/extensión inválido.
- CI final Department Scope 42741228237 success; incluye contratos de ámbito, Academic, Accounting, cliente y sintaxis JS.
- Los dos runs previos fallaron por fixtures/expectativas y fueron corregidos. Permisos Drive históricos y prueba E2E real siguen pendientes.


### Corrección de selección PM-00 — C1.400 — IMA-EXEC-20261110-0253Z-01
- Se rectifica la selección C1.384: la afirmación de que pendientes/Otros/Pendientes.md estaba vacío en C1.316 es falsa. El árbol de C1.316 contiene el archivo con blob 35cbd51f1e0b2f91f18b46c94d38223338d5ccdf, 1.649.288 bytes; TASK-682 aparece en líneas 8891–8902.
- El blob ef47d232db3ed46317dc14f22b1cdf8f938e8405 pertenece a RECUPERACION/Pendientes_RECUPERADO.md y no sustituye la consulta del backlog canónico de Otros.
- TASK-682 tiene requisito completo, origen AUD-NG-341 y prioridad P1. Se reclasifica a PM-01 / Identidad, seguridad y gobierno de acceso. Sigue Pendiente; no se crea un ID duplicado ni se inicia implementación.
- No existe dependencia obligatoria TASK-682 → TASK-153 declarada en el requisito original. TASK-153 P0 conserva prioridad de selección.
- Hallazgo documental AUD-NG-382; no genera tarea nueva. Checkpoint C1.400 en Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0003.txt, índice Auditoría/INDICE_CHECKPOINTS.md.

### AUD-NG-383 — F11-TASK01 (vinculación a tarea existente)
- **Prioridad/severidad:** P0 / crítica.
- **Objetivo:** cerrar el bypass de rol declarado por cliente y la ausencia de autorización por expediente/ámbito en los flujos de bienestar.
- **Acción:** endurecer getAttendanceFollowupCases, saveAttendanceFollowupCase, addCaseFollowUpNote, getGuidanceAppointments, updateGuidanceAppointmentStatus y las mutaciones de actas/derivaciones/compromisos; filtrar por identidad firmada, asignación del expediente y ámbito vigente; impedir que rolSolicitante/authRole del cliente determine permisos; no exponer conteos de casos confidenciales a roles no autorizados.
- **Tarea ejecutable:** F11-TASK01, ya existente en pendientes/Secretaria/Pendientes.md. No crear una tarea nueva ni duplicar el identificador original.
- **Estado:** Abierto; F11-TASK01 permanece Pendiente y no se selecciona en C1.401 porque TASK-153 continúa como tarea activa heredada y está bloqueada por una fuente institucional externa.
- **Evidencia:** adenda C1.401 del informe FASE 11; inspección manual del código y ROLE_PERMISSIONS. Pruebas dinámicas pendientes.


### C1.402 — TASK-153 / PM-01 — descomposición funcional
- Registradas ocho subtareas locales T153-S01…S08 con entregables, criterios y dependencias; TASK-153 sigue En ejecución.
- Siguiente unidad: T153-S01, reconciliación de catálogo departamental y autoridad de propiedad.
- Referentes SIS/LMS y ERP/SoD incorporados como patrones; alcance restringido a recursos estudiantiles y autorización departamental.
- No se crea ID global duplicado ni se implementa código en esta iteración.


===============================================================================
## AUD-NG-384 — UNI-U01 — falta de frontera runtime multi-tenant
- **Severidad/prioridad:** CRÍTICO / P0.
- **Requisito original:** `Auditoría/PLAN-IMA-001_UNIDADES_FUNCIONALES.md`, UNI-U01; tenant como frontera de seguridad, instituciones/sedes subordinadas y contexto explícito en sesión/API.
- **Expediente principal único:** `Auditoría/AUDITORIA_UNI-U01_TENANT_RUNTIME_C1.406.md`.
- **Evidencia:** USER genera/verifica tokens sin tenantId/institutionId; verificadores equivalentes en ACADEMIC/ACCOUNTING/TASK/EXAM tampoco exigen tenant; `js/api.js` no propaga contexto tenant; `getIdentityInstitutionId_()` usa un único ID institucional global; los entrypoints inspeccionados carecen de guard tenant transversal; el resolver financiero usa dominio/año y fallback global.
- **Impacto:** no se puede garantizar aislamiento entre tenants si se habilita operación multiinstitucional sobre estas rutas. No se demostró una fuga real ni se ejecutó prueba con dos tenants.
- **Tarea ejecutable derivada:** TASK-696, Dirección, PM-02/P0; registro de tenants, membresía verificada, sesión/API, guard transversal, enrutamiento fail-closed y pruebas con dos tenants sintéticos. Requisitos completos en `pendientes/Dirección/Pendientes.md`.
- **Dependencias:** TASK-153/T153-S01 (bloqueada); F29-TASK17 (P0, Pendiente); F37-TASK10 (P1, Pendiente). TASK-694/TASK-695 son diseño completado. No duplicar tareas F29/F37.
- **Estado:** Abierto; TASK-696 Bloqueada y no elegible hasta resolver las dependencias PM-01 y el orden topológico.
- **Pruebas:** inspección estática focalizada; pruebas unitarias/contrato/HTTP/E2E/Apps Script/Sheets/Drive y fixtures multi-tenant no ejecutadas.
===============================================================================


### TASK-153 — seguimiento C1.465
- USER: `generateSignatureAuditCertificate` exige permiso e identidad verificada, lock, ownership READ antes de lectura detallada y coincidencia exacta de solicitud/documento; referencias ambiguas o transactionId discordante se rechazan.
- Se eliminan valores probatorios inventados (IP loopback, timestamps, hashes y metadatos por defecto, estado final, entidad emisora y marco legal); el resumen no afirma validez criptográfica.
- Contratos locales focalizados y parseo PASS. Suite completa/CI no ejecutados; despliegue y pruebas beta pendientes.
- TASK-153 continúa En ejecución; AUD-NG-386 abierto. Próximo subalcance: recursos institucionales y solicitudes de firma restantes.


### TASK-153 — seguimiento C1.466
- USER: las solicitudes de firma avanzada ya no aceptan hash sintético derivado de IDs ni sustituyen el contenido real por un hash suministrado por el cliente. SHA-256 se calcula desde bytes del DriveFileID resuelto tras ownership.
- Rechaza archivo fuente ausente, vacío o ilegible; hash cliente malformado o discordante. Lectura posterior a ownership y dentro de ScriptLock.
- Contrato aislado local: PASS (7 escenarios). Contrato del repositorio ampliado; CI pendiente tras commit. Sin Drive/Apps Script real ni despliegue.
- TASK-153 permanece En ejecución; AUD-NG-386 abierto. Siguiente subalcance: verificar identidad y ámbito del firmante destinatario.


### TASK-153 — corrección C1.467
- Se corrigió el fixture de archivo fuente ausente: mantiene el documento canónico y deja vacío únicamente el DriveFileID. CI anterior falló en esta preparación del escenario, no en la lógica del servicio.
- Repetición CI run 42901121407: SUCCESS; el contrato USER signature ownership y todos los pasos del workflow Department Scope terminaron SUCCESS. Se conserva el alcance C1.466 sin abrir una tarea distinta.


### TASK-153 — seguimiento C1.469
- USER `createAdvancedSignatureRequest` valida cuenta única/activa del destinatario y ámbito antes de transacciones/Drive. Perfil nombre/correo canónico desde Usuarios; staff por asignación activa/vigente de departamento o institución; estudiante por PersonaID↔expediente; tutor por relación activa y acceso portal.
- Contratos USER y sintaxis Apps Script PASS: Department Scope 42902550008. Identity Mapping 42902550038 y Task-Service security 42902550046 SUCCESS.
- TASK-153 sigue En ejecución; AUD-NG-386 abierto. Siguiente unidad elegible: contrato conductual aislado de `convertAdmissionToStudent` para ownership atómico y compensación/rollback de escrituras parciales.


### TASK-153 — seguimiento C1.470
- Contrato conductual local para `convertAdmissionToStudent` PASS: conversión completa, ownership de solicitud/expediente, vínculo documental, matrícula/cargo y movimiento; rollback ante fallo tardío; compensación del fallo del segundo ownership; error explícito cuando una compensación de ownership falla; lock ocupado y reentrada concurrente sin lecturas.
- CI Department Scope run 42903670806 SUCCESS; ACADEMIC admission ownership y syntax-check Apps Script PASS.
- No se modificó lógica productiva. TASK-153 sigue En ejecución; AUD-NG-386 abierto. Siguiente unidad: revisar contratos conductuales y aislamiento de evaluaciones/entrevistas de admisión (lectura, escritura y transición de resultados), sin reabrir el subalcance de conversión ya aprobado.


### TASK-153 — seguimiento C1.471
- ACADEMIC revalida ownership de solicitud dentro de ScriptLock en saveAdmissionEvaluation y scheduleAdmissionInterview, cerrando la ventana de revocación entre autorización y escritura.
- La programación por gestor vuelve a verificar identidad canónica y ámbito departamental del evaluador asignado dentro de la misma sección crítica.
- Contratos de lectura verifican filtrado de evaluaciones/entrevistas por solicitudes autorizadas y denegación antes de abrir hojas privadas; se mantienen los contratos de ownership previo a detalles y transición de resultados.
- V8 local y parseo JavaScript PASS. Department Scope Contract run 42905094147 SUCCESS, todos los pasos PASS. Los dos intentos iniciales fallaron por fixtures incompletos/sintaxis de prueba; correcciones aplicadas y repetición final exitosa.
- TASK-153 permanece En ejecución; AUD-NG-386 abierto por rutas y superficies restantes.


### TASK-153 — seguimiento C1.472
- USER generateSignatureAuditCertificate valida ownership SOLICITUD_ADMISION/READ bajo ScriptLock antes de consultar claves en búsquedas por solicitud; solicitudes ajenas no abren ni enumeran FirmasConformidades.
- Referencias de transacción sin recurso autorizado y denegaciones documentales se normalizan a RESOURCE_NOT_FOUND. El certificado omite IPOrigen y declara que es un resumen no probatorio, con verificación criptográfica no realizada y hash SHA-256 limitado al resumen serializado.
- V8 local: 8 escenarios PASS; parseo de servicio y contrato PASS. Department Scope Contract run 42907619042 SUCCESS, incluidos USER signature ownership y syntax-check.
- BETA-FUNC-025 ampliada, Pendiente beta. TASK-153 permanece En ejecución; AUD-NG-386 abierto.

- **Addendum C1.472-R1:** la ruta de certificado es estrictamente de lectura: `getSheetByName` reemplaza `getOrCreateSheet`; ausencia de hoja no genera una mutación. Contrato local V8 (9 escenarios) y parseo PASS; CI run 42908073626 SUCCESS. Commits: 2fa2c4068ebf296a2bc050c914165496ee9c1732; 811d7b54a1701e5dcb80828ba807c252228f508c.


### AUD-NG-063 — cierre de código C1.474
- `configureAdvancedSignatureProvider` almacena API_KEY/HMAC_SECRET en Script Properties por proveedor, no en la hoja; el secreto HMAC queda listo para el callback bajo el nombre de propiedad ya consumido por USER.
- La migración legacy se ejecuta bajo ScriptLock, respeta una propiedad vigente/rotada y limpia la columna antigua después de persistir. Los secretos no se devuelven ni se registran en el log de denegación RBAC.
- Se rechazan campos sensibles en configuracionJSON, endpoints que no sean HTTPS o incluyan credenciales y HMAC secrets menores de 32 caracteres; la lectura no crea hojas ni inventa proveedor.
- V8 local 12 escenarios/17 aserciones PASS; sintaxis servicio/test PASS; CI 42910740964, 42910740844 y 42910740991 SUCCESS. BETA-FUNC-028 Pendiente beta.
- AUD-NG-063 completada en código; riesgo residual: permisos de editores Apps Script sobre Script Properties.


[2026-11-10] C1.474-R1 — prueba de redacción del log RBAC para credenciales
- Se añade contrato conductual de doPost: una denegación RBAC de configureAdvancedSignatureProvider registra solo proveedor y banderas de presencia/eliminación, nunca apiKey/hmacSecret.
- V8 local PASS; parseo PASS. El primer run 42911446883 falló por deepStrictEqual entre objetos VM; se corrigió el test con aserciones escalares. Repetición Department Scope 42911571605 SUCCESS, incluido USER signature ownership y syntax-check.
- Commit de test: 740b681f2b78f714b0b268d0717841232726ba3e. Total C1.474: 13 escenarios/26 aserciones locales PASS.
===============================================================================

### TASK-153 — seguimiento C1.475
- USER createAdvancedSignatureRequest exige proveedorId explícito y valida que ConfiguracionFirmaAvanzada contenga una sola fila coincidente, con nombre y Estado Activo. Se elimina el fallback PSC-HN-DEFAULT.
- Proveedor ausente, ID inválido, desconocido, inactivo, duplicado o hoja ausente se rechaza antes de abrir TransaccionesFirmaAvanzada y antes de leer bytes de Drive; el ID validado es el que se persiste.
- Contrato V8 local: seis escenarios nuevos de proveedor y regresión de la suite USER completa PASS; parseo del servicio completo PASS.
- CI: Department Scope 42912889131, Task-Service security 42912889221 e Identity Mapping 42912889181 — SUCCESS.
- BETA-FUNC-029 Pendiente beta; no se ejecutó Apps Script/Sheets real ni integración PSC. No se declara validez criptográfica.
- TASK-153 permanece En ejecución; AUD-NG-386 abierto por otras superficies de aislamiento y permisos.
===============================================================================
===============================================================================

### TASK-153 — seguimiento C1.476 / AUD-NG-386 EXAM
- gradeExamSubmission y deleteExamSubmission ejecutan resolución de identidad, permiso, ownership y mutación de entrega bajo un mismo ScriptLock; timeout falla cerrado y finally libera el lock.
- Se amplió el contrato de seguridad y el contrato departamental con wrapper, lock contention y relectura de una entrega eliminada antes de adquirir el lock.
- Contrato local enfocado del wrapper y sintaxis completa EXAM PASS. CI 42914122834 SUCCESS (security contract y departmental access contract).
- Primer CI 42914044340 falló por una expectativa estática obsoleta; corregida en f06fde4bbe29e80665f27a4e138509747efee3c5. No fue fallo de comportamiento.
- BETA-EXAM-030 Pendiente beta; no se ejecutó Apps Script/Sheets real. AUD-NG-386 permanece abierto; TASK-153 En ejecución.
===============================================================================

