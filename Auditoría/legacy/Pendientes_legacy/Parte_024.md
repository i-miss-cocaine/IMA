- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-12), Matriz CAR-F34-03 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existen dos implementaciones independientes para presentar y revisar excusas estudiantiles:
  1. El servicio de usuarios registra solicitudes en `SolicitudesTramites`.
  2. El servicio académico registra justificaciones en `JustificacionesAsistencia` y es el único que actualiza `RegistrosAsistencia` (`Justificada = true`).
  Como consecuencia directa, una excusa aprobada desde el flujo administrativo en Secretaría puede no reflejarse en la asistencia académica, produciendo inconsistencias críticas entre la resolución administrativa y los registros que consultan los docentes, derivando en inasistencias injustificadas erróneas y sanciones académicas indebidas para el estudiante.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ciclo de vida unificado e inequívoco:*
     - Establecer un único ciclo de vida institucional para las justificaciones de asistencia, independientemente de la interfaz o departamento desde el que se presenten.
     - Mantener una relación relacional inequívoca entre:
       * Solicitud original (`solicitudId` / `justificacionId`).
       * Estudiante (`estudianteId` / `userId`).
       * Representante legal o tutor que la presentó.
       * Fechas y sesiones de asistencia afectadas (`fechaAusencia`, `periodo`).
       * Evidencias adjuntas (`adjuntoUrl`, hash criptográfico).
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
  - [ ] Presentar una excusa desde el portal del representante y comprobar que se conserva su identificador único durante todo el proceso.
  - [ ] Aprobarla desde el flujo administrativo y verificar que las sesiones afectadas se actualizan en `RegistrosAsistencia` (`Justificada = true` y `EstadoAsistencia = "Justificada"`).
  - [ ] Comprobar que una excusa rechazada, observada o pendiente no modifica la asistencia en ningún aula.
  - [ ] Aprobar una excusa que cubra varias fechas y verificar que solo se actualizan las sesiones comprendidas en el período autorizado.
  - [ ] Ejecutar dos veces la misma operación de aprobación y comprobar que no se duplican cambios ni registros.
  - [ ] Simular un fallo durante la sincronización y comprobar que el sistema conserva la resolución y permite completar la actualización sin duplicarla.
  - [ ] Verificar que la asistencia y el expediente muestran exactamente la misma resolución.
  - [ ] Comprobar que las modificaciones quedan registradas con fecha, responsable y solicitud de origen.
- **Dependencias:** F34-Task03 (acceso contextual docente a justificaciones resultantes), F34-Task04 (integridad criptográfica de evidencias adjuntas).
- **Estado:** [ ] Pendiente

