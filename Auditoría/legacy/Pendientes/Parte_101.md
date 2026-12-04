- **Problema:** las funciones de ofertas usan OfertaAcademica mientras la planificación departamental usa OfertasAcademicas; HorariosClase se escribe con una estructura que getClassSchedules interpreta con índices distintos; sustituciones consultan columnas equivocadas y usan estados Activa/Activo inconsistentes; carga, conflictos y ocupación ignoran año/periodo o incluyen estados no vigentes; asignación por área no está integrada en la interfaz; el mapa departamental representa un único docente por oferta.
- **Criterios:** fuente canónica de ofertas; relación docente-área-asignatura-oferta-grupo-año/periodo; asignaciones compartidas y sustituciones con vigencia; esquema único de horarios; filtros por año/periodo y estado; detección de conflictos verificable; carga calculada solo con bloques vigentes; reportes departamentales/vacantes basados en relaciones canónicas.
- **Tareas relacionadas (no duplicadas):** AUD-NG-164 (catálogo curricular y ofertas), AUD-NG-158 (ABAC docente y actor verificado).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-168. Progreso de auditoría: 19/183; 164 pendientes. Siguiente tarea: TAREA-14.


---

## Ampliación de criterios derivada de TAREA-14 (2026-11-05)

- **AUD-NG-126:** el defecto de orden tarjeta/vista expandida sigue presente; mantener el criterio de vencimiento ascendente y fechas nulas al final.
- **AUD-NG-158:** la UI docente debe construir grado/sección/asignatura/alumno desde asignaciones vigentes del docente; el backend debe validar esos ámbitos contra claims verificados y no confiar en profesorId del payload.
- **TASK-065:** conectar queueOfflineAction a las mutaciones académicas; implementar sendApiRequest/transport real para syncOfflineQueue, estados de fallo/reintento, y resolución efectiva de conflictos en IndexedDB. No mostrar “Conflicto Resuelto” si la elección no se aplicó.
- **TASK-129/TASK-130:** coordinar sus componentes de ayuda contextual y formularios con el cumplimiento WCAG 2.2 AA de student-dashboard.html y teacher-dashboard.html; las mejoras de tooltips/help-text no sustituyen la accesibilidad semántica/teclado de controles principales.

### [AUD-NG-169] Integrar la bandeja docente y asegurar accesibilidad funcional en los paneles académicos
- **Origen:** Auditoría de completadas.md / TAREA-14.
- **Severidad:** Medio (P2).
- **Archivos:** student-dashboard.html; teacher-dashboard.html; js/student.js; js/teacher.js; js/ui-common.js.
- **Problema:** fetchEntregasRecientes no está conectado a un contenedor ni se invoca; consulta solo tareas y ordena por fecha de entrega, no por prioridad/vencimiento. Los filtros docentes usan configuración global en vez de asignaciones verificadas. Tarjetas y filas clicables carecen de semántica/teclado; falta anuncio accesible de estados. Formulario adaptativo solo cubre parcialmente Crédito Extra, no área curricular/modalidades. El modo offline no mantiene la vista cacheada al fallar la red y la resolución de conflictos no aplica ninguna acción.
- **Criterios:** bandeja visible para tareas/exámenes con prioridad/filtros de ámbito; navegación semántica y teclado; etiquetas/estados y aria-live; formularios adaptados por tipo y área; conservar caché y mostrar estado real de sincronización; validación WCAG 2.2 AA y pruebas táctiles/lectores de pantalla.
- **Tareas relacionadas (no duplicadas):** AUD-NG-126 (orden), AUD-NG-158 (ABAC docente), TASK-065 (cola/reintentos), TASK-129/TASK-130 (ayudas contextuales).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-169. Progreso de auditoría: 20/183; 163 pendientes. Siguiente tarea: TAREA-15.


================================================================
ADENDA DE AUDITORÍA TAREA-15 (2026-11-05)
================================================================

### Ampliación de AUD-NG-131 y AUD-NG-144 - Versiones y salud de despliegues
- El mapa serviceVersions de getServiceHealthReport devuelve 1.0.0 fijo para USER/ACADEMIC/TASK/EXAM/ACCOUNTING y omite DEVELOPER; los encabezados reales de USER/ACADEMIC/ACCOUNTING indican v8.2.0/v8.4.0/v8.0.0.
- Registrar versión, deployment ID/SHA y fecha de despliegue realmente activos; no confundir versión de código fuente con deployment publicado.
- checkAllMicroservicesHealth omite ACCOUNTING y DEVELOPER, incluye TASK/EXAM sin acción ping; los ping existentes devuelven dbConnected:true constante. Verificar dependencia real y cubrir todos los servicios registrados.
- fetchApi ignora options.timeout y fija 60 segundos, por lo que el timeout de 6 segundos del health check no se cumple.

