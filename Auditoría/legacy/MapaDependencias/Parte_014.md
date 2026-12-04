## C1.88 — TAREA-F4-P2-04: concurrencia y consistencia de identidad

- El changelog afirma LockService en cuatro operaciones USER. Código: createSecurityDelegation (1761-1798) y manageAccountState (2349-2386) sí adquieren ScriptLock; revokeSecurityDelegation (2276-2314) y updateUserProfile (2654-2695) no.
- updateUserProfile lee una fila completa de Usuarios, modifica copia y reescribe con setValues sin lock/versionado: dos actualizaciones paralelas pueden sobrescribirse. Nuevo AUD-NG-229/TASK-509.
- getSecurityDelegations (1803-1859) cambia estado Activa a Expirada con setValue sin lock; revokeSecurityDelegation tampoco bloquea. Reconciliar AUD-NG-219/TASK-498.
- createSecurityDelegation mantiene ScriptLock y llama generateInstitutionalId, que adquiere ScriptLock. manageAccountState mantiene ScriptLock y llama recordEntityChangeLog, que también llama generateInstitutionalId. Posible adquisición anidada, sin confirmar runtime; ampliar TASK-118.
- generateInstitutionalId inicializa hoja/encabezados SecuenciasIDs antes de adquirir lock. TASK-118.
- registerUser mantiene check-email y append fuera de una sección crítica única; ya cubierto por TASK-118. loginUser counter sin lock cubierto por AUD-NG-218. Tests reales de concurrencia cubiertos por AUD-NG-161.
- Evidencia: USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; tests 3433b707edd4a2f35c68368a3172932adc2a3b32/0495e1d526a872c33310935a003a83d924d34683.


## C1.89 — TAREA-F4-P2-05: documentación institucional de privacidad

- La política de privacidad declara 180 días de AUDIT_LOGS, 30 días de USER_SESSIONS, anonimización tras 730 días, y conservación permanente de expedientes académicos/financieros. La política de uso repite 6 meses para logs y permanencia de expedientes/finanzas; política financiera también afirma permanencia.
- USER defaults: AUDIT_LOGS 365 días; USER_SESSIONS 90; STUDENT_EXPEDIENTS 3650 (10 años); FINANCIAL_RECORDS 2555 (7 años); INACTIVE_USERS 730. La hoja productiva PoliticasRetencionDatos no está disponible en el repo.
- executeDataRetentionPolicyCheck no procesa USER_SESSIONS; los expedientes/finanzas solo incrementan itemsArchived sin archivar. No se encontraron triggers time-based en USER/ACADEMIC/ACCOUNTING. AUD-NG-146/TASK-499.
- La purga AUDIT_LOGS usa columnas incompatibles con BitacoraEventos y purgeStructuredLogs borra todas las filas LogsSistema sin aplicar plazos/preservación. AUD-NG-145.
- INACTIVE_USERS usa failedAttempts como fallback de lastAccess; solo cambia nombre/email/teléfono, conserva IDs/relaciones y no aplica legal hold. AUD-NG-220/TASK-500.
- La política promete módulo ARCO, pero USER solo registra solicitudes/actualiza estado; no hay UI ni ejecución efectiva. AUD-NG-223/TASK-503.
- RBAC/ABAC se afirma como riguroso, pero los validadores siguen divergentes/fail-open. AUD-NG-222/TASK-502.
- No se crean IDs nuevos. Evidencia: privacy 8854bae3021e1cdde288709e3fa411b3d6da20c7; usage ca252904e9f7ad7301d1793ed07585a92a4c060f; financial bb75dc6b72098b825a18025781346b4252fe33cf; USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f.


## C1.90 — TAREA-F4-P3-01: informes periódicos de privilegios y cuentas

- USER.generatePrivilegeAndAccountAuditReport (4372-4440) calcula cuentas privilegiadas, inactivas/estancadas y delegaciones, registra un evento y devuelve JSON. No persiste el informe ni registra revisión/decisión.
- No se encontraron triggers ScriptApp.newTrigger/timeBased ni llamadas frontend en developer.js, ui-common.js, dashboard-direccion o dashboard-secretaria. No hay periodicidad demostrada.
- La función llama getSecurityDelegations({statusFilter:"ACTIVA"}) sin token/_verifiedUserId; el handler requiere identidad verificada y espera el campo estado. El conteo de delegaciones vigentes resulta 0. AUD-NG-219.
- La acción no es pública: Director; Administrador/Desarrollador por wildcard; doPost valida permisos. 
- No hay pruebas específicas del reporte ni de su automatización. AUD-NG-161.
- Nuevo AUD-NG-230/TASK-510 para scheduler, persistencia/entrega, evidencia de revisión y conteo correcto.
- Evidencia USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; developer.js 6fa4c4bd9be580c974b1fbede4f0cf79485dc331; ui-common 986938b8a311a41ed4cb3d135b66b6aaea4bed67; dashboards fefaa3bf7884288aef563cfb8aaf244e6cea8b7c/fa0d8c23aace24a6acab2d4956398a7f5e1309b8.


