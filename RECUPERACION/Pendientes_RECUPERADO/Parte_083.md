  15. Probar compatibilidad hacia atrás entre diferentes versiones publicadas de un mismo workflow.
  16. Probar resolución dinámica de fuentes de datos mediante `resolveSpreadsheetSource`.
  17. Asegurar no regresión de todas las funcionalidades y suites previas (Fases 9, 10, 11, 15, 16, 17, 18, 19, 20, 21, 22).
- **Comportamiento Esperado:**
  Las nuevas implementaciones deberán contar con pruebas reproducibles que permitan comprobar que las capacidades existentes continúan funcionando y que las nuevas no introducen regresiones en el ecosistema.
- **Criterios de Aceptación:**
  - [ ] Ejecutar la suite completa y verificar resultados 100% reproducibles y exitosos.
  - [ ] Comprobar que los casos multicuenta se ejecutan en cuentas y servicios de prueba independientes.
  - [ ] Verificar que los escenarios de concurrencia e idempotencia se cubren y pasan satisfactoriamente.
  - [ ] Comprobar que cualquier regresión en funcionalidades previas bloquea la aprobación de la entrega.
  - [ ] Generar un reporte estructurado de resultados por subcapacidad y cobertura de pruebas.
  - [ ] Todas las pruebas de regresión previas (53/53) se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

---
## FASE 24 — INFORMES, INDICADORES Y ANÁLISIS INSTITUCIONAL
---

---

## TAREAS NUEVAS DERIVADAS DE LA AUDITORÍA DE TAREAS MARCADAS COMO COMPLETADAS (NG_beta)

Las siguientes tareas se anexan sin alterar el histórico ni los estados de las 83 entradas originales marcadas como completadas. El estado [X] original se conserva hasta que cada criterio sea revalidado; estas tareas nuevas registran los incumplimientos encontrados.

### [AUD-NG-001] Corregir la integración del token de sesión entre login y llamadas API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-001
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/auth.js, js/api.js, backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** loginUser, currentUser, fetchApi, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Conservar el token devuelto por loginUser en la sesión de usuario y transmitirlo en todas las llamadas protegidas. Definir un contrato único de token entre frontend y servicios y evitar que las operaciones protegidas dependan de credenciales que el cliente no conserva.
- **Criterios de Aceptación:** El inicio de sesión almacena la credencial; fetchApi la envía sin permitir que el payload sobrescriba identidad verificada; una operación protegida válida funciona y una llamada sin token es rechazada.
- **Estado:** [ ] Pendiente

### [AUD-NG-002] Eliminar consultas sensibles de las listas de acciones públicas y aplicar autorización contextual
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-002
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** PUBLIC_ACTIONS, validateRolePermission, getStudentTasks, getAllTasks, getAllStudentProjects, getDriveStorageQuotaMetricsReport, getStudentExams, getAllExams
- **Descripción del Alcance:** Retirar de PUBLIC_ACTIONS las consultas que contienen datos institucionales o personales. Obtener el usuario objetivo exclusivamente de claims verificados y comprobar permisos de rol, relación familiar, grupo y ámbito antes de devolver registros.
- **Criterios de Aceptación:** Las consultas sensibles sin token fallan; manipular userId, grado o sección no permite consultar registros ajenos; cada rol solo obtiene los datos autorizados y los intentos indebidos quedan auditados.
- **Estado:** [ ] Pendiente

### [AUD-NG-003] Exigir expiración válida y obligatoria en todos los tokens de sesión
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-003
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs
- **Dependencias Expuestas:** generateSessionToken, verifySessionToken, claims.exp
- **Descripción del Alcance:** Rechazar tokens sin exp, con exp no numérico, vencido o con estructura de claims incompleta. Aplicar la misma validación en todos los servicios que aceptan tokens.
- **Criterios de Aceptación:** Tokens sin expiración, con expiración inválida o vencida son rechazados en todos los microservicios; los tokens válidos emitidos por loginUser siguen funcionando.
- **Estado:** [ ] Pendiente

### [AUD-NG-004] Sustituir la derivación predecible del secreto HMAC por configuración segura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-004
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs
- **Dependencias Expuestas:** AUTH_TOKEN_SECRET, Script Properties, computeHmacSignature, generateSessionToken, verifySessionToken
- **Descripción del Alcance:** Eliminar el fallback derivado de SPREADSHEET_ID y exigir un secreto aleatorio de alta entropía configurado fuera del código. Definir distribución segura, rotación y compatibilidad coordinada entre servicios.
- **Criterios de Aceptación:** Si falta el secreto, el servicio falla de forma cerrada; ningún servicio deriva secretos de identificadores públicos; la rotación invalida o migra credenciales según procedimiento documentado.
- **Estado:** [ ] Pendiente

