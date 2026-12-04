- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`, `js/api.js`
- **Dependencias Expuestas:** `CacheService`, `manageInstitutionalDataCache`, `fetchApi`
- **Descripción del Alcance:**
  1. Optimizar los llamados y lecturas a Hojas de Cálculo Google Apps Script en los endpoints de admisiones y portal familiar.
  2. Aplicar caché selectiva en `CacheService` para catálogos estáticos (grados, requisitos documentales, ofertas académicas) con tiempo de vida de 10 minutos.
  3. Implementar paginación en servidor (`page`, `pageSize`) en `getAdmissionRequests` evitando traer miles de filas en una sola petición.
  4. Invalidar la caché de forma inmediata ante cambios de estado de admisiones, asignaciones de cupos o revocación de vínculos familiares (`purgeSecurityCaches`).
  5. Optimizar las llamadas paralelas en el cliente usando `Promise.all` en el portal familiar.
  6. Definir límites de tamaño de peticiones y control de velocidad (*rate limiting*) para prevenir abuso de endpoints públicos.
  7. Monitorear tiempos de ejecución y registrar advertencias si un endpoint de admisión supera los 2000 ms.
- **Criterios de Aceptación:**
  - [x] Las listas de solicitudes cargan mediante paginación en servidor sin retrasos visuales.
  - [x] Catálogos estáticos se recuperan desde la caché reduciendo lecturas a las hojas de cálculo.
  - [x] La invalidación de caché funciona en tiempo real al actualizar un registro de admisión.
  - [x] Las consultas del portal familiar responden en menos de 1.5 segundos en condiciones normales.
  - [x] Pruebas de estrés verifican que la optimización no corrompe la integridad de los datos.
- **Estado:** [X] Completada

---
*Plan Maestro de Tareas Pendientes registrado y unificado por Jules conforme a los requerimientos oficiales de la Plataforma Integral de Gestión Educativa.*

================================================================================
# TAREAS MIGRADAS DESDE PENDIENTES.MD (FASE 6 Y FASE 7)
================================================================================

# REGISTRO DUAL Y PENDIENTES DE IMPLEMENTACIÓN
===============================================================================
FASE 6. EXPEDIENTE INSTITUCIONAL Y CICLO DE VIDA DEL ESTUDIANTE
===============================================================================

### [X] [TAREA-F6-001] Restringir los controles de gestión de expedientes duplicados según los permisos efectivos del usuario
- **Origen del Hallazgo:** `Auditoria.txt` / `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 1 (P2 · Seguridad Operativa)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Seguridad operativa e interfaz)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `js/teacher.js`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `ROLE_PERMISSIONS`, `validateRolePermission`, `getStudentFile`, `findDuplicateStudents`, `mergeStudentFiles`
- **Descripción del Alcance:**
  El panel docente contiene la pestaña `#tab-stfile-duplicates` relacionada con la gestión de expedientes duplicados, aunque la resolución y fusión corresponde al personal administrativo autorizado. La mejora evita que el usuario encuentre opciones que no puede utilizar, preservando el acceso a las demás funciones autorizadas del expediente.

  Requisitos Funcionales:
  1. Identificar los permisos efectivos del usuario autenticado antes de construir o mostrar los controles de gestión de duplicados.
  2. Ocultar o deshabilitar la pestaña, los botones y las acciones de resolución o fusión para el rol `Profesor`.
  3. Mostrar dichos controles únicamente a los usuarios que dispongan de los permisos administrativos correspondientes.
  4. Reutilizar la matriz de permisos existente (`ROLE_PERMISSIONS` / `RoleCapabilities`). No crear reglas independientes que puedan divergir.
  5. Aplicar la restricción a todas las acciones relacionadas, incluidas las que se encuentren en menús contextuales, cuadros de diálogo y controles secundarios.
  6. Mantener la validación de autorización en el servidor. Ocultar elementos visuales no sustituye los controles del backend.
  7. No alterar la búsqueda general de estudiantes ni la edición de datos personales, gestión documental o consulta histórica autorizada.
  8. Actualizar correctamente la interfaz cuando cambie la sesión, el usuario autenticado o su contexto de permisos. Si el rol no puede determinarse o la sesión no es válida, no mostrar acciones administrativas.
