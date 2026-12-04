- **Evidencia C1.31:** `getInstitutionalCatalog` (líneas 3824-3883) mapea `CatalogoAsignaturas` con `estado: r[4]`, aunque el encabezado creado por `getOrCreateSheet` define `CargaHorariaRef` en el índice 4 y `Estado` en el índice 5. También devuelve filas sin filtrar por estado. `validateCatalogReference` (líneas 3885-3915) acepta referencias sin comprobar que el registro esté activo. En `js/config.js`, `fetchInstitutionalCatalog` (líneas 806-835) devuelve `status:"success"` con el catálogo estático si falta `fetchApi`, la respuesta no tiene el formato esperado o la petición falla; solo sincroniza `areasCurriculares` y no actualiza el catálogo de asignaturas. `registerNewCurricularAreaServiceConfig` (líneas 938-965) no sincroniza cambios de metadatos de áreas ya existentes ni filtra áreas inactivas.
- **Criterios de Aceptación:** el campo Estado se obtiene de la columna correcta; áreas/asignaturas inactivas no aparecen como activas ni validan referencias; la respuesta mantiene un esquema y versión explícitos; el cliente sincroniza ambos catálogos; un fallo de red o contrato no se presenta como éxito de la fuente de verdad; los fallbacks se marcan explícitamente como datos locales/no autoritativos; actualizar o desactivar un área se refleja sin duplicados ni reactivación involuntaria; pruebas cubren registros activos/inactivos, referencia inválida, catálogo vacío, respuesta malformada y fallo de transporte.
- **Ampliación C1.37 / FASE2-T04 (fuente de verdad institucional):**
  1. Definir un inventario de catálogos y configuraciones con propietario, fuente autoritativa, lectores, escritores, ámbito (global/institucional/académico/departamental/técnico), esquema, identificador estable y política de conservación. Distinguir constantes técnicas legítimas del cliente de datos y reglas de negocio institucionales.
  2. Evitar que js/config.js sea una segunda fuente editable/autoritaria de capacidades, módulos, responsabilidades, áreas y departamentos. Las copias locales solo podrán ser caché explícita o valores técnicos no institucionales; todos los consumidores deben recibir el mismo contrato y los mismos identificadores.
  3. Corregir el contrato de getInstitutionalCatalog: respuestas uniformes y versionadas para cada catalogType, estado desde la columna real, filtros por estado y ámbito, y metadatos necesarios (incluido departamento cuando aplique). El tipo ALL debe poder validarse sin asumir que data es un array.
  4. Integrar validateCatalogReference en las operaciones de escritura que aceptan referencias (incluidas asignaturas, áreas y relaciones académicas); validar existencia, tipo, estado activo, ámbito y compatibilidad en servidor. No basta con exponer el validador como acción independiente.
  5. Corregir fetchInstitutionalCatalog para sincronizar áreas y asignaturas, actualizar metadatos de elementos existentes y respetar desactivaciones. Los errores de red, contrato, ausencia de fetchApi o respuesta incompleta deben permanecer como error/fallback identificado, nunca como success autoritativo.
  6. Preservar IDs y referencias históricas al renombrar/desactivar entidades; conservar historial de cambios o snapshots cuando la modificación de metadatos/estado pueda cambiar la interpretación de registros antiguos.
  7. Exigir configuraciones institucionales obligatorias y devolver errores identificables cuando falten; no sustituir silenciosamente referencias requeridas por General, IDs inventados, defaults globales o catálogos locales obsoletos.
  8. Permitir filtrado y resolución por departamento, nivel educativo y contexto cuando la regla sea contextual; no descartar departmentId ni mezclar configuraciones académicas con constantes técnicas.
  9. Reutilizar la política de versionado e invalidación ya registrada en TASK-062 (FASE2-T17/T19); no duplicar esa tarea. Reutilizar TASK-046 y AUD-NG-083/AUD-NG-084/AUD-NG-086 para el enrutamiento de fuentes; AUD-NG-158 para el estado de áreas y referencias inactivas.
