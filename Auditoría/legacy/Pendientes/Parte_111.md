- **Descripción del Alcance:** El backend solo registra solicitudes y actualiza estados. No se encontró panel ARCO ni ejecución de acceso/exportación, rectificación, eliminación u oposición. El modelo vincula la solicitud únicamente al callerId y no identifica titular representado, evidencia, plazo, decisión motivada ni resultado ejecutado. La política anuncia un módulo institucional que no aparece en la UI revisada.
- **Reconciliación:** AUD-NG-145/146 y TASK-499/TASK-500 cubren bitácoras/retención/anonimización; AUD-NG-222/TASK-502 cubre ABAC transversal. No duplicar esos alcances.
- **Ampliación C1.89 / TAREA-F4-P2-05:** La política de privacidad (63-68) anuncia un módulo institucional para acceso, rectificación, cancelación/exportación y oposición. En el árbol solo existe politica-de-privacidad.html como archivo con "privacidad"; USER registra solicitudes en SolicitudesDerechosPrivacidad y permite cambiar su estado (1986-2117), pero no hay panel UI ni ejecución del derecho. Se revalida AUD-NG-223/TASK-503; no crear duplicado.
- **Estado:** [ ] Pendiente

### [TASK-503] [TAREA-F4-P1-05] [P1] Implementar panel y flujo end-to-end de derechos ARCO
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; js/ui-common.js; dashboards institucionales; politica-de-privacidad.html.
- **Origen del Hallazgo:** AUD-NG-223 / TAREA-F4-P1-05.
- **Problema Detectado:** Se persiste la solicitud, pero no se ejecuta el derecho ni existe interfaz de titular/administrador. No se modela la representación de menores ni la evidencia y plazo de tramitación.
- **Requisitos de Corrección:** Crear panel para titulares y administradores; distinguir titular y representante autorizado; verificar identidad/vínculo; registrar alcance, evidencia, responsable y plazo; definir transiciones controladas; ejecutar acceso/exportación, rectificación, eliminación con legal hold y oposición/restricción; registrar decisión y evidencia sin exponer PII; sincronizar la política publicada con las funciones realmente disponibles.
- **Criterios de Aceptación:** Cada tipo de derecho tiene flujo de solicitud, validación, decisión, ejecución y cierre; los tutores solo actúan sobre titulares representados y verificados; no se elimina información bajo conservación legal; solicitudes completadas tienen evidencia de resultado; los usuarios solo consultan sus solicitudes; el panel administrativo filtra y tramita con permisos; pruebas positivas/negativas cubren identidad, representación, legal hold, estados y fallos parciales.
- **Relaciones y límites:** AUD-NG-145/146 y TASK-499/TASK-500 cubren logs/retención/anonimización; AUD-NG-222/TASK-502 cubre autorización contextual; no duplicar.
- **Estado:** [ ] Pendiente


