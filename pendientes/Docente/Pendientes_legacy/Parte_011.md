- **Dependencias/riesgos:** F20-Task03, F20-Task04, identidad y ABAC; riesgo de exponer datos de otros usuarios o disponibilidad obsoleta.
- **Alcance:** consulta/autoservicio; no habilitar administración de catálogo a estudiantes.
- **Criterios de aceptación:** búsquedas y filtros devuelven datos vigentes; ejemplares y estado se muestran correctamente; usuario consulta solo su expediente; reserva respeta reglas; UI es accesible en móvil.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se acredita portal OPAC en el inventario fuente.

---

<!-- ID: F20-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md -->
### [ ] [F20-TASK10] Asociar obras bibliográficas con asignaturas y grados académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones D/F20-36..F20-40 y G P1.
- **Severidad:** Alta. **Objetivo:** vincular bibliografía recomendada con el currículo institucional.
- **Acción ejecutable:** crear relación obra-asignatura-grado-nivel con vigencia y tipo de recomendación; permitir consulta desde OPAC y panel docente.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `BibliotecaCatalogoObras`, catálogos de asignaturas/grados.
- **Dependencias/riesgos:** F20-Task03, catálogos académicos y permisos; riesgo de referencias a asignaturas/grados inexistentes o inactivos.
- **Alcance:** asociación curricular; no duplicar catálogos académicos ni asignar libros automáticamente a estudiantes.
- **Criterios de aceptación:** relaciones validadas contra catálogos activos; múltiples asignaturas/grados por obra; vigencia; filtros por curso; historial de cambios.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no se identifica relación curricular en el informe fuente.

---

<!-- ID: F32-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_32_EDITOR_VISUAL_PDF_CAMPOS_SUPERPUESTOS.md -->
### [ ] [F32-TASK04] Incorporar selección múltiple y alineación en bloque
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** C.2, CAR-12 y G.2.
- **Severidad:** Alta / P1. **Objetivo:** editar grupos de campos de manera eficiente y consistente.
- **Acción ejecutable:** implementar selección múltiple con Shift y marco elástico; agregar alineación izquierda/derecha/centro/superior/inferior y distribución/igualación de dimensiones; mantener selección dentro de la página.
- **Archivos/módulos:** `js/teacher.js`, `addOverlayField`, `initDragField`, `initResizeField` y lienzo PDF.
- **Dependencias/riesgos:** F32-Task02 (precisión geométrica); riesgo de arrastrar el PDF o campos no seleccionados.
- **Alcance:** herramientas de edición en grupo; no alterar coordenadas de otros campos o páginas.
- **Criterios de aceptación:** selección con teclado/mouse/táctil; límites de página; alineación determinista; undo/redo o cancelación segura; accesibilidad de controles; pruebas con grupos, zoom y campos bloqueados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría señala que solo existe selección individual y falta marquee/Shift.

---

<!-- ID: TAREA-10 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-10] Ampliación de criterios existentes derivada de TAREA-10 (2026-11-05)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **AUD-NG-149:** incorporar asignaciones individuales/grupales/recurrentes; persistir y versionar el ciclo de vida de la tarea; emitir comprobante con token almacenado y verificable; usar clave idempotente para evitar entregas/versiones duplicadas. Validar modalidad y alcance al crear.
- **AUD-NG-121:** aplicar en servidor el límite de intentos configurado y las reglas de reentrega, además de la penalización tardía; el comentario actual sobre límites no constituye una validación.
- **AUD-NG-152:** completar transiciones publicable/programada, abierta, vencida y cerrada, separando apertura, fecha límite y cierre.
- **AUD-NG-124:** preservar historial de rúbricas, revisiones parciales, criterios y cambios de evaluación; no sobrescribir silenciosamente el progreso.
- **AUD-NG-158:** derivar autor/profesor de claims verificados en comentarios y devoluciones; comprobar propiedad de la tarea y asignación docente.
- **AUD-NG-002:** mantener protegidas las consultas sensibles de tareas y entregas, sin bypass por PUBLIC_ACTIONS.
  - **Ampliación C1.293:** TASK:85 incluye getStudentTasks, getAllTasks, loadProject, getAllStudentProjects y getPosts en PUBLIC_ACTIONS. La validación pública evita exigir token; getStudentTasks acepta userId del payload y devuelve estado/calificación/comentario/fileId; loadProject cae a DriveApp.getFileById sin comprobar propietario; getAllStudentProjects enumera alumnoNombre/fileId; getPosts confía en authRole del cliente para mostrar borradores. Reforzar identidad, propiedad y ámbito en servidor.

