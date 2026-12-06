# Plan Maestro IMA — Ciclo 4, parte activa 070
**Tarea matriz:** C4-002 / TASK-153 · Criterios 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Continuar el cotejo de los lectores USER que consumen directorios y recursos estudiantiles, preservando la separación entre ownership estudiantil, laboral y directorios mixtos. Registrar además la corrección de unicidad global de solicitudes de admisión detectada al revisar los consumidores familiares.

## Hallazgos y cambios

### A. Endpoints USER y contexto de identidad firmado
Archivo: `backend/user-service/Code.gs`.

- Se añadió `getSignedUserRequestContext_`: clona el payload, elimina marcadores internos de identidad/ruta/delegación y reconstruye actor/rol desde el token firmado. Si el payload original trae `_verifiedUserId` o `_verifiedRole`, exige coincidencia.
- Se añadió `getVerifiedUserActionContext_` para acciones incluidas en la matriz estática; conserva `validateRolePermission` como gate específico.
- Se aplicó a `getStudents`, `getStudentsByGradoSeccion` y `getUserInfo`. Los endpoints dinámicos `getGlobalTop`, `getFamilyConsolidatedSummary` y `searchGlobalOmnibox` reconstruyen igualmente la identidad firmada y conservan su permiso dinámico existente.
- `getScopedActiveStudentRows_` exige que el UID aparezca exactamente una vez en `Usuarios`, que el rol sea `Estudiante` o `Alumno`, que el estado esté en la lista activa (`Activa`, `Activo`, `ACTIVE`) y que el UID pertenezca a `studentUserIds`.
- El ranking consume el mismo conjunto de estudiantes activos y únicos antes de agregar logs.
- `getUserInfo`, omnibox y mensajería conservan el mapa mixto `userIds`; los lectores académicos mantienen `studentUserIds`.
- `getAuthorizedUserStudentIds_` reenvía cualquiera de los campos de credencial admitidos (`sessionToken`, `authToken`, `token`) al lector familiar, sin reenviar marcadores internos como autoridad.

### B. Unicidad global de SolicitudID en aspirantes
Archivo: `backend/user-service/Code.gs`.

- `getGuardianApplicants` cuenta `SolicitudID` sobre toda la hoja `SolicitudesAdmision`, antes de filtrar por email de contacto.
- Cada solicitud asociada al email exacto del tutor debe tener ID no vacío y único globalmente; una colisión con otra fila/email produce `GUARDIAN_ADMISSION_OWNERSHIP_AMBIGUOUS`.
- Se conserva el contrato de salida y la coincidencia exacta de email; no se cambian productores ni esquema.

## Mapa requisito → cambio → evidencia
| Requisito | Cambio | Evidencia |
|---|---|---|
| No confiar en marcadores internos de cliente | Revalidación de token firmado en endpoints USER | Commit `a203ee186cf0439f56e23ef0d5db72fdbb018d12` |
| Permiso específico en listados estáticos | `validateRolePermission` dentro de contexto autenticado | Diff del commit |
| UID estudiantil inequívoco | Conteo global de `UserID` en `Usuarios` y filtro activo | Diff del commit |
| Separación estudiante/laboral | Consumidores académicos usan `studentUserIds`; mixtos conservan `userIds` | P24/P25 + diff |
| SolicitudID inequívoco para tutor | Conteo global antes de filtrar solicitudes por email | Commit `5fc1b6f95168c45c1c7e49e4ba158536656d1369` |

## Revisión de regresión y lógica
- Las acciones con matriz estática siguen usando su autorización original; los endpoints de permiso dinámico conservan `getDynamicPermissionsForRole`.
- Los handlers que revalidan identidad preservan el token de sesión para sus llamadas internas.
- El listado estudiantil no mezcla expedientes laborales y excluye UID duplicados o cuentas no activas.
- Los consumidores mixtos no se restringen indebidamente a estudiantes.
- La consulta de aspirantes sigue asociando solicitudes por igualdad exacta de email y ahora detecta colisiones de ID incluso fuera del conjunto de filas del tutor.
- No se modifican productores, columnas de hojas ni contratos de respuesta.

## Escenarios de verificación definidos
| Escenario | Resultado esperado |
|---|---|
| Payload con `__identityVerified=true` y sin token | Denegación |
| Token firmado A con `_verifiedUserId` o rol de B | Denegación |
| Usuario sin permiso de acción | Denegación |
| UID repetido en `Usuarios` | Excluido de listados y ranking |
| Cuenta inactiva o sin estado reconocido | Excluida de listados y ranking |
| Expediente laboral DEP-A y estudiantil DEP-B | El listado académico DEP-A no incluye al usuario por su expediente laboral |
| Directorio mixto institucional | Conserva perfiles de estudiantes y empleados autorizados |
| Solicitud del tutor con ID duplicado bajo otro email | Error de ownership ambiguo |
| Solicitudes del tutor con email exacto e IDs únicos globalmente | Respuesta normal, contrato sin cambios |

## Extensión C — signed action context en lectores USER globales
Se extendió `getVerifiedUserActionContext_` a lectores sensibles que todavía leían directamente marcadores internos:
- `getStudentGuardianConsolidatedList`, `getGuardianApplicants`, `getAdmissionNotificationLogs`, `getStudentProcedureNotificationLogs`, `getUserInstitutionalAffiliations`.
- `getServiceHealthReport`, `getOperationalCapacityMetrics`, `getSecurityAndComplianceDashboardData`, `getSecurityDelegations`, `getNotificationAuditLogs`, `getAuditReport`, `getPaginatedAuditLogReport`.
- `getUserNotifications`, `getUnifiedNotifications`, `getUserRoleMemberships`, `getStudentAbsenceJustifications` y `getSaceStudentIdentityDirectory_`.
Cada acción reconstruye identidad desde token firmado y ejecuta su permiso específico. Las lecturas globales mantienen además su ámbito institucional; los lectores de expediente conservan ownership y filtros de módulo.

### Revalidación de tutores en justificantes de ausencia
`getSignedUserRequestContext_` elimina el marcador contextual de tutor para impedir su falsificación. `getStudentAbsenceJustifications` ya no depende de ese marcador: delega la comprobación de cada vínculo a `getAdministrativeRequests`, que resuelve las relaciones firmadas; después conserva el filtro del estudiante seleccionado si fue enviado.

Commits funcionales adicionales:
- `ae85186ab6f8b91e1cc1b68622a549f1bd089df2` — lectores USER globales y guardianes.
- `4345bbd38aa9bfbb2d0e886a2f0767fb05d8b255` — dashboard, delegaciones y reportes de auditoría.
- `c152583d88258f9912546507da8d5f4fb95d16ac` — notificaciones, membresías y SACE.
- `083bf227225ade263b795accbd7b9c4e9f9d362b`, `3f03c469448df65d6cfb09e3f94b14ba89a219f9` — justificantes de ausencia y filtro de hijo seleccionado.

## Verificación y límites
- Revisión manual de los diffs, de los consumidores de `getDepartmentScopedUserIds_` y de las matrices/validadores de permiso: realizada; no equivale a PASS funcional.
- **BLOCKED:** pruebas beta con sesiones firmadas, UID duplicados, ownership cruzado, cuentas inactivas y emails/solicitudes duplicadas no disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de criterios.

## Estado
C4-002 / TASK-153 permanece EN EJECUCIÓN. Los lectores revisados quedan endurecidos estáticamente; siguen pendientes el cotejo final de los restantes endpoints USER/router y la validación manual beta.