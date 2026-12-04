  3. Identificar las operaciones que necesitan exclusión mutua, control de versiones, validación de estado o deduplicación.
  4. Evitar que una bandera como "skipLock" permita omitir protecciones en rutas accesibles desde solicitudes externas.
  5. Definir una política de adquisición, tiempo de espera y liberación de bloqueos.
  6. Distinguir la protección de una sección crítica de una transacción que abarca varias escrituras.
  7. Definir cómo se detectan y recuperan operaciones parcialmente completadas.
  8. Resolver conflictos mediante una regla explícita, por ejemplo, rechazo por versión desactualizada o reintento controlado.
  9. Mantener la consistencia de identificadores y relaciones cuando dos procesos compiten por crear o actualizar el mismo registro.
- **Criterios de Aceptación:**
  1. Dos operaciones concurrentes que generan el mismo recurso lógico no crean duplicados.
  2. Los bloqueos se liberan tras éxito y error.
  3. Un tiempo de espera al adquirir un bloqueo genera un error controlado.
  4. La omisión de bloqueo no puede activarse arbitrariamente desde una solicitud pública.
  5. Los bloqueos de un servicio no se presentan como garantía de exclusión mutua en otro servicio independiente.
  6. Una interrupción entre escrituras relacionadas produce un estado detectable y un procedimiento de recuperación.
  7. Las pruebas concurrentes no muestran pérdidas de actualizaciones ni relaciones inválidas.
  8. Los procesos recuperados conservan la integridad de los registros existentes.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T07 | Fuentes: completadas.md -->
### [ ] [FASE2-T07] Fortalecer el motor de eventos y la ejecución de procesos automáticos
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Servicio de usuarios, preferencias de notificaciones, servicios que producen eventos y mecanismos de registro.
- **Descripción del Alcance:**
  1. Inventariar los eventos que desencadenan acciones entre departamentos.
  2. Definir para cada evento su origen, destinatarios, datos necesarios, efectos secundarios y reglas de autorización.
  3. Establecer un identificador único del evento y una referencia a la operación que lo originó.
  4. Registrar estados como pendiente, procesado, fallido y pendiente de recuperación, según el mecanismo utilizado.
  5. Definir políticas de reintento, espera progresiva y límite de intentos.
  6. Evitar que la repetición de un evento duplique notificaciones, pagos, documentos u otras acciones.
  7. Definir qué procesos requieren orden de ejecución y cómo se manejan los eventos retrasados.
  8. Permitir detectar procesos atascados y fallos reiterados.
  9. Mantener la configuración de canales y preferencias de los destinatarios sin comprometer la entrega de acciones institucionales obligatorias.
  10. Separar el estado de la operación principal del estado de una notificación secundaria.
  11. Evitar ciclos de eventos y ejecuciones recursivas sin límite.
  12. Registrar los resultados y errores sin almacenar información sensible innecesaria.
- **Criterios de Aceptación:**
  1. Un evento válido provoca el resultado esperado en su destinatario.
  2. Un evento repetido no duplica efectos secundarios.
  3. Un fallo del destinatario queda registrado y puede identificarse posteriormente.
  4. Un proceso recuperado no repite una acción que ya se completó.
  5. Los eventos inválidos o no autorizados no ejecutan acciones protegidas.
  6. Es posible distinguir un evento pendiente de uno procesado y de uno fallido.
  7. La indisponibilidad de un canal de notificación no modifica incorrectamente el estado de la operación institucional principal.
  8. Los procesos automáticos no generan ciclos ilimitados.
  9. Las alertas de riesgo académico, inasistencia y mora conservan sus reglas de negocio, y sus umbrales pueden verificarse con casos de prueba.
  10. Los fallos reiterados pueden detectarse sin depender de inspecciones manuales del código.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T08 | Fuentes: completadas.md -->
### [ ] [FASE2-T08] Implementar trazabilidad y correlación de operaciones entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 6 & 7)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/api.js`
- **Dependencias Expuestas:** `BitacoraEventos`, `js/api.js`, contratos de servicios y motor de eventos.
- **Descripción del Alcance:**
  1. Asignar un identificador de correlación a cada operación relevante.
  2. Propagarlo entre los servicios que participan en la misma operación.
  3. Registrar el servicio, la acción, el resultado, la duración y la referencia de la dependencia invocada.
  4. Registrar reintentos, conflictos, rechazos de autorización y recuperaciones.
  5. Diferenciar errores del cliente, errores de validación, fallos de dependencia y errores internos.
  6. Relacionar eventos automáticos con la operación que los originó.
  7. Evitar registrar tokens, contraseñas, datos financieros completos o información personal innecesaria.
  8. Establecer reglas de conservación y acceso a los registros.
  9. Facilitar la búsqueda de operaciones por identificador, tipo de acción, estado y periodo.
