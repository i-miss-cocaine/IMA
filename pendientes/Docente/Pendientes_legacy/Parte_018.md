- **Archivos/módulos:** `backend/academic-service/Code.gs`, esquema `AsignacionesDocentes`, `getStudentSchedule`, `getIndividualCalendar`, `getTeacherAssignments`, `getCoordinatorOverview`, `syncAcademicScheduleIntegrity`.
- **Dependencias:** AUD-NG-168, TASK-585, TASK-591, TASK-587.
- **Criterios verificables:** antes del inicio se presenta titular; durante el intervalo se presenta sustituto; después del fin vuelve a presentarse titular; un período vacío/invertido se rechaza; los registros históricos no se sobrescriben; todas las vistas usan el mismo resolver y estados; una sustitución cancelada deja de ser efectiva.
- **Prioridad:** P1. **Estado:** Pendiente.

---

<!-- ID: TASK-608 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-16.md -->
### [ ] [TASK-608] Implementar planificación, previsualización y aplicación multibloque de sustituciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-168 ampliado; AUD-NG-250 ampliado.
- **Severidad:** Alto.
- **Objetivo:** localizar todos los bloques/actividades afectados y aplicar una sustitución relacionada a varios horarios sin omitir asignaturas ni crear ofertas ficticias.
- **Acción ejecutable:** aceptar IDs explícitos de horarios/ofertas afectadas; construir una vista previa por bloque con docente titular, grupo, asignatura, aula, período y sustituto; comprobar disponibilidad por fecha/día/hora, carga laboral, jornada/turnos/vacaciones, aula y requisitos académicos; registrar relación sustitución-bloque; confirmar el lote con operación identificable, lock, versión/idempotencia y all-or-none o recuperación/reconciliación; preservar la asignación titular.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `js/teacher.js`, `teacher-dashboard.html`, `AsignacionesDocentes`, `HorariosClase`.
- **Dependencias:** TASK-605, TASK-606, TAREA-F7-IMP-15, TASK-173, TASK-598, TASK-585, TASK-607.
- **Criterios verificables:** preview no escribe; todos los bloques elegidos aparecen con IDs; cada conflicto identifica el bloque y razón; no se crea una OfertaAcademica como efecto colateral; el lote no deja asignaciones parciales; reintento no duplica; el titular se conserva y la sustitución queda vinculada a cada bloque.
- **Prioridad:** P1. **Estado:** Pendiente.

---

<!-- ID: TASK-613 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-18.md -->
### [ ] [TASK-613] Definir el modelo canónico y ciclo de vida de las restricciones curriculares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-255, H2.
- **Severidad:** Alto.
- **Objetivo:** persistir relaciones con tipo, ámbito, vigencia, actor y versiones inequívocas.
- **Acción ejecutable:** definir esquema versionado con asignaturas/plan, tipo, año/período, grado/sección y tipo de actividad/recursos; validar IDs/tipos; implementar alta, edición, desactivación y consulta filtrada; registrar historial inmutable con _verifiedUserId, fecha y motivo; agregar bloqueo/idempotencia y preview.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; ROLE_PERMISSIONS; validateRolePermission/validateContextualAccess; RestriccionesCurriculares e historial; tests/regression.
- **Dependencias y riesgos:** AUD-NG-001/168/255; TASK-516/567/605/606; CatalogoAsignaturas, PlanAsignaturas, MallaCurricularDist, AnosLectivos y PeriodosAcademicos. Migrar reglas antiguas sin perder su ámbito.
- **Alcance:** contrato y ciclo de vida; no implementar el motor ni la UI completa.
- **Criterios de aceptación:** esquema con vigencia/ámbito; IDs/tipos validados; edición/desactivación autorizadas; historial inmutable y atribuible; contradicciones comparadas en el mismo ámbito; preview sin persistir.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas de migración/concurrencia/historial y revisión independiente.

---

<!-- ID: TASK-614 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-18.md -->
### [ ] [TASK-614] Integrar el motor de dependencias curriculares en todas las rutas de planificación
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-254, H1.
- **Severidad:** Alto.
- **Objetivo:** aplicar las cinco clases de relaciones antes de crear, reorganizar, importar, restaurar o publicar horarios.
- **Acción ejecutable:** resolver OfertaID a AsignaturaID/plan/grado/sección/año/período; normalizar HorariosClase; implementar coincidencia, no coincidencia, secuencia, recursos compartidos y separación; evaluar intervalos/ámbitos; ejecutar independientemente de aulaCodigo; devolver bloqueos/advertencias estructurados con ID de regla y explicación; integrar create/edit, generación, importación, copia, plantilla, restore, preview y publicación; fallar de forma cerrada ante errores de configuración.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; checkScheduleConflict y consumidores de planificación; tests/regression.
- **Dependencias y riesgos:** TASK-613; TASK-519/533/598; AUD-NG-168/236/239/248; F7-IMP-01/04. Evitar confundir ID de oferta con ID de asignatura.
- **Alcance:** motor e integración; no duplicar CRUD ni catálogo.
- **Criterios de aceptación:** casos positivos/negativos por tipo; reglas solo afectan ámbito; publicación revalida; razones identifican regla/asignaturas/horario; ningún error se ignora.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de pruebas del motor, rutas y revisión independiente.