## C1.91 — TAREA-F4-P3-02: informes de auditoría y diagnóstico

- getPaginatedAuditLogReport (USER 4243-4364) mapea BitacoraEventos con índices incompatibles con registerAndDispatchEvent (4618-4690): row[1] se trata como fecha aunque es TipoEvento, row[2] como tipo aunque es ServicioOrigen, row[9] como correlación aunque es ErrorDetalle. AUD-NG-145.
- El lector consulta BitacoraTraceability, pero recordTraceabilityLog escribe BitacoraTrazabilidad (4548-4573). AUD-NG-145.
- La paginación carga ambas hojas completas y ordena allLogs antes de slice. El dashboard Developer llama getStructuredLogs, no getPaginatedAuditLogReport; además envía severidad/servicio/limit, mientras backend espera severity/startDate/endDate, no filtra servicio y devuelve fijo hasta 500. AUD-NG-145.
- Sin pruebas específicas en tests/regression. AUD-NG-161.
- No se crean IDs nuevos. Evidencia USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; developer.js 6fa4c4bd9be580c974b1fbede4f0cf79485dc331.


## C1.92 — TAREA-F4-P3-03: reconciliación de inconsistencias de identidad

- auditAndReconcileIdentityInconsistencies (USER 4151-4235) construye validUserIds vacío si Usuarios falta o solo tiene encabezado. Con autoFix truthy, marca todas las delegaciones y adscripciones activas como huérfanas y las cambia a Revocada/Inactiva. No exige autoFix === true.
- No adquiere LockService, no prevalida todo el lote ni tiene rollback; registra solo issuesCount/fixedCount, no cada ID/estado anterior/nuevo/actor/motivo.
- La revocación directa de DelegacionesSeguridad no invalida active_delegations_<delegadoId>; se amplía AUD-NG-219.
- Adscripciones: solo valida userId; no verifica deptId/cargoId contra CatalogoDepartamentos/CatalogoCargos.
- Nuevo AUD-NG-231/TASK-511 para autoFix fail-safe/atómico/auditable. AUD-NG-161 para pruebas.
- Evidencia USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; tests 3433b707edd4a2f35c68368a3172932adc2a3b32/0495e1d526a872c33310935a003a83d924d34683.


## C1.96 — TAREA-F5-001: conversión de aspirantes y expediente

- createAdmissionRequest es pública (Academic PUBLIC_ACTIONS 265). convertAdmissionToStudent vincula por email y crea relación Verificada sin token; getGuardianStudents confía en ese estado. La ruta createLinkInvitation/acceptLinkInvitation se evita para cuenta existente; invitación de cuenta nueva se guarda sin notificación. AUD-NG-036.
- Solicitud se marca Convertida antes de matrícula/cargos/movimiento; sin rollback, recuperación ni estado por etapa; errores de migración documental son warning y success. Nuevo AUD-NG-232/TASK-512.
- allowIncompleteOverride/forceCapacityOverride provienen del payload y usan truthiness; "false" activa bypass. No hay directiva ALLOW_INCOMPLETE_ADMISSION_CONVERSION; documentos ausentes pasan; sin OfertaAcademica se inventa capacidad 35/Activa; lock timeout no aborta. Nuevo AUD-NG-233/TASK-513.
- PersonaID/UserId no se crean/validan en Personas/Usuarios; fallbacks constantes y IDs MAT/CRG timestamp/aleatorios; TASK-118.
- Monto de matrícula fallback 1500; registerStudentEnrollment expuesta a Contador y otros roles sin check de cupos, y writes de matrícula/cargos separados; AUD-NG-129.
- Sin pruebas específicas de conversión/recuperación/overrides/tutor/capacidad; AUD-NG-161. checkEnrollmentCapacity lock timeout AUD-NG-179.
- Evidencia ACADEMIC daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc; USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACCOUNTING 38b979d41596b85e888b4a7060b37bbac0840a28; tests 3433b707edd4a2f35c68368a3172932adc2a3b32/0495e1d526a872c33310935a003a83d924d34683.


