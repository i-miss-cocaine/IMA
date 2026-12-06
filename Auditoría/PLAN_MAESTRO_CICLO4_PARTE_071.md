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
- Los formularios generales/sin departamento no se muestran a actores con scope solo departamental; únicamente un actor con scope institutionWide puede verlos (commit correctivo d666d89221941e440ce69597eeca69c3f8c1f82c).

**Revisión estática focalizada:** PASS en lectura de ambos diffs y trazado de identidad firmada → scope → catálogo departamental → filtro de filas. No se ejecutó Apps Script ni se verificó con datos beta.  
**Pruebas manuales:** BLOCKED — no hay entorno desplegado/credenciales para recorrer usuarios departamentales e institucionales. Casos beta pendientes: departamento permitido, departamento ajeno, formulario general, formulario publicado y roles familiares con variantes de escritura.  
**Estado:** cambios implementados; validación funcional beta pendiente. No cierra TASK-153.

## Siguiente acción elegible
Aislar tickets por institución en creación, listado, respuesta y cambio de estado; después revisar el lector público de comunicados para impedir que marcadores internos suplanten una sesión sin romper el acceso anónimo a comunicados generales.


## J. Tickets de soporte — aislamiento institucional en creación, consulta y mutación

**Commit funcional:** e6c371dbe2ef1675baf3e830b9e74ffde1d7e3ce (2026-12-06).  
**Archivo:** backend/user-service/Code.gs.

- Se añade getProblemTicketInstitutionContext_, que obtiene la institución configurada y rechaza claims institucionales firmados que no coincidan.
- La creación usa contexto de acción firmado, verifica que el autor exista de forma única y persiste InstitutionID y MembershipID en las columnas adicionales 14 y 15. Los nuevos TicketID/MessageID usan UUID para reducir colisiones.
- El listado administrativo requiere ámbito institucional completo y devuelve solo tickets con InstitutionID coincidente. Los tickets históricos sin tenant explícito no se atribuyen por inferencia; los usuarios conservan la lectura de sus propios tickets históricos.
- El ensamblado de mensajes se limita a tickets visibles y omite tickets con identificadores duplicados, evitando mezclar historiales de IDs ambiguos. Las notas internas siguen ocultas a usuarios no administrativos.
- La actualización de estado y las respuestas usan contexto firmado, validan scope institucional para administradores y cotejan la institución del ticket antes de escribir. Las filas ambiguas o de otro tenant fallan cerradas.
- Las mutaciones críticas se serializan con ScriptLock; el contexto de identidad/scope se valida antes de adquirir el lock.

**Investigación comparativa:** Zendesk separa acceso de tickets por organización y perfil de usuario; Freshdesk separa rol (acciones) y scope de visibilidad. IMA aplica la separación entre permiso, identidad y tenant del recurso, sin adoptar reglas de visibilidad compartida entre usuarios de una organización. Fuentes: https://support.zendesk.com/hc/en-us/articles/4408886900506-Updating-ticket-requesters-and-organizations ; https://support.freshdesk.com/support/solutions/articles/97079-understanding-ticket-scope-and-agent-role

**Revisión estática focalizada:** PASS en revisión del diff, flujo de autenticación y scope, filtros de tenant, propiedad del ticket, filtrado de mensajes y serialización de escrituras.  
**Pruebas manuales:** BLOCKED — no hay Apps Script desplegado ni dataset multiinstitucional de prueba. Casos beta pendientes: ticket de tenant A no visible/modificable por tenant B; usuario solo ve sus tickets; admin con scope institucional ve solo tenant propio; legacy sin InstitutionID visible solo al propietario; ID duplicado no mezcla mensajes; nota interna no visible a usuario.  
**Estado:** implementación estática realizada; validación funcional beta pendiente. No cierra TASK-153.

## Siguiente acción elegible
Revisar getInstitutionalAnnouncements para que una sesión opcional solo habilite contexto institucional si procede de token firmado, manteniendo la lectura anónima de comunicados generales. Después continuar lectores USER y matriz positiva/negativa por router.


## K. Comunicados institucionales — identidad firmada opcional y acceso público preservado

**Commits funcionales:** 2104f1ff86792d80fa05d3ab66f5939eade65343 y 56948ab607f87930f05b2a9b26afabc990e1b90a (2026-12-06).  
**Archivo:** backend/user-service/Code.gs.