- **Criterios de Aceptación:**
  1. Una operación que atraviesa dos o más servicios puede reconstruirse mediante su identificador de correlación.
  2. Los registros distinguen éxito, fallo, reintento y recuperación.
  3. Un fallo de dependencia puede relacionarse con la operación que lo provocó.
  4. Los registros no exponen credenciales ni datos sensibles innecesarios.
  5. Un usuario sin permisos no puede consultar registros de auditoría restringidos.
  6. La ausencia de un registro esperado puede detectarse en las pruebas de integración.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T09 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-07.md ; completadas.md -->
### [ ] [FASE2-T09] Supervisión real de cuotas, errores y capacidad
- `js/api.js` SHA `6b24f666db30a811a8e9b38d466fc6001cf6dfa9`: no contiene `OPERATIONAL_HEALTH_METRICS` ni `getServiceHealthMetrics`, aunque ChangesLogs.txt atribuye esos contadores a T09. `fetchApi` mantiene reintentos lineales de 1/2 segundos condicionados a fragmentos textuales de errores de red; no instrumenta transversalmente solicitudes, resultados, latencia, acción, servicio, intento ni cuota. El timeout es fijo de 60 segundos y `options.timeout` no se aplica.
- `backend/user-service/Code.gs` SHA `12079dd410aa6d8afbce55a4bc62a79dea605f9`: `getOperationalCapacityMetrics` (línea 4080) agrega todas las filas de `BitacoraTrazabilidad`, calcula latencia media/tasa de error y clasifica cuotas por coincidencia textual en `ErrorDetalle`. No mide cuota disponible/consumida, límites oficiales, usuario, proyecto, ejecución ni ventana temporal. Usa umbrales genéricos `errorRate > 10%` y `quotaEvents > 5`.
- `recordTraceabilityLog` (línea 4548) es el único escritor localizado de `BitacoraTrazabilidad`. La acción existe en el dispatcher, pero no se localizaron productores en Academic, Accounting, Task o Exam ni instrumentación cliente que la invoque. La cobertura depende de registros manuales.
- `metricsClient` se devuelve sin validación como dato aportado por el cliente. La prueba INT-04 espera `capacidadOperativa`, propiedad que el endpoint no devuelve (retorna `capacidadEstado`, `resumenGeneral` y `desgloseServicios`). La prueba de trazabilidad espera `logs`, mientras el endpoint devuelve `registros`.
- `js/ui-common.js` SHA `986938b8a311a41ed4cb3d135b66b6aaea4bed67`: `openInstitutionalHealthDashboardModal` (línea 1944) consume `window.getServiceHealthMetrics`, no definida en los módulos y paneles principales revisados. En ausencia de esa función usa métricas cero y representa los servicios como saludables; no consulta el endpoint de capacidad ni el health check real.
- `backend/academic-service/Code.gs` SHA `daf1883ec0b8d4f0ff2bc673af8a4e8c5bbd03fc`: `getStorageQuotaMetricsReport` (línea 4352) fija `capacityUsagePct` en 15.5 e `incidentCount` en 0. La suma de tamaño lee `r[5]` de `DocumentosEstudiante`, cuya cabecera corresponde a `DriveFileId`, no a bytes. `driveAccessStatus` queda `OPERATIONAL` por defecto y no se comprueba acceso real a Drive.

**Criterios incumplidos:** métricas transversales de solicitudes; clasificación estructurada de errores de cuota; política específica de reintentos/backoff; umbrales basados en cuotas oficiales; alertas preventivas deduplicadas; salud no basada en valores cero; pruebas de telemetría controladas.

**Reconciliación:** ampliar TASK-064, AUD-NG-144/AUD-NG-145, AUD-NG-007/AUD-NG-008 y AUD-NG-161. AUD-NG-163 ya consta como duplicado/consolidado; no reabrirlo.
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `OPERATIONAL_HEALTH_METRICS`, `fetchApi`, registros de backend y cuotas oficiales.
- **Descripción del Alcance:**
  1. Inventariar las métricas existentes y distinguir datos locales del cliente de mediciones del servidor.
  2. Medir solicitudes, errores, latencias, reintentos y fallos por servicio.
  3. Identificar los límites aplicables a cada servicio, proyecto y tipo de cuenta.
  4. Registrar errores de cuota y tiempos de espera como categorías diferenciadas.
  5. Establecer umbrales de advertencia basados en cuotas verificadas y datos de uso reales.
  6. Definir límites de reintentos, espera máxima y tratamiento de errores permanentes.
  7. Detectar aumentos anormales de latencia, errores y concurrencia.
  8. Proporcionar información útil para determinar si un servicio está degradado.
  9. Evitar que la instrumentación agregue una carga desproporcionada o exponga información sensible.
  10. Documentar la capacidad real de los mecanismos de supervisión y las limitaciones de las métricas disponibles.
