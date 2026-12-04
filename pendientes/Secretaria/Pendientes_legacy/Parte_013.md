- **Acción ejecutable:** implementar constructor drag-and-drop para texto, números, fechas, catálogos, adjuntos y firmas; definir tipo, etiqueta, obligatoriedad, validaciones, orden, visibilidad, ámbito y enlace a variable/plantilla; guardar esquemas versionados.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `SolicitudesTramites`, UI administrativa y renderizador de documentos.
- **Dependencias/riesgos:** F26-Task03 (motor de campos dinámicos), F33 (trámites/formularios), F31-Task06; riesgo de XSS, esquemas incompatibles y respuestas sin versión.
- **Alcance:** definición visual y asociación de formularios; no ejecutar scripts arbitrarios ni aceptar validaciones confiadas únicamente al cliente.
- **Criterios de aceptación:** campos permitidos y tipados; esquema versionado; validación server-side; previsualización; compatibilidad de respuestas históricas; permisos por rol/ámbito; pruebas de XSS, tipos, obligatoriedad, migración de esquema y acceso cruzado.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe `definicionJSON`, pero el informe identifica ausencia de constructor visual.

---

<!-- ID: F33-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK01] Implementar modalidades de trámite en línea, descarga e impresión física
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** Fase 33-01 y 33-03; catálogo JSON sin contrato rígido de modalidades y falta de formularios imprimibles limpios.
- **Severidad:** Crítica / P0. **Objetivo:** permitir que cada trámite defina claramente entrega digital, descarga en blanco o presentación física.
- **Acción ejecutable:** ampliar el catálogo de trámites con modalidad permitida, fechas de apertura/cierre, requisitos y versión; generar PDF en blanco con guías/casillas para escritura manual; registrar recepción física escaneada y asociarla al expediente/solicitud.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FormulariosInstitucionales`, `SolicitudesTramites`, `backend/accounting-service/Code.gs`, `generateSchoolDocument` y plantillas PDF.
- **Dependencias/riesgos:** F31-Task01/02/07, F32-Task01 y F29-Task15; riesgo de imprimir una versión obsoleta o perder vínculo entre el documento físico y la solicitud digital.
- **Alcance:** modalidades y recepción física; no duplicar el motor de formularios ni permitir recepción sin identidad/folio.
- **Criterios de aceptación:** modalidad declarativa validada en backend; fechas y vigencia aplicadas; PDF vacío conserva formato y campos; folio/QR de recepción; digitalización vinculada a solicitud y expediente; pruebas de modalidad, vencimiento, recepción y duplicados.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría identifica modalidad física/descarga como configuración libre y ausencia de PDF imprimible limpio.

---

<!-- ID: F33-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK03] Implementar subsanación granular y congelamiento de campos aprobados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** Fase 33-10 y riesgo G.2.
- **Severidad:** Crítica / P0. **Objetivo:** permitir corregir únicamente los campos observados sin alterar datos previamente validados.
- **Acción ejecutable:** ampliar `processWorkflowDecision` y el flujo `SOLICITAR_CORRECCION` para registrar campos/secciones observados, abrir solo esos controles, congelar los demás y guardar cada versión con diff, actor y motivo.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `RevisionesDecisionesTramite`, `SolicitudesTramites`, UI del solicitante.
- **Dependencias/riesgos:** F31-Task13 (comentarios/revisión), F22/F34 (gestión documental y bandejas), AUD-NG-024 (identidad del revisor); riesgo de modificar datos aprobados o perder historial.
- **Alcance:** reapertura limitada de campos; no reabrir el expediente completo ni borrar la versión enviada.
- **Criterios de aceptación:** observaciones vinculadas a campo/sección; controles aprobados de solo lectura; nueva versión conserva anterior; actor/revisor verificados; comparación antes/después; pruebas de modificación permitida/no permitida, adjuntos y múltiples rondas de subsanación.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el sistema puede solicitar corrección, pero la auditoría señala que reabre el trámite sin congelamiento granular.

---

<!-- ID: F34-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK01] Unificar ciclo de vida de justificaciones y sincronización con asistencia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F34-12, F34-07 y PT-F34-04; dualidad entre user-service y academic-service.
- **Severidad:** Crítica / P0. **Objetivo:** garantizar que toda justificación aprobada actualice el registro oficial de asistencia sin importar el canal de presentación.
- **Acción ejecutable:** unificar el flujo de presentación/revisión o crear una operación interservicio canónica; al aprobar, actualizar `RegistrosAsistencia` con `Justificada=true`, conservar la justificación y el evento de decisión; hacer la operación idempotente y reconciliable.
- **Archivos/módulos:** `backend/user-service/Code.gs` (`submitStudentAbsenceJustification`, `reviewAbsenceJustification`); `backend/academic-service/Code.gs` (`submitAttendanceJustification`, `reviewAttendanceJustification`); `SolicitudesTramites`, `JustificacionesAsistencia`, `RegistrosAsistencia`.
- **Dependencias/riesgos:** F33-Task01/03, AUD-NG-006 (idempotencia), AUD-NG-158 (contexto/ámbito); riesgo de doble aprobación, actualización parcial o marcar justificada una sesión incorrecta.
- **Alcance:** una fuente de verdad y sincronización de estado; no mantener dos flujos que puedan divergir ni sobrescribir correcciones históricas.
- **Criterios de aceptación:** una justificación tiene ID estable y vínculo a alumno/sesión/periodo; aprobación en cualquier interfaz actualiza asistencia; operación idempotente; rechazo/revocación conserva historial; errores generan estado reconciliable; pruebas de ambos canales, duplicados, periodos y concurrencia.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** commits c8fb91e, d47b8e3, a2d59ba, 3e691fd, 7ea4e30, f10213b y 0910e6f. Contrato Node de ambos canales y sintaxis Apps Script/JS PASS en Department Scope run 43727954380; Identity Mapping, Task-Service Security y Department Reference Consumers PASS en runs 43727738102, 43727778249 y 43727778243. BETA-FUNC-100 pendiente: requiere ACADEMIC_SERVICE_URL y el mismo IMA_MIGRATION_HMAC_SECRET en ambos proyectos Apps Script, UrlFetch autorizado y prueba real.
- **Cierre técnico:** ACADEMIC mantiene JustificacionesAsistencia como registro canónico; USER delega alta/revisión mediante sobre HMAC. Se enlazan alumno, fecha, período y sesiones exactas; las decisiones se serializan, registran en historial y se pueden reconciliar. updateRequestStatus y processWorkflowDecision genéricos bloquean este tipo de trámite.

---

<!-- ID: F35-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK01] Implementar reconocimiento semántico de encabezados y mapeo interactivo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-03/F35-04; CAR-F35-03/CAR-F35-04.
- **Severidad:** Crítica / P0. **Objetivo:** permitir correspondencias automáticas y manuales entre columnas de origen y campos destino sin depender de la posición de la primera columna.
- **Acción ejecutable:** crear diccionario versionado de sinónimos por entidad; calcular coincidencia exacta/fuzzy con umbrales configurables; mostrar tabla interactiva origen→destino con confianza, tipo y opción de excluir; requerir confirmación del usuario antes de persistir el perfil.
- **Archivos/módulos:** `js/teacher.js`, `#modal-excel-importer`, `importDataWithColumnMapping`, `validateImportPreview`, catálogo de entidades y campos destino.
- **Dependencias/riesgos:** F35-Task15/17, F25-Task02 (perfiles de mapeo), F26-Task02 (locale); riesgo de mapear campos semánticamente parecidos pero incompatibles.
- **Alcance:** sugerencias y mapeo visual; no ejecutar mapeo automático sin confirmación ni aceptar campos destino no permitidos.
- **Criterios de aceptación:** sinónimos por entidad; score/umbral visible; usuario puede cambiar/excluir mapeo; campos incompatibles se rechazan; mapeo versionado; pruebas con encabezados ambiguos, sinónimos, idiomas, orden variable y falsos positivos.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; frontend envía rígidamente la primera columna como identificador y no existe interfaz visual de correspondencias.

