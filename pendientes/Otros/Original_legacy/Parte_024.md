- **Descripción del Alcance:** Reemplazar las comprobaciones nominales de runCriticalProcessConcurrencySuite por pruebas conductuales que ejecuten operaciones reales en un entorno aislado. La suite actual solo adquiere un lock, cuenta filas y marca PASSED sin verificar invariantes; además consulta TransaccionesCobro, mientras recordStudentPayment escribe en PagosAbonos. Implementar casos que comprueben contención concurrente, pérdida de respuesta después de persistir, reintento con la misma clave, rechazo de una clave reutilizada con payload incompatible, recuperación de una operación no ejecutada y reconocimiento de una operación ya completada. Cubrir pagos, emisión documental/CUV, matrículas y planillas. No duplicar la implementación de claves estables y reserva atómica del cliente/backend (AUD-NG-006) ni la corrección transaccional específica de pagos (AUD-NG-133); esta tarea se limita a que las pruebas realmente detecten sus incumplimientos.
- **Criterios de Aceptación:**
  - Ningún caso obtiene PASSED por contar filas o adquirir un lock sin validar el resultado de negocio.
  - La prueba de pagos inspecciona PagosAbonos y comprueba unicidad de la clave/operación y ausencia de doble efecto.
  - La prueba de CUV compara los códigos emitidos y falla ante duplicados.
  - Dos solicitudes concurrentes con la misma clave producen un solo efecto observable.
  - Una respuesta perdida seguida de reintento devuelve/reconoce el resultado original sin crear otra entidad.
  - Una clave reutilizada con contenido incompatible se rechaza.
  - Se cubren matrículas y planillas, además de pagos y documentos.
  - Los fallos de validación, autorización, persistencia y caché producen resultados de prueba diferenciados; la suite no informa éxito si un caso no se ejecutó.
  - Las pruebas utilizan fixtures/datos aislados y no alteran registros productivos.
- **Relaciones:** AUD-NG-006 (idempotencia por operación en fetchApi); AUD-NG-133 (idempotencia atómica de pagos); FASE2-T02.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** Además de `runCriticalProcessConcurrencySuite` (Accounting, 10505-10550), `runConcurrencyAndConsistencySuite` (Academic, 3296-3320) solo invoca una vez `withConcurrencyLock` con una función que devuelve `executed:true`; no inicia dos operaciones concurrentes ni verifica persistencia/invariantes. La suite devuelve `status:"success"` aunque `todasPruebasPasaron` sea falso. `withConcurrencyLock` solo tiene esa llamada desde la propia suite, no está integrado como ejecutor de operaciones reales.
- **Alcance adicional:** comprobar que `LockService.getScriptLock()` en proyectos Apps Script separados no se interprete como bloqueo distribuido entre Accounting y Academic; verificar operaciones que escriben recursos compartidos mediante un mecanismo común o una estrategia de consistencia explícita. Probar `createStudentEnrollment` con `skipLock` e `isInternalCall:true`, además de la ruta legacy `registerStudentEnrollment` sin lock y fallos entre escrituras. Mantener las relaciones con AUD-NG-006, AUD-NG-129 y AUD-NG-133 sin duplicarlas.

