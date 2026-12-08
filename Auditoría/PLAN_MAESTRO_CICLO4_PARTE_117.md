# Plan Maestro IMA — Ciclo 4, parte activa 117
**Tarea:** TASK-685 · **Prioridad:** P1 · **Fase:** PM-01/PM-08 · **Fecha:** 2026-12-07 · **Norma:** NDASC 1.12.

## Identidad y requisitos originales
- **ID canónico:** TASK-685.
- **Fuente matriz:** `Auditoría/PLAN_MAESTRO_CICLO4_PARTE_009.md`.
- **Orígenes:** AUD-NG-356, AUD-NG-371, AUD-NG-372 y AUD-NG-373.
- **Archivos originales:** `backend/exam-service/Code.gs`, `js/student.js`, `js/teacher.js` y contratos EXAM.
- **Objetivo original:** impedir consultas anónimas/IDOR y acceso o modificación de exámenes, entregas, notas, recuperaciones, comentarios y reportes fuera del ámbito efectivo.
- **Requisitos originales preservados:** token/claims verificados; no aceptar `userId`, `profesorId` ni `authRole` del cliente como autoridad; estudiante self-scope; tutor con relación vigente; docente con asignación vigente de grupo/asignatura/período; examen asociado a asignación; cierres/reaperturas/rectificaciones con permiso explícito; respuestas sin datos de terceros.
- **Aceptación original:** pruebas positivas/negativas por rol y relación; IDs alterados o ámbitos omitidos se deniegan; lecturas y mutaciones protegidas; autorización y ownership antes de leer/escribir; concurrencia e integridad de calificaciones verificadas.

## Investigación comparativa obligatoria
Fecha de consulta: 2026-12-07.
1. **Google Classroom — Guardian email summaries / preview** (documentación oficial, Google Workspace for Education): los tutores se vinculan mediante invitación aceptada; reciben resúmenes de trabajo y, según edición, enlaces de previsualización de solo lectura. La documentación oficial indica que los resúmenes no incluyen calificaciones ni entregas, y que los tutores no acceden directamente a páginas de Grades/Stream/People. URLs: https://support.google.com/edu/classroom/answer/6388136 y https://support.google.com/edu/classroom/answer/7126518
   - Decisión IMA: no copiar la restricción de producto de Google; el requisito original de IMA permite información académica del estudiante a un tutor, pero solo con relación familiar vigente, permiso `permisoAcademico === true`, identidad firmada y ownership departamental del expediente.
2. **Moodle — Roles API / Assign roles** (documentación oficial): permisos/capacidades se aplican en un contexto; los roles de profesor/estudiante/padre pueden estar limitados al curso o al perfil de un estudiante. URLs: https://github.com/moodle/devdocs/blob/main/docs/apis/subsystems/roles.md y https://docs.moodle.org/405/en/Assign_roles
   - Decisión IMA: combinar RBAC con relación/expediente/ownership y asignación docente activa; el nombre del rol por sí solo no concede acceso transversal.
3. **Opinión de usuarios (Reddit r/Teachers, muestreo cualitativo, no evidencia técnica):** conversación del 30-05-2025 sobre acceso parental a calificaciones en portales; hilo de 22-03-2026 sobre consulta frecuente de notas por padres; conversación del 03-01-2026 sobre acceso de docentes a información sensible bajo necesidad de conocer. URLs: https://www.reddit.com/r/Teachers/comments/1kz3o7c/ y https://www.reddit.com/r/Teachers/comments/1q2tt31/
   - Observación: opiniones anecdóticas y contextuales, con posturas divergentes sobre carga docente y privacidad. No se usan para definir permisos; sí refuerzan que el portal debe exponer solo el expediente del estudiante vinculado y que el acceso del personal debe limitarse a su función/ámbito.
   - Muestra: 2 hilos principales, consulta 2026-12-07; sesgo de comunidad y autoselección; sin inferir consenso de toda la comunidad educativa.

