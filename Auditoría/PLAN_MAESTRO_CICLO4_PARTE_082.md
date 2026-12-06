# Plan Maestro IMA — Ciclo 4, parte activa 082
**Tarea matriz:** C4-002 / TASK-153 · **Criterios relacionados:** 1, 2, 3 y 5 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Evitar carreras al inicializar/migrar esquemas de solicitudes y evidencias documentales desde endpoints de lectura. El bloqueo debe cubrir únicamente la mutación de encabezados y la captura consistente de filas; debe liberarse antes de comprobaciones costosas o accesos a Drive.

## Investigación comparativa
- Google Apps Script Lock Service: https://developers.google.com/apps-script/reference/lock/ — los locks serializan secciones críticas; la documentación recomienda confirmar cambios de SpreadsheetApp con flush antes de liberar el lock.
- AWS SaaS Architecture Fundamentals, Tenant Isolation: https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/tenant-isolation.html — los filtros tenant deben aplicarse a cada recurso compartido, además de autenticar y autorizar al actor.

## Auditoría integrada única
1. ensureRequestAttachmentIntegritySchema_ puede añadir encabezados y crear la fila base; getAdministrativeRequests y getAdministrativeRequestAttachment lo invocaban desde rutas de lectura sin lock.
2. getAdministrativeRequestAttachment también invocaba ensureEvidenceDocumentSchema_ sin lock al resolver un evidenciaId; el helper puede crear la hoja o añadir encabezados.
3. Las operaciones de escritura/revisión que reutilizan los helpers ya cuentan con secciones críticas en sus flujos principales; no se añadió un lock global dentro de los helpers porque produciría riesgo de reentrada/deadlock en callers que ya poseen ScriptLock.
4. La lectura de datos debe capturarse dentro de la misma sección crítica que asegura el esquema, pero los filtros, permisos, hashing y accesos Drive deben ejecutarse fuera del lock.

## Implementación
Archivo: backend/user-service/Code.gs.
- getAdministrativeRequests: adquiere ScriptLock para asegurar el esquema de SolicitudesTramites y capturar allData; libera el lock antes de filtrar filas y calcular permisos por recurso.
- getAdministrativeRequestAttachment: asegura el esquema y captura las filas de SolicitudesTramites bajo ScriptLock; libera el lock antes de validar ownership, permisos y acceder a Drive.
- La lectura opcional de EvidenciasDocumentales asegura el esquema y captura filas bajo un segundo lock breve; verifica InstitutionID y la relación EvidenciaID + SolicitudID + InstitutionID después de liberar el lock.
- SpreadsheetApp.flush() se ejecuta antes de liberar los locks que pueden haber escrito encabezados.
- Los errores de bloqueo/esquema fallan cerrados sin exponer si el recurso existe.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Esquema consistente bajo concurrencia | Dos lecturas podían añadir encabezados simultáneamente | Lock breve alrededor de ensure + snapshot en getAdministrativeRequests | Diff del commit 25289ecb756147aa16a5475d2f4fb936a7d09aca |
| Lectura de adjuntos sin carrera de esquema | ensureRequestAttachmentIntegritySchema_ sin lock | Lock breve alrededor de ensure + snapshot | Diff del mismo commit |
| Lectura de evidencia tenant-scoped | ensureEvidenceDocumentSchema_ sin lock | Lock breve alrededor de ensure + snapshot y filtro tenant | Diff del mismo commit |
| Evitar lock prolongado | Hash/Drive/permisos son operaciones fuera de sección crítica | Liberación antes de permisos detallados y Drive | Inspección estática del diff |

## Verificación y límites
- PASS estático: las tres inicializaciones/lecturas afectadas adquieren ScriptLock y liberan en finally.
- PASS estático: flush precede a releaseLock en secciones que pueden modificar encabezados.
- PASS estático: el lock no abarca hashing, validación binaria, permisos por fila ni llamadas Drive.
- PASS estático: se preservan filtros InstitutionID y relación EvidenciaID + SolicitudID + InstitutionID.
- PASS estático: el diff contiene únicamente inserciones localizadas en los dos endpoints de lectura y el lookup de evidencia.
- BLOCKED: beta manual con lecturas concurrentes en primera inicialización, dos instituciones, encabezados incompletos/duplicados, descarga de adjunto y verificación de evidencia.
- NOT RUN: Node.js CLI, suites automatizadas, E2E y GitHub Actions, conforme a NDASC 1.12 §2.3; no se declara ejecución local ni CI.
- TASK-153 permanece EN EJECUCIÓN; no se declara cierre funcional.

## Siguiente tarea elegible
Completar el cotejo de los lectores/escritores restantes de evidencias y adjuntos, en especial los helpers de snapshot, rollback, decisión y corrección, verificando que cada caller use el lock requerido sin reentradas y que no haya accesos cruzados por InstitutionID.
