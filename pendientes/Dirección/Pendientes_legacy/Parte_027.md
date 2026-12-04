  8. Mantener separados los registros de auditoría y los datos operativos modificables.
  9. Permitir registrar correcciones mediante nuevos eventos vinculados, sin reescribir silenciosamente el historial.
  10. Restringir las operaciones administrativas sobre los registros históricos.
- **Comportamiento Esperado:**
  Si una decisión histórica cambia de manera no autorizada, la verificación de integridad debe detectar la alteración.
  Las correcciones legítimas deben quedar documentadas como nuevos eventos vinculados al registro original.
- **Criterios de Aceptación:**
  - [ ] Crear una secuencia de decisiones encadenadas por hash.
  - [ ] Verificar la integridad matemática de la secuencia histórica.
  - [ ] Modificar un registro histórico de prueba y comprobar que la auditoría detecta la alteración.
  - [ ] Registrar una corrección autorizada como nuevo evento vinculado.
  - [ ] Comprobar que la secuencia histórica conserva todos los eventos originales.
  - [ ] Intentar eliminar registros mediante una cuenta sin privilegios y verificar su bloqueo.
- **Estado:** Pendiente

- **Avance C3.010-C3.012:** AUD-NG-087, AUD-NG-088 y AUD-NG-089 completadas con cadena SHA-256 global, checkpoint confiable, esquema v2 y correcciones autorizadas/serializadas.
- **Pendiente:** AUD-NG-090 conserva la prueba real entre proyectos Apps Script aislados. Las pruebas HMAC/anti-replay interservicio quedan supersedidas por NDASC §17.8; no se implementan secretos ni tokens interservicio.
- **Estado:** Pendiente por AUD-NG-090 (validación real de despliegues).

---

<!-- ID: TASK-050 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-17.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-050] TAREAS DERIVADAS DE AUDITORÍA — TASK-050 / F24-Task01 (2026-11-04)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- [P0] [Catálogo de Informes - Catálogo Centralizado de Informes Institucionales con Permisos por Perfil]
- Incorporar los informes analíticos académicos requeridos para Dirección y Coordinación con metadatos explícitos: dimensiones, filtros obligatorios, fuente, periodicidad, formato, alcance y roles autorizados.
- Mantener una definición única de cada informe entre user-service y academic-service; no declarar un informe disponible si carece de generador funcional o de permisos consistentes.
- Definir REP-ACAD-01 y REP-ACAD-02 con generadores y contratos específicos, evitando que REP-ACAD-02 caiga silenciosamente en una rama genérica de categoría académica.
- Alinear el catálogo visible con la funcionalidad real y los parámetros aceptados por cada endpoint.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), control de permisos existente y servicios de generación actuales.
- **Capacidades Relacionadas:** F24-001, F24-002, F24-010.
- **Problema Detectado:**
  Los informes institucionales están implementados mediante funciones independientes. No existe un catálogo centralizado que permita conocer qué informes están disponibles, qué información contienen, qué parámetros aceptan y qué perfiles pueden consultarlos.
- **Requisitos Funcionales:**
  1. Crear un catálogo institucional único que consolide los informes existentes de las áreas académica, financiera, administrativa y operativa.
  2. Registrar para cada informe:
     - Identificador único.
     - Nombre visible.
     - Descripción funcional.
     - Categoría y área responsable.
     - Fuente o servicio de datos.
     - Parámetros y filtros disponibles.
     - Indicadores incluidos.
     - Formatos de exportación admitidos.
     - Perfiles y permisos requeridos.
     - Estado de disponibilidad.
  3. Incorporar los informes existentes, incluidos:
     - Informe financiero y cobranza (`REP-CONT-01`).
     - Rendimiento académico por grado y sección (`REP-ACAD-01`).
     - Informes administrativos de expedientes y movimientos (`getStudentFileAdministrativeReports`).
     - Informe consolidado de asistencia y convivencia (`generateConsolidatedAttendanceAndCoexistenceReport`).
     - Informe de capacidad y ocupación de secciones (`getSectionCapacityAnalyticsReport`).
     - Comparativo financiero multianual (`getComparativeFinancialSummary`).
  4. Permitir que el catálogo se amplíe cuando se incorporen nuevos informes, sin tener que reconstruir la interfaz global.
  5. Diferenciar informes institucionales predeterminados, informes personalizados y aquellos disponibles únicamente para determinados departamentos.
  6. Incorporar búsqueda por nombre, categoría, descripción y área.
  7. Evitar registros duplicados y permitir desactivar informes obsoletos sin eliminar su historial de utilización.
  8. Proporcionar a la interfaz únicamente los informes que el usuario tenga autorización para consultar.
