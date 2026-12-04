- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-100 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/ui-common.js; backend/user-service/Code.gs
- **Dependencias Expuestas:** renderReportsCenterUI, sendApiRequest, query, categoria, area y catalogMaster.
- **Descripción del Alcance:** Incorporar controles de búsqueda por nombre/descripción y filtros por categoría/área; transmitir sus valores al endpoint y actualizar las tarjetas sin duplicar definiciones. Incluir el área responsable en la búsqueda textual cuando query sea el criterio usado.
- **Criterios de Aceptación:** La búsqueda encuentra por nombre, descripción, categoría y área; los filtros pueden combinarse; limpiar criterios restaura los resultados autorizados; no se muestran informes fuera de los permisos del usuario.
- **Estado:** [ ] Pendiente

---

---

## TAREA DE AUDITORÍA DE CONTINUIDAD — COMPLETADAS_LEGACY (2026-11-04)

### [AUD-NG-101] Auditar individualmente las 49 tareas históricas declaradas como completadas
- **Origen del Hallazgo:** `completadas_legacy.md` (49 registros históricos) y `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Severidad/Clasificación:** Alto (integridad funcional, seguridad y trazabilidad del estado del sistema).
- **Archivos Involucrados:** `completadas_legacy.md`; archivos fuente y pruebas identificados por cada requisito histórico; `Auditoria.txt`; `Pendientes.md`; `MapaDependencias.md`; `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Dependencias Expuestas:** Requisitos originales de las 49 tareas; módulos, funciones, variables, permisos, persistencia y pruebas relacionados, que deberán identificarse y verificarse individualmente durante cada lote.
- **Descripción del Alcance:** Ejecutar una auditoría técnica manual, individual y trazable de las 49 tareas del registro histórico, organizadas en los lotes A-H del plan. Contrastar cada requisito y criterio de aceptación con el código vigente en la rama de trabajo y con los cambios posteriores que pudieran sustituir, ampliar o retirar la implementación original. Evaluar calidad, seguridad, validaciones, casos límite, persistencia, concurrencia, manejo de errores, dependencias y pruebas pertinentes. Registrar cada hallazgo en `Auditoria.txt` con evidencia técnica, severidad e impacto; convertir todo hallazgo que requiera acción en una tarea concreta, verificable y vinculada al registro de auditoría dentro de `Pendientes.md`. No modificar código fuente ni reescribir las marcas o el contenido histórico de `completadas_legacy.md`.
- **Criterios de Aceptación:** Las 49 tareas cuentan con evaluación individual y estado de auditoría sustentado; cada conclusión incluye rutas, rangos de líneas y referencias de cambios o pruebas cuando existan; todos los hallazgos accionables tienen una tarea derivada vinculada; los registros históricos se conservan íntegros; no se modifica código fuente durante la auditoría; ningún estado se declara completado sin evidencia suficiente y aprobación del usuario.
- **Estado:** [ ] En Ejecución


---

## HALLAZGOS DERIVADOS DE LA AUDITORÍA - LOTE A (2026-11-04)

### [AUD-NG-102] Preservar parcial y unidad en la clave de persistencia granular
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-102
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** updateAcademicConfig, finalConfigMap, oldRow, ConfiguracionAcademica.
- **Descripción del Alcance:** La clave de finalConfigMap y la búsqueda oldRow omiten parcial y unidad. El guardado puede reutilizar la fila de otro parcial/unidad y la reescritura seguida de deleteRows elimina las filas que colisionan.
- **Criterios de Aceptación:** La clave y la búsqueda incluyen todas las dimensiones de identidad del registro; dos parciales/unidades distintos permanecen independientes; actualizar una fila no modifica ni elimina otra; pruebas cubren inserción y actualización.
- **Estado:** [ ] Pendiente

### [AUD-NG-103] Preservar parcial, tema y unidad al cargar y guardar el constructor docente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-103
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/teacher.js; backend/academic-service/Code.gs
- **Dependencias Expuestas:** loadAcademicAdminData, confirmedAssignments, hierarchicalAssignments, getAcademicConfig, updateAcademicConfig.
- **Descripción del Alcance:** La carga transforma GranularConfig y descarta parcial y tema; el guardado asigna temas General y toma UnidadActual de la primera asignación. El backend ignora entry.unidad y aplica una unidad común. Además, la carga no filtra el conjunto por parcial seleccionado.
- **Criterios de Aceptación:** Cargar y volver a guardar sin cambios conserva exactamente los registros; cambiar un parcial no reetiqueta los demás; cada fila conserva tema y unidad; una asignación no hereda la unidad de la primera fila.
- **Estado:** [ ] Pendiente

