- Comprobar que REP-ACAD-01 aplica anoLectivo/grado/seccion/periodo, que no devuelve alumnos ficticios cuando no hay datos y que REP-ACAD-02 genera el informe de riesgo que declara.
- Probar roles Director, Coordinador, Profesor y Subdirector; acceso autorizado al informe y rechazo 403 fuera del ámbito. La UI no debe llamar una acción que RBAC rechaza.
- Verificar exportación frente a la misma consulta tabular, filtros, totales, período y metadatos; no aceptar includes() como prueba.
- Reprobar F11-Task08 con datos reales aislados: materias reprobadas y tareas pendientes deben salir de registros persistidos, no de mockFailingSubjects/mockMissingTasks del payload.

### TASK-235 - Motor de tendencias históricas
- Incluir series académicas por parcial, año lectivo, área, asignatura, grado, sección, programa e idioma cuando la dimensión sea válida.
- Comparar solo períodos equivalentes; marcar períodos incompletos y no convertir ausencia de datos en cero.
- Los promedios por área/programa deben usar la definición y versión del indicador vigente para cada período y coincidir con el informe individual.

### TASK-237 - Exportación universal CSV/XLSX
- Incorporar exportación del informe analítico académico real para Dirección y Coordinación, con los mismos filtros/dimensiones que la consulta en pantalla.
- Exportar datos fuente/agrupaciones y metadatos de período, filtros, fecha de generación y usuario/rol; comprobar igualdad entre pantalla y archivo.
- No reutilizar como analítica la exportación docente que suma tareas/exámenes ni aceptar un archivo con extensión/formato no coincidente.

### AUD-NG-167 - Fuente única e integridad de calificaciones
- La analítica debe consumir calificaciones de la fuente canónica y unir EvaluacionID/UserID con los metadatos académicos correctos. No inferir nombre, grado o sección desde columnas de CalificacionesEstudiantes que contienen EvaluationID, UserID y NotaObtenida.
- Mantener exclusión de borradores/no publicadas y reglas de promedio publicadas; no convertir entregas o notas pendientes en cero.

### AUD-NG-158 - Autorización por ámbito académico
- getCurricularAnalyticsReport está permitido en ROLE_PERMISSIONS para Administrador/Director, pero no para Coordinador ni Profesor, aunque el controlador esté en js/teacher.js. Definir los roles requeridos y validar alcance institucional/curricular en servidor.
- Los filtros por grado, sección, programa, idioma y asignatura nunca deben ampliar el ámbito de datos autorizado.

### F11-Task08 - Alertas tempranas (marcada completada)
- Sustituir mockFailingSubjects y mockMissingTasks por consultas reales de calificaciones publicadas y entregas de tareas.
- Filtrar asistencia, matrículas, notas y tareas por anolectivo y periodo; la clave de deduplicación debe incluir el año lectivo para no suprimir alertas de ciclos distintos.
- No presentar NotificadoA como notificación enviada: integrar un canal verificable y registrar resultado/reintento; mantener la creación de caso de seguimiento cuando corresponda.
- Probar umbrales, exclusiones, deduplicación, cierre/reactivación y consistencia con el reporte de riesgo.

Hallazgo nuevo: ninguno; se amplían tareas existentes. Progreso de auditoría: 23/183 identificadores únicos; 160 pendientes. Siguiente tarea: TAREA-18.

HALLAZGO TAREA-18 - RECURSOS REUTILIZABLES Y PROYECTOS INTERDISCIPLINARIOS (2026-11-05)

