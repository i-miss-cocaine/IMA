Nota de reconciliación (2026-11-05): AUD-NG-163 se solapa con TASK-064 (cuotas/capacidad/alertas), AUD-NG-144/AUD-NG-145 (health checks/bitácora), AUD-NG-006/AUD-NG-069/AUD-NG-133/AUD-NG-161 (reintentos/idempotencia/pruebas) y TASK-154/TASK-227/TASK-265 (checkpoints/reanudación). Se conserva el rastro, pero no debe ejecutarse como tarea independiente.


---

## Ampliación de criterios existentes derivada de TAREA-05 (2026-11-05)

No se crea un AUD-NG nuevo. Se añaden estas precisiones a las tareas existentes, sin borrar ni reemplazar sus registros:

- AUD-NG-075/076/077: comprobar selección y aislamiento por departamento, servicio, dominio, ciclo, tipo de dato y cuenta propietaria; impedir fallback no autorizado al Spreadsheet principal.
- AUD-NG-078: registrar por servicio cuenta propietaria, identidad administradora, identidad de despliegue y principal de ejecución, proyecto/deployment/version, endpoint, recursos y permisos efectivos. Añadir sustitución del administrador, transferencia/recuperación de propiedad y renovación/revocación de autorizaciones. Evaluar y documentar Google Workspace, Shared Drives y delegación. No aceptar como despliegue una fila de catálogo con PASS fijo; exigir comprobación real. Incorporar un departamento mediante configuración/plantilla sin duplicar backend ni editar listas dispersas.
- AUD-NG-080/081/082: actor verificado en cambios de propietario/administrador y pruebas de continuidad multicuenta, revocación y recuperación.
- AUD-NG-083/084/085/086: tráfico interservicio real, secretos independientes por servicio, anti-replay correcto y autorización por emisor/receptor/acción/versión.
- AUD-NG-131/AUD-NG-144: URLs reales, versiones coherentes y estado operativo comprobado; ningún placeholder puede figurar como ACTIVE.
- TASK-064: atribuir consumo de cuotas a la identidad y servicio reales.

Hallazgo nuevo: ninguno. Las brechas de TAREA-05 se vinculan a tareas preexistentes.


---

## Ampliación de criterios existentes derivada de TAREA-06 (2026-11-05)

No se crea un AUD-NG nuevo. Las brechas se vinculan a tareas ya existentes y se precisan sus criterios:

- AUD-NG-154: ampliar los archivos cubiertos a backend/accounting-service/Code.gs y backend/user-service/Code.gs, además de TASK/ACADEMIC. Normalizar nombres (case, acentos y espacios), usar IDs estables y rutas canónicas; verificar que tryLock se adquirió antes de continuar. Considerar que ScriptLock solo coordina ejecuciones del mismo proyecto y definir un mecanismo seguro cuando varios deployments comparten el mismo padre de Drive. Incluir todas las estructuras departamentales, no solo la docente.
- AUD-NG-155: verificar que toda carga (normal y reanudable) conserva el Drive fileId real, ruta, metadatos y relación con expediente/registro; detectar archivos huérfanos y fallos de persistencia.
- AUD-NG-058/TASK-143: incluir también las rutas del servicio TASK que comparten carpetas con ANYONE_WITH_LINK; auditar archivos y carpetas existentes, permisos heredados y accesibilidad anónima, y confirmar la revocación efectiva de enlaces no autorizados.
- TASK-139/TASK-140/TASK-295/TASK-346: aplicar permisos por operación, categoría/sensibilidad, rol, departamento y relación con expediente; evaluar herencia y revocar accesos residuales.
- TASK-345: detectar archivos/carpetas inexistentes, movidos, inaccesibles, huérfanos y referencias rotas.
- TASK-149/TASK-150/TASK-456: definir archivado, traslado, conservación y eliminación con autorización, retención y trazabilidad.
- Las rutas de USER/ACCOUNTING que sustituyen PARENT_FOLDER_ID ausente o inválido por DriveApp.getRootFolder() deben generar error/alerta observable o usar una política de fallback explícita y autorizada; no crear silenciosamente en la raíz de la cuenta ejecutora.