## Auditoría integrada única — brechas comprobadas
1. **Roles familiares inconsistentes:** `validateContextualAccess` reconocía `Madre` y `ResponsableFamiliar`, pero el contexto de lectura y las rutas de recuperaciones/historial/boletín solo admitían `Padre`, `Tutor` y `Responsable`. Las capacidades estáticas tampoco registraban los dos roles. Esto provocaba denegaciones inconsistentes pese a existir una relación familiar válida.
2. **IDOR de resultados y mutaciones docentes:** el contexto de `getExamResult` resolvía el estudiante desde la entrega, pero el branch docente comprobaba propiedad/asignación del examen sin comprobar que el estudiante de la entrega correspondiera al grado/sección del examen. La ruta de mutación de entrega verificaba el examen y al docente, pero no el roster ni ownership del estudiante objetivo.
3. **Asignación docente no vigente en operaciones académicas:** varias rutas de gradebook, competencias, recuperaciones y cierres solo comparaban `ConfiguracionAcademica.profesorId`; no verificaban que la oferta y la asignación docente estuvieran activas ni dentro de sus fechas.
4. **Ámbito del estudiante en operaciones docentes puntuales:** mutación/lectura de competencias y recuperaciones resolvían el perfil del alumno y comparaban grupo, pero no comprobaban ownership del expediente y departamento del estudiante contra el scope del docente.
5. **Cierre de período con roster excesivo:** `getAuthorizedPeriodGradebookClosureContext_` construía el roster leyendo Usuarios por grado/sección sin filtrar expediente/ownership departamental. Podía incorporar estudiantes de otro departamento que compartieran el mismo grado/sección.
6. **UI:** `js/student.js` y `js/teacher.js` envían identificadores de destino como selectores de contexto. La autoridad se deriva del token/claims en backend; los identificadores del cliente no sustituyen la identidad. No se requirió cambio UI para cerrar las brechas comprobadas en este bloque.

## Plan e implementación realizada
Archivos funcionales:
- `backend/exam-service/Code.gs`
- `tests/contracts/exam-resource-ownership-scope.contract.test.js`

1. Centralizar roles familiares en `EXAM_GUARDIAN_ROLES_` (`Padre`, `Madre`, `Tutor`, `Responsable`, `ResponsableFamiliar`) y reutilizarlo en contexto de lectura, recuperaciones, historial de rectificaciones y reporte académico. Incorporar `Madre` y `ResponsableFamiliar` al catálogo estático de roles/capacidades.
2. Para lectura de resultados y mutaciones docentes de entregas, exigir que el estudiante esté asignado al examen (grado/sección) además de propiedad del examen y asignación docente activa.
3. Añadir `assertActiveTeacherAssignmentForGroup_`, que reutiliza la comprobación existente de `OfertaAcademica`, `CatalogoAsignaturas` y `AsignacionesDocentes`, incluido estado activo y vigencia temporal. Se combina con la coincidencia exacta de grupo/asignatura/período de `ConfiguracionAcademica`.
4. Aplicar la asignación activa a catálogo/evaluaciones por competencias, gradebook, configuración/copias de evaluación, recuperaciones y cierre/envío de período.
5. Añadir `assertStudentInTeacherScope_`: exige perfil con rol Estudiante/Alumno, expediente/ownership único, misma institución y departamento dentro del scope del docente. Aplicarlo a calificación de entregas, evaluaciones por competencias y recuperaciones.
6. Sustituir el roster sin ownership del cierre de período por `getExamGradebookAuthorizedStudentRoster_`, que valida ID único, rol de estudiante, expediente, ownership activo e institución/departamento.
7. Añadir contratos focalizados para roles familiares, relación vigente, ownership del estudiante en operaciones docentes, roster del cierre y asignación docente activa.

## Mapa requisito → hallazgo → cambio → prueba
| Requisito | Hallazgo | Cambio | Evidencia |
|---|---|---|---|
| Tutor con relación vigente | Roles Madre/ResponsableFamiliar divergían entre guards | Constante común y rutas de lectura alineadas | `EXAM_GUARDIAN_ROLES_`; contrato actualizado |
| Docente y examen asociado | Resultado/entrega no comprobaba estudiante en grado/sección del examen | `isExamAssignedToStudent_` en lectura y mutación docente | `getExamResultUnlocked_`; `getAuthorizedExamSubmissionMutationContext_` |
| Docente con asignación vigente | Configuración de período era única comprobación | Helper sobre oferta/asignación activa y vigencia, aplicado a operaciones | `assertActiveTeacherAssignmentForGroup_` y nueve contextos |
| Sin datos de terceros | Competencia/recuperación no validaba expediente del estudiante; cierre incluía roster amplio | `assertStudentInTeacherScope_` y roster ownership-aware | contratos EXAM + revisión focalizada |
| Integridad/concurrencia | Mutaciones existentes usan wrappers con ScriptLock y revalidación del contexto | Se conserva el lock y las validaciones; no se añade una ronda interna de sesión | revisión de wrappers y diff |

