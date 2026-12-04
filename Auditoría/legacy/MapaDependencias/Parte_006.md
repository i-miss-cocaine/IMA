### Riesgos de consistencia
- registerCurricularAreaExtension sobrescribe la fila completa al actualizar un areaId, no bloquea concurrencia ni versiona cambios.
- runCurricularAreaServiceTests declara PASS fijo y puede activar el área sin pruebas reales.
- toggleCurricularAreaStatus permite activación directa; deployAcademicMicroserviceInstance marca instancia Activo y connectivityCheck PASS sin despliegue real. Su llamada posterior a registerCurricularAreaExtension deja el área PendientePruebas.
- getAcademicAreaTemplateCatalog siembra siete áreas como Activo y usa IDs distintos a AREA-01…AREA-12 del cliente.
- getInstitutionalCatalog no entrega serviceUrl/tools ni filtra inactivos. assignTeacherToAcademicArea no valida área activa; getAcademicAreaCoordinationScope no une el estado del área.
- La baja lógica conserva la fila, pero no sincroniza deployments, asignaciones, coordinaciones, endpoints ni políticas de consulta histórica.

### Tareas relacionadas
- AUD-NG-011: deployment real, endpoint por área, pruebas integradas no simuladas y estados coordinados.
- AUD-NG-164: fuente canónica de áreas/departamentos/servicios, IDs estables, versionado y desactivación histórica segura.
- AUD-NG-158: ABAC para asignaciones y coordinaciones, validando área activa y ámbito del actor.

No se crea AUD-NG nuevo.


## Auditoría FASE2-T17 - versionado de configuraciones compartidas (2026-11-05)

### Componentes y relaciones observadas
- js/config.js: SERVICE_VERSIONS (76), getSharedConfigVersion (93), validateServiceVersionCompatibility (97), SERVICE_REGISTRY (245). SERVICE_VERSIONS enumera cinco servicios 1.0.0; SERVICE_REGISTRY enumera seis servicios, incluidos DEVELOPER, todos v8.4.0.
- backend/user-service/Code.gs: getServiceHealthReport (73) y getSharedConfigurationsCatalog (185) devuelven versiones fijas; manageInstitutionalDataCache (156) gestiona invalidación; runInterdepartmentalIntegrationTestSuite (221) no incluye pruebas de versión; registerSpreadsheetSource (7293)/resolveSpreadsheetSource (7339) transportan schemaVersion; getSystemConfigurations (7743)/saveSystemConfiguration (7787) leen/escriben ConfiguracionSistema.
- js/api.js fetchApi (11) enruta por SERVICE_URLS, sin handshake de versión, consulta del catálogo compartido o bloqueo de consumidor obsoleto.

### Riesgos de consistencia
- validateServiceVersionCompatibility ignora patch, acepta 1.0.0 frente a mínimo 1.0.1 y asigna 1.0.0 a servicios desconocidos/versiones inválidas.
- SERVICE_REGISTRY, SERVICE_VERSIONS, getServiceHealthReport y getSharedConfigurationsCatalog declaran versiones distintas y duplicadas; no hay fuente única ni DEVELOPER en SERVICE_VERSIONS.
- getSharedConfigurationsCatalog devuelve política y rollback en texto fijo, no historial ni compatibilidad persistida.
- saveSystemConfiguration sobrescribe fila, fija versión 1.0 y no conserva histórico ni control de concurrencia; getSystemConfigurations omite versión/fecha/actor.
- FLUSH_GLOBAL solo registra evento; no ejecuta purga global. saveSystemConfiguration no dispara invalidación ni entrega nueva versión.
- schemaVersion se guarda y devuelve sin comparación de contrato ni historial de evolución.

### Tareas relacionadas
- TASK-062: versionado incremental, handshake, invalidación real, concurrencia, historial y rollback de configuración.
- AUD-NG-077: validación de compatibilidad e historial de schemaVersion de fuentes.
- AUD-NG-078: coherencia de versión de contrato con deployment/endpoint real.

No se crea AUD-NG nuevo.


## Auditoría FASE2-T18 - tablero de salud e interoperabilidad (2026-11-05)

