<!-- ID: TASK-609 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md -->
### [ ] [TASK-609] Proteger autorización, consulta y atribución de sustituciones en backend
- **Hallazgo de origen:** AUD-NG-251.
- **Severidad:** Alto.
- **Objetivo:** impedir altas, consultas y excepciones fuera del ámbito del usuario y asegurar una autoría verificable.
- **Acción ejecutable:** limitar create/get a roles autorizados por política; verificar que el usuario puede gestionar la oferta y el sustituto; derivar autorizador desde `_verifiedUserId`/`_verifiedRole`, no desde texto del payload; exigir permiso elevado y justificación para forzar conflictos; filtrar consultas por identidad/ámbito y reservar consultas globales para roles institucionales autorizados; registrar evento de auditoría estructurado.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `js/teacher.js`, pruebas RBAC.
- **Dependencias:** AUD-NG-158, AUD-NG-251, TASK-567, TASK-586.
- **Criterios verificables:** Profesor solo administra sustituciones dentro de su ámbito autorizado; consulta sin filtros no revela sustituciones ajenas; `autorizadoPor` coincide con la identidad validada; forzar no autorizado se rechaza en servidor; cada alta/cancelación/override registra actor, motivo, oferta, bloque y período.
- **Prioridad:** P1. **Estado:** Pendiente.

---

<!-- ID: TASK-610 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md -->
### [ ] [TASK-610] Completar ciclo de vida e historial de eventos institucionales
- **Hallazgo de origen:** AUD-NG-253, apartados 3.4 y 4-6; complementa AUD-NG-236/241/245.
- **Severidad:** Alto.
- **Objetivo:** gestionar el ciclo de vida completo de eventos y actividades sin dejar reservas huérfanas ni perder trazabilidad.
- **Acción ejecutable:** definir contrato canónico; implementar edición, reprogramación, cancelación y recurrencia; definir estados/transiciones; vincular reservas a evento/ocurrencia; liberar únicamente recursos asociados al cancelar; revalidar disponibilidad antes de confirmar cambios; registrar diff, actor verificado, fecha y motivo; propagar cambios al calendario y al dispatcher.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/secretary.js; dashboard-secretaria.html; dashboard-direccion.html; consumidores de calendario y notificaciones.
- **Dependencias y riesgos:** AUD-NG-236/241/245; TASK-554/562/545/546/555/563/577..583. Riesgo de liberar reservas ajenas si no se vinculan por ID y ocurrencia.
- **Alcance:** eventos institucionales y extracurriculares; no sustituye el ciclo de vida de excepciones de sesiones de clase cubierto por AUD-NG-243/TASK-561.
- **Criterios de aceptación:** altas/ediciones/cancelaciones con transiciones válidas; series y ocurrencias identificables; cancelación libera solo reservas vinculadas; reprogramación valida antes de confirmar; historial inmutable; calendario y notificaciones se actualizan de forma deduplicada; recuperación ante fallo sin estado parcial.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** Pendiente; completar con commit, pruebas de ciclo de vida/rollback y revisión independiente.

---

<!-- ID: TASK-611 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md -->
### [ ] [TASK-611] Aplicar autorización contextual y privacidad por evento, grupo y participante
- **Hallazgo de origen:** AUD-NG-252, apartados 3.5 y 4-6; complementa AUD-NG-001.
- **Severidad:** Alto.
- **Objetivo:** asegurar que cada usuario consulte y gestione exclusivamente eventos permitidos por rol, ámbito, sede, grupo y relación de participante.
- **Acción ejecutable:** eliminar visibilidadRol como autoridad del cliente; derivar usuario/rol desde _verifiedUserId/_verifiedRole; definir permisos por acción y ámbito; modelar participantes/grupos mediante IDs; filtrar en servidor; atribuir responsable desde sesión validada; proteger alta, consulta, edición y cancelación.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs (ROLE_PERMISSIONS, validateRolePermission, validateContextualAccess y endpoints de eventos); js/api.js; js/secretary.js; dashboards administrativos; tests/regression.
- **Dependencias y riesgos:** AUD-NG-001/252; TASK-567 y TASK-554. Riesgo de exposición de eventos privados y falsificación de autoría si se confía en payloads.
- **Alcance:** autorización de eventos institucionales y recursos; no duplicar el sistema transversal de autenticación ni el motor de permisos existente.
- **Criterios de aceptación:** manipular payload no amplía acceso; omitir visibilidad no devuelve eventos globales; actor coincide con claims verificados; participantes solo consultan eventos de su ámbito; acceso global limitado a roles autorizados; pruebas negativas por rol/ámbito.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** Pendiente; completar con commit, pruebas RBAC/ABAC y revisión independiente.

