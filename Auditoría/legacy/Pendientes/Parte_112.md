- **Reconciliación:** AUD-NG-145 mantiene el origen, esquema, DTO, trazabilidad, sanitización y renderizado seguro de bitácoras; AUD-NG-219/TASK-498 mantiene autoridad, ámbito y ciclo de vida de delegaciones; AUD-NG-160 mantiene vigencia e invalidación de cachés. AUD-NG-227 se limita a la composición del panel, consistencia de sus métricas, filtros, presentación e integración de reportes/indicadores; no duplica la reparación de fuentes de logs ni el motor de delegaciones.
- **Criterios de Aceptación:**
  - Los indicadores y la tabla deben compartir filtros y una definición explícita de período; distinguir métricas globales de métricas filtradas y mostrar el ámbito temporal de cada valor.
  - El contador de delegaciones debe consultar únicamente registros en estado Activa con identidad/contexto verificado; un fallo de consulta debe mostrarse como dato no disponible, nunca como cero válido.
  - La interfaz debe presentar los datos de salud devueltos por el backend y el estado de disponibilidad/frescura de cada fuente, sin convertir errores o datos ausentes en indicadores verdes o cero.
  - Integrar la revisión de privilegios/cuentas y el informe paginado de auditoría con controles, estados de carga/error/vacío y navegación de páginas; no duplicar ni reemplazar los contratos de datos cubiertos por AUD-NG-145.
  - La tabla debe permitir recorrer todos los resultados, no truncar silenciosamente la consulta a 200 eventos; el total y la página actual deben ser explícitos.
  - Renderizar los campos de bitácora y los mensajes de error con escape contextual o nodos/textContent; no interpolar datos externos directamente en innerHTML.
  - Mantener autorización de servidor por rol/ámbito y ocultar o deshabilitar controles no disponibles para el rol; no confiar en la visibilidad del botón como control de acceso.
  - Probar filtros de fecha/usuario/tipo, métricas concordantes, más de 200 eventos, delegaciones activas/vencidas/revocadas, identidad ausente, fallos de fuente, permisos positivos/negativos, renderizado de contenido HTML y estados de carga/error/vacío.
- **Relaciones y límites:** AUD-NG-145 es responsable de la calidad y contrato de las bitácoras; AUD-NG-219/TASK-498 es responsable del motor/gestión de delegaciones; AUD-NG-160 es responsable de la vigencia de privilegios y cachés. No duplicar esos alcances.
- **Estado:** [ ] Pendiente

### [TASK-507] [TAREA-F4-P1-09] [P1] Completar el panel institucional de seguridad, auditoría y cumplimiento
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** js/ui-common.js; dashboard-direccion.html; backend/user-service/Code.gs.
- **Origen del Hallazgo:** AUD-NG-227.
- **Dependencias Principales:** getSecurityAndComplianceDashboardData, generatePrivilegeAndAccountAuditReport, getPaginatedAuditLogReport, getOperationalCapacityMetrics, getSecurityDelegations, AUD-NG-145, AUD-NG-219 y AUD-NG-160.
- **Problema Detectado:** Los filtros solo afectan la tabla, los contadores se calculan sobre todos los registros, la tabla se limita a 200 elementos, la consulta de delegaciones pierde el contexto autenticado, y los reportes de privilegios/auditoría y la salud operativa no se integran en la interfaz.
- **Requisitos de Corrección:** Completar la composición del panel y la presentación de datos; unificar filtros y métricas; integrar paginación y reportes existentes; mostrar salud y disponibilidad de fuentes; consultar delegaciones con contexto verificado; escapar datos renderizados. Corregir por separado los contratos de bitácora y el motor de delegaciones conforme a AUD-NG-145 y AUD-NG-219.
- **Criterios de Aceptación:** Las métricas corresponden al filtro visible; todos los eventos pueden recorrerse por páginas; delegaciones activas se cuentan con identidad verificada; los informes de privilegios/cuentas y auditoría son accesibles desde el panel; salud y errores se representan sin falsos ceros; no hay inyección HTML al renderizar registros; las pruebas de permisos, filtros, paginación, estados y seguridad pasan.
- **Relaciones y límites:** No reemplaza AUD-NG-145 (fuente, esquema, DTO, PII y trazabilidad), AUD-NG-219/TASK-498 (autoridad/ámbito/gestión de delegaciones) ni AUD-NG-160 (cachés). Se limita a la integración y presentación del panel.
- **Estado:** [ ] Pendiente