### Componentes y flujo revisados
- ui-common.js openInstitutionalHealthDashboardModal (1939) llama getServiceHealthMetrics; en los scripts revisados no hay definición. Si no se carga externamente, usa métricas cero y pinta OPERATIVO/SALUDABLE.
- api.js fetchApi (11) aplica timeout fijo 60000 ms; checkMicroserviceHealth (207) envía ping y mide round-trip; checkAllMicroservicesHealth (245) consulta solo USER/ACADEMIC/TASK/EXAM.
- developer.js executeDevHealthChecks (90) consume el mismo monitor; clasifica status=success como ONLINE aunque state sea Degradado.
- user-service: getServiceHealthReport (73), getOperationalCapacityMetrics (4080), recordTraceabilityLog (4548), getTraceabilityCorrelationLogs (4575), retryFailedEventsQueue (4700).
- academic-service: getServiceHealthDiagnostics (4451) y ping (964); el diagnóstico se incluye en PUBLIC_ACTIONS (265).
- Backend ping: USER (1552), ACADEMIC (964), ACCOUNTING (834); TASK/EXAM no tienen acción ping; DEVELOPER ping delega a doGet (developer-service, 152).

### Brechas de interoperabilidad y datos
- El modal no llama a checkAllMicroservicesHealth ni a métricas backend; no presenta latencia, cola, dependencias, filtros ni links de diagnóstico. Su hora es local al render.
- checkAllMicroservicesHealth excluye ACCOUNTING/DEVELOPER y consulta TASK/EXAM sin acción ping. USER/ACADEMIC devuelven dbConnected fijo; DEVELOPER devuelve controlPlaneConnected fijo.
- fetchApi ignora options.timeout y usa 60 segundos; la llamada de salud declara 6 segundos.
- getOperationalCapacityMetrics lee BitacoraTrazabilidad sin ventana temporal/cola, y devuelve OPTIMO sin eventos. El DTO no coincide con el esperado por ui-common; INT-04 también espera capacidadOperativa que no existe.
- getServiceHealthDiagnostics deja connectivity/permissions en PASS fijo y está expuesto en PUBLIC_ACTIONS. getServiceHealthReport aplica umbral acumulado sin periodo ni desglose real por servicio.
- getTraceabilityCorrelationLogs no filtra por periodo/tipo y devuelve errorDetails sin redacción. retryFailedEventsQueue no se integra al panel.

### Tareas relacionadas
- AUD-NG-144: ping real, cobertura completa y estado del tablero.
- AUD-NG-145: filtros, DTO y sanitización de bitácora.
- AUD-NG-007: timeout por llamada.
- AUD-NG-008: fallback/ausencia de telemetría no debe convertirse en éxito.
- TASK-064: métricas, cuotas, colas, frescura, dependencias y alertas.
- AUD-NG-163 sigue duplicada y consolidada; no ejecutar independientemente.

No se crea AUD-NG nuevo.


### Auditoría FASE2-T19 - Mapa de cachés y dependencias (C1.26)

| Clave / almacén | TTL observado | Ámbito | Fuente / consumidor | Invalidación observada | Brecha |
|---|---:|---|---|---|---|
| `acct_state_<userId>` | 60 s | Usuario | USER / verifySessionToken | invalidateUserRoleCache | No todos los cambios de estado la invocan; lockout/reactivación no purgan. |
| `revoked_user_<userId>`, `revoked_session_<sessionId>` | 21600 s | Usuario / sesión | USER / verifySessionToken | revokeUserSession | Revocación temporal; coherencia interservicio pendiente. |
| `active_delegations_<userId>` | 300 s | Usuario | USER / hasActiveDelegationForAction | Crear y revocar delegación | Expiración automática no invalida; hit no revalida fechas. |
| `dynamic_permissions_matrix` | 600 s | Global por rol | USER / getDynamicPermissionsForRole | savePermissionMatrix | Error de fuente se confunde con ausencia y cae a permisos estáticos. |
| `IDEM_USER_<action>_<token>` | 21600 s | ScriptCache compartida; firma incluye identidad | USER / doPost | Expiración | Temporal; persistencia durable y aislamiento deben cubrir todos los flujos. |
| `REPLAY_REQ_<requestId>` | 300 s | Global por requestId | USER / verifyInterServiceEnvelope | Expiración | Se registra antes de validar firma; relacionado con AUD-NG-085. |
| `COMM_REQ_<idempotencyKey>` | 600 s | Global, sin identidad en clave | USER / createInstitutionalServiceRequest | Expiración | Puede devolver a otra cuenta el resultado cacheado del primer solicitante. |
| IndexedDB `academic_stats/config_<userId>` | Sin TTL | Usuario en syncAcademicScope | js/config.js, js/api.js, js/persistence.js | Reconciliación con respuesta servidor | No verifica antigüedad ni expone estado obsoleto. |

