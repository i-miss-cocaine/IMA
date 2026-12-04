- **Acción ejecutable:** definir un contrato único de configuración por clave, ámbito, institución, departamento y usuario; implementar resolución por capas, herencia, overrides permitidos y detección de conflictos; validar actor y ámbito en servidor; impedir que una configuración de menor alcance sobrescriba una de mayor alcance; proporcionar valores predeterminados seguros y explicar el origen efectivo de cada valor.
- **Archivos/módulos:** `backend/user-service/Code.gs` (`saveSystemConfiguration`, `getSharedConfigurationsCatalog`); `backend/developer-service/Code.gs` (`getCentralConfigAndContractCatalog`, `validateServiceConfigDependencies`); `ConfiguracionSistema`, nueva estructura de ámbitos/departamentos y consumidores de configuración.
- **Dependencias/riesgos:** jerarquía institucional y departamental canónica, RBAC/ABAC y contratos entre servicios; riesgo de fuga de configuración entre departamentos o escalamiento de privilegios.
- **Alcance:** resolución y persistencia de ámbitos; no permitir que el cliente determine su rol, institución o departamento mediante valores arbitrarios del payload.
- **Criterios de aceptación:** las cuatro capas se resuelven con precedencia documentada; claves admiten ámbitos explícitos; cada override registra actor/ámbito/versión; acceso se verifica server-side; conflictos se rechazan o resuelven con política determinista; pruebas cubren herencia, ausencia de valor, conflicto, aislamiento entre departamentos y usuario no autorizado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** commits de implementación y corrección en la rama autorizada, con HEAD de código/pruebas `5d53e4d69212898fc7b201cafc92e5889aab188f`. Hierarchical Configuration Contract PASS, GitHub Actions run `44019419989` (Node.js 24.22.2); sintaxis USER/DEVELOPER/contrato PASS y ejecución del contrato PASS. Verificaciones locales aisladas sobre funciones recuperadas del código: 8/8 PASS.
- **Cierre técnico:** precedencia GLOBAL → INSTITUCIONAL → DEPARTAMENTAL → PERSONAL; políticas y ámbitos permitidos; contexto institucional/departmental validado server-side; valores departamentales decodificados con su esquema; lectura sensible autorizada por ámbito efectivo y capas no autorizadas redactadas; políticas inválidas y conflictos rechazados; tipo de override consistente con la clave base; versiones monotónicas por ámbito, reset versionado y reactivación sin duplicar filas; migración de esquema legacy preservadora e idempotente; bloqueo de escrituras concurrentes y verificación real de acceso Spreadsheet/Drive en el contrato DEVELOPER.
- **CI transversal:** Department Scope Contract conserva un fallo ajeno en `Run Phase 22 document management suite contract` (run `44019171555`); los pasos previos del workflow pasan. El mismo paso fallaba antes de esta implementación (run `44012050276`); no se modificó Phase 22.
- **Beta:** BETA-FUNC-115 pendiente para comprobar USER/DEVELOPER desplegados, Sheets/Drive reales, aislamiento multiinstitución/departamental, herencia, excepciones, permisos y concurrencia.

---