---

<!-- ID: TASK-623 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-22.md -->
### [ ] [TASK-623] Normalizar el contrato de plantillas y la selección de componentes reutilizables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-266.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo y acción:** definir el esquema canónico de HorariosClase y una estructura versionada de plantilla; resolver período/oferta fuente; corregir la extracción de filas; permitir seleccionar distribución semanal, períodos, asignaturas, secciones y preferencias; excluir docentes/aulas/asignaciones por defecto cuando deban revalidarse; impedir guardar una plantilla vacía como éxito.
- **Archivos/módulos:** backend/academic-service/Code.gs, PlantillasHorarios, HorariosClase y contratos de consulta.
- **Dependencias:** AUD-NG-168, AUD-NG-236, AUD-NG-241 y sus tareas de esquema/relaciones canónicas.
- **Criterios verificables:** filas de origen se recuperan con el esquema canónico; la plantilla contiene solo componentes seleccionados; docente/aula no se heredan sin decisión explícita y validación; referencias fuente/período son identificables; una plantilla vacía o incompatible produce error explícito; aplicar no modifica su versión original.
- **Estado:** Pendiente.

---

<!-- ID: TASK-624 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-22.md -->
### [ ] [TASK-624] Implementar validación, previsualización y confirmación segura de plantillas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-267.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo y acción:** resolver referencias contra catálogos del período destino; comprobar oferta, asignatura, docente, aula, disponibilidad y colisiones de sección; pasar claves canónicas al validador; bloquear la aplicación ante conflictos o referencias faltantes; mostrar propuesta y permitir ajustes antes de confirmar; crear únicamente borradores y mantener publicación como acción separada.
- **Archivos/módulos:** backend/academic-service/Code.gs, checkScheduleConflict, applyScheduleTemplate y controladores UI.
- **Dependencias:** TASK-623, AUD-NG-236, AUD-NG-168, F7-IMP-01/F7-IMP-02.
- **Criterios verificables:** cada referencia faltante se presenta antes de confirmar; conflictos de aula/docente/oferta bloquean la escritura; el resultado de validación contiene detalles reales; el modo preview no muta hojas; ajustes vuelven a validar; confirmar crea borradores con esquema canónico y nunca publica automáticamente.
- **Estado:** Pendiente.

---

<!-- ID: TASK-626 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-23.md -->
### [ ] [TASK-626] Integrar el flujo de impresión docente con filtros y vista previa
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-270.
- **Severidad/Prioridad:** ALTO/P1.
- **Objetivo y acción:** incorporar en teacher-dashboard.html los controles, modal, vista previa y contenedores que requiere js/teacher.js; permitir seleccionar perspectiva docente/sección/aula, período e intervalo de fechas; cargar solo el conjunto filtrado y autorizado; conectar los eventos sin fallback a imprimir toda la página.
- **Archivos/módulos:** teacher-dashboard.html, js/teacher.js, backend/academic-service/Code.gs, css/style.css.
- **Dependencias:** AUD-NG-246, AUD-NG-247, TASK-584..TASK-589, AUD-NG-161.
- **Criterios verificables:** los nodos existen y están conectados; la selección modifica exactamente el dataset del preview; el documento no contiene filas fuera del filtro; los errores de carga se muestran y no se presentan como horarios vacíos; el control de rol/ámbito se valida en servidor.
- **Estado:** Pendiente.

---

<!-- ID: TASK-648 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-648] Incorporar regresión funcional de procesos académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Hallazgo: AUD-NG-293. Severidad: Alto.
- Objetivo: probar flujos de docentes, jornalizaciones, sílabos, eventos, horarios y tareas.
- Acción: fixtures/dobles aislados; invocar contratos y operaciones de cada flujo; validar estados, reglas, errores y persistencia simulada.
- Archivos: suite modular-dashboard; servicios USER/ACADEMIC/TASK/EXAM y DEVELOPER.
- Dependencias/riesgos: reglas académicas, datos sintéticos y contratos.
- Alcance: sin escrituras productivas.
- Aceptación: casos positivos, negativos y límite por flujo; resultados individuales reproducibles.
- Prioridad: P1. Estado: Pendiente.

