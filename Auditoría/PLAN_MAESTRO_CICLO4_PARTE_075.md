# Plan Maestro IMA — Ciclo 4, parte activa 075
**Tarea matriz:** C4-002 / TASK-153 · **Criterio:** 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Proteger los endpoints legacy de configuración del sistema, evitando que marcadores internos falsificados permitan leer o modificar configuración, y limitar la lectura a datos globales, institucionales y personales del tenant/actor verificados.

## Investigación comparativa
- Google Workspace limita las vistas y operaciones de administración a los privilegios asignados y permite restringir el rol por unidad organizativa. https://knowledge.workspace.google.com/admin/users/assign-specific-admin-roles
- Microsoft recomienda asignar el rol menos permisivo y limitar administradores globales por su amplio acceso a configuración y datos. https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/about-admin-roles?view=o365-worldwide
- Decisión IMA: los handlers legacy deben aplicar identidad firmada y permiso de acción en su propio límite, validar scope institucional para configuración global/institucional y filtrar filas por tenant; las escrituras revalidan autorización bajo lock.

## Hallazgos
- `getSystemConfigurations` confiaba en `getUserVerifiedRole` y devolvía todas las filas de `ConfiguracionSistema`, incluidas configuraciones institucionales y personales de otros tenants/usuarios.
- `saveSystemConfiguration` y `resetSystemConfigurationOverride` leían marcadores internos directamente; las reglas de matriz existían en `validateRolePermission`, pero el handler podía invocarse directamente sin pasar por ellas.
- Las escrituras ya usan lock y reglas de política/ownership; faltaba autenticar el límite del handler y revalidar sesión/permiso bajo el lock.

## Implementación
Archivo: `backend/user-service/Code.gs`.
- `getSystemConfigurations` ahora usa `getVerifiedUserActionContext_`, exige rol Administrador/Director y scope institucional completo. Filtra filas GLOBAL sin tenant, filas institucionales/departamentales por el tenant configurado y filas PERSONALES por tenant + actor. Los valores marcados como sensibles solo se devuelven si `configurationRoleAllowed_(..., "READ", ...)` autoriza al rol y scope. Usa `configurationRows_` sin ejecutar migraciones/escrituras de esquema durante una lectura; exige todos los headers jerárquicos y falla cerrado si faltan. Conserva el shape de salida y los filtros de dashboard por rol.
- `saveSystemConfiguration` usa contexto firmado y permiso de acción. Para GLOBAL/INSTITUCIONAL exige scope institucional completo y coincidencia con tenant configurado; dentro del lock vuelve a validar sesión, actor, rol y scope. Se conservan reglas de política, scope departamental y self-only personal.
- `resetSystemConfigurationOverride` usa contexto firmado y permiso de acción; vuelve a validar identidad/rol bajo lock y mantiene la comprobación departamental mediante `configurationDepartmentContext_`.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Lectura de configuración solo por actor autorizado | Rol leído desde marcadores internos | Contexto firmado + permiso | Diff focalizado |
| Aislamiento multiinstitucional | Lector devolvía todas las instituciones | Filtro tenant; personales self-only | Revisión de predicados |
| Mutaciones seguras | Handler directo no validaba permiso | Contexto firmado en handler | Diff focalizado |
| Sin revocación durante escritura | No revalidaba dentro del lock | Revalidación sesión/rol/scope bajo lock | Revisión estática |

## Verificación y límites
- PASS estático: inspección de guards, matriz de acciones, tenant, filtros self-only y política de lectura de valores sensibles.
- PASS estático: el lector no ejecuta `ensureConfigurationHierarchySchema_` ni crea hojas/columnas durante la lectura.
- PASS estático: revisión de revalidación bajo lock y conservación de políticas de configuración existentes.
- BLOCKED: beta manual con Administrador/Director, scopes departamentales, tenants distintos, configuración personal propia/ajena, sesión revocada durante lock y políticas de override; no hay entorno Apps Script/Sheets disponible.
- NOT RUN: Node.js, CLI, suites automatizadas, E2E y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Siguiente tarea elegible
Continuar la matriz de lectores USER y endpoints de configuración; revisar especialmente permisos de lectura de valores sensibles y la consistencia de scopes entre los handlers legacy y el catálogo jerárquico. TASK-153 permanece EN EJECUCIÓN.
