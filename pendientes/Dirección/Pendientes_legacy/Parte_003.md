- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha F.2) y Sección H (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Estructura académica institucional, comités pedagógicos y desacoplamiento de asignaturas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `AreasCurricularesExtensiones`
  - `CoordinacionesArea`
  - `AsignacionesDocentes`
  - Nueva entidad lógica `DocentesAreasAcademicas`
  - `dashboard-recursos-humanos.html`
- **Dependencias Expuestas:** `AreasCurricularesExtensiones`, `CoordinacionesArea`, `AsignacionesDocentes`, `ExpedientesLaborales`, `F16-Task01`
- **Descripción del Alcance:**
  Las áreas curriculares existen en `AreasCurricularesExtensiones`, y las coordinaciones se administran mediante `CoordinacionesArea`. Sin embargo, no existe una relación institucional independiente que permita registrar que un docente pertenece formalmente a una o varias áreas académicas sin requerir una asignación de asignaturas en el período lectivo vigente. Actualmente, una asignación vinculada a cursos o materias no sustituye la pertenencia a una academia docente o área de conocimiento.
  Requerimientos Funcionales Detallados:
  1. Relación independiente docente - área académica:
     - Crear la entidad y hoja `DocentesAreasAcademicas` vinculando docentes y áreas de forma independiente de la carga horaria.
     - Permitir asignar un docente a una o varias áreas académicas (ej. pertenecer simultáneamente a Matemáticas y a Informática).
     - Permitir que un área tenga múltiples docentes adscritos.
     - Permitir que un docente pertenezca a un área aunque no tenga clases o secciones asignadas en el período activo (ej. docentes en investigación, en suplencia o con carga de coordinación pura).
     - Definir el tipo de vinculación: Docente integrante, Docente titular o especialista, Coordinador de área, Responsable auxiliar o Colaborador temporal.
     - Establecer fechas de inicio y finalización de la pertenencia al área con motivo de la asignación.
  2. Consultas y articulación curricular:
     - Consultar integrantes por área académica e historial de pertenencia.
     - Consultar todas las áreas asignadas a un docente.
     - Relacionar las áreas con las asignaturas correspondientes sin duplicar la definición en el catálogo de asignaturas.
     - Permitir emitir convocatorias y circulares dirigidas exclusivamente a los integrantes de un área.
     - Permitir conformar comités pedagógicos por área y nivel educativo.
  3. Gestión unificada de coordinadores de área:
     - Aprovechar `CoordinacionesArea` sin crear estructuras paralelas duplicadas, manteniendo coherencia con el catálogo de roles internos (`F16-Task01`).
     - Distinguir nítidamente entre: docentes integrantes, coordinador titular, coordinador suplente, coordinador anterior y responsable temporal.
     - Garantizar que los coordinadores solo puedan consultar y supervisar datos dentro del ámbito exacto de su área autorizada.
- **Criterios de Aceptación:**
  - Se puede asignar un docente a varias áreas académicas desde la interfaz.
  - Se pueden asignar varios docentes a una misma área sin crear expedientes laborales duplicados.
  - La pertenencia formal a un área no exige una asignación lectiva de clases activa en el período.
  - Se pueden listar todos los docentes adscritos a un área académica en tiempo real.
  - Se pueden listar todas las áreas a las que pertenece un docente.
  - Se puede designar un coordinador titular y suplente por área.
  - Las asignaciones históricas permanecen inmutables al rotar de área o coordinador.
  - Un docente desvinculado no puede figurar como asignado activo en ningún área.
  - La desactivación de un área no elimina el historial académico ni las asignaciones anteriores.
  - Las asignaciones de clases en `AsignacionesDocentes` no se alteran ni duplican.
  - Los permisos de supervisión del coordinador se mantienen limitados a las asignaturas y docentes de su área.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 857-910; clave TASK-006; asignación única: Dirección -->

---

<!-- ID: TASK-006 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-006] Implementar el flujo de desvinculación laboral con revocación coordinada de accesos y asignaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha F.3) y Sección H (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad de la información, prevención de accesos residuales e integridad en el cese laboral)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `ExpedientesLaborales`
  - `HistorialAdscripciones`
  - `Usuarios`
  - `AsignacionesDocentes`
  - `CoordinacionesArea`
  - `AsignacionesAmbitosRoles`
  - Registros de turnos y sustituciones