- **Criterios adicionales de aceptación:**
  - Cada catálogo/configuración compartida tiene fuente, propietario, ámbito, esquema y consumidores documentados.
  - Dos módulos consultan la misma definición vigente y reciben el mismo identificador/estado.
  - La validación se ejecuta dentro de las escrituras backend; un ID inexistente, inactivo, de otro tipo o fuera del ámbito se rechaza.
  - Cambios de nombre conservan ID; desactivaciones no eliminan ni reescriben el significado histórico.
  - Los catálogos locales se marcan como caché/fallback no autoritativo y jamás permiten persistir una referencia sin revalidación del servidor.
  - Los defaults solo se aplican a campos opcionales; la falta de configuración obligatoria produce error identificable.
  - Las pruebas cubren tipos CURRICULAR_AREAS/SUBJECTS/ALL, estado activo/inactivo, ID/código, cambio de nombre, ámbito departamental, respuesta vacía/malformada, caché obsoleta y fallo de transporte.
- **Evidencia C1.37:** js/config.js conserva CAPACITIES_CATALOG, MODULES_CATALOG, RESPONSIBILITIES_CATALOG, CURRICULAR_AREAS_CATALOG y ACADEMIC_DEPARTMENTS_CATALOG como listas locales; fetchInstitutionalCatalog solo sincroniza áreas y devuelve status success con catálogo estático ante ausencia de API, respuesta inválida o error de transporte. registerNewCurricularAreaServiceConfig solo agrega si el ID no existe, no actualiza metadatos ni estado. En Academic, getInstitutionalCatalog (líneas 3824-3883) mapea asignaturas con estado:r[4], aunque el esquema define CargaHorariaRef en índice 4 y Estado en índice 5; no filtra inactivos y el tipo ALL devuelve un objeto mientras los tipos específicos devuelven arrays. validateCatalogReference (3885-3915) solo valida cuando data es array, no comprueba estado y no se invoca desde las escrituras de creación de asignaturas/áreas ni otras operaciones académicas; para ALL falla por la forma del objeto. getSubjectCatalog repite el índice de estado incorrecto. registerCurricularAreaExtension (4084-4145) sobrescribe metadatos/estado de una fila existente y fija Inactivo_PendientePruebas; el endpoint de catálogo omite departmentId. createSubjectCatalogItem genera ASIG- + timestamp y acepta areaAcademica || General. En User, getSharedConfigurationsCatalog (185-200) publica versiones estáticas, no un catálogo persistente de catálogos institucionales. La política de caché/versionado ya está ampliada en TASK-062; no se duplica aquí.
- **Estado:** [ ] Pendiente

### [TASK-474] Reconstruir el motor de eventos intermodulares con persistencia durable, despacho y recuperación verificables
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-176; auditoría FASE2-06 y requisitos de FASE2-T07
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:**
  - backend/user-service/Code.gs
  - backend/academic-service/Code.gs
  - backend/accounting-service/Code.gs
  - backend/task-service/Code.gs
  - backend/exam-service/Code.gs
  - tests/regression/user-event-engine-suite.js