### [AUD-NG-104] Corregir el uso del almacén IndexedDB del dashboard estudiantil
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-104
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/persistence.js; js/student.js
- **Dependencias Expuestas:** PersistenceManager.STORES/get/set/delete, fetchAllActivities, academic-scope-updated.
- **Descripción del Alcance:** fetchAllActivities usa cache_estudiante_dashboard_<userId> como primer argumento de get/set, es decir, como nombre de object store. PersistenceManager solo crea el almacén fijo cache_estudiante_dashboard. La lectura está fuera del try principal y puede abortar la carga; el listener invalida el almacén fijo, no el nombre dinámico.
- **Criterios de Aceptación:** Usar un almacén fijo declarado y pasar el userId como key; get/set/delete comparten el mismo contrato; el evento invalida solo la entrada del usuario; un fallo de caché no impide la consulta al servidor ni deja isFetchingActivities bloqueado.
- **Estado:** [ ] Pendiente

### [AUD-NG-105] Alinear el contrato de almacenamiento, permisos y lectura del historial académico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-105
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; js/student.js
- **Dependencias Expuestas:** ROLE_PERMISSIONS, saveToAcademicHistory, getAcademicHistory, fetchAcademicHistory.
- **Descripción del Alcance:** saveToAcademicHistory crea IDs hist-XXXX en la primera columna y profesorId en la octava, sin studentId. getAcademicHistory compara verifiedUserId con r[0]. Además, getAcademicHistory está permitido para Alumno, pero no para Estudiante, aunque el dashboard estudiantil invoca la acción. La función también permite que Padre/Tutor/Responsable y Profesor consulten usando estudianteId, grado y sección del payload; validateContextualAccess en ACADEMIC solo restringe Estudiante/Alumno y no valida vínculo familiar ni asignación docente. Si se omiten los filtros, el historial puede quedar sin acotar.
- **Criterios de Aceptación:** Definir si el historial es de asignaciones por grupo o individual; alinear esquema, filtro y permisos; la lectura usa una columna de identidad real o un alcance institucional validado; Estudiante/Alumno solo consultan su historial; Padre/Tutor/Responsable solo consultan estudiantes vinculados activamente; Profesor solo consulta estudiantes de sus asignaciones activas; omitir o manipular estudianteId/grado/sección nunca amplía el acceso.
- **Ampliación C1.73:** Se confirma que getAcademicHistory solo fuerza verifiedUserId para Estudiante/Alumno. La matriz permite la acción a Padre/Tutor/Responsable y Profesor, pero el control contextual académico no comprueba sus relaciones/ámbitos. Se amplía este hallazgo existente; no se crea ID duplicado.
- **Estado:** [ ] Pendiente

### [AUD-NG-106] Vincular el grado y la sección consultados con la identidad estudiantil verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-106
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateContextualAccess, validateRolePermission, getAcademicConfig, doPost.
- **Descripción del Alcance:** Estudiante y Alumno tienen permiso para getAcademicConfig. El control contextual no valida grado/sección; getAcademicConfig confía en esos valores del payload y los filtros ausentes actúan como comodines. Aunque el despachador añade _verifiedUserId, la función no lo usa para derivar el alcance.
- **Criterios de Aceptación:** El estudiante solo obtiene la configuración de su grado/sección; alterar u omitir esos filtros no amplía el acceso; el servidor deriva el ámbito desde el perfil autenticado o rechaza ámbitos ajenos.
- **Estado:** [ ] Pendiente

### [AUD-NG-107] Aplicar la validación de grado del estudiante antes de autorizar recursos por tema
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-107
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/config.js
- **Dependencias Expuestas:** SUBJECT_GRADE_MAP, isContentAuthorized, GLOBAL_SCOPE.
- **Descripción del Alcance:** Cuando contentTopic coincide con TemaActual, isContentAuthorized retorna true antes de ejecutar la validación Tier 2 que compara asignatura y contentGrade con el grado del usuario. Con metadata incompleta, el mapa de grado no se aplica en esa rama.
- **Criterios de Aceptación:** Las restricciones del perfil se aplican antes de cualquier retorno de autorización; un recurso temático de una asignatura ajena al grado se rechaza incluso si el tema coincide; pruebas cubren metadata presente y ausente.
- **Estado:** [ ] Pendiente

### [AUD-NG-108] Aislar la configuración académica por el profesor autenticado
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-108
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateContextualAccess, validateRolePermission, getAcademicConfig, updateAcademicConfig, _verifiedUserId.
- **Descripción del Alcance:** El rol Profesor puede leer y actualizar la configuración, pero getAcademicConfig confía en payload.profesorId y updateAcademicConfig en fullScope.profesorId. El control contextual no vincula esos campos con _verifiedUserId.
- **Criterios de Aceptación:** Para Profesor, el backend deriva profesorId de la sesión y rechaza IDs de terceros; los roles administrativos usan una política explícita; pruebas negativas demuestran que un docente no puede leer ni modificar la configuración de otro.
- **Estado:** [ ] Pendiente

