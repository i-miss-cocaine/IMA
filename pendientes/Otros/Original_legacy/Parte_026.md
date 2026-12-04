  - Garantizar que los fallos de auditoría se registren y se propaguen o queden en una cola/outbox recuperable; no declarar exitosa una mutación crítica si se pierde su evidencia obligatoria.
  - Incorporar versión secuencial y mecanismo verificable de integridad/tamper-evidence para el historial genérico; permitir verificar la cadena y registrar correcciones sin reescribir eventos anteriores.
  - Aplicar redacción coherente de credenciales y PII en USER/ACADEMIC, conservando solo datos mínimos necesarios.
  - Aplicar autorización por rol y ámbito en consultas; conceder explícitamente solo los roles autorizados; exigir entityType/entityId válidos y límite máximo con cursor de paginación.
  - Alinear getEntityAuditHistory, getAcademicPlanningAuditLogs y js/secretary.js con el mismo DTO y esquema; escapar todos los valores mostrados en UI.
  - Probar filas de cada formato histórico, migración, escrituras concurrentes, fallo de hoja, alteración de hash, permisos positivos/negativos, PII y consulta/paginación en USER/ACADEMIC/UI.
- **Relaciones y límites:** AUD-NG-145 conserva LogsSistema, BitacoraEventos, BitacoraTrazabilidad y sanitización; TASK-049 conserva RevisionesDecisionesTramite. No duplicar AUD-NG-224 con esos alcances específicos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-225 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-225] [P1] Integridad referencial y vigencia efectiva de responsabilidades institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-225; auditoría TAREA-F4-P1-07 (C1.82).
- **Severidad/Clasificación:** Alto (P1) - Integridad de asignaciones, gobierno de roles internos y vigencia temporal.
- **Archivos Involucrados:** backend/user-service/Code.gs; dashboard-recursos-humanos.html; js/ui-common.js; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoRolesInternos, AsignacionesAmbitosRoles, assignRoleScope, getUserScopeConfig, getInternalRoleAssignments, getUserDynamicDashboardConfig, ROLE_PERMISSIONS, MatrizPermisosRoles, TASK-004, AUD-NG-221, AUD-NG-222, AUD-NG-145, AUD-NG-224.
- **Descripción del Alcance:** Vincular cada asignación institucional a un rol interno existente y activo del catálogo; definir una clave de unicidad que incluya usuario, rol y ámbito; impedir que actualizaciones sobrescriban atributos no enviados; validar formato, orden y vigencia de fechas; aplicar fechaInicio y fechaFin uniformemente en consultas; validar suplente y su período; conservar historial al modificar/revocar; generar identificadores/códigos únicos bajo concurrencia; incorporar una consola de RRHH para crear/editar/desactivar responsabilidades y asignarlas/consultarlas por empleado, departamento, área y vigencia. Corregir la lectura de Rol en getUserDynamicDashboardConfig para utilizar el campo real de Usuarios y hacer que las tarjetas tengan una ruta de acceso funcional. Mantener separada la responsabilidad institucional de ROLE_PERMISSIONS; no conceder privilegios globales por asignación.
- **Criterios de Aceptación:** Toda asignación referencia un rol existente y activo; no hay IDs vacíos/inexistentes; múltiples responsabilidades compatibles no colisionan; las modificaciones conservan atributos o generan nueva versión; fechas inválidas y suplencias fuera de vigencia se rechazan; las consultas distinguen asignaciones vigentes e históricas; códigos únicos bajo concurrencia; consola HR funcional y autorizada; la responsabilidad institucional no concede permisos globales; pruebas cubren FK, duplicados, concurrencia, vigencias, suplencias, revocación, UI y separación de permisos.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-227 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-227] [P1] Corregir la integración, los filtros y la fidelidad de indicadores del panel de seguridad
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-09, checkpoint C1.84.
- **Severidad/Clasificación:** Alto (P1) · Observabilidad · Gobierno de seguridad · Integridad de indicadores.
- **Archivos Involucrados:** js/ui-common.js; dashboard-direccion.html; backend/user-service/Code.gs.
- **Dependencias Expuestas:** openSecurityAndComplianceDashboardModal, getSecurityAndComplianceDashboardData, generatePrivilegeAndAccountAuditReport, getPaginatedAuditLogReport, getOperationalCapacityMetrics, getSecurityDelegations, ROLE_PERMISSIONS, BitacoraEventos, LogsSistema, BitacoraTrazabilidad.
- **Descripción del Alcance:** El panel solo consume getSecurityAndComplianceDashboardData y presenta cuatro contadores y una tabla limitada a 200 eventos. Las tarjetas de intentos fallidos, inicios exitosos y sesiones revocadas se incrementan fuera de las condiciones de fecha, usuario y tipo; por tanto, los filtros aplicados a la tabla no afectan los indicadores. La consulta de delegaciones pierde el contexto de autenticación y utiliza statusFilter en lugar de estado, por lo que el contador no representa las delegaciones activas. El backend devuelve activeDelegations y healthReport, pero la UI no los muestra. La UI tampoco consume generatePrivilegeAndAccountAuditReport ni getPaginatedAuditLogReport, de modo que la revisión de privilegios/cuentas y la consulta paginada de auditoría no forman parte del panel operativo. No existe paginación visible para la tabla que corta a 200 registros.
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