- CACHE_POLICIES en js/config.js declara TTL/ámbitos, pero no se conecta con CacheService ni PersistenceManager.
- manageInstitutionalDataCache(FLUSH_GLOBAL) registra el evento, no ejecuta purga. INVALIDATE_USER no propaga el fallo de invalidación.
- purgeSecurityCaches y dispatchSecurityEvent se invocan/enrutan, pero no tienen definición local en el único archivo backend/user-service/Code.gs.
- Dependencias de remediación: AUD-NG-005, AUD-NG-160, AUD-NG-070, TASK-062, TASK-234 y TASK-400.


### T-UX-26 - Vista de actividad reciente contextual (C1.27)
| Componente | Estado observado | Brecha |
|---|---|---|
| `recordRecentActivity` | Implementado en `js/ui-common.js` | No se encontraron productores de eventos en los dashboards principales revisados. |
| `getRecentActivity` | Filtra por rol y ordena por timestamp | Clave global sin `authUserId`/`institucionId`; ADMIN/DIRECCION ven todo el contenido local. |
| `renderContextualRecentActivity` | Renderiza etiquetas informativa/pendiente | No se encontró llamada desde los dashboards revisados; título/descripción se insertan con `innerHTML`. |
| Navegación | Llama a `switchActiveView` con `targetId` | El router solo muestra la vista; no procesa el ID para abrir el registro concreto. |
| Pruebas | Suite modular revisada | Sin pruebas identificables de T-UX-26/actividad reciente. |

- Hallazgo AUD-NG-173: integrar la vista, conectar productores reales, asegurar navegación al registro y añadir pruebas.
- TASK-067: ampliar aislamiento local por usuario/institución para `INSTITUTIONAL_RECENT_ACTIVITY_LOG_V1`.
- TASK-221: mantener la bandeja unificada como fuente de verdad para tareas pendientes; el historial reciente solo enlaza a ella.


### T-UX-27 - Rendimiento percibido y respuesta de interfaces (C1.28)
| Capacidad | Estado observado | Brecha |
|---|---|---|
| Medición de operaciones UI | Solo ping medido con Date.now | Sin telemetría de apertura de vistas, filtros, tablas, modales ni formularios. |
| Skeleton de carga | Helper definido en ui-common.js | Sin consumidores encontrados en JS ni dashboards principales. |
| Debounce | Omnibox a 300 ms | No hay política común para filtros ni deduplicación de lecturas concurrentes. |
| fetchApi timeout | 60000 ms fijo | Ignora options.timeout; checkMicroserviceHealth solicita 6000 ms sin efecto. |
| Pruebas de rendimiento | Sin pruebas T-UX-27 identificables | No hay benchmarks ni escenarios móviles/escritorio. |

- TASK-252: ampliar medición de rendimiento percibido del cliente.
- TASK-429: integrar skeleton, debounce y deduplicación segura de lecturas.
- AUD-NG-007: corregir timeout configurable de fetchApi.


### FASE2-01 - Protocolo de interoperabilidad y aislamiento departamental (C1.29)
- USER/ACCOUNTING/ACADEMIC/DEVELOPER definen helpers HMAC sin consumidores; TASK/EXAM carecen de ellos. Ningún doPost verifica sobre interservicio.
- USER→TASK envía JSON plano por UrlFetchApp; no hay firma ni autenticación del servicio emisor.
- USER, ACCOUNTING, ACADEMIC, TASK y EXAM usan el mismo SPREADSHEET_ID; la mayoría de funciones abre esa hoja directamente. El resolver dinámico tiene uso puntual y no está implementado en TASK/EXAM.
- El fallback AUTH_TOKEN_SECRET deriva de SPREADSHEET_ID; no es secreto aleatorio por servicio.
- SERVICE_REGISTRY contiene IDs de hojas de ejemplo; ACCOUNTING/DEVELOPER tienen endpoints marcadores.
- Ampliaciones: AUD-NG-083, AUD-NG-084, AUD-NG-086 y TASK-046. TASK-048 mantiene su estado histórico, pero sus checks [X] no quedan acreditados por el tráfico real.


### FASE2-02 - Normalización de contratos API y manejo controlado de errores (C1.30)
- Academic/Accounting añaden status, timestamp y code genérico; no hay envelope común completo ni validación de esquema en fetchApi.
- Las lecturas fallidas pueden retornar status:success/data:[] con isFallback; la suite de Academic acepta status:error como PASS y no prueba HTTP; Accounting carece de suite equivalente.
- Los catch de doPost exponen error.message y el toast de autorización inserta parsed.message con innerHTML.
- Hallazgo AUD-NG-174: contrato versionado de éxito/error, validación en cliente, distinción vacío/fallback, pruebas reales y render seguro.
- AUD-NG-007 cubre el timeout configurable; no duplicar.