---

## C1.87 — Revisión de TAREA-F4-P2-03

### [AUD-NG-228] Corregir el contrato de API y los datos del directorio administrativo de usuarios
- **Origen del Hallazgo:** C1.87 / TAREA-F4-P2-03.
- **Severidad/Clasificación:** Medio (P2) · Integración frontend/backend · Administración.
- **Archivos Involucrados:** js/ui-common.js; js/api.js; js/config.js; backend/user-service/Code.gs; dashboard-direccion.html; dashboard-secretaria.html.
- **Dependencias Expuestas:** window.openUserManagementAdministrationModal, fetchApi(service, action, payload), SERVICE_URLS, getStudents, manageAccountState, Usuarios, estadoCuenta, filtros de directorio.
- **Descripción del Alcance:** El modal llama `fetchApi("getStudents", payload, "USER")` y `fetchApi("manageAccountState", payload, "USER")`, aunque la firma es `fetchApi(service, action, payload)` y SERVICE_URLS solo contiene claves de microservicio como USER/ACADEMIC/TASK. El helper busca `SERVICE_URLS.getStudents` o `SERVICE_URLS.manageAccountState`, no encuentra URL y devuelve error de configuración antes de enviar la petición. Además, getStudents ignora payload, devuelve únicamente userId/nombre/numeroLista de cuentas con rol Estudiante y excluye Desactivada; no devuelve email/rol/estadoCuenta ni aplica búsqueda por nombre/email/ID o filtro de estado. La UI espera esos campos y muestra valores por defecto (Estudiante/Activa), por lo que el estado real queda falseado y no puede administrar personal ni cuentas desactivadas. El modal interpola nombre/ID en innerHTML sin escape contextual; el nombre procede de Usuarios y debe renderizarse como texto inerte.
- **Criterios de Aceptación:**
  - Las llamadas respetan el contrato `fetchApi("USER", "getStudents", payload)` y `fetchApi("USER", "manageAccountState", payload)`, y una prueba confirma que la URL elegida es SERVICE_URLS.USER.
  - El endpoint del directorio devuelve únicamente campos autorizados y suficientes (ID, nombre, correo/rol/estado cuando corresponda), aplica filtros declarados y permite paginación o límites explícitos.
  - El directorio cubre el universo de cuentas que la administración está autorizada a gestionar, incluidos estados desactivados cuando el permiso de consulta lo permita; no confunde ausencia de campo con estado Activa.
  - La acción de cambio de estado presenta el estado real y verifica la respuesta del servidor antes de actualizar la fila.
  - Los valores de usuario se insertan mediante textContent/DOM seguro o escape contextual; pruebas con nombres/IDs maliciosos no generan nodos ni atributos ejecutables.
  - Pruebas conductuales cubren carga, URL/acción, filtros, respuesta vacía, errores, roles autorizados/denegados, cambios de estado y persistencia.
- **Relaciones y límites:** TASK-480/AUD-NG-183 conserva el registro global del modal (anidamiento dentro del renderer); AUD-NG-001 conserva la persistencia/transmisión del sessionToken; AUD-NG-219/TASK-498 conserva los flujos de delegación; AUD-NG-221/TASK-501 conserva la matriz de permisos. AUD-NG-228 se limita al contrato de carga/actualización y al DTO del directorio; no duplica esos alcances.
- **Estado:** [ ] Pendiente