## Commits de implementación en rama
- 3c3bd5d33b7200ac41c41f5e58665a115c507454 — roles familiares y contexto de resultado.
- 1387549954ccbbcf2137db13696a78f34b9adbc3 — roles familiares unificados en rutas de lectura.
- caf6f8300441acf8fc12ff5ad153a2ba617d21c3 — intento intermedio de guard; su efecto no deseado en lectura de preguntas se revirtió inmediatamente.
- 87f000444e45a6226866f6da3a2b2f74ce9add24 — guard final de roster en resultados; conserva lectura de preguntas para docente.
- 6a02adb752f4ec00624daf403238d41d568a0e98 — asignación docente activa en operaciones de evaluación.
- c36a82d5e2485710d48806f7fb8c033346940d12 — ownership de estudiante en mutaciones docentes y roster seguro del cierre.
- 938ff59604ae2d4dad51d70f30613b6dc37fd298 — contratos de regresión de ámbito docente.
- 66e8cb95d2889097634f091accbed21c8ccbcce9 — exigir rol Estudiante/Alumno en el guard de ownership docente.

## Verificación y estado real
- PASS (sintaxis V8): parser `new Function` sobre `backend/exam-service/Code.gs` completo (6,396 líneas).
- PASS (sintaxis V8): parser sobre `tests/contracts/exam-resource-ownership-scope.contract.test.js` (fuente de contrato).
- PASS (estático focalizado): roles familiares comunes en cuatro rutas; guards de roster en resultados/mutaciones; helper de estudiante exige rol Estudiante/Alumno, ownership y departamento; nueve operaciones docentes requieren asignación activa; cierre usa roster filtrado por ownership.
- PASS (revisión de diff): cambios focalizados en el servicio EXAM y su contrato; no se modificaron `js/student.js` ni `js/teacher.js`; se revisó que el guard de resultados no se filtrara a `getExamQuestions`.
- NOT RUN: ejecución Node.js del contrato. Node v22.16.0 está disponible, pero el checkout local falló por DNS (`Could not resolve host: github.com`). La prueba fuente se conservó/actualizó; no se declara ejecutada.
- NOT RUN: suites completas Node.js/CLI/E2E y GitHub Actions, conforme a NDASC 1.12 §2.3, que prohíbe ejecutarlas por rutina. No se encontró workflow YAML en `.github/workflows` en la rama de trabajo.
- BLOCKED / Pendiente beta: pruebas reales en Apps Script/Sheets con usuarios de roles distintos, dos departamentos con igual grado/sección, ofertas y asignaciones activas/expiradas, IDs manipulados, relación familiar revocada, cierre concurrente y mutaciones simultáneas de notas. Requiere despliegue y credenciales institucionales.
- TASK-685 permanece EN EJECUCIÓN; no se declara cerrada hasta ejecutar los escenarios beta y la prueba contractual focalizada cuando exista runner accesible.

## Escenarios beta pendientes
1. Estudiante: cambiar `userId`/`profesorId` en payload no altera el self-scope.
2. Madre, Padre, Tutor, Responsable y ResponsableFamiliar: solo relación vigente y permiso académico explícito permite leer el estudiante vinculado; relación expirada/revocada falla.
3. Profesor asignado a un examen: resultado y calificación de entrega de estudiante del grado/sección asignado permiten; estudiante de otro grupo/departamento falla.
4. Desactivar o expirar `OfertaAcademica` o `AsignacionesDocentes`: lecturas/mutaciones de gradebook, competencias, recuperación y cierre fallan.
5. Dos departamentos con igual grado/sección: roster de gradebook/cierre solo contiene estudiantes con expediente/ownership en scope.
6. Usuario objetivo que no sea Estudiante/Alumno: todas las operaciones docentes de estudiante fallan.
7. Dos mutaciones concurrentes de nota/cierre: no se sobrescriben estados ni se duplican registros; revisar historial y versión de fuente.
8. Reapertura/rectificación: solo roles explícitamente autorizados y scope institucional pueden operar; actor/razón/historial permanecen correlacionados.

## Continuidad
- TASK-685: implementación de seguridad registrada en rama; beta y prueba contractual pendiente.
- Siguiente tarea P1 independiente: TASK-686, protección de borradores del portal de admisión.
- TASK-691 depende de TASK-685 y no se declara elegible hasta que TASK-685 cierre.
