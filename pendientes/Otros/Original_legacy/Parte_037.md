---

<!-- ID: TAREA-F6-004 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-004] Reestructurar la arquitectura en microservicios independientes
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-007 (P1 · Reestructuración Arquitectónica)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Arquitectura y escalabilidad de microservicios)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - `js/api.js`
  - `js/auth.js`
  - Dashboards y registros centrales
- **Dependencias Expuestas:** Registro central de servicios, capas de comunicación `fetchApi`, autenticación y configuración
- **Descripción del Alcance:**
  Distribuir las responsabilidades del sistema entre microservicios independientes, reduciendo el acoplamiento entre áreas y permitiendo mantener, desplegar, supervisar y ampliar cada servicio sin reconstruir innecesariamente los demás.

  Requisitos Funcionales:
  1. Establecer arquitectura en la que cada microservicio disponga de proyecto Apps Script propio, ID inmutable, endpoint registrado, Spreadsheet/Drive organizados, diagnóstico y versión identificable.
  2. Separar funciones por responsabilidades funcionales conservando todas las relaciones institucionales.
  3. Centralizar el consumo de APIs desde dashboards mediante `js/api.js`.
  4. Centralizar el descubrimiento de servicios en un registro de configuración con endpoints, versiones, recursos y permisos.
  5. Separar código fuente de configuraciones (URLs, IDs de Spreadsheet/Drive configurables sin cambiar código).
  6. Definir contratos de entrada/salida para cada operación con parámetros, respuestas, errores y permisos.
  7. Mantener compatibilidad absoluta con funciones existentes sin desconectar llamadas ni endpoints.
  8. El microservicio del desarrollador administra el registro y plano de control sin actuar como intermediario obligatorio de todas las llamadas.
  9. Garantizar tolerancia a fallos: operaciones independientes deben seguir funcionando ante indisponibilidad temporal de otros servicios.
  10. Definir una única fuente de verdad por entidad compartida para evitar duplicidades.
  11. Auditar funciones, variables, llamadas y contratos antes y después de cada migración.
- **Criterios de Aceptación:**
  - CA-023: Cada microservicio tiene un identificador único, configuración independiente y despliegue identificable.
  - CA-024: Cada servicio dispone del almacenamiento correspondiente, respetando las excepciones autorizadas.
  - CA-025: Los dashboards consumen las funciones mediante una capa de comunicación común (`js/api.js`).
  - CA-026: Un servicio puede actualizarse sin modificar los demás cuando sus contratos de comunicación no cambian.
  - CA-027: La caída de un servicio no bloquea automáticamente las funciones independientes.
  - CA-028: Las funciones migradas producen resultados equivalentes y conservan sus controles de acceso.
  - CA-029: El registro central identifica qué servicio atiende cada función y dónde está desplegado.
  - CA-030: No quedan funciones existentes desconectadas, referencias obsoletas ni llamadas a endpoints inexistentes.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-007 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-007.md ; completadas.md -->
### [ ] [TAREA-F6-007] Implementar el despliegue configurable de nuevos microservicios académicos
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 formulario de registro en dashboard | No cumple | developer-dashboard/js/developer.js no contienen el formulario ni handlers. |
| R2 cambios configurativos sin redespliegue | Parcial | existe configuración de niveles, pero no de materias/secciones/docentes por instancia. |
| R3 inicialización idempotente de recursos | Parcial | actualiza una fila y busca carpetas; no aprovisiona proyecto/base/endpoint ni usa lock. |
| R4 estados explícitos | No cumple | deploy fija Activo; toggle solo Activo/Inactivo. |
| R5 reanudar fallos sin duplicar/perder datos | No cumple | no hay estado de paso, reanudación ni rollback. |
| R6 autorización manual OAuth | No cumple | no hay estado ni paso de autorización. |
| R7 historial de versiones | No cumple | fila de instancia sobrescrita; sin versionado append-only. |
| R8 auditoría de solicitante/fecha/resultado | Parcial | hay campos/log, pero solicitante/rol vienen del payload y no existe historial de cambios. |
| CA-042 | No cumple | no se registra/inicializa desde un dashboard funcional. |
| CA-043 | Parcial | solo idempotencia de metadatos/carpetas en secuencia; no de recursos reales. |
| CA-044 | No cumple | se marca Activo/PASS aunque falten recursos. |
| CA-045 | No cumple | no hay historial ni actualización optativa aislada. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-010 (P1 · Automatización de Despliegues)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Despliegue e inicialización de instancias académicas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - Dashboard del Desarrollador
  - Registro de Servicios Central