### [TASK-508] [AUD-NG-228] Corregir contrato de carga y actualización del directorio administrativo
- **Origen:** C1.87 / TAREA-F4-P2-03.
- **Severidad:** Medio (P2).
- **Archivos:** js/ui-common.js; js/api.js; js/config.js; backend/user-service/Code.gs; dashboards de Dirección y Secretaría.
- **Descripción:** Corregir el orden de parámetros de fetchApi en el modal, alinear el DTO de getStudents con los campos y filtros que presenta la interfaz, mostrar el estado real de cada cuenta y proteger el renderizado de valores de usuario.
- **Criterios:** llamada al microservicio USER verificada; filtros por texto/estado efectivos; directorio con campos reales y universo autorizado; cambios de estado con confirmación y refresco; salida DOM segura; pruebas conductuales positivas y negativas.
- **Relaciones:** TASK-480/AUD-NG-183, AUD-NG-001, AUD-NG-219/TASK-498 y AUD-NG-221/TASK-501.
- **Estado:** [ ] Pendiente



---

## C1.88 — Revisión de TAREA-F4-P2-04

### [AUD-NG-229] Serializar las actualizaciones concurrentes de perfiles de usuario
- **Origen del Hallazgo:** C1.88 / TAREA-F4-P2-04.
- **Severidad/Clasificación:** Medio (P2) · Integridad de datos · Concurrencia.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** updateUserProfile, hoja Usuarios, getDataRange, setValues, recordEntityChangeLog, LockService.
- **Descripción del Alcance:** `updateUserProfile` (2654-2695) lee la fila completa de Usuarios, crea una copia local, modifica campos parciales y escribe toda la fila con setValues sin adquirir LockService ni verificar versión/estado previo. Dos actualizaciones concurrentes sobre campos distintos del mismo usuario pueden leer la misma fila inicial y la última escritura sobrescribir cambios de la primera (lost update). El registro de auditoría se ejecuta después de la escritura y no convierte la operación en atómica.
- **Criterios de Aceptación:**
  - El read-modify-write de perfil se serializa con un lock adecuado o usa control de versión/compare-and-set que detecte conflictos.
  - Dos actualizaciones concurrentes de campos distintos no pierden datos; conflictos sobre el mismo campo se resuelven con política explícita.
  - La actualización, la invalidación de caché y el registro de cambios tienen resultado coherente y verificable; no se declara éxito si la persistencia o la auditoría requerida falla.
  - El lock se libera en finally y el tiempo de espera produce un error controlado; las escrituras de Sheets se confirman antes de liberar cuando corresponda.
  - Pruebas aisladas reproducen dos actualizaciones paralelas sobre la misma cuenta y verifican todos los campos finales y la trazabilidad.
- **Relaciones y límites:** TASK-118 conserva secuencias/duplicidad de email y el generador; AUD-NG-161 conserva la suite conductual de concurrencia; AUD-NG-218 conserva el contador de intentos de login; AUD-NG-219 conserva las transiciones de delegaciones. AUD-NG-229 se limita a la actualización concurrente de perfil; no duplica esos alcances.
- **Estado:** [ ] Pendiente

### [TASK-509] [AUD-NG-229] Hacer atómica la actualización de perfiles de usuario
- **Origen:** C1.88 / TAREA-F4-P2-04.
- **Prioridad:** P2 (Media).
- **Componentes:** backend/user-service/Code.gs; hoja Usuarios; LockService; historial de cambios.
- **Problema:** updateUserProfile hace read-modify-write de una fila completa sin exclusión mutua ni control de versión, permitiendo pérdida de cambios concurrentes.
- **Requisitos:** serializar o versionar la actualización; coordinar persistencia, auditoría e invalidación de caché; manejar timeout/conflicto; probar concurrencia real en datos aislados.
- **Relaciones:** TASK-118, AUD-NG-161, AUD-NG-218, AUD-NG-219.
- **Estado:** [ ] Pendiente



---

## C1.90 — Revisión de TAREA-F4-P3-01

