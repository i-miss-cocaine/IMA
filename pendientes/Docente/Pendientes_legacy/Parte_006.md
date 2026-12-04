       * Revisiones y decisiones (`revisadoPor`, `observacionesAdmin`).
       * Resolución final (`EstadoRevision`).
       * Registros académicos actualizados (`RegistrosAsistencia`).
  2. *Sincronización académica atómica sin re-captura manual:*
     - La aprobación administrativa en `reviewAbsenceJustification` (o mediante `processWorkflowDecision`) debe producir automáticamente la actualización académica correspondiente en `RegistrosAsistencia` sin requerir que Secretaría vuelva a registrar manualmente la justificación en otro módulo.
     - La actualización debe afectar exclusivamente las fechas y sesiones comprendidas en la justificación aprobada.
     - En solicitudes que cubran varios días o períodos extendidos, identificar con precisión las sesiones de clase afectadas (`SesionesAsistencia`) y aplicar la justificación únicamente a las que correspondan.
  3. *Segregación estricta de estados y justificaciones parciales:*
     - Una solicitud en estado pendiente, observada o rechazada bajo ninguna circunstancia debe modificar los registros de asistencia como si estuviera aprobada.
     - Conservar en el modelo la distinción entre:
       * Justificación recibida.
       * Justificación en revisión.
       * Justificación aprobada.
       * Inasistencia justificada.
       * Inasistencia todavía pendiente de justificar.
     - Permitir resoluciones administrativas con *justificación parcial*, cuando solo algunas fechas o sesiones del rango solicitado hayan sido aceptadas y validadas por Secretaría.
  4. *Idempotencia, prevención de duplicados y reversibilidad:*
     - Evitar que una misma aprobación repetida actualice dos veces los mismos registros de asistencia.
     - Asegurar que la anulación, revocación o rechazo posterior de una justificación revierta coherentemente el estado de la asistencia a su condición original previa (`Inasistencia Injustificada`) sin borrar la evidencia histórica.
     - Registrar los resultados de la sincronización y registrar en log estructurado los fallos que impidan actualizar la asistencia.
     - Permitir reintentar una sincronización fallida sin duplicar registros ni alterar decisiones anteriores.
  5. *Parametrización configurable en plataforma:*
     - En caso de discrepancias entre políticas institucionales, incorporar en `ConfiguracionInstitucional`:
       * `JUSTIFICACION_IMPACTO_AUTOMATICO_ASISTENCIA`: Valores `INMEDIATO_AL_APROBAR_SECRETARIA` (por defecto) vs. `REQUIERE_CONFORMIDAD_PREVIA_DOCENTE`.
       * `PERMITIR_JUSTIFICACION_PARCIAL_DIAS`: Valores `HABILITADO` (permite aprobar días seleccionados del rango) vs. `TODO_O_NADA` (exige aprobar o rechazar el bloque completo).
- **Criterios de Aceptación:**
  - [x] Presentar una excusa desde el portal del representante y comprobar que se conserva su identificador único durante todo el proceso.
  - [x] Aprobarla desde el flujo administrativo y verificar que las sesiones afectadas se actualizan en `RegistrosAsistencia` (`Justificada = true` y `EstadoAsistencia = "Justificada"`).
  - [x] Comprobar que una excusa rechazada, observada o pendiente no modifica la asistencia en ningún aula.
  - [x] Aprobar una excusa que cubra varias fechas y verificar que solo se actualizan las sesiones comprendidas en el período autorizado.
  - [x] Ejecutar dos veces la misma operación de aprobación y comprobar que no se duplican cambios ni registros.
  - [x] Simular un fallo durante la sincronización y comprobar que el sistema conserva la resolución y permite completar la actualización sin duplicarla.
  - [x] Verificar que la asistencia y el expediente muestran exactamente la misma resolución.
  - [x] Comprobar que las modificaciones quedan registradas con fecha, responsable y solicitud de origen.
- **Dependencias:** F34-Task03 (acceso contextual docente a justificaciones resultantes), F34-Task04 (integridad criptográfica de evidencias adjuntas).
- **Estado:** [x] Completada en código/CI; aceptación beta pendiente.