- **Ampliación C1.88 / TAREA-F4-P2-04:** La búsqueda en los dos archivos bajo tests/regression no encontró casos para `createSecurityDelegation`, `revokeSecurityDelegation`, `updateUserProfile` o `manageAccountState`. La suite académica solo contiene aserciones de locks para otras operaciones (p. ej. lotes contables/workflow); la suite modular no aporta casos de estas funciones. Se mantiene el alcance de pruebas de concurrencia reales/aisladas de AUD-NG-161; no crear duplicado.
- **Ampliación C1.90 / TAREA-F4-P3-01:** No se encontraron pruebas para `generatePrivilegeAndAccountAuditReport`, su programación, persistencia/entrega ni su conteo de delegaciones. Los dos archivos tests/regression revisados no contienen referencias a esta función. Se revalida la brecha de pruebas conductuales bajo AUD-NG-161; no crear duplicado.
- **Ampliación C1.91 / TAREA-F4-P3-02:** No se encontraron pruebas para `getPaginatedAuditLogReport`, mapeo de columnas, nombre de hoja de trazabilidad, filtros, paginación, límite de lectura ni integración con el dashboard Developer. Los dos archivos tests/regression revisados no contienen referencias a la función. Se revalida la brecha de pruebas de auditoría; no crear duplicado.
- **Ampliación C1.92 / TAREA-F4-P3-03:** No se encontraron pruebas específicas para `auditAndReconcileIdentityInconsistencies`, `autoFix`, ausencia/hoja Usuarios vacía, fallos parciales, invalidación de caché, lock ni auditoría por registro. Se revalida la falta de pruebas conductuales de reconciliación bajo AUD-NG-161.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-162 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-162] Integrar la expiración de sesión con el cliente API y mostrar aviso en login
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-162 (auditoría de completadas.md, T-UX-01).
- **Severidad/Clasificación:** Alto (P1; autenticación, autorización y experiencia de sesión).
- **Archivos Involucrados:** js/api.js; js/ui-common.js; js/auth.js; login.html; backend/user-service/Code.gs; pruebas UX/regresión.
- **Dependencias Expuestas:** fetchApi; handleSessionExpired; setupCommonUI; sessionToken; currentUser; usuario_actual; usuario_sesion; getUserVerifiedRole; verifySessionToken; doPost; AUTH_PERMISSION_DENIED; login.html?session_expired=; runUXSuiteTests / UX-01.
- **Descripción del Alcance:** Completar el flujo extremo a extremo de expiración y rechazo de autenticación. Actualmente ui-common.js define handleSessionExpired y elimina claves de sesión/redirige al login, pero fetchApi no invoca el manejador. login.html y auth.js no interpretan el parámetro session_expired ni muestran aviso. El backend utiliza AUTH_PERMISSION_DENIED tanto para tokens ausentes/inválidos como para denegaciones ordinarias de rol. Definir un contrato inequívoco que distinga autenticación inválida, expirada o revocada de autorización insuficiente; conectar fetchApi con el manejador únicamente para los primeros casos; conservar la sesión cuando el usuario simplemente carezca de permiso; y presentar en login un aviso informativo y seguro. La inicialización de setupCommonUI debe garantizar que el manejador esté disponible antes de que fetchApi lo necesite, sin introducir dependencias de orden frágiles.
- **Criterios de Aceptación:**
  - El backend devuelve un código/estado diferenciable para token ausente, inválido, expirado o revocado, distinto de una denegación ordinaria de rol/permisos.
  - fetchApi identifica el error de autenticación y llama a handleSessionExpired una sola vez, evitando ciclos de redirección o múltiples notificaciones.
  - La expiración elimina las claves de sesión pertinentes de localStorage y sessionStorage y redirige al login con un motivo controlado y codificado.
  - login.html interpreta session_expired y muestra un aviso claro sin reflejar texto arbitrario del query string ni introducir XSS.
  - Una respuesta de permiso insuficiente no elimina credenciales, no cierra la sesión y no redirige al login.
  - El comportamiento funciona aunque las llamadas API se produzcan durante la inicialización; la disponibilidad del manejador no depende de un orden accidental de scripts.
  - Las pruebas conductuales cubren token ausente, inválido, expirado, revocado, permiso insuficiente, limpieza de ambos almacenamientos, redirección, banner y ausencia de doble ejecución.
  - La suite UX-01 falla cuando cualquier parte del flujo extremo a extremo está desconectada; no basta con comprobar typeof handleSessionExpired.
