  9. Añadir pruebas unitarias y de regresión para compatibilidad/migración de esquemas, escritores, lectores, versiones, hashes, alteración y discontinuidad, fallos de persistencia, sanitización, permisos, paginación y flujo UI USER/ACADEMIC.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; js/secretary.js; tests/regression/academic-grading-suite.js y pruebas específicas nuevas si procede; contrato/migración de HistorialCambiosEntidad y documentación técnica asociada.
- **Dependencias y riesgos:** AUD-NG-145 (bitácoras, correlación y sanitización); TASK-049 (cadena de decisiones de workflow, alcance separado); AUD-NG-222/TASK-502 (autorización contextual); esquema real de Google Sheets y compatibilidad de datos históricos. Riesgos principales: pérdida o reinterpretación de registros durante la migración, bloqueo de mutaciones por indisponibilidad de auditoría, falsos positivos de integridad por cambios legítimos de esquema, exposición de PII y concesiones de acceso excesivas. La migración debe ser reversible o contar con respaldo verificable y ejecución por lotes.
- **Alcance:** historial genérico de cambios de entidades compartido por USER y ACADEMIC, sus productores, consumidores y presentación de admisiones. No incluye rediseñar BitacoraEventos/BitacoraTraceability, que permanece en AUD-NG-145, ni reemplazar la cadena específica de RevisionesDecisionesTramite cubierta por TASK-049.
- **Criterios de aceptación:**
  1. Existe un único contrato documentado y versionado, aplicado de forma idéntica por USER y ACADEMIC.
  2. No quedan escritores ad hoc que persistan formatos alternativos en HistorialCambiosEntidad.
  3. La migración clasifica y conserva los registros históricos; los casos ambiguos quedan identificados y no se descartan ni convierten silenciosamente.
  4. Cada evento persistido contiene actor autenticado/verificado, fecha, correlationId y versión; la cadena de hashes se valida y detecta modificación, eliminación o discontinuidad según el modelo definido.
  5. Los fallos de auditoría son observables por el llamador y nunca se reporta éxito de una mutación auditada sin la garantía de persistencia acordada.
  6. Los snapshots aplican redacción/minimización coherente y pruebas que demuestran que email, teléfono, credenciales y otros datos sensibles no se exponen indebidamente.
  7. Los lectores USER/ACADEMIC interpretan el contrato común; las consultas tienen cursor estable, límites máximos y filtros por entidad.
  8. RBAC/ABAC bloquea accesos no autorizados y permite solo los roles/ámbitos expresamente concedidos para la consulta de admisiones.
  9. La UI diferencia historial vacío, error de consulta y datos históricos no migrados; no oculta fallos como ausencia de registros.
  10. Las pruebas automatizadas cubren escenarios positivos, negativos, migración, concurrencia relevante y regresión de ambos servicios; los resultados y evidencias quedan vinculados al cierre.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente. Registrar SHA de implementación, versión del esquema/migración, resultados de pruebas y verificación de integridad antes de cambiar el estado.
- **Prioridad:** P1 (Alta).
- **Componentes Afectados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; js/secretary.js; HistorialCambiosEntidad.
- **Origen del Hallazgo:** AUD-NG-224 / TAREA-F4-P1-06.
- **Problema Detectado:** USER y ACADEMIC escriben el mismo historial con esquemas distintos; existen filas directas de ocho columnas, los lectores/UI no comparten DTO, los errores de escritura se silencian y no hay integridad/versionado criptográfico general.
- **Requisitos de Corrección:** establecer esquema canónico y migración; centralizar escritura; usar actor/correlationId verificados; eliminar escritores ad hoc; versionar y verificar integridad; manejar fallos de persistencia; sanitizar PII; restringir consultas y paginar; alinear UI.
- **Criterios de Aceptación:** Todas las operaciones auditadas generan filas interpretables por todos los lectores; la migración conserva registros; una alteración se detecta; las fallas no quedan silenciosas; el actor es verificable; roles/ámbitos y paginación se aplican; la UI muestra correctamente el historial de admisión; las pruebas positivas/negativas y de concurrencia pasan.
- **Relaciones y límites:** AUD-NG-145 mantiene bitácoras/eventos y redacción de PII; TASK-049 mantiene la cadena de workflow. No duplicar.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-505 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F4-P1-07.md ; Pendientes.md -->
### [ ] [TASK-505] Integrar el catálogo de roles internos con asignaciones, vigencias y administración institucional
- **Origen:** AUD-NG-225, confirmado en F8-Task07.
- **Componentes:** USER Code.gs, consola administrativa de RR. HH./Administración, `js/ui-common.js`, `dashboard-recursos-humanos.html`, pruebas.
- **Acciones:** implementar UI autenticada para alta/edición/desactivación y asignaciones; vincular asignaciones a roles existentes y activos; validar roleId, módulos/capacidades y ámbitos; conservar historial y vigencias; permitir múltiples responsabilidades por usuario; resolver el rol del dashboard desde la fuente canónica.
- **Aceptación adicional:** las operaciones de UI llegan al backend con token verificado; las asignaciones huérfanas/inactivas se rechazan; no se otorgan permisos globales por pertenecer a una responsabilidad; el dashboard refleja la combinación vigente de asignaciones.
- **Estado:** TASK-505 permanece [ ] Pendiente.

