| CA-099 comandos en catálogo permitido | Cumple | allowlist cerrada. |
| CA-100 registra solicitante/servicio/fecha/resultado/error | No cumple | respuesta efímera, sin persistencia y actor del payload. |
| CA-101 distingue pendientes/fallidas/completadas | No cumple | no hay cola ni estados. |
| CA-102 repetición no duplica efectos | No cumple | no hay clave/resultado idempotente en comandos. |
| CA-159 permisos específicos por comando | No cumple | solo permiso general de rol. |
- **Origen del Hallazgo:** F6-013 / Herramientas de mantenimiento
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-036 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-011.md ; completadas.md -->
### [ ] [TAREA-F6-036] Implementar respaldos independientes y recuperación por área
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-103 backup individual por microservicio | No cumple | sin serviceId/areaId ni handlers por servicio. |
| CA-104 ID/fecha/alcance/resultado | Parcial | Drive aporta ID/fecha/nombre; no catálogo con alcance/resultado. |
| CA-105 detectar copia incompleta/corrupta | Parcial | estructura/hojas esenciales; checksum bypass y enlaces rotos no invalidan. |
| CA-106 restore aislado | No cumple | target global sin aislamiento. |
| CA-107 preview y confirmación | Parcial | preview separado y payload de confirmación incompatible. |
| CA-108 simulación sin producción | No cumple | solo conteo de filas; no entorno de prueba. |
| CA-109 registrar resultado/verificaciones | Parcial | logs sin catálogo ni reconciliación integrada. |
| CA-110 retención/rotación | No cumple | sin política ni triggers. |
| CA-111 capacidad/acumulación | No cumple | no hay medición específica. |
| CA-112 procedimiento documentado | No cumple | no se encontró runbook reproducible. |
| CA-160 conservar relaciones de usuarios/roles/áreas/documentos | No cumple | reconciliación limitada a dos hojas y no bloqueante. |
- **Origen del Hallazgo:** F6-014 / Continuidad operativa y recuperación de datos
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-037 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-037] Establecer seguridad, aislamiento y gestión centralizada de permisos
- **Origen del Hallazgo:** F6-015 / Seguridad y control de acceso
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-038 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-038] Implementar despliegues versionados, migraciones y reversión controlada
- **Origen del Hallazgo:** F6-016 / Mantenimiento y evolución del sistema
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-039 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-039] Centralizar la configuración y las dependencias sin centralizar todos los datos
- **Origen del Hallazgo:** F6-017 / Configuración e interoperabilidad
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-040 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-040] Validar el rendimiento, la capacidad y la recuperación de la arquitectura completa
- **Origen del Hallazgo:** F6-018 / Pruebas de integración y escalabilidad
- **Prioridad:** P1
- **Estado:** Pendiente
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

===============================================================================
FASE 7. PLANIFICACIÓN ACADÉMICA, HORARIOS Y RECURSOS

---

<!-- ID: TAREA-F7-IMP-08 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-08] Ampliar las excepciones del calendario y la gestión de sesiones
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-08 (P1 · Excepciones del Calendario)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Ampliación funcional del calendario académico)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `CalendarioAcademico`, `getAcademicCalendar`, `createCalendarEvent`, `HorariosClase`
- **Descripción del Alcance:**
  Implementar el control de excepciones para sesiones individuales dentro de series de horarios recurrentes, permitiendo cancelaciones o reprogramaciones puntuales sin alterar la serie completa ni duplicar eventos en el calendario.

  Requisitos Funcionales:
  1. Diferenciar eventos institucionales, eventos académicos, sesiones de clase y excepciones de una sesión.
  2. Permitir cancelar o reprogramar una sesión sin alterar las demás sesiones recurrentes.
  3. Permitir modificar una serie completa cuando el usuario lo seleccione expresamente.
  4. Identificar las sesiones afectadas por vacaciones, suspensiones y cambios del calendario.
  5. Diferenciar un día no lectivo de un día en el que una actividad concreta ha sido cancelada.
  6. Registrar las reprogramaciones y mantener la referencia a la sesión original.
  7. Evitar duplicaciones al recalcular las sesiones recurrentes.
  8. Permitir consultar las sesiones originales y sus excepciones.
  9. Actualizar la disponibilidad de aulas y docentes cuando se cancele o reprograma una sesión.
  10. Conservar los registros de asistencia y evaluación asociados a sesiones pasadas.
- **Criterios de Aceptación:**
  - CA-F7-51: Cambiar una sesión individual no altera las demás sesiones recurrentes.
