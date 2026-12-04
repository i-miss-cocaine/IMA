  - CA-158: El diagnóstico identifica endpoints faltantes, contratos incompatibles y dependencias que impiden completar operaciones.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-035] Incorporar administración segura de logs y comandos operativos
- **Origen del Hallazgo:** F6-013 / Herramientas de mantenimiento
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Herramientas de mantenimiento)
- **Archivos Involucrados:** Dashboard del desarrollador y módulos de supervisión.
- **Descripción del Alcance:**
  - Consulta y filtrado de logs multi-servicio desde el dashboard central.
  - Marcado de errores como revisados/resueltos conservando historial de auditoría.
  - Purgas y archivos seguros de registros temporales conservando logs protegidos inmutables.
  - Catálogo cerrado de comandos permitidos (diagnóstico, almacenamiento, respaldos, purga de temporales). Prohibida ejecución de cadenas o código libre.
  - Cola de operaciones administrativas asíncronas con cancelación e idempotencia.
  - Permisos específicos por comando.
- **Criterios de Aceptación:**
  - CA-096: El desarrollador consulta y filtra logs desde el dashboard.
  - CA-097: Las acciones de limpieza requieren autorización y confirmación.
  - CA-098: La limpieza no elimina registros de auditoría protegidos.
  - CA-099: Los comandos pertenecen a un catálogo permitido.
  - CA-100: Cada operación registra solicitante, servicio, fecha, resultado y error cuando corresponda.
  - CA-101: Las operaciones pendientes, fallidas y completadas se distinguen.
  - CA-102: Repetir una solicitud no duplica efectos cuando se requiere idempotencia.
  - CA-159: Los comandos administrativos aplican permisos específicos por operación y no se autorizan únicamente por el rol general del usuario.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-036] Implementar respaldos independientes y recuperación por área
- **Origen del Hallazgo:** F6-014 / Continuidad operativa y recuperación de datos
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Respaldos aislados y restauración)
- **Archivos Involucrados:** Todos los microservicios, Google Sheets, Google Drive y dashboard del desarrollador.
- **Descripción del Alcance:**
  A. Respaldos por servicio:
  Generar y programar respaldos aislados por microservicio (Sheets, Drive, configuraciones y metadatos) con checksum de verificación y registro en catálogo central.

  B. Estrategia de almacenamiento:
  Almacenamiento aislado de respaldos, políticas de retención y rotación, detección de copias corruptas o alteradas.

  C. Recuperación:
  Proceso de restauración por área con vista previa de impacto, verificación de integridad referencial, confirmación explícita y simulación en entorno aislado sin afectar otros servicios.

  D. Control de capacidad:
  Supervisión preventiva del volumen de respaldos y políticas de depuración de copias obsoletas.
- **Criterios de Aceptación:**
  - CA-103: Se puede solicitar un respaldo individual por microservicio.
  - CA-104: Los respaldos quedan registrados con identificador, fecha, alcance y resultado.
  - CA-105: Se detectan respaldos incompletos o cuya integridad no puede verificarse.
  - CA-106: Restaurar un servicio no sobrescribe datos de otro.
  - CA-107: Las restauraciones destructivas muestran su alcance y solicitan confirmación.
  - CA-108: Se pueden probar restauraciones sin modificar producción.
  - CA-109: Las restauraciones registran sus resultados y verificaciones.
  - CA-110: Existe una política configurable de retención y rotación.
  - CA-111: Se identifican problemas de capacidad y acumulación cuando existan mediciones fiables.
  - CA-112: El procedimiento de recuperación está documentado y no depende de instrucciones manuales conocidas por una sola persona.
  - CA-160: La restauración conserva las relaciones necesarias entre usuarios, roles, áreas, documentos y datos operativos del servicio recuperado.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-037] Establecer seguridad, aislamiento y gestión centralizada de permisos
- **Origen del Hallazgo:** F6-015 / Seguridad y control de acceso
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Seguridad, identidad única y RBAC/ABAC)
- **Archivos Involucrados:** Todos los microservicios, dashboards, autenticación, registro de servicios y comunicaciones internas.
- **Descripción del Alcance:**
  A. Identidad y roles múltiples:
  Identidad institucional única por persona con asignaciones flexibles de múltiples roles simultáneos por servicio, área, subárea o módulo.

  B. Modelo de autorización:
  Matriz de permisos para todos los perfiles institucionales (Dirección, Secretaría, Contabilidad, Cobros, Facturación, RRHH, Docentes, Estudiantes, Coordinadores, Desarrolladores).

  C. Coordinaciones y áreas personalizables:
  Creación y edición de coordinaciones con alcance acotado de supervisión por área, asignatura, grado o sección.

  D. Seguridad de los servicios:
  Validación obligatoria de autenticación y autorización en el servidor de cada microservicio. Protección contra IDOR, elevación de privilegios y almacenamiento de secretos en el frontend.
