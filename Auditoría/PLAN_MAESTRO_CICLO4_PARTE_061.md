# Plan Maestro IMA — Ciclo 4, parte activa 061
**Tarea matriz:** C4-002 / TASK-153 · Criterios 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — alcance explícito para listado consolidado de tutores por expediente

### Hallazgo confirmado
`getStudentGuardianConsolidatedList` permitía que los roles escritos como Administrador o Desarrollador omitieran la comprobación de ownership y pasaran directamente a validar el ámbito institucional. El handler no exigía por sí mismo el permiso dinámico específico ni obtenía el rol mediante `getUserVerifiedRole`. El límite HTTP tenía una validación dinámica, pero la función no repetía la autorización ni basaba el acceso global en permiso explícito.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- El actor y rol se obtienen de la identidad verificada; se rechazan sesiones ausentes o NO_ACCESS.
- Se exige `getDynamicPermissionsForRole(role, "getStudentGuardianConsolidatedList") === true` antes de abrir hojas.
- El acceso institucional global solo se permite cuando la consulta de ámbito vigente devuelve `institutionWide === true`.
- Si no existe ámbito institucional global, el handler exige `assertRecordOwnership(..., "EXPEDIENTE_ESTUDIANTE", expedienteId, "READ")`. El nombre de rol no permite omitir ownership.
- Se conserva la validación de unicidad del expediente, PersonaID, relaciones familiares, permisos JSON, estado de tutores y restricciones de custodia.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Lectura global requiere permiso | El rol nominal decidía el bypass | Gate dinámico por getStudentGuardianConsolidatedList | Commit `219630ade2aa5a8a42b1669fbbf1ee5508a2c219` |
| Lectura global requiere institución | Se comprobaba scope solo en rama de roles predefinidos | institutionWide se evalúa independientemente del nombre de rol | Diff del commit |
| Lectura no global requiere ownership | El acceso de Admin/Developer omitía ownership | Fallback de ownership para todos sin scope global | Diff del commit |
| Rol no falsificable por payload | Se leía directamente `_verifiedRole` | Se usa `getUserVerifiedRole` | Diff del commit |

### Verificación y límites
- Revisión manual del diff: comprobados los gates antes de abrir `ExpedientesEstudiantes` y la conservación de validaciones familiares.
- **BLOCKED:** prueba manual beta con Administrador/Desarrollador sin permiso, rol no nominal con permiso institucional y actor departamental con/sin ownership no disponible en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.

### Estado
Criterio 3: este listado consolidado queda protegido por permiso y ownership/ámbito. Criterio 6: se elimina el bypass por nombre de rol en este consumidor. Ambos criterios siguen pendientes de validación manual beta y cotejo de otros consumidores; TASK-153 no se cierra.
