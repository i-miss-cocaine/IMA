  Requisitos Funcionales:
  1. Pruebas de inicio de sesión, navegación, dashboards, roles configurables y ámbitos.
  2. Pruebas de seguridad (denegación de acceso no autorizado, IDOR, revocaciones).
  3. Pruebas de flujos académicos (docentes, jornalizaciones, sílabos, eventos, horarios, tareas).
  4. Pruebas de carga de scripts, CSS, módulos dinámicos y endpoints backend.
- **Criterios de Aceptación:**
  - CA-MOD-110: La suite de regresión ejecuta el 100% de las pruebas con resultado PASS sin degradación de funciones.
  - CA-MOD-111: Los bloqueos de seguridad y restricciones de ámbito son confirmados por las pruebas.
- **Estado:** [X] Completado

---

### [X] [F8-Task05] Ejecutar la reorganización mediante etapas verificables
- **ID Anterior:** `[TAREA-MOD-07]`
- **Origen del Hallazgo:** Anexo de Tareas: Regresión / Tarea MOD-07 (P1 · Ejecución por Etapas)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Control de migración segura)
- **Archivos Involucrados:**
  - `docs/architecture/staged-migration-procedure.md`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Control de versiones, línea base, procedimiento de reversión
- **Descripción del Alcance:**
  Ejecutar la reestructuración del proyecto por fases verificables (Línea base -> Mapa dependencias -> Estructura carpetas -> Módulos compartidos -> Rutas -> Pruebas de regresión) con plan de rollback probado.

  Requisitos Funcionales:
  1. Establecer línea base antes de modificar archivos.
  2. Separar cambios puramente estructurales de cambios funcionales.
  3. Validar cada etapa con pruebas de regresión antes de avanzar a la siguiente.
  4. Mantener procedimiento probado de reversión en caso de fallos.
- **Criterios de Aceptación:**
  - CA-MOD-112: Cada etapa de reorganización se ejecuta y verifica de forma aislada sin romper la aplicación.
  - CA-MOD-113: Existe trazabilidad completa y procedimiento de reversión validado.
- **Estado:** [X] Completado

---

## TAREAS DE ALTA PRIORIDAD (P1 - ARQUITECTURA BASE Y SPREADSHEETS POR ROL)

---

### [X] [F8-Task06] Implementar el seguimiento preventivo de las cuotas y la disponibilidad de almacenamiento en Google Drive
- **ID Anterior:** `[TAREA-F8-MANT-01]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-MANT-01 (P1 · Supervisión de Almacenamiento Drive)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Mantenimiento preventivo y observabilidad)
- **Archivos Involucrados:**
  - `backend/task-service/Code.gs`
  - Componentes de administración, configuración y supervisión
- **Dependencias Expuestas:** Carga de archivos, almacenamiento de materiales, entregas estudiantiles y servicios de supervisión
- **Descripción del Alcance:**
  Verificar periódicamente las cuotas de almacenamiento de Google Drive utilizadas por el aula virtual para materiales, entregas y versiones, detectando riesgos de capacidad antes de que impidan la entrega de trabajos o publicación de contenidos.

  Requisitos Funcionales:
  1. Identificar las ubicaciones y carpetas de Google Drive utilizadas por el servicio para materiales, tareas, entregas y versiones.
  2. Implementar un mecanismo de supervisión periódica que consulte capacidad total, espacio utilizado, espacio disponible y tendencia.
  3. Establecer umbrales configurables de advertencia (e.g. 80%, 90%, 95%) y generar alertas administrativas.
  4. En cargas fragmentadas o fallos por cuota, no confirmar entregas cuyos archivos no se hayan almacenado correctamente.
  5. Evitar archivos huérganos y mostrar mensajes explicativos sin eliminar archivos académicos válidos automáticamente.
  6. Registrar eventos de supervisión distinguiendo entre estado normal, advertencia, riesgo elevado y error confirmado.
- **Criterios de Aceptación:**
  - CA-F8-010: Se identifican y monitorean las ubicaciones de almacenamiento utilizadas por el aula virtual.
  - CA-F8-011: La simulación de cuota cercana al límite genera alertas preventivas para administradores.
  - CA-F8-012: Las cargas fallidas por espacio no se confirman como entregas registradas exitosamente.
- **Estado:** [X] Completado

---

### [X] [F8-Task07] Crear una arquitectura de dashboards dinámicos para roles configurables
- **ID Anterior:** `[TAREA-AD-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-01 (P1 · Arquitectura de Dashboards)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Arquitectura base de interfaz adaptable)
- **Archivos Involucrados:**
  - `app/html/dashboards/dynamic-dashboard.html`
  - `js/ui-common.js`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Autenticación, asignación de roles, contratos de integración y RBAC
