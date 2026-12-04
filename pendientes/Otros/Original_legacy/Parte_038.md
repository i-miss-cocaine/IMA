  2. Permitir marcar errores como revisados/resueltos sin borrar su registro de auditoría.
  3. Purga y archivo seguro de logs que distinga registros temporales de auditorías protegidas inmutables.
  4. Catálogo cerrado de comandos permitidos (diagnóstico, comprobación de almacenamiento, respaldos, purga de temporales). Prohibida la ejecución libre de cadenas o funciones de Apps Script.
  5. Cola de tareas administrativas asíncronas para operaciones de mantenimiento prolongadas con soporte para cancelación segura e idempotencia.
  6. Permisos específicos por comando administrativo basados en rol autenticado.
- **Criterios de Aceptación:**
  - CA-054: Los logs pueden ser filtrados, archivados y marcados como resueltos desde el dashboard.
  - CA-055: Las purgas de registros temporales conservan intactos los logs de auditoría obligatorios.
  - CA-056: La ejecución de comandos se limita estrictamente al catálogo cerrado autorizado.
  - CA-057: Cada comando ejecutado registra solicitante, fecha, parámetros, resultado y `correlationId`.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-011 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-011.md ; completadas.md -->
### [ ] [TAREA-F6-011] Implementar respaldos independientes y recuperación por área
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-058 backup aislado por microservicio con SHA-256 | No cumple | backup único ACADEMIC; hash aritmético de 32 bits. |
| CA-059 restore no altera otros servicios | No cumple | restaura todas las hojas del Spreadsheet global. |
| CA-060 copia corrupta rechazada antes de escribir | No cumple | checksum no vacío pasa y restore no verifica. |
| CA-061 relaciones referenciales conservadas | No cumple | reconciliación parcial, no obligatoria ni bloqueante. |
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-014 (P1 · Continuidad Operativa)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Respaldos aislados y restauración por microservicio)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - Google Drive / Google Sheets
- **Dependencias Expuestas:** `createSystemBackup`, `restoreSystemBackup`, `verifyBackupIntegrity`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Establecer la estrategia de respaldos automáticos e independientes por microservicio con verificación de sumas SHA-256, políticas de retención y restauración aislada sin afectar a otras áreas.

  Requisitos Funcionales:
  1. Generar y programar respaldos independientes por microservicio (Spreadsheets, configuraciones y metadatos de Drive).
  2. Catálogo central de respaldos con checksum SHA-256, timestamp, versión y estado de verificación de integridad.
  3. Estrategia de rotación, retención y almacenamiento aislado de respaldos.
  4. Proceso de restauración por área: exige confirmación explicita (`RESTORE-CONFIRMED`), valida checksum/compatibilidad y evita sobrescribir datos de otros microservicios.
  5. Vista previa del impacto de restauración y soporte para simulación/prueba en entorno aislado.
  6. Reconciliación de integridad referencial post-restauración para verificar vínculos entre estudiantes, tutores, documentos y matrículas.
- **Criterios de Aceptación:**
  - CA-058: Se pueden generar y catalogar respaldos aislados por microservicio con verificación SHA-256.
  - CA-059: La restauración de un microservicio no altera ni sobrescribe datos de otros servicios.
  - CA-060: Copias de seguridad corruptas o con suma de verificación alterada son rechazadas antes de aplicar cambios.
  - CA-061: La restauración verifica y conserva las relaciones referenciales entre entidades del servicio.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-012 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-012] Establecer seguridad, aislamiento y gestión centralizada de permisos
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-015 (P1 · Seguridad y Control de Acceso)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Seguridad, identidad única, RBAC y aislamiento)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - `js/auth.js`
  - `js/api.js`
  - Dashboards
- **Dependencias Expuestas:** `ROLE_PERMISSIONS`, `validateRolePermission`, `validateContextualAccess`, `checkAndRegisterIdempotencyKey`
- **Descripción del Alcance:**
  Implementar la arquitectura de seguridad multi-servicio que combine una identidad única por persona, asignación flexible de roles múltiples por área/subárea, validación de permisos en el servidor y protección contra IDOR y elevación de privilegios.

  Requisitos Funcionales:
  1. Identidad institucional única por persona independiente del número de roles asignados.
  2. Soporte para múltiples roles simultáneos con permisos por servicio, módulo, operación y ámbito de datos.
  3. Matriz de permisos RBAC para todas las áreas (Dirección, Secretaría, Contabilidad, Cobros, Facturación, RRHH, Docentes, Estudiantes, Coordinadores, Cafetería, Desarrolladores).
  4. Coordinaciones académicas con permisos de supervisión acotados por área, asignatura, grado o sección.
  5. Validación obligatoria de autenticación y autorización en el backend de cada microservicio para todas las llamadas (no confiar en la interfaz).
  6. Prohibido almacenar claves privadas o tokens en el código frontend.
  7. Protección contra IDOR (acceso directo a objetos ajenos) mediante `validateContextualAccess`.
  8. Auditoría completa de cambios de permisos, revocaciones y comandos sensibles.
