     - Restaurar: Registros institucionales, Archivos binarios en Drive, Versiones anteriores, Relaciones documentales, Metadatos de integridad, Firmas y aprobaciones, Estados de conservación, Historial de operaciones respaldado.
  2. *Vista previa de impacto y comprobación de conflictos:*
     - Mostrar previo a restaurar: Registros a crear/reemplazar, Archivos a recuperar, Conflictos con archivos actuales, Versiones a recuperar y relaciones afectadas.
     - Permitir restauración completa o selectiva (categoría, departamento, expediente).
     - Verificar SHA-256 antes y después de restaurar cada binario.
     - No sobreescribir silenciosamente archivos actuales más recientes que la fecha del respaldo.
     - Reporte final de elementos recuperados, omitidos, fallidos y pendientes.
     - Validación post-recuperación de disponibilidad, hash, vínculos, historial y permisos.
     - Evitar restaurar permisos públicos o inseguros presentes en respaldos antiguos.
- **Criterios de Aceptación:**
  - [ ] Restaurar un respaldo completo recupera archivos binarios y tablas con éxito.
  - [ ] Restaurar documentos individuales restablece sus relaciones correctas con el expediente.
  - [ ] Se verifica el hash SHA-256 de los archivos restaurados.
  - [ ] Archivos con hash discrepante respecto al manifiesto son bloqueados o marcados como fallidos.
  - [ ] Respaldos antiguos frente a archivos actuales más recientes disparan advertencia de conflicto.
  - [ ] Los permisos restaurados son privados y respetan las políticas actuales de seguridad.
- **Dependencias:** F40-Task13.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 6637-6685; clave TASK-156; asignación única: Secretaria -->

---

<!-- ID: TASK-156 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-156] [P0] Gestión integral del ciclo de vida de solicitudes de firma multifirmante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P0 (Prioridad crítica / Bloqueante)
- **Orden de Ejecución:** 4 (Orquestación de firmas, trazabilidad de entrega y no repudio)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createSignatureWorkflow`, `getSignatureWorkflowStatus`, `registerDocumentSignature`, `cancelSignatureWorkflow`)
  - Hojas de Cálculo: `SolicitudesFirmas`, `FirmasConformidades`, `EventosTrazabilidadFirmas`
- **Subcapacidades Relacionadas:** F41-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` / Secciones B (F41-07), E (E2E-41-08) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `registerDocumentSignature` solo registra la firma consumada unitaria. No existe seguimiento completo de estados intermedios ni soporte para solicitudes con múltiples firmantes en orden secuencial. El sistema confunde el envío de la solicitud con la entrega real y la visualización por parte del destinatario.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Máquina de estados formal de solicitudes:*
     - Crear la hoja `SolicitudesFirmas` con estados controlados: `Borrador`, `Enviado`, `Entregado`, `Visto`, `Firmado_Parcial`, `Completado`, `Rechazado`, `Cancelado`, `Vencido`, `Error_Entrega`.
     - No confundir `Entregado` con `Visto`: una notificación aceptada por el servidor no prueba que la persona haya abierto el documento.
  2. *Soporte multifirmante con orden secuencial o paralelo:*
     - Configurar múltiples participantes definiendo el orden de firma (paso 1, paso 2) o firma paralela.
     - Determinar qué participantes firman y cuáles solo reciben copia informativa.
     - Impedir terminantemente que un firmante posterior firme antes que el firmante previo en flujos secuenciales.
     - Identificar en todo momento quién tiene pendiente la siguiente acción.
  3. *Seguridad criptográfica y tokens efímeros:*
     - Vincular cada solicitud al documento exacto, versión y hash SHA-256 del binario.
     - Generar tokens seguros con entropía criptográfica (HMAC-SHA256 con expiración y revocación), descartando `Math.random()`.
     - Validar la identidad y facultades del firmante antes de aceptar su acción.
  4. *Registro de eventos bilaterales y notificaciones:*
     - Registrar en `EventosTrazabilidadFirmas`: Creación, Envío, Entrega, Apertura, Inicio de firma, Firma completada, Rechazo, Cancelación, Vencimiento, Recordatorios y Errores.
     - Notificar bilateralmente al emisor y destinatarios ante avances, rechazos o finalización.
     - Evitar notificaciones duplicadas por reintentos.
  5. *Generación de documento final inmutable:*
     - Generar el PDF final con sellado de tiempo y firmas sólo tras completar todas las firmas requeridas.
     - Relacionar el documento final con las evidencias de cada firmante bloqueando modificaciones posteriores.