- **Descripción del Alcance:**
  Permitir incorporar nuevos roles institucionales y asignarles funciones dinámicas adaptadas a sus responsabilidades, permisos y ámbito académico asignado sin desarrollar páginas HTML independientes para cada cargo.

  Requisitos Funcionales:
  1. Crear una interfaz HTML dedicada a dashboards dinámicos separada de páginas estáticas.
  2. Implementar una estructura reutilizable que construya la interfaz según la configuración del rol y permisos efectivos.
  3. Permitir configurar nuevos roles desde herramientas administrativas asignando nombre, descripción, área, capacidades y ámbitos.
  4. Soportar múltiples roles o responsabilidades simultáneas por usuario y ámbitos variables por asignación individual.
  5. Permitir desactivar roles conservando el historial institucional.
  6. Definir comportamiento controlado para roles sin módulos asignados o incompletos sin depender de nombres de roles en código.
- **Criterios de Aceptación:**
  - CA-AD-101: Se puede crear un rol nuevo desde la interfaz administrativa autorizada.
  - CA-AD-102: El dashboard presenta únicamente los módulos correspondientes a la configuración efectiva del usuario.
  - CA-AD-103: Los roles desconocidos o sin permisos no obtienen acceso por defecto.
- **Estado:** [X] Completado

---

### [X] [F8-Task08] Implementar un catálogo central de responsabilidades, capacidades y módulos
- **ID Anterior:** `[TAREA-AD-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-02 (P1 · Catálogo de Responsabilidades)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Catálogo de capacidades reutilizables)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** Permisos RBAC, módulos institucionales, control de acceso
- **Descripción del Alcance:**
  Construir roles a partir de responsabilidades reutilizables compuestas por capacidades granulares (Consultar, Crear, Editar, Eliminar, Aprobar, Asignar, Exportar, Administrar).

  Requisitos Funcionales:
  1. Definir un catálogo central de módulos y capacidades representando las funciones reales disponibles.
  2. Agrupar capacidades en responsabilidades institucionales (Coordinación, Planificación, Gestión de Docentes, Supervisión, Horarios, etc.).
  3. Asignar responsabilidades a roles y roles a usuarios especificando ámbito de actuación.
  4. Diferenciar operaciones explícitas (Consultar, Crear, Editar, Eliminar, Aprobar, Asignar, Exportar, Administrar).
  5. Registrar auditoría de creación y modificación de roles y mantener referencias históricas al desactivar responsabilidades.
- **Criterios de Aceptación:**
  - CA-AD-104: Una misma capacidad se reutiliza en diferentes roles con permisos y ámbitos independientes.
  - CA-AD-105: Retirar permisos de una responsabilidad no elimina funciones compartidas por otros roles.
  - CA-AD-106: Las asignaciones de roles y responsabilidades registran trazabilidad completa.
- **Estado:** [X] Completado

---

### [X] [F8-Task09] Implementar la gestión del ámbito de actuación de los roles
- **ID Anterior:** `[TAREA-AD-03]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-03 (P1 · Ámbito de Actuación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Aislamiento contextual de datos)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Unidades académicas, departamentos, grados, secciones y validación de contexto
- **Descripción del Alcance:**
  Asignar ámbitos específicos de actuación (nivel educativo, departamento, carrera, asignatura, grado, sección o período) a cada responsabilidad de usuario, verificando el ámbito en lectura y escritura.

  Requisitos Funcionales:
  1. Permitir asignar un ámbito específico (Prebásica, Básica, Media, Departamentos, Carreras, Asignaturas, Secciones) a cada responsabilidad.
  2. Soportar coordinaciones por departamento o por carrera de bachillerato.
  3. Validar el ámbito tanto en consultas frontend/backend como en operaciones de mutación.
  4. Impedir la inferencia de permisos adicionales fuera del alcance explícito configurado.
- **Criterios de Aceptación:**
  - CA-AD-107: Los filtros, listas y búsquedas respetan estrictamente los ámbitos asignados al usuario.
  - CA-AD-108: Intentos de consultar o modificar registros fuera del ámbito autorizado son rechazados por el backend.
- **Estado:** [X] Completado

---

### [X] [F8-Task10] Desarrollar el dashboard de coordinador académico como implementación de referencia
- **ID Anterior:** `[TAREA-AD-04]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-04 (P1 · Referencia Coordinación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Caso de referencia funcional)
- **Archivos Involucrados:**
  - `dashboard-coordinacion.html`
  - `js/secretary.js` / `js/teacher.js`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Asignaciones docentes, jornalizaciones, sílabos, eventos, horarios y reportes
- **Descripción del Alcance:**
  Construir el dashboard de coordinación académica como primer caso de referencia completo para verificar roles con múltiples responsabilidades, herramientas compartidas y ámbitos variables.

  Requisitos Funcionales:
  1. Panel de resumen académico con indicadores reales de docentes coordinados, jornalizaciones, sílabos, eventos y tareas pendientes.
  2. Supervisión de docentes, cargas académicas y detección de asignaturas sin docente asignado.
  3. Supervisión, observaciones, solicitudes de corrección, aprobación y rechazo de jornalizaciones y sílabos reutilizando flujos existentes.
  4. Supervisión de documentación académica, calendario de eventos, revisión de horarios y generación de reportes de cumplimiento.
- **Criterios de Aceptación:**
  - CA-AD-109: El dashboard se adapta dinámicamente a las responsabilidades y ámbitos configurados para el coordinador.
  - CA-AD-110: Es posible crear coordinadores por nivel, departamento o carrera sin duplicar código.
  - CA-AD-111: Todas las aprobaciones y revisiones conservan trazabilidad institucional.
- **Estado:** [X] Completado

---

### [X] [F8-Task11] Integrar los dashboards dinámicos con los módulos y servicios existentes
- **ID Anterior:** `[TAREA-AD-05]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-05 (P1 · Integración de Módulos)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Reutilización de servicios)
- **Archivos Involucrados:**
  - `js/api.js`
  - `js/config.js`
  - Backend microservices (`USER`, `ACADEMIC`, `TASK`, `EXAM`, `ACCOUNTING`)
