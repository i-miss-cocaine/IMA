- getSharedConfigurationsCatalog debe consultar un catálogo persistente de contratos/configuraciones con id, versión, vigencia, consumidores, versión mínima, compatibilidad, estado deprecado, dependencias y política de migración; legacyVersionSupport no puede ser una bandera sin adaptadores/pruebas.
- getSystemConfigurations debe exponer versión, timestamp y actor verificados. saveSystemConfiguration no debe fijar versión 1.0 ni sobrescribir sin historial: incrementar versión, conservar valor anterior, registrar actor/fecha/ámbito y devolver configVersion nueva.
- Agregar control de concurrencia/optimistic locking: dos ediciones sobre la misma versión no deben sobrescribirse; una versión obsoleta debe recibir conflicto y no escribir.
- Al guardar configuración, invalidar realmente caché en servidor y notificar a consumidores afectados. manageInstitutionalDataCache(FLUSH_GLOBAL) no puede limitarse a registrar un evento; debe purgar las entradas correspondientes y reportar el resultado real.
- Validar versión vigente en operaciones críticas; definir qué cambios requieren recarga completa y cuáles actualización selectiva. Los fallos de sincronización no pueden reportarse como éxito.
- Implementar rollback real por versión/snapshot, con previsualización, autorización, auditoría y conservación de historial; el texto rollbackProcedure no basta.
- Pruebas con cliente actual/obsoleto, major/minor/patch, versiones inválidas, servicio desconocido, servicio nuevo, dos ediciones concurrentes, caché caliente/fría, caída de red, propagación por ámbito, restauración y compatibilidad de registros históricos.

### AUD-NG-077 - Disponibilidad, permisos, esquema e historial de fuentes
- Comparar schemaVersion registrado con el contrato de hojas/columnas que requiere cada consumidor antes de activar o resolver una fuente. Rechazar versiones incompatibles; no asumir 1.0 cuando la versión falta sin política explícita.
- registerSpreadsheetSource no debe sobrescribir schemaVersion ni otros metadatos sin historial inmutable, actor verificado, timestamp y validación de compatibilidad. Conservar la versión previa y exigir migración/rollback cuando cambie el esquema.
- resolveSpreadsheetSource debe comprobar el contrato antes de devolver spreadsheetId; no basta con retornar schemaVersion como dato informativo.
- Probar fuente antigua, futura, inválida, ausente, migrada y con historial de versiones; confirmar que datos históricos siguen siendo interpretables.

### AUD-NG-078 - Metadatos y permisos verificados de servicios
- La versión declarada en SERVICE_REGISTRY debe corresponder a la versión real del deployment y del contrato servido. No usar v8.4.0/1.0.0 como etiquetas estáticas sin evidencia del endpoint.
- Registrar contractVersion, serviceVersion, deploymentId, fecha de vigencia y compatibilidad mínima por servicio; validar coherencia antes de activar y al cambiar endpoint/deployment.
- El catálogo central debe detectar versiones desconocidas, incompatibles o deprecadas y bloquear su activación o informar el estado real; no asumir compatibilidad por fallback 1.0.0.

Hallazgo nuevo: ninguno; las brechas se corresponden con TASK-062, AUD-NG-077 y AUD-NG-078. Progreso: 27/183 identificadores únicos auditados; 156 pendientes. Siguiente tarea: FASE2-T18.

AMPLIACIÓN DE TAREAS EXISTENTES DERIVADA DE FASE2-T18 (2026-11-05)

No se crea AUD-NG nuevo. Las deficiencias del tablero y de sus fuentes de datos se asignan a tareas pendientes existentes.

### AUD-NG-144 - Health checks reales y cobertura completa de servicios
- openInstitutionalHealthDashboardModal no puede consumir getServiceHealthMetrics sin definición/contrato disponible ni convertir su fallback de ceros en estado OPERATIVO/SALUDABLE. Debe distinguir NO MEDIDO, SIN TELEMETRÍA, ONLINE, DEGRADADO y OFFLINE.
- Conectar el tablero institucional a checkAllMicroservicesHealth y a las métricas backend verificadas. No presentar la hora local del render como última medición; mostrar timestamp y antigüedad de cada fuente.
- Corregir la cobertura: USER/ACADEMIC ping actual responde dbConnected=true fijo; TASK/EXAM no implementan ping; ACCOUNTING sí tiene ping pero está excluido; DEVELOPER delega a doGet/controlPlaneConnected=true sin comprobar dependencias. El inventario monitorizado debe derivarse de SERVICE_REGISTRY y cada servicio debe exponer un ping real con comprobación de dependencia crítica.
- En getServiceHealthDiagnostics, no dejar connectivity/permissions como PASS por defecto; cada check debe ejecutarse realmente y su resultado debe afectar el estado final. Revisar la exposición pública del diagnóstico: no publicar información operativa interna sin política de acceso.
- js/developer.js debe clasificar state=Degradado aunque status sea success; no puede mostrar ONLINE/100% Operativo si la latencia rebasa el umbral o faltan servicios del inventario.
- El estado global debe degradarse cuando una dependencia crítica, servicio esencial o cola de eventos esté fallida/pendiente; la falta de telemetría no equivale a disponibilidad.
- Pruebas por servicio: ping válido, acción inexistente, endpoint no desplegado, timeout, respuesta lenta, error de dependencia, fallo de Spreadsheet/Drive y ausencia de telemetría. Incluir ACCOUNTING y DEVELOPER.