### [AUD-NG-109] Añadir pruebas funcionales de regresión para el lote académico histórico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-109
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; tests/regression/modular-dashboard-suite.js; nueva suite de regresión
- **Dependencias Expuestas:** Persistencia granular, RBAC/ABAC, historial, IndexedDB y navegación.
- **Descripción del Alcance:** Las dos suites existentes no contienen pruebas conductuales para UNIF-001, FIX-001, HIST-001, AUTH-001, PROF-001 o NAV-001, ni ejercitan getAcademicConfig, updateAcademicConfig o getAcademicHistory para validar sus contratos.
- **Criterios de Aceptación:** Las pruebas cubren conservación entre parciales/unidades, aislamiento de profesor y estudiante, lectura del historial por roles, aislamiento de caché por usuario y navegación con una o varias secciones; fallan ante los defectos registrados.
- **Estado:** [ ] Pendiente



### [AUD-NG-110] Garantizar la liberación del bloqueo de carga ante fallos de caché
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-110 (LOOP-001).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/student.js`; `js/persistence.js`; pruebas de regresión del dashboard estudiantil.
- **Dependencias Expuestas:** `fetchAllActivities`, `isFetchingActivities`, `PersistenceManager.get`, `PersistenceManager.init`, IndexedDB y evento `academic-scope-updated`.
- **Descripción del Alcance:** El bloqueo `isFetchingActivities` se activa antes de consultar la caché, pero la llamada `await PersistenceManager.get(cacheKeyDashboard)` está fuera del bloque `try/finally`. Si la inicialización de IndexedDB o la consulta rechaza la promesa, la función sale antes de ejecutar el `finally` y deja el bloqueo activado. Reorganizar el flujo para que toda operación posterior a la activación del bloqueo quede protegida por una liberación garantizada; ante un fallo de caché, permitir continuar con la carga remota o mostrar un error recuperable sin dejar el dashboard bloqueado. No duplicar ni sustituir el alcance de AUD-NG-104, que aborda el nombre inválido del almacén IndexedDB.
- **Criterios de Aceptación:** Una excepción/rechazo simulado en `PersistenceManager.get` o `init` no deja `isFetchingActivities` en `true`; una llamada posterior a `fetchAllActivities` puede ejecutarse; no se produce rechazo no controlado; el camino normal conserva el renderizado desde caché y la sincronización remota; las pruebas cubren éxito, caché ausente y error de IndexedDB.
- **Estado:** [ ] Pendiente

### [AUD-NG-111] Validar el esquema de las hojas académicas existentes sin pérdida de datos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-111 (DB-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión del esquema académico.
- **Dependencias Expuestas:** `getOrCreateSheet`, `ConfiguracionAcademica`, `HistorialAcademico`, `updateAcademicConfig`, `saveToAcademicHistory` y SpreadsheetApp.
- **Descripción del Alcance:** `getOrCreateSheet` crea los encabezados de nueve columnas para `ConfiguracionAcademica` y ocho para `HistorialAcademico` únicamente cuando la hoja no existe. Si la hoja ya existe, no valida nombres, orden ni cantidad de columnas y las funciones consumidoras asumen índices fijos. Implementar una comprobación explícita del esquema existente y un procedimiento de migración no destructivo o un error controlado cuando detecte incompatibilidades. Preservar íntegramente los registros existentes y mantener el almacenamiento granular por fila, sin serializar arreglos JSON en celdas.
- **Criterios de Aceptación:** Hojas nuevas y existentes válidas conservan exactamente los encabezados y orden esperados (9/8 columnas); una hoja con encabezados incompatibles no se modifica silenciosamente ni provoca escrituras desplazadas; toda migración conserva y contabiliza los registros; las pruebas verifican esquema correcto, esquema heredado, filas adicionales y ausencia de pérdida de datos/serialización JSON.
- **Estado:** [ ] Pendiente

### [AUD-NG-112] Verificar CORS real del endpoint académico vigente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-112 (CORS-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`; `js/config.js`; pruebas de integración del endpoint ACADEMIC.
- **Dependencias Expuestas:** `fetchApi`, `SERVICE_URLS`, `syncAcademicScope`, endpoint `ACADEMIC/getAcademicConfig` y despliegue de Google Apps Script.
- **Descripción del Alcance:** El encabezado `Content-Type: text/plain` está implementado, pero no se encontró evidencia de una prueba de integración desde el origen web real. Además, la ruta histórica `USER/getAcademicConfig` fue sustituida por `ACADEMIC/getAcademicConfig` tras la modularización del servicio académico. Verificar el flujo vigente desde el navegador contra el despliegue de prueba y documentar el resultado sin modificar datos productivos.
- **Criterios de Aceptación:** Una petición POST desde el origen autorizado usa `text/plain`, no requiere preflight OPTIONS por encabezados no simples, llega al endpoint ACADEMIC vigente, recibe JSON válido y no produce `TypeError: Failed to fetch`; la prueba utiliza datos de lectura y no modifica la hoja productiva; el resultado y el despliegue probado quedan identificados.
- **Estado:** [ ] Pendiente


