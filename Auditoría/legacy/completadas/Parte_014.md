  Dividir y estructurar formalmente las responsabilidades entre el microservicio compartido de Dirección y Secretaría y el microservicio financiero-administrativo (Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos, Planillas).

  Requisitos Funcionales:
  1. Dirección y Secretaría comparten microservicio y Spreadsheet cuando corresponda, pero con carpetas de Drive separadas y permisos estrictos por rol.
  2. Crear el microservicio financiero-administrativo con módulos internos independientes (Contabilidad, Cobros, Facturación, Recibos, Cuentas por Pagar, Inventarios, Bancos, RRHH, Planillas, Contratos, Evaluaciones).
  3. Permitir vinculación legítima entre transacciones (cobro -> factura -> recibo) sin duplicar datos de forma inconsistente.
  4. Mantener la estructura jerárquica de Drive (`Administracion_Financiera/Contabilidad/...` y `Administracion_Financiera/Recursos_Humanos/...`) generada de forma automática.
  5. Permitir que un usuario con múltiples roles (ej. Docente + Contador + Encargado Cafetería) ejecute operaciones autorizadas desde una sola cuenta de usuario.
  6. Permitir que personal de Secretaría realice cobros autorizados y emita facturas en ventanilla sin crear segundas cuentas.
  7. Auditar el contexto de autorización de cada transacción.
  8. Permitir incorporar nuevas subáreas mediante configuración sin reconstruir el microservicio.
- **Criterios de Aceptación:**
  - CA-031: Dirección y Secretaría operan mediante microservicio compartido con permisos y carpetas diferenciados.
  - CA-032: Los módulos financieros y de RRHH funcionan con separación interna de responsabilidades y carpetas aisladas.
  - CA-033: La estructura de carpetas en Drive se inicializa automáticamente sin duplicar carpetas existentes.
  - CA-034: Facturas, cobros y recibos mantienen referencias consistentes en todo momento.
  - CA-035: Un usuario con múltiples roles ejecuta operaciones en distintas áreas sin ampliar permisos indebidamente en otras.
  - CA-036: La indisponibilidad de un módulo no bloquea las operaciones independientes de los demás.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-006] Crear una plantilla de microservicio académico reutilizable para múltiples áreas
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-009 (P1 · Modularización y Reutilización)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Plantilla genérica de servicio académico y coordinaciones)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - Dashboards y configuraciones académicas
- **Dependencias Expuestas:** `getAcademicOffers`, `getTeacherAssignments`, `getAllTasks`, `getAllExams`, `saveQuestion`
- **Descripción del Alcance:**
  Implementar una plantilla genérica y reutilizable para microservicios académicos que permita desplegar áreas independientes (Comunicaciones, Inglés, Ciencias Sociales, Ciencias, Matemáticas, Informática, Contaduría y Finanzas) utilizando configuración parametrizada sin harcodeos en el código.

  Requisitos Funcionales:
  1. Desarrollar plantilla académica desacoplada que gestione: grados, secciones, asignaturas, asignaciones docentes, tareas, exámenes, entregas, calificaciones y retroalimentación.
  2. Configurar las 7 áreas académicas iniciales mediante registros de base de datos / parámetros JSON sin condicionales de nombres fijos (`if`/`switch`) en la lógica.
  3. Implementar modelo de relaciones por IDs inmutables (Grado -> Sección -> Asignatura -> Docente/Periodo -> Tarea/Examen -> Entrega).
  4. Garantizar que los cambios de docente, sección o año no alteren retroactivamente las calificaciones históricas.
  5. Soporte para coordinaciones académicas configurables (ámbito de supervisión por área, asignatura, grado o sección sin otorgar permisos administrativos generales).
  6. Permitir que cada instancia tenga su propio proyecto Apps Script, Spreadsheet, almacenamiento Drive y configuración aislada.
- **Criterios de Aceptación:**
  - CA-037: La plantilla no contiene nombres fijos de áreas, asignaturas, docentes o secciones en la lógica de negocio.
  - CA-038: Se pueden crear áreas, asignaturas, grados, secciones y coordinaciones desde configuración sin editar código.
  - CA-039: Cada instancia gestiona sus tareas, exámenes y entregas con aislamiento total de datos.
  - CA-040: Los estudiantes solo consultan sus asignaturas matriculadas y los docentes solo sus grupos autorizados.
  - CA-041: Un coordinador supervisa sus asignaturas asignadas sin obtener privilegios en áreas ajenas ni duplicar cuenta.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-007] Implementar el despliegue configurable de nuevos microservicios académicos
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-008] Crear el microservicio central del desarrollador y el registro de servicios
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-009] Implementar módulos de salud, diagnóstico, tráfico y errores en cada microservicio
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-010] Incorporar administración segura de logs y comandos operativos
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-011] Implementar respaldos independientes y recuperación por área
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-012] Establecer seguridad, aislamiento y gestión centralizada de permisos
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
