     - En pantallas con ancho menor a 768px, transformar automáticamente la visualización de tabla en un listado de tarjetas colapsables/expandibles con jerarquía clara de información, evitando el desplazamiento horizontal incómodo sin amputar datos relevantes.
  4. *Generación No Bloqueante de Reportes Extensos y Exportaciones:*
     - La exportación a CSV o PDF de listados extensos debe procesarse de manera asíncrona mediante Web Workers o fragmentación con `setTimeout`/`requestIdleCallback`, mostrando barra de progreso para no congelar la pantalla.
     - Validar que las exportaciones contengan la totalidad de los datos filtrados y mantengan encabezados institucionales, totales y formatos numéricos exactos.
- **Criterios de Aceptación:**
  - [ ] Las tablas con más de 1,000 registros cambian de página y filtran en menos de 100ms sin congelar la interfaz.
  - [ ] En pantallas móviles, las tablas se transforman en tarjetas legibles con acciones accesibles.
  - [ ] La exportación de datos a hojas de cálculo respeta los filtros aplicados y no trunca filas.
- **Ampliación C1.28 / T-UX-27:** Integrar `renderUIProgressSkeleton` en las vistas dinámicas que realmente cargan datos; actualmente solo existe su definición en `js/ui-common.js` y no se encontraron llamadas en los 24 archivos JS ni en los dashboards HTML principales revisados. Evitar que el esqueleto sustituya el estado de error, vacío o datos cacheados obsoletos.
- **Criterios adicionales:** Aplicar debounce a filtros/búsquedas que disparan consultas y deduplicar únicamente lecturas idempotentes concurrentes con la misma clave normalizada (servicio, acción, usuario/contexto y payload); no fusionar mutaciones ni consultas de usuarios distintos. Probar cancelación/race conditions y que la respuesta antigua no sobrescriba resultados nuevos. Mantener skeleton accesible con aria-busy/estado de carga y retirarlo en éxito, vacío y error.

- **Ampliación C1.55 / T-UX-15 (2026-11-06):**
  - **AUD-NG-201 (ALTO/P1):** completar e integrar el motor común de filtros. La implementación vigente de `setupAdvancedTableFilters` no usa `filterFields` como allowlist; aplica únicamente coincidencia de subcadena normalizada sobre datos locales; no implementa ordenamiento; no produce por sí misma controles/etiquetas visibles para retirar filtros; no está integrada con el contrato de paginación. Además, `setFilter` elimina valores falsy (incluido `0` y `false`) y `item[field] || ''` impide filtrar correctamente esos valores. Requisitos: validar campos permitidos, soportar tipos/operadores definidos por el módulo, combinar filtros con semántica explícita, mostrar filtros activos y permitir retirarlos individualmente/limpiar, aplicar orden estable y reiniciar la página al cambiar criterios. Integrar el resultado con paginación local/remota sin descargar conjuntos completos cuando el servidor pueda filtrar.
  - **AUD-NG-202 (MEDIO/P2):** completar la persistencia de vistas de tablas. `saveView/loadSavedView` guarda únicamente filtros en `localStorage` bajo `saved_views_{containerId}`, sin aislar por usuario/rol/ámbito; no distingue vistas personales de compartidas, ni ofrece operaciones completas para listar, renombrar, duplicar, eliminar o compartir. Tampoco conserva orden, tamaño/página, búsqueda u otras preferencias relevantes. Requisitos: definir alcance personal/compartido explícito, aislar por identidad y permisos efectivos, validar destinatarios/ámbito en servidor cuando haya compartición, conservar la configuración acordada y permitir restaurar la vista institucional predeterminada. No reutilizar este mecanismo como sustituto de TASK-249, que sigue limitado a reportes institucionales.
  - **Contrato de paginación y navegación:** la integración debe aceptar filtros y ordenamiento como parte del estado de consulta; el callback remoto actual solo recibe `targetPage` y `pageSize`. La preservación al entrar/salir de detalle se coordina con TASK-486, sin duplicar su implementación de snapshots.
  - **Límites y no duplicación:** FASE2-T10 y TAREA-04 son antecedentes históricos; AUDITORÍA FASE2-07 ya detectó la falta de consumidores de `renderPaginatedTable` y amplió TASK-429. Se conserva ese hallazgo sin crear duplicado. TASK-453 continúa cubriendo el motor de filtros específico de bandejas documentales; TASK-249 cubre reportes; TASK-486 cubre navegación/restauración.
  - **Criterios de aceptación adicionales:** (1) filtros por texto, número cero, booleanos, fechas y campos no permitidos producen resultados verificables; (2) combinar y retirar filtros actualiza filas, contador y página; (3) ordenar ascendente/descendente conserva orden estable entre páginas; (4) cambio de página remota conserva filtros/orden y transmite criterios al servidor; (5) errores/cargas/vacíos tienen estados diferenciados y reintento; (6) vista personal de un usuario no aparece en otra sesión/identidad; (7) compartir/revocar una vista no amplía permisos ni ámbito de datos del destinatario; (8) restaurar vista predeterminada recupera criterios originales; (9) pruebas de navegación detalle/atrás se coordinan con TASK-486.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15638-15663; clave TASK-431; asignación única: Otros -->

