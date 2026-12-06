# Plan Maestro IMA — Ciclo 4, parte activa 071
**Tarea matriz:** C4-002 / TASK-153 · Criterios 1, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Cotejar lectores de configuración personal, metadatos, catálogos jerárquicos, formularios y tickets. Separar identidad firmada, permiso de acción y alcance institucional; conservar self-ownership y los contratos existentes.

## A. Identidad firmada en lectores personales y catálogos
Archivo: backend/user-service/Code.gs. El commit 002b6be9d30c42b6a613bea997891fd069b4ee5c incorpora getVerifiedUserActionContext_ y usa el request saneado en:
- getUserSettings: mantiene la lectura de preferencias limitada al actor; userId solicitado distinto se rechaza.
- getUserDynamicDashboardConfig: mantiene lectura de la cuenta propia y su rol activo.
- getProblemTickets: identidad firmada; el listado administrativo de tickets requiere scope institucional completo; las notas internas siguen ocultas a usuarios no administradores.
- getHierarchicalConfigurationCatalog: identidad y permiso de acción; claves sensibles solo se incluyen para Administrador/Director con scope institucional completo.
- resolveHierarchicalConfiguration: identidad y permiso de acción; los overrides personales de otro usuario requieren rol Administrador/Director y scope institucional completo; el contexto departamental se valida con request saneado.
- getUIMetadataCatalog: exige permiso de acción y sesión firmada.
- getInstitutionalForms: exige permiso de acción y sesión firmada; conserva publicación y filtros.
- getFormBlankTemplatePdf: exige permiso de acción y sesión firmada; conserva requisito de formulario publicado y modalidad física permitida.

## B. Corrección de roles desconocidos
El commit 4d3bdd81d324181af0b59f3b2688fd35c9480d68:
- mapea Alumno a Estudiante para el dashboard dinámico;
- deja de asignar módulos por defecto a roles no reconocidos; devuelve una lista vacía.
Esto evita conceder módulos por fallback a un rol no catalogado.

## C. Matriz de permisos institucional
El commit a8219f2a0d785508b47e846376c29db371769fbd refuerza getPermissionMatrixAdminContext_:
- exige rol Administrador/Director, UID verificado y claim de institución presente y coincidente;
- exige getUserContextScope válido, actor coincidente, institución actual y scope institutionWide;
- evita lectura o modificación de matriz desde un rol privilegiado sin ámbito institucional vigente.

## D. Hallazgos y límites de tenant
- getProblemTickets ya exige scope institucional completo para el listado administrativo, pero esta revisión no acreditó todavía que cada ticket esté filtrado por la institución de su creador cuando Usuarios contiene más de un tenant. La pertenencia institucional por ticket queda como verificación pendiente; no se declara aislamiento multi-tenant completo.
- getInstitutionalAnnouncements conserva una ruta pública de comunicados generales; su combinación de sesión opcional, audience contexts y marcadores internos requiere revisión específica para evitar romper la lectura pública y, a la vez, impedir spoofing de identidad.
- getInstitutionalForms filtra publicación para roles públicos, pero el alcance departamental de formularios no públicos requiere cotejo con el modelo de scope y sus consumidores.
- La matriz de acciones sigue necesitando validación positiva/negativa con datos beta; la existencia de un catálogo de acciones no demuestra que las asignaciones RBAC reales sean correctas.

## E. Revisión de regresión
- Preferencias y dashboard siguen siendo self-only; no se amplía la lectura por userId.
- Configuración sensible requiere permiso y scope; overrides personales de terceros exigen ámbito institucional completo.
- Tickets conservan filtro por actor para usuarios ordinarios y notas internas ocultas; el listado administrativo queda bloqueado sin scope institucional completo.
- Formularios y PDF conservan filtros de publicación y modalidad; no se cambia el esquema de almacenamiento ni el formato de respuesta.
- Roles no reconocidos ya no heredan módulos por defecto.

## F. Investigación comparativa
La documentación oficial de Google Workspace Classroom modela el vínculo tutor-estudiante como recurso explícito y diferencia scopes de lectura propia, lectura de estudiantes administrados y gestión. La decisión aplicada a IMA es separar identidad firmada, permiso de acción y scope/relación del recurso; no usar el rol nominal como sustituto del vínculo.
- https://developers.google.com/workspace/classroom/guides/manage-guardians
- https://developers.google.com/workspace/classroom/guides/auth
- https://developers.google.com/workspace/classroom/reference/rest/v1/userProfiles.guardians/list