- **Criterios de Aceptación:**
  - CA-113: Cada microservicio valida autorizaciones del lado del servidor.
  - CA-114: La autorización en un servicio no se hereda automáticamente por los demás.
  - CA-115: No se puede acceder a documentos o registros ajenos manipulando identificadores.
  - CA-116: Los secretos no se exponen en el frontend ni en logs.
  - CA-117: Los comandos administrativos requieren permisos específicos.
  - CA-118: Los cambios de acceso y las operaciones sensibles quedan auditados.
  - CA-119: Se puede revocar el acceso a un servicio sin invalidar innecesariamente accesos independientes.
  - CA-120: Las pruebas de seguridad incluyen intentos de acceso no autorizado desde el navegador y mediante solicitudes directas al backend.
  - CA-161: Un usuario puede tener varios roles sin duplicar su identidad institucional.
  - CA-162: Los permisos se pueden asignar y revocar por área, subárea, servicio, módulo y operación.
  - CA-163: Las coordinaciones pueden relacionarse con asignaturas, docentes supervisados y responsables autorizados.
  - CA-164: Los cambios de roles y responsabilidades no conceden privilegios implícitos en áreas ajenas.
  - CA-165: La autorización se comprueba en cada operación protegida y no depende únicamente del rol seleccionado visualmente en el dashboard.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-038] Implementar despliegues versionados, migraciones y reversión controlada
- **Origen del Hallazgo:** F6-016 / Mantenimiento y evolución del sistema
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Versionado y reversión)
- **Archivos Involucrados:** Todos los microservicios, plantillas de código y dashboard del desarrollador.
- **Descripción del Alcance:**
  - Versionado explícito de código, esquemas y configuraciones por microservicio.
  - Registro de cambios (changelog) y contratos de compatibilidad.
  - Verificación de dependencias y pruebas automáticas post-despliegue.
  - Migraciones de datos idempotentes y no destructivas.
  - Procedimiento de reversión (rollback) probado para código, esquemas y datos.
  - Auditoría de impacto previa a cada despliegue.
- **Criterios de Aceptación:**
  - CA-121: Cada servicio identifica su versión de código y esquema.
  - CA-122: Un despliegue fallido no se registra como satisfactorio.
  - CA-123: Las migraciones validan su alcance antes de modificar datos.
  - CA-124: Repetir una migración no duplica registros ni estructuras.
  - CA-125: Las actualizaciones de una instancia no alteran otras.
  - CA-126: Se identifica la versión activa cuando ocurre un error.
  - CA-127: Existe un procedimiento probado para recuperar el servicio después de una actualización fallida.
  - CA-128: Las actualizaciones conservan permisos y relaciones existentes.
  - CA-166: Cada actualización incluye una auditoría de impacto sobre funciones, variables, endpoints, dashboards y dependencias.
  - CA-167: Las migraciones preservan las asignaciones de roles, las relaciones académicas y las referencias entre servicios.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-039] Centralizar la configuración y las dependencias sin centralizar todos los datos
- **Origen del Hallazgo:** F6-017 / Configuración e interoperabilidad
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Configuración e interoperabilidad)
- **Archivos Involucrados:** Registro de servicios, microservicio del desarrollador, autenticación, dashboards y servicios operativos.
- **Descripción del Alcance:**
  - Registro centralizado de configuraciones, endpoints y referencias de almacenamiento.
  - Descentralización de los datos operativos en sus respectivos microservicios.
  - Modificación de URLs y parámetros mediante configuración sin editar código.
  - Versionado de cambios de configuración y retiro controlado de servicios descontinuados.
  - Catálogo central de contratos API y detección de llamadas obsoletas.
- **Criterios de Aceptación:**
  - CA-129: Cada servicio tiene configuración registrada y verificable.
  - CA-130: Las dependencias se consultan desde el dashboard.
  - CA-131: Las configuraciones incompletas se detectan antes de activar una instancia.
  - CA-132: Los cambios de configuración quedan registrados y auditables.
  - CA-133: La retirada de un servicio no deja referencias activas sin identificar.
  - CA-134: Los dashboards distinguen entre indisponibilidad y ausencia de datos.
  - CA-135: Se identifican las funciones disponibles cuando falla una dependencia.
  - CA-168: Los endpoints y sus contratos pueden consultarse en un registro central actualizado.
  - CA-169: Los cambios de roles, áreas y coordinaciones se reflejan en los servicios autorizados sin exigir modificaciones manuales dispersas en los dashboards.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-040] Validar el rendimiento, la capacidad y la recuperación de la arquitectura completa
