## C1.327 — Dependencias de transporte para TASK-068
- `ACCOUNTING.importDataWithColumnMapping` requiere un adaptador de importación autenticado hacia el servicio propietario de cada entidad; no hay transporte saliente implementado en ACCOUNTING (`UrlFetchApp.fetch` ausente).
- Dependencia propuesta aún no habilitada: ACCOUNTING → USER para correspondencia/persona/cuenta; los destinos académicos requieren endpoint y contrato de escritura en ACADEMIC. No se presume que la propiedad esté delegada ni se escriben hojas de otro servicio.
- USER `doPost` actualmente enruta `{action,payload}` con `validateRolePermission`; no consume `verifyInterServiceEnvelope`. Los helpers HMAC no representan por sí solos un endpoint autenticado.
- Configuración requerida fuera de Git: `USER_SERVICE_URL` en ACCOUNTING; secreto aleatorio `IMA_INTERSERVICE_HMAC_SECRET` en Script Properties de los servicios participantes; `IMA_INSTITUTION_ID` en los proyectos aislados; deployments de prueba y Spreadsheet fixtures.
- El fallback de `getAuthTokenSecret` basado en ID de spreadsheet + constante no se acepta como secreto de servicio. Los locks de proyectos independientes no coordinan escrituras concurrentes sobre una hoja compartida.
- Hasta aprobar este contrato, la importación permanece fail-closed y `DESTINATION_WRITER_NOT_CONFIGURED`; AUD-NG-378 abierto. C1.327 documenta dependencia/configuración, no cambia el grafo de dependencias de tareas PM.


## C1.400 — Corrección de clasificación TASK-682 y auditoría de propiedad estudiantil

- TASK-682 existe en el backlog canónico de Otros desde el baseline lógico C1.316: blob 35cbd51f1e0b2f91f18b46c94d38223338d5ccdf, líneas 8891–8902. La fuente vigente es blob 24347c3776521c930391f89e0430910554bf233b, línea 8909.
- Se reclasifica TASK-682 de PM-00 a PM-01/P1; su alcance es identidad, seguridad, roles múltiples y ámbitos independientes. No se crea tarea duplicada; permanece Pendiente.
- El requisito TASK-153 no declara TASK-682 como prerrequisito obligatorio. TASK-153 conserva P0 y estado En ejecución.
- ExpedientesEstudiantes, DocumentosEstudiante, SolicitudesAdmision y Matriculas no declaran DepartamentoID en sus esquemas vigentes. La asignación de ámbitos representa el ámbito del actor, no la propiedad del recurso.
- USER mantiene CatalogoDepartamentos y ACADEMIC DepartamentosAcademicos sin fuente única demostrada. No inferir el propietario desde grado/sección ni desde el rol del actor. Los validadores existentes continúan fallando cerrado cuando no se resuelve el propietario.
- AUD-NG-382: defecto documental de clasificación/exclusión de TASK-682. Checkpoint C1.400.

## C1.401 — Dependencias derivadas y revalidación focalizada F11

### Propiedad departamental
- TASK-153 es prerrequisito de TASK-139 para autorizar la dimensión departamental de los permisos documentales: el rol/ámbito del actor no demuestra quién es propietario del expediente o documento.
- TASK-153 es prerrequisito de TASK-123 para resolver el departamento propietario de cada entidad y destino. CatalogoSpreadsheets existe en USER/ACADEMIC/ACCOUNTING, pero los resolvers observados no utilizan departamento/servicio para establecer propiedad y recurren a fallback; no se acredita un mapeo institucional autoritativo.
- Estas aristas son dependencias derivadas de los requisitos originales y de los esquemas observados. No sustituyen ni reescriben esos requisitos.
- TASK-682 continúa P1; no se incorpora una arista obligatoria TASK-682 → TASK-153.

### F11-TASK01 — confidencialidad de bienestar
- Hallazgo AUD-NG-383: getAttendanceFollowupCases confía en authRole del payload antes de _verifiedRole; la acción está permitida a Secretaría. saveAttendanceFollowupCase y addCaseFollowUpNote no aplican autorización por expediente/ámbito. getGuidanceAppointments entrega notas confidenciales sin comprobar asignación del caso. El reporte consolidado confía en rolSolicitante.
- El rol Docente no aparece actualmente autorizado en ROLE_PERMISSIONS para getAttendanceFollowupCases; no se declara una ruta pública demostrada para Docente.
- No se encontró la hoja RegistrosOrientacion en los Code.gs del backend. CitasOrientacion sí aparece y almacena NotasConfidenciales; CasosSeguimiento almacena acciones/notas en JSON.
- AUD-NG-383 se vincula al F11-TASK01 existente. No se crea una tarea ni un informe duplicado; se agrega una adenda al informe FASE 11 existente.
- La revisión es focalizada y no cierra F11-TASK01. No se modificó código ni se ejecutaron pruebas de producto.


