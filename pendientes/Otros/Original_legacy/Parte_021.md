- **Acción ejecutable:** incorporar modal y contenedor reales; conectar el disparador de conflicto; corregir propagación del token mediante AUD-NG-001; presentar estados de carga/error/vacío.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/academic-service/Code.gs.
- **Dependencias y riesgos:** sesión, RBAC, matriz F7-IMP-02 y motor F7-IMP-01.
- **Alcance:** conexión UI/API del asistente; no rediseñar la matriz.
- **Criterios de aceptación:** modal visible; consulta privada autenticada; usuarios no autorizados no acceden; mensajes accesibles y estados claros.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-529 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-529] Aplicar alternativas sobre los registros originales seleccionados
- **Hallazgo de origen:** AUD-NG-238 / H4/H6.
- **Severidad:** Crítico.
- **Objetivo:** que la alternativa resuelva el conflicto existente en vez de crear otro bloque duplicado.
- **Acción ejecutable:** transportar horarioId, lastUpdated y conjunto explícito de cambios; actualizar solo registros seleccionados; exigir confirmación contextual; volver a validar contra versión/estado vigente justo antes de aplicar.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** optimistic concurrency, F7-IMP-01, matriz F7-IMP-02 y permisos.
- **Alcance:** cambios de horarios seleccionados; no permitir sustituciones/reasignaciones fuera de la propuesta confirmada.
- **Criterios de aceptación:** el original queda actualizado/cancelado según la alternativa; no aparece un duplicado; cambios concurrentes fuerzan nueva revisión; solo se modifican IDs seleccionados.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-530 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-530] Garantizar aplicación atómica y trazabilidad de la resolución
- **Hallazgo de origen:** AUD-NG-238 / H6-H7.
- **Severidad:** Crítico.
- **Objetivo:** evitar estados parciales y dejar evidencia auditable de la decisión.
- **Acción ejecutable:** implementar persistencia transaccional o compensación verificable con rollback; registrar conflicto, actor verificado, alternativa, reglas, registros antes/después y resultado; usar idempotencia ante reintentos.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; bitácora académica; js/api.js.
- **Dependencias y riesgos:** LockService, idempotencia, historial/versiones de horarios y logs.
- **Alcance:** transacción de resolución y auditoría; no modificar otros módulos ajenos.
- **Criterios de aceptación:** fallo en cualquier paso revierte/compensa todos los cambios; repetición no duplica; el log permite reconstruir qué se cambió, por quién y por qué.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-536 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-536] Hacer atómica la generación y publicación masiva
- **Hallazgo de origen:** AUD-NG-239 / H1/H7/H9; amplía AUD-NG-236.
- **Severidad:** Crítico.
- **Objetivo:** impedir escenarios incompletos y publicaciones parciales.
- **Acción ejecutable:** implementar bloqueo/idempotencia en generación; usar escritura batch validada; snapshot previo; rollback/compensación ante fallo; confirmar snapshot final antes de responder éxito.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; VersionesHorarios; logs.
- **Dependencias y riesgos:** LockService, CacheService, reintentos, APIs de Sheets y versionado.
- **Alcance:** generación/publicación masiva de escenarios.
- **Criterios de aceptación:** doble ejecución no duplica; fallo en cualquier lote restaura estado anterior; publicación o se completa íntegramente o no cambia el horario oficial; la versión corresponde al escenario publicado.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-542 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-05.md -->
### [ ] [TASK-542] Conectar interfaz de carga laboral con API y permisos
- **Hallazgo de origen:** AUD-NG-240 / H1-H2.
- **Severidad:** Crítico.
- **Objetivo:** permitir consulta/administración real de carga con autenticación y ámbito autorizados.
- **Acción ejecutable:** incorporar controles HTML accesibles; conectar consulta/edición a la API; transmitir token mediante el mecanismo canónico; aplicar permisos por rol y ámbito del docente; mostrar carga, límite, distribución y errores.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/academic-service/Code.gs.
- **Dependencias y riesgos:** AUD-NG-001, RBAC, identidad institucional y ámbito docente.
- **Criterios de aceptación:** los controles existen y funcionan; solicitudes privadas autenticadas; un usuario no administra docentes fuera de su ámbito; datos y errores se reflejan sin simulación.
- **Prioridad:** P0.
- **Estado:** Pendiente.

---