- **Dependencias Expuestas:** Descubrimiento de servicios, contratos API, adaptadores frontend
- **Descripción del Alcance:**
  Conectar los dashboards dinámicos con la lógica y servicios backend existentes mediante adaptadores y contratos de integración estables sin duplicar funciones ni fuentes de datos.

  Requisitos Funcionales:
  1. Inventariar funciones existentes y crear adaptadores de interfaz para invocar operaciones mediante contratos vigentes.
  2. Definir un contrato de integración por módulo (ID estable, capacidades, servicio responsable, operaciones, parámetros, permisos).
  3. Garantizar que fallos en un módulo opcional no bloqueen la carga del resto del dashboard.
  4. Registrar errores de integración con contexto técnico para diagnóstico.
- **Criterios de Aceptación:**
  - CA-AD-112: Los módulos dinámicos reutilizan las operaciones backend existentes sin fuentes de datos duplicadas.
  - CA-AD-113: Los errores en módulos individuales son aislados sin impedir la navegación en otros componentes.
- **Estado:** [X] Completado

---

### [X] [F8-Task12] Crear una interfaz administrativa para configurar los dashboards y las responsabilidades
- **ID Anterior:** `[TAREA-AD-07]`
- **Origen del Hallazgo:** Anexo de Tareas: Seguridad y roles / Tarea AD-07 (P1 · Consola Administrativa de Roles)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Administración de roles)
- **Archivos Involucrados:**
  - `dashboard-direccion.html` / `dashboard-secretaria.html`
  - `js/secretary.js`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Gestión de usuarios, catálogo de capacidades, vista previa de interfaz
- **Descripción del Alcance:**
  Proporcionar una interfaz administrativa para crear, editar, consultar, activar y desactivar roles, asociar responsabilidades y capacidades, y previsualizar dashboards.

  Requisitos Funcionales:
  1. Consola visual para crear, editar y desactivar roles asociando responsabilidades y ámbitos.
  2. Permitir previsualizar el dashboard resultante sin conceder permisos reales ni exponer datos.
  3. Impedir la eliminación física de configuraciones requeridas por registros históricos.
  4. Disponer de mecanismo de recuperación a la última configuración válida ante errores de rol.
- **Criterios de Aceptación:**
  - CA-AD-116: Administradores autorizados pueden configurar nuevos roles sin modificar archivos HTML fuente.
  - CA-AD-117: Las configuraciones inválidas son rechazadas en el servidor antes de guardarse como activas.
- **Estado:** [X] Completado

---

### [X] [F8-Task13] Definir y aplicar una estructura modular de carpetas
- **ID Anterior:** `[TAREA-MOD-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-02 (P1 · Estructura Modular)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Organización de código)
- **Archivos Involucrados:**
  - `docs/architecture/folder-structure.md`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Procesos de despliegue, clasp, servidores locales, rutas de importación
- **Descripción del Alcance:**
  Organizar el repositorio en una estructura modular limpia (`app/html`, `app/js`, `app/css`, `app/assets`, `backend/`, `tests/`, `docs/`) conservando `index.htm` en la raíz.

  Requisitos Funcionales:
  1. Mantener `index.htm` en la raíz conservando su comportamiento.
  2. Separar HTMLs de páginas/componentes, scripts JS, CSS, motores y recursos estáticos en la carpeta `app/`.
  3. Garantizar que la herramienta de despliegue (e.g. clasp para Google Apps Script) reconozca la estructura.
  4. Prevenir la exposición de archivos sensibles o credenciales en carpetas públicas.
- **Criterios de Aceptación:**
  - CA-MOD-103: Los archivos se agrupan por función y responsabilidad dentro de `app/` y `backend/`.
  - CA-MOD-104: `index.htm` permanece en la raíz y la plataforma carga correctamente todos sus recursos.

> **Nota de Arquitectura:** Las estructuras que están en el anexo A (carpetas del repositorio) y en el anexo B (hojas y spreadsheets por rol) son ejemplos de una estructura recomendable, y no una estructura obligatoria.
- **Estado:** [X] Completado

---

### [X] [F8-Task14] Modularizar los archivos grandes sin eliminar ni duplicar funciones
- **ID Anterior:** `[TAREA-MOD-03]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-03 (P1 · Descomposición de Archivos Monolíticos)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Descomposición de código)
- **Archivos Involucrados:**