### [AUD-NG-224] Unificar el historial de cambios de entidades y garantizar integridad/versionado verificable
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-06, checkpoint C1.81.
- **Severidad/Clasificación:** Alto (P1) · Auditoría · Integridad · Trazabilidad.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; js/secretary.js; HistorialCambiosEntidad.
- **Dependencias Expuestas:** recordEntityChangeLog, getEntityAuditHistory, getAcademicPlanningAuditLogs, HistorialCambiosEntidad, BitacoraEventos, BitacoraTrazabilidad, ROLE_PERMISSIONS.
- **Descripción del Alcance:** USER y ACADEMIC escriben la hoja HistorialCambiosEntidad con órdenes de columnas incompatibles; ACADEMIC además tiene escritores directos de ocho columnas. Los lectores interpretan posiciones distintas y la interfaz de Secretaría no reconstruye el historial de admisiones. Los helpers silencian fallos de persistencia y el historial general no tiene número de versión, cadena criptográfica ni verificador de integridad. La lectura carece de paginación segura y su permiso estático no está concedido a Secretaría/Director. USER deja email/teléfono en snapshots y ACADEMIC no sanitiza.
- **Reconciliación:** AUD-NG-145 mantiene la sanitización de bitácoras/eventos, el desajuste BitacoraTraceability/BitacoraTrazabilidad, DTO e instrumentación; se amplía a la sanitización de HistorialCambiosEntidad. TASK-049 cubre exclusivamente la cadena de decisiones de workflow. No duplicar esos alcances.
- **Criterios de Aceptación:**
  - Definir un esquema canónico versionado para todas las escrituras/lecturas de HistorialCambiosEntidad y migrar/normalizar filas históricas sin perder datos.
  - Sustituir los escritores duplicados y appendRow ad hoc por un único contrato de persistencia con actor verificado, entityType/entityId, acción, snapshots, fecha y correlationId/requestId.
  - Garantizar que los fallos de auditoría se registren y se propaguen o queden en una cola/outbox recuperable; no declarar exitosa una mutación crítica si se pierde su evidencia obligatoria.
  - Incorporar versión secuencial y mecanismo verificable de integridad/tamper-evidence para el historial genérico; permitir verificar la cadena y registrar correcciones sin reescribir eventos anteriores.
  - Aplicar redacción coherente de credenciales y PII en USER/ACADEMIC, conservando solo datos mínimos necesarios.
  - Aplicar autorización por rol y ámbito en consultas; conceder explícitamente solo los roles autorizados; exigir entityType/entityId válidos y límite máximo con cursor de paginación.
  - Alinear getEntityAuditHistory, getAcademicPlanningAuditLogs y js/secretary.js con el mismo DTO y esquema; escapar todos los valores mostrados en UI.
  - Probar filas de cada formato histórico, migración, escrituras concurrentes, fallo de hoja, alteración de hash, permisos positivos/negativos, PII y consulta/paginación en USER/ACADEMIC/UI.
- **Relaciones y límites:** AUD-NG-145 conserva LogsSistema, BitacoraEventos, BitacoraTrazabilidad y sanitización; TASK-049 conserva RevisionesDecisionesTramite. No duplicar AUD-NG-224 con esos alcances específicos.
- **Estado:** [ ] Pendiente

### [TASK-504] [TAREA-F4-P1-06] [P1] Unificar historial de entidades y auditoría de versiones con integridad verificable
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; js/secretary.js; HistorialCambiosEntidad.
- **Origen del Hallazgo:** AUD-NG-224 / TAREA-F4-P1-06.
- **Problema Detectado:** USER y ACADEMIC escriben el mismo historial con esquemas distintos; existen filas directas de ocho columnas, los lectores/UI no comparten DTO, los errores de escritura se silencian y no hay integridad/versionado criptográfico general.
- **Requisitos de Corrección:** establecer esquema canónico y migración; centralizar escritura; usar actor/correlationId verificados; eliminar escritores ad hoc; versionar y verificar integridad; manejar fallos de persistencia; sanitizar PII; restringir consultas y paginar; alinear UI.
- **Criterios de Aceptación:** Todas las operaciones auditadas generan filas interpretables por todos los lectores; la migración conserva registros; una alteración se detecta; las fallas no quedan silenciosas; el actor es verificable; roles/ámbitos y paginación se aplican; la UI muestra correctamente el historial de admisión; las pruebas positivas/negativas y de concurrencia pasan.
- **Relaciones y límites:** AUD-NG-145 mantiene bitácoras/eventos y redacción de PII; TASK-049 mantiene la cadena de workflow. No duplicar.
- **Estado:** [ ] Pendiente