Hallazgo nuevo: ninguno. La cobertura se mantiene en tareas preexistentes.


---

## Ampliación de criterios existentes derivada de TAREA-07 (2026-11-05)

No se crea un AUD-NG nuevo. Las brechas se asignan a tareas ya existentes:

- AUD-NG-146: exigir SHA-256 real y comparación estricta (rechazar checksum vacío o distinto); verifyBackupIntegrity debe ejecutarse dentro de restoreSystemBackup antes de cualquier escritura. Validar esquema, alcance y relaciones; corregir el contrato UI/backend de confirmación; exigir copia previa del estado vivo, token contextual de un solo uso, registro de resultado, programación real y retención de backups.
- TASK-151: incluir inventario y copia recuperable de archivos binarios, manifiesto, hashes SHA-256 por archivo y por respaldo, versiones, relaciones con expedientes y controles de acceso/retención.
- TASK-152: restaurar datos y binarios, verificar hashes antes/después, evitar sobrescribir archivos/registros posteriores sin autorización y validar referencias/permisos tras recuperar.
- TASK-087/TASK-251: dry-run con diferencias por registro/ID/dependencia y restauración granular por hoja/entidad; crear respaldo del estado actual antes de restaurar y abortar si falla.
- TASK-079: medir RPO/RTO reales desde la última copia íntegra hasta la validación post-restauración.
- TASK-149/TASK-150: aplicar retención real a documentos/expedientes, legal hold y disposición con doble autorización; no incrementar contadores como sustituto de archivar.
- TASK-064: cuotas y crecimiento por identidad/servicio, umbrales y alertas preventivas.
- TASK-345: conciliación periódica de archivos físicos, registros y referencias Drive.
- Documentar la ubicación institucional de backups (incluida evaluación de Shared Drives), propietario, ACL, retención, restauración y continuidad; no depender silenciosamente de la raíz de la cuenta ejecutora.

Hallazgo nuevo: ninguno. Las brechas de TAREA-07 se vinculan a tareas preexistentes.


### [AUD-NG-164] Completar catálogo curricular maestro y relaciones de asignaturas/planes/ofertas
- Severidad: Alto (P1).
- Alcance: consolidar áreas y departamentos; definir asignaturas con ID/código único, área, departamento, programa, grado, idioma, carga horaria, créditos, prerrequisitos y obligatoriedad; versionar planes y validar ofertas; conservar historia y propagar cambios a formularios/reportes.
- Criterios: fuente única sincronizada cliente/backend; departamentos sin catálogos paralelos; referencias válidas; soporte de modelos hondureños/bilingües; desactivación sin pérdida histórica; pruebas de integridad y múltiples grados.
- Relacionadas: TASK-005, AUD-NG-011, AUD-NG-018, AUD-NG-093, AUD-NG-108, AUD-NG-111, AUD-NG-113, AUD-NG-115, AUD-NG-117 y TASK-153.
- Estado: [ ] Pendiente


## Ampliación TAREA-09 / AUD-NG-011 (2026-11-05)
Exigir proyectos y deployments reales por área, endpoints y fuentes verificadas, routing desde js/api.js, pruebas de conectividad/RBAC/integridad realmente ejecutadas y persistencia/validación de areaId en tareas y exámenes. No aceptar PASS constantes ni registros de catálogo como prueba de despliegue. Relacionar con AUD-NG-078/079/083/084/086/131/144 y AUD-NG-164. Recomendar revaluar severidad de AUD-NG-011 a Alto (P1). No crear hallazgo duplicado.


---

## Ampliación de criterios existentes derivada de TAREA-10 (2026-11-05)