- **Criterios de Aceptación:**
  - [ ] Permite enviar una solicitud a dos o más firmantes respetando el orden secuencial configurado.
  - [ ] El firmante posterior no puede completar su acción hasta que el firmante previo haya firmado.
  - [ ] Los estados reflejan eventos reales distinguiendo entre enviado, entregado y visto.
  - [ ] El rechazo o cancelación detiene el flujo y notifica de inmediato al emisor con las observaciones registradas.
  - [ ] La firma queda vinculada al hash SHA-256 de la versión exacta del documento.
  - [ ] El historial permite reconstruir cronológicamente todo el proceso con fechas, IPs y participantes.
- **Dependencias:** F40-Task04, F40-Task02, sistema de notificaciones y usuarios.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-221 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-16.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [TASK-221] [P1] [Bandeja de Entrada - Bandeja Unificada de Trabajo Institucional]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-204 (CRÍTICO/P0); coordinación con AUD-NG-036 y AUD-NG-024.
- **Severidad:** Crítica. **Objetivo:** asegurar que cada usuario solo lea y modifique notificaciones, tareas y aprobaciones dentro de su identidad y ámbito autorizado.
- **Acción ejecutable:** hacer que `markNotificationAsRead` valide en backend la identidad autenticada y la propiedad del registro antes de mutar; derivar rol/departamento desde contexto verificado y no desde payload; eliminar confianza en IDs de usuario, tutor, revisor o departamento suministrados por el cliente, conservando los alcances específicos de AUD-NG-036/AUD-NG-024.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `markNotificationAsRead`; `getDepartmentalWorkInbox`; `getAuthorizationRequests`; `processWorkflowDecision`; validadores RBAC/ABAC.
- **Dependencias/riesgos:** TASK-318; AUD-NG-036; AUD-NG-024; matriz de permisos institucional. Riesgo de IDOR, lectura cruzada y decisiones atribuidas a otra identidad.
- **Alcance:** controles server-side por usuario, recurso y departamento; no limitarse a ocultar botones en frontend.
- **Criterios de aceptación:** lectura/marcado de notificación ajena denegados; departamento y rol se derivan de identidad verificada; payload manipulado no altera la autoridad efectiva; pruebas negativas con ID ajeno, departamento falso, tutor falso y revisor falso; cada denegación queda trazada.
- **Prioridad:** P0. **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; el informe detectó actualización por ID sin comprobación de propietario y confianza en departamento/rol del payload.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** `F23-Task02`, `F23-Task07`, `F23-Task15`.
- **Capacidades Relacionadas:** F23-004, F23-016, F23-022, F23-030.
- **Problema Detectado:**
  Las tareas, aprobaciones y solicitudes se encuentran distribuidas entre diferentes registros y módulos. No existe una bandeja consolidada que permita conocer las responsabilidades pendientes de cada usuario.
- **Requisitos Funcionales:**
  1. Consolidar las tareas provenientes de los diferentes módulos.
  2. Incorporar aprobaciones pendientes, trámites, revisiones, solicitudes administrativas y otras actividades que utilicen el motor común.
  3. Crear una vista personal según el usuario autenticado.
  4. Crear una vista departamental según sus permisos.
  5. Diferenciar las tareas asignadas directamente de las tareas disponibles para un grupo o rol.
  6. Mostrar:
     - Tipo de actividad.
     - Descripción.
     - Proceso relacionado.
     - Solicitante.
     - Responsable.
     - Departamento.
     - Prioridad.
     - Estado.
     - Fecha de creación.
     - Fecha límite.
     - Tiempo restante o retraso.
     - Acción disponible.
  7. Incorporar filtros y búsqueda.
  8. Permitir ordenar por prioridad, vencimiento y fecha.
  9. Permitir abrir directamente el trámite original.
  10. Actualizar el estado de las tareas después de cada decisión.
  11. Evitar duplicados al consolidar registros.
  12. Mostrar indicadores de carga por responsable.
  13. Permitir identificar tareas sin asignar y tareas bloqueadas.
- **Mejoras de Experiencia Esperadas:**
  - Indicadores visuales de vencimiento (semáforo de criticidad).
  - Filtros persistentes por estado y departamento.
  - Búsqueda por identificador y solicitante.
  - Acceso rápido a las tareas urgentes.
  - Separación entre pendientes personales y departamentales.
  - Identificación clara de tareas que requieren acción y tareas informativas.