## C1.402 — TASK-153: descomposición PM-01 de propiedad departamental

- Se registra la especificación funcional de propiedad departamental y autorización contextual en PLAN_MAESTRO_IMPLEMENTACION.md §10.77.
- Se crean claves subordinadas de seguimiento T153-S01…T153-S08 (no son IDs globales del backlog): catálogo canónico; roles/responsabilidades/ámbitos; propiedad de recursos estudiantiles; migración histórica; policy por recurso; filtros masivos; delegación/cambio de propietario; pruebas y auditoría.
- Patrones SIS/LMS: PowerSchool (scope y jerarquía), Moodle (roles contextuales), Google Classroom/Workspace (OU y propiedad documental), Califik y Edboox/Edubox (flujos académicos). Patrones ERP/SoD: Holded, QuickBooks, Odoo, Zoho Books, Sage 50, Quipu, Visionwin, GnuCash, ContaSol y Xero. Se limita TASK-153 a seguridad/propiedad de recursos estudiantiles; no se abre implementación financiera.
- T153-S01 es la siguiente unidad. Reconciliar CatalogoDepartamentos y DepartamentosAcademicos antes de asignar propietario o migrar registros. No inferir desde actor, grado, sección, rol o módulo.
- Dependencias derivadas TASK-153 → TASK-139 y TASK-153 → TASK-123 se mantienen. La rama base no se modifica.
- No hay cambios de código, datos ni pruebas de producto en C1.402.


## C1.403 — T153-S01: evidencia de catálogos departamentales

- **USER:** `manageDepartmentPositions` crea `CatalogoDepartamentos` con `deptId/nombre/jefaturaUserId/estado/fechaCreacion`; la escritura admite ID del cliente o ID generado. En los servicios y controladores principales inspeccionados no se encontró consumidor del catálogo. No se observó relación con el modelo académico, FK ni jerarquía.
- **ACADEMIC:** `assignDepartmentHead` crea/actualiza `DepartamentosAcademicos` con `DepartamentoID/Nombre/JefeUserId/Estado/FechaActualizacion/AutorizadoPor`, sin validar el ID contra USER ni comprobar jefatura activa. `getDepartmentAcademicPlanning` devuelve las filas sin filtrar departamentos inactivos. Sus consumidores incluyen teacher.js y secretary.js.
- **ACCOUNTING:** `resolveEmployeeDepartmentId_` consulta DepartamentosAcademicos por ID/nombre y conserva el valor textual como fallback; aplica a ExpedientesLaborales, no a propiedad estudiantil.
- **Ámbitos:** AsignacionesAmbitosRoles almacena valores DEPARTAMENTO sin FK contra un catálogo canónico; el ámbito del actor no define la propiedad del recurso.
- **Propiedad estudiantil:** se mantiene vigente la evidencia C1.400 sobre ausencia de DepartamentoID en ExpedientesEstudiantes, DocumentosEstudiante, SolicitudesAdmision y Matriculas y el fallo cerrado de los helpers. No se reaudita ese alcance ni se relaja.
- **Tareas relacionadas:** AUD-NG-226 / TASK-506 cubren validación referencial, estados y relación explícita/separación de los catálogos. TASK-506 es PM-02/P1 y su ruta canónica es `pendientes/Dirección/Pendientes.md`; no se crea una tarea ni una arista duplicada. FASE2-T04 documenta el déficit general de autoridad de catálogos.
- **Resultado:** no se demuestra fuente institucional aprobada, relación formal ni propietario de recursos estudiantiles. T153-S01 queda bloqueada para migración/escritura hasta recibir decisión institucional verificable. TASK-153 permanece PM-01 / En ejecución; TASK-139 y TASK-123 siguen dependientes de su resolución.
- **Límites:** evidencia estática de código y documentos; sin acceso a filas productivas de Sheets/Drive y sin pruebas nuevas.