### [AUD-NG-171] Completar catálogo reutilizable, versionado y relaciones de proyectos interdisciplinarios
- Severidad: Medio (P2).
- Origen: Auditoría TAREA-18 de completadas.md; archivos backend/academic-service/Code.gs, js/teacher.js y teacher-dashboard.html.
- Problema: el backend solo registra filas básicas en RecursosEducativosReutilizables y ProyectosInterdisciplinarios. Los proyectos guardan departamentos como texto, no enlazan RecursoID ni versiones; el año lectivo está fijado en 2026. El campo Version es texto suministrado por el cliente, sin historial ni linaje; manageReusableResource siempre hace appendRow incluso cuando recibe recursoId, por lo que no actualiza ni evita duplicados. El controlador docente busca un modal ausente en teacher-dashboard.html. No se demuestra integración de recursos con actividades publicadas ni preservación de la versión histórica usada.
- Alcance: catálogo con referencias curriculares canónicas (área, asignatura, grado, tema, idioma); filtros efectivos; versionado append-only con relación padre/hija, autor verificado, fecha y estado; proyectos interdisciplinarios con departamentos/áreas por ID, año lectivo, líder verificado y relación explícita a múltiples recursos/versiones; permisos por recurso/proyecto; UI operativa en teacher-dashboard; prevención de duplicados y pruebas de integridad/historial.
- Criterios: un recurso se localiza por todas sus dimensiones; proyecto enlaza varios recursos de varias áreas; cada cambio genera nueva versión sin alterar referencias de actividades históricas; reutilización no duplica archivos Drive ni rompe ACL; autoría y permisos derivan de claims verificados; no existen IDs duplicados ni proyectos huérfanos; pruebas cubren dos áreas, dos docentes, versiones y periodos históricos.
- Relacionadas: AUD-NG-164 (catálogo curricular maestro), AUD-NG-158 (ABAC y actor verificado), TASK-296 (XSS, validación de enlaces y privacidad de Drive).
- Estado: [ ] Pendiente

### Ampliación de AUD-NG-164 - Catálogo curricular maestro
- RecursosEducativosReutilizables debe referenciar IDs canónicos de área/asignatura/grado/programa/idioma; no almacenar nombres libres como relaciones definitivas.
- Validar referencias activas y compatibilidad curricular antes de registrar o versionar un recurso; preservar las etiquetas históricas al desactivar o versionar un catálogo.

### Ampliación de AUD-NG-158 - ABAC y autoría
- getReusableResourceCatalog/manageReusableResource están permitidas para Profesor, pero no implementan autorización por área, autor, departamento ni recurso; el catálogo devuelve todos los recursos activos si no se envían filtros.
- Derivar autorId/liderProyectoId del usuario verificado; la UI envía currentUser.nombre y el backend acepta autorId del payload.
- Verificar acceso al recurso/proyecto antes de listar, modificar, versionar o reutilizar; definir permisos de Coordinación para proyectos compartidos entre departamentos.

### Ampliación de TASK-296 - XSS y enlaces de archivos
- El catálogo docente inserta titulo, area, asignatura, tema, version y urlDrive directamente en innerHTML; manageReusableResource acepta esos valores desde payload. Aplicar escape de salida por contexto y sanitización de contenido.
- Validar urlDrive con allowlist de dominios/esquemas HTTPS y comprobar ID/ACL del archivo Drive; rechazar javascript:, data:, URLs externas no permitidas y enlaces sin permiso.
- Añadir rel="noopener noreferrer" a enlaces target=_blank y pruebas de XSS almacenado usando título/tema/URL maliciosos.

Nota de secuencia: TAREA-15 registró que no debía crearse AUD-NG-170 porque sus brechas ya estaban cubiertas por tareas previas. Ese ID permanece sin asignar. AUD-NG-171 corresponde a un hallazgo nuevo y distinto de TAREA-18.

Progreso de auditoría: 24/183 identificadores únicos; 159 pendientes. Siguiente tarea: TAREA-19.

HALLAZGO TAREA-19 - MIGRACIÓN CURRICULAR SIN PÉRDIDA DE DATOS (2026-11-05)