- **Dependencias Expuestas:** `prepareNewAcademicYear`, `getAcademicOffers`, `createAcademicOffer`, Registro de Servicios
- **Descripción del Alcance:**
  Crear la interfaz y automatización en el dashboard del desarrollador para registrar, inicializar, validar y desplegar nuevas instancias de microservicios académicos de forma idempotente.

  Requisitos Funcionales:
  1. Formulario de registro de instancia en dashboard del desarrollador (ID, área, plantilla, Apps Script ID, Spreadsheet ID, Drive folder IDs, asignaturas/coordinaciones iniciales).
  2. Permitir agregar o modificar asignaturas, secciones y docentes mediante cambios de configuración sin requerir redespliegue de código.
  3. Flujo de inicialización idempotente: valida configuración, crea hojas/carpetas que falten sin duplicar, prueba conectividad/permisos y registra estado.
  4. Control de estados explícitos: `Borrador`, `Pendiente`, `Preparando`, `Desplegando`, `Validando`, `Activo`, `ConErrores`, `Suspendido`, `Retirado`.
  5. Ante fallos, permite reanudar sin duplicar estructuras ni perder datos.
  6. Si requiere autorización manual de Google OAuth, indica el paso pendiente sin marcar erróneamente como exitoso.
  7. Mantener historial de versiones de plantilla asociadas a cada instancia.
  8. Auditar solicitante, fecha y resultado de cada despliegue o cambio de estado.
- **Criterios de Aceptación:**
  - CA-042: Se puede registrar e inicializar una nueva área académica desde la plataforma sin modificar código fuente.
  - CA-043: La inicialización de la instancia es completamente idempotente.
  - CA-044: Los fallos de despliegue emiten un diagnóstico verificable y no marcan la instancia como activa.
  - CA-045: La actualización de la plantilla base es optativa y no modifica automáticamente todas las instancias activas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-008 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-008.md ; completadas.md -->
### [ ] [TAREA-F6-008] Crear el microservicio central del desarrollador y el registro de servicios
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 registro central con servicios/endpoints/recursos | Parcial | catálogo de seis defaults; faltan Drive, dependencias, operaciones, último contacto y URLs verificadas. |
| R2 contrato común correlationId/timeout/retry/idempotencia | No cumple | timeout/retry básico; envelope/HMAC y correlationId no integrados; sin idempotencyKey. |
| R3 separar operaciones administrativas y operacionales | Parcial | llamadas operativas directas; registro central no integrado en routing ni dashboard. |
| R4 múltiples roles y responsabilidades por ámbito | No cumple | helper echo y token de un solo rol. |
| R5 tolerancia a caída del central | Parcial | no hay dependencia directa, pero no hay prueba de caída. |
| R6 prohibir código arbitrario | Cumple | catálogo cerrado; no hay eval/Function; handler simula resultado. |
| CA-046 | Parcial | catálogo incompleto y fallback de servicios activos. |
| CA-047 | No cumple | correlationId/HMAC no se propaga ni verifica. |
| CA-048 | Parcial | separación por URL directa, sin prueba de indisponibilidad. |
| CA-049 | No cumple | roles múltiples no se persisten ni aplican. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-011 (P1 · Administración Centralizada)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Plano de control y registro de microservicios)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador (`backend/developer-service/` / registro central)
  - Dashboard del Desarrollador
  - `js/api.js`
- **Dependencias Expuestas:** `getInstitutionalCatalog`, `validateApiContractsTestSuite`, `recordTraceabilityLog`
- **Descripción del Alcance:**
  Implementar el plano de control central y el registro de servicios para supervisar despliegues, catalogar endpoints, administrar roles/responsabilidades y mantener la interoperabilidad de la plataforma.

  Requisitos Funcionales:
  1. Registro central de servicios con: ID único, nombre, tipo, estado administrativo/operativo, versión, URLs, Spreadsheets/Drive, permisos, dependencias y último contacto.
  2. Contrato común de comunicación entre servicios con `correlationId`, timeouts, manejo de retries e idempotencia.
  3. Separar operaciones administrativas de las operacionales (el plano de control no es intermediario obligatorio de llamadas de negocio).
  4. Administrador de roles y responsabilidades que soporte múltiples roles por usuario, asignaciones por área/subárea y vigencia de permisos.
  5. Tolerancia a fallos: si el servicio central está fuera de línea, los servicios operativos independientes siguen funcionando.
  6. Prohibir ejecución de código arbitrario no catalogado desde comandos administrativos.
- **Criterios de Aceptación:**
  - CA-046: El registro central cataloga todos los microservicios, endpoints y recursos asociados.
  - CA-047: Las solicitudes entre servicios utilizan el contrato común con `correlationId`.
  - CA-048: La indisponibilidad del microservicio central no detiene la operación de los servicios académicos, administrativos ni financieros.
  - CA-049: Un usuario ejerce múltiples roles en distintas áreas sin duplicidad de cuentas ni elevación no autorizada de privilegios.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-009 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-009.md ; completadas.md -->