---
---
### [TASK-106] [F34-Task04] [P0] Integridad criptográfica, versionado y protección contra sustitución de evidencias documentales
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 2 (Garantía de inmutabilidad previa a aprobaciones y firmas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitInstitutionalFormRequest`, `submitStudentAbsenceJustification`, `verifyDocumentEvidenceIntegrity`)
  - `backend/academic-service/Code.gs` (`submitAttendanceJustification`)
  - `backend/accounting-service/Code.gs`
  - Hojas de Cálculo: `SolicitudesTramites`, `JustificacionesAsistencia`, `EvidenciasDocumentales`
- **Subcapacidades Relacionadas:** F34-05, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-10), Matriz CAR-F34-05 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Los archivos adjuntos se almacenan en Google Drive y se referencian mediante URLs o IDs de archivo, pero no se calcula ni se almacena un hash SHA-256 del contenido binario recibido. Si un archivo es sustituido, editado o corrompido en el almacenamiento externo, el sistema carece de mecanismos para detectar que la evidencia actual difiere de la aportada originalmente, comprometiendo la legalidad de autorizaciones, excusas médicas y resoluciones disciplinarias.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Cálculo y persistencia de hash criptográfico SHA-256:*
     - Calcular obligatoriamente el hash SHA-256 del contenido binario de cada archivo en el momento exacto de su recepción en servidor.
     - Almacenar junto al registro documental estructurado:
       * Identificador del archivo (`evidenciaId`).
       * Identificador de la solicitud (`solicitudId`).
       * Nombre original del archivo.
       * Tipo MIME verificado.
       * Tamaño exacto en bytes.
       * Fecha y hora ISO de recepción.
       * Usuario que lo aportó (`userId`).
       * Hash criptográfico SHA-256 en hexadecimal.
       * Identificador de versión (`versionNumero`).
       * Ubicación y referencia segura de almacenamiento en Google Drive.
  2. *Auditoría activa y verificación de integridad:*
     - Comprobar la integridad del archivo al consultarlo, revisarlo o descargarlo en operaciones críticas.
     - Detectar discrepancias entre el hash del contenido actual en Drive y el hash registrado originalmente.
     - Registrar los fallos de integridad como incidencias de seguridad (`EVIDENCE_TAMPERING_DETECTED`) y evitar que el sistema presente el archivo como evidencia válida cuando no pueda verificarse.
  3. *Inmutabilidad y versionado ante subsanaciones:*
     - Impedir la sustitución silenciosa o sobrescritura de un documento que haya servido de base para aprobar o firmar una solicitud.
     - Si el solicitante aporta una fotografía o documento corregido tras una observación, almacenar una nueva versión documental vinculada (`v2`, `v3`) conservando intacta la versión previa para auditoría histórica.
     - Permitir múltiples archivos adjuntos por solicitud, conservando cada uno su propio hash y metadatos independientes.
     - Mantener la protección de privacidad de los archivos en Drive, garantizando que la comprobación de integridad no requiera hacer públicos los enlaces.
  4. *Parametrización configurable en plataforma:*
     - Ajuste institucional en `ConfiguracionInstitucional`: `BLOQUEO_AUTOMATICO_POR_DISCREPANCIA_HASH` (Valores: `ESTRICTO_BLOQUEAR_ACCESO_Y_NOTIFICAR_AUDITORIA` vs. `ADVERTENCIA_VISUAL_REVISOR`).
- **Criterios de Aceptación:**
  - [ ] Subir un archivo y comprobar que se calcula y almacena su hash SHA-256.
  - [ ] Descargar el mismo archivo y comprobar que el hash recalculado coincide exactamente.
  - [ ] Sustituir o modificar el archivo en el almacenamiento y verificar que el sistema detecta y alerta la discrepancia.
  - [ ] Presentar una nueva evidencia subsanada y comprobar que la original sigue disponible y consultable por los roles autorizados.
  - [ ] Aprobar una solicitud y comprobar que la decisión queda vinculada a los hashes de las evidencias efectivamente revisadas.
  - [ ] Verificar que un usuario sin permisos no puede sustituir ni eliminar archivos aprobados.
  - [ ] Simular un fallo al calcular o verificar el hash y comprobar que el archivo no se marca como verificado.
  - [ ] Comprobar que cada adjunto de una solicitud mantiene un identificador y hash independiente.
  - [ ] Verificar que los enlaces privados continúan protegidos contra accesos no autenticados.
  - [ ] Comprobar que las evidencias históricas pueden verificarse sin alterar su contenido ni marcas temporales.
- **Dependencias:** Almacenamiento documental existente, sistema de permisos, F34-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-107] [F34-Task03] [P0] Consulta contextual de justificaciones de asistencia para docentes mediante permisos ABAC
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
  - [ ] Un docente consulta exclusivamente las justificaciones de estudiantes matriculados en sus secciones y asignaturas activas.
  - [ ] Un docente no puede consultar justificaciones de alumnos que no pertenecen a su asignación académica (rechazo con error 403).
  - [ ] Si una excusa cubre varias asignaturas, cada docente visualiza únicamente las sesiones correspondientes a su carga horaria.
  - [ ] Alterar manualmente identificadores en la solicitud no permite eludir los filtros ABAC ni acceder a expedientes ajenos.
  - [ ] La consulta docente no expone observaciones administrativas privadas ni información sensible no pertinente.
  - [ ] El docente puede registrar constancia de conocimiento sin modificar la decisión tomada por Secretaría.
  - [ ] Todos los intentos de acceso no autorizado son auditados en `RegistroEventos`.
  - [ ] La consulta se integra en la interfaz docente sin interferir con la bandeja de tareas y entregas de aula virtual.
- **Dependencias:** F34-Task01 (unificación de justificaciones), sistema de asignaciones docentes y matrícula.
- **Estado:** [ ] Pendiente

---
---
### [TASK-108] [F34-Task02] [P0] Bandeja de salida institucional y control de entregas con acuses de recibo
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 4 (Trazabilidad y fehaciencia de comunicaciones despachadas)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getDepartmentalOutbox`, `recordDocumentDeliveryReceipt`, `recordDocumentOpenReceipt`, `sendInstitutionalDispatch`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `EntregasDocumentales`
- **Subcapacidades Relacionadas:** F34-02, F34-09, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-02), Matriz CAR-F34-02 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existe consulta de trámites enviados por usuarios mediante `getAdministrativeRequests`, pero no existe una bandeja formal de salida para que Secretaría, Dirección, Contabilidad y otros departamentos puedan controlar los documentos que emiten y verificar qué ocurrió después del envío. Actualmente no se diferencian de forma suficiente el envío solicitado, la entrega, la apertura, la lectura y la recepción formal, dejando a la institución sin respaldo legal probatorio ante citaciones o notificaciones oficiales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Bandeja de salida personal y departamental:*