- **Criterios de Aceptación:**
  - CA-062: Cada microservicio valida independientemente la autorización del usuario en el servidor.
  - CA-063: Un usuario ejerce múltiples roles en distintas áreas desde una sola cuenta sin duplicación de identidad.
  - CA-064: La manipulación de IDs en parámetros de llamada no permite acceder a expedientes ni documentos ajenos.
  - CA-065: Las revocaciones de permisos se aplican de inmediato en todas las llamadas protegidas del backend.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-013 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-013] Implementar despliegues versionados, migraciones y reversión controlada
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-016 (P1 · Mantenimiento y Evolución)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Versionado de servicios, migraciones de esquema y rollback)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboard del Desarrollador
  - Registro de Servicios Central
- **Dependencias Expuestas:** `validateApiContractsTestSuite`, `evaluateTransactionalStorageMigrationNeed`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Establecer el protocolo de versionado de código/esquemas, contratos de compatibilidad de API entre versiones, migraciones de datos no destructivas y procedimientos de reversión (rollback) controlados.

  Requisitos Funcionales:
  1. Control de versión explícito por microservicio (versión de código, versión de esquema BD y versión de configuración).
  2. Registro de cambios (changelog) y contratos de API compatibles por versión.
  3. Verificación de dependencias y pruebas automáticas post-despliegue (conectividad, Sheets, Drive, RBAC, endpoints).
  4. Migraciones de datos idempotentes con validación previa y registro de resultados sin duplicar filas ni romper relaciones.
  5. Estrategia de reversión (rollback) que contemple código, esquemas y datos.
  6. Permitir actualizar la versión de un microservicio de forma aislada sin forzar la actualización de los demás.
  7. Auditoría de impacto previa a cada despliegue para garantizar que no se desconecten funciones existentes.
- **Criterios de Aceptación:**
  - CA-066: Cada microservicio declara y expone su versión de código y esquema.
  - CA-067: Las migraciones de datos son idempotentes y no duplican estructuras ni registros al reejecutarse.
  - CA-068: La actualización de una instancia no altera las demás ni desconecta consumidores del dashboard.
  - CA-069: Existe un procedimiento probado de rollback que permite restituir el servicio ante despliegues fallidos.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-014 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-014] Centralizar la configuración y las dependencias sin centralizar todos los datos
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-017 (P1 · Configuración e Interoperabilidad)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Registro central de configuración y catálogo de contratos)
- **Archivos Involucrados:**
  - Microservicio Central del Desarrollador
  - `js/api.js`
  - All microservices (`backend/*`)
- **Dependencias Expuestas:** Registro de Servicios Central, `getInstitutionalCatalog`, `validateApiContractsTestSuite`
- **Descripción del Alcance:**
  Centralizar el registro de configuraciones, endpoints y dependencias de la plataforma en el servicio del desarrollador, manteniendo la descentralización de los datos operativos en sus respectivos microservicios.

  Requisitos Funcionales:
  1. Registro de configuración por microservicio con referencias a Spreadsheets, carpetas Drive y dependencias declaradas.
  2. Validación de configuración previa a la activación del servicio (detecta IDs inexistentes o permisos faltantes).
  3. Modificación de URLs, parámetros y referencias de almacenamiento mediante configuración sin editar código fuente.
  4. Versionado e historial de cambios de configuración.
  5. Desactivación o retiro controlado de servicios sin dejar enlaces ni referencias huérfanas en los dashboards.
  6. Catálogo central de endpoints, operaciones, parámetros, tipos de respuesta y permisos requeridos.
  7. Detección automática de llamadas obsoletas entre `js/api.js` y los microservicios desplegados.
