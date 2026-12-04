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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-013] Implementar despliegues versionados, migraciones y reversión controlada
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-014] Centralizar la configuración y las dependencias sin centralizar todos los datos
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-015] Validar el rendimiento, la capacidad y la recuperación de la arquitectura completa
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-016] Supervisar la capacidad de almacenamiento y los fallos del repositorio documental
- **Origen del Hallazgo:** `Auditoria.txt` / `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 2 (P2 · Continuidad Operativa)
- **Prioridad:** P2
- **Severidad/Clasificación:** Bajo (Mejora operativa y mantenimiento preventivo)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Carpeta de Google Drive `Documentos_Estudiantes`
- **Dependencias Expuestas:** `uploadStudentDocument`, `DriveApp`, `PropertiesService`, `sendMultiChannelNotification`, `getStructuredLogs`
- **Descripción del Alcance:**
  Establecer una supervisión preventiva para anticipar problemas de capacidad en Google Drive, detectar patrones de fallo en operaciones de carga/descarga y evitar interrupciones en la gestión documental de expedientes.

  Requisitos Funcionales:
  1. Supervisar los fallos de carga, lectura, actualización y recuperación de documentos, distinguiendo entre: falta de permisos, cuotas alcanzadas, errores temporales de conexión, archivos inaccesibles o inconsistencias en BD.
  2. Registrar métricas operativas (cargas exitosas/fallidas, volumen procesado, tiempo de respuesta) sin almacenar ni exponer datos personales sensibles.
  3. Incorporar alertas configurables por umbrales de capacidad: preventiva al 80%, prioridad alta al 90%, estado crítico al 95%.
  4. Diferenciar la capacidad total disponible de cuotas de solicitudes y restricciones específicas de la cuenta.
  5. Permitir a los administradores consultar el estado del servicio documental y el historial de incidentes.
  6. Aplicar reintentos controlados únicamente a errores transitorios, evitando reintentos que generen referencias duplicadas.
  7. Informar claramente el estado final del archivo y de la referencia en BD tras un fallo.
  8. Implementar un procedimiento de conciliación que detecte archivos guardados sin referencia válida en BD y referencias en BD cuyo archivo en Drive no exista.
  9. Garantizar que la supervisión no bloquee ni ralentice la carga normal de documentos.
- **Criterios de Aceptación:**
  - CA-078: El sistema obtiene y muestra las métricas de almacenamiento disponibles mediante los servicios autorizados.
  - CA-079: Cuando no se dispone de una métrica fiable, la interfaz identifica expresamente esa limitación.
  - CA-080: Los umbrales configurados generan el estado de advertencia correspondiente.
  - CA-081: Una misma condición persistente no genera notificaciones ilimitadas.
  - CA-082: Los errores de consulta quedan registrados y no se interpretan como almacenamiento disponible.
  - CA-083: Una carga documental fallida no se presenta como exitosa ni deja una referencia válida a un archivo inexistente.
  - CA-084: La conciliación identifica inconsistencias sin eliminar documentos automáticamente.
  - CA-085: La supervisión no consume innecesariamente las cuotas de ejecución de Google Apps Script.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-017] Completar el flujo de gestión de documentos pendientes, vencidos y faltantes
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 3 (P2 · Gestión Documental)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación de gestión documental)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
- **Dependencias Expuestas:** `getStudentDocuments`, `uploadStudentDocument`, `updateDocumentStatus`, `DocumentosEstudiante`, `SolicitudesAdmision`
- **Descripción del Alcance:**
  Facilitar que los responsables administrativos identifiquen y gestionen los expedientes con documentación incompleta, autorizaciones pendientes o documentos vencidos durante toda la trayectoria educativa del estudiante.

  Requisitos Funcionales:
  1. Definir requisitos documentales por trámite o condición (admisión inicial, renovación, traslado, graduación, autorizaciones periódicas).
  2. Configurar cada requisito como obligatorio, opcional o condicional (con sus reglas activadoras).
  3. Registrar para cada documento: tipo documental, estudiante/expediente, estado, fecha recepción, fecha vencimiento, revisor, observaciones y versión vigente.
  4. Diferenciar claramente los estados: pendiente, recibido, en revisión, aprobado, rechazado, vencido y exento. Las exenciones de documentos obligatorios deben requerir autorización por rol.
  5. Detectar automáticamente documentos vencidos y próximos a vencer según la zona horaria institucional.
  6. Mostrar los faltantes en el expediente y en los trámites que dependan de ellos con las acciones requeridas para subsanar.
  7. Permitir sustituir documentos rechazados o vencidos sin borrar el archivo previo ni perder el historial de revisiones.
  8. Permitir registrar excepciones justificadas con responsable, fecha, motivo y alcance sin afectar a otros estudiantes.
  9. Evitar que un trámite u expediente aparezca como completo si falta un documento obligatorio no exento.
- **Criterios de Aceptación:**
  - CA-086: Un estudiante con todos los requisitos obligatorios aprobados aparece como documentalmente completo.
  - CA-087: La ausencia de un documento obligatorio impide completar el trámite cuando la normativa configurada así lo exija.
  - CA-088: Un documento opcional faltante no bloquea el trámite.
  - CA-089: Un documento vencido cambia de estado conforme a su fecha, sin modificar el historial de matrículas.
  - CA-090: Una exención autorizada queda registrada y no puede concederla un rol sin permiso.
  - CA-091: La sustitución de un archivo conserva la versión anterior, el autor del cambio y la fecha.
  - CA-092: La lista de pendientes se mantiene consistente tras actualizar o recargar la sesión.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-018] Completar la gestión de autorizaciones, responsables legales y contactos de emergencia
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 4 (P2 · Protección de Estudiantes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Protección de estudiantes y permisos familiares)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
- **Dependencias Expuestas:** `RelacionesEstudianteTutor`, `RelacionesFamiliares`, `updateFamilyLinkPermissions`, `revokeFamilyLink`, `validateContextualAccess`
- **Descripción del Alcance:**
  Reforzar la administración del ciclo de vida de las autorizaciones familiares y de tutores, haciendo explícitos sus efectos en el acceso a información académica, financiera, documental y de asistencia.

  Requisitos Funcionales:
  1. Mantener separadas las relaciones de parentesco, representación legal, responsabilidad financiera, contacto de emergencia y autorización de retiro.
  2. Permitir múltiples responsables por estudiante y múltiples estudiantes por responsable con registros independientes.
  3. Registrar vigencia, estado, fecha de autorización, fecha de revocación, usuario responsable y evidencia documental asociada.
  4. Permitir revocar una autorización específica sin eliminar otras relaciones válidas.
  5. Establecer reglas para autorizaciones vencidas, responsables sin cuenta de usuario e invitaciones pendientes.
  6. Propagar las revocaciones de inmediato a las comprobaciones de acceso del servidor (`validateContextualAccess`).
  7. Permitir registrar restricciones de custodia judicial o disputas legales para limitar la exposición de datos según permisos efectivos.
  8. Mostrar a los administradores la lista consolidada de quienes tienen acceso al expediente y sus categorías de consulta.
  9. Evitar que editar un responsable sobrescriba datos personales del estudiante o de otros vínculos.
- **Criterios de Aceptación:**
  - CA-093: Un responsable con permiso exclusivamente de emergencia no puede acceder a calificaciones ni información financiera.
