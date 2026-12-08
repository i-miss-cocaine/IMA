# Plan Maestro IMA — Ciclo 4, parte activa 116
**Tarea:** TASK-688 · **Tarea matriz:** C4-003 (reconciliación de tareas) · **Prioridad:** P1 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Identidad y procedencia
- **ID canónico:** TASK-688.
- **Área/módulo:** Dirección / USER / ACADEMIC / TASK / seguridad y dispatchers.
- **Fuente original:** `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`, bloque TASK-688, derivado de AUD-NG-359 / auditoría TASK-638.
- **Estado al ingreso:** Pendiente; hallazgo ALTO/P1.
- **Objetivo original:** eliminar referencias a funciones inexistentes y evitar escrituras con respuesta de error ambigua.

## Requisitos originales preservados
1. Resolver o retirar de forma explícita `purgeSecurityCaches`, `dispatchSecurityEvent`, `processSecurityEventQueue`, `getSecurityEventsQueue`, `generateInstitutionalReport` y `generateAcademicArchiveZip`.
2. Hacer atómica o reanudable la actualización de `manageAccountState` y su evento de seguridad.
3. Ningún `case` debe invocar un handler ausente.
4. Cada handler conservado debe tener autorización y persistencia definidas.
5. Un error no debe dejar una escritura confirmada con respuesta fallida sin correlación.
6. Las verificaciones deben cubrir fallos antes y después de persistir.

## Investigación comparativa aplicada
Fecha de consulta: 2026-12-07.
- AWS Prescriptive Guidance, Transactional outbox pattern: el cambio de negocio y el evento deben persistirse de forma coordinada; los consumidores deben tolerar duplicados y procesar idempotentemente. https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
- Google Apps Script LockService: ScriptLock impide ejecución concurrente de secciones críticas compartidas; se adquiere mediante tryLock/waitLock y debe liberarse cuando termina la sección crítica. https://developers.google.com/apps-script/reference/lock/lock-service
- Google Apps Script CacheService: los datos de caché no están garantizados hasta su expiración y las lecturas pueden devolver null; no debe tratarse como registro durable de revocación. https://developers.google.com/apps-script/reference/cache/cache-service
- Decisión IMA: outbox durable en Sheets, estados PREPARED/PENDING/PROCESSING/PROCESSED/FAILED/CANCELLED, reclamación bajo ScriptLock y llamadas interservicio fuera del lock; marcadores de revocación se mantienen en caché en cada servicio.

## Auditoría integrada única
- La cola durable y los handlers de seguridad fueron agregados en commits posteriores a P77, pero aún no estaban registrados en el Plan Maestro/checkpoint.
- `manageAccountState` necesitaba correlacionar la escritura de estado con un evento durable y evitar respuestas de fallo ambiguas tras confirmar el cambio.
- La propagación de eventos invoca purga en USER, ACADEMIC y TASK. Los tres helpers eliminaban `revoked_session_<id>` al recibir `SESSION_REVOKED`, borrando precisamente el marcador que los validadores de sesión consultan para rechazar tokens revocados.
- `getSecurityEventsQueue` inicializaba/validaba la hoja fuera de ScriptLock; si la hoja no existía, dos lecturas concurrentes podían competir por su creación/esquema.
- La ruta heredada `generateInstitutionalReport` no genera datos ficticios ni lee directamente hojas de dominios ajenos: responde explícitamente `REPORT_SOURCE_SERVICE_REQUIRED` y remite al servicio propietario.
- `generateAcademicArchiveZip` no tiene handler ni caso activo en el dispatcher ACADEMIC/TASK; su ruta fue retirada, sin confundirla con el backup versionado del servicio TASK.
- Los handlers `purgeSecurityCaches`, `dispatchSecurityEvent`, `processSecurityEventQueue` y `getSecurityEventsQueue` están definidos y conectados a dispatchers; los servicios ACADEMIC/TASK conservan sus validaciones de rol en la entrada doPost.

## Implementación registrada
Archivos funcionales:
- `backend/user-service/Code.gs`
- `backend/academic-service/Code.gs`
- `backend/task-service/Code.gs`