### AUD-NG-145 - Bitácora central, filtros y sanitización
- getTraceabilityCorrelationLogs debe admitir filtros por intervalo temporal y tipo/severidad de incidencia, además de servicio/estado/correlationId; mantener paginación y límites seguros.
- recordTraceabilityLog no debe persistir errorDetails sin sanitización por esquema. getTraceabilityCorrelationLogs no debe devolver PII, credenciales, RTN, cuentas ni datos financieros en bruto; conservar detalle técnico seguro y correlación.
- Integrar los eventos/mediciones al tablero con DTO consistente. Distinguir origen y destino para identificar la dependencia que causa degradación.

### AUD-NG-007 - Timeout configurable en fetchApi
- checkMicroserviceHealth pasa timeout:6000, pero fetchApi mantiene 60000 ms fijo. Aplicar options.timeout, abortar dentro del margen configurado y limpiar temporizadores en éxito/error/reintento. El monitor debe mostrar TIMEOUT como estado distinto de offline/servicio sin ping.

### AUD-NG-008 - Diferenciar indisponibilidad de respuestas vacías/fallback
- El fallback de openInstitutionalHealthDashboardModal no puede convertirse en métricas cero confirmadas ni estado saludable. La UI debe mostrar SIN TELEMETRÍA/ERROR DE CONSULTA y mantener visible el último dato válido con su antigüedad, claramente identificado como obsoleto.
- No usar status success con colecciones vacías o métricas predeterminadas para concluir que un servicio está operativo.

### TASK-064 - Observabilidad preventiva, métricas y tablero de capacidad
- Integrar getOperationalCapacityMetrics con el panel. Adaptar el DTO: backend entrega capacidadEstado/resumenGeneral/desgloseServicios y la UI espera totalCalls/successCalls/failedCalls/quotaErrors/serviceMetrics. No mantener dos contratos incompatibles.
- getOperationalCapacityMetrics debe filtrar por ventana temporal y servicio/acción, identificar origen/destino y registrar frescura real. No devolver OPTIMO si no existen eventos o si los datos exceden la antigüedad permitida; devolver NO_MEDIDO/SIN_DATOS.
- Medir disponibilidad, latencia, tasa de error, cuotas, reintentos, procesos pendientes y fallidos de BitacoraEventos, trabajos bloqueados y dependencias. Las métricas deben provenir de telemetría real, no de métricasClient confiadas al navegador.
- Integrar timestamp del último evento medido, período de cálculo, fuente de datos y cobertura de instrumentación. La hora de consulta no sustituye la frescura del dato.
- Configurar umbrales por servicio/acción y alertas deduplicadas; no usar únicamente umbrales fijos (>10%, >5 cuotas o >50 errores acumulados).
- La suite INT-04 debe validar el DTO real de getOperationalCapacityMetrics (hoy espera capacidadOperativa, propiedad inexistente) y fallar de forma visible si no se ejecuta/si falla; no devolver éxito global sin considerar casos fallidos.
- El tablero debe incluir filtros por servicio, periodo y tipo de incidencia; atribución de dependencia; detalle técnico saneado y enlace a diagnóstico/recuperación.
- Estado global no puede ser saludable con servicios esenciales sin medir, colas críticas pendientes, eventos fallidos permanentes o dependencias críticas degradadas.

AUD-NG-163 permanece DUPLICADA y consolidada; no reabrirla como tarea independiente. Progreso: 28/183 identificadores únicos auditados; 155 pendientes. Siguiente tarea: FASE2-T19.