## Auditoría FASE2-03 - Fuentes de datos y catálogos institucionales (C1.31)
- `js/config.js`
  - `CURRICULAR_AREAS_CATALOG`, `ACADEMIC_DEPARTMENTS_CATALOG`, `CURRICULAR_SPECIALIZED_SERVICES`: catálogos locales estáticos consumidos por la interfaz.
  - `fetchInstitutionalCatalog`: consulta `ACADEMIC/getInstitutionalCatalog`; recibe `areasCurriculares` y las incorpora mediante `registerNewCurricularAreaServiceConfig`; mantiene fallback local ante fallo o respuesta inválida.
  - `registerNewCurricularAreaServiceConfig`: modifica `CURRICULAR_AREAS_CATALOG` y `CURRICULAR_SPECIALIZED_SERVICES`; no sincroniza actualización/inactividad de entradas ya existentes.
- `backend/academic-service/Code.gs`
  - `getOrCreateSheet`: inicializa encabezados de `CatalogoAsignaturas` con columnas `AsignaturaID, NombreOficial, Codigo, AreaAcademica, CargaHorariaRef, Estado`; no define encabezados para `CatalogoSpreadsheets`.
  - `getInstitutionalCatalog`: lee `CatalogoAsignaturas` y `AreasCurricularesExtensiones`; mapea el estado de asignaturas desde el índice incorrecto y no filtra registros inactivos.
  - `validateCatalogReference`: depende de `getInstitutionalCatalog`; no aplica estado activo.
  - `registerSpreadsheetSource`, `resolveSpreadsheetSource`, `getSpreadsheetCatalog`: dependen de `CatalogoSpreadsheets` y del `SPREADSHEET_ID` principal; su insuficiente resolución y falta de integración quedan ampliadas en TASK-046, sin duplicar AUD-NG-083/084/086.


## Auditoría FASE2-04 - Identificadores documentales, CUV y trazabilidad (C1.32)
- `backend/accounting-service/Code.gs`: `getOrCreateSheet` crea DocumentosEscolaresEmitidos con ocho encabezados; `generateSchoolDocument` persiste quince campos; `verifySchoolDocumentByCUV` lee hasta el índice 14.
- `generateSchoolDocument`: LockService, PlantillasEscolares, docId temporal basado en Date.now(), correlativo, CUV, hash de metadatos y persistencia documental.
- `PUBLIC_ACTIONS -> validateRolePermission -> doPost -> verifySchoolDocumentByCUV`: acción pública sin token; el handler proyecta campos internos del documento y de FirmasConformidades.
- `user-service/Code.gs:1706-1740` y `academic-service/Code.gs:2100-2160` mantienen generadores institucionales duplicados; Accounting no los integra en la emisión documental.
- Reconciliación: TASK-118 (motor central y IDs ad-hoc), TASK-351 (verificación CUV y privacidad), AUD-NG-059 (hash binario), AUD-NG-061 (certificado) y AUD-NG-161 (pruebas de unicidad/concurrencia).


## Auditoría FASE2-05 - Sincronización atómica, LockService e idempotencia (C1.33)
- `js/api.js:11-205`: `fetchApi` reintenta fallos de red sin generar clave idempotente por mutación.
- `accounting-service/Code.gs:232-273` y `academic-service/Code.gs:279-320`: helpers basados en CacheService, consulta previa y guardado posterior; no reservan clave atómicamente.
- `accounting-service/Code.gs:3891`: `recordStudentPayment` carece de lock propio y admite ausencia de clave.
- `academic-service/Code.gs:11141`: `createStudentEnrollment` tiene lock opcional controlado por `skipLock`; `isInternalCall` procede del payload.
- `academic-service/Code.gs:12670`: `registerStudentEnrollment` modifica Matriculas y CargosEstudiante en escrituras separadas sin lock.
- `academic-service/Code.gs:3278-3320`: `withConcurrencyLock` solo se usa en `runConcurrencyAndConsistencySuite`, que no prueba concurrencia real.
- `accounting-service/Code.gs:10505-10550`: suite contable marca PASS por conteo de filas y una adquisición de lock.
- Reconciliación: AUD-NG-006, AUD-NG-129, AUD-NG-133 y AUD-NG-161; sin nuevo ID de hallazgo.