### [AUD-NG-005] Garantizar revocación inmediata y coherente del estado de cuenta en todos los servicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-005
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs, backend/task-service/Code.gs, backend/exam-service/Code.gs, backend/academic-service/Code.gs, backend/accounting-service/Code.gs
- **Dependencias Expuestas:** Usuarios, CacheService, acct_state_*, revokeUserSession, invalidateUserRoleCache, manageInstitutionalDataCache
- **Descripción del Alcance:** Centralizar o coordinar la invalidación de cachés de estado de cuenta y sesiones para que una suspensión o desvinculación se aplique en todos los servicios sin esperar a la expiración de caché.
- **Criterios de Aceptación:** Tras desactivar una cuenta, todos los servicios rechazan nuevas solicitudes en la siguiente operación; las pruebas cubren caché caliente y fría, revocación de sesión y fallos parciales.
- **Estado:** [ ] Pendiente

### [AUD-NG-006] Incorporar idempotencia por operación en reintentos del cliente API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-006
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/api.js y endpoints de escritura en backend/
- **Dependencias Expuestas:** fetchApi, contratos de acciones, claves de idempotencia, persistencia
- **Descripción del Alcance:** Clasificar acciones por semántica de lectura/escritura y enviar una clave idempotente estable para cada operación de escritura reintentable. El servidor debe reservar la clave atómicamente y devolver el resultado original ante duplicados.
- **Criterios de Aceptación:** Simular pérdida de respuesta después de persistir una escritura y comprobar que el reintento no duplica datos, pagos, documentos ni movimientos.
- **Estado:** [ ] Pendiente

### [AUD-NG-007] Aplicar el timeout configurado por llamada en fetchApi
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-007
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/api.js
- **Dependencias Expuestas:** fetchApi, checkMicroserviceHealth, checkAllMicroservicesHealth
- **Descripción del Alcance:** Usar options.timeout cuando se configure y definir un valor predeterminado cuando no se suministre. Limpiar el temporizador en todos los caminos de éxito, error y reintento.
- **Criterios de Aceptación:** Una llamada con timeout de 6000 ms aborta dentro del margen definido; las llamadas sin opción conservan el límite predeterminado; los reintentos no dejan temporizadores activos.
- **Estado:** [ ] Pendiente

### [AUD-NG-008] Diferenciar fallos de red de respuestas legítimas vacías
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-008
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** js/api.js y consumidores de acciones get*
- **Dependencias Expuestas:** fetchApi, isFallback, PersistenceManager, dashboards
- **Descripción del Alcance:** Evitar devolver status=success con colecciones vacías cuando la consulta falló. Definir un estado de error/fallback explícito y actualizar consumidores para presentar datos obsoletos o indisponibilidad sin confundirlos con ausencia real de registros.
- **Criterios de Aceptación:** Una caída del servicio nunca se presenta como consulta exitosa vacía; los consumidores distinguen respuesta remota, caché y fallback.
- **Estado:** [ ] Pendiente

### [AUD-NG-009] Sustituir pruebas de presencia textual por pruebas funcionales reproducibles
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-009
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js, tests/regression/modular-dashboard-suite.js y suites relacionadas
- **Dependencias Expuestas:** Persistencia, RBAC/ABAC, concurrencia, idempotencia, servicios académicos y dashboards
- **Descripción del Alcance:** Crear pruebas que ejecuten funciones y flujos reales contra dependencias aisladas o mocks conductuales controlados, validando persistencia, permisos, límites, concurrencia, recuperación y efectos colaterales. Las pruebas de includes() y existencia de archivos no se considerarán evidencia funcional.
- **Criterios de Aceptación:** Cada criterio de aceptación tiene un caso reproducible que invoca el comportamiento bajo prueba; los reportes distinguen pruebas unitarias, integración y pruebas de despliegue.
- **Estado:** [ ] Pendiente

### [AUD-NG-010] Completar el inventario técnico de MapaDependencias.md
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-010
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** MapaDependencias.md y módulos frontend/backend
- **Dependencias Expuestas:** Funciones, variables globales, constantes, clases, eventos, imports, consumidores y contratos de API
- **Descripción del Alcance:** Documentar por archivo las funciones, parámetros, retornos, consumidores, variables, constantes, clases, eventos y dependencias entrantes/salientes. Vincular componentes con tareas y pruebas.
- **Criterios de Aceptación:** El mapa permite rastrear un elemento hasta sus consumidores y pruebas; cada módulo central cuenta con su inventario y contratos.
- **Estado:** [ ] Pendiente

