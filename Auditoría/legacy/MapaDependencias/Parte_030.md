### Identidad y sesión
- `js/auth.js:138-160` recibe USER/loginUser y construye currentUser sin conservar sessionToken.
- `js/api.js:39-58` solo agrega requesterUserId/requesterRole; el body JSON no incluye sessionToken/authToken/token.
- USER `validateRolePermission:1253-1261` verifica rol autenticado antes del bypass de acciones especiales; ACADEMIC `validateRolePermission:524+` requiere token para acciones no públicas.
- **Corrección de mapa:** la afirmación general «js/api.js incorpora sessionToken» es incorrecta para el HEAD C1.296. AUD-NG-001 sigue abierto y se amplía; no afirmar propagación efectiva.

### USER — tickets
- `PUBLIC_ACTIONS:922-924` incluye nueve acciones públicas. La lista de bypass autenticado en `validateRolePermission:1259-1261` incluye submitProblemTicket/getProblemTickets/replyProblemTicket y evita RBAC/contexto después de verificar sesión.
- `submitProblemTicket:400+` persiste userId/nombre/rol del payload, no claims.
- `getProblemTickets:470+` filtra por currentUserId solo si está presente; omitir userId permite obtener todos los tickets (las notas internas se filtran para no administradores).
- `replyProblemTicket:603+` comprueba propiedad solo si currentUserId existe; omitirlo permite responder a ticket ajeno. El autor también se toma del payload.
- Consumidores: `js/ui-common.js:3806-3823` crear; `3901-3911` listar; `3985-4003` responder; `4096` panel administrativo con payload vacío.
- **AUD-NG-364 ALTO/P1:** controles de propietario fail-open e impersonación en tickets. Ampliar TASK-636 existente; no crear ID de tarea duplicado.

### USER — contenido público
- `PUBLIC_ACTIONS` permite getNews y getInstitutionalAnnouncements sin token.
- `getNews:3116-3152` acepta includeInactive/grado/seccion del cliente; includeInactive omite estado/vigencia.
- `getInstitutionalAnnouncements:3817-3845` filtra por rol/audiencia aportados por el cliente, sin identidad verificada.
- **AUD-NG-365 MEDIO/P2:** filtros públicos de audiencia/vigencia manipulables; la sensibilidad de datos reales no se verificó. Ampliar TASK-636.

### ACADEMIC — rutas públicas y hallazgos previos
- `PUBLIC_ACTIONS:265`: ping, createAdmissionRequest, getPublicAdmissionStatus, saveAdmissionDraft, getAdmissionDraft y getServiceHealthDiagnostics.
- `js/student.js:278,3179,3189` consume seguimiento público y creación/consulta de admisión.
- saveAdmissionDraft/getAdmissionDraft siguen cubiertos por AUD-NG-002/AUD-NG-357; getPublicAdmissionStatus por F5-004/AUD-NG-002; no duplicar.
- getServiceHealthDiagnostics fija connectivity/permissions en PASS y solo prueba Drive con fullCheck; conservar AUD-NG-323.

### Reconciliación
- AUD-NG-001 ampliado; AUD-NG-280 conservado para getAutomationRules; AUD-NG-002/AUD-NG-357 y AUD-NG-323 sin duplicar.
- AUD-NG-364 y AUD-NG-365 nuevos.
- TASK-636 (backlog Otros) se amplía con tickets y filtros públicos; TASK-678 se amplía con trazabilidad por acción/claims.
- TASK-638 sigue En ejecución. No se modificó código ni se probaron HTTP, Apps Script, Drive, Sheets, navegador o deployments.
===============================================================================


===============================================================================
## C1.298 — TASK-638: traza TASK/EXAM y persistencia de categorías

