- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Reglas de validación unificadas por campo:*
     - Obligatoriedad (requerido/opcional), longitud mínima y máxima de texto.
     - Límites numéricos (mínimo, máximo, cantidad fija de decimales).
     - Máscaras de entrada y patrones regex para DNI/identidad, teléfonos y correos.
     - Restricciones de fechas (ej. fecha de fin posterior a fecha de inicio, prohibir fechas futuras).
     - Cantidad mínima y máxima de selecciones en casillas y listas.
  2. *Validación cruzada institucional y de backend:*
     - Validar que códigos de matrícula o IDs de estudiantes existan legítimamente en el sistema institucional.
     - Las mismas reglas configuradas en la plantilla se aplican en: editor, formulario web de captura, guardado de borradores y generación definitiva del PDF.
     - El backend valida obligatoriamente la carga útil antes de permitir la emisión oficial con CUV.
     - Mensajes de error contextuales que señalan con precisión el campo defectuoso y cómo corregirlo, conservando los datos válidos previamente ingresados.
- **Criterios de Aceptación:**
  - [ ] Se impide la emisión de cualquier documento si existen campos obligatorios vacíos o formatos inválidos.
  - [ ] Las solicitudes directas a la API que contengan datos no conformes son rechazadas por el backend.
  - [ ] Los mensajes de error identifican claramente el campo con problemas y no borran los datos válidos.
- **Estado:** [ ] Pendiente

---
---
### [TASK-308] BLOQUE 2. BANDEJAS OPERATIVAS, ASIGNACIÓN Y CONTROL DE TIEMPOS (P1)

---
### [TASK-309] [F33-Task10] [P1] Suite Automatizada de Pruebas del Ciclo de Vida de Trámites y Regresión
- **Orden de Ejecución:** 4
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs` (`runInstitutionalFormsLifecycleRegressionSuite`)
- **Subcapacidades Relacionadas:** F33-14, F33-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección F (F24-01 a F24-24) y Plan de Implementación F33-Task10.
- **Problema Detectado y Riesgos:**
  Las pruebas actuales no se encuentran consolidadas en una suite específica y automatizada que certifique de forma continua que las mejoras en borradores, subsanación granular, bandejas operativas y paquetes no provoquen regresiones en el ciclo de vida de los trámites.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Automatización integral de los 24 escenarios de la matriz F24-01 a F24-24:*
     - F24-01: Configuración de trámites y permisos.
     - F24-02/03: Inicio de trámites como estudiante y como apoderado legal.
     - F24-04: Persistencia y recuperación de borradores multi-dispositivo.
     - F24-05/06: Generación de formularios vacíos e imprimibles limpios.
     - F24-07: Carga y validación de adjuntos seguros.
     - F24-08: Envío oficial e identificador único atómico.
     - F24-09/10: Asignación a bandeja departamental y registro de observaciones internas/públicas.
     - F24-11/12: Subsanación dirigida y reenvío versionado.
     - F24-13/14: Aprobación/rechazo y firmas digitales por token.
     - F24-15: Emisión de PDF definitivo con CUV inmutable.
     - F24-16/17: Historial cronológico completo y archivo de expediente.
     - F24-18: Bloqueo de accesos no autorizados y manipulación de parámetros (IDOR).
     - F24-19/20: Resiliencia ante caídas de red y prevención de duplicados concurrentes.
     - F24-21/22: Modificación de plantillas y desactivación controlada sin alterar históricos.
     - F24-23/24: Consulta responsiva móvil y bandejas de filtrado operativo.
  2. *Pruebas negativas, de concurrencia y regresión:*
     - Validar rechazo ante usuarios sin permisos, tokens expirados, archivos corruptos y estados inválidos.
     - Ejecución sobre datos sintéticos aislados sin contaminar registros reales de producción.
- **Criterios de Aceptación:**
  - [ ] La suite se ejecuta de forma automatizada y reproducible pasando al 100% de aserciones.
  - [ ] Comprueba que los escenarios de inicio, revisión, corrección, aprobación y archivo operan de extremo a extremo.
  - [ ] Se detectan e informan regresiones en permisos RBAC o en la integridad del legajo documental.
- **Estado:** [ ] Pendiente

---
---
### [TASK-310] [F33-Task04] [P1] Consola Unificada de Gestión de Trámites y Bandejas Operativas por SLA
- **Orden de Ejecución:** 5
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-secretaria.html`, `dashboards/dashboard-direccion.html`
  - `backend/user-service/Code.gs` (`getDepartmentalRequestsQueue`, `updateRequestOperationalPriority`)
  - Hoja: `SolicitudesTramites`
- **Subcapacidades Relacionadas:** F33-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md` / Sección C (F33-16) y Plan de Implementación F33-Task04.
- **Problema Detectado y Riesgos:**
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