<!-- ID: TASK-550 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-06.md -->
### [ ] [TASK-550] Conectar la interfaz de espacios con API autenticada y renderizado seguro
- **Hallazgo de origen:** AUD-NG-241 / H1-H7-H8.
- **Severidad:** Crítica.
- **Objetivo:** habilitar la gestión de espacios y mantenimiento mediante controles accesibles y permisos efectivos.
- **Acción concreta:** incorporar el modal y controles ausentes; permitir fechas/intervalos, estados, equipamiento, ocupación e impacto; transmitir la credencial mediante el mecanismo canónico; ocultar/denegar acciones según rol y ámbito; renderizar datos mediante nodos/textContent o escape contextual.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/academic-service/Code.gs.
- **Dependencias:** AUD-NG-001, ROLE_PERMISSIONS, PUBLIC_ACTIONS, getClassroomResources, saveClassroomResource y saveClassroomMaintenance.
- **Alcance técnico:** integración HTML/JS/API, autenticación de acciones privadas, controles por rol y prevención de XSS.
- **Criterios de aceptación:** los controles existen y abren el flujo; cada acción privada autentica al actor; solo roles autorizados pueden modificar; la UI presenta errores y estados reales; campos persistidos no se interpretan como HTML ejecutable.
- **Prioridad:** P0.
- **Estado:** Pendiente.

---

<!-- ID: TASK-554 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-554] Corregir el contrato de CalendarioAcademico e integrar días no lectivos al validador EXAM
- **Hallazgo de origen:** AUD-NG-242 / H4; amplía AUD-NG-236.
- **Severidad:** Crítica.
- **Objetivo:** que vacaciones, feriados, suspensiones y días no lectivos se lean con fechas/estados correctos y bloqueen evaluaciones según política institucional.
- **Acción ejecutable:** unificar encabezados y DTO de CalendarioAcademico; alinear getAcademicCalendar, createCalendarEvent, getScheduleCalendarConflicts y checkScheduleConflict; resolver fechas por encabezado, estado y visibilidad correctos; exponer una consulta compartida para el servicio EXAM y validar intersección de rangos.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; backend/exam-service/Code.gs; hoja CalendarioAcademico.
- **Dependencias y riesgos:** TASK-552/553; datos de calendario existentes, fechas inclusivas y zona horaria institucional; migración sin pérdida de eventos.
- **Alcance:** conservar eventos y metadatos, no duplicar calendarios ni modificar eventos históricos sin trazabilidad.
- **Criterios de aceptación:** los lectores devuelven los campos conforme al encabezado real; los eventos inactivos no bloquean; un evento no lectivo activo bloquea el rango que corresponde; EXAM recibe el resultado antes de confirmar.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-558 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-558] Restablecer autenticación y autorización de las acciones privadas de programación EXAM
- **Hallazgo de origen:** AUD-NG-242 / H7; amplía AUD-NG-001.
- **Severidad:** Crítica.
- **Objetivo:** entregar y verificar la credencial de sesión que el backend requiere para cada operación privada.
- **Acción ejecutable:** corregir el ciclo loginUser/currentUser/fetchApi para conservar y transmitir sessionToken (o el campo canónico vigente); validar identidad/rol desde claims firmados; aplicar permisos de Profesor/Director/Administrador a consulta, simulación y confirmación sin confiar en requesterRole del cliente.
- **Archivos/módulos afectados:** js/auth.js; js/api.js; backend/exam-service/Code.gs; backend/user-service/Code.gs si requiere ajuste del contrato de login.
- **Dependencias y riesgos:** AUD-NG-001 y el contrato de sesión HMAC; no crear tokens paralelos ni convertir acciones privadas en públicas.
- **Alcance:** solo el flujo de identidad/token y permisos relacionados; preservar los controles ABAC/RBAC existentes.
- **Criterios de aceptación:** llamadas privadas contienen credencial vigente; token ausente/expirado/revocado es rechazado; rol se deriva de claims verificados; Profesor solo gestiona evaluaciones dentro de su ámbito; simulación y confirmación quedan auditadas.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-622 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-22.md -->
### [ ] [TASK-622] Cerrar el bypass de autenticación de operaciones de plantillas
- **Hallazgo de origen:** AUD-NG-265.
- **Severidad/Prioridad:** CRÍTICO/P0.
- **Objetivo y acción:** retirar saveScheduleTemplate, getScheduleTemplates y applyScheduleTemplate de PUBLIC_ACTIONS; exigir token vigente y autorización RBAC/ABAC en servidor; obtener actor/rol exclusivamente de claims verificados; limitar lectura, creación y aplicación a roles/ámbitos autorizados y validar el período institucional.
- **Archivos/módulos:** backend/academic-service/Code.gs, PUBLIC_ACTIONS, validateRolePermission, doPost y pruebas de autorización.
- **Dependencias:** sesión institucional, ROLE_PERMISSIONS, validación contextual y actor verificado.
- **Criterios verificables:** solicitudes anónimas a las tres acciones son rechazadas; token inválido/caducado se rechaza; roles sin permiso no pueden leer ni mutar; los roles autorizados pueden operar en su ámbito; el autor no puede falsificarse desde payload.
- **Estado:** Pendiente.

---