---

<!-- ID: F8-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK01] Centralizar y verificar la autorización efectiva de cada operación
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica.
- **Criterios:** CA-AD-114 NO CUMPLE; CA-AD-115 NO CUMPLE.
- **Hallazgo nuevo:** AUD-NG-280 (USER getAutomationRules autorizado a cualquier sesión válida por allowlist y sin guardia interna).
- **Ampliaciones:** AUD-NG-002 (acciones públicas TASK); AUD-NG-003/004 (claims/secretos); AUD-NG-005/160 (revocación, rol y cachés); AUD-NG-145 (bitácora); AUD-NG-159 (logout); AUD-NG-217/TASK-496 y AUD-NG-222/TASK-502 (ámbito/ABAC); AUD-NG-221/TASK-501 (matriz).
- **Tarea nueva:** TASK-636, cerrar bypasses públicos/allowlists y validar identidad/propiedad de tareas, proyectos, posts y archivos.
- **Tareas previas:** TASK-496, TASK-501 y TASK-502 siguen pendientes y se amplían; TASK-633..635 de IMP-25 se agregan a Pendientes.md.
- **Evidencia:** USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACADEMIC df87a2eea9f0ef79d0b966d03fd5bbe432003df5; TASK 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes.md blob 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c.
- **Pruebas:** inspección manual/estática; no ejecutados HTTP, Apps Script, cuentas reales, Script Properties, Drive ni Sheets productivos.
- **Siguiente tarea cronológica:** F8-Task02, auditar los archivos existentes y elaborar inventario de dependencias.

- **ID Anterior:** `[TAREA-AD-06]`
- **Origen del Hallazgo:** Anexo de Tareas: Seguridad y roles / Tarea AD-06 (P1 · Verificación Backend)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Seguridad y denegación por defecto)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
- **Dependencias Expuestas:** Tokens HMAC-SHA256, verificación de roles, validación de ámbito
- **Descripción del Alcance:**
  Garantizar que toda operación protegida en el backend valide la identidad, rol, responsabilidad, operación solicitada y ámbito de datos, aplicando denegación por defecto.

  Requisitos Funcionales:
  1. Validar identidad, permisos y ámbito en el servidor en cada solicitud HTTP.
  2. No confiar en parámetros o identificadores enviados por el cliente sin validación en base de datos.
  3. Aplicar denegación por defecto y rechazar solicitudes ante configuraciones no verificables.
  4. Invalidate o actualizar permisos efectivos de inmediato al retirar o modificar una responsabilidad.
  5. Registrar intentos no autorizados y escalamientos de privilegios.
- **Criterios de Aceptación:**
  - CA-AD-114: Intentos de invocar endpoints directamente sin autorización son rechazados en el backend.
  - CA-AD-115: Manipulación de parámetros en el navegador no permite acceder a datos fuera del ámbito autorizado.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK03] / TAREA-MOD-04 — Rutas y dependencias (C1.263)
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ] en completadas.md.
- **Criterios:** CA-MOD-107 NO CUMPLE; CA-MOD-108 NO CUMPLE.
- **Hallazgos:** AUD-NG-284 referencias a CSS/iconos inexistentes; AUD-NG-285 precache PWA con ruta CSS inexistente; AUD-NG-286 JSON de migración ausentes; AUD-NG-287 catálogo de rutas incompleto; AUD-NG-288 falta de evidencia de validación en producción.
- **Tareas ejecutables derivadas:** TASK-640 recursos de páginas auxiliares; TASK-641 precache del Service Worker; TASK-642 JSON del flujo de migración; TASK-643 catálogo/rutas; TASK-644 verificación manual de producción.
- **Evidencia:** developer-dashboard.html:9, pseudocode.html:10–11, sw.js:11/26, teacher.js:2831/2883, config.js:734–746, routing-and-paths.md:1–28, modular-dashboard-suite.js:1–61.
- **Pendientes.md:** lectura ordinaria 0 caracteres; blob actual del HEAD 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD). No contiene F8-Task03/TAREA-MOD-04/TASK-640..644. No se restauró ni modificó.
- **Pruebas:** inspección manual de referencias y destinos en árbol Git. No ejecutados navegador, HTTP, consola, Service Worker runtime, GAS, migración real, Node ni suite completa.
- **Siguiente tarea exacta:** F8-Task04, suite de regresión para modularización y dashboards dinámicos; CA-MOD-110/111.