- **Dependencias Expuestas:** doPost, validateRolePermission, ROLE_PERMISSIONS, BitacoraEventos, sendMultiChannelNotification, retryFailedEventsQueue, productores de eventos interdepartamentales, contratos HMAC y AUD-NG-006/AUD-NG-161.
- **Descripción del Alcance:**
  1. Definir un contrato versionado de eventos con tipos permitidos, servicio emisor autenticado, destinatarios, datos validados, eventId, originRequestId, correlationId y causationId.
  2. Persistir primero el evento en una bandeja durable con estado PENDIENTE y reserva atómica de la clave de idempotencia; no ejecutar efectos secundarios antes de asegurar la persistencia.
  3. Evitar duplicados por combinación de servicio emisor, tipo de evento y referencia de operación, incluyendo estados pendientes, en ejecución, procesados y fallidos.
  4. Integrar los productores reales de Academic, Accounting, Task, Exam y User con el contrato autenticado, identificando qué operaciones generan eventos y qué efectos secundarios corresponden.
  5. Implementar consumidores que reclamen cada evento de forma exclusiva, registren transiciones de estado y separen el resultado de la operación principal del estado de entrega de cada canal.
  6. Aplicar maxRetries configurable, nextAttemptAt, espera progresiva, límite de intentos, estado terminal y recuperación de eventos atascados.
  7. Preservar la idempotencia de cada efecto secundario durante reintentos y recuperación; no reconstruir notificaciones sin una clave estable derivada del evento.
  8. Definir la distribución real para destinatarios individuales y globales, evitando tratar GLOBAL como una cuenta de usuario.
  9. Prevenir ciclos y recursión mediante causationId, límites de profundidad y reglas de orden por entidad cuando sean necesarias.
  10. Registrar errores sanitizados, correlación, intentos y resultados sin exponer información sensible.
- **Criterios de Aceptación:**
  - Un evento se encuentra persistido antes de ejecutar cualquier efecto secundario.
  - Dos solicitudes simultáneas con la misma identidad de evento producen una sola ejecución lógica.
  - Los productores autorizados publican eventos mediante autenticación interservicio y contrato validado.
  - Los estados pendiente, en ejecución, procesado, reintentable y fallo permanente representan el resultado real.
  - Los reintentos respetan maxRetries y nextAttemptAt, y no duplican efectos ya completados.
  - Los destinatarios GLOBAL se expanden a una audiencia definida y verificable, no a un usuario literal.
  - Un fallo de notificación secundaria no revierte ni falsea el estado de la operación principal.
  - Las pruebas usan fixtures/almacenamiento aislado y verifican persistencia, concurrencia, pérdida de respuesta, fallos parciales, recuperación, orden y ausencia de duplicados.
  - Ejecutar la suite no procesa colas ni envía comunicaciones de producción.
  - Las métricas distinguen eventos pendientes, atascados, procesados y fallidos por tipo y servicio.
- **Ampliación de evidencia (C1.42 / FASE2-T07, 2026-11-05):** `retryFailedNotificationsQueue` (backend/user-service/Code.gs:4761-4817) reintenta todos los registros `Pendiente_Reintento` sin contador persistente, `maxRetries`, `nextAttemptAt` ni retroceso progresivo. Además, `registerAndDispatchEvent` puede marcar el evento `PROCESADO` cuando `sendMultiChannelNotification` devuelve `status: success` aunque `estadoEntrega` sea `Pendiente_Reintento`. La política debe coordinar la cola secundaria por canal y separar el estado del evento del resultado de entrega de cada destinatario.
- **Estado:** [ ] Pendiente

---

### [TASK-475] Proteger secretos de proveedores y sanear el contenido de notificaciones multicanal
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-177; auditoría FASE2-06 y revisión de la configuración posterior de canales
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:**
  - backend/user-service/Code.gs
  - tests/regression/user-notification-security-suite.js
- **Dependencias Expuestas:** CanalesProveedoresConfig, configureNotificationChannel, getNotificationChannelConfigs, sendMultiChannelNotification, MailApp, ROLE_PERMISSIONS y almacenamiento de secretos.
- **Descripción del Alcance:**
  1. Eliminar la persistencia de credenciales en texto claro dentro de configuracionJSON y sustituirla por referencias a secretos protegidos o cifrado real con gestión de claves fuera de la hoja.
  2. No utilizar marcadores constantes como HASH_CONFIG_PROTECTED para representar cifrado o protección inexistente.
  3. Hacer que getNotificationChannelConfigs devuelva únicamente metadatos y configuraciones no sensibles; los secretos nunca deben incluirse en respuestas API.
  4. Aplicar control de acceso por operación y ámbito a la consulta y modificación de canales, sin permitir que roles de lectura obtengan credenciales.
  5. Escapar HTML en titulo, mensaje y demás campos insertados en plantillas de correo.
  6. Validar enlaceAccion mediante una política explícita de protocolos y destinos permitidos antes de insertarlo en href.
  7. Evitar que credenciales, tokens, direcciones y datos personales innecesarios aparezcan en bitácoras y errores.
  8. Mantener pruebas que comprueben que secretos y contenido HTML no confiable no se exponen ni alteran la plantilla.