### TASK — consumidores y persistencia
| Acción | Origen / consumidor | Handler | Datos / dependencias | Estado de traza |
|---|---|---|---|---|
| getStudentTasks | js/student.js:1228 | TASK Code.gs:613 | Tareas, Entregas, isInTeacherList; payload userId/grado/seccion | Público; AUD-NG-002/TASK-636; trazado parcial |
| getAllTasks | js/teacher.js:3015,3315,3627,4594 | TASK Code.gs:1177 | Tareas; filtro profesorId del cliente | Público; AUD-NG-002/TASK-636 |
| listProjects | Sin caller JS localizado en la revisión citada | TASK Code.gs:1296 | pseudocode; fallback getStudentFolder/Drive | Protegido por token/contexto; AUD-NG-001 afecta token frontend |
| loadProject | js/teacher.js:4870 | TASK Code.gs:1371 | pseudocode; fallback DriveApp.getFileById(fileId) | Público; sin comprobación de propietario en fallback; AUD-NG-002/TASK-636 |
| getAllStudentProjects | js/teacher.js:4827 | TASK Code.gs:1407 | DriveApp, DRIVE_FOLDER_ID, carpetas grado/sección/alumno, fileId | Público; AUD-NG-002/TASK-636 |
| getVirtualClassrooms | Matriz de consumidores previa TASK | TASK Code.gs:1476 | AulasVirtuales; filtros de cliente | Público; AUD-NG-002/TASK-636 |
| getPosts | js/student.js:769; consumidores de publicaciones docentes | TASK Code.gs:1526 | PublicacionesAnuncios; authRole/includeDrafts del payload | Público; spoofing de authRole; AUD-NG-002/TASK-636 |
| getStudyMaterials | js/student.js:807 | TASK Code.gs:1632 | MaterialesEducativos; archivoUrl/driveId | Público; AUD-NG-002/TASK-636 |

PUBLIC_ACTIONS de TASK incluye nueve acciones. El dispatcher aplica validateRolePermission antes del switch, pero el bypass de PUBLIC_ACTIONS retorna autorizado sin token/claims/contexto. getDriveStorageQuotaMetricsReport conserva AUD-NG-003; no duplicar.

### EXAM — consumidores y persistencia
| Acción | Origen / consumidor | Handler | Datos / dependencias | Estado de traza |
|---|---|---|---|---|
| getAllExams | js/teacher.js:3016,3316,3628,4595 | EXAM Code.gs:609 | Examenes; profesorId opcional de cliente | Público; AUD-NG-356/TASK-685 |
| getStudentExams | js/student.js:1241 | EXAM Code.gs:1057 | Examenes, EntregasExamen; devuelve nota/comentario | Público; userId de payload; AUD-NG-356/TASK-685 |
| getEvaluationCategories | Sin caller JS directo localizado en la revisión | EXAM Code.gs:1278 | CategoriasEvaluacion; getOrCreateSheet | Público; hallazgos AUD-NG-366/367 |
| getRubrics | Sin caller JS directo localizado en la revisión | EXAM Code.gs:1340 | RubricasEvaluacion; criterios JSON | Público; traza de consumidor pendiente |

### AUD-NG-366 — MEDIO/P2 — Inicialización de categorías duplica encabezado
- EXAM getOrCreateSheet (helper desde línea 26) crea CategoriasEvaluacion y agrega encabezado; getEvaluationCategories (1278–1292) vuelve a agregar encabezado cuando data.length <= 1.
- La fila duplicada queda incluida en data.slice(1) y se presenta como categoría espuria. Endpoint en PUBLIC_ACTIONS.
- Derivación: ampliar F9-TASK03; no crear ID duplicado.

### AUD-NG-367 — MEDIO/P2 — El ámbito solicitado no se aplica
- getEvaluationCategories recibe ambito, pero no lo usa; devuelve todas las filas de CategoriasEvaluacion aunque exista columna Ambito.
- Derivación: ampliar F9-TASK03 para filtrar por ámbito y probar categorías globales/específicas.

TASK-638 continúa En ejecución; el mapa es parcial y no declara cerrada la traza de todos los callsites.
===============================================================================


