# Plan Maestro IMA — Ciclo 4, parte activa 076
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Aislar las métricas de calibración de preguntas de QuizPro por institución, conservar el historial personal seguro y migrar el esquema de analytics sin alterar las columnas históricas.

## Investigación comparativa
- Kahoot! documenta que la precisión por pregunta se calcula con las respuestas de participantes del reporte de la sesión. https://support.kahoot.com/hc/en-us/articles/115016109728-How-to-find-endgame-reports-in-the-mobile-app
- Wayground documenta que la precisión de clase se calcula con intentos de estudiantes de esa clase y permite filtrar por escuelas, clases y subgrupos. https://help.wayground.com/support/solutions/articles/158000404051-understand-how-accuracy-is-measured-on-wayground
- Decisión IMA: la calibración por pregunta se limita al tenant institucional; las métricas de usuario se limitan al estudiante autenticado y su expediente verificado.

## Hallazgos
- `recordAnalytics` agregaba `globalLogs` por `questionId` sin filtrar institución, por lo que el promedio de tiempo de respuesta podía mezclar instituciones.
- `QuizProAnalytics` no almacenaba `InstitutionID`; las filas históricas no podían atribuirse con seguridad a un tenant para estadísticas globales.
- `mergeGuestData` persistía tenant, pero debía asegurar que el tenant no cambiara entre la validación inicial y cada escritura bajo lock.

## Implementación reconciliada
Archivo: `backend/user-service/Code.gs`.
- El header de `QuizProAnalytics` incluye `InstitutionID`; `ensureQuizProAnalyticsTenantSchema_` migra bajo lock el header legacy de 21 columnas a 22, valida el orden exacto y falla cerrado ante esquemas inesperados.
- `recordAnalytics` revalida identidad/rol bajo lock, exige `access.institutionId` coincidente con la institución configurada, limita `globalLogs` y `userLogs` a filas de ese tenant y escribe `InstitutionID` en nuevas filas.
- `getGameStats` limita el detalle de analytics a `studentUserId + InstitutionID`; los perfiles se leen por el usuario/expediente verificado.
- `mergeGuestData` revalida identidad/rol bajo lock, compara el tenant de acceso con el tenant inicial y el tenant configurado, comprueba que el expediente resuelto corresponde al actor y persiste `InstitutionID`. Los IDs de evento usan UUID.
- Las columnas históricas 0–20 permanecen intactas; la columna 21 se agrega al final.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Estadística de pregunta dentro de tenant | Agregado global por questionId | Filtro por InstitutionID | Diff focalizado |
| Historial propio | Filas sin tenant | Lectores individuales filtran tenant y userId | Revisión de ownership |
| Migración segura | Sheet legacy de 21 columnas | Header 22 idempotente bajo lock | Revisión helper |
| Escritura de invitado | Tenant podía cambiar entre validación y escritura | Revalidación tenant/actor bajo lock | Diff focalizado |

## Verificación y límites
- PASS estático: columnas 0–20 preservadas; tenant añadido en columna 21 (22.ª).
- PASS estático: agregación global por pregunta filtra tenant y excluye filas legacy sin institución.
- PASS estático: detalle de `getGameStats` y escrituras de analytics online/invitado filtran tenant y revalidan sesión bajo lock.
- BLOCKED: beta manual con dos instituciones que usan el mismo questionId, migración de hoja 21→22, analytics legacy, tenant cambiado durante lock y dos eventos simultáneos; no hay entorno Apps Script/Sheets disponible.
- NOT RUN: Node.js, CLI, suites automatizadas, E2E y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Implementación verificada en la rama
Archivo: `backend/user-service/Code.gs`. Commit funcional: `0f00ce642b5493ddc4b9dd09c38f5c0a60a49e02`.
- `Logros` agrega `InstitutionID` en la columna 10; `ensureLogrosTenantSchema_` valida/migra el encabezado bajo lock. `saveGameResult` revalida acción firmada bajo lock, comprueba tenant, evita duplicados por tenant y persiste la institución.
- `LearningProfile` agrega `InstitutionID` en la columna 11; `updateLearningProfile` usa llave compuesta tenant + usuario + asignatura + tema + nivel y rechaza duplicados.
- `GameLeaderboards` agrega `InstitutionID` en la columna 11; `updateLeaderboard` usa llave compuesta por tenant y valida que el usuario exista de forma única.
- `getGameStats`, `getGlobalTop` y `getLearningProfile` filtran por `InstitutionID` además de usuario/directorio autorizado. Las rutas alternativas del repo (frontend legacy, dashboard dinámico, task-service y academic-service) no consultan estas hojas directamente.
- `recordAnalytics` pasa el tenant a perfiles/leaderboards y `mergeGuestData` revalida tenant/actor bajo lock; los eventos usan UUID.
- Las columnas históricas se conservan y los registros legacy sin tenant quedan excluidos de lecturas multiinstitucionales; no se inventa backfill.

## Verificación y límites
- PASS estático: esquema, filtros tenant, ownership y rutas alternativas revisados.
- BLOCKED: beta manual con dos instituciones, migración de hojas legacy, student/guardian/teacher, IDs duplicados y escrituras simultáneas.
- NOT RUN: Node.js, CLI, suites automatizadas, E2E y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Siguiente tarea elegible
Endurecer handlers USER que aún consumen marcadores internos directamente, priorizando `reviewAbsenceJustification`, `saveInstitutionalForm` y `registerPhysicalFormReception`, con identidad firmada y revalidación bajo lock. TASK-153 permanece EN EJECUCIÓN.


## Continuidad: handlers directos de formularios y justificaciones
**Commit funcional:** 15523bc3c62172e5b32fb3596e96bf95852b6672 (2026-12-06).  
**Archivo:** `backend/user-service/Code.gs`.
- `reviewAbsenceJustification` obtiene contexto firmado y revalida actor/rol/permiso bajo lock; el ownership del expediente se comprueba en el bloque crítico.
- `saveInstitutionalForm` exige permiso firmado y scope institucional completo, revalida bajo lock y conserva/restaura la fila original si falla una escritura; las versiones snapshot se compensan ante error.
- `registerPhysicalFormReception` exige contexto firmado en entrada y bajo lock; vuelve a comprobar formulario/version, estudiante, scope y permiso de subida antes de persistir anexos.
- PASS estático: los tres handlers tienen autenticación en entrada y revalidación bajo lock; no leen marcadores internos antes del helper. `saveInstitutionalForm` conserva campos no mapeados y restaura snapshot/fila ante fallo.
- BLOCKED: beta manual para sesión revocada durante lock, roles Secretaría/Director/Administrador, scope de estudiante, idempotencia, replay, versiones de formulario y rollback de anexos. No se ejecutaron suites automatizadas conforme a NDASC 1.12 §2.3.

## Siguiente tarea elegible
Revisar los handlers de workflow y autorizaciones que aún leen marcadores internos directamente: `processWorkflowDecision`, `recordWorkflowDecisionCorrection`, `respondToAuthorizationRequest` y `getWorkflowHistory`. TASK-153 permanece EN EJECUCIÓN.