<!-- ID: TASK-636 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-AD-06.md ; Pendientes.md -->
### [ ] [TASK-636] [P0] Cerrar bypasses de autorización y proteger tareas, proyectos y archivos
- **Hallazgo:** AUD-NG-306.
- **Tarea existente:** TASK-636, originada en F8-Task01, cierre de bypasses en allowlists públicas y validación de identidad/propiedad.
- **Ampliación:** retirar getDriveStorageQuotaMetricsReport de PUBLIC_ACTIONS y exigir autorización administrativa explícita; añadir pruebas de acceso anónimo, estudiante, docente y administrador.
- **No se crea un ID nuevo** para evitar duplicar el alcance de seguridad ya registrado.
- **Estado:** Pendiente de integrar en TASK-636.
- **Origen:** AUD-NG-003 y F8-Task01/TASK-636.
- **Componentes:** `js/api.js`, `js/ui-common.js`, `backend/user-service/Code.gs`.
- **Acciones:** propagar el token de sesión sin confiar en requesterRole; obtener userId/rol de claims verificados; comprobar que el userId solicitado coincide con la identidad autenticada; autorizar la acción de configuración dinámica por política explícita.
- **Aceptación adicional:** llamadas sin token, con token vencido, rol manipulado o userId ajeno se rechazan; usuarios autorizados pueden cargar su propio dashboard; errores de autenticación no se convierten en una lista genérica de módulos.
- **Estado:** TASK-636 permanece [ ] Pendiente.
- **Origen:** AUD-NG-002 ampliado y AUD-NG-280.
- **Prioridad:** P0 (Crítica).
- **Componentes:** backend/task-service/Code.gs; backend/user-service/Code.gs; backend/academic-service/Code.gs.
- **Acción:** clasificar explícitamente acciones públicas; retirar consultas/modificaciones sensibles de PUBLIC_ACTIONS; exigir token y RBAC para getAllTasks, getStudentTasks, listProjects, loadProject, getAllStudentProjects, getVirtualClassrooms, getPosts y getStudyMaterials; restringir getAutomationRules a roles administrativos; eliminar autorización basada en authRole del payload; derivar userId/profesorId desde claims y verificar propiedad de cada archivo/recurso; mantener solo excepciones públicas documentadas y con capacidades opacas de alta entropía.
- **Criterios:** solicitudes sin token a recursos sensibles fallan; rol de cliente manipulado no cambia respuesta; un docente solo consulta su asignación; un alumno no lista proyectos ajenos; loadProject rechaza fileId ajeno; getPosts no expone borradores por authRole; getAutomationRules rechaza roles no administrativos; tests positivos/negativos de cada ruta.
- **Estado:** Pendiente.
- **Problema:** acciones sensibles se autorizan mediante PUBLIC_ACTIONS o listas tempranas sin RBAC/contexto; getPosts confía en authRole del payload; loadProject puede leer Drive por fileId sin propiedad; getAutomationRules no restringe el rol.
- **Corrección:** clasificar acciones públicas; retirar consultas sensibles de PUBLIC_ACTIONS/allowlists; exigir token y permiso por acción; derivar userId/profesorId/rol desde claims; validar propiedad de archivos, tareas, aulas, borradores y entregas; restringir getAutomationRules; mantener solo excepciones públicas con capacidades opacas.
- **Aceptación:** llamadas sin token a rutas sensibles se rechazan; authRole manipulado no cambia permisos; docente solo ve sus entregas; estudiante no lista proyectos ajenos; loadProject rechaza archivos ajenos; borradores no se exponen; getAutomationRules solo es accesible a roles autorizados; pruebas negativas por cada ruta.
- **Estado:** [ ] Pendiente.

===============================================================================

---

<!-- ID: TASK-645 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-645] Eliminar la confianza en roles enviados por el cliente
- Hallazgo: AUD-NG-289. Severidad: Crítico.
- Objetivo: derivar permisos exclusivamente de sesión firmada verificada en servidor.
- Acción: retirar fallback payload.authRole; rechazar solicitudes protegidas sin token válido; enumerar acciones públicas explícitas.
- Archivos: backend/developer-service/Code.gs; tests/regression/modular-dashboard-suite.js.
- Dependencias/riesgos: endpoints de control de servicios y clientes que hoy envían authRole.
- Alcance: autorización DEVELOPER; no ampliar privilegios.
- Aceptación: authRole Administrador sin token es denegado; token inválido/alterado es denegado; token válido obtiene solo permisos de rol firmado.
- Prioridad: P0. Estado: Pendiente.

---

<!-- ID: TASK-647 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-647] Implementar pruebas efectivas de RBAC, IDOR y ámbitos
- Hallazgos: AUD-NG-291/292. Severidad: Alto.
- Objetivo: verificar autorización en el punto real de entrada y aislamiento por usuario/rol/ámbito.
- Acción: invocar doPost con tokens firmados válidos/invalidos; probar roles autorizados/no autorizados, IDs alterados, scopes vacíos/cruzados y revocaciones.
- Archivos: tests/regression/modular-dashboard-suite.js; backend/developer-service/Code.gs; contratos USER/ACADEMIC.
- Dependencias/riesgos: fixtures, reloj y CacheService simulados; no usar identidades reales.
- Alcance: pruebas no destructivas y aisladas.