- **Relaciones:** AUD-NG-001 (propagación del token); AUD-NG-003 (vigencia del token backend); AUD-NG-005 (coherencia de revocación); AUD-NG-159 (protección de logout/revocación); AUD-NG-160 (vigencia del rol firmado). Esta tarea se limita al contrato de errores y a la integración UX de expiración, sin duplicar la corrección de esos mecanismos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-163 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-163] (DUPLICADO, CONSERVADO PARA TRAZABILIDAD) Instrumentar cuotas, capacidad operativa y reanudación segura de trabajos masivos
- **Origen del Hallazgo:** Auditoría de completadas.md / TAREA-03 (supervisión operativa y prevención de agotamiento de cuotas).
- **Severidad/Clasificación:** Alto (P1; disponibilidad, continuidad operativa y consumo de recursos).
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; `js/api.js`; `js/persistence.js`; pruebas de integración/carga.
- **Dependencias Expuestas:** `getOperationalCapacityMetrics`, `getServiceHealthReport`, `getStorageQuotaMetricsReport`, `getDriveStorageQuotaMetricsReport`, `getGradingPerformanceAndPersistenceMetrics`, `fetchApi`, `LockService`, `CacheService`, `BitacoraTrazabilidad`, `LogsSistema` y procesos masivos.
- **Descripción del Alcance:** Instrumentar de forma consistente el consumo de recursos por servicio y operación. Registrar, cuando la plataforma lo permita, tiempos, volúmenes, errores, reintentos y métricas de uso/umbral de Apps Script, Sheets, Drive, notificaciones y servicios externos. Diferenciar límites diarios, por ejecución, por usuario y de concurrencia; cuando una cuota no sea consultable en tiempo real, documentar explícitamente la limitación y usar indicadores observables sin presentar estimaciones como valores reales. Clasificar errores temporales, permanentes, de cuota, autorización y validación. Implementar umbrales configurables y alertas preventivas deduplicadas para administradores. Incorporar checkpoints persistentes y reanudación segura de trabajos masivos desde el último resultado confirmado, junto con límites de concurrencia y cesión de ejecución para procesos extensos. No duplicar la implementación de idempotencia/reintentos (AUD-NG-006/AUD-NG-069), health checks (AUD-NG-144), bitácora central (AUD-NG-145), ni pruebas de concurrencia/recuperación (AUD-NG-161).
- **Criterios de Aceptación:**
  - Las métricas distinguen servicio, operación, periodo, resultado y tipo de error sin depender de contadores exclusivamente locales al navegador.
  - Los indicadores de cuota se basan en datos reales disponibles o se identifican explícitamente como estimaciones; no se usan porcentajes constantes.
  - Los errores de cuota se distinguen de errores de permisos, validación, red y lógica.
  - Los umbrales generan alertas preventivas verificables y no duplicadas a los administradores autorizados.
  - Los trabajos masivos registran progreso y último elemento confirmado; reanudarlos no duplica ni pierde operaciones.
  - Los límites de concurrencia y duración están documentados y se aplican a procesos críticos.
  - Las pruebas aisladas cubren umbral, clasificación, alerta, agotamiento simulado, fallo parcial, reanudación, duplicación y concurrencia.
- **Estado:** [DUPLICADA] No ejecutar independientemente; consolidada en tareas preexistentes.

Nota de reconciliación (2026-11-05): AUD-NG-163 se solapa con TASK-064 (cuotas/capacidad/alertas), AUD-NG-144/AUD-NG-145 (health checks/bitácora), AUD-NG-006/AUD-NG-069/AUD-NG-133/AUD-NG-161 (reintentos/idempotencia/pruebas) y TASK-154/TASK-227/TASK-265 (checkpoints/reanudación). Se conserva el rastro, pero no debe ejecutarse como tarea independiente.

---

