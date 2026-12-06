# Plan Maestro IMA — Ciclo 4, parte activa 080
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 2, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Aislar el catálogo de formularios institucionales, sus versiones inmutables y las recepciones físicas por `InstitutionID`.

## Investigación comparativa
- AWS SaaS tenant isolation guidance recomienda derivar tenant de contexto confiable y verificarlo en cada acceso a recursos. https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html
- AWS identity/isolation guidance indica que el tenant context confiable fluye desde la identidad y se aplica a los recursos downstream. https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/identity-and-isolation.html

## Hallazgos
- `FormulariosInstitucionales` y `FormulariosInstitucionalesVersiones` no persistían tenant; las búsquedas por FormID/Version eran globales.
- `getInstitutionalForms` podía listar formularios publicados de otras instituciones.
- `saveInstitutionalForm` actualizaba formularios por FormID/código sin filtrar tenant.
- `registerPhysicalFormReception` resolvía formulario y solicitud física sin un tenant persistido en el registro/idempotency key.

## Implementación
Archivo: `backend/user-service/Code.gs`.
- `ensureInstitutionalFormMetadataSchema_` y `ensureInstitutionalFormVersionSchema_` agregan `InstitutionID`.
- `appendInstitutionalFormVersion_` escribe y deduplica por FormID + Version + InstitutionID.
- `getInstitutionalFormSnapshot_` exige tenant y filtra formulario/version por InstitutionID; filas legacy sin tenant quedan ocultas.
- `getInstitutionalForms` revalida sesión bajo lock, migra header y filtra por tenant; roles públicos solo ven formularios publicados de su institución.
- `saveInstitutionalForm` limita coincidencias al tenant y persiste InstitutionID en formulario y snapshot.
- `submitInstitutionalFormRequest` revalida identidad, rol, submitter y snapshot del formulario bajo lock; persiste InstitutionID y limita correcciones, recuperación de borradores y solicitudes al tenant.
- `findFormCorrectionRequest_`, `validateSubsanacionPermissions`, `submitFormCorrectionRevision` y `submitRequestEvidenceCorrection_` filtran InstitutionID, verifican ownership y revalidan sesión/tenant bajo lock.
- `resolveVerifiedRequestSubmitter_` devuelve el tenant verificado y reconoce roles familiares equivalentes; `findDraftSubmissionById_` filtra también por InstitutionID.
- `ensurePhysicalRequestMetadataSchema_` agrega InstitutionID; `registerPhysicalFormReception` prepara esquema bajo lock, filtra replay/request por tenant y persiste InstitutionID.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Catálogo tenant-scoped | Lista global de formularios | Filtro InstitutionID | Diff |
| Versiones inmutables | Snapshot global | VersionID incluye tenant | Diff |
| Guardado institucional | Match global por FormID/código | Match + write tenant | Diff |
| Recepción física | Idempotency y request sin tenant | InstitutionID en metadata y filtro | Diff |

## Verificación y límites
- PASS estático: filtros tenant en catálogo, snapshot, versión y recepción física.
- PASS estático: headers migran bajo lock; las columnas base se conservan y no se atribuyen filas legacy.
- BLOCKED: beta manual con dos instituciones, mismo FormID/Version, idempotency replay cruzado, migración legacy y rollback de adjuntos.
- NOT RUN: suites generales Node.js/CLI/GitHub Actions conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Siguiente tarea elegible
Auditar firmas digitales, adjuntos, evidencias y demás lectores/escritores de auditoría que requieran tenant y ownership. TASK-153 permanece EN EJECUCIÓN.
