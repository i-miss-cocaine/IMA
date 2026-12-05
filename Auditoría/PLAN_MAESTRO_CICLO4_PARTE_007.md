<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_006.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 007

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_006.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 006/007; offsets Unicode [80925,97224); contenido original contiguo. -->

===============================================================================
### TASK-153 — seguimiento C1.477 / AUD-NG-386 EXAM
- submitExam ejecuta la resolución de identidad, permiso contextual, ownership del examen, validación de preguntas/respuestas, conteo de intentos y appendRow bajo ScriptLock único.
- Timeout de 5 s falla cerrado; finally libera el lock en éxito/error. La prueba departamental simula una segunda solicitud durante appendRow: no adquiere el lock y no persiste una entrega duplicada.
- Parseo local y ejecución V8 aislada de los contratos departmental-access y security-contract PASS. Harness con stubs; runner Node nativo y CI no ejecutados. Apps Script/Sheets real pendiente.
- BETA-EXAM-031 Pendiente beta. TASK-153 En ejecución; AUD-NG-386 abierto por otras rutas EXAM.
===============================================================================

===============================================================================
### TASK-153 — seguimiento C1.478 / AUD-NG-386 EXAM
- updateExam, updateExamStatus y deleteExam ejecutan autorización, scope, ownership, lectura de examen y escritura bajo un mismo ScriptLock. Contexto revalidado tras adquirir lock; timeout fail-closed y finally libera.
- Contratos locales departmental-access y security-contract PASS en harness V8 aislado; parseo completo EXAM PASS. Prueba determinista elimina el objetivo antes de resolver contexto y verifica que no se actualiza la fila desplazada.
- Runner Node nativo/CI NOT RUN; Apps Script/Sheets real pendiente. BETA-EXAM-032 Pendiente beta.
- TASK-153 En ejecución; AUD-NG-386 abierto por otras rutas. Siguiente subalcance: manageQuestionBank.
===============================================================================

===============================================================================
### TASK-153 — seguimiento C1.479 / AUD-NG-386 EXAM
- manageQuestionBank ahora ejecuta alta/edición/baja bajo ScriptLock y revalida permiso RBAC, identidad, ámbito y ownership institucional/departamental.
- Alta registra ResourceOwnership BANCO_PREGUNTA; edición/baja requieren ownership único y activo. Baja lógica sincronizada; rollback de escritura parcial. Filas legacy sin ownership se rechazan de forma segura.
- Parseo V8 y contratos locales question-bank-security, security-contract y departmental-access PASS en harness aislado. CI/runner Node nativo NOT RUN; Apps Script/Sheets real pendiente.
- BETA-EXAM-033 Pendiente beta. TASK-153 En ejecución; AUD-NG-386 abierto.
- Siguiente subalcance: revisar getQuestionBank para filtrado por ownership y protección de claves de respuesta.
===============================================================================
### TASK-153 — seguimiento C1.480 / AUD-NG-386 EXAM
- getQuestionBank ahora exige RBAC/identidad/scope y lee bajo el mismo ScriptLock de las mutaciones; filtra ownership único y activo por institución/departamento.
- Claves respuestaCorrecta solo para actores con manageQuestionBank; roles solo lectura reciben el resto del reactivo sin clave. Se preservan filtros existentes.
- Parseo V8 y pruebas locales question-bank-read-security, question-bank-security, security-contract y departmental-access PASS en harness aislado. CI/runner Node nativo NOT RUN; Apps Script/Sheets real pendiente.
- BETA-EXAM-034 Pendiente beta. TASK-153 En ejecución; AUD-NG-386 abierto.
- Siguiente: seleccionar y auditar otra superficie de lectura EXAM expuesta por dispatcher.

===============================================================================
### TASK-153 — seguimiento C1.481 / AUD-NG-386 EXAM
- getExamResult ahora valida permiso getExamResult y resuelve identidad/ámbito del estudiante a partir de la entrega bajo ScriptLock, compartido con las mutaciones de exámenes y entregas.
- La lectura vuelve a comprobar entrega y examen dentro del lock; estudiante propio, tutor vinculado, profesor propietario y ownership departamental/institucional conservan sus límites. Estudiante/tutor no reciben respuesta correcta ni calificación con estado Pendiente.
- Parseo V8 y nuevo contrato exam-service-exam-result-security PASS en harness aislado con stubs; CI, runner Node nativo y Apps Script/Sheets real NOT RUN.
- BETA-EXAM-035 Pendiente beta. TASK-153 En ejecución; AUD-NG-386 abierto.
- Siguiente: revisar getStudentExams/getExamQuestions y lecturas EXAM restantes para snapshot/ownership/serialización.
===============================================================================