## C1.404 — Arquitectura universal multiinstitucional (TASK-694)
- Separar plataforma, tenant, grupo/consorcio, institución, sedes y unidades.
- Separar organización administrativa, estructura académica, enseñanza y ubicaciones.
- Dominios lógicos: Tenant/Institution Registry, Organization/Membership, Identity/Access, Academic Core, Learner Records, Learning/Assessment, Early Years, Student Services, Finance, Integration Hub, Configuration/Policy y Reporting.
- Seguridad: tenant/institución + identidad + membresía/rol/capacidad + ámbito + operación + propietario + clasificación. Actor y propietario son dimensiones separadas; denegar por defecto.
- Configuración por política de clave; límites de seguridad no sobrescribibles. Perfiles EarlyYears/K12/TVET/HigherEducation/AdultLearning combinables.
- CEDS P-20W, Ed-Fi, OneRoster, Edu-API, LTI, CASE, QTI, CLR, Open Badges y Caliper mediante adaptadores.
- Tareas reutilizadas: TASK-153, TASK-060, F26-TASK01, TASK-506, TASK-171, TASK-668, AUD-NG-164, TASK-005, F8-TASK09, FASE2-T04 y F29-TASK17.
- Subplan UNI-S01…UNI-S10; sin implementación en C1.404. TASK-153 conserva bloqueo C1.403.


## TASK-695 — PLAN-IMA-001: dependencias de unidades universales

- TASK-694 → TASK-695; TASK-695 → UNI-U01…UNI-U24 (IDs locales).
- U01 → U02/U03/U04/U05/U06/U13/U16/U23; U02 → U06/U08/U16/U17/U23.
- U03 → U05/U06/U20; U05 → U06/U07/U09/U10/U11/U12/U13/U15/U18/U19/U20/U21/U22/U24.
- U06 → U07/U08/U09/U10/U11/U18/U21/U22; U07 → U08/U10/U11/U21/U22.
- U08 → U09/U10/U11/U19; U09 → U12/U14/U21; U10 ↔ U11 por contrato de entregas/calificaciones; U11 → U21.
- U13 → U04/U09/U12/U14/U19; U14 → U04/U13/U19/U20; U15 → U17/U21; U16 → U08/U17; U17 → U20/U21.
- U18 → U20/U21; U19 → U15/U21; U20 → U22/U24; U22 depende de U01/U05/U06/U10/U11/U15; U23 depende de U01/U02/U06/U07; U24 depende de U01–U23.
- Reutilización: TASK-506/171/668 → U02; AUD-NG-164/TASK-005 → U06/U07; F9-TASK y AUD-NG-165…167 → U11; F10/F11 → U09/U12/U14; biblioteca → U18; F21/TASK-029…036 → U19; F22/F31/F33/F40 → U20; TASK-051/235/285/397/406/408 → U21; FASE2-T04/F25/F29/F35 → U22; TASK-060/F26-TASK01 → U23; F29/TASK-077/275/276 → U24.
- Gate PM-01: TASK-153/T153-S01 bloquea cambios de ownership, ámbitos y migración de expedientes; ningún paquete relaja fail-closed.
- Las aristas son dependencias de planificación, no evidencia de implementación ni autorización para alterar el orden PM.


## C1.406 — UNI-U01: registro y aislamiento runtime de tenants
- TASK-694 → TASK-695 → UNI-U01 (requisito local) → AUD-NG-384 → TASK-696.
- TASK-696 depende de TASK-153/T153-S01 (PM-01, bloqueada por decisión institucional), F29-TASK17 (P0, Pendiente) y F37-TASK10 (P1, Pendiente); TASK-694/TASK-695 son diseño/planificación completados.
- F29-TASK17 cubre migración de roles/relaciones; F37-TASK10 cubre pruebas interdepartamentales con sedes/departamentos. No sustituyen la frontera runtime tenant.
- TASK-696 bloquea la implementación de UNI-U01 y, por dependencia, U02/U03/U04/U05/U06/U13/U16/U23 y los paquetes consumidores señalados en PLAN-IMA-001. No se modifica ownership ni se migran datos mientras TASK-153/T153-S01 siga bloqueada.
- Estado: TASK-696 Bloqueada / no elegible. Evidencia principal: `Auditoría/AUDITORIA_UNI-U01_TENANT_RUNTIME_C1.406.md`.


