# Plan Maestro IMA — Ciclo 4, parte activa 067
**Tarea matriz:** C4-002 / TASK-153 · Criterios 3 y 6 (adscripciones y logs de trámites) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — permisos explícitos en historial de adscripciones y logs de procedimientos estudiantiles

### Hallazgos confirmados
1. `getUserInstitutionalAffiliations` usaba los nombres Administrador/Director/RecursosHumanos para decidir si podía consultar el historial de otra persona. La función no exigía su permiso dinámico propio; el rol nominal era la condición del acceso ampliado.
2. `getStudentProcedureNotificationLogs` leía `_verifiedRole` directamente y habilitaba el acceso institucional global por los nombres Administrador/Desarrollador. Además, al filtrar por expediente/solicitud podía devolver notificaciones de otras categorías, no solo las notificaciones de estado del flujo de trámites.

### Evidencia del productor
`dispatchWorkflowStatusNotification_` crea las notificaciones de procedimiento con `categoria="Administrativa"` y clave `WORKFLOW|<SolicitudID>|<DecisionID>|<Estado>|<UserID>`. El lector ahora usa esa estructura real.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- `getUserInstitutionalAffiliations` exige identidad y permiso dinámico `getUserInstitutionalAffiliations`.
- La consulta sin `userId` o con el propio UID devuelve solo el historial del actor. Consultar otro UID exige ámbito institucional/departamental válido; cada fila se filtra por departamento permitido. Ya no se usa el nombre del rol para conceder consulta de terceros.
- `getStudentProcedureNotificationLogs` obtiene el rol con `getUserVerifiedRole` y exige autorización `validateRolePermission` para la acción.
- El acceso institucional global requiere ámbito institucional vigente; sin él, se exige ownership del expediente. Estudiantes y tutores conservan las validaciones de identidad/relación contextual.
- La búsqueda de logs resuelve el expediente y su UserID, valida la unicidad de las solicitudes asociadas y solo devuelve categoría `Administrativa` con clave `WORKFLOW|` y el ID de solicitud autorizado. No mezcla notificaciones de otros módulos.
- Si una solicitud o relación es ambigua, la consulta falla cerrada.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Historial de terceros por permiso | Rol nominal habilitaba target arbitrario | Permiso dinámico + scope para target ajeno | Commit `52cc30cc305ee1152a4cb72fc7ecdec932f7bb72` |
| Historial propio disponible | La rama self no debe depender de scope institucional | UID propio por defecto, permiso de acción | Diff del commit |
| Logs de procedimiento con rol verificado | _verifiedRole leído directamente | getUserVerifiedRole + validateRolePermission | Commit `52cc30cc...` |
| Logs solo de trámites | Filtrado por expediente/ID sin categoría | Categoría Administrativa + prefijo WORKFLOW + requestId | Commit `bcf74b382907f05eb938b1021f4c94cca4b60da9` |
| No mezclar módulos | Posible coincidencia por destinatario/ID | Se exige clave WORKFLOW y solicitud perteneciente al expediente | Diff del commit |

### Extensión — cuenta única del titular del historial
`getUserInstitutionalAffiliations` ahora verifica que el UID objetivo exista exactamente una vez en `Usuarios` antes de consultar `HistorialAdscripciones`. Si la cuenta falta o está duplicada, falla cerrado (`USER_NOT_FOUND` / `USER_ACCOUNT_AMBIGUOUS`).

Commit funcional adicional: `a70efbbf9ff12c39b46093d8bc16207fd878ec30`.

### Extensión — unicidad global de solicitudes de trámite
La resolución de IDs de `SolicitudesTramites` ahora cuenta cada `SolicitudID` en toda la hoja, no solo dentro del estudiante objetivo. Si un ID aparece asociado a más de un estudiante, el lector de notificaciones falla cerrado y no mezcla sus eventos.

Commit funcional adicional: `827db963db9d31c8e8a4ffc009f9b5da57db9c25`.

### Verificación y límites
- Revisión manual de diffs y del productor `dispatchWorkflowStatusNotification_`: realizada; no es PASS funcional.
- **BLOCKED:** pruebas manuales beta con historial de varios departamentos, tutores y notificaciones mixtas no disponibles.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: historial propio; target ajeno sin scope; target ajeno con scope departamental/institucional; tutor sin vínculo; solicitud duplicada; mezcla de categorías y claves no WORKFLOW.

### Estado
Criterios 3 y 6 continúan parcialmente abiertos. Estos dos lectores quedan limitados por permiso, scope y ownership; TASK-153 no se cierra.
