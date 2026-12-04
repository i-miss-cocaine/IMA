- **Criterios de Aceptación:** No se puede consultar el perfil ni tutor de un estudiante fuera del ámbito asignado; no se pueden leer ni crear trámites en nombre de otro usuario; pruebas negativas de IDOR con IDs válidos de otro estudiante, otro tutor y otro profesor; roles administrativos mantienen solo los permisos explícitos que correspondan.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-521 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-521] Normalizar el DTO de horarios y su mapeo de columnas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-237 / H3; amplía AUD-NG-168.
- **Severidad:** Crítico.
- **Objetivo:** representar fielmente estado, grado, sección, asignatura, docente, aula y fechas.
- **Acción ejecutable:** definir esquema canónico HorariosClase y mapear columnas por encabezado/índice centralizado; obtener asignatura/grupo desde OfertaAcademica; filtrar Cancelado/Inactivo con estado real; no inferir grado/sección desde Estado/timestamp.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** OfertaAcademica, AsignacionesDocentes, HorariosClase, CalendarioAcademico y reportes existentes.
- **Alcance:** consultas y DTO de la matriz; preservar compatibilidad de consumidores existentes mediante migración controlada.
- **Criterios de aceptación:** DTO devuelve valores reales; cancelados no se presentan vigentes; asignatura y sección corresponden a la oferta; filtros devuelven fixtures exactos.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-532 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-532] Aislar escenarios de planificación del horario oficial
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-239 / H1-H2.
- **Severidad:** Crítico.
- **Objetivo:** almacenar propuestas completas en un espacio independiente hasta que se publiquen.
- **Acción ejecutable:** crear esquema de escenario con escenarioId, año/período, creador, estado, parámetros, asignaciones, restricciones y logs; asociar cada bloque al escenario; no insertar filas en HorariosClase durante generación; permitir recuperar/retomar/descartar.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; almacenamiento académico; js/teacher.js.
- **Dependencias y riesgos:** HorariosClase, EscenariosHorarios, VersionesHorarios, permisos y migración de borradores existentes.
- **Alcance:** ciclo de vida de escenarios; no cambiar el motor de optimización.
- **Criterios de aceptación:** generar/editar/descartar no cambia HorariosClase; escenario recuperado reproduce parámetros y asignaciones; cada fila de propuesta tiene vínculo único a escenarioId.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-556 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-556] Implementar simulación y confirmación segura de reprogramaciones sin perder historial
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-242 / H1-H6; amplía AUD-NG-238.
- **Severidad:** Crítica.
- **Objetivo:** aplicar únicamente propuestas que hayan sido simuladas y revalidadas, manteniendo la identidad e historial de la evaluación.
- **Acción ejecutable:** crear operación de confirmación que reciba propuesta/versionado, revalide conflictos al confirmar, actualice la misma evaluación por ExamenID, use idempotencia/lock y registre actor, motivo, antes/después; propagar fecha efectiva a calendarios y vistas; impedir eliminación física si existen calificaciones/recuperaciones/referencias históricas.
- **Archivos/módulos afectados:** backend/exam-service/Code.gs; backend/academic-service/Code.gs; hojas Examenes, EntregasExamen, CalificacionesEstudiantes, RecuperacionesEstudiante y CalendarioAcademico.
- **Dependencias y riesgos:** TASK-552..TASK-555; concurrencia, duplicados, datos históricos y operación de calendario.
- **Alcance:** la simulación permanece sin efectos laterales; la confirmación es una operación separada, atómica o compensable, y nunca crea un segundo examen para reprogramar el existente.
- **Criterios de aceptación:** simulación no escribe; confirmación revalida; ExamenID permanece estable; no se duplican evaluaciones; calificaciones/entregas/recuperaciones siguen vinculadas; calendario/vistas reflejan fecha efectiva; fallos parciales no dejan referencias huérfanas.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: TASK-557 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-07.md -->
### [ ] [TASK-557] Conectar la interfaz docente de programación y simulación de evaluaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-242 / H5-H6; amplía AUD-NG-237.
- **Severidad:** Crítica.
- **Objetivo:** hacer accesible el flujo de programación, validación, simulación y confirmación desde el dashboard.
- **Acción ejecutable:** incorporar botón, modal y formulario reales; agregar campos de fecha/hora efectiva, tipo, período, grupo, docente, aula y recursos; conectar la validación antes de guardar/editar; mostrar conflictos y estudiantes afectados; habilitar confirmar solo después de simulación vigente y autorizada.
- **Archivos/módulos afectados:** teacher-dashboard.html; js/teacher.js; js/api.js; backend/exam-service/Code.gs.
- **Dependencias y riesgos:** TASK-552..TASK-556; navegación y permisos docentes; evitar HTML dinámico inseguro.
- **Alcance:** no alterar flujos de tareas no evaluativas ni crear controles sin invocador real.
- **Criterios de aceptación:** los nodos HTML existen; el botón abre el modal; crear/editar/reprogramar ejecuta el mismo motor; la propuesta y sus causas se ven antes de confirmar; la UI muestra errores reales y no declara éxito anticipado.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente.

