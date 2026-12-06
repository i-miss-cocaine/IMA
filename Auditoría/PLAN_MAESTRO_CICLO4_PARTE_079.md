# Plan Maestro IMA — Ciclo 4, parte activa 079
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 2, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Cerrar la autorización multi-tenant y la integridad de lectura/escritura de workflows y solicitudes de autorización.

## Investigación comparativa
- AWS SaaS tenant isolation guidance recomienda derivar tenant de contexto confiable y verificarlo en cada acceso: https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html
- Microsoft multitenant identity guidance recomienda contexto explícito de tenant para autorización y partición de datos: https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/identity

## Implementación
- `processWorkflowDecision`, `recordWorkflowDecisionCorrection`, `respondToAuthorizationRequest` y `getWorkflowHistory` usan identidad firmada y revalidación bajo lock; las operaciones resuelven ownership de la solicitud y permisos documentales.
- Se encapsuló la verificación de cadena en `_verifyWorkflowDecisionAuditChain_`; el endpoint público `verifyWorkflowDecisionAuditChain` autentica y limita las lecturas por solicitud/ámbito institucional.
- `SolicitudesAutorizacion` incorpora `InstitutionID`; submit persiste tenant, get/respond filtran por tenant y revalidan sesión.
- Se completó el reconocimiento de roles familiares en la resolución de expedientes y guardian links: Padre, Madre, Tutor, Responsable, ResponsableFamiliar y PadreTutor.
- Los lectores get/respond migran el header legacy bajo lock mediante `ensureAuthorizationRequestTenantSchema_`.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Identidad firmada | Marcadores internos en workflow | Contexto firmado y revalidación | Diff |
| Tenant | Solicitudes sin InstitutionID | Columna y filtros por institución | Diff |
| Corrección | Corrección sin scope de solicitud | Ownership + permiso documental | Diff |
| Integridad | Verificador público sin scope | Wrapper autenticado y helper interno | Diff |

## Verificación y límites
- PASS estático: revisión de guards, tenant, guardian-link, lock y cadena.
- BLOCKED: beta manual con tenants, roles familiares, revocación durante lock y cadena alterada.
- NOT RUN: suites generales Node.js/CLI/GitHub Actions conforme a NDASC 1.12 §2.3.
- TASK-153 permanece EN EJECUCIÓN.

## Siguiente tarea elegible
Auditar firmas digitales, adjuntos y demás lectores/escritores de auditoría con tenant y ownership. TASK-153 permanece EN EJECUCIÓN.