- getInstitutionalAnnouncements deja de derivar autenticación desde los marcadores internos del payload; usa getSignedUserRequestContext_ y solo acepta identidad/rol reconstruidos desde token firmado.
- La sesión sigue siendo opcional para la ruta pública: sin token o con token inválido se conservan únicamente los filtros públicos permitidos y se devuelven comunicados generales publicados/vigentes.
- Los errores al reconstruir una sesión no bloquean el acceso anónimo general ni convierten un token inválido en identidad autenticada.
- Para usuarios autenticados, la institución y el usuario del scope deben coincidir con la identidad firmada; institutionWide solo se activa con scope válido y completo. Los contextos de audiencia se obtienen a partir de identidad firmada.
- La lectura institucional no amplía departamentos a partir de datos de perfil; el scope firmado sigue siendo la autoridad para audiencias departamentales. Se conservan fechas de publicación/vigencia, filtros, orden y contrato de respuesta.

**Investigación comparativa:** Google Classroom permite dirigir anuncios a una clase o a estudiantes concretos, programar publicaciones y conservar borradores; IMA conserva la separación entre comunicados generales y audiencias institucionales/departamentales. Fuente oficial: https://support.google.com/edu/classroom/answer/6020270/ . Esta referencia informa el modelo de audiencia/estado, no sustituye los controles de identidad propios de IMA.

**Revisión estática focalizada:** PASS en lectura del diff y trazado de identidad firmada, scope, filtros anónimos y reglas de audiencia. Se corrigió además el manejo de errores de verificación para mantener la ruta pública general.  
**Pruebas manuales:** BLOCKED — no hay entorno Apps Script desplegado ni datos beta. Casos pendientes: anónimo sin token; payload con __identityVerified/_verifiedUserId falsos; token inválido; token válido con audiencia por rol/grado; scope departamental y audiencia ajena; scope institucional completo; comunicado general publicado y comunicado no publicado.
**Estado:** implementación estática realizada; validación funcional beta pendiente. TASK-153 sigue abierta.

## Siguiente tarea elegible
Continuar el cotejo de lectores USER y la matriz positiva/negativa por router, priorizando los subrequisitos pendientes del criterio 3 (búsquedas/listados por router) y criterio 6 (roles globales con permiso explícito). La prueba beta multiinstitucional de tickets, formularios y comunicados permanece pendiente.


## L. Notificaciones USER — identidad firmada y destinatario autorizado

**Commits funcionales:** 3ae3445d6d942cdfb61cabdfe0e87cf594d36bda y 0b1131871a2cfa28b8c2d3a4766281794fb3dbdd.  
- markNotificationAsRead deriva el actor del token firmado y solo marca la notificación propia con ID único.
- createUserNotification exige permiso explícito; destinatarios terceros deben pertenecer al directorio departamental autorizado.
- Flujos internos usan appendUserNotification_ / createUserNotificationForTrustedWorkflow_ tras resolver su contexto; IDs nuevos usan UUID.
- Investigación: Moodle Logs permite filtros por curso/estudiante/fecha/actividad; reseñas Capterra 4.3/5 y G2 4.1/5 valoran organización/notificaciones y mencionan fricciones de navegación/reportes/recordatorios. Fuentes: https://docs.moodle.org/502/en/Logs ; https://www.capterra.com/p/80691/Moodle/reviews/ ; https://www.g2.com/products/moodle/reviews.
- Revisión estática PASS; beta manual BLOCKED para spoofing, propiedad, IDs duplicados, scope de terceros y flujos internos.

## M. Progreso personal y actividad educativa — identidad firmada y ownership

**Commits funcionales:** 0d7d0d323b5ca7e5d3f7012c5f03fa54789adb16 y 53d4b4786d1179940259e894e5f9d76b970e9b3a.  
- getLearningProfile, getGameStats, saveGameResult y recordAnalytics usan getVerifiedUserActionContext_ y auth.request; resolveLearningActivityAccess_ conserva ownership y relación estudiante/tutor.
- recordAnalytics genera analyticsId UUID.
- Investigación: Moodle documenta logs por curso/estudiante/actividad y permisos diferenciados para perfiles propios/de terceros. Fuentes: https://docs.moodle.org/502/en/Logs ; https://docs.moodle.org/503/en/User_profiles.
- Revisión estática PASS; beta manual BLOCKED para alumno propio, tutor vinculado, docente dentro/fuera de scope, otro tenant y marcadores falsos.
- Hallazgo: recordAnalytics calcula promedio por questionId usando filas globales; si QuizProAnalytics contiene varias instituciones, puede mezclar tenants. Confirmar intención; si debe aislarse, agregar InstitutionID con migración fail-closed.