Cambios ya incorporados en los commits funcionales posteriores a P77:
- Cola durable `ColaEventosSeguridad` con esquema validado, ID único de evento y persistencia de PREPARED antes de modificar el estado de cuenta.
- `manageAccountState` valida actor/rol y scope, valida transiciones, escribe el estado bajo ScriptLock, incrementa la versión de seguridad y activa el evento. Si la escritura ya quedó confirmada, devuelve éxito con el eventId y estado `RECONCILIATION_REQUIRED` cuando la activación/auditoría secundaria falla; no devuelve un error engañoso que sugiera rollback.
- `dispatchSecurityEvent` persiste/activa eventos bajo lock; `processSecurityEventQueue` reclama por EventId, marca PROCESSING, libera el lock durante la purga interservicio y vuelve a adquirirlo para finalizar. Eventos PROCESSING abandonados pueden recuperarse tras el umbral temporal implementado; los fallos quedan registrados y limitados por intentos.
- `purgeSecurityCaches` propaga invalidación local, ACADEMIC y TASK; los handlers mantienen autorización de entrada.
- `getSecurityEventsQueue` valida rol y scope institucional.
- Las rutas heredadas de generación de informes/archivos que no tienen implementación propietaria se bloquean o retiran en vez de simular éxito.
- Corrección adicional de esta iteración: USER, ACADEMIC y TASK ahora preservan `revoked_session_<id>` cuando el evento es `SESSION_REVOKED`, escribiendo el marcador `REVOKED` por 21,600 segundos; ya no lo eliminan durante la propagación.
- Corrección adicional: `getSecurityEventsQueue` inicializa el esquema y captura la lectura de filas dentro de una sección ScriptLock breve; el lock se libera antes de transformar la respuesta.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Handlers existentes | Rutas referenciadas/ausentes o heredadas inseguras | Handlers de seguridad implementados; rutas de informe/archivo bloqueadas o retiradas | Commits 1fdface3, a10dd144 y lectura de dispatchers/definiciones |
| Persistencia correlacionada | Cambio de estado y evento podían divergir | Outbox PREPARED + cambio de cuenta + evento correlacionado/reconciliable | Diff de 1fdface3 y commits posteriores |
| Propagación de revocación | Purga borraba marcador de sesión revocada | USER/ACADEMIC/TASK escriben marcador de revocación | Commits ceb01298, df5ba974 y 9aaaf8d |
| Inicialización concurrente | Getter creaba/validaba hoja sin lock | Lock breve alrededor de ensure + snapshot de filas | Commit 41606f9 |
| Sintaxis | Cambios en tres Code.gs | Parser V8 `new Function` sobre cada archivo completo | Ejecución de esta iteración: PASS en los tres archivos |

## Verificación y límites
- PASS: parser V8 sobre el archivo completo USER (24,675 líneas), ACADEMIC (25,392 líneas) y TASK (3,662 líneas).
- PASS estático: no quedan llamadas `cache.remove("revoked_session_"` en los tres servicios; USER conserva el escritor de marcador y ACADEMIC/TASK incorporan el suyo.
- PASS estático: handlers/dispatchers de cola presentes; generación heredada de informes devuelve error explícito de servicio propietario y archivo académico ZIP no conserva ruta activa.
- PASS estático: diff focalizado de los cuatro commits correctivos de esta iteración limitado a los tres servicios.
- NOT RUN: Node.js CLI, suites automatizadas, E2E y GitHub Actions. NDASC 1.12 §2.3 prohíbe suites generales rutinarias; no se ejecutó una prueba automatizada puntual porque el defecto identificado se corrigió con revisión estática directa.
- BLOCKED: beta manual Apps Script/Sheets/CacheService/UrlFetch para revocación real, concurrencia de dos workers, fallo antes/después de persistencia, caída de proceso en PROCESSING, y propagación USER→ACADEMIC→TASK; requiere despliegue y credenciales.
- No se declara PASS funcional ni cierre de TASK-688 hasta completar escenarios beta.

## Escenarios beta pendientes
1. Revocar sesión: comprobar que USER, ACADEMIC y TASK contienen el marcador `revoked_session_<id>` y rechazan el mismo token.
2. Purga genérica sin evento de revocación: comprobar que no borra marcadores de revocación existentes.
3. Dos workers reclaman el mismo EventId: solo uno debe obtener PROCESSING.
4. Worker interrumpido en PROCESSING: reconciliación posterior recupera el evento sin perder el EventId ni sobrescribir un estado terminal.
5. Fallo antes de persistir el cambio de cuenta: no se confirma el cambio ni se publica evento activo.
6. Fallo después de persistir el cambio de cuenta: respuesta correlacionada de éxito y evento PREPARED/RECONCILIATION_REQUIRED recuperable.
7. Hoja ausente y dos lecturas simultáneas: se crea un único esquema válido.
8. Rol/scope no autorizado: dispatch, procesamiento y lectura de cola se deniegan.
9. Ruta heredada de informe: no devuelve datos ni éxito ficticio; requiere el servicio propietario.
10. Acción generateAcademicArchiveZip: dispatcher no la ofrece y no existe handler activo.

## Continuidad
- TASK-688: implementación registrada en rama; aceptación beta pendiente.
- C4-003 continúa EN EJECUCIÓN; no se declara reconciliación global ni retiro de fuentes.
- Siguiente unidad elegible: TASK-685 (P1), protección de consultas/operaciones de evaluación por estudiante; verificar primero cobertura/duplicidad y sus requisitos originales en el Plan Maestro y auditorías fuente.