- **ID Anterior:** `[TAREA-MOD-04]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-04 (P1 · Actualización de Rutas)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Integridad de referencias)
- **Archivos Involucrados:**
  - Todos los archivos HTML, JS, CSS y configuraciones de despliegue
- **Dependencias Expuestas:** Enlaces, etiquetas script/link, importaciones dinámicas, rutas de assets
- **Descripción del Alcance:**
  Actualizar y verificar cada ruta, script tag, hoja de estilo, imagen e importación afectada por la reorganización modular.

  Requisitos Funcionales:
  1. Actualizar rutas de scripts, CSS, imágenes, fuentes e importaciones estáticas/dinámicas.
  2. Actualizar referencias a plantillas, navegación y endpoints.
  3. Garantizar compatibilidad de rutas relativas y sensibilidad a mayúsculas/minúsculas.
  4. Eliminar referencias obsoletas o residuales.
- **Criterios de Aceptación:**
  - CA-MOD-107: No existen errores HTTP 404 ni cargas fallidas de scripts o assets en consola.
  - CA-MOD-108: Todos los módulos estáticos y dinámicos se resuelven correctamente en producción.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK04] Crear pruebas de regresión para la modularización y los dashboards dinámicos
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-MOD-110 NO CUMPLE; CA-MOD-111 NO CUMPLE.
- **Hallazgos:** AUD-NG-289 bypass RBAC por payload.authRole; AUD-NG-290 verificador sin revocación/estado de cuenta; AUD-NG-291 tests de seguridad superficiales; AUD-NG-292 sin pruebas reales de dashboards/scopes; AUD-NG-293 diagnóstico sustituye procesos académicos; AUD-NG-294 ruta del mapa incorrecta y suite estática; AUD-NG-295 status success incondicional; AUD-NG-296 sin evidencia runtime.
- **Tareas derivadas:** TASK-645 a TASK-651, definidas en el informe individual.
- **Evidencia:** suite Node:1–61; developer Code.gs:24,115–174,1638–1728,2040–2100,2599–2615; user Code.gs:1083–1143; raíz sin MapaDependencias.md y AUDITORIAS/MapaDependencias.md presente.
- **Pendientes.md:** lectura convencional 0 caracteres; blob SHA 676a3f798715f0cdd7d4bc75768472545b8465ee, 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs TASK-NNN únicos hasta TASK-636; no contiene F8-Task04/CA-MOD-110/111; no restaurado ni modificado.
- **Pruebas:** inspección manual y contraste de SHA/rutas. No ejecutados Node, Apps Script, HTTP, browser, E2E ni pruebas de datos.
- **Siguiente tarea:** F8-Task05, reorganización mediante etapas verificables, CA-MOD-112/113.

- **ID Anterior:** `[TAREA-MOD-06]`
- **Origen del Hallazgo:** Anexo de Tareas: Regresión / Tarea MOD-06 (P1 · Suite de Regresión Arquitectónica)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Pruebas de regresión)
- **Archivos Involucrados:**
  - `tests/regression/modular-dashboard-suite.js`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Flujos de autenticación, dashboards, seguridad, operaciones académicas
- **Descripción del Alcance:**
  Construir y ejecutar suites de prueba automatizadas para verificar que la reorganización modular y los dashboards dinámicos conservan el 100% de la funcionalidad anterior.

  Requisitos Funcionales:
  1. Pruebas de inicio de sesión, navegación, dashboards, roles configurables y ámbitos.
  2. Pruebas de seguridad (denegación de acceso no autorizado, IDOR, revocaciones).
  3. Pruebas de flujos académicos (docentes, jornalizaciones, sílabos, eventos, horarios, tareas).
  4. Pruebas de carga de scripts, CSS, módulos dinámicos y endpoints backend.
- **Criterios de Aceptación:**
  - CA-MOD-110: La suite de regresión ejecuta el 100% de las pruebas con resultado PASS sin degradación de funciones.
