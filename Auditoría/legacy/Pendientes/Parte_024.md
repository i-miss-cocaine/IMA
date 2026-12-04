  - [ ] Registrar una recepción física en ventanilla y verificar que se vincule al expediente correcto con sus adjuntos escaneados.
  - [ ] Una modificación posterior de la plantilla no altera los documentos descargados o radicados bajo versiones previas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-103] [F33-Task02] [P0] Persistencia de Borradores en Servidor y Sincronización Multidispositivo
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`saveFormDraftSubmission`, `getFormDraftSubmission`, `discardFormDraft`, `resolveDraftConcurrencyConflict`)
  - `js/student.js`, `js/ui-common.js`
  - Hoja: `BorradoresTramites`
- **Subcapacidades Relacionadas:** F33-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-04) y Plan de Implementación F33-Task02.
- **Problema Detectado y Riesgos:**
  Los borradores se conservan principalmente en `LocalStorage`. Esto permite recuperar el trabajo en el mismo navegador, pero no garantiza continuidad entre dispositivos y expone al usuario a perder información si limpia los datos del navegador, cambia de equipo o utiliza otra sesión.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Persistencia de borradores en el backend (`BorradoresTramites`):*
     - Estructura: `[draftId, formId, versionFormulario, userId, estudianteId, respuestasJSON, adjuntosTemporalesJSON, fechaCreacion, fechaUltimaModificacion, estadoBorrador, versionEdicion, fechaUltimoGuardadoConfirmado]`.
     - Permitir iniciar el trámite en una computadora y continuarlo en un teléfono móvil recuperando datos y adjuntos.
  2. *Autoguardado inteligente y estados de sincronización:*
     - Autoguardado tras cambios relevantes, cambio de sección o abandono de campo sin saturar la red con peticiones por tecla.
     - Indicador visual claro del estado: `Guardando...`, `Guardado`, `Pendiente de sincronización` o `Error de conexión`.
     - Guardado manual explícito como alternativa para el usuario.
  3. *Control de concurrencia y recuperación ante fallos de conexión:*
     - Control mediante número de versión de edición (`versionEdicion`). Detectar y advertir si dos sesiones modifican el mismo borrador antes de sobrescribir.
     - Mantener cambios locales temporalmente si se interrumpe la red, sincronizando al reanudar sin duplicar registros.
     - Distinguir archivos adjuntos temporales de los archivos formalmente presentados con la solicitud definitiva.
     - Reglas de expiración y limpieza automática de borradores abandonados (configurable, por defecto 30 días, `DIAS_EXPIRACION_BORRADORES`).
     - Tratamiento ante cambios de versión del formulario: advertir si el borrador necesita actualización o migración.
     - Privacidad estricta: los borradores solo son accesibles por su propietario y no aparecen en bandejas de solicitudes recibidas.
- **Criterios de Aceptación:**
  - [ ] Iniciar un formulario en computadora, guardar y recuperarlo intacto desde un teléfono móvil con la misma cuenta.
  - [ ] Borrar los datos del navegador local y comprobar que el borrador del servidor sigue disponible para su recuperación.
  - [ ] Interrumpir la conexión durante la edición y verificar que se informe qué cambios están pendientes sin perder datos.
  - [ ] Abrir el mismo borrador en dos sesiones simultáneas y comprobar que se detecta el conflicto de edición.
  - [ ] Un usuario no puede consultar borradores de otros estudiantes manipulando identificadores de petición.
  - [ ] Al presionar enviar formalmente, el borrador se convierte en solicitud definitiva sin duplicidad de datos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-104] [F33-Task03] [P0] Subsanación Granular y Congelamiento de Campos Validados
- **Orden de Ejecución:** 3
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`requestFormCorrectionStep`, `submitFormCorrectionRevision`, `validateSubsanacionPermissions`)
  - `js/student.js`
  - Hoja: `SolicitudesTramites`, `RevisionesDecisionesTramite`
- **Subcapacidades Relacionadas:** F33-10, F33-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-10) y Plan de Implementación F33-Task03.
- **Problema Detectado y Riesgos:**
  La plataforma permite solicitar correcciones mediante `SOLICITAR_CORRECCION` y el estado `Requiere_Informacion`, pero la reapertura del formulario no garantiza que únicamente puedan modificarse los campos observados. Esto expone información ya validada a cambios innecesarios o no autorizados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Mecanismo de observaciones vinculadas a campos y adjuntos:*
     - Registrar por observación: campo/sección/documento observado, valor original, motivo, instrucción de subsanación, revisor responsable, fecha de solicitud, plazo límite de respuesta y estado de la observación.
  2. *Reapertura dirigida y congelamiento de datos válidos:*
     - Habilitar para edición exclusivamente los campos o documentos observados.
     - Bloquear en modo solo lectura (`read-only`) todos los campos previamente validados, tanto en interfaz como mediante validación estricta en el backend.
     - Permitir observaciones generales sin que ello habilite automáticamente la edición de todo el formulario.
     - Estados individuales por observación: `Pendiente`, `Corregida`, `Validada`, `No_Subsanada`.
  3. *Comparación de versiones e impacto en aprobaciones:*
     - Al reenviar, generar nueva versión de las respuestas conservando el `solicitudId` original e indexar en el historial.
     - Presentar al revisor un comparador visual que destaque: campos modificados, valores previos vs nuevos y archivos sustituidos.
     - Permitir aceptar o rechazar individualmente cada subsanación.
     - Regla de impacto en aprobaciones previas: cambios menores (datos de contacto) no reinician aprobaciones sustantivas previas; cambios sustantivos reactivan únicamente las etapas del flujo afectadas (`REINICIO_SELECTIVO_APROBACIONES`).
- **Criterios de Aceptación:**
  - [ ] Solicitar la corrección de un único campo y comprobar que solo ese control quede editable en la interfaz del usuario.
  - [ ] Intentar modificar un campo bloqueado mediante petición directa a la API; el servidor rechaza la modificación.
  - [ ] Corregir un dato y verificar que el valor anterior se conserve intacto en el historial para auditoría.
  - [ ] Reenviar la solicitud corregida conservando el identificador único del expediente.
  - [ ] El revisor puede comparar las versiones y confirmar que cada observación fue atendida satisfactoriamente.
- **Estado:** [ ] Pendiente

---
---
### [TASK-105] [F34-Task01] [P0] Unificación del ciclo de vida de las justificaciones de asistencia y sincronización con los registros académicos
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 1 (Dependencia base para sincronización académica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitStudentAbsenceJustification`, `reviewAbsenceJustification`, `updateRequestStatus`)
  - `backend/academic-service/Code.gs` (`submitAttendanceJustification`, `reviewAttendanceJustification`, `RegistrosAsistencia`, `SesionesAsistencia`, `JustificacionesAsistencia`)
  - Hojas de Cálculo: `SolicitudesTramites`, `JustificacionesAsistencia`, `RegistrosAsistencia`, `SesionesAsistencia`
- **Subcapacidades Relacionadas:** F34-01, F34-07, F34-12.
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