### [AUD-NG-230] Automatizar, persistir y verificar la revisión periódica de privilegios y cuentas
- **Origen del Hallazgo:** C1.90 / TAREA-F4-P3-01.
- **Severidad/Clasificación:** Medio (P2) · Seguridad · Gobierno de privilegios · Observabilidad.
- **Archivos Involucrados:** backend/user-service/Code.gs; configuración de Apps Script/activadores; eventual panel o canal de entrega.
- **Dependencias Expuestas:** generatePrivilegeAndAccountAuditReport, ScriptApp.newTrigger, getSecurityDelegations, ROLE_PERMISSIONS, LogsSistema, reportes de privilegios.
- **Descripción del Alcance:** La función genera un objeto y lo devuelve a quien invoca el endpoint, pero no existe activador temporal, invocación desde UI ni persistencia/entrega del informe. Por tanto, no hay evidencia de una revisión periódica automatizada. Además, el resumen consulta delegaciones con `getSecurityDelegations({statusFilter:"ACTIVA"})`, omite el contexto de autenticación y usa un nombre de filtro que el handler no reconoce; el conteo de delegaciones vigentes queda en cero. El evento de log no equivale a conservar el informe ni a demostrar que un responsable revisó los resultados.
- **Criterios de Aceptación:**
  - Definir frecuencia, propietario, zona horaria y activador temporal real; documentar instalación, recuperación y prevención de ejecuciones duplicadas.
  - Persistir cada informe con timestamp, periodo cubierto, versión de política, métricas, detalle permitido, identificador de ejecución y resultado; retenerlo conforme a política.
  - Entregar el informe a responsables autorizados o exponerlo en un panel protegido; registrar recepción, revisión, decisión y acciones correctivas.
  - Consultar delegaciones con contexto autenticado verificado y filtro `estado:"Activa"`; contar únicamente delegaciones vigentes al momento del corte.
  - Manejar errores parciales sin emitir un reporte de éxito incompleto; registrar estado de ejecución y permitir reintento seguro.
  - Pruebas cubren permisos, cuentas privilegiadas, cuentas sin login, cuentas >90 días, delegaciones Activa/Revocada/Expirada, ejecución duplicada, fallo de envío y persistencia.
- **Relaciones y límites:** AUD-NG-160 cubre vigencia/invalidación de roles; AUD-NG-161 cubre pruebas reales de concurrencia/automatización; AUD-NG-219 cubre autoridad/consulta de delegaciones; AUD-NG-220 cubre la fecha y anonimización de cuentas inactivas. AUD-NG-230 se limita a la periodicidad, evidencia y consistencia del reporte.
- **Estado:** [ ] Pendiente

### [TASK-510] [AUD-NG-230] Programar y entregar la revisión periódica de privilegios y cuentas
- **Origen:** C1.90 / TAREA-F4-P3-01.
- **Prioridad:** P2 (Media).
- **Componentes:** backend/user-service/Code.gs; activadores Apps Script; repositorio de informes; panel/notificación administrativa.
- **Problema:** La función solo devuelve un objeto bajo invocación manual; no hay trigger, persistencia, entrega ni evidencia de revisión. El conteo de delegaciones vigentes es incorrecto por llamada interna sin contexto y filtro statusFilter incompatible.
- **Requisitos:** activador real; reporte versionado/persistido; destinatarios autorizados; estado de revisión; consulta de delegaciones con identidad verificada y estado correcto; manejo de fallos y reintentos idempotentes.
- **Criterios:** ejecución programada verificable; informe recuperable; conteo correcto de delegaciones activas; evidencia de revisión y acciones; pruebas de autorización, periodicidad, fallos y duplicados.
- **Relaciones:** AUD-NG-160, AUD-NG-161, AUD-NG-219, AUD-NG-220.
- **Estado:** [ ] Pendiente



---

## C1.92 — Revisión de TAREA-F4-P3-03

### [AUD-NG-231] Hacer fail-safe y trazable la auto-reconciliación de identidades
- **Origen del Hallazgo:** C1.92 / TAREA-F4-P3-03.
- **Severidad/Clasificación:** Alta (P1) · Integridad de datos · Operación destructiva · Seguridad.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** auditAndReconcileIdentityInconsistencies, Usuarios, DelegacionesSeguridad, HistorialAdscripciones, CacheService, LockService, logStructuredEvent.
