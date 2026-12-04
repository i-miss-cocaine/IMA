- **Criterios de Aceptación:** Una firma inválida no consume requestId; dos solicitudes concurrentes con igual requestId producen una sola aceptación; un replay dentro de la ventana se rechaza incluso ante evicción de caché; el registro permite auditoría posterior.
- **Estado:** [ ] Pendiente

### [AUD-NG-086] Aplicar autorización por emisor, receptor, acción y versión de contrato
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-086 (TASK-048 / F23-Task05)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; CatalogoServicios
- **Dependencias Expuestas:** verifyInterServiceEnvelope, CatalogoServicios, permisosConcedidos, sourceService, targetService, action y versión del protocolo.
- **Descripción del Alcance:** Separar autenticación de autorización. Comprobar que el emisor está registrado, activo y posee permiso explícito para la acción solicitada sobre el receptor; validar contrato y esquema por versión, con respuestas y errores normalizados.
- **Criterios de Aceptación:** Un servicio desconocido/inactivo es rechazado; una acción no autorizada se bloquea aunque el HMAC sea correcto; los payloads incompatibles se rechazan; se puede revocar un permiso por acción sin afectar otras relaciones.
- **Estado:** [ ] Pendiente

### [AUD-NG-087] Verificar la continuidad real de la cadena y rechazar hashes ausentes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-087 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite; servicio de auditoría
- **Dependencias Expuestas:** verifyWorkflowDecisionAuditChain, hashPrevio, hashActual, hash génesis y checkpoints.
- **Descripción del Alcance:** Validar cada hash y además comprobar que hashPrevio coincida exactamente con hashActual del evento inmediatamente anterior, comenzando por el valor génesis. Marcar como inconsistencia cualquier hash vacío, enlace roto, evento eliminado o secuencia incompleta; al filtrar por solicitud, verificar el tramo global correspondiente sin perder continuidad.
- **Criterios de Aceptación:** Cambiar un dato, quitar un hash, alterar un enlace o eliminar una fila de prueba produce cadena inválida; una cadena completa se verifica de forma determinista; el último hash se compara con un checkpoint confiable.
- **Estado:** [ ] Pendiente

### [AUD-NG-088] Incluir todos los datos probatorios y relaciones en el hash de cada evento
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-088 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite
- **Dependencias Expuestas:** processWorkflowDecision, recordWorkflowDecisionCorrection, verifyWorkflowDecisionAuditChain, observaciones, ipOrigen, motivoCorreccion y decisionIdOriginal.
- **Descripción del Alcance:** Definir un esquema canónico del evento que incluya identificadores, proceso, actor verificado, acción, fecha, IP/fuente confiable, observaciones, motivo, referencia a evento original y hash previo. Serializar de forma determinista y someter todos los campos probatorios a la función criptográfica.
- **Criterios de Aceptación:** Modificar cualquier campo probatorio provoca fallo de integridad; una corrección queda vinculada estructuralmente al evento original; los hashes se recalculan sobre el mismo esquema canónico en escritura y verificación.
- **Estado:** [ ] Pendiente

### [AUD-NG-089] Autorizar y serializar las correcciones de decisiones históricas
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-089 (TASK-049 / F23-Task06)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; RevisionesDecisionesTramite
- **Dependencias Expuestas:** recordWorkflowDecisionCorrection, validateRolePermission, _verifiedUserId, decisionIdOriginal, solicitudId, nuevaAccionDecision y LockService.
- **Descripción del Alcance:** Derivar actor de la sesión verificada y exigir permiso específico de corrección. Comprobar que la solicitud corresponde al evento original, validar el tipo de corrección y conservar una relación estructurada. Proteger lectura del último hash y append mediante exclusión mutua; impedir correcciones duplicadas o bifurcaciones.
- **Criterios de Aceptación:** Un actor sin permiso no corrige; revisorId manipulado no cambia al autor; una solicitud distinta del evento original es rechazada; acciones no permitidas se rechazan; dos correcciones simultáneas no crean ramas ni eventos duplicados.
- **Estado:** [ ] Pendiente

