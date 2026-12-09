# Plan Maestro IMA — Ciclo 4, parte activa 122

**Tarea:** TASK-688 · **Prioridad:** P1 · **Hallazgo:** AUD-NG-359 (ALTO).  
**Fuente original:** `Auditoría/AUD-NG-393_ADENDA_9_IDS_C3.075.md`, snapshot de `pendientes/Dirección/Pendientes.md`.  
**Fecha:** 2026-12-08 · **Norma:** NDASC 1.12 · **Estado:** implementación en rama; beta manual pendiente.  
**Commit funcional:** `59e47b4d67a9913873977740ad174b99e039a699`.

## Requisito original preservado
- Eliminar referencias a handlers inexistentes y evitar escrituras confirmadas con respuesta de error sin correlación.
- Alcance: `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/task-service/Code.gs`.
- Acciones: purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport, generateAcademicArchiveZip; atomicidad/reanudación de manageAccountState y su evento.
- Aceptación: dispatcher/handler/permiso coherentes; persistencia y recuperación del evento; fallos previos/posteriores a la escritura correlacionados.

## Investigación comparativa aplicada
- **AWS Transactional Outbox:** resuelve el problema de doble escritura entre estado y evento; los consumidores deben ser idempotentes porque pueden repetirse mensajes. https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
- **Google Cloud Pub/Sub:** retry policy con redelivery y dead-letter topic; los intentos son aproximados y se deben observar mensajes no reconocidos. https://docs.cloud.google.com/pubsub/docs/subscription-retry-policy ; https://docs.cloud.google.com/pubsub/docs/dead-letter-topics
- **Amazon SQS:** DLQ, maxReceiveCount, redrive y análisis de mensajes no procesados. https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
- **Comunidad (Reddit r/Backend, julio 2026):** un hilo de diseño propone Outbox→Scheduler→SQS→Workers para idempotencia/auditoría; un comentario advierte que el diseño debe partir del problema de negocio y no de elegir arquitectura primero. Un hilo pequeño y anecdótico, no consenso. https://www.reddit.com/r/Backend/comments/1v86f66/feedback_on_event_dispatch_system_design/
- **Decisión IMA:** conservar outbox en Sheets/LockService, coherente con el almacenamiento actual y volumen institucional; incorporar estados durables, eventId, correlación, reintentos acotados e idempotencia. No introducir Pub/Sub/SQS sin requisito de throughput/infraestructura que lo justifique.

## Hallazgos y correcciones
1. Los tres dispatchers contienen handlers para todas las rutas directas inspeccionadas: USER 245, ACADEMIC 273, TASK 48; cero casos sin función declarada.
2. `purgeSecurityCaches` existe con dispatcher/handler en USER, ACADEMIC y TASK.
3. USER tiene `dispatchSecurityEvent`, `processSecurityEventQueue` y `getSecurityEventsQueue`, todos con función, dispatcher, permiso y persistencia en `ColaEventosSeguridad`.
4. `generateInstitutionalReport` USER es un guard de compatibilidad que devuelve `REPORT_SOURCE_SERVICE_REQUIRED` y dirige al servicio propietario; no genera ni simula un reporte. La UI ya usa acciones de ACADEMIC/ACCOUNTING. Se retiró el permiso fantasma de ACADEMIC, que no tenía dispatcher/handler.
5. `generateAcademicArchiveZip` solo figuraba en el catálogo de permisos TASK; no había handler, dispatcher ni consumidor activo. Se retiró del catálogo para que no se puedan conceder permisos a una acción inexistente.
6. Los controles explícitos de `processSecurityEventQueue` y `getSecurityEventsQueue` mencionaban Desarrollador/Dirección, pero ROLE_PERMISSIONS solo autoriza Administrador/Director. Se alineó el guard a Administrador/Director (fail-closed, sin ampliar permisos).

## Atomicidad y reanudación de manageAccountState
- `prepareSecurityEventLocked_` valida tipo y esquema, crea EventId único, persiste estado PREPARED y hace flush antes de modificar Usuarios.
- Bajo LockService, `manageAccountState` valida actor/ámbito/transición, prepara outbox, avanza revisión, actualiza estado, hace flush, incrementa versión, invalida caché y activa PENDING.
- Si el error ocurre antes de confirmar la escritura de cuenta, intenta cancelar el evento PREPARED y no reporta éxito.
- Si el estado ya fue aplicado y el resultado final no se puede confirmar, devuelve `ACCOUNT_STATE_RESULT_UNKNOWN` con `eventId`, `correlationId` y `RECONCILIATION_REQUIRED`; no devuelve un error ambiguo sin correlación.
- `processSecurityEventQueue` reconcilia PREPARED contra el estado autoritativo de Usuarios; reclama eventos bajo lock como PROCESSING; ejecuta purgas idempotentes USER/ACADEMIC/TASK; marca PROCESSED o FAILED; recupera PROCESSING obsoleto tras 10 minutos y limita intentos a 3.
- `getSecurityEventsQueue` expone estado, intentos, timestamps y error a roles autorizados.
- El evento puede quedar PENDING/RECONCILIATION_REQUIRED hasta que un Administrador/Director procese la cola; no se declara entrega automática ni trigger de cola instalado.

## Cambios de código
- `backend/user-service/Code.gs`: retirada de acciones fantasma en catálogo ACADEMIC/TASK y alineación de roles explícitos de worker/consulta.
- `tests/contracts/security-dispatcher-outbox-integrity.contract.test.js`: contrato estático con 11 pruebas para dispatcher→handler, permisos, estados, fallos antes/después de persistencia, correlación y catálogo.
- `backend/academic-service/Code.gs` y `backend/task-service/Code.gs`: auditados sin cambios; handlers purge presentes.

## Mapa requisito → evidencia
| Requisito | Evidencia estática |
|---|---|
| No dispatcher llama handler inexistente | 566 rutas directas USER/ACADEMIC/TASK; 0 faltantes |
| Permisos y handlers de seguridad | ROLE_PERMISSIONS + dispatcher + función |
| Acciones no implementadas retiradas | generateAcademicArchiveZip fuera de TASK; generateInstitutionalReport fuera de ACADEMIC |
| Outbox persistente | ColaEventosSeguridad, PREPARED/PENDING/PROCESSING/PROCESSED/FAILED/CANCELLED |
| Fallo antes de persistir | rama cancelSecurityEventLocked_ cuando accountWriteApplied=false |
| Fallo después de persistir | ACCOUNT_STATE_RESULT_UNKNOWN + eventId/correlationId |
| Reanudación | reconciliación PREPARED, stale PROCESSING 10m, máximo 3 intentos |

## Verificación y límites
- PASS (inspección estática): 566 casos directos, cero handlers ausentes.
- PASS (inspección estática): catálogo ACADEMIC/TASK depurado; guard USER explícito; permisos de cola alineados.
- PASS (inspección estática): outbox PREPARED precede la escritura de cuenta; las ramas pre/post persistencia están correlacionadas.
- PASS (contrato fuente añadido): 11 casos; no ejecutados.
- NOT RUN: Node.js/CLI y GitHub Actions, conforme NDASC 1.12 §2.3.
- BLOCKED: beta en Apps Script/Sheets con URLs ACADEMIC/TASK configuradas, roles sintéticos y fallos inducidos en escrituras/servicios.
- No se declara aceptación funcional hasta ejecutar BETA-688-01..09 en el deployment aislado.

## Continuidad
TASK-688 queda implementada en código; beta manual pendiente. Continuar con la siguiente tarea técnica independiente elegible del backlog; no bloquear por actividades documentales ni por beta externa cuando no sea dependencia explícita.