---

<!-- ID: TASK-474 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T08.md ; Pendientes.md -->
### [ ] [TASK-474] Reconstruir el motor de eventos intermodulares con persistencia durable, despacho y recuperación verificables
- **Hallazgo de origen:** AUD-NG-176; secciones 1 a 5 y 7.
- **Severidad:** Alto.
- **Objetivo:** garantizar procesamiento de eventos sin pérdida, duplicación ni falso estado de éxito.
- **Acción ejecutable:** persistir evento y clave idempotente antes del despacho; reclamar trabajos mediante lease/lock; definir estados y nextAttemptAt; programar recuperación; integrar productores reales de USER/ACADEMIC/ACCOUNTING/TASK/EXAM; mantener estado por canal y ordenar eventos por entidad.
- **Archivos/módulos afectados:** backend/user-service/Code.gs y productores/consumidores de los cinco servicios; configuración de triggers.
- **Dependencias y riesgos:** AUD-NG-006 para idempotencia transversal; AUD-NG-161 para pruebas conductuales.
- **Alcance:** ciclo completo outbox, despacho, reintento, recuperación y observabilidad.
- **Criterios de aceptación:** caída entre persistencia y despacho no pierde evento; workers concurrentes no reclaman la misma operación; efectos externos son idempotentes; GLOBAL se expande a destinatarios válidos; estados por canal reflejan entrega real; trigger periódico recupera atascos; pruebas aisladas cubren caída, reintento y duplicado.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de integración, recuperación y reporte de cola.
- **Hallazgo de origen:** FASE2-T07; ampliación de AUD-NG-176/TASK-474.
- **Objetivo:** asegurar que las notificaciones reflejen eventos válidos, destinatarios autorizados y entregas reales.
- **Acción ejecutable:** completar catálogo de productores/consumidores; autenticar emisor; propagar correlationId/causationId; implementar estados por canal, lease y nextAttemptAt con backoff/jitter; expandir GLOBAL a destinatarios autorizados; evitar ciclos; separar resultado de operación principal de entrega secundaria; medir cola y atascos.
- **Archivos/módulos afectados:** backend/user-service/Code.gs y productores/consumidores de servicios; triggers y métricas.
- **Dependencias y riesgos:** AUD-NG-006/AUD-NG-161; AUD-NG-176 ya creado, no generar ID nuevo.
- **Alcance:** ampliación de TASK-474.
- **Criterios de aceptación:** eventos tienen origen/destinatarios/contrato; procesamiento concurrente no duplica; fallos se recuperan según política; notificación pendiente no marca evento como entregado; métricas identifican cola y atascos; pruebas aisladas no envían comunicaciones reales.
- **Evidencia de cierre:** pruebas del ciclo completo y métricas verificables.
- **Hallazgo de origen:** FASE2-T08, sección 4; ampliación de TASK-474.
- **Objetivo:** que cada evento permita identificar la operación que lo produjo y su cadena causal.
- **Acción ejecutable:** hacer obligatorios correlationId y causationId en eventos derivados; asociar eventId a requestId y servicio productor; validar el emisor y conservar la relación en el outbox.
- **Archivos/módulos afectados:** backend/user-service/Code.gs y productores/consumidores de eventos.
- **Dependencias y riesgos:** TASK-278, AUD-NG-083 y AUD-NG-006.
- **Alcance:** metadatos causales del bus ya asignado a TASK-474.
- **Criterios de aceptación:** ningún evento derivado carece de correlación/cadena causal; el visor puede reconstruir operación y eventos asociados; pruebas verifican la cadena entre servicios.
- **Evidencia de cierre:** pruebas E2E de causalidad y consulta.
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