- **Dependencias Expuestas:** `ExpedientesLaborales`, `HistorialAdscripciones`, `Usuarios`, `AsignacionesDocentes`, `CoordinacionesArea`, `AsignacionesAmbitosRoles`, `F16-Task01`, `F16-Task02`
- **Descripción del Alcance:**
  `updateEmployeeLaborStatus` cambia el estado laboral y registra la fecha de salida, pero no ejecuta de forma coordinada todas las operaciones necesarias para cerrar la relación laboral. La auditoría identificó que pueden quedar adscripciones activas en `HistorialAdscripciones`, cuentas de usuario activas en `Usuarios`, sesiones/tokens vigentes, asignaciones docentes activas o responsabilidades institucionales abiertas, permitiendo que una persona desvinculada conserve accesos.
  Requerimientos Funcionales Detallados:
  1. Flujo integral de desvinculación (Offboarding):
     - Registrar la solicitud de desvinculación validando que el empleado exista y su estado permita la operación.
     - Registrar fecha efectiva de salida, motivo estructurado, usuario autorizador y documentación de respaldo adjunta.
     - Actualizar el estado laboral en `ExpedientesLaborales` a `Retirado` o `Desvinculado`.
     - Cerrar todas las adscripciones vigentes en `HistorialAdscripciones` marcándolas como `Inactiva` con timestamp de salida.
     - Finalizar las responsabilidades y ámbitos institucionales en `AsignacionesAmbitosRoles`.
     - Finalizar o reasignar coordinaciones en `CoordinacionesArea` y suplencias activas.
     - Cerrar las asignaciones docentes en `AsignacionesDocentes` a partir de la fecha efectiva para evitar clases huérfanas.
     - Desactivar la cuenta en `Usuarios` e invalidar tokens, credenciales y sesiones en tiempo real.
     - Impedir nuevas operaciones del empleado a partir de la fecha efectiva de salida.
     - Conservar permanentemente el expediente laboral, contratos, asistencias y calificaciones históricas (prohibición de borrado físico).
     - Identificar y listar tareas pendientes (ej. entrega de equipos, traspaso de expedientes, reasignación de cursos).
  2. Coordinación y resiliencia entre microservicios:
     - No asumir transacciones atómicas distribuidas en Google Sheets. Implementar una operación coordinada, registrada paso a paso de forma idempotente con registro de estados de ejecución.
     - Si alguna etapa secundaria falla (ej. cierre de sustitución), el proceso debe quedar identificado como incompleto y permitir reanudación sin duplicar operaciones.
     - La revocación de accesos en `Usuarios` debe ejecutarse con prioridad inmediata; un fallo posterior en el cierre académico no debe reactivar el acceso del usuario desvinculado.
  3. Cierre documental y liquidación:
     - Registrar período trabajado, salarios pendientes, vacaciones acumuladas no gozadas (conforme al Art. 348 del Código de Trabajo), deducciones, indemnizaciones y prestaciones que correspondan.
     - No emitir cálculos definitivos sin validación previa y autorización de Dirección/Contabilidad.
     - Emitir registro de auditoría `EMPLOYEE_OFFBOARDED_CASCADED` conservando el autor real y, si intervino un asistente delegado, también el titular delegante.
- **Criterios de Aceptación:**
  - Una desvinculación confirmada bloquea de inmediato el inicio de sesión y las llamadas a la API desde la fecha efectiva.
  - Se invalidan tokens de sesión activos del empleado desvinculado.
  - No se eliminan físicamente expedientes, contratos, registros de asistencia ni evaluaciones de notas históricas.
  - Las adscripciones en `HistorialAdscripciones` pasan a estado inactivo.
  - Las asignaciones de clases posteriores a la fecha efectiva se cierran o marcan para reasignación.
  - Las responsabilidades organizativas y coordinaciones quedan finalizadas.
  - Una re-ejecución del proceso no duplica registros ni corrompe el historial.
  - Si una etapa falla, el sistema identifica las tareas pendientes sin reactivar las cuentas.
  - Se emite el log estructurado `EMPLOYEE_OFFBOARDED_CASCADED` con trazabilidad completa.
  - La liquidación laboral permanece en estado preliminar hasta su aprobación formal.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2284-2318; clave TASK-044; asignación única: Dirección -->

---
- **Revisión de baseline C1.904:** la tarea referencia updateEmployeeLaborStatus, pero el símbolo no existe en los ocho servicios backend actuales. Tampoco existen processEmployeeOffboarding ni EMPLOYEE_OFFBOARDED_CASCADED en el árbol backend actual. Se conserva Pendiente: antes de diseñar el coordinador saga hay que reconciliar el flujo laboral vigente, sus endpoints, identidad, tokens/sesiones y responsables de cada hoja; no se inserta una implementación paralela basada en funciones obsoletas.



