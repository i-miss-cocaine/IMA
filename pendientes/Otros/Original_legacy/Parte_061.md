- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; F40-26 está ausente.

---

<!-- ID: FASE2-T12 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-07.md ; completadas.md -->
### [ ] [FASE2-T12] Establecer criterios medibles para evolucionar hacia almacenamiento transaccional
- Academic `evaluateTransactionalStorageMigrationNeed` (línea 13328) y Accounting (línea 10304) están duplicadas con el mismo diseño.
- La función enumera hojas, suma `getLastRow()` y mide únicamente el tiempo de esa llamada. No mide consultas representativas, lecturas/escrituras por operación, crecimiento histórico, concurrencia, errores, ejecución completa ni degradación por filtros/ordenación.
- Usa `UMBRAL_FILAS = 50000` y `UMBRAL_LATENCIA_MS = 2000` constantes. Recomienda migración SQL al superar cualquiera, sin evidencia reproducible ni validación de límites documentados. Esto contradice el criterio de no migrar solo por un número arbitrario.
- No inventaría entidades/operaciones críticas ni identifica actualizaciones multi-entidad; tampoco compara alternativas por transacciones, integridad referencial, capacidad, costes, mantenimiento y recuperación.
- No define preservación de IDs, relaciones, historial y permisos; sincronización gradual; validación de integridad; fuente de verdad; plan de reversión ni pruebas de aceptación.

**Dictamen T12: CUMPLE PARCIALMENTE.** Existe un inventario superficial de hojas/filas, pero no una evaluación reproducible de crecimiento ni un plan de migración transaccional.

### Hallazgo nuevo

**AUD-NG-178 - Evaluación de crecimiento y migración transaccional sin mediciones reproducibles ni plan verificable.** Severidad MEDIO (P2). Requiere inventario de entidades/operaciones, métricas longitudinales y por consulta, concurrencia, criterios de activación documentados, comparación de alternativas y plan de migración gradual con IDs, relaciones, historial, permisos, sincronización, integridad, fuente de verdad y reversión.

**Tarea propuesta para Pendientes.md:** establecer criterios reproducibles de escalabilidad y un plan de evolución del almacenamiento transaccional. El ID debe asignarse tras verificar el último identificador del backlog.
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Métricas operativas, contratos de comunicación, identificadores institucionales y estrategia de respaldo.
- **Descripción del Alcance:**
  1. Inventariar las entidades y operaciones que dependen de hojas de cálculo.
  2. Identificar las operaciones que requieren actualizaciones coordinadas de varias entidades.
  3. Medir volúmenes, crecimiento, concurrencia, latencia, errores y tiempo de ejecución.
  4. Identificar las consultas que se degradan con el crecimiento de los datos.
  5. Establecer umbrales de evaluación basados en pruebas y límites documentados.
  6. Definir criterios para determinar si las hojas de cálculo siguen siendo adecuadas para cada tipo de operación.
  7. Evaluar las alternativas de almacenamiento según transacciones, integridad referencial, consultas, costes, mantenimiento y recuperación.
  8. Diseñar una migración que preserve identificadores, relaciones, historial y permisos.
  9. Definir cómo se sincronizarían los datos durante una migración gradual, si fuera necesaria.
  10. Incluir validación de integridad, pruebas de aceptación y plan de reversión.
  11. Evitar mantener dos fuentes de verdad editables sin una política explícita de sincronización.
- **Criterios de Aceptación:**
  1. Cada conjunto de datos crítico tiene documentado su almacenamiento y sus principales operaciones.
  2. Las decisiones de escalabilidad se apoyan en métricas o pruebas reproducibles.
  3. Los umbrales de migración tienen un criterio de activación verificable.
  4. La evaluación compara requisitos transaccionales, integridad, capacidad, mantenimiento y recuperación.
  5. El plan de migración contempla identificadores, relaciones, historial, permisos, validación y reversión.
  6. La estrategia evita escrituras contradictorias en fuentes paralelas.
  7. No se ejecuta una migración únicamente por superar un número arbitrario de filas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-14 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-14] Ampliación de criterios derivada de TAREA-14 (2026-11-05)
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

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-16 (2026-11-05)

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

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE TAREA-17 (2026-11-05)

No se crea un AUD-NG nuevo: los defectos de analítica, filtros, series, exportación, fuente académica y permisos se cubren ampliando tareas ya registradas. No se modifica completadas.md ni se cambia el estado de tareas marcadas completadas sin su flujo de revisión.

### TASK-050 - Catálogo institucional de informes
- Registrar la analítica académica de TAREA-17 como informe propio, con fuente, dimensiones, filtros, formato y roles permitidos. Distinguir distribución de calificaciones, tendencia por parcial, comparativa homogénea y estudiantes en riesgo.
- Verificar que REP-ACAD-01 y REP-ACAD-02 tengan generadores distintos y coherentes con sus definiciones; no enrutar todo informe category=ACADEMICA a un mismo reporte.
- No anunciar formatos/roles/filtros que el generador no implementa.

### TASK-051 - Diccionario semántico centralizado
- La función getCurricularAnalyticsReport no consulta un diccionario semántico ni una definición versionada; sus etiquetas area/asignatura/grado/programa/periodo se devuelven sin filtrar datos.
- Registrar indicadores académicos con fuente y fórmula verificables: promedio publicado, distribución por bandas, aprobación/reprobación y riesgo académico.
- Declarar dimensiones válidas y relaciones de unión: EvaluacionID, UserID, matrícula, oferta/asignatura, área, programa, idioma de enseñanza, grado, sección, año lectivo y período.
- Reconciliar la inconsistencia actual: el encabezado TASK-051 está marcado [ ], pero su campo Estado interno dice [ ] Pendiente. No cambiar el estado automáticamente ni borrar el registro; resolverlo mediante revisión explícita.

### TASK-052 - Filtros y dimensiones
- Incorporar programa e idioma de enseñanza como dimensiones cuando existan en el modelo curricular; mantener área, asignatura, grado, sección, año lectivo y período/parcial.
- Aplicar los filtros en backend a los registros relacionados, no limitarse a devolver los parámetros como etiquetas. Rechazar combinaciones incompatibles y filtros sin relación válida.
- Los informes deben usar el mismo universo de estudiantes y período al comparar grado, sección, programa o idioma. No mezclar años lectivos ni períodos distintos.

### TASK-054 - Validación y regresión de informes e indicadores
- Añadir pruebas conductuales de getCurricularAnalyticsReport: fuente correcta, filtros combinados, agrupación por dimensiones, distribución, promedios, tendencias por parcial y comparación de resultados contra cálculos de referencia.
- Comprobar que borradores, notas no publicadas y evaluaciones pendientes no entren en promedios oficiales; distinguirlos de entregas ausentes y de calificaciones válidas iguales a cero.
- Probar el contrato de CalificacionesEstudiantes (ID, EvaluacionID, UserID, NotaObtenida, PuntajePonderado, EsBorrador, EsPublicada, Observaciones, FechaRegistro) contra cada consumidor. Ningún informe puede interpretar EsPublicada como nota ni EvaluationID como nombre de alumno.