---

<!-- ID: TASK-612 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-17.md -->
### [ ] [TASK-612] Añadir regresión conductual integral para CA-F7-106..111
- **Hallazgo de origen:** AUD-NG-236/241/252/253, apartados 3-7.
- **Severidad:** Alto.
- **Objetivo:** demostrar con pruebas reproducibles la integridad de reservas, privacidad, propagación, cancelación e historial.
- **Acción ejecutable:** crear casos aislados para migración de esquema; primera fila de mantenimiento; solapamientos de aulas/recursos/horarios; evento informativo sin recursos; recurrencia; edición/cancelación/liberación; privacidad de participantes; actor verificado; notificaciones; idempotencia y recuperación ante fallo.
- **Archivos/módulos afectados:** tests/regression/academic-grading-suite.js; backend/academic-service/Code.gs; backend/developer-service/Code.gs si se expone la suite.
- **Dependencias y riesgos:** TASK-545/546/549/554/555/562/567/577..583/610/611. Las pruebas no deben depender de hojas productivas ni limitarse a buscar cadenas.
- **Alcance:** pruebas de contrato y comportamiento de los doce requisitos y seis criterios de TAREA-F7-IMP-17.
- **Criterios de aceptación:** casos positivos y negativos trazados a CA-F7-106..111; defectos de índices/esquema reproducidos; aislamiento de datos; cancelación libera solo reservas propias; resultados repetibles; ejecución sin efectos colaterales productivos.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** Pendiente; completar con resultados de ejecución, commit y revisión independiente.

---

<!-- ID: TASK-615 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-18.md -->
### [ ] [TASK-615] Conectar la administración de restricciones curriculares en la interfaz
- **Hallazgo de origen:** AUD-NG-246 y AUD-NG-001 ampliados, H3.
- **Severidad:** Alto.
- **Objetivo:** habilitar una UI real para consultar, crear, previsualizar, modificar y desactivar reglas con autorización.
- **Acción ejecutable:** incorporar botón/modal/formulario en teacher-dashboard.html; enlazar handlers de js/teacher.js; cargar catálogos y ámbitos; mostrar estado real; ofrecer preview y edición/desactivación; transmitir credencial mediante el contrato canónico de fetchApi; mostrar errores.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/academic-service/Code.gs; tests/regression.
- **Dependencias y riesgos:** TASK-613/614; TASK-516/567; AUD-NG-001/246. Un controlador global no equivale a UI conectada.
- **Alcance:** administración de reglas; no reconstruir la matriz general.
- **Criterios de aceptación:** botón/modal existen en DOM; handlers conectados; llamadas autenticadas; rol/ámbito no ampliables desde cliente; edición/desactivación/impacto visibles; estado UI coincide con backend.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de verificación DOM/navegador, API y permisos.

---

