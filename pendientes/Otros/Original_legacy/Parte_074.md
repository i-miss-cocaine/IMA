  Requisitos Funcionales:
  1. Identificar las consultas más frecuentes y costosas de la planificación.
  2. Evitar lecturas repetitivas de los mismos conjuntos de datos cuando no sean necesarias.
  3. Aplicar filtros en el origen de los datos siempre que resulte viable.
  4. Limitar los resultados de consultas extensas mediante paginación o mecanismos equivalentes cuando corresponda.
  5. Evitar cargar todos los períodos académicos y todos los horarios si el usuario solo necesita un intervalo reducido.
  6. Mantener la coherencia entre la caché y los datos confirmados.
  7. Invalidar o actualizar la información almacenada cuando se produzcan cambios relevantes.
  8. Evitar que las consultas analíticas bloqueen operaciones críticas de escritura.
  9. Proporcionar indicadores de carga y mensajes adecuados cuando una consulta tarde más de lo esperado.
  10. Identificar errores de tiempo de ejecución, límites del servicio y operaciones que excedan los recursos disponibles.
- **Criterios de Aceptación:**
  - CA-F7-122: Las consultas de una semana no necesitan cargar innecesariamente todo el historial académico.
  - CA-F7-123: Los filtros reducen el conjunto de datos procesados cuando corresponda.
  - CA-F7-124: Una modificación confirmada no deja la caché mostrando indefinidamente datos obsoletos.
  - CA-F7-125: La optimización no cambia el significado de los resultados.
  - CA-F7-126: Los informes y las vistas conservan la coherencia con los datos de origen.
  - CA-F7-127: Las pruebas con volúmenes representativos permiten medir el rendimiento antes y después.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F7-IMP-21 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-21] Ampliar la auditoría operativa y la trazabilidad de la planificación
- **Dictamen:** NO CUMPLE. No existe una ruta durable y uniforme de eventos de planificación; la vista lee una fuente distinta de la que reciben las mutaciones y el mapeo de HistorialCambiosEntidad es incompatible. El controlador JS existe, pero falta botón/modal/contenedor en teacher-dashboard.html; no hay filtros; la llamada no envía token y RBAC no alinea roles; TC-F7-07 acepta una lista vacía.
- **Criterios:** CA-F7-128 NO CUMPLE; CA-F7-129 NO CUMPLE; CA-F7-130 NO CUMPLE; CA-F7-131 NO CUMPLE; CA-F7-132 PARCIAL.
- **Hallazgos:** AUD-NG-261..264 nuevos (MEDIO/P2); ampliar AUD-NG-224 y AUD-NG-145.
- **Tareas derivadas:** TASK-620 historial durable de planificación; TASK-621 consola, filtros, autenticación y pruebas. Ampliar TASK-504 y coordinar AUD-NG-161.
- **Evidencia:** Code.gs 52-77, 1568-1590, 6900-7005, 7008-7116, 7224-7314, 7317-7395, 7841-7869, 13837-13890, 14150-14151; teacher.js 1390-1432; teacher-dashboard.html completo; api.js 39-57; ChangesLogs 2547-2568; completadas 4592-4619.
- **Pruebas:** inspección manual/estática y verificación Git/blob. No ejecutados Apps Script, Sheets productivas, HTTP/OAuth, DOM/navegador, XSS, roles reales, notificaciones, concurrencia, Node ni E2E.
- **Siguiente tarea:** TAREA-F7-IMP-22, plantillas y reutilización controlada de horarios.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-21 (P2 · Trazabilidad de Planificación)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación de observabilidad y control administrativo)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `HistorialCambiosEntidad`, `BitacoraTraceability`, `getAcademicAuditLogs`
- **Descripción del Alcance:**
  Crear una vista de auditoría consolidada de planificación que permita filtrar y revisar todas las operaciones de creación, edición, borrador, publicación y eliminación de horarios con detalles de usuario actor, timestamp y payload de cambios.

  Requisitos Funcionales:
  1. Registrar las operaciones relevantes de creación, modificación, cancelación, publicación y restauración.
  2. Identificar el usuario responsable, la fecha, la operación y los registros afectados.
  3. Diferenciar las operaciones exitosas de las rechazadas o fallidas.
  4. Registrar los conflictos detectados y su resolución.
  5. Identificar las notificaciones fallidas que requieran atención.
  6. Permitir filtrar por usuario, período, recurso, tipo de operación y estado.
  7. Restringir la consulta de la bitácora a los roles autorizados.
  8. Evitar que los usuarios sin permiso puedan alterar o borrar los registros.
  9. Permitir correlacionar una operación con los errores o notificaciones relacionados.
  10. Facilitar la identificación de problemas repetidos sin registrar información sensible innecesaria.
