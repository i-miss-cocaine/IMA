### API, autenticación y salud
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: fetchApi:11-24 usa SERVICE_URLS; checkAllMicroservicesHealth:240-250 solo incluye USER/ACADEMIC/TASK/EXAM; fallback get*:145-205 puede retornar status success con isFallback.
- ChangesLogs.txt:1949-1951 afirma resolución dinámica vía SERVICE_REGISTRY, pero el código no lo hace.
- developer-service doPost:145-175 confía authRole sin token (AUD-NG-082); HMAC helpers no integrados (AUD-NG-083); fallback de secreto determinista (AUD-NG-084); autorización interservicio incompleta (AUD-NG-086).
- getServiceHealthDiagnostics:2599-2618 devuelve PASS/HEALTHY sin probar conectividad ni permisos. auditServiceBackendIsolationAndDriveSecurity:1353-1382 declara aislamientos hardcodeados.
- runFullArchitectureIntegrationAndPerformanceSuite:2132-2206 y runModularAndDynamicDashboardsRegressionSuite:2040-2114 solo verifican catálogos/diagnóstico local, no deployments reales.

### Tareas derivadas
- F6-004-A01..A06 pendientes; ver informe individual.
- Se amplían TASK-046, TASK-047, TASK-048, F23-Task02/07/10, AUD-NG-082..086, AUD-NG-174, TAREA-F6-009 y TAREA-F6-003-A09. No duplicar IDs globales.
- No se ejecutaron llamadas HTTP, Apps Script, pruebas multi-cuenta ni pruebas contra datos productivos.


## C1.222 - TAREA-F6-005 / TAREA-F6-030: servicios administrativos y financieros

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-005.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-030.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** c578aecb7503cdfe7e942a1e927b2416dcb0d739.

### Dependencias administrativas y académicas
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - getStudentFile:2510-2600 devuelve matrículas, tutores, documentos y movimientos, no cargos/pagos/facturas.
  - registerStudentEnrollment:12800-12875 escribe directamente CargosEstudiante, fuera del flujo contable.
  - initializeDirectionSecretaryDriveStructure:4246-4278 crea Direccion/Secretaria/Compartido, pero no aplica ACL ni usa lock.
  - doPost:871 enruta initializeDirectionSecretaryDriveStructure; la acción no aparece en ROLE_PERMISSIONS, contradiciendo ChangesLogs:2130-2136.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f:
  - roles Director/Secretaría:926-982; generateSessionToken:1065-1085 contiene un único role.
  - assignRoleScope/getInternalRoleAssignments guardan ámbitos, pero no se integran en el claim/validación contable.
  - getUserDynamicDashboardConfig:9270-9305 utiliza rol principal.
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: manageUserMultiRolePermissions:2585-2596 solo devuelve roles/áreas recibidos.

### Servicio contable y Drive
- backend/accounting-service/Code.gs SHA 38b979d41596b85e888b4a7060b37bbac0840a28, 17.740 líneas.
- createAdmissionCharge:2398-2421 no cierra función ni crea cargo nuevo; processPaymentReceipt no existe.
- recordStudentPayment:3891-3965 conserva brechas AUD-NG-133.
- reviewPaymentVoucher/generatePaymentReceiptPDF:4183-4260 cambia estado antes de pago y devuelve JSON, no PDF.
- createFiscalInvoice:4357-4575 guarda reciboCajaId opcional sin validar relación.
- getParentDriveFolder/getOrCreateFolder:101-113 puede usar Drive root; initializeFinancialDriveStructure:10147-10197 crea subcarpetas sin ACL.
- uploadPaymentVoucher:4110-4122 y uploadEmployeeDocument:5946-5957 almacenan fuera de la jerarquía y aplican ANYONE_WITH_LINK.
- ROLE_PERMISSIONS:196-215 no incluye Secretaría; validateRolePermission:434-484 usa claims.role único.