<!-- ID: TASK-628 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-23.md -->
### [ ] [TASK-628] Generar documentos con metadatos reales y snapshot de versión
- **Hallazgo de origen:** AUD-NG-271.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo y acción:** construir el documento desde una selección explícita y un snapshot de datos; incluir fecha/hora de generación, período real, filtros, versión/estado real y membrete; impedir que borradores o cambios pendientes se etiqueten como publicados; preservar el contenido del documento generado ante modificaciones posteriores.
- **Archivos/módulos:** js/teacher.js, js/student.js, backend/academic-service/Code.gs, teacher-dashboard.html, student-dashboard.html.
- **Dependencias:** TASK-626, TASK-627, AUD-NG-246, AUD-NG-247, AUD-NG-248.
- **Criterios verificables:** los metadatos coinciden con el registro/versión fuente; un borrador nunca se presenta como oficial; el documento coincide con los filtros; un cambio posterior genera un nuevo snapshot y no altera el anterior; la autorización se aplica antes de construir la salida.
- **Estado:** Pendiente.

---

<!-- ID: TASK-630 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-24.md -->
### [ ] [TASK-630] Integrar calendario académico y filtros en los portales docente y estudiante
- **Hallazgo:** AUD-NG-274.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** convertir los handlers aislados en calendario funcional con datos autorizados en ambos portales.
- **Acción:** crear contenedores, controles, leyendas y navegación; conectar servicio autenticado; normalizar DTO de clases, evaluaciones, eventos institucionales y cancelaciones; filtros por tipo/período/asignatura/sección/estado; detalle; navegación día/semana/período; refresh y adaptación móvil.
- **Archivos:** teacher-dashboard.html, student-dashboard.html, js/teacher.js, js/student.js, js/api.js, backend/academic-service/Code.gs y pruebas.
- **Dependencias:** AUD-NG-236/252/001/243/253; TASK-554/562/567/610/611.
- **Criterios:** ambos portales muestran calendario real; filtros no escriben datos; categorías/detalles correctos; fechas filtran el conjunto; respuestas respetan rol/matrícula/asignación; vista móvil usable; cambios confirmados actualizan la vista.
- **Estado:** Pendiente.

---

<!-- ID: TASK-632 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-24.md -->
### [ ] [TASK-632] Añadir regresión conductual para CA-F7-143..147
- **Hallazgos:** AUD-NG-274..276; amplía AUD-NG-161.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** demostrar filtros, permisos, preferencias, protección de cancelaciones y frescura mediante pruebas reproducibles.
- **Acción:** probar filtros sin escrituras; categorías autorizadas; visibilidad falsificada/omitida; aislamiento de cuentas; persistencia/reset; protección de cancelaciones/cambios; refresh; navegación temporal y vista móvil.
- **Archivos:** tests/regression/academic-grading-suite.js, backend/academic-service/Code.gs, js/teacher.js, js/student.js y dashboards.
- **Dependencias:** TASK-630/631; TASK-554/562/567/611/612.
- **Criterios:** casos positivos/negativos trazados a CA-F7-143..147; pruebas de permisos sin datos productivos; cada prueba detecta regresión deliberada; resultados reproducibles.
- **Estado:** Pendiente.

---