### [AUD-NG-172] Implementar migración curricular transaccional con prevalidación y rollback verificable
- Severidad: Alto (P1).
- Origen: Auditoría TAREA-19 de completadas.md; backend/academic-service/Code.gs, js/teacher.js y teacher-dashboard.html.
- Problema: getCurricularEquivalences ignora PlanesEstudio/PlanAsignaturas y asigna cada asignatura a sí misma como MapeadoExacto, sin comparar plan origen/destino ni revisión. executeCurricularMigration no utiliza equivalenciasMap, no modifica registros, no detecta duplicados/huérfanos, no compara antes/después y aun así devuelve success en modo REAL. No existe rollback curricular ni snapshot de las tablas/boletines afectados. El controlador UI no tiene modal en teacher-dashboard.html.
- Alcance: consultar planes y relaciones reales; generar mapeos exactos/probables/ambiguos/no encontrados con revisión manual; prevalidar IDs/códigos, relaciones huérfanas, duplicados, matrículas, calificaciones y boletines; producir informe y snapshot verificable antes de cualquier escritura; ejecutar cambios aprobados de forma idempotente y con registro de migración; comparar antes/después; revertir al estado exacto con conservación de operaciones posteriores; UI de administración con confirmación y permisos server-side.
- Criterios: ninguna equivalencia ambigua se aplica automáticamente; todo registro queda vinculado al destino o explícitamente pendiente; los códigos de estudiante, notas históricas y boletines emitidos permanecen íntegros; duplicados/huérfanos se detectan antes de ejecutar; el reporte contiene totales, diferencias y checksum; modo REAL no puede responder éxito si no aplicó cambios; rollback restaura el snapshot y conserva delta posterior; pruebas con fixtures cubren migración, interrupción y reversión.
- Relacionadas: AUD-NG-164 (catálogo y planes), AUD-NG-167 (calificaciones históricas), TASK-078 (rollback general y delta post-corte), AUD-NG-158 (RBAC/actor verificado).

### Ampliación de AUD-NG-164 - Catálogo y planes curriculares
- Usar PlanesEstudio y PlanAsignaturas como fuente de pertenencia de asignaturas a cada plan. No inferir equivalencia por identidad global de AsignaturaID ni mapear todas las filas del catálogo al mismo plan.
- Persistir equivalencias entre planOrigenId/planDestinoId con estado de revisión, responsable, fecha y evidencia.

### Ampliación de AUD-NG-167 - Integridad de calificaciones y boletines históricos
- La migración debe preservar las claves contextuales de calificación, notas publicadas, estados, historial de rectificaciones y boletines/documentos emitidos. Validar referencias a estudiante, evaluación, asignatura, grado, sección, año y periodo antes/después.
- Comparar conteos y checksums de registros históricos; ninguna nota o documento oficial puede reescribirse silenciosamente.

### Ampliación de TASK-078 - Rollback y delta
- Aplicar los principios de snapshot previo, exportación delta posterior al corte, orden causal, autorización y acta de reversión a las migraciones curriculares. TASK-078 sigue cubriendo rollback operativo general; AUD-NG-172 define el flujo específico de mapeo y migración curricular.

### Ampliación de AUD-NG-158 - Autorización de migración
- getCurricularEquivalences/executeCurricularMigration aparecen en permisos de Director/Admin, pero el controlador está en js/teacher.js. Mantener ejecución exclusivamente en roles autorizados, derivar actor de sesión verificada y bloquear cualquier intento de ejecutar migración desde Profesor/Coordinador sin permiso explícito.

### Ampliación de TASK-296 - Salida segura del panel de migración
- Escapar nombre/código de asignatura al renderizar equivalencias en el panel y validar los datos mostrados para evitar inyección HTML almacenada desde el catálogo curricular.

Hallazgo nuevo: AUD-NG-172. Progreso de auditoría: 25/183 identificadores únicos; 158 pendientes. Siguiente tarea: TAREA-20.

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-20 (2026-11-05)

No se crea AUD-NG nuevo. Se amplían tareas pendientes existentes, sin borrar ni reescribir sus registros originales.