- **Hallazgo de origen:** AUD-NG-225, sección 3 de este informe. El catálogo CatalogoRolesInternos no gobierna de forma íntegra AsignacionesAmbitosRoles: se admiten referencias inexistentes, las claves de búsqueda colisionan, las actualizaciones omiten atributos relevantes, las vigencias no se aplican coherentemente, faltan controles de unicidad y no existe una consola administrativa funcional conectada.
- **Severidad:** Alto.
- **Objetivo:** garantizar que cada responsabilidad institucional esté asociada a un rol interno válido y activo, tenga una asignación única y temporalmente vigente, y pueda administrarse y consultarse mediante flujos institucionales verificables.
- **Acción ejecutable:**
  1. Definir el contrato de CatalogoRolesInternos y AsignacionesAmbitosRoles, con identificadores estables, relación obligatoria al rol, tipo/valor de ámbito, estado, fechas de inicio y fin, datos de suplencia, actor y metadatos de auditoría.
  2. Validar en servidor que roleId exista y esté activo antes de crear o actualizar una asignación; impedir referencias huérfanas y definir la política ante la desactivación de un rol ya asignado.
  3. Sustituir la clave de búsqueda userId+scopeType por una clave de negocio que distinga usuario, rol, tipo de ámbito y ámbito concreto; imponer unicidad y evitar sobrescrituras entre responsabilidades diferentes.
  4. Hacer que el upsert actualice de manera coherente roleId, scopeValues, estado, fechaInicio, fechaFin, esSuplente y suplenteDeUserId; validar formato, zona horaria, orden y reglas de solapamiento temporal.
  5. Aplicar una única regla de vigencia en getUserScopeConfig y getInternalRoleAssignments: excluir asignaciones futuras, vencidas, suspendidas o incompatibles con el ámbito solicitado; aplicar realmente el filtro departamento y definir cómo se resuelven suplencias activas.
  6. Garantizar unicidad de ID y codigoInterno del catálogo bajo concurrencia, con bloqueo y comprobación de colisión. Reconciliar la estrategia con AUD-NG-161/TASK-118 para no confundir identificadores de roles con la generación de UserId.
  7. Construir una consola de RRHH/administración institucional conectada a los endpoints reales para crear/editar/desactivar roles, asignar ámbitos, establecer vigencias y suplencias, consultar historial y mostrar errores de validación. Sustituir los campos de texto libre cuando representen roles institucionales o ámbitos catalogados.
  8. Corregir getUserDynamicDashboardConfig para leer la columna Rol conforme al esquema real de Usuarios y reparar el control “Acceder” de loadDynamicDashboard para que tenga destino y comportamiento funcional, sin convertir responsabilidades institucionales en permisos globales.
  9. Añadir pruebas conductuales para referencias inexistentes/inactivas, unicidad, colisiones, actualización completa, vigencias en límites temporales, suplencias, filtros, concurrencia, permisos y flujos de UI; sustituir o complementar las pruebas de presencia de símbolos existentes.