- **AUD-NG-149:** incorporar asignaciones individuales/grupales/recurrentes; persistir y versionar el ciclo de vida de la tarea; emitir comprobante con token almacenado y verificable; usar clave idempotente para evitar entregas/versiones duplicadas. Validar modalidad y alcance al crear.
- **AUD-NG-121:** aplicar en servidor el límite de intentos configurado y las reglas de reentrega, además de la penalización tardía; el comentario actual sobre límites no constituye una validación.
- **AUD-NG-152:** completar transiciones publicable/programada, abierta, vencida y cerrada, separando apertura, fecha límite y cierre.
- **AUD-NG-124:** preservar historial de rúbricas, revisiones parciales, criterios y cambios de evaluación; no sobrescribir silenciosamente el progreso.
- **AUD-NG-158:** derivar autor/profesor de claims verificados en comentarios y devoluciones; comprobar propiedad de la tarea y asignación docente.
- **AUD-NG-002:** mantener protegidas las consultas sensibles de tareas y entregas, sin bypass por PUBLIC_ACTIONS.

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


---

## Ampliación de criterios derivada de TAREA-11 (2026-11-05)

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
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-166. Progreso de auditoría: 17/183; 166 pendientes. Siguiente tarea: TAREA-12.


---

## Ampliación de criterios derivada de TAREA-12 (2026-11-05)

- **AUD-NG-002:** getStudentAcademicReport debe derivar el estudiante de claims verificados o comprobar relación familiar; no debe exponer registros no publicados ni ignorar el ámbito/periodo autorizado.
- **AUD-NG-158:** incluir todas las operaciones de calificación institucional, rúbricas, competencias, recuperación, cierre, revisión, reapertura y rectificación en ABAC server-side; actor/autoridad deben derivarse de claims, no de campos libres del payload.
- **AUD-NG-124:** conservar su alcance original de historial/propiedad de calificaciones de entregas; no absorber el libro académico consolidado, que se registra en AUD-NG-167.

### [AUD-NG-167] Unificar la integridad del libro de calificaciones y el ciclo institucional de evaluación
- **Origen:** Auditoría de completadas.md / TAREA-12.
- **Severidad:** Alto (P1).
- **Archivos:** backend/academic-service/Code.gs; backend/exam-service/Code.gs; js/teacher.js; js/student.js; teacher-dashboard.html.
- **Problema:** calificaciones identificadas solo por evaluacionId+userId; consultas sin filtro completo por periodo/asignatura; ponderaciones duplicadas/hardcodeadas; cálculo unificado con validaciones insuficientes; rúbricas/competencias sin esquema ni integración UI; cierre/publicación y rectificación sin transición/autoridad contextual verificable; recuperación CAT-GLOBAL; boletines desconectados de la fuente consolidada y equivalencia SACE no acreditada.
- **Criterios:** clave contextual estable; validar configuración de ponderaciones y notas; cálculo server-side único con pendientes distintos de cero; rúbricas analíticas y competencias vinculadas a catálogos; revisión/publicación/cierre/rectificación con permisos y transiciones verificadas; recuperación asociada a calificación real; boletines oficiales desde notas consolidadas y compatibilidad SACE demostrable.
- **Tareas relacionadas (no duplicadas):** AUD-NG-002 (propiedad y consulta), AUD-NG-158 (ABAC docente), AUD-NG-124 (historial de calificaciones de entregas, no del libro consolidado).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-167. Progreso de auditoría: 18/183; 165 pendientes. Siguiente tarea: TAREA-13.


---

## Ampliación de criterios derivada de TAREA-13 (2026-11-05)

- **AUD-NG-164:** usar OfertaAcademica como fuente canónica de ofertas; eliminar la divergencia de lectura con OfertasAcademicas y conservar IDs estables en área/asignatura/plan/oferta.
- **AUD-NG-158:** incorporar ABAC a asignación, consulta y baja de docentes por área/oferta/grado/sección/periodo; derivar actor de claims verificados para sustituciones, preferencias, horarios y excepciones; validar asignaciones vigentes antes de leer o modificar.

### [AUD-NG-168] Unificar el modelo de asignaciones docentes, carga horaria y planificación de horarios
- **Origen:** Auditoría de completadas.md / TAREA-13.
- **Severidad:** Alto (P1).
- **Archivos:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