<!-- ID: TASK-475 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T07.md ; Pendientes.md -->
### [ ] [TASK-475] Proteger secretos de proveedores y sanear el contenido de notificaciones multicanal
- **Hallazgo de origen:** AUD-NG-177; secciones 6 y 7.
- **Severidad:** Alto.
- **Objetivo:** impedir exposición de credenciales y ejecución de contenido no confiable en notificaciones.
- **Acción ejecutable:** mover credenciales a almacenamiento secreto; no persistirlas en configuracionJSON; eliminar el marcador HASH_CONFIG_PROTECTED como sustituto de protección; redactar secretos al consultar configuración; escapar título/mensaje y validar esquema/protocolo/dominio permitido de enlaceAccion.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; configuración de canales y plantillas de notificación.
- **Dependencias y riesgos:** permisos de administración de canales y compatibilidad de proveedores.
- **Alcance:** almacenamiento, lectura y renderizado de configuración/contenido.
- **Criterios de aceptación:** respuestas de configuración nunca incluyen secretos; la credencial se obtiene solo en servidor desde almacén protegido; payload con HTML/script se muestra como texto; enlaces javascript:/data: y dominios no autorizados se rechazan.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de redacción, control de acceso y sanitización.
- **Hallazgo de origen:** FASE2-T07; ampliación de AUD-NG-177/TASK-475.
- **Objetivo:** proteger credenciales y evitar contenido inseguro en notificaciones/logs.
- **Acción ejecutable:** separar secretos de configuración funcional; redacted fields al consultar; escapar HTML y validar enlaces; sanear errorDetails y payloads de logs.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; configuración de proveedores, plantillas y visor de logs.
- **Dependencias y riesgos:** permisos de canales; no exponer secretos a usuarios con permiso de consulta.
- **Alcance:** ampliación de TASK-475.
- **Criterios de aceptación:** ninguna respuesta incluye secretos; HTML se trata como texto; enlaces no permitidos se rechazan; logs no contienen PII/credenciales fuera de allowlist.
- **Evidencia de cierre:** pruebas de redacción, sanitización y acceso.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-177; auditoría FASE2-06 y revisión de la configuración posterior de canales
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:**
  - backend/user-service/Code.gs
  - tests/regression/user-notification-security-suite.js
- **Dependencias Expuestas:** CanalesProveedoresConfig, configureNotificationChannel, getNotificationChannelConfigs, sendMultiChannelNotification, MailApp, ROLE_PERMISSIONS y almacenamiento de secretos.
- **Descripción del Alcance:**
  1. Eliminar la persistencia de credenciales en texto claro dentro de configuracionJSON y sustituirla por referencias a secretos protegidos o cifrado real con gestión de claves fuera de la hoja.