- **Archivos/módulos afectados:** backend/user-service/Code.gs (assignRoleScope, getUserScopeConfig, manageInternalRoleCatalog, getInternalRoleCatalog, getInternalRoleAssignments, getUserDynamicDashboardConfig); dashboard-recursos-humanos.html; js/ui-common.js; dashboards institucionales que deban consumir la administración; tests/regression/academic-grading-suite.js y pruebas específicas de USER/UI.
- **Dependencias y riesgos:** AUD-NG-221/TASK-501 (matriz dinámica), AUD-NG-222/TASK-502 (autorización contextual), AUD-NG-145/AUD-NG-224 (trazabilidad y versionado), AUD-NG-161/TASK-118 (controles de generación/colisión, sin ampliar su alcance de UserId). Riesgos: retirar o desactivar roles con asignaciones vigentes, cambios de semántica de claves, duplicados históricos, solapamiento de suplencias y concesiones de acceso más amplias que la responsabilidad institucional.
- **Alcance:** catálogo de roles internos y asignaciones de ámbitos institucionales, sus reglas de vigencia, administración, consulta y presentación de dashboards. No incluye rediseñar la matriz general de permisos ni la política ABAC, ya cubierta por TASK-501/TASK-502; tampoco convierte el cargo laboral en rol de acceso.
- **Criterios de aceptación:**
  1. Toda asignación nueva o editada referencia un roleId existente y activo; las referencias inválidas son rechazadas con error explícito.
  2. La identidad de una asignación distingue usuario, rol y ámbito; crear o editar una responsabilidad no sobrescribe otra distinta.
  3. El upsert conserva y actualiza todos los atributos de asignación, fechas y suplencia de forma consistente.
  4. Las fechas se validan y todas las consultas aplican la misma regla de vigencia; ninguna asignación futura o vencida aparece como activa.
  5. El filtro departamento/ámbito recibido por los endpoints se aplica efectivamente y los resultados respetan el ámbito autorizado.
  6. IDs y códigos internos son únicos incluso bajo solicitudes concurrentes; se detectan y resuelven duplicados históricos sin pérdida silenciosa.
  7. RRHH puede administrar el catálogo y las asignaciones desde una UI conectada a los endpoints, con validaciones y errores visibles.
  8. El dashboard obtiene el rol desde la columna correcta y sus controles de acceso navegan/ejecutan la acción prevista.
  9. Las pruebas automatizadas demuestran los casos positivos, negativos, límites temporales, concurrencia, autorización y regresión; las pruebas de presencia de símbolos no se consideran evidencia suficiente.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente. Incorporar SHA de implementación, evidencia de integridad del catálogo/asignaciones, capturas o pruebas de UI y resultados automatizados antes de cambiar el estado.
- **Origen del Hallazgo:** AUD-NG-225.
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; dashboard-recursos-humanos.html; js/ui-common.js; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoRolesInternos, AsignacionesAmbitosRoles, assignRoleScope, getUserScopeConfig, getInternalRoleAssignments, getUserDynamicDashboardConfig, ROLE_PERMISSIONS, MatrizPermisosRoles.
- **Descripción del Alcance:** Completar el vínculo entre catálogo y asignaciones, la unicidad y actualización no destructiva, la validación temporal de vigencias/suplencias y la consulta histórica. Implementar la consola de gestión de responsabilidades en RRHH y conectar sus operaciones al backend autenticado. Corregir el origen del rol que consume el dashboard dinámico y conectar las tarjetas a destinos reales, sin convertir responsabilidades organizativas en permisos globales.
- **Criterios de Aceptación:** Se cumplen los criterios de AUD-NG-225; roles internos gestionados/asignados desde UI; fechas futuras/vencidas correctas; historial preservado; suite comprueba comportamiento y no solo presencia de funciones.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-507 | Fuentes: Pendientes.md -->
### [ ] [TASK-507] [P1] Completar el panel institucional de seguridad, auditoría y cumplimiento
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

<!-- ID: TASK-519 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md -->
### [ ] [TASK-519] Implementar regresión conductual para CA-F7-01..CA-F7-08
- **Hallazgo de origen:** AUD-NG-236 / H7-H8.
- **Severidad:** Alto.
- **Objetivo:** demostrar los resultados del motor con escenarios reproducibles.
- **Acción ejecutable:** reemplazar aserciones estructurales por fixtures y pruebas que verifiquen colisión exacta/parcial, adyacencia, calendario, disponibilidad, capacidad, excepción autorizada/no autorizada, edición excluyendo su propio ID y rollback.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js; tests/regression (suite académica dedicada).
- **Dependencias y riesgos:** aislamiento de datos de prueba, APIs Apps Script, permisos y esquema de hojas.
- **Alcance:** pruebas funcionales de F7-IMP-01; no declarar E2E o ejecución productiva si no se ejecuta.
- **Criterios de aceptación:** cada CA-F7-01..08 tiene al menos un caso positivo y uno negativo donde aplique; los resultados validan valores esperados y estado persistido; los fallos no alteran datos productivos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, ejecución y revisión.

---

<!-- ID: TASK-523 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-523] Aplicar permisos y ámbitos a vistas y acciones de la matriz