- **Criterios de Aceptación:**
  - CA-001: Un usuario exclusivamente docente no visualiza la pestaña de duplicados ni sus acciones administrativas.
  - CA-002: Un usuario autorizado visualiza los controles correspondientes y puede utilizarlos según sus permisos.
  - CA-003: Una llamada directa al servicio por parte de un usuario no autorizado continúa siendo rechazada por el backend.
  - CA-004: Al cerrar sesión o cambiar de usuario, la interfaz no conserva controles correspondientes a la sesión anterior.
  - CA-005: La ocultación de los controles no afecta las demás pestañas ni las operaciones autorizadas del expediente.
  - CA-006: La interfaz mantiene su funcionamiento en dispositivos móviles y de escritorio.
  - CA-007: Las pruebas de regresión confirman que la gestión de duplicados continúa funcionando para los usuarios autorizados.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-002] Robustecer las operaciones del ciclo de vida y prevenir estados de matrícula incompatibles
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 6 (P1 · Integridad Institucional)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Integridad institucional y transiciones del ciclo de vida)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `changeStudentSection`, `recordStudentTransfer`, `recordStudentWithdrawal`, `processStudentReentry`, `renewStudentEnrollment`, `Matriculas`, `ExpedientesEstudiantes`, `LockService`
- **Descripción del Alcance:**
  Consolidar las reglas de transición de estado institucional del estudiante para evitar inconsistencias entre los registros cuando ocurren operaciones concurrentes o interrumpidas durante todo su ciclo de vida (matrícula, cambios de sección/grado, traslados, retiros, reincorporaciones, promociones y graduaciones).

  Requisitos Funcionales:
  1. Definir las transiciones permitidas entre los estados institucionales del estudiante, diferenciando su condición general de la situación de cada matrícula.
  2. Validar que un estudiante no tenga dos matrículas activas incompatibles para el mismo periodo, conforme a las reglas institucionales.
  3. Antes de procesar un movimiento, comprobar que: el expediente existe y no está fusionado, el periodo escolar de destino es válido, la matrícula de origen corresponde al estudiante, el movimiento es compatible con el estado actual y se cumplen las condiciones académicas y administrativas aplicables.
  4. En cambios de grado, sección, jornada o programa, conservar la matrícula anterior y registrar la nueva situación con su fecha efectiva y motivo.
  5. En traslados, registrar institución de destino, fecha de salida, motivo y estado del trámite (diferenciando solicitado de completado).
  6. En retiros, distinguir entre retiro temporal y definitivo sin eliminar antecedentes.
  7. En reincorporaciones, reutilizar la identidad institucional existente y crear el registro de matrícula para el nuevo periodo.
  8. En promociones y repitencias, utilizar resultados académicos del periodo cerrado y registrar la decisión administrativa cuando corresponda.
  9. En graduaciones, verificar los requisitos configurados, registrar la fecha y el programa finalizado y evitar matrículas activas incompatibles posteriores.
  10. Hacer que cada operación crítica sea idempotente y resistente a solicitudes concurrentes mediante script locks (`LockService`).
  11. Disponer de un mecanismo de recuperación o conciliación ante fallos parciales entre hojas o microservicios.
  12. Registrar las operaciones retroactivas con su fecha efectiva y la fecha real de registro, sin alterar silenciosamente el historial.
- **Criterios de Aceptación:**
  - CA-008: Una segunda solicitud idéntica de reincorporación no crea otra matrícula.
  - CA-009: Dos solicitudes concurrentes que intentan ocupar la misma plaza no exceden la capacidad configurada.
  - CA-010: Una transición no permitida es rechazada sin modificar parcialmente el expediente.
  - CA-011: Un traslado incompleto queda identificado como pendiente de resolución, sin presentar al estudiante como correctamente transferido.
  - CA-012: La promoción o repitencia no modifica las calificaciones históricas.
  - CA-013: Una graduación correctamente registrada conserva el acceso autorizado al expediente histórico.
  - CA-014: Las operaciones retroactivas pueden distinguirse de las realizadas en tiempo real.
  - CA-015: Los registros relacionados mantienen una situación coherente después de un fallo simulado y su recuperación.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-003] Establecer una batería automatizada de regresión para el ciclo de vida del estudiante
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 15 (P1 · Fiabilidad Funcional)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Fiabilidad y pruebas automatizadas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Suite de Pruebas / Script de verificación
- **Dependencias Expuestas:** `runConcurrencyAndConsistencySuite`, `validateApiContractsTestSuite`, `runCurricularAreaServiceTests`, `getStudentFile`, `mergeStudentFiles`
- **Descripción del Alcance:**
  Crear una suite automatizada e integral de pruebas de regresión que permita verificar periódicamente los flujos del ciclo de vida del estudiante y prevenir fallos ante futuros cambios en el código.

  Requisitos Funcionales:
  1. Crear pruebas repetibles para los flujos principales: creación de expediente, detección y fusión de duplicados, asociación/revocación de responsables, carga/sustitución/recuperación de documentos, matrícula inicial y renovación, cambios de sección y grado, traslado/retiro/reincorporación, promoción/repitencia/graduación, antecedentes históricos, integraciones, permisos y respaldos.
  2. Incluir casos positivos, entradas inválidas, operaciones concurrentes, fallos de servicios dependientes y reintentos.
  3. Verificar tanto los resultados visibles como los cambios persistidos en las hojas de cálculo y Drive.
  4. Comprobar que los roles no autorizados no puedan ejecutar acciones mediante llamadas directas al backend.
  5. Asegurar que las pruebas utilicen datos sintéticos y aislados sin afectar información de producción.
  6. Comprobar que los cambios de un año lectivo no modifiquen las calificaciones ni las matrículas de años anteriores.
  7. Generar un informe de ejecución que distinga claramente entre pruebas aprobadas, fallidas y no ejecutadas.
- **Criterios de Aceptación:**
  - CA-016: Cada flujo crítico dispone de pruebas reproducibles para su comportamiento esperado y sus casos de error.
  - CA-017: Las pruebas detectan la creación duplicada de matrículas ante reintentos concurrentes.
  - CA-018: Las pruebas detectan accesos no autorizados a expedientes y documentos.
  - CA-019: Las pruebas detectan alteraciones indebidas del historial académico.
  - CA-020: Los fallos de integración no se interpretan como operaciones exitosas.
  - CA-021: Las pruebas pueden ejecutarse sin modificar expedientes reales.
  - CA-022: Los resultados permiten identificar el caso fallido, la condición de entrada y el resultado observado.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-004] Reestructurar la arquitectura en microservicios independientes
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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-005] Crear los microservicios administrativos y financieros con separación por responsabilidades
- **Origen del Hallazgo:** Reestructuración Arquitectónica / F6-008 (P1 · Reestructuración de Servicios)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Microservicios administrativos y financieros)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - Estructura de carpetas en Google Drive (`Administracion_Financiera/`)
- **Dependencias Expuestas:** `getStudentFile`, `registerStudentEnrollment`, `createAdmissionCharge`, `processPaymentReceipt`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
