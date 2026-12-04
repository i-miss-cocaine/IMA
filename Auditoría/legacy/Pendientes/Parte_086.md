- **Ampliación C1.86 / TAREA-F4-P2-02:** `generateSessionToken` (1065-1080) emite tokens con expiración de 24 horas; `revokeUserSession` (2318-2330) escribe `revoked_user_*` y `revoked_session_*` con TTL de 21.600 segundos (6 horas). Si la marca expira y la cuenta sigue Activa, el token firmado puede conservar vigencia hasta completar sus 24 horas. Además, `loginUser` (2479-2547) solo rechaza Suspendida/Desactivada/Bloqueada y permite emitir token para Pendiente/InvitacionEnviada; `verifySessionToken` (1083-1140) exige estado vigente exactamente Activa, por lo que el login puede responder éxito y la siguiente llamada protegida rechazar el mismo token. `manageAccountState` (2342-2386) persiste Usuarios!K antes de llamar a `dispatchSecurityEvent`; el único archivo versionado en backend/user-service es Code.gs y no contiene definición local del dispatcher. La referencia ausente provoca error posterior a la escritura, sin rollback. Se amplía el hallazgo existente; no crear ID nuevo.
- **Estado:** [ ] Pendiente

### [AUD-NG-006] Incorporar idempotencia por operación en reintentos del cliente API
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-006
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** js/api.js y endpoints de escritura en backend/
- **Dependencias Expuestas:** fetchApi, contratos de acciones, claves de idempotencia, persistencia
- **Descripción del Alcance:** Clasificar acciones por semántica de lectura/escritura y enviar una clave idempotente estable para cada operación de escritura reintentable. El servidor debe reservar la clave atómicamente y devolver el resultado original ante duplicados.
- **Criterios de Aceptación:** Simular pérdida de respuesta después de persistir una escritura y comprobar que el reintento no duplica datos, pagos, documentos ni movimientos.

- **Ampliación C1.33 / FASE2-05 (2026-11-05):** En `js/api.js`, `fetchApi` (11-205) no genera ni agrega `idempotencyKey`/`idempotencyToken`; ante fallos de red reintenta la misma acción y payload hasta dos veces. En Accounting y Academic, `checkAndRegisterIdempotencyKey` solo consulta `CacheService.getScriptCache()`; no reserva una clave pendiente ni adquiere un lock antes de ejecutar. `saveIdempotentResult` escribe el resultado después de que la operación termina exitosamente y lo conserva 21600 segundos (6 horas). Dos solicitudes simultáneas pueden observar cache miss y ejecutar ambas; una escritura parcial que termina en error tampoco guarda resultado y el reintento puede repetirla.
- **Criterios adicionales:** generar una clave estable por mutación antes del primer intento; reservarla atómicamente con estado en curso; persistir resultado/estado de forma recuperable y con retención definida; asociar operación, actor verificado e institución; resolver reintentos concurrentes y respuestas perdidas sin duplicar efectos; probar expiración/evicción de caché y fallos después de persistencia. FASE2-T02 marcada completada no acredita estos criterios.

- **Estado:** [ ] Pendiente