- **Criterios de Aceptación:**
  - CA-070: Todos los servicios y sus dependencias están catalogados en el registro central de configuración.
  - CA-071: Los cambios de URLs o referencias de almacenamiento se aplican mediante configuración sin recompilar ni editar código.
  - CA-072: La retirada de un microservicio elimina o deshabilita sus endpoints en el catálogo central sin romper los dashboards.
  - CA-073: El catálogo de contratos valida la compatibilidad de llamadas de `js/api.js`.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-015 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-015] Validar el rendimiento, la capacidad y la recuperación de la arquitectura completa
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-018 (P1 · Pruebas de Integración)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Pruebas de carga, escalabilidad e integración total)
- **Archivos Involucrados:**
  - Todos los microservicios (`backend/*`)
  - Dashboards y clientes frontend (`js/*`)
  - Suite de integración y rendimiento
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `validateApiContractsTestSuite`, `getOperationalCapacityMetrics`
- **Descripción del Alcance:**
  Ejecutar la validación integral de rendimiento, resiliencia, tolerancia a fallos, concurrencia y recuperación de desastres sobre toda la arquitectura de microservicios.

  Requisitos Funcionales:
  1. Pruebas de integración multi-servicio que simulen operaciones simultáneas de admisión, matrícula, pagos, asistencias y tareas.
  2. Pruebas de tolerancia a fallos: simular caída de un servicio o de Drive/Sheets y verificar resiliencia de módulos independientes.
  3. Verificación de idempotencia ante reintentos de red o fallos de comunicación.
  4. Medición de tiempos de respuesta, latencia ms, límites de ejecución GAS y cuotas de API.
  5. Incorporar paginación y procesamiento por lotes para evitar lecturas masivas no acotadas.
  6. Probar usuarios con combinaciones de múltiples roles en todas las interfaces.
  7. Auditar flujos end-to-end garantizando que no haya pérdida de datos ni regresiones funcionales.
- **Criterios de Aceptación:**
  - CA-074: Se verifica que incorporar una nueva instancia académica no afecta el rendimiento de las existentes.
  - CA-075: La indisponibilidad simulada de un microservicio no bloquea las funciones de otros servicios independientes.
  - CA-076: Las operaciones críticas procesadas con reintentos no generan duplicados de datos ni inconsistencias contables/académicas.
  - CA-077: Los flujos end-to-end funcionan correctamente verificando integridad de datos, permisos y observabilidad.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F6-029 | Fuentes: completadas.md -->
### [ ] [TAREA-F6-029] Reestructurar la arquitectura en microservicios independientes
- **Origen del Hallazgo:** F6-007 / Reestructuración arquitectónica
- **Prioridad:** P1
- **Estado:** Pendiente
- **Severidad/Clasificación:** Alta (Reestructuración arquitectónica)
- **Archivos Involucrados:** Todos los microservicios, `js/api.js`, `js/auth.js`, dashboards, registro central de servicios, autenticación, configuración y comunicaciones internas.
- **Descripción del Alcance:**
  Distribuir las responsabilidades del sistema entre microservicios independientes, reduciendo el acoplamiento entre áreas y permitiendo mantener, desplegar, supervisar y ampliar cada servicio sin reconstruir innecesariamente los demás.

  La reestructuración debe conservar todas las funcionalidades, variables, contratos, permisos, relaciones y flujos de trabajo existentes. No se debe considerar una migración válida si el código se ha separado, pero alguna función ha quedado desconectada, inaccesible o incompatible con los dashboards y servicios que la utilizan.

  Requisitos de implementación:
  1. Establecer una arquitectura en la que cada microservicio disponga de:
     - Proyecto y despliegue de Google Apps Script propios.
     - Configuración de ejecución independiente.
     - Identificador único e inmutable del servicio.
     - URL o punto de acceso registrado.
     - Spreadsheet propio, salvo las excepciones autorizadas para servicios agrupados.
     - Carpetas de Google Drive organizadas según sus responsabilidades.
     - Módulos de validación, autorización, diagnóstico y registro de errores.
     - Estrategia de respaldo y recuperación.
     - Versión identificable del código y del esquema de datos.
     - Contratos de comunicación autenticados con los demás componentes.

  2. Separar las funciones por responsabilidades funcionales, manteniendo las relaciones entre expedientes, usuarios, matrículas, documentos, asignaturas, evaluaciones, contabilidad, cobros y demás módulos existentes.

  3. Implementar una capa común de comunicación en `js/api.js` para que los dashboards consuman las operaciones de los servicios sin dispersar sus URLs por archivos, funciones y componentes.

  4. Centralizar el descubrimiento de servicios mediante un registro de configuración que identifique:
     - Servicio y área responsable.
     - Funciones y operaciones disponibles.
     - Endpoint de cada servicio.
     - Versión desplegada y contratos compatibles.
     - Recursos de almacenamiento asociados.
     - Permisos y roles autorizados.
     - Dependencias funcionales.
     - Estado administrativo y operativo.
     - Responsable de configuración y mantenimiento.

  5. Separar el código fuente de las configuraciones de cada despliegue. Las URLs, identificadores de hojas de cálculo, carpetas, permisos, parámetros y demás variables de entorno deben poder modificarse mediante configuración cuando corresponda, sin alterar la lógica funcional.

  6. Definir contratos de entrada y salida para las operaciones expuestas por cada servicio, incluyendo parámetros obligatorios, formatos de respuesta, errores, permisos requeridos y condiciones de ejecución.

  7. Mantener compatibilidad con las funciones existentes de expedientes, usuarios, documentos, movimientos académicos, contabilidad, autenticación, tareas, exámenes y demás módulos implementados.

