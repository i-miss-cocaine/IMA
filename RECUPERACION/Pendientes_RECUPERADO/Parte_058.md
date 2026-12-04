  La plataforma permite consultar solicitudes con filtros básicos, pero carece de una consola administrativa integral para gestionar el volumen operativo desde Secretaría y Dirección. La falta de semáforos de vencimiento, prioridades y carga de trabajo dificulta priorizar solicitudes urgentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Bandeja operativa centralizada por vistas de estado:*
     - Segmentación: `Recibidas_Sin_Clasificar`, `Pendientes_Asignacion`, `Asignadas_A_Mi`, `En_Revision`, `Observadas_Esperando_Familia`, `Pendientes_Firma`, `Vencidas`, `Aprobadas` y `Archivadas`.
     - Filtros combinables: tipo de trámite, departamento, estado, prioridad, responsable, estudiante, grado/sección y rango de fechas.
     - Búsqueda instantánea por identificador (`SOL-FRM-...`), DNI del estudiante o nombre del apoderado.
  2. *Semáforos de SLA y control de tiempos hábiles:*
     - Indicadores visuales de cumplimiento: Verde (`En plazo`), Amarillo (`Próximo a vencer < 4h`), Rojo (`Vencido`).
     - Cálculo de plazos en horas o días hábiles conforme al calendario institucional (excluyendo fines de semana y feriados).
     - Suspensión del cómputo de SLA mientras el trámite esté en espera de información por parte del solicitante (`Requiere_Informacion`), reanudándose al recibir la corrección.
  3. *Acciones masivas y optimización de rendimiento:*
     - Acciones masivas controladas para asignar responsables, clasificar o cambiar prioridad.
     - Paginación y carga progresiva en servidor para manejar miles de solicitudes sin degradación en el navegador.
     - Métricas de carga de trabajo por funcionario y departamento para balanceo operativo.
- **Criterios de Aceptación:**
  - [ ] Secretaría y Dirección pueden filtrar, buscar y gestionar solicitudes en una consola unificada.
  - [ ] Los vencimientos por SLA se calculan con precisión respetando días hábiles y suspensiones justificadas.
  - [ ] Las solicitudes vencidas se destacan con alertas visuales y permiten reasignación inmediata.
  - [ ] Las acciones masivas se aplican exclusivamente a los registros seleccionados sin afectar expedientes ajenos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-311] [F33-Task05] [P1] Motor de Distribución Dinámica, Asignación Automática y Delegación Temporal
- **Orden de Ejecución:** 6
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`assignRequestToResponsible`, `reassignDepartmentalRequest`, `evaluateRequestRoutingRules`)
  - Hoja: `FlujosAprobacion`, `SolicitudesTramites`, `DelegacionesResponsabilidad`
- **Subcapacidades Relacionadas:** F33-08, F33-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-08, F33-09) y Plan de Implementación F33-Task05.
- **Problema Detectado y Riesgos:**
  Los flujos actuales asignan responsables de forma estática. No existe distribución automática según características del expediente (ej. enrutar solicitudes al coordinador del nivel Primaria o Secundaria) ni delegación automática de atribuciones ante ausencias o vacaciones de funcionarios.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Reglas de distribución y balanceo automático:*
     - Criterios de enrutamiento: departamento competente, grado académico, nivel, jornada, sede o categoría del trámite.
     - Métodos de asignación: a una persona específica, a un grupo de trabajo, a una cola departamental o por distribución equitativa de carga de trabajo (round-robin balanceado).
  2. *Delegaciones temporales por ausencia:*
     - Configurar usuario titular, delegado, período de vigencia (inicio y fin), tipos de trámites cubiertos y facultades delegadas.
     - Durante la vigencia, redirigir automáticamente nuevas asignaciones al sustituto y permitirle despachar la bandeja del titular.
     - Registro de doble identidad: asentar en auditoría que la decisión fue tomada por el delegado en representación del titular.
     - Prevención de delegaciones circulares o a usuarios inactivos sin permisos.
  3. *Reglas de escalamiento por vencimiento de SLA:*
     - Si una solicitud permanece desatendida al alcanzar el 80% del tiempo límite, notificar al supervisor o elevar su prioridad automáticamente.
- **Criterios de Aceptación:**
  - [ ] Las solicitudes se dirigen automáticamente al departamento o coordinador correspondiente según el grado del estudiante.
  - [ ] Las delegaciones programadas se activan y expiran en las fechas estipuladas sin intervención manual.
  - [ ] El sustituto solo puede actuar dentro del alcance expresamente delegado.
  - [ ] El escalamiento ante vencimiento de plazos notifica a los supervisores correspondientes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-312] [F33-Task06] [P1] Validaciones Cruzadas Institucionales y Detección Inteligente de Trámites Duplicados
- **Orden de Ejecución:** 7
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`validateCrossInstitutionalRequestRules`, `detectDuplicateActiveRequests`)
  - `backend/academic-service/Code.gs`
  - Hoja: `SolicitudesTramites`, `ExpedientesEstudiantes`
