# Plan Maestro IMA — Ciclo 4, parte activa 069
**Tarea matriz:** C4-002 / TASK-153 · Criterio 3 (directorios/listados de estudiantes) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — separar ownership de estudiantes y empleados en directorios departamentales

### Hallazgo confirmado
`getDepartmentScopedUserIds_` combinaba en un único `userIds` los usuarios que tenían un `EXPEDIENTE_ESTUDIANTE` o un `EXPEDIENTE_LABORAL` dentro del departamento autorizado. Los consumidores `getStudents`, `getStudentsByGradoSeccion`, `getGlobalTop`, `getAuthorizedUserStudentIds_` y `getFamilyConsolidatedSummary` usaban ese conjunto combinado como si representara exclusivamente estudiantes. Un usuario con expediente laboral en el departamento A y expediente estudiantil en el departamento B podía entrar en los listados de estudiantes del departamento A por su expediente laboral.

Además, `getStudents` y `getStudentsByGradoSeccion` excluían únicamente el estado literal `Desactivada`; cuentas `Inactiva`, `Suspendida` o sin estado explícito podían permanecer en el listado. El ranking global tampoco filtraba cuentas inactivas.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- `getDepartmentScopedUserIds_` conserva `userIds` como unión general para perfiles y mensajería, pero devuelve también `studentUserIds` y `employeeUserIds` separados por tipo de ResourceOwnership.
- Los listados de estudiantes, el ranking, la autorización de recursos estudiantiles y el resumen familiar usan exclusivamente `studentUserIds`.
- `getUserInfo`, omnibox y mensajería conservan el conjunto general porque pueden resolver tanto estudiantes como empleados.
- `getStudents` y `getStudentsByGradoSeccion` solo incluyen cuentas cuyo estado sea `Activa`, `Activo` o `ACTIVE`.
- `getGlobalTop` construye primero un conjunto de cuentas estudiante activas y filtra los logs antes de agregarlos; no usa el nombre fallback de una cuenta inactiva.
- Se alinearon los harnesses fuente de directorio, ranking y soporte formativo con los mapas separados; no se ejecutaron.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Directorio estudiantil por expediente estudiante | Unión estudiante+laboral podía abrir acceso cruzado | studentUserIds/employeeUserIds separados | Commit `7308d124881ace60cc1e76212c75b78180513c95` |
| Listados de grado/sección solo estudiantes | Consumían userIds general | Usan studentUserIds | Diff del commit |
| Recursos formativos y resumen familiar | Consumían userIds general | Usan studentUserIds | Diff del commit |
| Ranking por ownership de estudiante | Podía incluir usuario por expediente laboral | Ranking usa studentUserIds | Diff del commit |
| Cuenta activa | Solo excluía Desactivada | Lista blanca de estados activos | Commit `525fb9c9ca1fe6ee936cbedf0e682b39de7832fe` |
| Ranking sin cuentas inactivas | Logs se agregaban sin comprobar estado | activeStudentIds antes de agregar logs | Diff del commit |

### Extensión — unicidad de cuenta de usuario
La revisión del mismo helper detectó que la propiedad del expediente y del recurso era única, pero el UID podía repetirse en `Usuarios`. Ahora el helper requiere que cada UID aparezca exactamente una vez en la tabla de usuarios antes de incorporarlo a los mapas general, estudiantil o laboral. Si falta la hoja `Usuarios`, el directorio falla cerrado con `USER_DIRECTORY_NOT_CONFIGURED`.

Commit funcional adicional: `c6848abab16a9e0a4cf4d056ea2588e213ddf5bd`.
El lector SACE `getSaceStudentIdentityDirectory_` también fue actualizado para consumir `studentUserIds` y no el directorio mixto: `8424b5f63f6b22d46589e241f7ca6656168a2c9a`.

### Verificación y límites
- Revisión manual de diffs y consumidores: comprobada separación de mapas y filtrado activo.
- **BLOCKED:** prueba manual beta con un mismo UID asociado a expediente laboral y estudiantil en departamentos distintos no disponible.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Escenarios manuales pendientes: expediente laboral en DEP-A + expediente estudiante en DEP-B; cuenta activa/inactiva; ranking con logs históricos de cuenta inactiva; directorio general de empleados y estudiantes.

### Estado
Criterio 3 recibe una corrección estructural de directorio y estado de cuenta; sigue abierto por validación manual beta y revisión de los restantes listados. TASK-153 no se cierra.