### AUD-NG-011 - Aislamiento y despliegue real de microservicios por área
- El registro de AreasCurricularesExtensiones y de InstanciasMicroserviciosAcademicos no constituye despliegue. Exigir evidencia del proyecto Apps Script, deploymentId/URL real, fuente de datos, identidad de ejecución, ACL y endpoint accesible.
- deployAcademicMicroserviceInstance no puede escribir estado Activo ni diagnostics.connectivityCheck=PASS por defecto. Debe verificar la instancia real y mantener estados separados y coherentes entre área y deployment; no puede registrar la instancia Activo y dejar el área Inactivo_PendientePruebas.
- runCurricularAreaServiceTests debe ejecutar conectividad, autenticación/RBAC, esquema, aislamiento, integridad y regresión contra el servicio/área concretos. Prohibido devolver PASS constantes o activar por resultados simulados.
- toggleCurricularAreaStatus no puede saltarse la puerta de pruebas. La activación requiere evidencia vigente de suite exitosa y deployment verificado; las rutas de despliegue y activación deben compartir la misma política.
- El enrutador debe resolver el servicio de área por catálogo versionado y endpoint verificado; el flujo actual fetchApi solo consulta SERVICE_URLS[service].
- La desactivación debe sincronizar el estado del área, instancias, endpoints, permisos, asignaciones y coordinaciones; no dejar deployments activos huérfanos.

### AUD-NG-164 - Catálogo curricular maestro y relaciones
- Consolidar CURRICULAR_AREAS_CATALOG, CURRICULAR_SPECIALIZED_SERVICES, ACADEMIC_DEPARTMENTS_CATALOG, AreasCurricularesExtensiones y el catálogo institucional en una fuente canónica sincronizada. Resolver IDs divergentes (AREA-01…AREA-12 frente a AREA-MATH/AREA-COMUNICATION, etc.) y códigos repetidos/ausentes.
- Validar unicidad de areaId, código, serviceKey y pertenencia a departamento; validar formatos y referencias de serviceUrl/herramientas. No aceptar campos críticos opcionales sin estado explícito de configuración incompleta.
- La actualización de un areaId existente no debe sobrescribir silenciosamente URL, herramientas, departamento, estado o metadatos. Incorporar versión, historial de cambios y previsualización de diferencias.
- Los catálogos y consultas deben distinguir Activo, Inactivo_PendientePruebas e Inactivo. No convertir estado vacío automáticamente en Activo ni exponer áreas desactivadas como habilitadas.
- La baja lógica debe preservar referencias históricas consultables, pero impedir nuevas asignaciones/operaciones y registrar qué dependencias permanecen asociadas.

### AUD-NG-158 - Autorización contextual de asignaciones docentes
- assignTeacherToAcademicArea debe validar en servidor la existencia y estado Activo del areaId antes de crear/reactivar una asignación.
- getAcademicAreaCoordinationScope y las decisiones ABAC deben excluir áreas inactivas para operaciones vigentes, manteniendo las referencias históricas en consultas de auditoría autorizadas.
- Desactivar un área debe impedir nuevas asignaciones y coordinaciones y definir la transición de las existentes con actor, motivo y vigencia; no borrar su historial.
- Probar intentos con areaId inexistente/inactivo, coordinador fuera de ámbito, docente asignado a área desactivada y usuario sin permiso.

Hallazgo nuevo: ninguno; las brechas se corresponden con AUD-NG-011, AUD-NG-164 y AUD-NG-158. Progreso: 26/183 identificadores únicos auditados; 157 pendientes. Siguiente tarea: FASE2-T17.

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE FASE2-T17 (2026-11-05)

No se crea AUD-NG nuevo. Las brechas se vinculan a tareas existentes.

### TASK-062 - Versionado e invalidación reactiva de configuraciones
- Unificar SERVICE_VERSIONS, SERVICE_REGISTRY, getSharedConfigVersion, getSharedConfigurationsCatalog y getServiceHealthReport en una fuente autoritativa. Resolver la divergencia entre 1.0.0, v8.4.0 y las versiones indicadas en comentarios/endpoints; incluir DEVELOPER o rechazar servicios no registrados.
- Sustituir el comparador que ignora patch por comparación SemVer estricta (major/minor/patch y política explícita de prerelease); rechazar versiones malformadas y serviceName desconocidos. Ejemplo de regresión obligatoria: servicio 1.0.0 debe ser incompatible con minVersion 1.0.1.
- Incorporar handshake de versión en fetchApi: enviar versión del cliente/contrato, consultar versión autoritativa y bloquear acciones incompatibles antes de operar. No continuar silenciosamente ante endpoint sin versión, servicio desconocido o catálogo indisponible.
