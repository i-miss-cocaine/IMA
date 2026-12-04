- **Descripción del Alcance:** Implementar una resolución explícita por identificador de informe. Cada ID debe invocar el generador y fuente de datos declarados en el catálogo, aplicar sus filtros y producir uno de los formatos admitidos. Eliminar el enrutamiento basado únicamente en category y los resultados genéricos de muestra para informes institucionales reales. Rechazar IDs desconocidos o inactivos sin ejecutar un generador alternativo.
- **Criterios de Aceptación:** Cada ID del catálogo produce el informe correspondiente; REP-CONT-02/03/04 no devuelve el contenido de REP-CONT-01; REP-ACAD-02/03/04 no devuelve el contenido de REP-ACAD-01; los informes administrativos, de RRHH, tienda, cafetería y plataforma consultan su fuente correcta; los filtros y formatos declarados se aplican y validan; un ID desconocido/inactivo se rechaza.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-092 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-092] Implementar el generador académico invocado por el despachador
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-092 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** doPost, generateInstitutionalReport, getAcademicInstitutionalReportCatalog y reportId.
- **Descripción del Alcance:** Definir e integrar una implementación local de generación académica que corresponda a los informes REP-ACAD-01 a REP-ACAD-04 y a los identificadores académicos/administrativos asignados a este servicio. Mantener la autorización del despachador y evitar referencias a funciones no declaradas.
- **Criterios de Aceptación:** El símbolo invocado por doPost existe en el microservicio; cada ID académico genera el contenido correspondiente; una acción inválida devuelve un error controlado; existen pruebas de integración para los informes académicos sin alterar datos reales.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-093 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-093] Derivar el rol del catálogo académico exclusivamente de la sesión verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-093 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** validateRolePermission, doPost, getAcademicInstitutionalReportCatalog, requesterRole, authRole, _verifiedRole y rolesPermitidos.
- **Descripción del Alcance:** Eliminar la prioridad de requesterRole y authRole enviados por el cliente. Resolver el rol únicamente desde _verifiedRole asignado después de verificar la sesión firmada. Si no existe un rol verificado, denegar la consulta en lugar de asumir Director.
- **Criterios de Aceptación:** Alterar requesterRole/authRole no cambia el catálogo visible; el rol del resultado coincide con los claims de la sesión; una solicitud sin rol verificado se rechaza; las pruebas cubren intentos de suplantación con roles de mayor privilegio.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-094 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-094] Alinear los permisos de consulta y generación con los perfiles publicados en el catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-094 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; configuración MatrizPermisosRoles; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateRolePermission, getDynamicPermissionsForRole, MatrizPermisosRoles, getInstitutionalReportCatalog, generateInstitutionalReport y rolesPermitidos.
- **Descripción del Alcance:** Definir de forma trazable qué perfiles pueden consultar el catálogo y generar cada informe. Alinear ROLE_PERMISSIONS y la matriz dinámica con rolesPermitidos; incorporar validación de permisos por reportId también en el generador, sin confiar exclusivamente en que la interfaz o el catálogo oculten opciones.
- **Criterios de Aceptación:** Cada perfil anunciado tiene una concesión verificable y limitada; perfiles no autorizados reciben 403 en consulta y generación directa; un perfil autorizado para un informe no obtiene otros informes por cambiar reportId; la configuración efectiva queda documentada y cubierta por pruebas positivas y negativas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-095 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-095] Sustituir las pruebas de presencia textual por pruebas funcionales del catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-095 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** getInstitutionalReportCatalog, getAcademicInstitutionalReportCatalog, generateInstitutionalReport, validateRolePermission y triggerReportGeneration.
- **Descripción del Alcance:** Incorporar pruebas funcionales aisladas para cada identificador del catálogo, filtrado por rol, categorías, filtros, formatos, servicios de destino, informes inactivos, IDs desconocidos y acceso directo no autorizado. Utilizar datos de prueba aislados y no modificar hojas operativas.
- **Criterios de Aceptación:** La suite verifica resultados propios de cada ID; detecta la suplantación de rol; comprueba 403 para perfiles no autorizados; valida filtros y formatos; detecta despachos a funciones inexistentes; los casos negativos no generan escrituras persistentes.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-100 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-100] Implementar búsqueda y filtros visibles en el centro de informes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-100 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/ui-common.js; backend/user-service/Code.gs
- **Dependencias Expuestas:** renderReportsCenterUI, sendApiRequest, query, categoria, area y catalogMaster.
- **Descripción del Alcance:** Incorporar controles de búsqueda por nombre/descripción y filtros por categoría/área; transmitir sus valores al endpoint y actualizar las tarjetas sin duplicar definiciones. Incluir el área responsable en la búsqueda textual cuando query sea el criterio usado.
- **Criterios de Aceptación:** La búsqueda encuentra por nombre, descripción, categoría y área; los filtros pueden combinarse; limpiar criterios restaura los resultados autorizados; no se muestran informes fuera de los permisos del usuario.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-101 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-101] Auditar individualmente las 49 tareas históricas declaradas como completadas
- **Origen del Hallazgo:** `completadas_legacy.md` (49 registros históricos) y `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Severidad/Clasificación:** Alto (integridad funcional, seguridad y trazabilidad del estado del sistema).
- **Archivos Involucrados:** `completadas_legacy.md`; archivos fuente y pruebas identificados por cada requisito histórico; `Auditoria.txt`; `Pendientes.md`; `MapaDependencias.md`; `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Dependencias Expuestas:** Requisitos originales de las 49 tareas; módulos, funciones, variables, permisos, persistencia y pruebas relacionados, que deberán identificarse y verificarse individualmente durante cada lote.
- **Descripción del Alcance:** Ejecutar una auditoría técnica manual, individual y trazable de las 49 tareas del registro histórico, organizadas en los lotes A-H del plan. Contrastar cada requisito y criterio de aceptación con el código vigente en la rama de trabajo y con los cambios posteriores que pudieran sustituir, ampliar o retirar la implementación original. Evaluar calidad, seguridad, validaciones, casos límite, persistencia, concurrencia, manejo de errores, dependencias y pruebas pertinentes. Registrar cada hallazgo en `Auditoria.txt` con evidencia técnica, severidad e impacto; convertir todo hallazgo que requiera acción en una tarea concreta, verificable y vinculada al registro de auditoría dentro de `Pendientes.md`. No modificar código fuente ni reescribir las marcas o el contenido histórico de `completadas_legacy.md`.
- **Criterios de Aceptación:** Las 49 tareas cuentan con evaluación individual y estado de auditoría sustentado; cada conclusión incluye rutas, rangos de líneas y referencias de cambios o pruebas cuando existan; todos los hallazgos accionables tienen una tarea derivada vinculada; los registros históricos se conservan íntegros; no se modifica código fuente durante la auditoría; ningún estado se declara completado sin evidencia suficiente y aprobación del usuario.
- **Estado:** [ ] En Ejecución