### [ ] [TAREA-F6-009] Implementar módulos de salud, diagnóstico, tráfico y errores en cada microservicio
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 salud en cada microservicio | No cumple | USER/ACADEMIC/ACCOUNTING ping simple; TASK/EXAM sin ping; DEVELOPER sin ping. |
| R2 diagnóstico básico y completo | Parcial | ACADEMIC comprueba Sheet/Drive root; DEVELOPER PASS fijo; otros sin diagnóstico común. |
| R3 pruebas de diagnóstico sin alterar producción | Parcial | existen pruebas locales/lecturas, pero no contrato E2E ni cobertura de dependencias; diagnósticos escriben logs. |
| R4 métricas reales de tráfico/rendimiento/cuotas/GAS | No cumple | métricas basadas en logs incompletos y valores estáticos. |
| R5 errores enriquecidos y correlacionados | No cumple | faltan correlationId/version/resolución como campos comunes. |
| R6 sanitización de PII/finanzas/credenciales | No cumple | solo máscaras de credenciales por nombre de clave; mensaje y PII quedan expuestos. |
| R7 dashboard por área/versión/severidad/historial | No cumple | filtros rotos y sin área/version/historial. |
| CA-050 | No cumple | no todos los servicios tienen contrato común. |
| CA-051 | Parcial | algunos chequeos de Sheets/Drive; conectividad/permisos simulados y sin lógica. |
| CA-052 | No cumple | filtros DTO rotos y sanitización insuficiente. |
| CA-053 | No cumple | no se construye causa/dependencias afectadas. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-012 (P1 · Observabilidad y Diagnóstico)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Salud, métricas y registro de errores de microservicios)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - `js/teacher.js` (Consola técnica)
- **Dependencias Expuestas:** `runTechnicalHealthChecks`, `getStructuredLogs`, `recordTraceabilityLog`
- **Descripción del Alcance:**
  Dotar a cada microservicio de endpoints estandarizados de salud (`ping`/diagnóstico), métricas de rendimiento/tráfico y sanitización de registros de errores para el dashboard de supervisión.

  Requisitos Funcionales:
  1. Endpoints de salud en cada microservicio que verifiquen: conectividad, acceso a Sheets, acceso a Drive, permisos y versión.
  2. Diferenciar respuesta básica de conectividad de una verificación completa de dependencias de lectura/escritura.
  3. Pruebas de diagnóstico funcional controladas que verifiquen contratos de API sin alterar datos de producción.
  4. Métricas de tráfico y rendimiento reales (solicitudes, errores por categoría, latencia ms, consumo de ejecuciones GAS).
  5. Registro de errores enriquecido (`eventId`, servicio, módulo, operación, timestamp, severidad, `correlationId`, versión, estado de resolución).
  6. Sanitización obligatoria en logs: prohibido guardar contraseñas, tokens, datos bancarios o PII sensible completa.
  7. Dashboard de supervisión con filtros por área, versión, severidad e historial de disponibilidad.
- **Criterios de Aceptación:**
  - CA-050: Todos los microservicios responden al contrato común de diagnóstico y salud.
  - CA-051: El diagnóstico distingue fallos de red, permisos de Sheets, falta de espacio en Drive y errores de lógica.
  - CA-052: Los logs de errores pueden filtrarse por severidad, fecha y servicio sin exponer datos personales ni credenciales.
  - CA-053: La consola de supervisión identifica la causa de degradación y las dependencias afectadas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-010 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-010.md ; completadas.md -->
### [ ] [TAREA-F6-010] Incorporar administración segura de logs y comandos operativos
| Requisito | Dictamen | Motivo |
|---|---|---|
| R1 consulta/filtro multi-servicio | No cumple | getCentralizedLogs devuelve dos muestras; dashboard consulta USER solamente. |
| R2 marcar revisado/resuelto sin borrar | No cumple | resolveLogId devuelve éxito sin persistir estado/historial. |
| R3 purga/archivo seguro temporal vs protegido | No cumple | purgeStructuredLogs borra todo LogsSistema; no hay archivo real. |
| R4 catálogo cerrado sin código libre | Cumple | allowlist bloquea comandos fuera de catálogo; no hay eval/Function. |
| R5 cola asíncrona, cancelación e idempotencia | No cumple | no hay cola, estados, cancelación ni idempotencia en comandos. |
| R6 permisos específicos por comando | No cumple | autorización general por rol Desarrollador. |
| CA-054 | No cumple | consulta/archivo/resolución son simulados o parciales. |
| CA-055 | No cumple | purga no preserva logs protegidos. |
| CA-056 | Cumple | catálogo cerrado de comandos. |
| CA-057 | No cumple | no existe historial persistente de ejecución. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-013 (P1 · Mantenimiento Seguro)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Administración de logs y cola de comandos)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador
  - Dashboard del Desarrollador
  - Módulos de logs en microservicios
- **Dependencias Expuestas:** `getStructuredLogs`, `recordTraceabilityLog`, `BitacoraTraceability`
- **Descripción del Alcance:**
  Implementar la gestión centralizada de logs (consulta, rotación, archivo y purga segura) junto con una cola de comandos administrativos de mantenimiento basados en un catálogo estrictamente permitido.

  Requisitos Funcionales:
  1. Consulta y filtrado de logs multi-servicio desde el dashboard central.