===============================================================================
## C1.299 — TASK-638: autorización contextual y persistencia TASK/EXAM

### TASK — operaciones, consumidores y persistencia
| Acción | Consumidor | Handler | Persistencia / efecto | Control observado |
|---|---|---|---|---|
| closeAcademicYear | js/teacher.js:2915 | TASK Code.gs:524 | Entregas, Drive, Tareas, ConfiguracionAcademica, Log_Cierres | Profesor permitido; borra todas las Entregas/archivos aunque payload incluya profesorId; backupId no es respaldo creado. AUD-NG-369. |
| deleteFile | js/student.js:2057,2504 | TASK Code.gs:1049 | DriveApp.getFileById().setTrashed(true) | Estudiante/Alumno permitidos; no valida propietario. AUD-NG-370. |
| getTeacherActivity | js/teacher.js:3017,3525,3610,4596 | TASK Code.gs:1119 | Usuarios, Tareas, Entregas | profesorId opcional del payload; sin él devuelve todos; no verifica ámbito docente por claims. AUD-NG-371. |
| getSubmissionDocumentPreviewUrl | js/teacher.js:1207 | TASK Code.gs:2367 | Drive metadatos, URL preview/download | Caller no envía token; handler espera claims.valid aunque verifySessionToken retorna claims sin valid. AUD-NG-368; token propagation se relaciona con AUD-NG-001/TASK-636. |

### EXAM — libro de calificaciones y persistencia
| Acción | Consumidor | Handler | Persistencia / efecto | Control observado |
|---|---|---|---|---|
| getTeacherExamActivity | js/teacher.js:3018,3618,4597 | EXAM Code.gs:1176 | Usuarios, Examenes, EntregasExamen | profesorId opcional del payload; sin él devuelve todos; no verifica asignación. AUD-NG-371. |
| getGradebookData | js/teacher.js:5237 | EXAM Code.gs:1458 | Usuarios, CalificacionesEstudiantes, RecuperacionesEstudiante, CategoriasEvaluacion, CierresPeriodos | profesorId se recibe pero no se usa; devuelve estudiantes/notas de grado/sección arbitrarios. AUD-NG-372. |
| saveGradebookGrades | js/teacher.js:5385 | EXAM Code.gs:1533 | CalificacionesEstudiantes | IDs de estudiantes y authRole del payload; sin scope docente; authRole controla bypass de cierre. AUD-NG-372/373. |
| saveStudentRecovery | js/teacher.js:5343 | EXAM Code.gs:1722 | RecuperacionesEstudiante | userId/autorizadoPor del cliente; sin relación docente-estudiante. AUD-NG-372. |
| closePeriodGradebook | js/teacher.js:5417 | EXAM Code.gs:1832 | CierresPeriodos y publishGradebookForContext | Profesor puede indicar cualquier grado/sección/asignatura/período. AUD-NG-372. |
| getStudentAcademicReport | js/teacher.js:2992 | EXAM Code.gs:2043 | Matriculas, CalificacionesEstudiantes, RecuperacionesEstudiante, CategoriasEvaluacion | userId libre para Padre/Tutor/Responsable/Profesor; no valida vínculo/ámbito. AUD-NG-372. |
| getStudentRecoveries | Sin caller directo localizado en esta pasada | EXAM Code.gs:1769 | RecuperacionesEstudiante | Roles Padre/Tutor/Responsable permitidos; userId opcional sin comprobar vínculo. AUD-NG-372. |
| getExamGradeDistributionAnalytics | js/teacher.js:4388 | EXAM Code.gs:733 | Examenes, EntregasExamen | No verifica que examenId pertenezca al docente. AUD-NG-372. |