- **Cambios Necesarios:**
  - Incorporar un servicio centralizado de consulta del catálogo (`getInstitutionalReportsCatalog`).
  - Integrar las definiciones de los informes actualmente dispersos.
  - Incorporar metadatos y permisos por informe en matriz central.
  - Adaptar el acceso desde la interfaz global para que utilice el catálogo en lugar de mantener listas independientes.
  - Conservar los servicios de generación existentes y conectarlos mediante sus identificadores y parámetros correspondientes.
- **Comportamiento Esperado:**
  Al ingresar al apartado de informes, cada usuario encontrará un catálogo organizado según sus permisos y responsabilidades. Al seleccionar un informe, la interfaz conocerá qué filtros debe presentar, qué servicio debe consultar y qué formatos están disponibles.
  La incorporación de un nuevo informe no deberá requerir duplicar la lógica de navegación, autorización y presentación.
- **Criterios de Aceptación:**
  - [ ] El catálogo incluye todos los informes existentes identificados en la auditoría.
  - [ ] Los informes aparecen clasificados en las categorías correspondientes.
  - [ ] Cada informe devuelve sus metadatos completos y permisos requeridos.
  - [ ] Los usuarios sin autorización no reciben ni visualizan informes restringidos.
  - [ ] Un acceso directo a un informe no autorizado es rechazado también en el servidor (403 Forbidden).
  - [ ] Desactivar un informe impide nuevas consultas, pero conserva sus registros históricos de utilización.
  - [ ] Agregar un informe nuevo al catálogo permite visualizarlo sin modificar manualmente cada panel.
  - [ ] Los informes existentes siguen generando exactamente los mismos resultados después de integrarse al catálogo.
- **Estado:** [ ] Pendiente

### [AUD-NG-091] Conectar cada identificador del catálogo con su generador, filtros y servicio real
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-091 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** catalogMaster, getInstitutionalReportCatalog, generateInstitutionalReport, reportId, service, filters, supportedFormats, renderReportsCenterUI y triggerReportGeneration.
- **Descripción del Alcance:** Implementar una resolución explícita por identificador de informe. Cada ID debe invocar el generador y fuente de datos declarados en el catálogo, aplicar sus filtros y producir uno de los formatos admitidos. Eliminar el enrutamiento basado únicamente en category y los resultados genéricos de muestra para informes institucionales reales. Rechazar IDs desconocidos o inactivos sin ejecutar un generador alternativo.
- **Criterios de Aceptación:** Cada ID del catálogo produce el informe correspondiente; REP-CONT-02/03/04 no devuelve el contenido de REP-CONT-01; REP-ACAD-02/03/04 no devuelve el contenido de REP-ACAD-01; los informes administrativos, de RRHH, tienda, cafetería y plataforma consultan su fuente correcta; los filtros y formatos declarados se aplican y validan; un ID desconocido/inactivo se rechaza.

### [AUD-NG-092] Implementar el generador académico invocado por el despachador
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-092 (TASK-050 / F24-Task01)
- **Archivos Involucrados:** backend/academic-service/Code.gs; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** doPost, generateInstitutionalReport, getAcademicInstitutionalReportCatalog y reportId.
- **Descripción del Alcance:** Definir e integrar una implementación local de generación académica que corresponda a los informes REP-ACAD-01 a REP-ACAD-04 y a los identificadores académicos/administrativos asignados a este servicio. Mantener la autorización del despachador y evitar referencias a funciones no declaradas.
- **Criterios de Aceptación:** El símbolo invocado por doPost existe en el microservicio; cada ID académico genera el contenido correspondiente; una acción inválida devuelve un error controlado; existen pruebas de integración para los informes académicos sin alterar datos reales.

### [AUD-NG-093] Derivar el rol del catálogo académico exclusivamente de la sesión verificada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-093 (TASK-050 / F24-Task01)
- **Dependencias Expuestas:** validateRolePermission, doPost, getAcademicInstitutionalReportCatalog, requesterRole, authRole, _verifiedRole y rolesPermitidos.
- **Descripción del Alcance:** Eliminar la prioridad de requesterRole y authRole enviados por el cliente. Resolver el rol únicamente desde _verifiedRole asignado después de verificar la sesión firmada. Si no existe un rol verificado, denegar la consulta en lugar de asumir Director.
- **Criterios de Aceptación:** Alterar requesterRole/authRole no cambia el catálogo visible; el rol del resultado coincide con los claims de la sesión; una solicitud sin rol verificado se rechaza; las pruebas cubren intentos de suplantación con roles de mayor privilegio.