### [AUD-NG-165] Proteger la privacidad y el acceso contextual a comentarios y versiones de entregas
- **Origen:** Auditoría de completadas.md / TAREA-10.
- **Severidad:** Alto (P1; privacidad de entregas y retroalimentación).
- **Archivos:** backend/task-service/Code.gs; js/student.js; js/teacher.js; student-dashboard.html; teacher-dashboard.html.
- **Dependencias:** ROLE_PERMISSIONS, validateContextualAccess, getSubmissionComments, addSubmissionComment, getSubmissionVersions, returnSubmissionForRevision, deleteSubmission, EntregasVersiones, ComentariosEntregas, _verifiedUserId.
- **Problema:** getSubmissionComments devuelve también registros esPrivado=true a cualquier rol que tenga permiso de consulta (incluidos estudiante, padre, tutor y responsable) y no valida propiedad/relación con el expediente. getSubmissionVersions permite consultar por entregaId sin comprobar que la entrega pertenezca al usuario o al ámbito docente. addSubmissionComment confía en autorId, rolAutor y esPrivado recibidos del cliente. returnSubmissionForRevision usa profesorId del payload para identificar al autor. deleteSubmission elimina la fila principal y el archivo, pero no elimina ni marca de forma coherente las versiones/comentarios relacionados.
- **Criterios de aceptación:** comentarios privados solo visibles para docentes asignados y roles expresamente autorizados; estudiantes y responsables solo reciben comentarios públicos de entregas propias/vinculadas; versiones filtradas por propietario o asignación docente aun cuando se consulte por entregaId; autor y rol derivados del token verificado; el cliente no puede elevar esPrivado ni suplantar docentes; devoluciones verifican propiedad de la tarea; borrado lógico conserva trazabilidad y referencias; pruebas negativas con dos estudiantes, dos docentes y responsables no vinculados.
- **Tareas relacionadas (no duplicadas):** AUD-NG-002 (consultas públicas), AUD-NG-124 (propiedad/calificaciones), AUD-NG-158 (ABAC de escrituras docentes).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-165. Los demás vacíos de TAREA-10 amplían tareas existentes.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/task-service/Code.gs`, `js/teacher.js`, `js/student.js`, `student-dashboard.html`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Servicios curriculares, almacenamiento documental, notificaciones y RBAC.
- **Descripción del Alcance:**
  1. Permitir tareas individuales, grupales y recurrentes.
  2. Fechas de publicación, apertura, vencimiento y cierre.
  3. Entregas anticipadas, tardías y reentregas según reglas docentes.
  4. Límites de intentos y penalizaciones por retraso.
  5. Borradores, confirmación de entrega y comprobantes de recepción con tokens.
  6. Estados claros: no iniciada, borrador, entregada, pendiente de revisión, revisada, devuelta para corrección, vencida.
  7. Control de versiones de entregas y metadatos en `VersionesEntregas`.
  8. Comentarios generales y comentarios privados específicos.
  9. Rúbricas analíticas y criterios de evaluación.
  10. Revisiones parciales con guardado de progreso.
  11. Alertas e historial de modificaciones sin alterar entregas anteriores de forma silenciosa.
  12. Gestión de adjuntos, límites de tamaño y manejo de excepciones de Drive.
- **Criterios de Aceptación:**
  - Un estudiante recibe confirmación de una entrega válida.
  - Una entrega incompleta o fallida no se presenta como completada.
  - Las reentregas conservan las versiones anteriores.
  - El docente puede devolver una tarea para corrección sin eliminar su historial.
  - El estudiante ve las instrucciones, fechas, estado y retroalimentación correspondientes.
  - Las entregas tardías siguen las reglas configuradas.
  - Las operaciones repetidas no duplican entregas ni notificaciones.
  - Los archivos y comentarios respetan los permisos del curso.
- **Estado:** Pendiente

---

<!-- ID: TAREA-11 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-11] Ampliación de criterios derivada de TAREA-11 (2026-11-05)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **AUD-NG-121:** hacer cumplir en backend fecha de apertura/cierre, duración y máximo de intentos por estudiante; rechazar entregas fuera de ventana o después del máximo permitido y no confiar en temporizadores del cliente.
- **AUD-NG-124:** incorporar corrección manual por pregunta abierta, puntuación parcial, rúbricas/criterios y guardado del progreso de revisión con historial.
- **AUD-NG-006:** aplicar clave idempotente y reserva atómica a submitExam; una repetición tras timeout debe recuperar la entrega existente y no crear otra.
- **AUD-NG-011:** persistir areaId/ámbito curricular en exámenes y reactivos; validar asignación/área y resolver el servicio autorizado.
- **AUD-NG-002:** validar propiedad antes de consultar resultados por entregaExamenId y controlar el momento/rol de exposición de respuestas correctas.
- **AUD-NG-158:** limitar gestión/consulta de bancos y exámenes al ámbito curricular y asignaciones verificadas del docente.

### [AUD-NG-166] Completar el modelo verificable de reactivos y la integridad del motor de exámenes
- **Origen:** Auditoría de completadas.md / TAREA-11.
- **Severidad:** Alto (P1).
- **Archivos:** backend/exam-service/Code.gs; js/exam.js; js/quizpro.js; exam.html; results.html.
- **Problema:** el banco carece de validación de esquema/referencias; createExam no persiste todos los campos declarados de Examenes/PreguntasExamen; no conserva vínculo/versionado de reactivos reutilizados; faltan modalidades exigidas; no existe snapshot inmutable para exámenes ya realizados; la analítica psicométrica requerida no está implementada de forma verificable.
- **Criterios:** validar tipos, opciones, respuestas, puntos y referencias curriculares en servidor; persistir área/tema/dificultad/etiquetas/objetivos/criterios; relación estable/versionada con BancoPreguntas; soportar las nueve modalidades (incluidos adjuntos); conservar snapshot de reactivos aplicados; ofrecer analítica psicométrica reproducible por pregunta/tema/asignatura/grupo.
- **Tareas relacionadas (no duplicadas):** AUD-NG-121 (fechas/duración/intentos), AUD-NG-124 (rúbricas/revisión parcial), AUD-NG-006 (idempotencia), AUD-NG-011 (área/routing), AUD-NG-002 (propiedad/consultas), AUD-NG-158 (ámbito docente).
- **Ajuste normativo NDASC 1.5 (2026-11-18):** las acciones del motor de exámenes deben validar el rol/permiso una vez en el punto de entrada y reutilizar la identidad/contexto durante la operación. La carga de archivos o imágenes asociadas a preguntas no debe añadir autorizaciones entre servicios ni controles de seguridad repetidos por archivo o fragmento; conservar solo los datos y límites técnicos indispensables para guardar y recuperar el adjunto. Mantener las reglas funcionales de tipos, respuestas, puntos, referencias y ocultación de respuestas correctas, así como la integridad de los exámenes ya aplicados. No añadir validación transaccional para el registro académico ordinario.
- **Pruebas y CI:** ante fallos de Node.js, CLI o GitHub Actions, diagnosticar y probar una vía equivalente sin reducir cobertura ni cambiar código para forzar aprobación.
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-166. Progreso de auditoría: 17/183; 166 pendientes. Siguiente tarea: TAREA-12.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/exam-service/Code.gs`, `js/quizpro.js`, `js/exam.js`, `exam.html`, `results.html`
- **Dependencias Expuestas:** Tarea 08, Tarea 09, sistema de evaluación y registro académico.
- **Descripción del Alcance:**
  1. Soporte para preguntas de opción múltiple, selección múltiple, verdadero/falso, respuesta corta, respuesta extensa, numéricas, emparejamiento, ordenación y preguntas con archivos/imágenes.
  2. Bancos de preguntas organizados por área, asignatura, grado, tema y nivel de dificultad en `BancoPreguntas`.
  3. Etiquetas, objetivos de aprendizaje y criterios.
  4. Reutilización de reactivos en distintos exámenes sin duplicar.
  5. Configuración de duración, fechas, intentos, aleatoriedad y disponibilidad.
  6. Separación estricta de respuestas correctas antes del momento autorizado.
  7. Recuperación ante interrupciones de conectividad y prevención de solicitudes duplicadas.
  8. Calificación manual para preguntas abiertas con asignación de puntos parciales y rúbricas.
  9. Analítica psicométrica por pregunta, tema, asignatura y grupo.