### [AUD-NG-011] Demostrar o completar el aislamiento de microservicios por área curricular
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-011
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** backend/, js/config.js, configuración de despliegues, MapaDependencias.md
- **Dependencias Expuestas:** academic-service, developer-service, fuentes de datos, permisos y contratos interservicio
- **Descripción del Alcance:** Documentar y verificar qué servicios son independientes por área curricular, qué despliegues y fuentes de datos utilizan, y cómo se limitan sus permisos. Si la separación no existe, diseñar la arquitectura requerida sin asumir que la modularización funcional equivale a aislamiento operativo.
- **Criterios de Aceptación:** Cada área declarada dispone de evidencia de despliegue, fuente de datos, permisos, contratos y pruebas de aislamiento; las áreas no implementadas quedan identificadas como pendientes.
- **Estado:** [ ] Pendiente

### [AUD-NG-013] Corregir la suplantación de rol en consultas de expedientes de bienestar
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-013
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** getAttendanceFollowupCases, validateStudentWelfareAccess, _verifiedRole, CasosSeguimiento
- **Descripción del Alcance:** Utilizar exclusivamente _verifiedRole para decisiones de autorización y eliminar la precedencia de authRole suministrado por el cliente. Aplicar la verificación de confidencialidad a toda consulta, aunque categoriaCaso se omita o manipule.
- **Criterios de Aceptación:** Un Profesor, Secretaría o Subdirector no puede elevar su rol enviando authRole; los casos confidenciales quedan restringidos según la configuración institucional; los intentos no autorizados generan auditoría.
- **Estado:** [ ] Pendiente

### [AUD-NG-014] Validar estado, prefijo y rango completo del CAI antes de emitir facturas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-014
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** createFiscalInvoice, AutorizacionesCAI, FacturasFiscales, LockService
- **Descripción del Alcance:** Rechazar CAI inactivos, vencidos o agotados incluso cuando se envíen explícitamente. Validar que el número propuesto respete prefijo, rango inicial/final y correlativo siguiente; no aceptar correlativos arbitrarios del cliente.
- **Criterios de Aceptación:** CAI inactivo o vencido siempre se rechaza; números fuera de prefijo/rango se rechazan; dos emisiones concurrentes reciben correlativos únicos y consecutivos; recibos internos no consumen correlativos fiscales.
- **Estado:** [ ] Pendiente

### [AUD-NG-015] Corregir tarifas faltantes y deduplicación de generación masiva de cargos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-015
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** previewBatchMonthlyCharges, generateBatchMonthlyCharges, TarifasPlanPago, ConceptosCobro, CargosEstudiante, applyApprovedScholarshipsToCharges
- **Descripción del Alcance:** Eliminar la tarifa fallback fija de L 1,200 y bloquear o excluir con incidencia los estudiantes sin tarifa autorizada. La clave de deduplicación debe incluir estudiante, concepto, período y año lectivo; registrar fallos de aplicación de becas y no informar éxito total si hubo errores.
- **Criterios de Aceptación:** Estudiantes sin tarifa no generan cargos; dos conceptos distintos del mismo estudiante/período se procesan independientemente; reintentos no duplican el mismo concepto; descuentos aprobados quedan reflejados o el lote reporta fallo explícito.
- **Estado:** [ ] Pendiente

### [AUD-NG-016] Corregir reversión parcial y validación de elegibilidad de reembolsos
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-016
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** reversePayment, processPaymentRefund, PagosAbonos, CargosEstudiante, MovimientosCajaBancos, AsientosContables
- **Descripción del Alcance:** Modelar reversión parcial sin marcar el pago completo como revertido cuando conserva saldo aplicado. Calcular el saldo del cargo con importes netos reales y rechazar reembolsos de pagos anulados, revertidos o no confirmados.
- **Criterios de Aceptación:** Reversiones parciales sucesivas suman sin exceder el pago; el remanente permanece aplicado; el cargo refleja el saldo exacto; pagos no elegibles no admiten reembolso; los contra-asientos cuadran por importe.
- **Estado:** [ ] Pendiente

### [AUD-NG-017] Corregir la variable de motivo y garantizar la continuidad del offboarding
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-017
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** processEmployeeOffboarding, Usuarios, ExpedientesLaborales, HistorialAdscripciones, AsignacionesAmbitosRoles, DocentesAreasAcademicas, CoordinacionesArea