<!-- ID: AUD-NG-174 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-174] Normalizar contratos API y manejo de errores entre cliente y microservicios
- **Origen del Hallazgo:** Auditoría de tareas completadas FASE2-02; contraste con FASE2-T03 y ChangesLogs.txt.
- **Severidad/Clasificación:** Alto (P1; consistencia operativa y detección fiable de fallos).
- **Archivos Involucrados:** `js/api.js`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, pruebas de contrato/regresión.
- **Dependencias Expuestas:** `fetchApi`, `textResponse`, `validateApiContractsTestSuite`, `ContentService.MimeType.TEXT`, `isFallback`.
- **Problema Detectado:** Academic/Accounting solo normalizan status/timestamp y un código genérico; fetchApi no valida un esquema común, acepta respuestas heterogéneas y devuelve éxito vacío con isFallback para algunas lecturas. La suite de Academic permite que status:error cuente como PASS y no prueba el transporte real; Accounting no tiene suite equivalente. Los errores de doPost exponen error.message y el toast de autorización inserta parsed.message mediante innerHTML.
- **Alcance y requisitos:**
  1. Definir envelope común versionado para éxito/error con status, data, error.code, mensaje público seguro, timestamp y correlationId/requestId.
  2. Normalizar excepciones internas a códigos estables sin filtrar stack, identificadores sensibles ni detalles de infraestructura.
  3. Validar el esquema en fetchApi; distinguir resultado vacío legítimo, error de negocio, HTTP, transporte, timeout, HTML y JSON inválido.
  4. No devolver status:success para fallos de lectura; conservar un indicador de fallback inequívoco y exigir que los consumidores lo manejen.
  5. Unificar MIME/serialización y documentar compatibilidad para Academic y Accounting.
  6. Renderizar mensajes de error como texto seguro, no mediante concatenación en innerHTML.
  7. Sustituir validateApiContractsTestSuite por pruebas que no acepten errores como éxito y que incluyan Accounting y llamadas reales a endpoints.
- **Criterios de aceptación:**
  - Todos los endpoints cubiertos responden con envelope versionado y esquema verificable.
  - Un error interno conserva código público estable y no filtra error.message sensible.
  - Una lectura vacía válida se distingue de servicio no disponible o JSON inválido.
  - El cliente rechaza respuestas incompatibles y los consumidores no presentan fallbacks como datos confirmados.
  - Las pruebas cubren éxito, vacío, error de negocio, autorización, excepción, HTTP no exitoso, HTML, JSON inválido, timeout y Accounting.
  - La suite solo marca PASS cuando se cumplen los resultados esperados, no por la mera presencia de claves en una respuesta error.
  - Los mensajes dinámicos no se interpretan como HTML.
- **Ampliación derivada de FASE2-T03:**
  1. Inventariar todas las operaciones expuestas por USER, ACADEMIC y ACCOUNTING y sus consumidores reales; documentar propósito, parámetros, tipos, campos obligatorios, restricciones, respuesta, errores, autenticación/autorización, efectos secundarios y semántica de repetición/idempotencia.
  2. Definir una política explícita de versionado y compatibilidad de contratos que contemple campos nuevos, campos opcionales, deprecaciones y cambios incompatibles, con pruebas que detecten regresiones antes del despliegue.
- **Criterios de aceptación adicionales:**
  - El catálogo cubre todas las acciones públicas de los tres servicios y enlaza cada operación con sus consumidores reales.
  - Las solicitudes inválidas se rechazan en el servidor según tipos, campos y rangos documentados.
  - Los cambios compatibles mantienen consumidores existentes; los incompatibles se versionan o se rechazan por pruebas de contrato.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-219 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-219] Restringir el alcance, la autoridad y la trazabilidad de las delegaciones de seguridad
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-219 (TAREA-F4-P1-01, C1.76).
- **Severidad/Clasificación:** Alto (P1) · Seguridad · Escalada de privilegios · ABAC.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js.
- **Dependencias Expuestas:** createSecurityDelegation, getSecurityDelegations, revokeSecurityDelegation, hasActiveDelegationForAction, validateRolePermission, ROLE_PERMISSIONS, dynamic_permissions_matrix, DelegacionesSeguridad, campo ambito y accionesAutorizadas.