### [AUD-NG-225] [P1] Integridad referencial y vigencia efectiva de responsabilidades institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-225; auditoría TAREA-F4-P1-07 (C1.82).
- **Severidad/Clasificación:** Alto (P1) - Integridad de asignaciones, gobierno de roles internos y vigencia temporal.
- **Archivos Involucrados:** backend/user-service/Code.gs; dashboard-recursos-humanos.html; js/ui-common.js; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoRolesInternos, AsignacionesAmbitosRoles, assignRoleScope, getUserScopeConfig, getInternalRoleAssignments, getUserDynamicDashboardConfig, ROLE_PERMISSIONS, MatrizPermisosRoles, TASK-004, AUD-NG-221, AUD-NG-222, AUD-NG-145, AUD-NG-224.
- **Descripción del Alcance:** Vincular cada asignación institucional a un rol interno existente y activo del catálogo; definir una clave de unicidad que incluya usuario, rol y ámbito; impedir que actualizaciones sobrescriban atributos no enviados; validar formato, orden y vigencia de fechas; aplicar fechaInicio y fechaFin uniformemente en consultas; validar suplente y su período; conservar historial al modificar/revocar; generar identificadores/códigos únicos bajo concurrencia; incorporar una consola de RRHH para crear/editar/desactivar responsabilidades y asignarlas/consultarlas por empleado, departamento, área y vigencia. Corregir la lectura de Rol en getUserDynamicDashboardConfig para utilizar el campo real de Usuarios y hacer que las tarjetas tengan una ruta de acceso funcional. Mantener separada la responsabilidad institucional de ROLE_PERMISSIONS; no conceder privilegios globales por asignación.
- **Criterios de Aceptación:** Toda asignación referencia un rol existente y activo; no hay IDs vacíos/inexistentes; múltiples responsabilidades compatibles no colisionan; las modificaciones conservan atributos o generan nueva versión; fechas inválidas y suplencias fuera de vigencia se rechazan; las consultas distinguen asignaciones vigentes e históricas; códigos únicos bajo concurrencia; consola HR funcional y autorizada; la responsabilidad institucional no concede permisos globales; pruebas cubren FK, duplicados, concurrencia, vigencias, suplencias, revocación, UI y separación de permisos.
- **Estado:** [ ] Pendiente

### [TASK-505] [TAREA-F4-P1-07] [P1] Cerrar la integridad y el ciclo de vida de roles internos y asignaciones institucionales
- **Origen del Hallazgo:** AUD-NG-225.
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; dashboard-recursos-humanos.html; js/ui-common.js; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoRolesInternos, AsignacionesAmbitosRoles, assignRoleScope, getUserScopeConfig, getInternalRoleAssignments, getUserDynamicDashboardConfig, ROLE_PERMISSIONS, MatrizPermisosRoles.
- **Descripción del Alcance:** Completar el vínculo entre catálogo y asignaciones, la unicidad y actualización no destructiva, la validación temporal de vigencias/suplencias y la consulta histórica. Implementar la consola de gestión de responsabilidades en RRHH y conectar sus operaciones al backend autenticado. Corregir el origen del rol que consume el dashboard dinámico y conectar las tarjetas a destinos reales, sin convertir responsabilidades organizativas en permisos globales.
- **Criterios de Aceptación:** Se cumplen los criterios de AUD-NG-225; roles internos gestionados/asignados desde UI; fechas futuras/vencidas correctas; historial preservado; suite comprueba comportamiento y no solo presencia de funciones.
- **Estado:** [ ] Pendiente