===============================================================================
### TASK-153 — seguimiento C1.482 / AUD-NG-386 EXAM
- getStudentExams y getExamQuestions exigen validateRolePermission por acción y comparten ScriptLock con operaciones de envío, calificación, baja y actualización de exámenes.
- Listado excluye examen duplicado y múltiples entregas del estudiante; preguntas requieren examen único, evitan entregas propias ambiguas y omiten IDs de pregunta duplicados; no exponen respuestaCorrecta.
- Parseo V8 y seis pruebas locales PASS en harness V8 aislado con stubs. CI, Node nativo y Apps Script/Sheets real NOT RUN.
- BETA-EXAM-036 Pendiente beta. TASK-153 En ejecución; AUD-NG-386 abierto.
- Siguiente: revisar getAllExams/getTeacherExamActivity y lecturas EXAM restantes expuestas por dispatcher.
===============================================================================

===============================================================================
### TASK-153 — seguimiento C1.506 / AUD-NG-386 EXAM
- copyEvaluationSetupBetweenGroups queda protegido por permiso específico, identidad firmada de Profesor, scope activo, asignaciones únicas de origen/destino y ownership activo único de categorías fuente.
- IDs UUID y ResourceOwnership se registran por cada copia; escrituras por lote con compensación ante fallo capturable; ScriptLock serializa la operación.
- Harness V8 local aislado 22 escenarios PASS; parseo Code.gs y contrato PASS. CI pendiente de observación en el checkpoint.
- BETA-EXAM-059 Pendiente beta. TASK-153 permanece En ejecución; AUD-NG-386 abierto.
- Limitación: la ruta legacy exige CategoriasEvaluacion de ocho columnas; el esquema canónico de seis columnas se rechaza de forma segura. ConfiguracionAcademica carece de DepartmentID y no permite atribuir un grupo a un departamento.
===============================================================================


===============================================================================
### Seguimiento C1.909 — tareas derivadas de TASK-636 (ámbito PM-01 independiente)
- TASK-501 / AUD-NG-221: completada en código. Matriz dinámica por rol/servicio/acción/ámbito y ledger compartido versionado; cinco servicios consultan la versión vigente sin caché local. Contratos V8 locales y CI focalizado PASS.
- AUD-NG-160: completada en código como dependencia de invalidación común. Ledger ausente, corrupto, duplicado o no disponible falla cerrado; USER inicializa una sola vez bajo ScriptLock y sentinel persistente.
- TASK-501/AUD-NG-221: BETA-FUNC-124 pendiente de despliegue real; no declarar beta PASS.
- TASK-502 / AUD-NG-222: pendiente y siguiente tarea elegible; centralizar autorización contextual RBAC/ABAC y denegación fail-closed en los cinco servicios.
- TASK-496 / AUD-NG-217 y TASK-685 / AUD-NG-373 conservan sus ámbitos y no se declaran completadas por este hito.
===============================================================================


===============================================================================
### Seguimiento C1.910 — AUD-NG-222 / TASK-502
- ACADEMIC: autorización contextual para coordinación/planificación, asignación docente activa y relaciones familiares primarias con fechas/permisos; contratos de profesor/tutor PASS.
- ACCOUNTING: el acceso financiero familiar respeta PermisoFinanciero y vigencia; relaciones ambiguas no conceden acceso.
- USER/TASK/EXAM/ACCOUNTING: IDs de relación activos duplicados y mapeos ambiguos de estudiante se excluyen en los adaptadores familiares; contrato transversal ampliado y PASS en Node.js CI.
- HEAD de la iteración: 0d7fd65a90f567a8a972b943fc5c4ce3e7517ca9. TASK-502 continúa En ejecución; no declarar paridad ABAC completa.
- CI focalizado: Task-Service security, Academic-Service single authorization, Accounting Import Preflight, Identity mapping, Department Reference Consumers, Hierarchical Configuration, UI Accessibility, Library Circulation Concurrency, SACE source revision y Task backup/restore SUCCESS.
- Department Scope y Exam full Node suite mantienen FAIL ajeno en Phase22 por configureSchoolDocumentTemplate y ensureSchoolDocumentIssuedSchema_, ya documentado en C1.909. Apps Script/Sheets real y concurrencia de relaciones NOT RUN.
- Siguiente: completar los bindings action/resource y pruebas de propiedad, asignación docente/oferta, relación familiar, coordinación, departamento e institución en los cinco servicios; revalidar TASK-506.
===============================================================================