### Hallazgos y tareas
- H1 P0: sintaxis y creación de cargos.
- H2 P0: integridad cargo/pago/factura/recibo y PDF.
- H3 P0: privacidad/ACL de Drive.
- H4 P1: multirol y contexto de autorización.
- H5 P1: módulos/subáreas hardcodeados y sin aislamiento.
- H6 P1: carpetas Dirección/Secretaría sin permisos; acción no autorizada en ROLE_PERMISSIONS.
- H7 P1: trazabilidad de transacciones incompleta.
- H8 P1: pruebas E2E no acreditadas.
- Se amplían F5-013, AUD-NG-132..135 y AUD-NG-055..065. No se crean IDs globales duplicados.
- Tareas canónicas F6-005-A01..A06 pendientes; F6-030 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron Apps Script, HTTP, Drive/Sheets productivos, facturación SAR, pruebas multirol, concurrencia ni E2E.


## C1.223 - TAREA-F6-006 / TAREA-F6-031: plantilla académica multiárea

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-006.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-031.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** 4271c00e2eeb47143a91ebeaca5e45ea0421972b.

### Catálogo, configuración e instancias
- academic-service Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - getAcademicAreaTemplateCatalog:4281-4320 define siete defaultAreas con nombres/IDs/códigos hardcodeados; serviceUrl vacío y tools [].
  - registerCurricularAreaExtension:4080-4146 permite extensiones, pero sin unicidad/versionado suficiente.
  - runCurricularAreaServiceTests:4147-4202 devuelve cuatro PASS constantes y activa el área.
  - deployAcademicMicroserviceInstance:4494-4575 solo registra metadatos; scriptId/driveFolderId vacíos permitidos, spreadsheetId usa el ID compartido, connectivityCheck PASS constante, Estado Activo.
  - getAcademicAreaCoordinationScope:4321-4355 puede devolver todas las coordinaciones si no se filtra; scope solo área/tipo/fechas.
  - createSubjectCatalogItem:6011-6065 usa ASIG-Date.now y areaAcademica texto libre.
  - createAcademicOffer:6180-6235 usa OFE-Date.now, grado/sección como texto y no enlaza areaId/instanceId.
  - assignTeacherToAcademicArea:14180-14315 actualiza asignación activa in-place y scope sin materia/grado/sección/periodo.
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc contiene doce áreas y ocho departamentos; no coincide con el seed backend de siete.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9 usa SERVICE_URLS estáticos; no enruta por areaId/instanceId.

### Tareas, exámenes y autorización
- backend/task-service/Code.gs SHA 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe: getStudentTasks/getAllTasks son PUBLIC_ACTIONS; getStudentTasks acepta userId/grado/sección del payload; getAllTasks no exige profesorId.
- backend/exam-service/Code.gs SHA 1d93296628fae31f680004f637897e2b1314a64c: getStudentExams/getAllExams son PUBLIC_ACTIONS; filtros individuales del cliente; getAllExams no exige profesorId.
- ACADEMIC/TASK/EXAM comparten el mismo SPREADSHEET_ID; no se observa aislamiento por área/instancia.
- AUD-NG-002, AUD-NG-011, AUD-NG-158, AUD-NG-164, AUD-NG-149, AUD-NG-165, AUD-NG-167, AUD-NG-168 y AUD-NG-124 se amplían; no se crean IDs globales duplicados.

### Hallazgos y tareas
- H1 P1: catálogo hardcodeado y divergente.
- H2 P0: despliegue de metadatos, sin proyectos/recursos reales.
- H3 P1: relaciones incompletas e historial mutable.
- H4 P0: consultas públicas TASK/EXAM y falta de aislamiento.
- H5 P1: coordinación sin enforcement por ámbito.
- H6 P1: frontend/backend sin routing por instancia.
- H7 P1: pruebas PASS simuladas.
- H8 P1: falta de E2E.
- Tareas canónicas F6-006-A01..A06 pendientes; F6-031 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron Apps Script, HTTP, despliegues, Drive/Sheets productivas, matrículas reales, concurrencia ni E2E.


## C1.224 - TAREA-F6-007 / TAREA-F6-032: despliegue de microservicios académicos

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-007.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-032.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** 510ddbe23393771e74e5652d52fab0fd40099e3d.