### [AUD-NG-090] Implementar pruebas funcionales de HMAC, anti-replay y auditoría histórica
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-090 (TASK-048 y TASK-049 / F23-Task05 y F23-Task06)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; cuatro microservicios; entorno de integración aislado
- **Dependencias Expuestas:** createInterServiceEnvelope, verifyInterServiceEnvelope, getAuthTokenSecret, verifyWorkflowDecisionAuditChain y recordWorkflowDecisionCorrection.
- **Descripción del Alcance:** Sustituir aserciones de presencia por pruebas reales entre despliegues aislados. Cubrir secretos ausentes/rotados/revocados, firma inválida, expiración, replay simple y concurrente, autorización por acción, manipulación/eliminación de eventos, hash previo roto, campos probatorios y correcciones cruzadas.
- **Criterios de Aceptación:** Las pruebas envían sobres reales entre servicios; verifican autenticación y autorización por separado; cada alteración del historial se detecta; las correcciones válidas quedan encadenadas; los escenarios negativos no producen efectos persistentes.
- **Estado:** [ ] Pendiente

---


---

## TAREAS DERIVADAS DE AUDITORÍA — TASK-050 / F24-Task01 (2026-11-04)

### [AUD-NG-091] Conectar cada identificador del catálogo con su generador, filtros y servicio real
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-091 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** catalogMaster, getInstitutionalReportCatalog, generateInstitutionalReport, reportId, service, filters, supportedFormats, renderReportsCenterUI y triggerReportGeneration.
- **Descripción del Alcance:** Implementar una resolución explícita por identificador de informe. Cada ID debe invocar el generador y fuente de datos declarados en el catálogo, aplicar sus filtros y producir uno de los formatos admitidos. Eliminar el enrutamiento basado únicamente en category y los resultados genéricos de muestra para informes institucionales reales. Rechazar IDs desconocidos o inactivos sin ejecutar un generador alternativo.
- **Criterios de Aceptación:** Cada ID del catálogo produce el informe correspondiente; REP-CONT-02/03/04 no devuelve el contenido de REP-CONT-01; REP-ACAD-02/03/04 no devuelve el contenido de REP-ACAD-01; los informes administrativos, de RRHH, tienda, cafetería y plataforma consultan su fuente correcta; los filtros y formatos declarados se aplican y validan; un ID desconocido/inactivo se rechaza.
- **Estado:** [ ] Pendiente

### [AUD-NG-092] Implementar el generador académico invocado por el despachador
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-092 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** doPost, generateInstitutionalReport, getAcademicInstitutionalReportCatalog y reportId.
- **Descripción del Alcance:** Definir e integrar una implementación local de generación académica que corresponda a los informes REP-ACAD-01 a REP-ACAD-04 y a los identificadores académicos/administrativos asignados a este servicio. Mantener la autorización del despachador y evitar referencias a funciones no declaradas.
- **Criterios de Aceptación:** El símbolo invocado por doPost existe en el microservicio; cada ID académico genera el contenido correspondiente; una acción inválida devuelve un error controlado; existen pruebas de integración para los informes académicos sin alterar datos reales.
- **Estado:** [ ] Pendiente

### [AUD-NG-093] Derivar el rol del catálogo académico exclusivamente de la sesión verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-093 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** validateRolePermission, doPost, getAcademicInstitutionalReportCatalog, requesterRole, authRole, _verifiedRole y rolesPermitidos.
- **Descripción del Alcance:** Eliminar la prioridad de requesterRole y authRole enviados por el cliente. Resolver el rol únicamente desde _verifiedRole asignado después de verificar la sesión firmada. Si no existe un rol verificado, denegar la consulta en lugar de asumir Director.
- **Criterios de Aceptación:** Alterar requesterRole/authRole no cambia el catálogo visible; el rol del resultado coincide con los claims de la sesión; una solicitud sin rol verificado se rechaza; las pruebas cubren intentos de suplantación con roles de mayor privilegio.
- **Estado:** [ ] Pendiente

### [AUD-NG-094] Alinear los permisos de consulta y generación con los perfiles publicados en el catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-094 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; configuración MatrizPermisosRoles; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateRolePermission, getDynamicPermissionsForRole, MatrizPermisosRoles, getInstitutionalReportCatalog, generateInstitutionalReport y rolesPermitidos.
- **Descripción del Alcance:** Definir de forma trazable qué perfiles pueden consultar el catálogo y generar cada informe. Alinear ROLE_PERMISSIONS y la matriz dinámica con rolesPermitidos; incorporar validación de permisos por reportId también en el generador, sin confiar exclusivamente en que la interfaz o el catálogo oculten opciones.
- **Criterios de Aceptación:** Cada perfil anunciado tiene una concesión verificable y limitada; perfiles no autorizados reciben 403 en consulta y generación directa; un perfil autorizado para un informe no obtiene otros informes por cambiar reportId; la configuración efectiva queda documentada y cubierta por pruebas positivas y negativas.
- **Estado:** [ ] Pendiente