### [AUD-NG-007] Aplicar el timeout configurado por llamada en fetchApi
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-007
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/api.js
- **Dependencias Expuestas:** fetchApi, checkMicroserviceHealth, checkAllMicroservicesHealth
- **Descripción del Alcance:** Usar options.timeout cuando se configure y definir un valor predeterminado cuando no se suministre. Limpiar el temporizador en todos los caminos de éxito, error y reintento.
- **Criterios de Aceptación:** Una llamada con timeout de 6000 ms aborta dentro del margen definido; las llamadas sin opción conservan el límite predeterminado; los reintentos no dejan temporizadores activos.
- **Ampliación C1.28 / T-UX-27:** Se confirma en `js/api.js` que `checkMicroserviceHealth` llama a `fetchApi(..., { timeout: 6000 })`, pero `fetchApi` ignora `options.timeout` y programa siempre 60000 ms. El parámetro no limita la solicitud; la medición de latencia del health check puede tardar hasta 60 s en vez de 6 s.
- **Criterios adicionales:** Probar timeout de 6000 ms con servidor lento, abort real, limpieza de temporizador, reintentos y fallback; documentar el límite efectivo en cada intento y no reportar el health check como dentro del umbral si excedió el timeout solicitado.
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
- **Ampliación de alcance derivada de TAREA-02 (auditoría 2026-11-05):** además del inventario técnico por archivo, consolidar en el mismo registro maestro los requisitos funcionales, técnicos, de seguridad, rendimiento y mantenimiento, con identificadores estables para requisitos y subcapacidades. Cada registro debe relacionar fase/función, tipo y origen del requisito, componente, dependencias, criterios de aceptación, pruebas reproducibles, evidencias, estado funcional y de verificación, prioridad, tarea de resolución y cambios/versiones que puedan afectar su cumplimiento.
- **Criterios adicionales de aceptación:**
  - Distinguir requisitos originales, capacidades existentes, defectos, funcionalidades incompletas, propuestas nuevas y elementos no verificables.
  - Detectar requisitos sin implementación o evidencia, pruebas sin requisito asociado y componentes sin responsable o documentación suficiente.
  - Relacionar frontend, servicios, tablas, permisos, archivos e integraciones, incluyendo las áreas curriculares y servicios especializados.
  - Mantener trazabilidad de cambios entre requisito, componente, dependencia, prueba y tarea de resolución; identificar el impacto potencial de cada cambio.
  - Calcular cobertura sobre elementos identificables y evidencias ejecutadas; los bloqueos y elementos no probados no se contabilizan como éxitos.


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
- **Descripción del Alcance:** Sustituir las referencias no definidas motivoBaja por el dato validado motivoSalida. Añadir estado por etapa y reanudación idempotente para que un fallo posterior a desactivar la cuenta no deje una desvinculación incompleta sin trazabilidad.
- **Criterios de Aceptación:** La función no produce ReferenceError; cada etapa registra resultado; fallos parciales pueden reanudarse; la cuenta permanece desactivada; todas las adscripciones y responsabilidades se cierran; la operación repetida no duplica ni revierte pasos.
- **Estado:** [ ] Pendiente

### [AUD-NG-018] Preservar historial inmutable de asignaciones docentes a áreas académicas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-018
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs
- **Dependencias Expuestas:** assignTeacherToAcademicArea, DocentesAreasAcademicas, CoordinacionesArea
- **Descripción del Alcance:** Cuando cambien fechas, tipo de vinculación o coordinación, cerrar la asignación anterior y crear una nueva versión vinculada, sin sobrescribir los datos históricos.
- **Criterios de Aceptación:** Las rotaciones conservan registros anteriores inmutables; consultas históricas reconstruyen titularidad y vigencias; no existen asignaciones activas duplicadas.
- **Estado:** [ ] Pendiente

### [AUD-NG-019] Calcular nómina por intervalos cuando cambian contratos dentro del período
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-019
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, ContratosLaborales, ExpedientesLaborales, PlanillasNomenclatura
- **Descripción del Alcance:** Diferenciar contratos realmente superpuestos de contratos sucesivos no superpuestos. Calcular cada intervalo del período con su salario, jornada y condiciones vigentes y sumar los importes proporcionales.
- **Criterios de Aceptación:** Un cambio salarial a mitad de mes aplica ambos salarios por sus días; contratos superpuestos siguen generando incidencia; no se excluyen contratos sucesivos válidos.
- **Estado:** [ ] Pendiente

### [AUD-NG-020] Integrar el tratamiento remunerativo de incapacidades médicas en nómina
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-020
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/accounting-service/Code.gs
- **Dependencias Expuestas:** calculatePayrollPeriod, IncapacidadesMedicas, PlanillasNomenclatura, incUpdates