### Despliegue y configuración
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - deployAcademicMicroserviceInstance:4494-4575 solo actualiza InstanciasMicroserviciosAcademicos; scriptId/driveFolderId vacíos permitidos; spreadsheetId usa base compartida; connectivityCheck PASS y Estado Activo constantes.
  - getAcademicMicroserviceDeployments:4650-4685 solo lee metadatos, sin deploymentId/URL ni historial.
  - configureAcademicLevelsAndDynamicStorage:4576-4649 crea carpetas por rol/usuario y niveles en hoja global; no ACL, no recursos por instancia; responsibilities sin uso; areaId/coordinationType solo log.
  - runCurricularAreaServiceTests:4147-4202 devuelve PASS constantes y activa el área.
  - toggleCurricularAreaStatus:4206-4245 permite Activo/Inactivo sin puerta de pruebas.
- developer-dashboard.html SHA 2b69f1bf7ffbbe4902e81de14d6315cedb035a1e y js/developer.js SHA 6fa4c4bd9be580c974b1fbede4f0cf79485dc331 no contienen formulario/handlers de despliegue.
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc: líneas 214-215 mantienen procedimiento manual de crear Apps Script y copiar Code.gs.
- No se encontró aprovisionamiento real por Apps Script API ni deploymentId/endpoint URL en los componentes inspeccionados.

### Hallazgos y tareas
- H1 P0: registro de metadatos presentado como despliegue real.
- H2 P0: dashboard sin flujo de despliegue.
- H3 P1: sin estados, reanudación, rollback ni OAuth.
- H4 P1: almacenamiento por rol/usuario sin ACL ni aislamiento de instancia.
- H5 P1: sin historial/versionado.
- H6 P1: actor y rol enviados por payload, no verificados.
- H7 P1: coordinaciones/responsabilidades no configuradas realmente.
- Se amplían AUD-NG-011, AUD-NG-164 y AUD-NG-158; no se crean IDs globales duplicados.
- Tareas canónicas F6-007-A01..A06 pendientes; F6-032 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron Apps Script API, OAuth, creación de proyectos, deployments, Drive/Sheets productivas, concurrencia ni E2E.


## C1.225 - TAREA-F6-008 / TAREA-F6-033: plano de control central y registro de servicios

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-008.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-033.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** df861afda6dea6b063a8b2702e466a0b838ea0ae.

### Registro central
- backend/developer-service/Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412:
  - getCentralServiceRegistry:2415-2472 devuelve seis servicios hardcodeados Activos si el catálogo está vacío o falla; defaults comparten Spreadsheet y omiten endpoint/Drive/dependencias/lastContact.
  - registerServiceInstance:2473-2530 permite endpoint vacío, Spreadsheet compartido y permisos ["*"] por defecto.
  - updateServiceStatus:2531-2574 guarda historial, pero solo una columna state y updatedBy del payload.
  - auditInterServiceCalls:2575-2584 retorna auditLogs vacío.
  - manageUserMultiRolePermissions:2585-2600 devuelve roles/áreas recibidos sin persistir.
  - executeOperationalCommand:2387-2415 usa allowlist, pero devuelve resultado sintético.
- backend/user-service/Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: recordTraceabilityLog:4548-4615 persiste una fila, pero no se invoca automáticamente.
- backend/academic-service/Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5: validateApiContractsTestSuite:3915-3985 prueba funciones locales y permite status:error como PASS.
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: timeout 60s, dos reintentos, SERVICE_URLS estáticos; sin correlationId/idempotencyKey.
- developer-dashboard.html SHA 2b69f1bf7ffbbe4902e81de14d6315cedb035a1e y js/developer.js SHA 6fa4c4bd9be580c974b1fbede4f0cf79485dc331 no contienen UI/handlers del registro.

### Contrato y dependencias
- createInterServiceEnvelope/verifyInterServiceEnvelope existen en developer/user/academic, pero no hay llamadas desde fetchApi/doPost.
- Servicios operativos usan SERVICE_URLS directos; no se identificó dependencia obligatoria de getCentralServiceRegistry.
- AUD-NG-078, 082, 083, 084, 086, 007 y 158 se amplían; no se crean IDs globales duplicados.