- **Criterios de Aceptación:**
  1. Una solicitud correcta y una fallida generan métricas diferenciables.
  2. Un error de cuota puede distinguirse de un error de validación o de una caída de red.
  3. Los reintentos respetan un máximo definido y no continúan indefinidamente.
  4. Las métricas permiten identificar qué servicio presenta más errores o latencia.
  5. Los umbrales se relacionan con límites documentados y no con cifras genéricas sin validar.
  6. Las alertas se generan cuando las condiciones configuradas se cumplen.
  7. El sistema no informa que un servicio está saludable basándose únicamente en llamadas registradas por el cliente.
  8. Las pruebas de supervisión permiten verificar que los registros se generen ante condiciones controladas.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T10 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-07.md ; completadas.md -->
### [ ] [FASE2-T10] Implementar paginación eficiente y consultas escalables de datos
- `js/ui-common.js`: `renderPaginatedTable` (línea 1999) pagina localmente con `slice`; el modo remoto depende de callback externo `fetchRemotePage`. El componente no invoca los endpoints ni crea el callback. No se encontraron consumidores en los módulos JS y paneles principales de las áreas académica/contable revisados.
- El componente no valida `pageSize`/`currentPage`, no limita el tamaño máximo, no presenta estados de carga/error ni controla reintentos del callback remoto. El callback solo recibe página y tamaño.
- Academic `getPaginatedAcademicHistory` (línea 3221) y Accounting `getPaginatedJournalEntries` (línea 13899) leen `getDataRange().getValues()` completo, luego filtran, transforman, ordenan y aplican `slice`.
- Ambos endpoints usan `parseInt(...) || default` sin validar enteros positivos ni máximo; aceptan páginas/tamaños negativos o arbitrariamente grandes. No hay clave secundaria única, cursor ni snapshot para preservar posiciones cuando se insertan/eliminan registros.
- No se localizaron pruebas específicas de estos endpoints/helper en `tests/regression/modular-dashboard-suite.js` ni `tests/regression/academic-grading-suite.js`.

**Criterios incumplidos:** la paginación reduce la respuesta, pero no las lecturas/procesamiento de la hoja completa; no hay límites máximos; no se acredita orden estable ni prevención de duplicados/omisiones; el helper remoto no está integrado; faltan estados de carga/error/reintento, mediciones y pruebas con conjuntos pequeños/grandes/vacíos/modificados.

**Reconciliación:** ampliar TASK-429 (rendimiento de tablas/UI) con integración real del componente, límites de página, orden estable, filtros, lecturas eficientes, errores y pruebas de rendimiento/regresión. Mantener separada TASK-064 y AUD-NG-007.
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `window.renderPaginatedTable`, servicios de consulta y contratos API.
- **Descripción del Alcance:**
  1. Determinar si la paginación actual es local o del lado del servidor.
  2. Incorporar paginación en el origen de datos para conjuntos cuyo tamaño justifique reducir las transferencias.
  3. Permitir filtros y ordenación en el servidor cuando corresponda.
  4. Establecer límites máximos por consulta.
  5. Evitar consultas completas repetidas cuando solo se necesita una parte de los datos.
  6. Definir cómo se comportan los filtros y las páginas cuando se insertan o eliminan registros.
  7. Mantener una ordenación estable para evitar omisiones o duplicaciones entre páginas.
  8. Optimizar las lecturas y escrituras por lotes donde sea apropiado.
  9. Proporcionar estados de carga, errores de consulta y posibilidad de reintento.
  10. Mantener la accesibilidad y el uso desde dispositivos móviles.
- **Criterios de Aceptación:**
  1. Una consulta paginada solicita únicamente los registros necesarios para la página actual, cuando el backend admite paginación.
  2. La ordenación se mantiene estable entre páginas.
  3. Los filtros no provocan la descarga completa de la tabla si pueden aplicarse en el servidor.
  4. Las páginas consecutivas no duplican ni omiten registros debido al mecanismo de paginación.
  5. Los errores de carga se muestran de manera clara y permiten reintentar.
  6. Se miden los tiempos de respuesta y el volumen transferido con diferentes tamaños de conjunto.
  7. Las pruebas incluyen conjuntos pequeños, grandes, vacíos y modificados durante la navegación.
  8. La solución conserva el comportamiento correcto de las tablas existentes.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T11 | Fuentes: completadas.md -->
### [ ] [FASE2-T11] Definir y comprobar la estrategia de respaldo, restauración y reconciliación de datos
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`
- **Dependencias Expuestas:** Respaldos del servicio académico, fuentes de datos institucionales y mecanismos de identificación.
- **Descripción del Alcance:**
  1. Inventariar qué datos se respaldan, con qué frecuencia y durante cuánto tiempo.
  2. Verificar cómo se detectan respaldos incompletos o corruptos.
  3. Documentar qué registros, identificadores y relaciones deben preservarse.
  4. Definir una restauración controlada que no sobrescriba datos actuales sin autorización.
  5. Verificar la integridad de los datos restaurados y sus relaciones.