---

<!-- ID: F35-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK03] Validar referencias relacionales y detectar duplicados/conflictos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F35-08/F35-09; CAR-F35-08/CAR-F35-09.
- **Severidad:** Crítica / P0. **Objetivo:** impedir inserciones huérfanas y clasificar correctamente registros nuevos, existentes o conflictivos.
- **Acción ejecutable:** verificar referencias a estudiantes, matrículas, cuentas y entidades destino; detectar duplicados internos y contra la base; clasificar Crear/Actualizar/Omitir/Conflicto; exigir política de resolución explícita.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `validateImportPreview`, `importDataWithColumnMapping`, catálogos maestros y hojas destino.
- **Dependencias/riesgos:** F25-Task03 (duplicados y referencias), F29-Task01/07 (identidad/conciliación); riesgo de fusionar personas distintas o sobrescribir registros oficiales.
- **Alcance:** validación y clasificación previa; no fusionar automáticamente por nombre ni actualizar registros sin permiso.
- **Criterios de aceptación:** referencias existen y están activas; claves naturales normalizadas; duplicados internos/externos separados; conflicto bloquea escritura; política crear/actualizar/omitir aprobada y auditada; pruebas con huérfanos, duplicados, IDs ambiguos y referencias inactivas.
- **Prioridad:** P0. **Estado:** Pendiente (ampliación coordinada con F25-Task03).
- **Evidencia de cierre:** pendiente; el importador no valida existencia de estudiantes/cuentas ni compara duplicados contra la base.