## C1.196 — Trazabilidad de máquina de estados e idempotencia de admisiones

**Informe fuente:** `AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-002.md`, SHA `e96e9ccc3f8ce56ba58709e57654707a2029b4dd`.  
**Fuente técnica:** `backend/academic-service/Code.gs`, SHA `daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc`.

- `checkAndRegisterIdempotencyKey` y `saveIdempotentResult` (279-318): el middleware consulta clave y existe helper de persistencia, pero updateAdmissionStatus/reopenAdmissionRequest no guardan resultado durable.
- `validateRolePermission` (524-583) y `doPost` (671-690): revisar privilegio de reapertura y procedencia server-side de isInternalCall/skipLock.
- `ALLOWED_ADMISSION_STATE_TRANSITIONS` (1556-1568): matriz declarada; no es aplicada de forma uniforme por los handlers.
- `updateAdmissionStatus` (1928-2059): ruta ordinaria que permite Reabierta y puede omitir lock por skipLock.
- `reopenAdmissionRequest` (2061-2105): ruta privilegiada sin validación del origen/destino ni lock.

**Tareas vinculadas:** AUD-NG-234/TASK-514 (transiciones y reapertura); AUD-NG-006 (idempotencia durable); AUD-NG-145 (historial/correlationId); AUD-NG-233/TASK-513 (guardas fail-closed); AUD-NG-161 (pruebas conductuales). Coordinar con AUD-NG-232/TASK-512 y AUD-NG-179 sin duplicar sus alcances.


## C1.197 — TAREA-F5-003: identificadores, concurrencia e idempotencia en admisiones

**Informe:** `AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-003.md`.  
**Código:** ACADEMIC `Code.gs`, SHA `daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc`.

- `createAdmissionRequest` (983-1110): verifica cache antes de lock; skipLock proviene del payload; detecta duplicados por identificación o nombre+fecha, no por email; genera ADM sin año; guarda caché tras append.
- `generateInstitutionalId` (2107-2153): SecuenciasIDs se inicializa antes del lock; `skipLock` permite read-modify-write sin exclusión; no reconcilia contador con IDs existentes.
- `doPost` (671-690, 967-974): PUBLIC_ACTIONS incluye createAdmissionRequest; conserva skipLock si isInternalCall truthy; consulta idempotencia antes de dispatcher y guarda después de éxito. Esto no es reserva atómica.
- `convertAdmissionToStudent` (2156-2392): lock exterior obligatorio; genera MAT secuencial, pero el valor no se pasa a registerStudentEnrollment.
- `registerStudentEnrollment` (12670-12730): no adquiere lock propio; genera MAT con Date.now y cargos con timestamp+aleatorio.
- `sanitizePayloadForLog` (29-49) solo enmascara claves de credenciales; `doPost` catch entrega postData completo y el mensaje de duplicidad puede contener nombre.

**Reconciliación:** TASK-118 (generador/IDs); AUD-NG-006 (reserva/idempotencia durable); AUD-NG-234/TASK-514 (locks no eludibles); AUD-NG-129 (matrícula/cargos); AUD-NG-145 (PII/correlationId); AUD-NG-161 (pruebas); AUD-NG-232/TASK-512 (recuperación de conversión). No crear ID nuevo.

### Corrección cruzada C1.197 de F5-002
`doPost` guarda globalmente el resultado exitoso de acciones no-get (967-968). Por ello, updateAdmissionStatus/reopenAdmissionRequest sí reciben saveIdempotentResult cuando se llaman por endpoint. El problema real es que el helper solo usa CacheService, no reserva clave, el chequeo ocurre antes del lock y la caché expira/falla. Se corrigió el informe F5-002; SHA actualizado: `b1809a57c8ff285b3e1abe983a7a1fd207e54186`.


## C1.198 — TAREA-F5-004: portal público de admisión

**Informe:** `AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-004.md`.  
**Archivos principales:** `admision.html` SHA 45b84c80d22d2e8dab75852e65847bae6425db44; `js/student.js` SHA e2888cea60322e49a40b89adadb8010489605dcc; `js/api.js` SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; ACADEMIC `Code.gs` SHA daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc.