### [AUD-NG-173] Integrar y completar la vista de actividad reciente contextual
- **Origen del Hallazgo:** Auditoría de tareas completadas, T-UX-26; evidencia en `js/ui-common.js` y `ChangesLogs.txt` (octubre de 2026).
- **Severidad/Clasificación:** Medio (P2; integración funcional, navegación y privacidad de actividad).
- **Archivos Involucrados:** `js/ui-common.js`, paneles de control por rol, módulos que generan actividad, pruebas de regresión; relacionado con TASK-067 y TASK-221.
- **Problema Detectado:** T-UX-26 implementó `recordRecentActivity`, `getRecentActivity` y `renderContextualRecentActivity`, pero la auditoría no encontró llamadas a esas funciones ni integración del renderizador en los paneles principales revisados (Dirección, Coordinación, Secretaría, Contabilidad, Docente, Estudiante y Desarrollador). Por tanto, el bloque de código existe, pero no se demuestra una vista visible ni un flujo real de registro. El almacenamiento utiliza una clave global de localStorage sin identidad de usuario/institución; el filtrado solo por rol no aísla cuentas. La navegación solo llama a `switchActiveView`; no se demuestra que `targetId` abra o restaure el registro concreto. El renderizado concatena `title` y `description` en `innerHTML` sin escape contextual.
- **Alcance y requisitos:**
  1. Integrar el panel en los dashboards pertinentes por rol y conectar eventos reales de módulos, sin inventar actividad ni registrar datos sensibles.
  2. Asegurar aislamiento por `authUserId` e `institucionId`, coordinado con TASK-067; las reglas de visibilidad deben basarse en permisos vigentes, no solo en valores de rol almacenados localmente.
  3. Distinguir claramente entradas informativas de tareas pendientes y enlazar las tareas accionables con la bandeja institucional TASK-221, evitando duplicar su fuente de verdad.
  4. Hacer que el destino valide la existencia y autorización del registro; el `targetId` debe ser consumido por el módulo destino para abrir el elemento concreto, o mostrar una alternativa clara si ya no está disponible.
  5. Insertar títulos/descripciones como texto seguro (por ejemplo, `textContent`/nodos DOM) y validar timestamps, límites y estructura de cada entrada.
  6. Definir retención, límite y limpieza de actividad, incluyendo cambio de cuenta, cierre de sesión y datos obsoletos.
  7. Añadir pruebas automatizadas y de navegador para registrar, filtrar, ordenar, renderizar, navegar, cambiar de usuario y manejar destinos inexistentes.
- **Criterios de aceptación:**
  - La vista aparece en cada dashboard que corresponda y muestra solo actividad real y autorizada.
  - El registro de actividad está conectado a eventos reales; el feed no permanece vacío por falta de productores.
  - Dos usuarios/instituciones que compartan navegador no pueden ver ni sobrescribir actividad ajena.
  - Los elementos informativos y pendientes se distinguen y los pendientes remiten a la fuente de verdad.
  - Abrir un elemento navega al registro exacto autorizado; un registro eliminado o inaccesible se maneja sin error ni fuga.
  - Contenido de texto malicioso no se interpreta como HTML ejecutable.
  - Las pruebas cubren orden temporal, roles, permisos, cambio de cuenta y navegación.

### [AUD-NG-174] Normalizar contratos API y manejo de errores entre cliente y microservicios
- **Origen del Hallazgo:** Auditoría de tareas completadas FASE2-02; contraste con FASE2-T03 y ChangesLogs.txt.
- **Severidad/Clasificación:** Alto (P1; consistencia operativa y detección fiable de fallos).
- **Archivos Involucrados:** `js/api.js`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, pruebas de contrato/regresión.
- **Dependencias Expuestas:** `fetchApi`, `textResponse`, `validateApiContractsTestSuite`, `ContentService.MimeType.TEXT`, `isFallback`.
- **Problema Detectado:** Academic/Accounting solo normalizan status/timestamp y un código genérico; fetchApi no valida un esquema común, acepta respuestas heterogéneas y devuelve éxito vacío con isFallback para algunas lecturas. La suite de Academic permite que status:error cuente como PASS y no prueba el transporte real; Accounting no tiene suite equivalente. Los errores de doPost exponen error.message y el toast de autorización inserta parsed.message mediante innerHTML.
  1. Definir envelope común versionado para éxito/error con status, data, error.code, mensaje público seguro, timestamp y correlationId/requestId.
  2. Normalizar excepciones internas a códigos estables sin filtrar stack, identificadores sensibles ni detalles de infraestructura.
  3. Validar el esquema en fetchApi; distinguir resultado vacío legítimo, error de negocio, HTTP, transporte, timeout, HTML y JSON inválido.
  4. No devolver status:success para fallos de lectura; conservar un indicador de fallback inequívoco y exigir que los consumidores lo manejen.
  5. Unificar MIME/serialización y documentar compatibilidad para Academic y Accounting.
  6. Renderizar mensajes de error como texto seguro, no mediante concatenación en innerHTML.
  7. Sustituir validateApiContractsTestSuite por pruebas que no acepten errores como éxito y que incluyan Accounting y llamadas reales a endpoints.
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

### [AUD-NG-175] Corregir el contrato, la sincronización y la validación de los catálogos institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-175 (FASE2-03 y revisión de la implementación posterior FASE2-T04).
- **Severidad/Clasificación:** Alto (integridad y consistencia de catálogos institucionales).
- **Archivos Involucrados:** `js/config.js`; `backend/academic-service/Code.gs`; `backend/user-service/Code.gs`; `tests/regression/modular-dashboard-suite.js`.