<!-- ID: F29-TASK17 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK17] Migrar roles y permisos con aislamiento y privacidad verificables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-09/F29-21; secciones C.9/C.21 y H.
- **Severidad:** Crítica / P0. **Objetivo:** trasladar cuentas y asignaciones de acceso sin conceder privilegios por defecto ni exponer datos entre instituciones/departamentos.
- **Acción ejecutable:** mapear roles legados a roles canónicos; validar relaciones de usuario, institución, departamento, familia y asignación docente; migrar permisos mínimos; suspender cuentas ambiguas hasta revisión; auditar accesos y revocar privilegios obsoletos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `ROLE_PERMISSIONS`, `Usuarios`, servicios Academic/Accounting y `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F29-Task05/13, AUD-NG-001, AUD-NG-002, AUD-NG-036, AUD-NG-105/106/108/128/130/136/158; riesgo de escalamiento, IDOR y acceso cruzado.
- **Alcance:** migración de identidad/roles/relaciones; no confiar en rol del origen sin equivalencia revisada ni en userId/departamento del cliente.
- **Criterios de aceptación:** mapa de roles aprobado; permisos mínimos; relaciones contextuales verificadas; cuentas ambiguas bloqueadas; tokens/credenciales no se migran en claro; pruebas multiinstitución, familia, docente, usuario suspendido y privilegios heredados.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz H indica que usuarios/perfiles están parcialmente migrados y falta activación segura y verificación integral de permisos.

---

<!-- ID: F34-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK02] Crear bandeja de salida departamental y acuses de entrega/lectura
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F34-02 y CAR-F34-02; PT-F34-05 no aprobado.
- **Severidad:** Crítica / P0. **Objetivo:** rastrear documentos enviados por Secretaría/Dirección y distinguir solicitud de envío, entrega, apertura y recepción formal.
- **Acción ejecutable:** crear `EntregasDocumentales` y `getDepartmentalOutbox` con documento, destinatario, emisor, departamento, canal, fecha, estado, acuse, hash y correlación; registrar entrega/apertura solo con evidencia verificable.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `DocumentosEscolaresEmitidos`, `EntregasDocumentales`, bandejas de Secretaría/Dirección y notificaciones.
- **Dependencias/riesgos:** TASK-221/TASK-318 (bandejas), TASK-227 (eventos workflow), TASK-316 (canales); riesgo de afirmar lectura por simple apertura de enlace o exponer documentos a destinatarios equivocados.
- **Alcance:** bandeja de salida y acuses; no confundir entrega técnica con lectura humana ni con aceptación legal.
- **Criterios de aceptación:** estados diferenciados; destinatario/actor verificados; acuse con timestamp y hash del documento exacto; reintentos idempotentes; revocación/expiración de enlaces; filtros por departamento y documento; pruebas de entrega fallida, apertura, destinatario incorrecto y duplicados.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** commits 0bfb106, 00e924f y 5a72049; contrato Node y sintaxis Apps Script/JS PASS en Department Scope run 43729081735; Task-Service Security 43729081760 e Identity Mapping 43729081762 SUCCESS. BETA-FUNC-101 pendiente de Drive/Sheets desplegados.
- **Cierre técnico:** EntregasDocumentales y getDepartmentalOutbox con scope institucional/departamental, hash/version del documento emitido, destinatario contrastado, notificación de plataforma, apertura autenticada, acuse explícito, reintento idempotente y revocación/expiración. La notificación aceptada por la plataforma no se presenta como lectura ni recepción.
- **Límites/dependencias:** canal actual PLATAFORMA; correo queda para TASK-316. Integración con bandejas unificadas/eventos/UI pendiente de TASK-221/TASK-318, TASK-227 y F34-Task08. FechaApertura registra apertura autenticada del flujo, no prueba lectura humana del PDF.

---

<!-- ID: F39-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK01] Crear inventario documental legado y clasificación por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** 3.1 y CAR-F39-01; ausencia de inventario físico/digital previo a la migración.
- **Severidad:** Crítica / P0. **Objetivo:** conocer qué documentos existen, dónde están, quién es responsable y cuál es su estado de digitalización.
- **Acción ejecutable:** crear `InventarioDocumentalLegado` con institución/departamento, tipo documental, origen físico/digital, ubicación, propietario, rango temporal, volumen, sensibilidad, estado, responsable y lote; permitir inventario manual y carga asistida.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `backend/user-service/Code.gs`, `InventarioDocumentalLegado`, dashboards de Secretaría/Dirección y `AuditoriaMigraciones`.
- **Dependencias/riesgos:** F29-Task13 (inventario/extracción), F37-Task06 (catálogo destinos), F35-ID-Task02 (ámbitos); riesgo de duplicar inventarios por departamento o incluir archivos sin autorización.
- **Alcance:** catálogo de documentos legados; no mover ni borrar originales durante la fase de inventario.
- **Criterios de aceptación:** identificador estable por documento/lote; departamento/propietario y ubicación registrados; clasificación y sensibilidad; estado inventariado/en revisión/migrado/rechazado; auditoría de cambios; pruebas de duplicados, ubicaciones faltantes y múltiples departamentos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma que no existe una tabla consolidada de documentos tradicionales.

---

<!-- ID: TASK-004 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-004] Crear un catálogo dinámico de roles internos organizativos y administrar sus asignaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha F.1) y Sección H (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Gobernanza institucional, responsabilidades organizativas y separación estricta de permisos vs funciones)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `dashboard-recursos-humanos.html`
  - `AsignacionesAmbitosRoles`
  - Nuevo catálogo lógico `CatalogoRolesInternos`
- **Dependencias Expuestas:** `AsignacionesAmbitosRoles`, `CatalogoDepartamentos`, `AreasCurricularesExtensiones`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  La plataforma permite asignar ámbitos y responsabilidades mediante `assignRoleScope`, pero utiliza valores de `ScopeType` sin un catálogo formal que normalice las responsabilidades organizativas. No existe una interfaz completa para administrar estos roles internos, sus características, departamentos relacionados y vigencias. Esto puede provocar nombres duplicados, responsabilidades inconsistentes y dificultad para conocer qué personas ocupan cada función institucional.
  Requerimientos Funcionales Detallados:
  1. Catálogo administrable de responsabilidades internas:
     - Crear un catálogo formal para registrar: nombre de la responsabilidad, código interno único, descripción, departamento asociado (si aplica), área académica asociada (si aplica), tipo de responsabilidad (administrativa, académica, operativa o de supervisión), vigencia predeterminada, estado (activo o inactivo), responsable principal y posibilidad de suplencia.
     - Permitir crear responsabilidades personalizadas (ej. «Coordinador del Área de Informática», «Encargado de Laboratorio de Ciencias», «Responsable de Pastoral») sin modificar código duro.
     - Permitir editar la descripción y configuración de una responsabilidad sin alterar las asignaciones históricas.
  2. Asignación y ciclo de vida de responsabilidades:
     - Permitir asignar una responsabilidad a uno o varios empleados simultáneamente.
     - Permitir que un empleado ejerza varias responsabilidades institucionales a la vez sin duplicar su expediente laboral.
     - Establecer fechas de inicio y finalización para cada asignación con validación estricta de vigencia.
     - Registrar quién creó, autorizó, modificó o revocó cada asignación inmutablemente.
     - Permitir consultar las responsabilidades vigentes e históricas por empleado, departamento o área académica.
     - Detectar asignaciones incompatibles o duplicadas por errores tipográficos.
     - Permitir designar un suplente temporal con fechas de vigencia acotadas.
     - Permitir desactivar una responsabilidad sin borrar las asignaciones históricas.
  3. Separación obligatoria entre responsabilidad organizativa y permisos de acceso:
     - El catálogo no debe modificar ni sustituir `ROLE_PERMISSIONS`. Una responsabilidad como «Coordinador de Matemáticas» identifica una función institucional; no debe conceder automáticamente acceso administrativo global en la plataforma.
     - Si una responsabilidad necesita permisos específicos, la relación debe configurarse mediante una asociación explícita y verificable con los permisos existentes, limitada exclusivamente al ámbito asignado.
     - La plataforma debe distinguir nítidamente entre: persona con una responsabilidad, persona con autorización para realizar una operación, persona que supervisa una unidad, y persona que sustituye temporalmente a otra.
  4. Interfaz y adaptaciones técnicas:
     - Adaptar `assignRoleScope` para referenciar responsabilidades del catálogo formal en lugar de cadenas libres, conservando compatibilidad con las asignaciones previas.
     - Incorporar consola administrativa en `dashboard-recursos-humanos.html` con filtros por departamento, área, empleado, responsabilidad y vigencia.
- **Criterios de Aceptación:**
  - Se puede crear una responsabilidad nueva desde la interfaz sin alterar el código fuente.
  - El sistema genera o valida un identificador único persistente para cada responsabilidad.
  - No se permiten responsabilidades duplicadas por diferencias de mayúsculas, espacios o acentos normalizados.
  - Se puede asignar la misma responsabilidad a distintas personas cuando la configuración lo permita.
  - Se puede asignar más de una responsabilidad al mismo empleado conservando su expediente único.
  - Las fechas de vigencia se aplican correctamente y una asignación vencida deja de mostrarse como activa.
  - Un suplente temporal solo ejerce facultades durante el período expresamente autorizado.
  - Revocar una responsabilidad no elimina su historial ni destruye evidencias previas.
  - Crear o asignar una responsabilidad no concede permisos administrativos automáticamente en `ROLE_PERMISSIONS`.
  - Todas las operaciones quedan registradas con autor, fecha y justificación.
  - Las asignaciones existentes continúan funcionando tras la incorporación del catálogo.

**Ampliación ciclo 2 — creación de puestos desde roles existentes:**
1. La interfaz permitirá crear y administrar un puesto/responsabilidad institucional seleccionando un rol de acceso ya definido, sin crear roles RBAC nuevos ni modificar `ROLE_PERMISSIONS` automáticamente.
2. El puesto se asociará con departamento/área, persona responsable, vigencia y suplencias cuando corresponda; conservará historial y no duplicará la identidad ni el expediente del empleado.
3. La UI distinguirá rol de acceso, puesto, responsabilidad y servicio. Un puesto no concede privilegios adicionales por su nombre.
4. El rol Desarrollador será técnico y separado de Administrador; no heredará permisos institucionales de Administración.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 808-856; clave TASK-005; asignación única: Dirección -->

---

<!-- ID: TASK-005 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-005] Implementar la asignación institucional de docentes a áreas académicas, independiente de la carga lectiva
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
