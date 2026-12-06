# Plan Maestro IMA — Ciclo 4, parte activa 062
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 (listados familiares) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — alcance de directorio para resumen familiar consolidado

### Hallazgo confirmado
`getFamilyConsolidatedSummary` aceptaba un identificador de responsable suministrado en la solicitud para consultar las relaciones de ese tutor y luego leía cargos/pagos de sus estudiantes. La función no exigía directamente el permiso dinámico específico ni limitaba los estudiantes devueltos al ámbito departamental del actor. Además, construía un payload reducido para `getGuardianStudents`, descartando el contexto de identidad verificada.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- Se exige identidad verificada y permiso dinámico `getFamilyConsolidatedSummary`.
- Para Padre/Tutor/Responsable, el identificador de responsable se fuerza a la identidad autenticada; no se acepta consultar el resumen de otra familia.
- Para personal institucional, el identificador consultado puede ser explícito, pero los estudiantes vinculados se filtran por `getUserContextScope` y `getDepartmentScopedUserIds_`. Solo se incluyen expedientes dentro del ámbito asignado.
- Se pasa el payload autenticado completo a `getGuardianStudents`, conservando claims, sesión y contexto del actor.
- Si la resolución de relaciones familiares falla, la operación devuelve error; no transforma el fallo en un resumen vacío que parezca exitoso.
- El cálculo financiero sigue condicionado por `hasExplicitGuardianDomainPermission_(..., "permisoFinanciero")` para cada relación individual.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Guardian solo consulta su familia | UID de responsable podía venir de payload | UID forzado al actor autenticado para guardianes | Commit `1147c18f3372f54d99e0446e196dbb1c004fe31a` |
| Personal consulta solo su ámbito | No había filtro de directorio departamental | getUserContextScope + getDepartmentScopedUserIds_ | Diff del commit |
| Permiso explícito de resumen | Handler dependía solo del límite HTTP | Gate getFamilyConsolidatedSummary en handler | Diff del commit |
| Fallo de relación no es lista vacía | Error del helper se convertía a [] | Error explícito FAMILY_RELATIONSHIP_UNVERIFIED | Commit `b290f3b7402f1ef53823bea4e97810f7d7f161f7` |
| Datos financieros respetan relación | Permiso por relación ya existía | Se conserva el filtro por permiso financiero individual | Revisión manual del diff |

### Verificación y límites
- Revisión manual de los diffs: comprobado el UID forzado a guardianes, el filtro departamental de personal, el contexto completo y el fail-closed ante fallo de relación.
- **BLOCKED:** prueba manual beta con tutores de dos expedientes en departamentos distintos, personal departamental e institución no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: tutor autenticado con intento de cambiar userIdResponsable; personal departamental consultando tutor con estudiantes dentro/fuera del departamento; fallo de relación; permiso financiero ausente en una de las relaciones.

### Estado
Criterio 3 continúa parcialmente abierto. Esta unidad limita el resumen familiar por identidad y directorio; no cierra TASK-153 ni sustituye la revisión de los demás listados familiares.