<!-- ID: TASK-068 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-068] [P0] Sistema Centralizado de Correspondencia de Identificadores y Resolución de Identidades
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Completada en C3.017 en alcance de código/CI; evidencia histórica conservada en Git.
- **Orden de Ejecución:** 1
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resolveCrossReferenceIdentifier`)
  - `backend/user-service/Code.gs` (`resolveUserByLegacyId`, `auditAndReconcileIdentityInconsistencies`)
  - Hoja de cálculo maestra: Nueva hoja `CorrespondenciaIdentificadores`
  - Base de datos en IndexedDB / Caché de identidades
- **Subcapacidades Relacionadas:** F29-01, F29-05, F29-09, F29-11.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** Ninguna (Base para las demás tareas).
- **Problema Detectado y Riesgos:**
  La plataforma importa identificadores de manera plana y no conserva una relación persistente entre los identificadores originales de los sistemas anteriores y los identificadores internos actuales. Esto permite que una misma persona o entidad termine registrada varias veces cuando se importa desde fuentes diferentes o se repite una migración. También existe riesgo de colisión cuando dos estudiantes comparten nombre completo, cuando una fuente no contiene RNE o cuando los sistemas anteriores utilizan códigos internos distintos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura persistente `CorrespondenciaIdentificadores`:*
     - Columnas mínimas obligatorias:
       `[idMapeo, sistemaOrigen, tipoEntidad, idOriginalLegado, idNuevoPlataforma, institucionId, hashRegistroOrigen, fechaMigracion, versionMapeo, estadoCorrespondencia, metodoCoincidencia, nivelConfianza, migradoPor]`
     - Tipo de entidad admitido: estudiante, responsable, empleado, usuario, curso, asignatura, matrícula, cuenta, documento u otra entidad admitida.
     - Restricción única compuesta: `(sistemaOrigen, tipoEntidad, idOriginalLegado, institucionId)`.
  2. *Resolución bidireccional y referencias múltiples:*
     - Permitir que un mismo registro interno tenga varias referencias externas cuando proceda (ej. un alumno con código interno de secretaría `ALU-2018-045` y RNE de SACE `0801200512345`), sin crear registros duplicados.
     - Funciones: `resolveInternalIdFromLegacy` y `resolveLegacyIdFromInternal`.
     - Permitir búsquedas por identificador original, identificador actual, sistema de origen y entidad.
  3. *Motor de detección de coincidencias y homologación:*
     - Reconocer coincidencias exactas mediante identificadores confiables (RNE, identidad nacional o códigos únicos de origen).
     - Incorporar mecanismo de detección de posibles coincidencias cuando no existan identificadores confiables (nombres normalizados, fecha de nacimiento, responsables, historial de matrícula).
     - Clasificación rigurosa de coincidencias:
       a) Coincidencia confirmada.
       b) Coincidencia probable pendiente de revisión.
       c) Coincidencia insuficiente.
       d) Posible duplicado.
  4. *Políticas de homónimos y revisión humana obligatoria:*
     - Prohibición estricta: No fusionar automáticamente personas únicamente por compartir nombre, apellido u otros datos no exclusivos. Dos estudiantes homónimos con RNE o fecha de nacimiento diferentes permanecen como personas independientes.
     - Interfaz accesible para Secretaría o Administrador autorizado para revisar, confirmar, descartar o vincular coincidencias ambiguas.
     - Conservar el historial completo de decisiones de vinculación y las identidades originales.
  5. *Idempotencia en reimportaciones:*
     - Al reimportar, reconocer correspondencias existentes y actualizar o completar el registro relacionado sin duplicarlo.
- **Criterios de Aceptación:**
  - [x] Una reimportación del mismo archivo o registro no genera duplicados.
  - [x] Un registro institucional puede conservar múltiples identificadores de origen vinculados.
  - [x] Dos estudiantes homónimos con RNE diferentes permanecen como personas independientes.
  - [x] Los registros sin identificador confiable pueden someterse a revisión de coincidencias.
  - [x] Las coincidencias ambiguas no se fusionan automáticamente.
  - [x] Las decisiones de vinculación pueden consultarse y auditarse en bitácora.
  - [x] Las relaciones académicas, familiares y administrativas permanecen asociadas al identificador interno correcto.
  - [x] Se demuestra la resolución de identidades provenientes de, al menos, dos fuentes diferentes.
- **Estado:** Completada (código/CI); BETA-FUNC-008 Pendiente beta.

- **Cierre C3.017:** GitHub Actions run 45939436440 SUCCESS (120/120 pruebas Node.js, nueve node --check, git diff --check). El transporte de identidad y titularidad usa POST directo con sesión verificada, conforme a Normas_Desarollo.md §17.8; sin HMAC interservicio. La validación de deployments privados, dos fuentes reales y Sheets/IndexedDB en navegador permanece Pendiente beta.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3638-3673; clave TASK-073; asignación única: Dirección -->

- **Revalidación C1.383:** resolvers USER/ACCOUNTING rechazan correspondencias CONFIRMADA incompletas; búsqueda clasifica COINCIDENCIA_INSUFICIENTE; pruebas directas de ambos resolvers aprobadas por CI 42732686635. BETA-FUNC-008 queda pendiente no bloqueante por §21.5.
---

<!-- ID: TASK-073 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->

### [ ] [TASK-073] [P0] Migración Segura de Usuarios, Roles y Flujo de Activación Masiva de Cuentas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 8
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