### Hallazgos nuevos
- AUD-NG-368 MEDIO/P2: preview handler espera `sessionCheck.valid`, pero verifySessionToken retorna claims; además el caller omite token, antecedente AUD-NG-001/TASK-636.
- AUD-NG-369 CRÍTICO/P0: closeAcademicYear borra globalmente Entregas y archivos Drive aunque se envíe profesorId; el handler no crea el backup que aparenta registrar.
- AUD-NG-370 ALTO/P1: deleteFile permite a Estudiante/Alumno mandar a papelera fileId sin validar propietario.
- AUD-NG-371 ALTO/P1: getTeacherActivity/getTeacherExamActivity aplican profesorId solo si el cliente lo envía; sin ámbito derivado de claims.
- AUD-NG-372 ALTO/P1: handlers EXAM carecen de scope docente y relación tutor-estudiante en consultas y mutaciones.
- AUD-NG-373 ALTO/P1: saveGradebookGrades confía en authRole del payload para permitir escritura en período cerrado.

### Tareas derivadas
- Ampliar TASK-636 existente (PM-01/P0) con AUD-NG-368/369/370/371-TASK/373: token/claims, propiedad de archivos, ámbito docente, cierre granular y backup real verificable. Sin ID nuevo.
- Ampliar TASK-685 existente con AUD-NG-371-EXAM/372/373: ABAC de docente/guardianes, protección de consultas y mutaciones, actor de claims y bypass de cierre. Sin ID nuevo.
- TASK-638 sigue En ejecución; no se declara cerrada la matriz global.
===============================================================================


===============================================================================
## C1.301 — cierre de trazabilidad TASK-638: contratos, consumidores y persistencia

### 1. Alcance, evidencia heredada y regla de no repetición
- Se reutilizan sin repetir los inventarios verificados en C1.289–C1.293: 1.024 blobs del árbol; 101/101 HTML/HTM; 24/24 JavaScript; 6/6 CSS; 6/6 archivos Apps Script; 27/27 JSON; inventario de archivos reconciliado con el tree. No se reauditaron esas capas.
- Se reutilizan C1.296–C1.299 para identidad, token, rutas públicas, TASK/EXAM, USER/ACADEMIC y hallazgos. Se amplía únicamente el tramo pendiente: consumidor → servicio → dispatcher → handler → hojas/Drive/cache/locks → respuesta; además wrappers dinámicos y endpoints.
- Conteo reconciliado del snapshot: 262 llamadas fetchApi literales en 24 archivos JavaScript (USER 70, ACADEMIC 120, TASK 23, EXAM 19, ACCOUNTING 30) y 25 llamadas inline en dashboard-recursos-humanos.html (ACCOUNTING); total 287. Los casos repetidos por distintos consumidores se conservan como callsites separados. Los 5 servicios registran 745 cases en sus dispatchers (TASK 44, EXAM 38, ACADEMIC 241, USER 182, ACCOUNTING 240); conteo estructural, no prueba de disponibilidad.
- Fuentes backend y SHA del snapshot: TASK 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; EXAM 1d93296628fae31f680004f637897e2b1314a64c; ACADEMIC df87a2eea9f0ef79d0b966d03fd5bbe432003df5; USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACCOUNTING 38b979d41596b85e888b4a7060b37bbac0840a28.
- Consumidores revisados en este complemento: js/student.js e2888cea60322e49a40b89adadb8010489605dcc; js/teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; js/accounting.js a79ead4a54ad6fdb2f1e9df4775491ff7191a0c7; js/secretary.js 08a81266957b4c18cc25f8ba6749eac30a8f2c2c. Las demás llamadas de auth.js, config.js, developer.js, exam.js, games-adapter.js, index-ui.js, quizpro.js, results.js y ui-common.js se reconcilian abajo.

### 2. Matriz por acción: consumidores, dispatcher, handler y persistencia
Las hojas literales se extraen de la función handler; «helper/dinámica» significa que la hoja/archivo se resuelve por helper, payload o configuración y no se presenta como literal comprobado. Los métodos de persistencia son observaciones estáticas, no pruebas de escritura real.