---

<!-- ID: AUD-NG-165 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-165] Proteger la privacidad y el acceso contextual a comentarios y versiones de entregas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen:** Auditoría de completadas.md / TAREA-10.
- **Severidad:** Alto (P1; privacidad de entregas y retroalimentación).
- **Archivos:** backend/task-service/Code.gs; js/student.js; js/teacher.js; student-dashboard.html; teacher-dashboard.html.
- **Dependencias:** ROLE_PERMISSIONS, validateContextualAccess, getSubmissionComments, addSubmissionComment, getSubmissionVersions, returnSubmissionForRevision, deleteSubmission, EntregasVersiones, ComentariosEntregas, _verifiedUserId.
- **Problema:** getSubmissionComments devuelve también registros esPrivado=true a cualquier rol que tenga permiso de consulta (incluidos estudiante, padre, tutor y responsable) y no valida propiedad/relación con el expediente. getSubmissionVersions permite consultar por entregaId sin comprobar que la entrega pertenezca al usuario o al ámbito docente. addSubmissionComment confía en autorId, rolAutor y esPrivado recibidos del cliente. returnSubmissionForRevision usa profesorId del payload para identificar al autor. deleteSubmission elimina la fila principal y el archivo, pero no elimina ni marca de forma coherente las versiones/comentarios relacionados.
- **Criterios de aceptación:** comentarios privados solo visibles para docentes asignados y roles expresamente autorizados; estudiantes y responsables solo reciben comentarios públicos de entregas propias/vinculadas; versiones filtradas por propietario o asignación docente aun cuando se consulte por entregaId; autor y rol derivados del token verificado; el cliente no puede elevar esPrivado ni suplantar docentes; devoluciones verifican propiedad de la tarea; borrado lógico conserva trazabilidad y referencias; pruebas negativas con dos estudiantes, dos docentes y responsables no vinculados.
- **Tareas relacionadas (no duplicadas):** AUD-NG-002 (consultas públicas), AUD-NG-124 (propiedad/calificaciones), AUD-NG-158 (ABAC de escrituras docentes).
- **Estado:** Pendiente.

Hallazgo nuevo: AUD-NG-165. Los demás vacíos de TAREA-10 amplían tareas existentes.

- **Evidencia local:** Task-Service security local contracts run 44171548172 SUCCESS (Node.js 22.23.4): security contract, ownership, grade history 14/14, mutation 13 tests, access 30 tests, resubmission, deadline history, upload, single-auth y `node --check js/teacher.js` PASS. Task-Service backup/restore run 44171274487 SUCCESS.
- **Cobertura:** dos estudiantes, dos docentes, responsables vinculados/no vinculados, consulta por entrega/tarea, autoría falsificada, notas privadas, versiones históricas, preview, denegaciones registradas sin contenido privado, borrado lógico idempotente, reentrega, timeout de lock y serialización de comentarios.
- **Decisión de integridad:** deleteSubmission conserva fila, Drive, EntregasVersiones y ComentariosEntregas; registra estado/actor/rol/fecha/motivo. La reentrega reactiva la misma entrega, crea nueva versión y limpia nota/deletion metadata; enlaces externos permanecen en el historial de versiones.
- **Limitación:** privacidad efectiva de permisos Drive, Sheets y despliegue real queda Pendiente beta en BETA-FUNC-122.
---