### [AUD-NG-226] [P1] Integridad referencial y atomicidad en departamentos, cargos y adscripciones
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-226; auditoría TAREA-F4-P1-07 (C1.82).
- **Severidad/Clasificación:** Alto (P1) - Integridad estructural, persistencia y consistencia de asignaciones.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; dashboard-recursos-humanos.html; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoDepartamentos, CatalogoCargos, HistorialAdscripciones, DepartamentosAcademicos, Usuarios, manageDepartmentPositions, getUserInstitutionalAffiliations, assignDepartmentHead, generateInstitutionalId, TASK-171, TASK-365, TASK-006, AUD-NG-017, AUD-NG-145, AUD-NG-221, AUD-NG-222, AUD-NG-224.
- **Descripción del Alcance:** Asegurar unicidad de IDs y códigos, validación de jefaturas/usuarios/departamentos/cargos existentes y activos, y consistencia entre catálogos administrativos y académicos mediante una relación explícita o separación documentada. Rediseñar ASSIGN_USER para validar todo antes de cerrar la adscripción vigente y ejecutar cierre/alta bajo un mecanismo de concurrencia que impida estados parciales o múltiples adscripciones activas. Incorporar operaciones controladas de edición/desactivación conservando historial y consultas paginadas. Conectar la administración con la consola HR autenticada.
- **Criterios de Aceptación:** No se aceptan IDs duplicados ni referencias a entidades inexistentes/inactivas; IDs del cliente se validan; la generación no usa timestamps como sustituto de unicidad; fallos dejan activa la adscripción anterior; concurrencia no crea más de una activa; consultas aplican permisos/ámbito/paginación; la relación de catálogos se define; consola HR usa datos de catálogo; pruebas cubren FK, duplicados, cuenta inactiva, falla de generación, concurrencia y recuperación. TASK-171 conserva prevención de ciclos y TASK-365 el organigrama visual.
- **Estado:** [ ] Pendiente

### [TASK-506] [TAREA-F4-P1-07] [P1] Garantizar integridad y atomicidad en departamentos, cargos y adscripciones
- **Origen del Hallazgo:** AUD-NG-226.
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; dashboard-recursos-humanos.html; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoDepartamentos, CatalogoCargos, HistorialAdscripciones, DepartamentosAcademicos, Usuarios, manageDepartmentPositions, assignDepartmentHead, generateInstitutionalId.
- **Descripción del Alcance:** Cerrar validaciones referenciales, unicidad, consistencia intercatálogo y atomicidad de las operaciones de departamento, cargo y adscripción; conectar flujos a la consola HR con consultas paginadas y auditoría.
- **Criterios de Aceptación:** Se cumplen los criterios de AUD-NG-226; ningún fallo parcial cierra la asignación anterior; no se generan IDs duplicados ni referencias huérfanas; UI y pruebas verifican comportamiento real.
- **Estado:** [ ] Pendiente



### [AUD-NG-227] [P1] Corregir la integración, los filtros y la fidelidad de indicadores del panel de seguridad
- **Origen del Hallazgo:** Auditoria.txt / TAREA-F4-P1-09, checkpoint C1.84.
- **Severidad/Clasificación:** Alto (P1) · Observabilidad · Gobierno de seguridad · Integridad de indicadores.
- **Archivos Involucrados:** js/ui-common.js; dashboard-direccion.html; backend/user-service/Code.gs.
- **Dependencias Expuestas:** openSecurityAndComplianceDashboardModal, getSecurityAndComplianceDashboardData, generatePrivilegeAndAccountAuditReport, getPaginatedAuditLogReport, getOperationalCapacityMetrics, getSecurityDelegations, ROLE_PERMISSIONS, BitacoraEventos, LogsSistema, BitacoraTrazabilidad.
- **Descripción del Alcance:** El panel solo consume getSecurityAndComplianceDashboardData y presenta cuatro contadores y una tabla limitada a 200 eventos. Las tarjetas de intentos fallidos, inicios exitosos y sesiones revocadas se incrementan fuera de las condiciones de fecha, usuario y tipo; por tanto, los filtros aplicados a la tabla no afectan los indicadores. La consulta de delegaciones pierde el contexto de autenticación y utiliza statusFilter en lugar de estado, por lo que el contador no representa las delegaciones activas. El backend devuelve activeDelegations y healthReport, pero la UI no los muestra. La UI tampoco consume generatePrivilegeAndAccountAuditReport ni getPaginatedAuditLogReport, de modo que la revisión de privilegios/cuentas y la consulta paginada de auditoría no forman parte del panel operativo. No existe paginación visible para la tabla que corta a 200 registros.