## C1.408 — PM-00: ciclo de dependencias F29 y continuidad PM-01
- F29-TASK05 (PM-01/P0, `pendientes/Otros/Pendientes.md`) → F29-TASK17, además de AUD-NG-001 y AUD-NG-127.
- F29-TASK17 (PM-01/P0, `pendientes/Dirección/Pendientes.md`) → F29-TASK05 y F29-Task13, además de AUD-NG-001/002/036/105/106/108/128/130/136/158.
- **Ciclo:** F29-TASK05 ↔ F29-TASK17. Los requisitos originales permanecen intactos; no se elimina ninguna arista ni se declara satisfecha una dependencia. Ambas tareas siguen Pendientes/no elegibles hasta resolución formal PM-00.
- TASK-153/T153-S01 permanece Bloqueada por falta de autoridad institucional verificable para CatalogoDepartamentos/DepartamentosAcademicos y propiedad departamental. No inferir, fusionar catálogos ni migrar recursos.
- TASK-696 permanece Bloqueada por TASK-153/T153-S01, F29-TASK17 y F37-TASK10; no adelantar PM-02.
- La selección §6.1 se detiene en esta iteración para resolver el ciclo y el bloqueo externo. No se crea tarea global ni expediente duplicado.


===============================================================================
## C1.414 — Orden topológico de idempotencia (AUD-NG-071 / AUD-NG-069 / AUD-NG-006)

- **Clasificación:** AUD-NG-071 y AUD-NG-069 se asignan a PM-03 (Integración, procesos y eventos), de acuerdo con el alcance PM-03 ya descrito en el Plan Maestro. AUD-NG-006 permanece en PM-08 como requisito transversal de calidad/resiliencia.
- **AUD-NG-071:** reserva atómica server-side. El código actual en `backend/user-service/Code.gs` contiene `checkAndRegisterIdempotencyKey` y `saveIdempotentResult`, pero la consulta/registro observado usa `CacheService`; no hay reserva atómica bajo `LockService` antes de ejecutar la operación. Requisito sigue Pendiente.
- **AUD-NG-069:** generación y propagación de clave por solicitud lógica en `fetchApi`, con reintentos seguros. El código actual `js/api.js` no crea ni propaga clave de idempotencia y reintenta errores de red hasta dos veces. Requisito sigue Pendiente.
- **Arista nueva:** AUD-NG-071 → AUD-NG-069. La reserva atómica del servidor debe existir antes de permitir reintentos automáticos de mutaciones desde el cliente; evita la carrera en la que dos solicitudes con la misma clave ejecutan la escritura antes de persistir el resultado.
- **Relación con AUD-NG-006:** AUD-NG-006 conserva el alcance amplio de idempotencia por operación y se verifica una vez que las dos piezas anteriores estén integradas. La implementación de la reserva y la propagación no se repetirá como trabajo separado dentro de AUD-NG-006.
- **Límites:** no se eliminan requisitos originales ni se cambian estados; no se crea una auditoría duplicada; no se modificó código ni se ejecutaron pruebas de producto.
- **Fuentes vigentes:** `js/api.js` SHA `c54d23ad1fc84add9e204a0233d824a2bfcc8ed3`; `backend/user-service/Code.gs` SHA `85d12dad06826fdc37660f47d92e6976ff28bfe7`; backlog Otros blob SHA `24347c3776521c930391f89e0430910554bf233b`; auditoría previa reutilizada: AUD-NG-006 en el propio backlog.
===============================================================================


===============================================================================
## C1.415 — Clasificación de TASK-641 / AUD-NG-285

- TASK-641 se reclasifica de PM-00 provisional a PM-08 (Pruebas integrales, resiliencia y observabilidad); su alcance es el precache y ciclo de vida del Service Worker.
- Se reutiliza el expediente principal `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK03.md`, sección 4, AUD-NG-285. No se crea una auditoría duplicada.
- Vigencia verificada por igualdad de SHA: `sw.js` = `b031e9d0fdee0686f9bda54ba13b751122de827b`; `css/style.css` = `f1ff84312ce70949a58eaa099b2aad0ff0a59cb6`; `manifest.json` = `0caa5febfbd7fdbb88e9d174fa6623fb7daebb4e`. El Service Worker continúa solicitando `./css/styles.css`, no existente en el árbol; el archivo disponible es `css/style.css`.
- TASK-641 permanece Pendiente. No se cambió código ni se ejecutaron pruebas de navegador, instalación, activación u offline.
===============================================================================


===============================================================================
