- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.8 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Acompañamiento escolar y consejería)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** CasosSeguimiento, AsignacionesAmbitosRoles
- **Descripción del Alcance:**
  Desarrollar el flujo completo para consejeros escolares: asignación de alumnos, programación de citas, actas de seguimiento, notas de confidencialidad y derivaciones a otros profesionales.
- **Criterios de Aceptación:**
  - Los consejeros gestionan acompañamientos con privacidad y derivación inmutable.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 442-456; clave F10-Task12; asignación única: Secretaria -->

---

<!-- ID: F10-TASK12 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK12] Optimizar las notificaciones y las comunicaciones escolares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.11 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Comunicaciones y deduplicación)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** BandejaNotificaciones
- **Descripción del Alcance:**
  Implementar claves de deduplicación por evento/destinatario, plantillas anonimizadas y reintentos seguros para la mensajería de asistencia y convivencia.
- **Criterios de Aceptación:**
  - Las notificaciones escolares aplican deduplicación estricta y protección de privacidad.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 457-472; clave F10-Task13; asignación única: Secretaria -->

---

<!-- ID: F10-TASK13 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK13] Mejorar la gestión de evidencias y documentos sensibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.14 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Almacenamiento de archivos y seguridad)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/task-service/Code.gs`
- **Dependencias Expuestas:** Google Drive API, justificaciones y casos de seguimiento
- **Descripción del Alcance:**
  Validar formatos/tamaños de archivos adjuntos en justificantes e incidencias, verificar permisos antes de servir archivos y controlar sustituciones o borrados lógicos.
- **Criterios de Aceptación:**
  - Los archivos de evidencia están protegidos contra descargas por URL directas sin autenticación.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 539-555; clave F10-Task18; asignación única: Secretaria -->

---

<!-- ID: F11-TASK03 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F11-TASK03] Completar el centro unificado de comunicaciones y mensajes contextuales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Implementar el centro unificado de comunicaciones, mensajes institucionales y avisos
- **Hallazgo de origen:** sección 1.C.1; existen notificaciones dirigidas, pero falta una interfaz unificada de conversaciones bidireccionales por estudiante/trámite.
- **Severidad:** Alta. **Objetivo:** centralizar conversaciones institucionales vinculadas a personas y trámites.
- **Acción ejecutable:** implementar bandejas y conversaciones con participantes, contexto, historial, estados de lectura y permisos; integrar los mensajes con las notificaciones existentes sin duplicar envíos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `BandejaNotificaciones`, `MensajeriaInstitucional` y vistas de comunicación.
- **Dependencias/riesgos:** identidad, permisos por participante, deduplicación y retención; riesgo de fuga de conversaciones o mensajes duplicados.
- **Alcance:** conversación contextual y consulta de historial; no reemplazar el servicio de notificaciones que el informe declara completo.
- **Criterios de aceptación:** los participantes autorizados envían y consultan mensajes; usuarios ajenos no acceden; el contexto se conserva; notificaciones no se duplican y los errores se presentan de forma recuperable.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe solo acredita notificaciones dirigidas, no chat bidireccional unificado.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área I (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Comunicación institucional)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `js/secretary.js` / `js/principal.js`
- **Dependencias Expuestas:** MensajeriaInstitucional, BandejaNotificaciones
- **Descripción del Alcance:**
  Desarrollar la mensajería institucional contextual organizada por estudiante, grupo o trámite, permitiendo conversaciones bidireccionales con trazabilidad y adjuntos seguros.
- **Criterios de Aceptación:**
  - Los mensajes quedan vinculados al contexto original (expediente/trámite) y solo son consultables por participantes autorizados.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 99-113; clave F11-Task04; asignación única: Secretaria -->

---

<!-- ID: F11-TASK04 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F11-TASK04] Implementar un gestor de noticias, anuncios y circulares con vigencia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Implementar el gestor de noticias, anuncios, circulares y comunicados con vigencia
- **Hallazgo de origen:** sección 1.C.2; hay funciones de avisos, pero falta gestión de publicaciones en borrador/programadas y fechas de vigencia.
- **Severidad:** Alta. **Objetivo:** administrar publicaciones oficiales con ciclo de vida y audiencia definida.
- **Acción ejecutable:** crear operaciones para redactar, guardar borrador, programar, publicar, expirar y archivar circulares; controlar audiencia, autoría, permisos y fechas.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `BandejaNotificaciones`, `MensajeriaInstitucional` y módulo de publicaciones.
- **Dependencias/riesgos:** calendario, roles editoriales y mecanismo de distribución; riesgo de publicar información fuera de vigencia o a destinatarios incorrectos.
- **Alcance:** ciclo editorial de noticias/anuncios/circulares; no duplicar el canal de notificaciones.
- **Criterios de aceptación:** cada publicación conserva autor, audiencia, fechas y estado; las programadas se publican en el momento configurado; las expiradas dejan de mostrarse como vigentes; cambios quedan auditados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la sección 1.C.2 identifica expresamente la capacidad faltante.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área I (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Difusión e información escolar)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** ComunicadosInstitucionales
- **Descripción del Alcance:**
  Permitir publicar avisos, circulares y convocatorias con segmentación por destinatarios, estado de borrador/programado, fechas de vigencia e indicadores visuales de urgencia.
- **Criterios de Aceptación:**
  - Los comunicados programados o vencidos no se presentan a usuarios fuera de su rango de vigencia.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 114-128; clave F11-Task05; asignación única: Secretaria -->

---

<!-- ID: F11-TASK06 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F11-TASK06] Incorporar control de traslapes en calendarios y citas institucionales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Desarrollar la gestión de calendarios institucionales, convocatorias y prevención de traslapes
- **Hallazgo de origen:** sección 1.C.5; la agenda retorna eventos, pero no detecta colisiones al agendar reuniones.
- **Severidad:** Alta. **Objetivo:** impedir reservas incompatibles de recursos, participantes y horarios.
- **Acción ejecutable:** validar disponibilidad antes de confirmar una cita; detectar intersecciones por participante/recurso, zona horaria y duración; proteger la reserva frente a solicitudes concurrentes.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `getInstitutionalCalendarEvents`, `bookAppointment`, `EventosCalendario`.
- **Dependencias/riesgos:** modelo de eventos, identidad de participantes y control de concurrencia; riesgo de doble reserva.
- **Alcance:** detección y prevención de traslapes; no rediseñar el calendario completo.
- **Criterios de aceptación:** una reserva conflictiva se rechaza con causa clara; reservas concurrentes no confirman el mismo espacio/participante; eventos válidos siguen consultándose correctamente.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe confirma que la detección de colisiones falta.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área I (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Planificación y eventos)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** EventosCalendario
- **Descripción del Alcance:**
  Permitir la creación y consulta de eventos institucionales y académicos, previniendo choques de horario para los mismos espacios o participantes.
- **Criterios de Aceptación:**
  - El sistema detecta e informa incompatibilidades de horario al agendar reuniones.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 144-158; clave F11-Task07; asignación única: Secretaria -->

---

<!-- ID: F11-TASK07 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F11-TASK07] Consolidar la gestión de citas de orientación y acompañamiento estudiantil
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Fortalecer la gestión de citas de orientación y acompañamiento estudiantil
- **Hallazgo de origen:** sección 2.C.1 declara la capacidad completa y remite a F10-Task09; sección 16 conserva F11-Task07 en el backlog.
- **Severidad:** Alta (prioridad histórica P1). **Objetivo:** mantener un flujo trazable de citas, actas confidenciales y derivaciones.
- **Acción ejecutable:** reconciliar el alcance de F11-Task07 con F10-Task09; verificar que agenda, acta, confidencialidad, derivación y permisos estén cubiertos por la tarea existente; si la cobertura es íntegra, documentar equivalencia y no implementar una segunda solución.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `scheduleCounselingAppointment`, `recordCounselingSessionAct`, `referCounselingCase`, `CitasOrientacion`.
- **Dependencias/riesgos:** F10-Task09, controles de confidencialidad y agenda; riesgo de duplicar flujos o perder historial.
- **Alcance:** reconciliación de cobertura y cierre documental de la tarea histórica, no desarrollo paralelo.
- **Criterios de aceptación:** matriz requisito-evidencia demuestra cada capacidad; cualquier brecha se vincula al ID existente adecuado; no se crean IDs duplicados ni se altera el historial.
- **Prioridad:** P1. **Estado:** Pendiente (estado original del backlog).
- **Evidencia de cierre:** pendiente. **Discrepancia:** sección 2.C.1 la declara completa y verificada bajo F10-Task09; el backlog F11 la mantiene pendiente. Requiere cotejo de cobertura y estado, no asumir que el duplicado está resuelto.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área II (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Acompañamiento y bienestar)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** CitasOrientacion, CasosSeguimiento
- **Descripción del Alcance:**
  Gestionar la programación de citas de orientación estudiantil y entrevistas familiares con estados (Programada, Realizada, Reincidencia, Cancelada) y derivación inmutable.
- **Criterios de Aceptación:**
  - Las citas quedan ligadas al caso de seguimiento sin exponer motivos confidenciales en notificaciones públicas.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 332-347; clave F10-Task05; asignación única: Secretaria -->

---

<!-- ID: F22-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK06] Implementar flujos de firma con múltiples firmantes secuenciales o paralelos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones D/F22-17 y H P1.
- **Severidad:** Alta. **Objetivo:** completar trámites que requieren consentimiento de más de un tutor o responsable.
- **Acción ejecutable:** permitir definir firmantes requeridos, orden, rol, plazo y regla de finalización; bloquear cierre hasta recibir todas las firmas obligatorias y conservar el estado por firmante.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `FlujosAprobacion`, `FirmasConformidades`, `SolicitudesAutorizacion`, dashboards de padres/dirección.
- **Dependencias/riesgos:** F22-Task02/03/04, relaciones familiares y permisos; riesgo de completar trámite con una sola firma cuando se exigen dos.
- **Alcance:** secuencia/paralelo y estados de firma; no sustituir la aprobación administrativa.
- **Criterios de aceptación:** orden y paralelismo configurables; cada firmante validado; rechazo/caducidad bloquea cierre; certificado incluye todas las firmas y su orden; reintentos idempotentes.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz identifica múltiples firmantes como ausente.

---

<!-- ID: F29-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_29_MIGRACION_Y_TRANSICION.md -->
### [ ] [F29-TASK07] Generar conciliación cuantitativa y cualitativa entre origen y destino
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F29-12; secciones C.12, E, G e I.
- **Severidad:** Alta / P1. **Objetivo:** demostrar equivalencia verificable de registros, saldos, notas, relaciones y documentos después de cada lote y del corte final.
- **Acción ejecutable:** ampliar `reconcileInconsistentData` con conteos, sumatorias monetarias, promedios, relaciones, estados, documentos y excepciones; producir acta por origen/lote/entidad con totales y firmas de aprobación.