- `PUBLIC_ACTIONS` (265) incluye saveAdmissionDraft/getAdmissionDraft/getPublicAdmissionStatus.
- `saveAdmissionDraft` (1433) recibe JSON de formulario; `getAdmissionDraft` (1482) devuelve draftData íntegro con lookup por email/draftKey sin verificar titular.
- `getPublicAdmissionStatus` (1510-1543) acepta código o DNI, devuelve nombres y expedienteId; no hay segundo factor ni rate limit en la función.
- `admision.html` autosave (671-715) persiste en localStorage y en backend antes de consentimiento (paso 4, 261-274).
- `fetchAcademicOffers` (741-758) llama getAcademicOffers para año 2026 fijo; la acción no está en PUBLIC_ACTIONS; no actualiza al cambiar año y no filtra ofertas activas. El selector solo conserva grado, no ofertaId/sección.
- `handleAdmissionSubmit` (541-580) omite parentesco y consentimiento en payload; `submitPublicAdmissionRequest` (student.js 3148-3184) tampoco los incluye y no es el handler usado por la página.
- `handleTrackStatus` (598-640) y `fetchAcademicOffers` (741-753) usan innerHTML con datos no escapados.
- `createAdmissionRequest` (984-1110) no repite validaciones completas en servidor.
- `index.html` y `login.html` no contienen enlace directo a admision.html, pese al changelog.

**Nuevo hallazgo AUD-NG-235:** acceso público inseguro a borradores/seguimiento, exposición de PII y XSS.  
**Tareas existentes:** AUD-NG-006 (reintentos/idempotencia); TASK-118 (IDs); AUD-NG-145 (PII/logs); AUD-NG-161 (pruebas); T-UX-19 (WCAG); T-UX-20 (responsive); AUD-NG-036 (relación/identidad). No crear IDs duplicados.


## C1.199 — TAREA-F5-005: consola administrativa de admisiones

**Informe:** `AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-005.md`.  
**Código:** `dashboard-secretaria.html` SHA `fa0d8c23aace24a6acab2d4956398a7f5e1309b8`; `js/secretary.js` SHA `08a81266957b4c18cc25f8ba6749eac30a8f2c2c`; ACADEMIC `Code.gs` SHA `daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc`.

- `loadAdmissionRequestsList` (secretary.js 1-25) llama `getAdmissionRequests` sin token ni parámetros de página.
- `getAdmissionRequests` (Code.gs 1113-1159) soporta page/pageSize, pero sin page devuelve todos los registros y no aplica departamento.
- `filterAdmissionRequestsLocal` (58-137) filtra año/grado/estado/texto, no fecha ni requisitos pendientes.
- `validateContextualAccess` (465-523) exige scopeType+requestedValue en payload; el listado envía `{}` y las mutaciones tampoco incluyen ámbito. Reabrir TAREA-AD-03.
- `js/auth.js` (138-159) omite sessionToken de currentUser; `js/api.js` (47-50) solo añade requesterUserId/requesterRole. AUD-NG-001.
- `openAdmissionDetailModal` (137-246) crea transiciones solo por estado; Reabierta llama updateAdmissionStatus, no reopenAdmissionRequest. AUD-NG-234/TASK-514.
- `updateAdmissionStatus` (2014-2044) guarda justificación en observaciones y la incluye en notificación a familia; no es nota interna confidencial.
- `convertAdmissionToStudentAction` (277-296) muestra IDs en alert y recarga lista, sin navegar al expediente.
- `filterAdmissionRequestsLocal`, `openAdmissionDetailModal`, documentos, entrevistas y evaluaciones insertan datos en innerHTML; extender AUD-NG-235.
- Modal invoca documentos, entrevistas, evaluaciones, lista de espera, tutores, capacidad, notificaciones, audit trail y duplicados.
- `setupAdvancedTableFilters` (ui-common.js 2129) y `renderUIProgressSkeleton` (5147) existen, pero no tienen callsite en la consola.

**Tareas existentes:** AUD-NG-001 (token); TAREA-AD-03 (ABAC); AUD-NG-234/TASK-514 (transiciones/concurrencia); AUD-NG-235 (XSS); AUD-NG-145 (notas/PII); AUD-NG-006 (idempotencia); AUD-NG-161 (pruebas); T-UX-19 (accesibilidad); AUD-NG-233/TASK-513 (guardas de documentos/capacidad). No crear IDs nuevos.


## C1.200 — TAREA-F5-006: gestión documental de aspirantes antes de matrícula

**Informe:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F5-006.md.  
**HEAD auditado:** 5b2747201c2dd542b85cf84ec6786d4b9f6a0248.  
**Dictamen:** NO CUMPLE.  
**Fuente de requisitos:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676, líneas 1986-2021.