- **Criterios de Aceptación:**
  - CA-F7-128: Una operación relevante puede rastrearse desde su solicitud hasta su resultado.
  - CA-F7-129: Los errores permiten identificar el componente y el registro afectados.
  - CA-F7-130: Los usuarios no autorizados no pueden consultar ni alterar la bitácora.
  - CA-F7-131: Los registros permiten diferenciar un conflicto de planificación de un fallo técnico.
  - CA-F7-132: Las consultas de seguimiento no modifican los datos auditados.
- **Estado:** Pendiente

---

<!-- ID: TASK-062 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T04.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T17.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T19.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-062] [P0] [Caché y Sincronización - Implementar Invalidación Reactiva y Sincronización de Caché de Configuraciones]
- **Hallazgo de origen:** FASE2-T04, requisito 6; referencia a TASK-062.
- **Severidad:** Medio.
- **Objetivo:** evitar que los consumidores usen catálogos obsoletos después de cambios.
- **Acción ejecutable:** integrar CACHE_POLICIES.INSTITUTIONAL_CATALOGS en fetchInstitutionalCatalog; definir versión/ETag o equivalente; invalidar caché al crear, modificar, desactivar o reactivar una referencia; validar compatibilidad de versión.
- **Archivos/módulos afectados:** js/config.js, backend/academic-service/Code.gs y mecanismo común de caché.
- **Dependencias y riesgos:** AUD-NG-175 y TASK-046; no mezclar caché con fallback de disponibilidad.
- **Alcance:** política transversal de versionado e invalidación.
- **Criterios de aceptación:** TTL configurado se aplica; cambios invalidan entradas afectadas; consumidores detectan versión incompatible; error de API no se transforma en éxito con caché obsoleta.
- **Prioridad:** P2.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de TTL, invalidación y compatibilidad.
- **Hallazgo de origen:** divergencia entre SERVICE_VERSIONS/SERVICE_REGISTRY/catálogo backend; comparador semántico defectuoso; ausencia de handshake en fetchApi; configuraciones sobrescritas sin historial; schemaVersion sin comparación. Referencias AUD-NG-077 y AUD-NG-078.
- **Severidad:** Media/Alta (cumplimiento parcial con riesgo de incompatibilidad entre servicios). **Objetivo:** garantizar una fuente única y verificable de versiones de servicios, contratos y configuraciones, con compatibilidad comprobada antes de consumir o propagar cambios.
- **Acción ejecutable:** definir catálogo canónico persistido de servicios/contratos y versión actual/mínima; incluir todos los servicios y deployments reales; corregir comparación semántica incluyendo patch y rechazar versiones/formato/servicios desconocidos; integrar handshake en `fetchApi` y consumidores; exponer versión real en health/deployment; versionar `ConfiguracionSistema` y fuentes de Spreadsheet con actor/fecha; conservar historial inmutable y rollback; aplicar control de concurrencia al guardar; ejecutar invalidación efectiva de caché tras cambios y no declarar purga global si solo se registra un evento.
- **Archivos/módulos:** `js/config.js` (`SERVICE_VERSIONS`, `SERVICE_REGISTRY`, `getSharedConfigVersion`, `validateServiceVersionCompatibility`); `js/api.js` (`fetchApi`); `backend/user-service/Code.gs` (`getServiceHealthReport`, `getSharedConfigurationsCatalog`, `manageInstitutionalDataCache`, `getSystemConfigurations`, `saveSystemConfiguration`, `registerSpreadsheetSource`, `resolveSpreadsheetSource`); almacenamiento de historial/configuración y endpoints de cada servicio.
- **Dependencias/riesgos:** coordinar deployments independientes y consumidores antiguos; definir política de compatibilidad hacia atrás y migración de versiones existentes; riesgo de bloqueo de clientes legítimos, versiones declaradas que no reflejan deployment real, sobrescritura concurrente y rollback incompleto.
- **Alcance:** versionado de servicios, contratos compartidos, configuraciones institucionales y schemaVersion de fuentes; no confundir una constante en frontend/backend con versión real del deployment.
- **Criterios de aceptación:** existe una sola fuente canónica y todos los servicios/deployments están representados; semver compara major/minor/patch y rechaza valores inválidos; clientes envían/negocian versión y reciben error explícito si son incompatibles; health report refleja versión desplegada; cada cambio guarda versión, actor, fecha y snapshot; rollback restaura versión previa con auditoría; concurrencia no pierde actualizaciones; invalidación realmente purga/renueva cachés; schemaVersion se compara con contrato requerido y conserva historial; pruebas con cliente obsoleto, patch inferior, servicio desconocido, actualización concurrente, rollback y caché.
- **Prioridad:** conservar la prioridad vigente de TASK-062 (no reespecificada en este informe). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; se observaron versiones fijas y divergentes, comparador que ignora patch, ausencia de handshake, sobrescritura sin historial/lock y FLUSH_GLOBAL que solo registra evento.
- **Hallazgo de origen:** secciones 2 y 4; políticas declaradas sin aplicación; purga global nominal y configuración sin invalidación.
- **Severidad:** Alta. **Objetivo:** convertir CACHE_POLICIES en reglas efectivas de TTL, ámbito, frescura e invalidación para cachés backend/frontend.
- **Acción ejecutable:** conectar políticas con CacheService/PersistenceManager; inventariar claves/ámbitos/TTL reales; corregir `FLUSH_GLOBAL` para purgar realmente; propagar y comprobar `INVALIDATE_USER`; invalidar tras `saveSystemConfiguration`; versionar política y registrar actor/fecha; evitar éxito si la operación de invalidación falla.
- **Archivos/módulos:** `js/config.js` (`CACHE_POLICIES`); `js/persistence.js` (`PersistenceManager`); `js/api.js`; `backend/user-service/Code.gs` (`manageInstitutionalDataCache`, `saveSystemConfiguration`).
- **Dependencias/riesgos:** TASK-234 para métricas y TASK-400 para uso de datos stale; riesgo de declarar TTL no aplicado o invalidación ficticia.
- **Alcance:** política operativa de caché y configuración; mantener separadas las claves sensibles por usuario.
- **Criterios de aceptación:** cada política se aplica en el almacén correspondiente; TTL y ámbito medibles; FLUSH_GLOBAL elimina entradas; INVALIDATE_USER devuelve resultado real; cambios de configuración invalidan cachés afectadas; fallos se propagan; pruebas de expiración, purga global, usuario y mutación de configuración.
- **Prioridad:** conservar la prioridad vigente de TASK-062. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; CACHE_POLICIES no gobierna los almacenes observados y FLUSH_GLOBAL solo registra un evento.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `js/ui-common.js`
  - `js/config.js`
  - `js/api.js`
  - Hojas `ConfiguracionSistema`, `RegistroEventos`