### [AUD-NG-094] Alinear los permisos de consulta y generación con los perfiles publicados en el catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-094 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; configuración MatrizPermisosRoles; tests/regression/academic-grading-suite.js
- **Dependencias Expuestas:** ROLE_PERMISSIONS, validateRolePermission, getDynamicPermissionsForRole, MatrizPermisosRoles, getInstitutionalReportCatalog, generateInstitutionalReport y rolesPermitidos.
- **Descripción del Alcance:** Definir de forma trazable qué perfiles pueden consultar el catálogo y generar cada informe. Alinear ROLE_PERMISSIONS y la matriz dinámica con rolesPermitidos; incorporar validación de permisos por reportId también en el generador, sin confiar exclusivamente en que la interfaz o el catálogo oculten opciones.
- **Criterios de Aceptación:** Cada perfil anunciado tiene una concesión verificable y limitada; perfiles no autorizados reciben 403 en consulta y generación directa; un perfil autorizado para un informe no obtiene otros informes por cambiar reportId; la configuración efectiva queda documentada y cubierta por pruebas positivas y negativas.

### [AUD-NG-095] Sustituir las pruebas de presencia textual por pruebas funcionales del catálogo
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-095 (TASK-050 / F24-Task01)
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; js/ui-common.js
- **Dependencias Expuestas:** getInstitutionalReportCatalog, getAcademicInstitutionalReportCatalog, generateInstitutionalReport, validateRolePermission y triggerReportGeneration.
- **Descripción del Alcance:** Incorporar pruebas funcionales aisladas para cada identificador del catálogo, filtrado por rol, categorías, filtros, formatos, servicios de destino, informes inactivos, IDs desconocidos y acceso directo no autorizado. Utilizar datos de prueba aislados y no modificar hojas operativas.
- **Criterios de Aceptación:** La suite verifica resultados propios de cada ID; detecta la suplantación de rol; comprueba 403 para perfiles no autorizados; valida filtros y formatos; detecta despachos a funciones inexistentes; los casos negativos no generan escrituras persistentes.

### [AUD-NG-096] Rectificar de forma aditiva el estado contradictorio de TASK-050
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-096 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Observación
- **Archivos Involucrados:** Pendientes.md; ChangesLogs.txt; Auditoria.txt
- **Dependencias Expuestas:** Encabezado [ ] de TASK-050, campo Estado [ ] Pendiente, criterios de aceptación y registro histórico de ChangesLogs.txt.
- **Descripción del Alcance:** Determinar el estado administrativo de TASK-050 a partir de la verificación funcional y la revisión correspondiente. Documentar la rectificación mediante una anotación aditiva y trazable, sin borrar ni reescribir el registro histórico original. No declarar cumplimiento mientras existan criterios de aceptación no satisfechos.
- **Criterios de Aceptación:** El inventario permite identificar inequívocamente el estado de TASK-050; la rectificación conserva el encabezado y contenido históricos; la decisión se apoya en evidencias y revisión formal; las tareas derivadas permanecen vinculadas a AUD-NG-091 a AUD-NG-096.

### [AUD-NG-098] Eliminar datos ficticios de los resultados institucionales
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-098 (TASK-050 / F24-Task01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; generadores académicos y financieros
- **Dependencias Expuestas:** generateInstitutionalReport, ComprobantesPago, PagosAbonos, CalificacionesEstudiantes, rows y summary.
- **Descripción del Alcance:** Retirar filas, importes, nombres, promedios y porcentajes codificados como datos de muestra de las respuestas productivas. Cuando no existan datos, devolver colección vacía y métricas con semántica explícita de ausencia; los datos demostrativos deberán permanecer aislados del entorno productivo y claramente etiquetados.
- **Criterios de Aceptación:** Una fuente vacía nunca devuelve transacciones o alumnos ficticios; cada total se calcula exclusivamente con registros reales válidos; no aparecen constantes de muestra como resultados institucionales.

### [AUD-NG-100] Implementar búsqueda y filtros visibles en el centro de informes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-100 (TASK-050 / F24-Task01)
- **Archivos Involucrados:** js/ui-common.js; backend/user-service/Code.gs
- **Dependencias Expuestas:** renderReportsCenterUI, sendApiRequest, query, categoria, area y catalogMaster.
- **Descripción del Alcance:** Incorporar controles de búsqueda por nombre/descripción y filtros por categoría/área; transmitir sus valores al endpoint y actualizar las tarjetas sin duplicar definiciones. Incluir el área responsable en la búsqueda textual cuando query sea el criterio usado.
- **Criterios de Aceptación:** La búsqueda encuentra por nombre, descripción, categoría y área; los filtros pueden combinarse; limpiar criterios restaura los resultados autorizados; no se muestran informes fuera de los permisos del usuario.

- Registrar la analítica académica de TAREA-17 como informe propio, con fuente, dimensiones, filtros, formato y roles permitidos. Distinguir distribución de calificaciones, tendencia por parcial, comparativa homogénea y estudiantes en riesgo.
- Verificar que REP-ACAD-01 y REP-ACAD-02 tengan generadores distintos y coherentes con sus definiciones; no enrutar todo informe category=ACADEMICA a un mismo reporte.
- No anunciar formatos/roles/filtros que el generador no implementa.


### Nota de conciliación administrativa C1.417 — AUD-NG-096