- **Criterios de Aceptación:**
  - Cada tipo de pregunta tiene reglas de validación y calificación definidas.
  - Los exámenes respetan las fechas, la duración y los intentos configurados.
  - La interrupción de conexión no duplica una respuesta ya registrada.
  - Las respuestas correctas no se exponen antes del momento autorizado.
  - Las preguntas de revisión manual permanecen pendientes hasta que el docente las califique.
  - Las calificaciones se reflejan correctamente en los resultados académicos.
  - Los análisis estadísticos coinciden con las respuestas y puntuaciones almacenadas.
  - Los cambios en un banco de preguntas no alteran silenciosamente exámenes ya realizados.
- **Estado:** Pendiente

---

<!-- ID: TAREA-12 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-12] Ampliación de criterios derivada de TAREA-12 (2026-11-05)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **AUD-NG-002:** getStudentAcademicReport debe derivar el estudiante de claims verificados o comprobar relación familiar; no debe exponer registros no publicados ni ignorar el ámbito/periodo autorizado.
- **AUD-NG-158:** incluir todas las operaciones de calificación institucional, rúbricas, competencias, recuperación, cierre, revisión, reapertura y rectificación en ABAC server-side; actor/autoridad deben derivarse de claims, no de campos libres del payload.
- **AUD-NG-124:** conservar su alcance original de historial/propiedad de calificaciones de entregas; no absorber el libro académico consolidado, que se registra en AUD-NG-167.

### [AUD-NG-167] Unificar la integridad del libro de calificaciones y el ciclo institucional de evaluación
- **Origen:** Auditoría de completadas.md / TAREA-12.
- **Severidad:** Alto (P1).