### Ampliación de AUD-NG-145 - Bitácora, PII y trazabilidad
- LogsSistema no almacena requestId/correlationId y fetchApi no los genera/propaga; integrar identificadores por petición y correlación entre frontend y microservicios.
- sanitizePayloadForLog solo enmascara credenciales; ampliar sanitización por esquema para PII, RTN, teléfonos, correos, cuentas y datos financieros. getStructuredLogs devuelve el payload almacenado.
- Conectar getServiceHealthReport al panel institucional y corregir el contrato de campos/filtros; el panel actual lee getServiceHealthMetrics, función no definida en los scripts, y cae a métricas cero.

### Ampliación de AUD-NG-083 - Protocolo interservicio
- createInterServiceEnvelope/verifyInterServiceEnvelope están declaradas, pero no se encontraron call sites reales en los servicios inspeccionados. Integrar el sobre firmado en el tráfico real y propagar requestId/correlationId hasta logs y respuesta.

### Ampliación de TASK-064 - Capacidad, cuotas y alertas
- getOperationalCapacityMetrics depende de BitacoraTrazabilidad y solo refleja operaciones registradas; instrumentar de forma transversal sin asumir que una bitácora parcial representa todo el tráfico.
- getServiceHealthReport usa un umbral fijo errorsCount > 50, sin ventana temporal ni alerta; getOperationalCapacityMetrics usa umbrales fijos (>10% y >5 errores de cuota).
- El panel no consume métricas válidas y no demuestra alertas preventivas deduplicadas. Medir cuotas/latencia por servicio y acción, declarar explícitamente valores estimados y activar alertas configurables.
- No duplicar AUD-NG-163, que permanece marcado DUPLICADA y consolidado en AUD-NG-131/144/145, TASK-064 y AUD-NG-161.

### Reconciliación TAREA-15
No crear AUD-NG-170. Las brechas detectadas quedan vinculadas a AUD-NG-131, AUD-NG-144, AUD-NG-145, AUD-NG-083, TASK-064 y AUD-NG-161. AUD-NG-163 no debe ejecutarse independientemente.

================================================================


================================================================
AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-16 (2026-11-05)
================================================================

No se crea un AUD-NG nuevo. Se amplían tareas existentes sin borrar ni reemplazar sus registros.

### AUD-NG-006 - Idempotencia por operación y reintentos
- La reserva de clave debe ser atómica respecto a ejecución y persistencia; consultar CacheService y guardar el resultado después no impide que dos solicitudes concurrentes procesen la misma operación.
- La clave debe ser estable por operación, acción y actor verificado; una respuesta perdida debe recuperar el resultado persistido sin repetir efectos.
- No aceptar skipLock por una bandera isInternalCall suministrada por el cliente. La procedencia interna debe verificarse en servidor.
- Probar clave incompatible, respuesta perdida, caché expirada, reintento concurrente y ausencia de clave.

### AUD-NG-133 - Integridad e idempotencia atómica de pagos
- recordStudentPayment no tiene bloqueo propio. La búsqueda previa en PagosAbonos y appendRow no forman una sección crítica.
- Si no hay idempotencyKey/tokenTransaccion/referencia, se omite la comprobación de duplicado y aun así se persiste el pago.
- El helper genérico de doPost consulta CacheService antes y guarda resultado después; no reserva la clave atómicamente.
- Probar pagos concurrentes, propiedad del cargo, saldo, clave vacía, reintento tras persistencia y un solo efecto observable.