- **Implementación verificada:** ciclo USER → ACADEMIC canónico con ID estable, representante/estudiante, evidencia SHA-256 y metadatos; fechas múltiples y resolución exacta de sesiones; sincronización idempotente/reconciliable bajo bloqueo; aprobación total o parcial por sesión; rechazo/observación sin mutación de asistencia; revocación reversible; historial y proyección administrativa coherentes.
- **Políticas institucionales:** se añadieron JUSTIFICACION_IMPACTO_AUTOMATICO_ASISTENCIA y PERMITIR_JUSTIFICACION_PARCIAL_DIAS en ConfiguracionInstitucional, con acción de configuración exclusiva de Administrador/Director. La política REQUIERE_CONFORMIDAD_PREVIA_DOCENTE valida constancias CONFORMIDAD y su hash antes de aprobar.
- **Interfaz:** portal familiar acepta rangos de fechas; bandeja de Secretaría permite consultar, revisar, aprobar, aprobar parcialmente, rechazar y abrir evidencia privada; el panel docente muestra todas las fechas afectadas.
- **Archivos:** backend/user-service/Code.gs, backend/academic-service/Code.gs, js/student.js, js/teacher.js, js/secretary.js, dashboard-secretaria.html, tests/security/academic-absence-justification-canonical.test.js, tests/security/academic-teacher-justification-abac.test.js.
- **Verificación:** Department Scope Contract run 43742077374 SUCCESS (Node.js 24; contratos canónico, parcial, multi-fecha, idempotencia, recuperación y ABAC docente; sintaxis Apps Script/JS y clientes); Identity Mapping and Transport Security run 43742077382 SUCCESS. Los contratos USER de cola/aislamiento y puente parcial también PASS.
- **Límite:** no se desplegó Apps Script ni se ejecutaron operaciones contra Sheets/Drive productivos. BETA-FUNC-103 queda pendiente de ejecución manual en entorno beta con usuarios y datos sintéticos.
- **Evidencia de cierre:** checkpoint C1.754; HEAD de implementación 3aa12165290ef2daa6f6e709ed879f967a96baa6.- **Reconciliación C3.034:** se conserva la evidencia de cierre C1.754; la suite vigente Developer Service Registry (1,293/1,293) e IMA Critical Data Operations (134/134) sigue PASS. No se repitió el trabajo ya implementado. BETA-FUNC-103 permanece pendiente para Apps Script/Sheets/Drive reales.
<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4832-4881; clave TASK-107; asignación única: Docente -->

---

<!-- ID: TASK-107 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [x] [TASK-107] [P0] Consulta contextual de justificaciones de asistencia para docentes mediante permisos ABAC
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 3 (Control de acceso basado en atributos y privacidad docente)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`getTeacherStudentJustifications`)
  - `backend/user-service/Code.gs`
  - `js/teacher.js`
  - `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F34-01, F34-04, F34-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-11), Matriz CAR-F34-04 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los docentes no disponen de una consulta específica que les permita visualizar las justificaciones de inasistencia de los estudiantes matriculados en sus asignaturas. La protección contextual para padres ya está implementada, pero falta extender el acceso a los docentes según sus asignaciones académicas efectivas. Si se les concediera acceso global verían expedientes de otros grupos y notas privadas, y si no se les concede quedan desinformados del motivo de la inasistencia.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Control de acceso basado en atributos (ABAC):*
     - Incorporar la consulta `getTeacherStudentJustifications(payload)` validando en backend la relación entre:
       * Docente autenticado (`_verifiedUserId`).
       * Asignaturas que imparte (`AsignacionesDocentes`).
       * Secciones o grupos asignados activamente.
       * Estudiantes matriculados en sus listas (`MatriculasEstudiantes`).
       * Fechas y sesiones de clase afectadas (`SesionesAsistencia`).
     - La consulta debe limitarse estrictamente a los estudiantes asignados en el período lectivo correspondiente.
     - Cuando una justificación afecte varias asignaturas impartidas por distintos docentes, cada docente debe consultar únicamente las sesiones que le corresponden en su horario.
  2. *Segregación de confidencialidad y datos sensibles:*
     - Mostrar únicamente la información indispensable para la función docente:
       * Nombre del estudiante y grado/sección.
       * Fecha o período justificado.
       * Estado de la solicitud (`Aprobada`, `Pendiente`, `Rechazada`).
       * Resultado de la revisión administrativa.
       * Observaciones públicas de Secretaría.
       * Evidencias autorizadas para conocimiento docente.
     - Ocultar estrictamente notas administrativas internas, detalles clínicos reservados, información médica innecesaria o disputas de custodia legal familiar.
  3. *Constancia de conocimiento docente:*
     - Permitir que el docente registre una constancia digital de conocimiento o conformidad sobre la inasistencia justificada sin alterar la resolución emitida por Secretaría.
     - Mantener el acceso contextual histórico cuando el docente cambie de sección o finalice el período académico según las directrices institucionales.
  4. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `DOCENTE_VISIBILIDAD_EVIDENCIAS_MEDICAS` (Valores: `SOLO_DICTAMEN_SECRETARIA` [recomendado por privacidad] vs. `PERMITIR_VER_CONSTANCIA_MEDICA_COMPLETA`).
- **Criterios de Aceptación:**
  - [x] Un docente consulta exclusivamente las justificaciones de estudiantes matriculados en sus secciones y asignaturas activas.
  - [x] Un docente no puede consultar justificaciones de alumnos que no pertenecen a su asignación académica (rechazo con error 403).
  - [x] Si una excusa cubre varias asignaturas, cada docente visualiza únicamente las sesiones correspondientes a su carga horaria.
  - [x] Alterar manualmente identificadores en la solicitud no permite eludir los filtros ABAC ni acceder a expedientes ajenos.
  - [x] La consulta docente no expone observaciones administrativas privadas ni información sensible no pertinente.
  - [x] El docente puede registrar constancia de conocimiento sin modificar la decisión tomada por Secretaría.
  - [x] Todos los intentos de acceso no autorizado son auditados en `RegistroEventos`.
  - [x] La consulta se integra en la interfaz docente sin interferir con la bandeja de tareas y entregas de aula virtual.
- **Dependencias:** F34-Task01 (unificación de justificaciones), sistema de asignaciones docentes y matrícula.
- **Estado:** [x] Completada en código/CI; BETA-FUNC-170 pendiente para validación en Apps Script/Sheets/Drive reales.
- **Evidencia de cierre C3.035:** commits ada1e02, f8d201d, 8a8a45a, 95bee35, 27c1c6d, 4de432b y e109467; contratos ABAC y runtime; Developer Service Registry 1,316/1,316 PASS y Critical Data Operations 134/134 PASS.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5756-5787; clave TASK-131; asignación única: Docente -->

---

<!-- ID: TASK-131 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-131] [P0] Persistencia server-side de preferencias y progreso de aprendizaje por usuario
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Sincronización multi-dispositivo y aislamiento de usuario)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUserHelpPreferences`, `saveUserHelpPreference`, `resetUserHelpPreferences`)
  - `js/ui-common.js`
  - Hoja de Cálculo: `PreferenciasUsuario`, `PreferenciasAyudaUsuario`
