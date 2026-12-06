# Plan Maestro IMA — Ciclo 4, parte activa 060
**Tarea matriz:** C4-002 / TASK-153 · Criterio 6 (roles globales) · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## TASK-153 — permisos explícitos para consumidores globales USER

### Investigación comparativa
- Google Cloud IAM establece que cada acción requiere permisos y que los roles son conjuntos de permisos asignados a una identidad sobre un recurso. Recomienda otorgar únicamente los permisos necesarios y usar condiciones/alcances de recurso. Fuentes: https://docs.cloud.google.com/iam/docs/overview y https://docs.cloud.google.com/iam/docs/using-iam-securely
- Decisión para IMA: el nombre del rol (Administrador, Director, Auditor, etc.) no otorga por sí solo lectura global. La consulta global requiere permiso dinámico explícito para la acción y ámbito institucional vigente. La lectura personal de delegaciones permanece limitada al actor cuando no posee permiso global.

### Hallazgos confirmados
La auditoría focalizada del criterio 6 encontró:
1. `getGlobalTop` aplicaba ámbito departamental/institucional, pero no exigía su permiso dinámico en el handler.
2. `getNotificationAuditLogs` permitía acceso global por el nombre de rol Administrador, aunque la matriz dinámica no otorgara la acción.
3. `getSecurityDelegations` habilitaba lectura global por los nombres Administrador/Director. Además, su recorrido podía marcar como expiradas delegaciones de terceros aunque el actor no tuviera alcance para verlas.
4. `getAuditReport`, `getPaginatedAuditLogReport`, `generatePrivilegeAndAccountAuditReport` y `getSecurityAndComplianceDashboardData` no verificaban todos el permiso dinámico específico en su handler; algunos solo exigían ámbito institucional o no aplicaban guardas propias.

### Implementación aplicada
- Archivo: `backend/user-service/Code.gs`.
- `getGlobalTop` exige `getDynamicPermissionsForRole(role, "getGlobalTop") === true` antes de leer datos; conserva la restricción de ownership departamental/institucional.
- `getNotificationAuditLogs` elimina el bypass por Administrador y exige permiso dinámico más ámbito institucional.
- `getSecurityDelegations` exige identidad verificada; el acceso global requiere permiso dinámico `getSecurityDelegations` y ámbito institucional. Sin ambos, el actor solo ve delegaciones donde figura como delegante o delegado.
- La actualización automática de delegaciones expiradas se limita a filas que el actor está autorizado a consultar; no muta registros de terceros fuera de su alcance.
- `getAuditReport`, `getPaginatedAuditLogReport` y `generatePrivilegeAndAccountAuditReport` exigen identidad, permiso dinámico propio y ámbito institucional antes de leer bitácoras o inventario de cuentas.
- `getSecurityAndComplianceDashboardData` exige identidad, permiso dinámico propio y ámbito institucional antes de consultar eventos, delegaciones o métricas.
- Los consumidores internos de delegaciones ahora pasan el contexto autenticado y el filtro correcto `estado: "Activa"`; ya no invocan la función sin identidad.
- Se ajustaron los harnesses contractuales existentes de ranking y auditoría para reflejar la dependencia del permiso dinámico. No se ejecutaron.

### Mapa requisito → hallazgo → cambio → verificación
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Ranking global solo por permiso | Faltaba permiso dinámico en handler | Gate explícito getGlobalTop + scope existente | Commit `d6463921bb5fc9e9feb25724e6d3e7e9f9821905` |
| Auditoría de notificaciones sin bypass de rol | Administrador omitía matriz | Permiso getNotificationAuditLogs + institución | Commit `d6463921bb5fc9e9feb25724e6d3e7e9f9821905` |
| Delegaciones globales solo por permiso | Admin/Director hardcoded | Permiso getSecurityDelegations + scope | Commits `d6463921...` y `e9fc42e9ec9d9f382e6c20a8d57916dd75f7d732` |
| No mutar expiraciones fuera de ámbito | El loop actualizaba filas antes de filtrar visibilidad | La expiración automática solo afecta filas visibles/autorizadas | Commit `e9fc42e9...` |
| Informes globales con permiso específico | Algunos handlers solo verificaban ámbito | Gates explícitos por acción y ámbito | Commits `d6463921...` y `e9fc42e9...` |
| Harnesses alineados | La nueva dependencia dinámica no estaba simulada | Stubs explícitos en contratos existentes | Commits `90de4d5810ceea8788cf2fa414b7364f0363cab8` y `84123f6dd071e51dd78ec08627584bf4ab1d30f3` |

### Verificación y límites
- Revisión manual de los diffs: guards antes de abrir/leer hojas; permisos distintos por acción; ámbitos institucionales; fallback personal de delegaciones y mutación de expiraciones restringida.
- **BLOCKED:** pruebas manuales beta con matriz institucional real, roles globales y departamentales no disponibles en esta sesión.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- Los contratos existentes se conservaron y sus harnesses se alinearon; no se ejecutaron.

### Extensión — salud operativa y métricas globales
La revisión de consumidores globales identificó dos lecturas adicionales de bitácoras:
- `getServiceHealthReport` concedía acceso por nombre de rol (Administrador/Desarrollador/Director). Ahora exige identidad, permiso dinámico `getServiceHealthReport` y ámbito institucional.
- `getOperationalCapacityMetrics` no comprobaba identidad ni ámbito en el handler. Ahora exige identidad, permiso dinámico `getOperationalCapacityMetrics` y ámbito institucional.
- Se retiraron ambas acciones, junto con `getNotificationAuditLogs`, de la excepción de autorización general de `validateRolePermission`; la entrada doPost también aplica la matriz dinámica.

Commit funcional adicional: `94293561c5cb605538ca17a48f6dc95fc106db40`.

Escenarios manuales pendientes añadidos: Administrador/Director sin permiso dinámico deben recibir denegación; un rol distinto con permiso explícito y ámbito institucional puede consultar; un actor con permiso pero solo ámbito departamental no puede leer métricas globales.

### Estado
Criterio 6 tiene correcciones de código en los consumidores USER identificados, pero sigue pendiente de validación manual beta y de cotejo de los demás consumidores globales de los servicios. TASK-153 no se cierra.