<!-- ID: AUD-NG-166 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-166] Completar el modelo verificable de reactivos y la integridad del motor de exámenes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen:** Auditoría de completadas.md / TAREA-11.
- **Severidad:** Alto (P1).
- **Archivos:** backend/exam-service/Code.gs; js/exam.js; js/quizpro.js; exam.html; results.html.
- **Problema:** el banco carece de validación de esquema/referencias; createExam no persiste todos los campos declarados de Examenes/PreguntasExamen; no conserva vínculo/versionado de reactivos reutilizados; faltan modalidades exigidas; no existe snapshot inmutable para exámenes ya realizados; la analítica psicométrica requerida no está implementada de forma verificable.
- **Criterios:** validar tipos, opciones, respuestas, puntos y referencias curriculares en servidor; persistir área/tema/dificultad/etiquetas/objetivos/criterios; relación estable/versionada con BancoPreguntas; soportar las nueve modalidades (incluidos adjuntos); conservar snapshot de reactivos aplicados; ofrecer analítica psicométrica reproducible por pregunta/tema/asignatura/grupo.
- **Tareas relacionadas (no duplicadas):** AUD-NG-121 (fechas/duración/intentos), AUD-NG-124 (rúbricas/revisión parcial), AUD-NG-006 (idempotencia), AUD-NG-011 (área/routing), AUD-NG-002 (propiedad/consultas), AUD-NG-158 (ámbito docente).
- **Estado:** Pendiente.
- **Avance (2026-11-18):** normalización y persistencia de metadatos de reactivos; snapshot inmutable por entrega; analítica psicométrica por pregunta/tema/asignatura/grupo; autoría y respuesta de las nueve modalidades. Se implementó el circuito de adjuntos: carga desde la interfaz estudiantil, validación de MIME y límite de 5 MiB por archivo, almacenamiento privado en Drive, relación por entrega/examen/pregunta/estudiante, lectura mediante el endpoint de resultados autorizado y compensación de archivos/metadatos ante fallos de escritura. Se mantiene la revisión manual de reactivos adjuntos. GitHub Actions Exam-Service 44293396510 SUCCESS: sintaxis de las tres interfaces, nueve esquemas, nuevo contrato de adjuntos y regresiones de mutación/lectura/ownership/single-auth.
- **Revisión adicional (2026-11-18):** la referencia oficial de Apps Script confirmó que Permission.NONE solo se admite con Access.ANYONE; se sustituyó por Access.PRIVATE + Permission.VIEW y se añadió una aserción al contrato para impedir la combinación inválida. Exam-Service Actions 44293858585 SUCCESS en el HEAD cb71ca436b5135576b991a9544b94c2eae35635f.
- **Cierre de implementación (2026-11-18):** Completada en código conforme a NDASC 1.5. Los 35 contratos Exam-Service pasan (Actions 44294486069); node --check de backend/exam-service/Code.gs y de todos los JS bajo js/ y backend/ pasa. La suite general queda 161/164 con tres fallos externos (ACCOUNTING Phase22, ACCOUNTING binary integrity y session-token-expiry USER/valid), no introducidos por AUD-NG-166.
- **Pendiente beta independiente:** BETA-FUNC-123 conserva la prueba manual de navegador, Drive/Sheets reales, permisos efectivos y recorrido integral de nueve modalidades. Estas comprobaciones requieren despliegue y no bloquean el cierre de implementación según NDASC 1.5.
- **Verificación ampliada (2026-11-18):** los 35 contratos Node.js del Exam-Service pasan en conjunto (workflow 44294486069 SUCCESS). También pasan node --check del backend Apps Script y la sintaxis de todos los archivos JavaScript de js/ y backend/. La ejecución general del repositorio encontró 164 archivos de prueba: 161 PASS y 3 fallos fuera de AUD-NG-166: phase22-document-management-suite-contract.test.js (falta configureSchoolDocumentTemplate en ACCOUNTING), accounting-school-document-binary-integrity.test.js (falta ensureSchoolDocumentIssuedSchema_ en ACCOUNTING) y session-token-expiry.test.js (caso USER/valid). No se modificaron esos módulos ni sus contratos.
- **CLI:** no existe directorio CLI, package.json ni script de pruebas CLI en el repositorio; no hay suite CLI que ejecutar.
- **Hallazgo CI ajeno al alcance:** Department Scope 44293259425 falló en Phase22 porque el contrato solicita configureSchoolDocumentTemplate, función ausente en el servicio ACCOUNTING. No corresponde al motor de exámenes ni se modificó ese módulo.

Hallazgo nuevo: AUD-NG-166. Progreso de auditoría: 18/183; 165 pendientes. AUD-NG-166 completada en código; BETA-FUNC-123 continúa pendiente de validación desplegada. Siguiente tarea elegible: AUD-NG-167 / TAREA-12.

---

<!-- ID: AUD-NG-167 | Fuentes: Pendientes.md -->
### [~] [AUD-NG-167] Unificar la integridad del libro de calificaciones y el ciclo institucional de evaluación
- **Origen:** Auditoría de completadas.md / TAREA-12.
- **Severidad:** Alto (P1).
- **Archivos:** backend/academic-service/Code.gs; backend/exam-service/Code.gs; js/teacher.js; js/student.js; teacher-dashboard.html.
- **Problema:** calificaciones identificadas solo por evaluacionId+userId; consultas sin filtro completo por periodo/asignatura; ponderaciones duplicadas/hardcodeadas; cálculo unificado con validaciones insuficientes; rúbricas/competencias sin esquema ni integración UI; cierre/publicación y rectificación sin transición/autoridad contextual verificable; recuperación CAT-GLOBAL; boletines desconectados de la fuente consolidada y equivalencia SACE no acreditada.
- **Criterios:** clave contextual estable; validar configuración de ponderaciones y notas; cálculo server-side único con pendientes distintos de cero; rúbricas analíticas y competencias vinculadas a catálogos; revisión/publicación/cierre/rectificación con permisos y transiciones verificadas; recuperación asociada a calificación real; boletines oficiales desde notas consolidadas y compatibilidad SACE demostrable.