===============================================================================
### Seguimiento C1.911 — AUD-NG-222 / TASK-502
- TASK: las aulas autorizadas y las operaciones sobre tareas verifican una oferta activa/única, catálogo de asignaturas, asignación docente activa única, ID único, fechas y coincidencia grado/sección/asignatura.
- EXAM: listados, actividad docente, preguntas, resultados, analítica y mutaciones/reprogramación verifican la asignación activa y la oferta correspondiente.
- ACCOUNTING: las relaciones familiares financieras requieren identidad/persona única, relación única, estado/fechas vigentes y permiso financiero directo/JSON; el conteo de hermanos excluye personas ambiguas.
- CI: Task-Service security 44939724841 SUCCESS; Accounting Import Preflight 44939984204 SUCCESS; Exam Service 44939086866 FAIL global solo por Phase22 configureSchoolDocumentTemplate y accounting ensureSchoolDocumentIssuedSchema_ ausentes, con contratos EXAM específicos PASS; Department Scope 44939724799 mantiene Phase22 FAIL.
- Node.js 24.22.3. Apps Script/Sheets real, beta y concurrencia de cambios de asignación entre proyectos NOT RUN.
- BETA-FUNC-125/126 añadidos, pendientes de staging. TASK-502 y TASK-506 continúan abiertos.
===============================================================================

===============================================================================
### Seguimiento C1.912 — AUD-NG-222 / TASK-502
- USER: acciones familiares con target estudiante requieren clasificación de dominio; una acción no clasificada falla cerrada. Se reconocen estudianteUserId/studentUserId/targetStudentId/targetStudentUserId y expedienteId; userId del tutor no puede ocultar el expediente objetivo. Acciones extracurriculares se mapean a permiso académico explícito.
- ACADEMIC: listado de hijos, inscripción y cancelación extracurricular reutilizan una única resolución de relaciones activas/vigentes y exigen PermisosJSON.permisoAcademico === true; esquema sin columna, JSON ausente/malformado, IDs/par duplicados y mapeos ambiguos fallan cerrados. Operaciones siguen bajo ScriptLock.
- ACCOUNTING: se corrigió el fixture de tarifas para representar tutor único y permiso financiero explícito; no se debilitaron las aserciones.
- Node.js 24 CI: contextual-abac-five-services-contract PASS; academic-extracurricular-enrollment PASS; accounting-service-tariffs PASS; Task-Service, Academic-Service, Accounting Import, Hierarchical Configuration, Identity Mapping, SACE source revision y UI Accessibility SUCCESS en HEAD 9620f0c4. Department Scope FAIL solo por Phase22/configureSchoolDocumentTemplate ausente y preexistente. Exam aggregate en 5c431835 FAIL por Phase22/configureSchoolDocumentTemplate y accounting ensureSchoolDocumentIssuedSchema_ ausentes, ajenos al alcance.
- BETA-FUNC-127 añadido, Pendiente beta. No se ejecutó Apps Script/Sheets real ni concurrencia entre proyectos; el test local cubre lock contention de las operaciones extracurriculares.
- TASK-502 permanece En ejecución; revisar superficies restantes de USER/ACADEMIC/ACCOUNTING/TASK/EXAM y aislamiento institucional. TASK-506 sigue abierto hasta integrar la política completa.
===============================================================================