- **Criterios de Aceptación:**
  - La hoja de configuración no almacena credenciales en texto claro.
  - Las respuestas de consulta nunca contienen secretos, tokens ni referencias internas que permitan recuperarlos.
  - Las operaciones de configuración y lectura aplican permisos mínimos.
  - Las cadenas con etiquetas HTML, atributos, scripts o entidades no alteran la estructura del correo.
  - Los enlaces no permitidos se rechazan antes de generar o enviar el correo.
  - Los logs y errores no incluyen credenciales ni datos sensibles completos.
  - Las pruebas de seguridad usan datos sintéticos y verifican tanto las respuestas como los valores persistidos.
- **Estado:** [ ] Pendiente

---

### [TASK-476] [AUD-NG-178] Establecer criterios reproducibles de escalabilidad y un plan de evolución del almacenamiento transaccional
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-178; auditoría FASE2-07 (C1.35) y requisitos de FASE2-T12.
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (escalabilidad, integridad y continuidad de datos).
- **Archivos Involucrados:** backend/academic-service/Code.gs; backend/accounting-service/Code.gs; tests/regression/; documentación de arquitectura y operación.
- **Dependencias Expuestas:** evaluateTransactionalStorageMigrationNeed, Google Sheets, operaciones multi-entidad, identificadores institucionales, relaciones académicas/contables, permisos, respaldos, sincronización y reconciliación.
- **Descripción del Alcance:**
  1. Inventariar entidades, volúmenes, operaciones críticas y transacciones lógicas que abarcan varias hojas o servicios; identificar relaciones, invariantes y límites de consistencia.
  2. Definir y recopilar métricas reproducibles por servicio, acción y operación: volumen de filas/entidades, tamaño real, lecturas/escrituras, latencia y percentiles, errores, cuotas, concurrencia, crecimiento histórico y coste de procesamiento.
  3. Establecer una línea base con escenarios representativos y documentar entorno, volumen, datos sintéticos, procedimiento, repeticiones y resultados.
  4. Definir umbrales de alerta y criterios de decisión derivados de carga esperada, límites oficiales, tendencias y objetivos de servicio; no utilizar únicamente constantes arbitrarias.
  5. Comparar alternativas (optimización de Sheets, lotes, particionamiento y almacenamiento transaccional adecuado) según transacciones, integridad referencial, concurrencia, consultas, costes, operación, seguridad y recuperación.
  6. Diseñar migración gradual solo con evidencia suficiente, identificando fuente de verdad, lectura/escritura, sincronización, corte, validación de paridad y reversión.
  7. Preservar IDs, relaciones, historial, auditoría, permisos, referencias a archivos y trazabilidad.
  8. Incorporar pruebas aisladas de carga, concurrencia, consistencia, reconciliación, recuperación y reversión con datos sintéticos; no operar sobre hojas productivas desde las suites.
  9. Documentar responsables, métricas, criterios de activación, fases, riesgos y condiciones para detener o revertir.
- **Criterios de Aceptación:**
  - Las mediciones son repetibles y comparables con una línea base explícita.
  - Los umbrales se justifican con límites documentados, carga prevista y evidencia, no solo con valores fijos.
  - La recomendación compara alternativas y cuantifica riesgos, costes y beneficios.
  - No se propone ni ejecuta migración por superar un único umbral arbitrario.
  - El plan conserva IDs, relaciones, historial, permisos, integridad y trazabilidad.
  - Existen pruebas sintéticas de consistencia, concurrencia, sincronización, corte y reversión.
  - La suite no lee ni modifica datos productivos para medir capacidad.
- **Estado:** [ ] Pendiente


---