- **Subcapacidades Relacionadas:** F33-05, F33-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-05, F33-07) y Plan de Implementación F33-Task06.
- **Problema Detectado y Riesgos:**
  Padres o estudiantes pueden enviar reiteradas veces la misma solicitud de constancia o excusa por desconocimiento del estado de su trámite anterior, saturando las colas con solicitudes idénticas activas o ingresando datos contradictorios con el expediente escolar.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Validación cruzada contra datos maestros institucionales:*
     - Contrastar respuestas contra `ExpedientesEstudiantes`, matrículas activas y parentesco registrado en `RelacionesFamiliares`.
     - Clasificar resultados: coincidencia, discrepancia informativa o inconsistencia bloqueante.
     - Comportamiento configurable por campo ante discrepancias (`BLOQUEAR_ENVIO`, `ADVERTIR_USUARIO`, `SOLICITAR_REVISION_ADMINISTRATIVA`).
  2. *Detección inteligente de trámites duplicados activos:*
     - Analizar titular, tipo de trámite, período académico y ventana temporal configurable.
     - Advertir al usuario si ya tiene una solicitud idéntica en estado `Enviada`, `En_Revision` o `Requiere_Informacion`, ofreciendo consultarla en vez de duplicarla.
     - Permitir al personal administrativo marcar un duplicado como legítimo, duplicado confirmado o cancelado con motivo justificado.
     - Concurrencia atómica para evitar que dos envíos simultáneos superen la validación por condición de carrera.
- **Criterios de Aceptación:**
  - [ ] Detecta inconsistencias con el expediente académico y aplica la regla configurada antes del envío.
  - [ ] Identifica solicitudes duplicadas activas y emite advertencia clara al usuario.
  - [ ] Dos envíos simultáneos no generan trámites duplicados no permitidos.
  - [ ] Las validaciones cruzadas no exponen datos privados de otros estudiantes en los mensajes de error.
- **Estado:** [ ] Pendiente