===============================================================================
### Seguimiento C1.913 — AUD-NG-222 / TASK-502
- USER: los resúmenes, solicitudes y adjuntos familiares requieren permiso booleano explícito del dominio. Pagos conjuntos validan relación/permiso antes y bajo lock; revocación durante la operación provoca rollback del adjunto. Becas/descuentos se vinculan al tutor verificado y a estudiantes con permiso financiero único; lecturas ocultan estudiantes sin grant vigente.
- USER: updateFamilyLinkPermissions valida esquema booleano, rechaza relacionId duplicado y escribe bajo ScriptLock.
- ACADEMIC: documentos de expediente exigen permiso documental explícito; permiso académico por sí solo no autoriza documentos.
- TASK/EXAM: selectores de estudiante/expediente se validan contra identidad y relación única; se rechazan expedientes cruzados y legacy sin grant académico explícito.
- Node.js 24 CI HEAD 8a5d87f5: Accounting Import, Task-Service, Academic-Service, UI Accessibility, Hierarchical Configuration, SACE e Identity SUCCESS. Contratos contextual-abac-five-services y task-exam-guardian-academic-permission PASS. Department Scope FAIL solo por Phase22/configureSchoolDocumentTemplate ausente, ajeno a TASK-502.
- BETA-FUNC-128 añadido, PENDIENTE DE BETA. Apps Script/Sheets real y concurrencia real entre proyectos NOT RUN.
- TASK-502 continúa En ejecución; TASK-506 permanece abierto hasta integrar la política completa.
===============================================================================


===============================================================================
### Seguimiento C1.914 — AUD-NG-222 / TASK-502
- ACCOUNTING: grants financieros familiares y de crédito son booleanos explícitos; valores malformed o contradictorios no pueden combinarse para autorizar. Se conserva unicidad de relación/persona y vigencia.
- ACADEMIC: historial de matrículas usa permiso académico; cargos requieren adicionalmente permiso financiero primario. Sin grant financiero se omiten cargos, sin bloquear matrículas autorizadas; revocación académica deniega el historial.
- Contratos Node 24: contextual ABAC, Task/Exam guardian, Academic coordinator/planning, primary relation y enrollment-history privacy PASS. Accounting Import, Task-Service, Identity, Hierarchical Configuration, Library Circulation y Department Reference Consumers SUCCESS. Department Scope FAIL solo por Phase22/configureSchoolDocumentTemplate ausente.
- Node.js 22.16.0 local: harness conductual y sintaxis PASS. Apps Script/Sheets real, staging y concurrencia entre proyectos NOT RUN.
- BETA-FUNC-128 sigue Pendiente de beta. TASK-502 y TASK-506 continúan abiertos.
- Siguiente: completar bindings action/resource en cinco servicios, comprobar aislamiento institucional y revalidar TASK-506.
===============================================================================


===============================================================================
### Seguimiento C1.916 — AUD-NG-222 / TASK-502
- USER: getStudentProcedureNotificationLogs exige identidad y expediente/solicitud identificables; resuelve solicitud a estudiante y expediente únicos, rechaza duplicados/inconsistencias y autoriza por ownership/contexto antes de leer notificaciones.
- Se elimina la coincidencia parcial de IDs y se evita devolver todos los registros cuando falta target.
- Contrato Node nuevo y node --check PASS en Department Scope; contratos USER roster/asistencia/revisión y ownership académico PASS. El workflow global conserva únicamente el fallo Phase22/configureSchoolDocumentTemplate.
- Apps Script/Sheets real, staging y concurrencia interproyecto NOT RUN. BETA-FUNC-128 pendiente.
- TASK-502 permanece En ejecución; TASK-506 continúa pendiente de integración.
- Siguiente: auditar otras rutas con expedienteId/solicitudId y comprobar aislamiento/condiciones de carrera en USER/ACADEMIC/ACCOUNTING/TASK/EXAM.
===============================================================================




## C4-003 — consolidación de criterios de TASK-501 / AUD-NG-221
La aparición del mismo ID TASK-501 en `Otros/Original_legacy/Parte_103.md` no crea tarea nueva. Se incorporan al registro activo estos criterios adicionales:
- Evaluación obligatoria de `role + module + action + scope`, incluidas denegaciones explícitas.
- Invalidar caché cuando cambien reglas y exponer al dashboard capacidades efectivas, no el catálogo completo.
- Un mismo rol puede acceder a un módulo/ámbito y ser denegado en otro.
- Regla ausente, módulo desconocido o error de consulta no concede acceso.
- Corregir la clave de upsert para que no colisione solo por rol+acción; pruebas positivas/negativas en USER, ACADEMIC, ACCOUNTING, TASK y EXAM.
**Estado:** el cierre de código histórico se conserva; BETA-FUNC-124 continúa pendiente y no se declara beta PASS.
**Fuente:** `Otros/Original_legacy/Parte_103.md`, blob `85dbcf24866ffd86ab5e8926b7c63372b02c154a`.