## G. Mapa requisito → hallazgo → cambio → evidencia
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Preferencias y dashboard self-only | Marcadores internos podían suplir sesión firmada | Contexto firmado + self-ownership | 002b6be9... |
| Configuración sensible | Rol privilegiado sin scope completo podía leer claves sensibles o overrides personales ajenos | Contexto firmado + scope institucional | 002b6be9... |
| Catálogo de metadatos y formularios | Lectores confiaban en marcadores internos | Permiso de acción + contexto firmado | 002b6be9... |
| Tickets globales | Rol admin sin scope podía consultar todos los tickets | Scope institucional completo para rol admin | 002b6be9... |
| Dashboard de rol desconocido | Fallback entregaba módulos genéricos | Lista vacía fail-closed | 4d3bdd81... |
| Administración de matriz de permisos | Rol y claim sin scope completo | Claim institucional coincidente + scope activo | a8219f2... |

## H. Verificación y límites
- PASS estático: revisión manual del diff 002b6be9 y los handlers modificados.
- PASS estático: preferencias/dashboard siguen limitados al UID autenticado; catálogos y formularios usan contexto firmado.
- PASS estático: configuración sensible y overrides personales de terceros exigen scope institucional completo.
- PASS estático: roles de dashboard desconocidos no reciben módulos por fallback.
- BLOCKED: prueba beta con usuarios multiinstitución, tickets de distintos tenants, configuración sensible, formularios no publicados y matriz RBAC real.
- NOT RUN: Node.js, CLI, suites automatizadas y GitHub Actions; NDASC 1.12 §2.3 restringe suites automatizadas rutinarias. No se observó defecto que requiriera una prueba automatizada puntual.
- No se declara PASS funcional ni cierre de criterios.

## Estado y siguiente tarea elegible
C4-002 / TASK-153 sigue EN EJECUCIÓN. Siguiente acción: resolver el filtro multi-tenant de tickets, revisar el lector de comunicados públicos con identidad opcional, y cotejar el alcance departamental de formularios. Después continuar el resto de lectores USER y la matriz positiva/negativa por router.


## I. Formularios institucionales — alcance departamental de formularios no publicados

**Commits funcionales:** 2e9b099eaedba7032ea210207b253e44983766c1 y c71e94cba5f9fd400666993372bbb58e845a0fba (2026-12-06).  
**Archivo:** backend/user-service/Code.gs.

- Se incorpora getInstitutionalFormDepartmentScope_, que deriva el ámbito de getUserContextScope, exige contexto autorizado y resuelve los identificadores de departamento contra el catálogo institucional.
- Los lectores de formularios no publicados quedan limitados a los departamentos vigentes del actor; un ámbito institucional completo conserva la lectura global.
- Los roles públicos se limitan a formularios publicados. La normalización de rol elimina diferencias de mayúsculas, espacios y prefijos ROLE antes de clasificar roles familiares y estudiantiles.
- El filtro de departamento solicitado solo reduce el conjunto autorizado; no amplía el ámbito.
- El guardado/gestión de formularios exige ámbito institucional completo.
- Se conserva la visibilidad de formularios generales y publicados conforme a la regla implementada.

**Revisión estática focalizada:** PASS en lectura de ambos diffs y trazado de identidad firmada → scope → catálogo departamental → filtro de filas. No se ejecutó Apps Script ni se verificó con datos beta.  
**Pruebas manuales:** BLOCKED — no hay entorno desplegado/credenciales para recorrer usuarios departamentales e institucionales. Casos beta pendientes: departamento permitido, departamento ajeno, formulario general, formulario publicado y roles familiares con variantes de escritura.  
**Estado:** cambios implementados; validación funcional beta pendiente. No cierra TASK-153.

## Siguiente acción elegible
Aislar tickets por institución en creación, listado, respuesta y cambio de estado; después revisar el lector público de comunicados para impedir que marcadores internos suplanten una sesión sin romper el acceso anónimo a comunicados generales.