---

<!-- ID: AUD-NG-171 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-171] Completar catálogo reutilizable, versionado y relaciones de proyectos interdisciplinarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- Severidad: Medio (P2).
- Origen: Auditoría TAREA-18 de completadas.md; archivos backend/academic-service/Code.gs, js/teacher.js y teacher-dashboard.html.
- Problema: el backend solo registra filas básicas en RecursosEducativosReutilizables y ProyectosInterdisciplinarios. Los proyectos guardan departamentos como texto, no enlazan RecursoID ni versiones; el año lectivo está fijado en 2026. El campo Version es texto suministrado por el cliente, sin historial ni linaje; manageReusableResource siempre hace appendRow incluso cuando recibe recursoId, por lo que no actualiza ni evita duplicados. El controlador docente busca un modal ausente en teacher-dashboard.html. No se demuestra integración de recursos con actividades publicadas ni preservación de la versión histórica usada.
- Alcance: catálogo con referencias curriculares canónicas (área, asignatura, grado, tema, idioma); filtros efectivos; versionado append-only con relación padre/hija, autor verificado, fecha y estado; proyectos interdisciplinarios con departamentos/áreas por ID, año lectivo, líder verificado y relación explícita a múltiples recursos/versiones; permisos por recurso/proyecto; UI operativa en teacher-dashboard; prevención de duplicados y pruebas de integridad/historial.
- Criterios: un recurso se localiza por todas sus dimensiones; proyecto enlaza varios recursos de varias áreas; cada cambio genera nueva versión sin alterar referencias de actividades históricas; reutilización no duplica archivos Drive ni rompe ACL; autoría y permisos derivan de claims verificados; no existen IDs duplicados ni proyectos huérfanos; pruebas cubren dos áreas, dos docentes, versiones y periodos históricos.
- Relacionadas: AUD-NG-164 (catálogo curricular maestro), AUD-NG-158 (ABAC y actor verificado), TASK-296 (XSS, validación de enlaces y privacidad de Drive).
- Estado: [ ] Pendiente

---

<!-- ID: F8-TASK25 | Fuentes: completadas.md -->
### [ ] [F8-TASK25] Incorporar estadísticas descriptivas y una visualización de la distribución de calificaciones de exámenes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **ID Anterior:** `[TAREA-F8-OPT-02]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-OPT-02 (P2 · Analítica de Exámenes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Ampliación analítica)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** Cuestionarios, resultados de exámenes, libro de calificaciones y permisos docentes
- **Descripción del Alcance:**
  Proporcionar un resumen estadístico descriptivo y un gráfico de distribución de calificaciones por intervalos para cada examen, permitiendo al docente analizar el desempeño del grupo e incluir opcionalmente una curva normal de referencia.

  Requisitos Funcionales:
  1. Filtrar resultados por curso, asignatura, examen, grupo y período académico respetando permisos docentes.
  2. Calcular métricas descriptivas: total de evaluados, pendientes, nota promedio, mediana, mínimo, máximo, desviación estándar y % de aprobación.
  3. Renderizar gráfico de frecuencia por intervalos de puntuación identificando concentración y dispersión.
  4. Incluir curva de distribución normal de referencia únicamente cuando sea estadísticamente pertinente.
  5. Distinguir claramente los datos reales observados de las curvas de referencia.
  6. Garantizar que la generación de estadísticas sea de solo lectura y no altere las calificaciones del libro oficial.
- **Criterios de Aceptación:**
  - CA-F8-016: El informe estadístico y gráfico corresponde exactamente al examen y grupo seleccionado.
  - CA-F8-017: La generación del gráfico de distribución no modifica ni recalcula las notas oficiales.
  - CA-F8-018: Un grupo sin calificaciones muestra un estado vacío comprensible en lugar de un gráfico erróneo.
- **Estado:** Pendiente

---

<!-- ID: F11-TASK17 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md -->
### [ ] [F11-TASK17] Consolidar indicadores de calidad educativa y cumplimiento pedagógico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** sección 3.C.5; existen métricas en `getCurricularAnalyticsReport`, pero falta reporte consolidado de cumplimiento pedagógico.
- **Severidad:** Media. **Objetivo:** disponer de indicadores agregados y trazables sobre planificación y cumplimiento.
- **Acción ejecutable:** definir indicadores, fuentes, fórmulas y periodos; consolidar entregas/revisiones de F11-Task09/10, supervisiones y métricas curriculares en un reporte con filtros autorizados.