- **Criterios de Aceptación:**
  - [ ] Crear tareas desde dos módulos diferentes (ej. compras y trámites escolares).
  - [ ] Comprobar que ambas aparecen en la bandeja correspondiente del revisor.
  - [ ] Verificar que cada usuario visualiza únicamente las actividades autorizadas.
  - [ ] Reasignar una tarea y comprobar la actualización inmediata de la bandeja.
  - [ ] Completar una tarea y verificar su retiro de la bandeja de pendientes.
  - [ ] Aplicar filtros simultáneos y verificar ordenamiento.
  - [ ] Verificar que una misma actividad no aparece duplicada.

- **Ampliación C1.57 / T-UX-16 (2026-11-06):**
  - **AUD-NG-205 (ALTO/P1):** integrar `window.consolidatePendingApprovalsAndNotifications` con datos reales. En `js/ui-common.js:2081-2114` solo transforma un array; no consulta ni consolida fuentes. No hay referencias directas al helper en `js/api.js`, `js/student.js`, `js/teacher.js`, `js/secretary.js` ni `js/accounting.js`. El backend no contiene `getUserWorkInbox`; `getDepartmentalWorkInbox` solo devuelve solicitudes departamentales. Coordinar con TASK-318 sin duplicar SLA.
  - **AUD-NG-204 (CRÍTICO/P0):** aplicar autorización por registro y departamento en servidor. No confiar en userId, departamento o authRole enviados por el navegador. `markNotificationAsRead` no verifica el propietario y `getDepartmentalWorkInbox` incluye todas las solicitudes si el payload indica direccion/administrador. Reconciliar con AUD-NG-036 (relación legal de tutor) y AUD-NG-024 (identidad del revisor).
  - El contrato debe distinguir notificación informativa, tarea accionable y aprobación pendiente; incluir fuente, registro relacionado, estado, fecha, vencimiento, prioridad, responsable, ámbito y acción disponible. Los contadores deben derivarse del mismo conjunto autorizado.
  - **Criterios adicionales:** usuario A no consulta ni altera elementos de B; Secretaría no obtiene solicitudes de Dirección cambiando el parámetro; cada rol ve solo actividades autorizadas; los enlaces revalidan permisos; tareas completadas salen de pendientes sin perder historial; una actividad duplicada por varias fuentes aparece una sola vez con clave estable.

- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 9030-9071; clave TASK-227; asignación única: Secretaria -->

---

<!-- ID: F10-TASK05 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK05] Ampliar la gestión de justificaciones, permisos y salidas anticipadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.3 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Justificaciones y salidas)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** JustificacionesAsistencia, SalidasAnticipadas
- **Descripción del Alcance:**
  Establecer el ciclo de vida completo de solicitudes (Borrador, Presentada, Pendiente, Requiere información, Aprobada, Rechazada, Cancelada), vincular solicitudes con sesiones afectadas y registrar retiradas de alumnos por adultos autorizados.
- **Criterios de Aceptación:**
  - Las justificaciones y salidas aplican transiciones de estado estrictas y actualizan dinámicamente la asistencia.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 364-378; clave F10-Task07; asignación única: Secretaria -->

---

<!-- ID: F10-TASK07 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK07] Completar el ciclo de vida de las incidencias de convivencia escolar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.5 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Convivencia y disciplina)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** IncidenciasAsistencia, CasosSeguimiento
- **Descripción del Alcance:**
  Establecer un ciclo de vida transparente para incidencias disciplinarias (Reportada, Pendiente revisión, En investigación, Confirmada, Cerrada, Reabierta) diferenciando reportes iniciales de decisiones institucionales y medidas correctivas.
- **Criterios de Aceptación:**
  - Las incidencias cumplen el ciclo de vida completo sin aplicar sanciones automáticas prematuras.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 379-393; clave F10-Task08; asignación única: Secretaria -->

---

<!-- ID: F10-TASK08 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK08] Estructurar el seguimiento de compromisos, intervenciones y evidencias
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea 10.6 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Seguimiento de acuerdos y evidencias)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** CasosSeguimiento
- **Descripción del Alcance:**
  Normalizar los compromisos y seguimientos dentro de estructuras estables e independientes, permitiendo evaluar plazos, estados de cumplimiento y evidencias adjuntas sin perder historial.
- **Criterios de Aceptación:**
  - Cada compromiso posee identificador inmutable y permite seguimiento individual.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 394-409; clave F10-Task09; asignación única: Secretaria -->

---

<!-- ID: F10-TASK09 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F10-TASK09] Completar el modelo funcional de consejería escolar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