---
---
### [TASK-313] [F33-Task07] [P1] Fortalecimiento de la Trazabilidad Documental, Integridad Criptográfica y Ciclo de Vida de Firmas
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `verifyDocumentSignatureIntegrity`, `getCompleteRequestDossierAuditTrail`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `SolicitudesTramites`, `RevisionesDecisionesTramite`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`
- **Subcapacidades Relacionadas:** F33-12, F33-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-12, F33-14) y Plan de Implementación F33-Task07.
- **Problema Detectado y Riesgos:**
  Se requiere consolidar la relación indisoluble entre la solicitud original, sus evidencias adjuntas, las subsanaciones intermedias, las firmas electrónicas registradas y el documento final PDF emitido con CUV, certificando que el archivo final no haya sufrido alteraciones posteriores.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Integridad criptográfica mediante Hash SHA-256:*
     - Calcular el hash SHA-256 sobre los bytes exactos del documento final PDF firmado y registrarlo en `FirmasConformidades`.
     - Comprobación de integridad: al consultar o descargar el documento, recalcular el hash; si difiere, alertar sobre alteración documental.
     - Vincular cada firma a la versión exacta del documento; si el trámite sufre correcciones posteriores, la firma anterior no convalida la nueva versión.
  2. *Expediente documental institucional unificado (Legajo Digital):*
     - Ficha consolidada que integra: solicitud original, versiones de subsanación, evidencias adjuntas, historial de decisiones de revisores con marcas de tiempo, firmas registradas y PDF emitido con su CUV y correlativo anual.
     - Consulta pública del CUV que certifique autenticidad sin revelar datos confidenciales protegidos.
- **Criterios de Aceptación:**
  - [ ] El hash SHA-256 coincide exactamente con el archivo almacenado en Drive.
  - [ ] Cualquier alteración manual del archivo PDF firmado es detectada por el verificador de integridad.
  - [ ] Una firma registrada no puede reutilizarse en otra versión o trámite distinto.
  - [ ] El expediente unificado permite auditar el ciclo de vida completo de principio a fin.
- **Estado:** [ ] Pendiente

---
---
### [TASK-314] [F34-Task05] [P1] Historial de asignaciones, reasignaciones y revisión individual o colegiada
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 5 (Coordinación administrativa multidepartamental)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`reassignAdministrativeRequest`, `getWorkflowHistory`, `saveApprovalWorkflow`, `processWorkflowDecision`)
  - Hoja de Cálculo: `HistorialAsignacionesTramites`, `FlujosAprobacion`
- **Subcapacidades Relacionadas:** F34-04, F34-07, F34-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-04), Matriz CAR-F34-07 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El sistema permite modificar el responsable mediante `siguienteAsignadoA` y `updateRequestStatus`, pero no conserva un historial estructurado de los traspasos (se sobrescribe el responsable actual). Tampoco existe soporte para asignar un trámite a varios responsables que deban revisar o aprobar de forma concurrente o colegiada (ej. Secretaría + Orientación + Dirección), arriesgando aprobaciones unilaterales en trámites que requieren consenso.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Bitácora estructurada de asignaciones y traspasos:*
     - Registrar en la hoja `HistorialAsignacionesTramites`:
       * Identificador de asignación (`asignacionId`).
       * Documento o solicitud (`solicitudId`).
       * Departamento de origen y departamento de destino.
       * Responsable anterior y nuevo responsable (`userId`).
       * Usuario que ordenó la asignación o traspaso.
       * Fecha y hora ISO exacta.
       * Motivo fundamentado del cambio.
       * Tipo de asignación: inicial, reasignación, delegación temporal o transferencia departamental.
     - Validar que el usuario destinatario esté activo en el sistema y pertenezca al departamento correspondiente antes de procesar el traspaso.
  2. *Revisión colegiada y reglas de aprobación configurables:*
     - Permitir asignar un trámite a múltiples responsables concurrentes o secuenciales.
     - Implementar motor de resolución según reglas configurables en el flujo:
       * `TODOS_DEBEN_APROBAR` (unanimidad obligatoria).
       * `BASTA_UNO` (primer responsable que apruebe libera el trámite).
       * `MAYORIA_SIMPLE` (más del 50% de las decisiones emitidas deben ser favorables).
       * `NUMERO_FIJO` (requiere un mínimo de N aprobaciones).
     - Mostrar qué responsables ya completaron su intervención y cuáles siguen pendientes en la bandeja de trabajo.
     - Evitar que una decisión individual cierre o apruebe definitivamente un proceso que requiere múltiples aprobaciones colegiadas.
     - Registrar delegaciones temporales de funciones con fecha de inicio y caducidad automática.
  3. *Parametrización configurable en plataforma:*
     - Ajuste por tipo de trámite en `FlujosAprobacion`: `REGLA_APROBACION_COLEGIADA` (`TODOS`, `UNO`, `MAYORIA`) y `PERMITIR_REASIGNACION_POR_REVISOR` (Valores: `SOLO_SUPERVISOR_O_ADMIN`, `CUALQUIER_INTEGRANTE_DEPARTAMENTO`).
- **Criterios de Aceptación:**
  - [ ] Asignar una solicitud y comprobar que se registra autor, destinatario, fecha y departamento en la bitácora.
  - [ ] Reasignar la solicitud y verificar que se conservan el responsable anterior y el motivo sin sobrescribir la historia.
  - [ ] Intentar asignar a un usuario inactivo o ajeno al departamento y comprobar que la operación es rechazada.
  - [ ] Asignar un documento a varios responsables colegiados y verificar que cada uno registra su decisión independiente.
  - [ ] Comprobar que una aprobación individual no finaliza un trámite configurado como unánime o colegiado.
  - [ ] Verificar que una regla de mayoría simple se resuelve de forma matemáticamente exacta al registrar las decisiones.
  - [ ] Comprobar que las delegaciones temporales expiran automáticamente pasada la fecha límite autorizada.
  - [ ] Consultar el historial y comprobar la secuencia cronológica completa de traspasos y decisiones colegiadas.
- **Dependencias:** Motor de flujos de aprobación, sistema de usuarios y departamentos, F34-Task08.
- **Estado:** [ ] Pendiente

---
---
### [TASK-315] [F34-Task09] [P1] Observaciones granulares y subsanación por campo o documento
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 6 (Subsanación quirúrgica sin reproceso global)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`processWorkflowDecision`, `submitFormCorrection`, `getWorkflowHistory`)
  - `js/student.js`, `js/teacher.js`
  - Hoja de Cálculo: `ObservacionesSubsanacionTramite`, `RevisionesDecisionesTramite`
- **Subcapacidades Relacionadas:** F34-05, F34-07, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-05) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El motor de decisiones actual permite registrar observaciones públicas e internas, pero no ofrece un mecanismo para marcar un campo, dato o archivo específico como observado. Esto obliga a los funcionarios a devolver o rechazar la solicitud completa, forzando a las familias a llenar de nuevo todo el formulario o volver a subir documentos que ya estaban correctos, generando fricción y retrasos operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Marcado quirúrgico de observaciones:*
     - Permitir vincular una observación a un elemento concreto del expediente:
       * Un campo específico del formulario dinámico.
       * Un archivo adjunto o evidencia particular (ej. fotografía ilegible de carnet).
       * Una fecha o período determinado.
       * La solicitud completa en casos generales.
     - Registrar para cada elemento observado: campo afectado, motivo de la observación, fecha límite de subsanación y si es subsanable o definitivo.
  2. *Bloqueo de campos validados y subsanación focalizada:*
     - Al entrar en estado `Requiere Corrección`, bloquear contra edición los campos y archivos que ya fueron validados y aceptados por el revisor, permitiendo al solicitante editar únicamente los elementos explícitamente observados.
     - Conservar las respuestas originales y generar una nueva versión vinculada para las correcciones aportadas.
     - Permitir al solicitante responder puntualmente a cada observación con comentarios o nuevas evidencias.