- **Subcapacidades Relacionadas:** F38-08, F38-09, F38-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-09), Matriz CAR-F38-09 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El progreso de las guías se guarda exclusivamente mediante `localStorage` (`guide_progress_` + tourKey). Si el usuario cambia de computadora, ingresa desde un teléfono o limpia la caché, los tours se reinician indiscriminadamente, mientras que dos cuentas que compartan un mismo navegador heredan o sobreescriben indebidamente sus estados de aprendizaje.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Persistencia server-side asociada a la cuenta:*
     - Incorporar persistencia de preferencias en el backend del servicio de usuarios, utilizando la hoja `PreferenciasUsuario` (o `PreferenciasAyudaUsuario`).
     - Almacenar por registro: `UserId`, `ModuloOFuncionId`, `TourOConsejoId`, `EstadoVisualizacion`, `PasoAlcanzado`, `VersionContenidoConsultada`, `FechaUltimaActualizacion`, `FechaSincronizacion`.
     - Distinguir los estados: `Pendiente`, `Presentado`, `EnCurso`, `Finalizado`, `Descartado`, `Restablecido`.
     - Vincular estrictamente cada registro al `_verifiedUserId` autenticado en la sesión activa.
  2. *Sincronización resiliente con soporte offline y migración:*
     - Al iniciar sesión, recuperar las preferencias del servidor y mantener caché local para una respuesta ágil.
     - Al descartar o completar una guía, actualizar el servidor de forma asíncrona e idempotente; si la red falla, encolar el cambio para la siguiente reconexión sin bloquear al usuario.
     - Migración segura: recuperar los estados de `localStorage` cuando el usuario autenticado pueda asociarse inequívocamente con ellos, evitando mezclar cuentas en equipos compartidos.
- **Criterios de Aceptación:**
  - [ ] Descartar un consejo o tour en un dispositivo se refleja de inmediato en otro dispositivo al iniciar sesión con la misma cuenta.
  - [ ] Limpiar los datos locales o caché del navegador no reinicia los tours ya completados en el servidor.
  - [ ] Dos cuentas distintas que inicien sesión en el mismo equipo mantienen estados de ayuda totalmente independientes.
  - [ ] Un usuario no puede consultar ni modificar preferencias de ayuda de otra cuenta.
  - [ ] Una interrupción de conexión conserva los cambios pendientes de forma recuperable.
- **Dependencias:** Sistema de autenticación en `user-service`.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7920-7948; clave TASK-191; asignación única: Docente -->

---

<!-- ID: TASK-496 | Fuentes: Pendientes.md -->
### [ ] [TASK-496] [P0] Restringir perfiles, tutores y trámites al ámbito docente autenticado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Crítica).
- **Componentes Afectados:** backend/user-service/Code.gs; hojas AsignacionesDocentes y RelacionesFamiliares.
- **Origen del Hallazgo:** AUD-NG-217 / TAREA-F4-P0-02.
- **Dependencias Principales:** validateContextualAccess, ROLE_PERMISSIONS, getUserInfo, getGuardianStudents, getAdministrativeRequests, submitAdministrativeRequest, asignaciones activas de profesor.
- **Problema Detectado:** Los handlers autorizados para Profesor confían en identificadores de usuario/tutor/estudiante enviados por el cliente y no limitan la consulta/escritura a estudiantes asignados al docente.
- **Requisitos de Corrección:** Derivar el profesor desde claims verificados; recuperar asignaciones activas y matrículas vigentes; restringir perfiles, vínculos de tutores y trámites al ámbito docente; derivar el solicitante de trámites desde el token; rechazar IDs ajenos y registrar intentos.