- **Subcapacidad Relacionada:** F26-013.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** `ConfiguracionSistema`, `manageInstitutionalDataCache`, motor de precedencia (`F26-Task01`), sesiones de usuario y componentes frontend consumidores de configuración.
- **Problema Detectado:**
  Después de modificar parámetros en `ConfiguracionSistema`, los clientes pueden conservar valores antiguos en memoria local hasta que se cierre la sesión o se recargue la página. Esto puede ocasionar comportamientos contradictorios entre módulos y usuarios que utilizan configuraciones diferentes durante un mismo período de operación.
- **Requisitos Funcionales:**
  1. Identificación y señalización de cambios:
     - Toda modificación de configuración debe generar una señal verificable de actualización con marca de versión incremental y timestamp ISO.
     - Registrar parámetro modificado, ámbito afectado, versión nueva, fecha, usuario responsable y módulos dependientes.
  2. Versionado y detección de obsolescencia:
     - Mecanismo para comprobar si la configuración local del cliente sigue vigente comparando su versión con la versión central (`configVersion`).
     - Determinar si el cambio requiere una recarga completa de sesión o solo actualizar el componente local.
  3. Invalidación reactiva:
     - Al guardar en backend (`saveSystemConfiguration`), purgar inmediatamente la caché en servidor (`CacheService`).
     - Emitir respuesta con la nueva versión para que el cliente invalide su caché local (`localStorage` / memoria).
     - Evitar que una configuración antigua sobrescriba una versión más reciente.
  4. Caché diferenciada por ámbito:
     - Respetar la jerarquía de precedencia: un cambio global invalida a todos los ámbitos que lo heredan; un cambio departamental solo invalida las sesiones de esa unidad; una preferencia personal solo afecta al usuario emisor.
  5. Resiliencia y fallos de sincronización:
     - Si el cliente pierde conexión, no declarar sincronización exitosa; registrar error y reintentar al reconectar.
     - Para operaciones críticas, el servidor debe validar la versión vigente de la configuración antes de autorizar la acción.
  6. Gestión de concurrencia:
     - Detectar colisiones si dos administradores modifican configuraciones simultáneamente e informar del conflicto sin sobrescrituras ciegas.