### Hallazgos y tareas
- H1 P1: registro central incompleto y falsos Activos.
- H2 P0: correlationId/HMAC no integrados.
- H3 P1: retries sin idempotencia.
- H4 P0: multirol no persistido ni aplicado.
- H5 P1: dashboard sin administración del registro.
- H6 P1: trazabilidad y pruebas de contrato no verifican interoperabilidad.
- H7 P2: comandos allowlist seguros pero simulados.
- H8 P1: independencia arquitectónica sin prueba de caída.
- Tareas canónicas F6-008-A01..A06 pendientes; F6-033 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron llamadas interservicio, pruebas HTTP, caída del control plane, OAuth, idempotencia ni E2E.


## C1.226 - TAREA-F6-009 / TAREA-F6-034: salud, diagnóstico, métricas y errores

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-009.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-034.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** d44b7131773aac442a74e66549563a408122850a.

### Salud y cobertura
- USER/ACADEMIC/ACCOUNTING tienen ping, pero devuelven dbConnected:true constante.
- TASK/EXAM no tienen ping; DEVELOPER tampoco.
- Solo ACADEMIC/DEVELOPER exponen getServiceHealthDiagnostics; DEVELOPER devuelve PASS constante y ACADEMIC fija connectivity/permissions y solo comprueba Spreadsheet y Drive root.
- USER/getServiceHealthReport usa LogsSistema, versiones fijas y errores acumulados.
- checkAllMicroservicesHealth cubre USER/ACADEMIC/TASK/EXAM; TASK/EXAM carecen de ping y ACCOUNTING/DEVELOPER no se monitorizan.
- js/teacher.js incluye ACCOUNTING, pero TASK/EXAM no responden ping y DEVELOPER se omite.
- fetchApi usa 60s fijos; options.timeout=6000 no se aplica.

### Métricas y logs
- USER/getOperationalCapacityMetrics agrega BitacoraTrazabilidad sin cobertura automática de cada solicitud; no mide todas las cuotas/GAS.
- ACADEMIC capacityUsagePct=15.5 fijo; TASK hace consulta puntual de Drive; EXAM mide filas/lectura.
- USER/ACADEMIC/ACCOUNTING tienen logger estructurado; TASK/EXAM no presentan el mismo logger.
- recordStructuredLog no existe en dispatcher USER aunque js/api.js lo llama.
- getStructuredLogs devuelve DTO inglés y filtros severity/startDate/endDate; UI envía severidad/servicio/limit y espera campos españoles.
- sanitizePayloadForLog solo oculta algunas claves de credenciales; no PII/finanzas ni message.
- developer.js muestra fallbackLogs; getCentralizedLogs devuelve sampleLogs y resolveLogId no persiste.
- No hay mapa común de endpoints/contratos/dependencias.

### Hallazgos y tareas
- H1 P0: contrato de salud ausente en todos los servicios.
- H2 P1: diagnósticos parciales o PASS constantes.
- H3 P1: monitor incompleto y timeout no aplicado.
- H4 P1: métricas incompletas y valores fijos.
- H5 P0: logs estructurados no uniformes.
- H6 P0: sanitización insuficiente.
- H7 P1: DTO/filtros rotos y datos simulados.
- H8 P1: falta mapa de dependencias y diagnóstico de causa.
- Se amplían AUD-NG-144, AUD-NG-145, AUD-NG-163, AUD-NG-086, AUD-NG-083, AUD-NG-007 y AUD-NG-084; no se crean IDs globales duplicados.
- Tareas canónicas F6-009-A01..A06 pendientes; F6-034 referencia el mismo bloque.

### Estado de pruebas
Inspección estática/manual. No se ejecutaron HTTP, Apps Script runtime, cuotas reales, Drive/Sheets productivas, E2E ni pruebas de indisponibilidad.


## C1.227 - TAREA-F6-010 / TAREA-F6-035: administración segura de logs y comandos

**Informes:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-010.md y AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-035.md  
**Dictamen:** NO CUMPLE en ambas. **HEAD inicial:** d28540e54020f7a7a0faee89db8e8466cd562d8d.