---

<!-- ID: TAREA-F5-002 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-002] Implementar una máquina de estados y reglas de transición para las solicitudes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-03) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.4, Brecha P0-03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/academic-service/Code.gs` (l. 779-799), `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Hoja `SolicitudesAdmision`, `HistorialCambiosEntidad`, `ALLOWED_ADMISSION_STATE_TRANSITIONS`
- **Descripción del Alcance:**
  1. Definir formalmente los estados de una solicitud y las transiciones autorizadas mediante la constante `ALLOWED_ADMISSION_STATE_TRANSITIONS`.
  2. Implementar, como mínimo, el siguiente flujo obligatorio: `Recibida` → `En_Revision` → `Evaluacion` → `Admitida` / `Rechazada`. Añadir el estado `En_Espera` para las solicitudes incorporadas a una lista de espera y `Convertida` para las solicitudes cuyo proceso de matrícula haya finalizado.
  3. Permitir que la solicitud avance a `Evaluacion` únicamente cuando se hayan cumplido los requisitos previos configurados para esa etapa.
  4. Exigir una justificación obligatoria (mínimo 10 caracteres) para rechazos y decisiones que requieran motivación institucional.
  5. Validar los requisitos documentales, las evaluaciones y las condiciones administrativas antes de permitir una decisión definitiva.
  6. Evitar que una solicitud rechazada o convertida vuelva a un estado anterior mediante una actualización ordinaria.
  7. Si se necesita reabrir un expediente, permitirlo únicamente a usuarios con rol `Director` / `Administrador`, mediante una operación explícita (`reopenAdmissionRequest`) que conserve la decisión original y su historial.
  8. Registrar el estado anterior, el nuevo estado, el responsable del cambio, la fecha, la justificación y el identificador de la operación en `HistorialCambiosEntidad` y `logStructuredEvent`.
  9. Proteger las transiciones frente a solicitudes concurrentes con `LockService` y frente a reintentos con claves de idempotencia.
  10. Separar explícitamente el estado de admisión del estado de matrícula para que una solicitud admitida no se considere automáticamente matriculada.
- **Criterios de Aceptación:**
  - [ ] Un estado desconocido es rechazado por el servidor con error `INVALID_ADMISSION_STATE`.
  - [ ] No se permite pasar directamente de `Recibida` a `Convertida`.
  - [ ] No se permite convertir una solicitud sin aprobación previa en estado `Admitida`.
  - [ ] Un rechazo sin justificación obligatoria se rechaza sin modificar el estado.
  - [ ] Una solicitud con requisitos obligatorios pendientes no puede avanzar a una etapa que los requiera.
  - [ ] Un usuario sin autorización no puede modificar estados aunque invoque directamente el endpoint backend.
  - [ ] Dos cambios simultáneos no sobrescriben silenciosamente una decisión más reciente.
  - [ ] Un reintento no genera decisiones, notificaciones ni registros duplicados.
  - [ ] El historial en `HistorialCambiosEntidad` permite reconstruir cada transición y su autor.
  - [ ] Reabrir una solicitud no elimina ni altera el registro de su decisión anterior.
- **Estado:** Pendiente

---

<!-- ID: TAREA-F5-005 | Fuentes: completadas.md -->
### [ ] [TAREA-F5-005] Crear la consola administrativa de revisión y decisión de admisiones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `Auditoria.txt` (HALLAZGOS F5: HALLAZGOS-F5-P0-01) / `AUDITORIA_FASE_5_ADMISIONES_PORTAL_FAMILIAS.md` (Subcapacidad 5.6, Brecha P0-01)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `dashboard-direccion.html`, `teacher-dashboard.html`, `js/teacher.js`, `backend/academic-service/Code.gs` (l. 748, 779, 800)
- **Dependencias Expuestas:** Endpoints `getAdmissionRequests`, `updateAdmissionStatus`, `convertAdmissionToStudent`, `setupAdvancedTableFilters`
- **Descripción del Alcance:**
  1. Crear la vista administrativa e interfaz de tabla para consultar, filtrar y administrar solicitudes de admisión.
  2. Implementar filtros avanzados por año lectivo, grado solicitado, estado, fecha de recepción y presencia de requisitos pendientes (`setupAdvancedTableFilters`).
  3. Mostrar modal de detalle integral con datos del aspirante, responsable declarado, documentos adjuntos, entrevistas, evaluaciones y timeline de estados.
  4. Distinguir visualmente solicitudes incompletas, en revisión, evaluadas y listas para decisión final.