### [AUD-NG-095] Sustituir las pruebas de presencia textual por pruebas funcionales del catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-095 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** getInstitutionalReportCatalog, getAcademicInstitutionalReportCatalog, generateInstitutionalReport, validateRolePermission y triggerReportGeneration.
- **Descripción del Alcance:** Incorporar pruebas funcionales aisladas para cada identificador del catálogo, filtrado por rol, categorías, filtros, formatos, servicios de destino, informes inactivos, IDs desconocidos y acceso directo no autorizado. Utilizar datos de prueba aislados y no modificar hojas operativas.
- **Criterios de Aceptación:** La suite verifica resultados propios de cada ID; detecta la suplantación de rol; comprueba 403 para perfiles no autorizados; valida filtros y formatos; detecta despachos a funciones inexistentes; los casos negativos no generan escrituras persistentes.
- **Estado:** [ ] Pendiente

### [AUD-NG-096] Rectificar de forma aditiva el estado contradictorio de TASK-050
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-096 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** Pendientes.md; ChangesLogs.txt; Auditoria.txt
- **Dependencias Expuestas:** Encabezado [X] de TASK-050, campo Estado [ ] Pendiente, criterios de aceptación y registro histórico de ChangesLogs.txt.
- **Descripción del Alcance:** Determinar el estado administrativo de TASK-050 a partir de la verificación funcional y la revisión correspondiente. Documentar la rectificación mediante una anotación aditiva y trazable, sin borrar ni reescribir el registro histórico original. No declarar cumplimiento mientras existan criterios de aceptación no satisfechos.
- **Criterios de Aceptación:** El inventario permite identificar inequívocamente el estado de TASK-050; la rectificación conserva el encabezado y contenido históricos; la decisión se apoya en evidencias y revisión formal; las tareas derivadas permanecen vinculadas a AUD-NG-091 a AUD-NG-096.
- **Estado:** [ ] Pendiente

---


---

## AMPLIACIÓN DE TAREAS DERIVADAS DE AUDITORÍA — TASK-050 / F24-Task01 (2026-11-04)

### [AUD-NG-098] Eliminar datos ficticios de los resultados institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-098 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; generadores académicos y financieros
- **Dependencias Expuestas:** generateInstitutionalReport, ComprobantesPago, PagosAbonos, CalificacionesEstudiantes, rows y summary.
- **Descripción del Alcance:** Retirar filas, importes, nombres, promedios y porcentajes codificados como datos de muestra de las respuestas productivas. Cuando no existan datos, devolver colección vacía y métricas con semántica explícita de ausencia; los datos demostrativos deberán permanecer aislados del entorno productivo y claramente etiquetados.
- **Criterios de Aceptación:** Una fuente vacía nunca devuelve transacciones o alumnos ficticios; cada total se calcula exclusivamente con registros reales válidos; no aparecen constantes de muestra como resultados institucionales.
- **Estado:** [ ] Pendiente

### [AUD-NG-100] Implementar búsqueda y filtros visibles en el centro de informes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-100 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/ui-common.js; backend/user-service/Code.gs
- **Dependencias Expuestas:** renderReportsCenterUI, sendApiRequest, query, categoria, area y catalogMaster.
- **Descripción del Alcance:** Incorporar controles de búsqueda por nombre/descripción y filtros por categoría/área; transmitir sus valores al endpoint y actualizar las tarjetas sin duplicar definiciones. Incluir el área responsable en la búsqueda textual cuando query sea el criterio usado.
- **Criterios de Aceptación:** La búsqueda encuentra por nombre, descripción, categoría y área; los filtros pueden combinarse; limpiar criterios restaura los resultados autorizados; no se muestran informes fuera de los permisos del usuario.
- **Estado:** [ ] Pendiente

---

---

## TAREA DE AUDITORÍA DE CONTINUIDAD — COMPLETADAS_LEGACY (2026-11-04)

### [AUD-NG-101] Auditar individualmente las 49 tareas históricas declaradas como completadas
- **Origen del Hallazgo:** `completadas_legacy.md` (49 registros históricos) y `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Severidad/Clasificación:** Alto (integridad funcional, seguridad y trazabilidad del estado del sistema).
- **Archivos Involucrados:** `completadas_legacy.md`; archivos fuente y pruebas identificados por cada requisito histórico; `Auditoria.txt`; `Pendientes.md`; `MapaDependencias.md`; `AUDITORIA_COMPLETADAS_LEGACY_PLAN.md`.
- **Dependencias Expuestas:** Requisitos originales de las 49 tareas; módulos, funciones, variables, permisos, persistencia y pruebas relacionados, que deberán identificarse y verificarse individualmente durante cada lote.
