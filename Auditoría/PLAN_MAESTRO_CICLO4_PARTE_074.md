# Plan Maestro IMA — Ciclo 4, parte activa 074
**Tarea matriz:** C4-002 / TASK-153 · **Criterios:** 2 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Cerrar la vía de sobrescritura de cuentas existentes desde el endpoint público `registerUser`, manteniendo el alta pública de cuentas nuevas y evitando que una solicitud anónima pueda establecer una nueva contraseña para una cuenta ya registrada.

## Investigación y evidencia
- `registerUser` está en `PUBLIC_ACTIONS`, por lo que el router no exige sesión para este endpoint.
- El único uso de `registerUser(` fuera de su definición es el despacho del router `doPost`; no se encontró un caller interno de migración o de confianza que requiera `forceUpdate`.
- El flujo previo permitía que `forceUpdate` actualizara la fila existente identificada por correo, sustituyera contraseña, perfil y estado de cuenta, sin autenticar al propietario.
- Referencia de diseño: Google Workspace limita las acciones administrativas a los privilegios concretos de cada rol y permite restringirlos por unidad organizativa. https://knowledge.workspace.google.com/admin/users/assign-specific-admin-roles
- Referencia complementaria: Microsoft recomienda el rol menos permisivo para cada tarea administrativa. https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/about-admin-roles?view=o365-worldwide

## Implementación
Archivo: `backend/user-service/Code.gs`.
- `registerUser` continúa siendo público para altas nuevas.
- Cualquier valor truthy de `forceUpdate` se rechaza inmediatamente con `PUBLIC_ACCOUNT_UPDATE_NOT_ALLOWED`; no se consulta ni modifica una cuenta existente.
- Se elimina la rama de actualización por correo y la invalidación de caché asociada a esa vía. Un correo duplicado siempre conserva la respuesta de conflicto existente.
- Se mantiene la secuencia de ID, el hash de contraseña para altas nuevas, los locks y la segunda comprobación de correo bajo lock para cerrar carreras de registro duplicado.
- No se cambia el contrato de alta exitosa ni el resultado de correo ya registrado cuando `forceUpdate` no está solicitado.

## Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| La ruta pública no puede modificar cuentas existentes | `forceUpdate` sobrescribía usuario y contraseña por correo | Rechazo temprano y eliminación de rama de escritura | Diff focalizado |
| Evitar duplicados concurrentes | Existía relectura bajo segundo lock | Se conserva intacta | Revisión del bloque de creación |
| Mantener registro público | Alta nueva no requiere sesión | Se conserva | Revisión de `PUBLIC_ACTIONS` y flujo nuevo |

## Revisión de lógica y regresión
- El guard se evalúa antes de abrir la hoja o ejecutar escrituras.
- La verificación de duplicado sigue bajo lock y la segunda verificación se conserva tras generar el ID.
- El rechazo no cambia estado, contraseña, rol, email ni caché de ninguna cuenta existente.
- El endpoint no se convierte en un endpoint autenticado, por lo que no se rompe el alta pública inicial.
- No se crea un endpoint alternativo de actualización; los cambios de perfil deben pasar por el flujo autenticado correspondiente.

## Verificación y límites
- PASS estático: comprobación de que `registerUser` es público y de que el único caller de código es el router.
- PASS estático: revisión del diff, guard antes de IO, eliminación de la rama de mutación y conservación del doble chequeo bajo lock.
- BLOCKED: beta manual para alta nueva, correo duplicado, `forceUpdate=true`, `forceUpdate="true"` y dos altas simultáneas; entorno Apps Script/Sheets no disponible.
- NOT RUN: Node.js, CLI, suites automatizadas, E2E y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Siguiente tarea elegible
Revisar `updateUserProfile` para identidad firmada, autorización de cambio de terceros, ownership/scope institucional, control de concurrencia y coherencia de los campos de entrada. Después continuar con lectores USER y configuración jerárquica. TASK-153 permanece EN EJECUCIÓN.


## Continuidad: updateUserProfile
**Commit funcional:** e2103f6d91666adbfa834778efe737ffee58e492 (2026-12-06).  
- El handler usa getVerifiedUserActionContext_ al entrar y al revalidar dentro del lock.
- Los roles de estudiante/familia se normalizan y quedan limitados al perfil propio, incluidos alias de madre/responsable familiar.
- Cambios a terceros requieren scope firmado y pertenencia al directorio institucional/departamental autorizado.
- El cambio de contraseña es self-only, exige contraseña actual y revierte el hash si falla la invalidación de versión de seguridad.
- Se comprueba unicidad de email y se limitan los campos a nombre, email, teléfono y número de lista.
- Revisión estática PASS; beta manual BLOCKED para aliases familiares, target fuera de scope, email duplicado, password incorrecta y carrera de lock.

**Siguiente tarea elegible:** continuar lectores USER y configuración jerárquica/legacy, según Parte 075. TASK-153 sigue EN EJECUCIÓN.