- **Cambios Necesarios:**
  - Incorporar versionado de configuraciones y marcas de tiempo en `ConfiguracionSistema`.
  - Adaptar `manageInstitutionalDataCache` para soportar purga selectiva por clave y ámbito.
  - Integrar la invalidación automática en `saveSystemConfiguration`.
  - Incorporar verificación de versión de configuración en las llamadas periódicas de `api.js` / `ui-common.js`.
  - Implementar validación de versión en operaciones críticas de backend.
- **Comportamiento Esperado:**
  Cuando un administrador modifica un parámetro, los usuarios afectados reciben la configuración vigente sin depender de cerrar sesión o recargar manualmente la aplicación. Los cambios se propagan únicamente a los ámbitos correspondientes.
- **Criterios de Aceptación:**
  - [ ] Abrir dos sesiones concurrentes con usuarios diferentes.
  - [ ] Modificar una configuración institucional desde una sesión y comprobar que la otra sesión detecta el cambio y actualiza el valor.
  - [ ] Modificar una configuración departamental y comprobar que solo afecta al ámbito correspondiente sin alterar otros departamentos.
  - [ ] Modificar una preferencia personal y comprobar que no invalida configuraciones ajenas.
  - [ ] Simular un fallo de red durante la actualización y comprobar que el cliente no declara una sincronización exitosa.
  - [ ] Recuperar la conexión y comprobar que se obtiene la versión vigente del servidor.
  - [ ] Modificar simultáneamente un parámetro desde dos sesiones y comprobar que se detecta el conflicto de concurrencia.
  - [ ] Comprobar que un cliente con una versión antigua no puede sobrescribir silenciosamente una configuración nueva.
  - [ ] Verificar que la invalidación de caché no elimina datos de negocio ajenos a la configuración.
  - [ ] Comprobar que las cachés de los servicios dependientes se actualizan correctamente.