<!-- ID: TASK-633 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-25.md ; Pendientes.md -->
### [ ] [TASK-633] Aislar el entorno de pruebas de planificación
- **Hallazgo:** AUD-NG-278.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** ejecutar pruebas sin abrir ni alterar hojas productivas.
- **Acción:** introducir adaptadores/repositorios inyectables o Spreadsheet de pruebas dedicado; fixtures deterministas; setup/teardown; limpieza/restauración; bloquear explícitamente el uso de SPREADSHEET_ID productivo desde el runner.
- **Archivos:** backend/academic-service/Code.gs, backend/developer-service/Code.gs y nuevo soporte de pruebas.
- **Dependencias:** AUD-NG-161/TASK-612.
- **Criterios:** pruebas repetidas no alteran hojas reales; todas las escrituras se dirigen a almacenamiento aislado; fixtures se limpian incluso ante excepción; el runner aborta si detecta configuración productiva.
- **Estado:** Pendiente.
- **Origen:** AUD-NG-278.
- **Prioridad:** P1 (Alta).
- **Componentes:** backend/academic-service/Code.gs; backend/developer-service/Code.gs; tests/regression/.
- **Problema:** la suite de planificación usa el Spreadsheet institucional y funciones que crean hojas o agregan registros; no hay fixtures ni limpieza.
- **Corrección:** inyectar repositorio/Spreadsheet de prueba; crear fixtures deterministas; implementar setup/teardown y restauración; abortar si se detecta SPREADSHEET_ID productivo.
- **Aceptación:** ejecuciones repetidas no alteran datos reales; todas las escrituras quedan aisladas; limpieza incluso ante excepción; el runner bloquea configuración productiva.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-634 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-25.md ; Pendientes.md -->
### [ ] [TASK-634] Implementar pruebas conductuales trazadas a CA-F7-148..153
- **Hallazgo:** AUD-NG-277.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** demostrar resultados correctos para cada regla crítica de planificación.
- **Acción:** cubrir creación/actualización; conflictos de docente/aula/sección; disponibilidad y carga; excepciones; evaluaciones; sustituciones; publicación/cancelación; notificaciones/deduplicación; permisos/ámbito; asistencia/portales; entradas inválidas y fallos de persistencia; verificar estado previo/posterior y asignaciones válidas.
- **Archivos:** backend/academic-service/Code.gs, backend/developer-service/Code.gs y tests/regression/.
- **Dependencias:** TASK-633; AUD-NG-236/TASK-554; AUD-NG-252/TASK-611; AUD-NG-253/TASK-610.
- **Criterios:** cada CA tiene escenarios positivos/negativos; las pruebas comprueban valores/efectos y no solo tipos; las operaciones inválidas se rechazan sin mutación; cada test es repetible y aislado.
- **Estado:** Pendiente.
- **Origen:** AUD-NG-277.
- **Prioridad:** P1 (Alta).
- **Componentes:** backend/academic-service/Code.gs; backend/developer-service/Code.gs; tests/regression/.
- **Problema:** TC-F7-01..07 validan forma de respuestas, no resultados de negocio ni la mayoría de reglas de planificación.
- **Corrección:** cubrir creación/actualización, conflictos docente/aula/sección, disponibilidad/carga, excepciones, evaluaciones, sustituciones, publicación/cancelación, notificaciones/deduplicación, permisos, asistencia/portales, entradas inválidas y fallos de persistencia.
- **Aceptación:** cada criterio tiene pruebas positivas/negativas; se verifican valores y efectos; errores no dejan mutaciones parciales; las pruebas son repetibles y aisladas.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-635 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-25.md ; Pendientes.md -->
### [ ] [TASK-635] Añadir concurrencia, integración y reporte reproducible
- **Hallazgo:** AUD-NG-279.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo:** validar las operaciones críticas bajo concurrencia y la coherencia entre módulos.
- **Acción:** ejecutar operaciones paralelas controladas sobre los mismos recursos; probar publicación/cancelación y deduplicación; verificar integración con asistencia y portales; separar suites unitarias, integración y E2E; registrar runId, versión, casos PASS/FAIL/BLOCKED, duración y errores incluso si el runner aborta.
- **Archivos:** backend/academic-service/Code.gs, backend/developer-service/Code.gs y tests/regression/.
- **Dependencias:** TASK-633 y TASK-634; AUD-NG-161/TASK-612.
- **Criterios:** escenarios concurrentes reproducibles; sin duplicados ni estados parciales; vistas coinciden con almacenamiento; resultados identifican ejecutados/fallidos/no completados; ejecución repetible sin datos productivos.
- **Estado:** Pendiente.
- **Origen:** AUD-NG-279.
- **Prioridad:** P1 (Alta).
- **Componentes:** backend/academic-service/Code.gs; backend/developer-service/Code.gs; tests/regression/.