---

<!-- ID: AUD-NG-102 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-102] Preservar parcial y unidad en la clave de persistencia granular
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-102
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** updateAcademicConfig, finalConfigMap, oldRow, ConfiguracionAcademica.
- **Descripción del Alcance:** La clave de finalConfigMap y la búsqueda oldRow omiten parcial y unidad. El guardado puede reutilizar la fila de otro parcial/unidad y la reescritura seguida de deleteRows elimina las filas que colisionan.
- **Criterios de Aceptación:** La clave y la búsqueda incluyen todas las dimensiones de identidad del registro; dos parciales/unidades distintos permanecen independientes; actualizar una fila no modifica ni elimina otra; pruebas cubren inserción y actualización.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-103 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-103] Preservar parcial, tema y unidad al cargar y guardar el constructor docente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-103
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/teacher.js; backend/academic-service/Code.gs
- **Dependencias Expuestas:** loadAcademicAdminData, confirmedAssignments, hierarchicalAssignments, getAcademicConfig, updateAcademicConfig.
- **Descripción del Alcance:** La carga transforma GranularConfig y descarta parcial y tema; el guardado asigna temas General y toma UnidadActual de la primera asignación. El backend ignora entry.unidad y aplica una unidad común. Además, la carga no filtra el conjunto por parcial seleccionado.
- **Criterios de Aceptación:** Cargar y volver a guardar sin cambios conserva exactamente los registros; cambiar un parcial no reetiqueta los demás; cada fila conserva tema y unidad; una asignación no hereda la unidad de la primera fila.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-104 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-104] Corregir el uso del almacén IndexedDB del dashboard estudiantil
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-104
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/persistence.js; js/student.js
- **Dependencias Expuestas:** PersistenceManager.STORES/get/set/delete, fetchAllActivities, academic-scope-updated.
- **Descripción del Alcance:** fetchAllActivities usa cache_estudiante_dashboard_<userId> como primer argumento de get/set, es decir, como nombre de object store. PersistenceManager solo crea el almacén fijo cache_estudiante_dashboard. La lectura está fuera del try principal y puede abortar la carga; el listener invalida el almacén fijo, no el nombre dinámico.
- **Criterios de Aceptación:** Usar un almacén fijo declarado y pasar el userId como key; get/set/delete comparten el mismo contrato; el evento invalida solo la entrada del usuario; un fallo de caché no impide la consulta al servidor ni deja isFetchingActivities bloqueado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-106 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-106] Vincular el grado y la sección consultados con la identidad estudiantil verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-106
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateContextualAccess, validateRolePermission, getAcademicConfig, doPost.
- **Descripción del Alcance:** Estudiante y Alumno tienen permiso para getAcademicConfig. El control contextual no valida grado/sección; getAcademicConfig confía en esos valores del payload y los filtros ausentes actúan como comodines. Aunque el despachador añade _verifiedUserId, la función no lo usa para derivar el alcance.
- **Criterios de Aceptación:** El estudiante solo obtiene la configuración de su grado/sección; alterar u omitir esos filtros no amplía el acceso; el servidor deriva el ámbito desde el perfil autenticado o rechaza ámbitos ajenos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-109 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-109] Añadir pruebas funcionales de regresión para el lote académico histórico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-109
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; tests/regression/modular-dashboard-suite.js; nueva suite de regresión
- **Dependencias Expuestas:** Persistencia granular, RBAC/ABAC, historial, IndexedDB y navegación.
- **Descripción del Alcance:** Las dos suites existentes no contienen pruebas conductuales para UNIF-001, FIX-001, HIST-001, AUTH-001, PROF-001 o NAV-001, ni ejercitan getAcademicConfig, updateAcademicConfig o getAcademicHistory para validar sus contratos.
- **Criterios de Aceptación:** Las pruebas cubren conservación entre parciales/unidades, aislamiento de profesor y estudiante, lectura del historial por roles, aislamiento de caché por usuario y navegación con una o varias secciones; fallan ante los defectos registrados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-110 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-110] Garantizar la liberación del bloqueo de carga ante fallos de caché
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-110 (LOOP-001).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/student.js`; `js/persistence.js`; pruebas de regresión del dashboard estudiantil.
- **Dependencias Expuestas:** `fetchAllActivities`, `isFetchingActivities`, `PersistenceManager.get`, `PersistenceManager.init`, IndexedDB y evento `academic-scope-updated`.
- **Descripción del Alcance:** El bloqueo `isFetchingActivities` se activa antes de consultar la caché, pero la llamada `await PersistenceManager.get(cacheKeyDashboard)` está fuera del bloque `try/finally`. Si la inicialización de IndexedDB o la consulta rechaza la promesa, la función sale antes de ejecutar el `finally` y deja el bloqueo activado. Reorganizar el flujo para que toda operación posterior a la activación del bloqueo quede protegida por una liberación garantizada; ante un fallo de caché, permitir continuar con la carga remota o mostrar un error recuperable sin dejar el dashboard bloqueado. No duplicar ni sustituir el alcance de AUD-NG-104, que aborda el nombre inválido del almacén IndexedDB.
- **Criterios de Aceptación:** Una excepción/rechazo simulado en `PersistenceManager.get` o `init` no deja `isFetchingActivities` en `true`; una llamada posterior a `fetchAllActivities` puede ejecutarse; no se produce rechazo no controlado; el camino normal conserva el renderizado desde caché y la sincronización remota; las pruebas cubren éxito, caché ausente y error de IndexedDB.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-111 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-111] Validar el esquema de las hojas académicas existentes sin pérdida de datos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-111 (DB-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión del esquema académico.
