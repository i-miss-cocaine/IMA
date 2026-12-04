- **Dependencias Expuestas:** `getOrCreateSheet`, `ConfiguracionAcademica`, `HistorialAcademico`, `updateAcademicConfig`, `saveToAcademicHistory` y SpreadsheetApp.
- **Descripción del Alcance:** `getOrCreateSheet` crea los encabezados de nueve columnas para `ConfiguracionAcademica` y ocho para `HistorialAcademico` únicamente cuando la hoja no existe. Si la hoja ya existe, no valida nombres, orden ni cantidad de columnas y las funciones consumidoras asumen índices fijos. Implementar una comprobación explícita del esquema existente y un procedimiento de migración no destructivo o un error controlado cuando detecte incompatibilidades. Preservar íntegramente los registros existentes y mantener el almacenamiento granular por fila, sin serializar arreglos JSON en celdas.
- **Criterios de Aceptación:** Hojas nuevas y existentes válidas conservan exactamente los encabezados y orden esperados (9/8 columnas); una hoja con encabezados incompatibles no se modifica silenciosamente ni provoca escrituras desplazadas; toda migración conserva y contabiliza los registros; las pruebas verifican esquema correcto, esquema heredado, filas adicionales y ausencia de pérdida de datos/serialización JSON.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-112 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-112] Verificar CORS real del endpoint académico vigente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-112 (CORS-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`; `js/config.js`; pruebas de integración del endpoint ACADEMIC.
- **Dependencias Expuestas:** `fetchApi`, `SERVICE_URLS`, `syncAcademicScope`, endpoint `ACADEMIC/getAcademicConfig` y despliegue de Google Apps Script.
- **Descripción del Alcance:** El encabezado `Content-Type: text/plain` está implementado, pero no se encontró evidencia de una prueba de integración desde el origen web real. Además, la ruta histórica `USER/getAcademicConfig` fue sustituida por `ACADEMIC/getAcademicConfig` tras la modularización del servicio académico. Verificar el flujo vigente desde el navegador contra el despliegue de prueba y documentar el resultado sin modificar datos productivos.
- **Criterios de Aceptación:** Una petición POST desde el origen autorizado usa `text/plain`, no requiere preflight OPTIONS por encabezados no simples, llega al endpoint ACADEMIC vigente, recibe JSON válido y no produce `TypeError: Failed to fetch`; la prueba utiliza datos de lectura y no modifica la hoja productiva; el resultado y el despliegue probado quedan identificados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-114 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-114] Implementar el ciclo de vida de fechas de ConfiguracionAcademica
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-114 (DATE-001).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; pruebas de regresión de periodos académicos.
- **Dependencias Expuestas:** `updateAcademicConfig`, `ConfiguracionAcademica.Fecha`, `ParcialActual`, `currentMonth`, `PeriodosAcademicos`.
- **Descripción del Alcance:** La ruta heredada asigna únicamente el nombre del mes actual a la columna Fecha y no actualiza la fecha del parcial anterior con un intervalo de inicio y fin. Implementar el ciclo requerido: al crear un parcial, registrar el mes de inicio; al configurar el siguiente, cerrar el periodo anterior con su intervalo (mes inicial - mes final), sin alterar registros de otros docentes ni perder la fecha inicial. Evaluar explícitamente la interoperabilidad con la tabla PeriodosAcademicos existente para evitar dos fuentes de verdad.
- **Criterios de Aceptación:** El primer registro conserva su mes de inicio; al pasar al siguiente parcial, el anterior obtiene el intervalo esperado y el nuevo registra el mes actual; la operación es idempotente y no cambia otros contextos; pruebas cubren cambio secuencial de parciales, repetición y periodos con datos heredados.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-116 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-116] Definir y verificar la semántica temporal de HistorialAcademico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-116 (POST-001).
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** `backend/academic-service/Code.gs`; `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`; pruebas de transición de parcial.
- **Dependencias Expuestas:** `saveToAcademicHistory`, `HistorialAcademico.Fecha`, `ConfiguracionAcademica.Fecha`, `PeriodosAcademicos`.
- **Descripción del Alcance:** La implementación actual guarda en HistorialAcademico el mes de registro como instantánea y no modifica las filas históricas al configurar un parcial posterior. La tarea histórica solicitó confirmar si esa hoja debe representar un hito (snapshot) o un intervalo. Formalizar la decisión funcional antes de alterar datos históricos y contrastarla con el modelo PeriodosAcademicos; no inferir ni cambiar la semántica sin aprobación.
- **Criterios de Aceptación:** Existe una decisión documentada y aprobada sobre snapshot o intervalo; una prueba en entorno controlado realiza una transición real entre parciales y demuestra el comportamiento esperado; no se reescriben registros históricos productivos durante la validación.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-117 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-117] Inspeccionar el libro de referencia y conciliar sus datos con el modelo académico
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-117 (REQ-EXP-002).
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/Spreadsheet/AREA DE INFORMATICA IMA.xlsx`; `backend/academic-service/Code.gs`; `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `ConfiguracionAcademica`, `HistorialAcademico`, `Tareas`, `Entregas`, claves primarias, índices y relaciones entre entidades.
- **Descripción del Alcance:** El libro XLSX de referencia está versionado en el repositorio, pero su contenido binario no pudo inspeccionarse con el conector GitHub disponible; tampoco se accedió al Spreadsheet operativo. Realizar la revisión manual del libro y contrastar las hojas, encabezados, tipos, claves, relaciones y registros con el modelo vigente de los microservicios. Documentar discrepancias sin modificar datos productivos.
- **Criterios de Aceptación:** Se registra inventario de hojas y columnas, claves primarias/foráneas o claves lógicas, duplicados y relaciones; se compara el libro de referencia con el esquema vigente 9/8 y los modelos Tareas/Entregas; se adjunta evidencia reproducible y se identifican divergencias; no se borran ni migran registros sin autorización.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-120 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-120] Implementar respaldo real y cierre completo de tareas y exámenes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-120 (REQ-EXP-005).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`; `backend/exam-service/Code.gs`; `teacher-dashboard.html`; `js/teacher.js`.
- **Dependencias Expuestas:** `closeAcademicYear`, `generateAcademicArchiveZip`, `Examenes`, `PreguntasExamen`, `EntregasExamen`, `Tareas`, `Entregas`, DriveApp y `Log_Cierres`.
- **Descripción del Alcance:** La interfaz ofrece formatos ZIP/RAR/7Z y anuncia un respaldo, pero `closeAcademicYear` solo genera un identificador ficticio `BACKUP-` y registra el formato; no crea un archivo. La acción `generateAcademicArchiveZip` aparece en el enrutador pero no existe una función en el microservicio. El cierre elimina Tareas, Entregas y configuración, pero no Examenes, PreguntasExamen ni EntregasExamen. Completar el respaldo antes de la purga, definir formatos realmente soportados y sincronizar el alcance de limpieza con la interfaz. No borrar referencias de entrega si el movimiento del archivo a papelera falla.
- **Criterios de Aceptación:** El respaldo existe y puede verificarse antes de borrar datos; incluye manifiesto y conteos de tareas, entregas, exámenes y archivos; los formatos ofrecidos funcionan o se limitan a los soportados; el cierre limpia todos los módulos acordados; los errores de Drive producen resultado parcial y preservan referencias; el log registra el ID real del respaldo y resultados verificables.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-126 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-126] Unificar el orden de actividades por fecha límite en la vista expandida
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-126 (REQ-EXP-006).
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/student.js`; pruebas de interfaz del dashboard estudiantil.
- **Dependencias Expuestas:** `renderSubjectNavigation`, `expandSubject`, `pendingActivities` y `renderActivitiesIntoContainer`.
- **Descripción del Alcance:** El resumen de la tarjeta ordena pendientes por fecha límite ascendente (próxima entrega primero), pero la vista expandida vuelve a ordenar todas las actividades en descendente, colocando fechas más lejanas antes que las próximas. Mantener un criterio único de prioridad en ambas vistas y ubicar fechas ausentes al final.
- **Criterios de Aceptación:** Tarjeta y vista expandida muestran las actividades pendientes en el mismo orden ascendente por vencimiento; las actividades sin fecha quedan al final; empates tienen orden estable; pruebas con fechas pasadas, próximas, futuras y nulas.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-127 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-127] Eliminar secretos HMAC predecibles y exigir configuración segura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-127 (REQ-EXP-008).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `backend/accounting-service/Code.gs`; configuración de Script Properties de todos los microservicios que validan tokens.
- **Dependencias Expuestas:** `getAuthTokenSecret`, `SECRET_KEY`, `generateSessionToken`, `verifySessionToken`, `requestPasswordRecovery`, `resetPassword`, `DEBUG_MODE`.
- **Descripción del Alcance:** El secreto de sesión `AUTH_TOKEN_SECRET` se deriva, si falta, de `SPREADSHEET_ID` y una cadena pública fija; el ID está incluido en el código versionado. El mismo fallback está presente en ACCOUNTING. Los tokens de recuperación de USER usan además un secreto fallback literal conocido. Ambos servicios tienen DEBUG_MODE habilitado. Reemplazar ambos fallbacks por secretos criptográficamente aleatorios provisionados fuera del repositorio y hacer que el servicio falle cerrado si faltan. Rotar tokens existentes y revisar el modo DEBUG en despliegue productivo.
- **Criterios de Aceptación:** No hay secretos fallback en código; ausencia de Script Properties impide emitir/verificar tokens y devuelve error seguro; claves con entropía adecuada y rotación documentada; tokens firmados con la clave anterior quedan invalidados tras la rotación; DEBUG_MODE está desactivado en producción; pruebas demuestran que no se pueden falsificar sesiones ni recuperación de contraseña con valores públicos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-128 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-128] Eliminar bypass RBAC y vincular tickets a la identidad verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-128 (REQ-EXP-008).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`; pruebas de autorización.
- **Dependencias Expuestas:** `validateRolePermission`, `validateContextualAccess`, `getProblemTickets`, `submitProblemTicket`, `replyProblemTicket`, `getAutomationRules`, `_verifiedUserId`.
- **Descripción del Alcance:** La lista de acciones permitidas incondicionalmente en `validateRolePermission` omite la matriz RBAC y la validación contextual. Dentro de esa lista, `getProblemTickets` filtra por `payload.userId` y si falta devuelve todos los tickets; `replyProblemTicket` permite responder a cualquier ticket si no se envía userId; `submitProblemTicket` acepta un userId de cliente; `getAutomationRules` no realiza control de rol. Sustituir el bypass por permisos explícitos y usar exclusivamente `_verifiedUserId` para acciones personales.
- **Criterios de Aceptación:** Cada acción está asignada a roles explícitos; ausencia o falsificación de userId no amplía el acceso; usuario solo consulta/responde sus tickets; ticket de otro usuario requiere rol autorizado; solo Administrador/Desarrollador/Director acceden a reglas de automatización; las acciones no autorizadas devuelven `AUTH_PERMISSION_DENIED`; pruebas de IDOR y acceso cruzado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-131 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-131] Configurar y verificar el endpoint real del microservicio ACCOUNTING
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-131 (REQ-EXP-010 a REQ-EXP-012).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/config.js`; `js/api.js`; configuración de despliegue Apps Script; `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `SERVICE_URLS.ACCOUNTING`, `SERVICE_REGISTRY.ACCOUNTING.endpointUrl`, `fetchApi`, health check.
- **Descripción del Alcance:** La URL configurada para ACCOUNTING contiene el identificador placeholder `AKfycbzAccountingSvc`, y el registro marca el servicio como ACTIVE. No se observó una URL de despliegue real ni una página que cargue `js/accounting.js`. Configurar el deployment real, validar el endpoint desde el cliente y no declarar ACTIVE un servicio no comprobado.
- **Criterios de Aceptación:** URL real de Apps Script configurada en SERVICE_URLS y SERVICE_REGISTRY; health check autenticado exitoso; fetchApi resuelve acciones del servicio; no quedan placeholders en configuración activa; prueba de integración que confirma lectura y escritura en el Spreadsheet esperado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-142 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-142] Hacer transaccionales y auditables los movimientos de inventario, requisiciones y mantenimiento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-142 (REQ-EXP-015).
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`.
- **Dependencias Expuestas:** `recordInventoryMovement`, `transferInventoryStock`, `confirmTransferReceipt`, `deliverMaterialRequisition`, `reconcilePhysicalCount`, `manageMaintenanceOrder`, `registerAssetDisposal`, `manageAssetItem`.
- **Descripción del Alcance:** `confirmTransferReceipt` acepta cantidad recibida superior a la despachada e infla stock. `deliverMaterialRequisition` entrega solicitudes sin exigir estado aprobado, no usa lock y descuenta desde el nombre del departamento como si fuera almacén. `reconcilePhysicalCount` no bloquea ni impide repetir una conciliación, por lo que vuelve a aplicar ajustes. `manageMaintenanceOrder` puede descontar repuestos otra vez al actualizar una orden ya completada. `recordInventoryMovement` trata tipos desconocidos como ajuste absoluto de stock. La baja de activos carece de idempotencia/lock y el catálogo permite sobrescribir custodio/estado sin historial.
- **Criterios de Aceptación:** Recepción no supera cantidad despachada y discrepancias requieren motivo; requisición solo se entrega tras aprobación y desde almacén válido; conteo conciliado una sola vez bajo lock; repuestos se descuentan una sola vez por orden; tipos de movimiento whitelist; bajas idempotentes y autorizadas; cambios patrimoniales conservan historial; pruebas de doble ejecución y stock negativo/inflado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-143 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-143] Corregir contrato de noticias, audiencia, vigencia y permisos de Secretaría
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-143 (REQ-EXP-016).
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`; `js/teacher.js`; `js/index-ui.js`; `teacher-dashboard.html`.