### AUD-NG-161 - Suite conductual de concurrencia, idempotencia y recuperación
- Reemplazar runCriticalProcessConcurrencySuite: adquirir un lock una vez y contar filas no prueba concurrencia ni unicidad. recordStudentPayment escribe PagosAbonos, no TransaccionesCobro.
- Comparar todos los CUV/correlativos emitidos y fallar ante duplicados; cubrir el fallback posterior a 100 intentos.
- Ejecutar solicitudes simultáneas y comprobar contención, exclusión, consistencia y ausencia de duplicados.
- Incluir createStudentEnrollment y registerStudentEnrollment; probar las rutas legacy sin lock.
- Incluir submitAssignment: concurrencia, versionNum, Entregas/EntregasVersiones y fallo entre escrituras.
- Incluir submitExam: doble envío, timeout posterior a persistencia y reintento.
- Incluir planillas y demás operaciones enumeradas en AUD-NG-161.
- Comprobar que skipLock/isInternalCall no pueda activarse desde payload externo para evadir el bloqueo.
- Incorporar estrés HTTP controlado y registrar latencia, throughput, errores, reintentos e integridad antes/después.
- Probar caché caliente/fría alternando cuentas y roles, permisos/revocación y purga parcial; demostrar ausencia de datos cruzados.
- Usar fixtures/hojas y cuentas aisladas con limpieza verificable; no escribir datos institucionales reales.
- No devolver éxito global si un caso no se ejecutó o si el resultado se deduce de contar filas/presencia de funciones.

### AUD-NG-009 - Pruebas funcionales reproducibles
- No aceptar includes() o presencia textual como evidencia de integridad transaccional, concurrencia, aislamiento o recuperación. Las pruebas deben invocar servicios y verificar efectos observables.

Hallazgo nuevo: ninguno. Progreso: 22/183 identificadores únicos; 161 pendientes. Siguiente tarea: TAREA-17.
================================================================


================================================================
AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-17 (2026-11-05)
================================================================

No se crea un AUD-NG nuevo: los defectos de analítica, filtros, series, exportación, fuente académica y permisos se cubren ampliando tareas ya registradas. No se modifica completadas.md ni se cambia el estado de tareas marcadas completadas sin su flujo de revisión.

### TASK-050 - Catálogo institucional de informes
- Registrar la analítica académica de TAREA-17 como informe propio, con fuente, dimensiones, filtros, formato y roles permitidos. Distinguir distribución de calificaciones, tendencia por parcial, comparativa homogénea y estudiantes en riesgo.
- Verificar que REP-ACAD-01 y REP-ACAD-02 tengan generadores distintos y coherentes con sus definiciones; no enrutar todo informe category=ACADEMICA a un mismo reporte.
- No anunciar formatos/roles/filtros que el generador no implementa.

### TASK-051 - Diccionario semántico centralizado
- La función getCurricularAnalyticsReport no consulta un diccionario semántico ni una definición versionada; sus etiquetas area/asignatura/grado/programa/periodo se devuelven sin filtrar datos.
- Registrar indicadores académicos con fuente y fórmula verificables: promedio publicado, distribución por bandas, aprobación/reprobación y riesgo académico.
- Declarar dimensiones válidas y relaciones de unión: EvaluacionID, UserID, matrícula, oferta/asignatura, área, programa, idioma de enseñanza, grado, sección, año lectivo y período.
- Reconciliar la inconsistencia actual: el encabezado TASK-051 está marcado [X], pero su campo Estado interno dice [ ] Pendiente. No cambiar el estado automáticamente ni borrar el registro; resolverlo mediante revisión explícita.

### TASK-052 - Filtros y dimensiones
- Incorporar programa e idioma de enseñanza como dimensiones cuando existan en el modelo curricular; mantener área, asignatura, grado, sección, año lectivo y período/parcial.
- Aplicar los filtros en backend a los registros relacionados, no limitarse a devolver los parámetros como etiquetas. Rechazar combinaciones incompatibles y filtros sin relación válida.
- Los informes deben usar el mismo universo de estudiantes y período al comparar grado, sección, programa o idioma. No mezclar años lectivos ni períodos distintos.

### TASK-054 - Validación y regresión de informes e indicadores
- Añadir pruebas conductuales de getCurricularAnalyticsReport: fuente correcta, filtros combinados, agrupación por dimensiones, distribución, promedios, tendencias por parcial y comparación de resultados contra cálculos de referencia.
- Comprobar que borradores, notas no publicadas y evaluaciones pendientes no entren en promedios oficiales; distinguirlos de entregas ausentes y de calificaciones válidas iguales a cero.
- Probar el contrato de CalificacionesEstudiantes (ID, EvaluacionID, UserID, NotaObtenida, PuntajePonderado, EsBorrador, EsPublicada, Observaciones, FechaRegistro) contra cada consumidor. Ningún informe puede interpretar EsPublicada como nota ni EvaluationID como nombre de alumno.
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