- **Origen del Hallazgo:** F6-018 / Pruebas de integración y escalabilidad
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Pruebas de carga e integración)
- **Archivos Involucrados:** Todos los microservicios, dashboards, Google Apps Script, Google Sheets y Google Drive.
- **Descripción del Alcance:**
  - Pruebas integrales multi-servicio que evalúen carga, concurrencia, resiliencia y tolerancia a fallos.
  - Verificación de idempotencia ante reintentos de red.
  - Medición de latencia, tiempos de ejecución y cuotas GAS.
  - Verificación end-to-end de usuarios con múltiples roles y permisos contextuales.
  - Confirmación de que las funciones de los dashboards continúan operando correctamente tras las migraciones.
- **Criterios de Aceptación:**
  - CA-136: Se incorpora una nueva instancia académica sin modificar las existentes.
  - CA-137: La interrupción de un servicio no bloquea automáticamente operaciones independientes.
  - CA-138: Los fallos de comunicación y almacenamiento quedan registrados y pueden diagnosticarse.
  - CA-139: Los reintentos no generan duplicados en las operaciones que requieren idempotencia.
  - CA-140: Se verifica la integridad de datos y documentos antes y después de una recuperación.
  - CA-141: Las métricas de rendimiento provienen de pruebas reproducibles.
  - CA-142: Se identifican los límites operativos conocidos antes de que provoquen fallos recurrentes, cuando existen datos suficientes.
  - CA-143: Las funciones existentes se verifican después de la migración.
  - CA-144: No se considera completada la fase mientras existan errores críticos de integridad, seguridad o recuperación sin resolver.
  - CA-170: Las pruebas verifican que un usuario puede ejercer varios roles autorizados desde una identidad institucional única.
  - CA-171: Las pruebas verifican que cada rol conserva sus permisos específicos y no hereda privilegios indebidos.
  - CA-172: Los flujos que involucran varios servicios y dashboards mantienen la comunicación, las relaciones de datos y los permisos.
  - CA-173: Los cambios de configuración, despliegue o asignación de responsabilidades no dejan funciones existentes inaccesibles.
- **Estado:** [X] Completado


===============================================================================
FASE 7. PLANIFICACIÓN ACADÉMICA, HORARIOS Y RECURSOS
===============================================================================

### [X] [TAREA-F7-IMP-01] Ampliar la validación integral de horarios y asignaciones
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-01 (P1 · Fortalecimiento de Validaciones)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación funcional y fortalecimiento de validaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `checkScheduleConflict`, `createClassSchedule`, `getTeacherTeachingLoad`, `HorariosClase`, `CalendarioAcademico`, `HorariosLaborales`, `SedesAulas`
- **Descripción del Alcance:**
  Consolidar las reglas de validación aplicables a las asignaciones académicas, considerando las relaciones entre horarios, disponibilidad, períodos académicos, evaluaciones, recursos y reglas institucionales antes de crear, modificar, importar o publicar una asignación.

  Requisitos Funcionales:
  1. Consolidar las reglas de validación aplicables a las asignaciones académicas, sin duplicar innecesariamente las comprobaciones existentes.
  2. Evaluar las restricciones pertinentes antes de crear, modificar, importar o publicar una asignación.
  3. Distinguir entre:
     - Conflictos que impiden guardar o publicar.
     - Advertencias que permiten continuar con autorización.
     - Preferencias de planificación que pueden incumplirse sin invalidar la operación.
     - Errores de configuración que impiden evaluar correctamente una asignación.
  4. Detectar superposiciones horarias exactas y parciales.
  5. Considerar las fechas efectivas de las actividades, las excepciones del calendario y los períodos académicos aplicables.
  6. Validar la disponibilidad del docente, el aula y los recursos requeridos.
  7. Comprobar las restricciones de las secciones y los grupos involucrados.
  8. Identificar incompatibilidades entre clases, evaluaciones y otras actividades cuando compartan participantes o recursos exclusivos.
  9. Ejecutar las validaciones sobre el estado actualizado de los datos, no exclusivamente sobre información previamente cargada en la interfaz.
  10. Devolver resultados estructurados que permitan identificar las asignaciones afectadas y la regla incumplida.
  11. Evitar que la creación o modificación de un horario deje el sistema en un estado inconsistente si una validación o escritura falla.
  12. Conservar las excepciones legítimas que estén expresamente configuradas, sin convertir todas las coincidencias horarias en errores.
- **Criterios de Aceptación:**
  - CA-F7-01: Una asignación incompatible con una restricción obligatoria no puede confirmarse.
  - CA-F7-02: Una coincidencia permitida por una excepción explícita se acepta y conserva la justificación correspondiente.
  - CA-F7-03: Los intervalos parcialmente superpuestos se detectan correctamente.
  - CA-F7-04: Los intervalos consecutivos que no se superponen se aceptan, salvo que exista otra restricción aplicable.
  - CA-F7-05: Las modificaciones se validan considerando tanto el horario anterior como el nuevo, sin generar conflictos artificiales con el registro que se está actualizando.
  - CA-F7-06: Los errores identifican el recurso, docente, grupo o actividad implicados.
  - CA-F7-07: Una operación fallida no deja asignaciones parcialmente actualizadas.
