<!-- Plan Maestro original; parte 062/071; offsets Unicode [997198,1013492); contenido original contiguo. -->

### C1.857 — AUD-NG-167: estados de asistencia
- El proveedor incluye JUSTIFICADA como ausencia, exige justificación canónica verificada y rechaza estados desconocidos en vez de omitirlos. Pruebas cubren COUNT, EXCLUDE y estados inválidos.
- SACE Action 44571350626 y Academic-Service Action 44571350546 SUCCESS; Node.js 22, snapshot y contratos de justificación PASS.
- AUD-NG-167 sigue En progreso; siguiente: distinguir tardanza justificada de ausencia justificada sin contar tardanzas.

### C1.858 — AUD-NG-167: tardanzas justificadas
- Se verifica que una tardanza justificada y aprobada no se cuenta como inasistencia, tanto en COUNT como en EXCLUDE. No se altera código productivo.
- SACE Action 44571606411 SUCCESS (Node.js 22; proveedor y orquestador PASS).
- AUD-NG-167 sigue En progreso; siguiente: auditar vínculo canónico de justificación y sincronización.

### C1.859 — AUD-NG-167: fuente canónica de justificaciones
- El snapshot ahora exige fuente canónica disponible incluso para registros sin JustificacionID; si no existe, falla con SACE_JUSTIFICATION_SOURCE_UNAVAILABLE. Se añadió regresión para source=null.
- Academic-Service Action 44572085957 SUCCESS. Task-Service, Department Reference, Accounting Import Preflight e Hierarchical Configuration también SUCCESS. Department Scope 44572086033 conserva un fallo preexistente en Phase 22 por configureSchoolDocumentTemplate ausente, ajeno al diff.
- AUD-NG-167 sigue En progreso; siguiente: revisar recuperaciones/columna H sin inventar reglas.

### C1.860 — AUD-NG-167: recuperación sin regla oficial
- El contrato integrado confirma que cualquier recuperación no mapeada en un gradebookSnapshot bloquea prepareCandidateExportFromAcademicSnapshot; no se rellena H con un valor arbitrario.
- SACE Action 44572519619 SUCCESS (Node.js 22, sintaxis y contratos SACE completos). No existe CLI/package script declarado; la suite se ejecuta por GitHub Actions.
- AUD-NG-167 sigue En progreso por precondiciones beta oficiales/de despliegue. No iniciar AUD-NG-168/TAREA-13 mientras permanezca abierto.


### C1.861 — AUD-NG-167: reconciliación de HEAD y dependencias beta
- Se resolvió el HEAD de la rama por referencia: 475d7b86473fb2f3cdc5318ccdca64851048899c. Compare desde el commit de implementación C1.860 (4141dc65f8ffe879f84d4c415391f95bdec909c1): 1 commit adelante, 0 atrás; el único commit adicional es documental. Rama base: 44d9891132332e692dbe2ba8602b41f50a508a59.
- Se inspeccionó el job de GitHub Actions 44572519619: SUCCESS; Node.js 22, sintaxis y contratos SACE ejecutados.
- Se reconciliaron BETA-EXAM-105/106/108/112 (beta y fuente/regla oficial) y BETA-EXAM-107/110/111/113 (despliegues y comunicación real). Código de centro y JornadaID siguen sin equivalencia acreditada.
- Revisión estática del proveedor/orquestador y snapshots no encontró evidencia suficiente para habilitar producción; el candidato continúa en memoria y aislado. No se modificó código.
- No se inicia AUD-NG-168/TAREA-13 mientras siga vigente la dependencia declarada por el Plan Maestro. La ausencia de despliegue/plantilla oficial no invalida ni bloquea verificaciones locales independientes.

### C1.862 — registro de AUD-NG-254 como auditoría final de política
- **Solicitud:** incorporar al final del Plan Maestro una auditoría transversal para verificar que los módulos se apegan a NDASC 1.5 y detectar módulos heredados que requieran ajustes.
- **Tarea creada:** AUD-NG-254 en `pendientes/Otros/Pendientes.md`, última fila de PM-09. Revisa configuración institucional dinámica de roles/responsabilidades/ámbitos; ausencia de reglas rígidas por nombre de cargo; autorización en el punto de entrada; reutilización eficiente del contexto de sesión; aislamiento institucional y rendimiento proporcional.
- **Entregable definido:** matriz completa de módulos (Conforme / Requiere ajuste / No aplica / Evidencia insuficiente), informe con evidencia y tareas correctivas específicas en los backlogs correspondientes.
- **Secuenciación:** se ejecuta después de todas las demás tareas del Plan Maestro; no bloquea el trabajo previo ni introduce controles más restrictivos.
- **Archivos:** `Auditoría/PLAN_MAESTRO_IMPLEMENTACION.md`, `pendientes/Otros/Pendientes.md`, `changueslogs.txt`.
- **Publicación:** commits de documentación 9918e7525e76482df58125976154a7db66d561fe, 7c0773c678b2a0daa82f6e0826f0618fbb37e986 y d6415e7648ed19073f2886e1bb458e54f0823a34. HEAD verificado al iniciar este checkpoint: d6415e7648ed19073f2886e1bb458e54f0823a34.
- **Verificación:** referencias AUD-NG-254 presentes en plan, backlog y changelog; conteo del inventario actualizado. No se ejecutaron pruebas de código porque este cambio solo registra una tarea documental.
- **Estado:** tarea nueva Pendiente; no se afirma ejecutada la auditoría de módulos.


### C1.863 — AUD-NG-167: pipeline SACE de plantilla en una pasada
- El orquestador reutiliza el parse de inspect al extraer el contexto de plantilla; mapea el roster una sola vez y pasa las filas mapeadas a fill. Se elimina la repetición de prepareCandidateExport; se conserva la inspección del resultado y la verificación celda por celda.
- Contrato nuevo: conteos esperados de operaciones (dos inspecciones totales, una inspección contextual, un mapeo, un fill, cero llamadas a prepareCandidateExport) y equivalencia byte a byte con la salida previa.
- Verificación V8 compatible en este entorno: orquestador PASS con tres XLS del repositorio y 22 filas por plantilla; proveedor PASS; parcheo binario PASS en las tres plantillas; aislamiento candidato PASS; parsing de cuatro archivos JS PASS. No es ejecución Node.js ni GitHub Actions; no se declara CI nuevo.
- Archivos de implementación/prueba: js/sace-template.js, js/sace-export-orchestrator.js, tests/security/sace-export-orchestrator-contract.test.js. Commits: d84797e5e7e89a012393bc14a6715694285e03b0, 6e7e655bb251ef561d64d4b0e59a59e1eac3681c, 24a810bcf1d5d212077d9c6caff80e8d4dbf9515.
- No se midió benchmark; la mejora demostrada es la reducción de operaciones duplicadas. AUD-NG-167 permanece En progreso por validaciones beta y fuente oficial SACE; los XLS siguen CANDIDATE y no se habilita producción.


### C1.864 — AUD-NG-167: conteo de asistencia compartido entre parciales
- Se sustituyeron dos llamadas a countAbsencesForPeriod por countAbsencesForPeriods: sesiones y registros se recorren una sola vez para los dos periodos; los registros de las sesiones seleccionadas se indexan por sesión/alumno y se reutilizan al calcular cada parcial.
- Se preservan validaciones de cierre, fecha, periodo, contexto docente/académico, duplicados, pertenencia al roster, integridad de registros y política explícita de justificaciones COUNT/EXCLUDE. Se mantienen los códigos de error por parcial.
- El contrato instrumenta forEach y demuestra una pasada sobre sesiones y otra sobre registros. V8 compatible: proveedor PASS, orquestador PASS con tres XLS y 22 filas, aislamiento PASS y parsing JS PASS. No es ejecución Node.js/Actions.
- Commits: b7bf4459a3030538a528b1a4484b37fdd48e030f, f84b6e0a9ead7abbcd682d18d5d6a47d339dad1e, c096563037abd4b9a4f90d8b777e0324ccb1c549, 3556f5d788d8c54aa1575d9f586962f21a488456.
- No se midió benchmark; la mejora demostrada es la reducción de dos recorridos a uno por colección. AUD-NG-167 permanece En progreso; las dependencias beta y la validación oficial SACE siguen pendientes.


### C1.865 — AUD-NG-167: validación de cierre limitada a sesiones seleccionadas
- countAbsencesForPeriods determina primero si cada sesión pertenece a uno de los dos rangos y al contexto de grado/sección/asignatura/docente; solo las sesiones seleccionadas deben estar cerradas y tener fecha de cierre válida. Se evita que sesiones de otras clases o fuera de ambos parciales bloqueen la exportación candidata.
- Se conserva el escaneo único de sesiones/registros y todas las validaciones de las sesiones seleccionadas, incluyendo errores diferenciados por parcial.
- Commit detectado en HEAD de la rama: 509a666790d588e89d04710dfe9ebdfefc7a1234. Fue inspeccionado y se reejecutaron sobre ese HEAD los contratos del proveedor y orquestador: PASS en harness V8 compatible, tres plantillas, 22 filas cada una. No es Node.js ni GitHub Actions.
- AUD-NG-167 sigue En progreso; este cambio no certifica las plantillas candidatas ni reemplaza las pruebas beta/SACE oficiales.

### C1.866 — AUD-NG-167: corrección de validación por período/contexto y numeración
- Se corrigió el registro de continuidad: el trabajo de validación del proveedor publicado en 509a666790d588e89d04710dfe9ebdfefc7a1234 corresponde a C1.866; C1.864 y C1.865 ya estaban asignados a la optimización de recorrido compartido y al filtrado de sesiones seleccionadas, respectivamente.
- La evidencia técnica y Actions 44626673467/44626673436 SUCCESS permanecen válidas. La entrada duplicada histórica no se elimina; se conserva con una aclaración append-only en Checkpoints_Parte_0019.txt y el índice.
- AUD-NG-167 sigue En progreso; siguiente: revisar si Academic-Service omite silenciosamente sesiones abiertas dentro de períodos cerrados.

### C1.867 — AUD-NG-167: consistencia atómica de snapshots de ambos parciales
- Academic-Service ya no obtiene los dos gradebooks en llamadas independientes. La acción Exam-Service `getSaceGradebookSnapshots` procesa exactamente dos parciales bajo un único `withAuthorizedExamRead_`/ScriptLock; reutiliza el helper de snapshot y conserva el endpoint singular por compatibilidad.
- Academic envía una petición autenticada y valida correspondencia exacta de periodos, parcial, institución, año, grado, sección, asignatura y roster.
- Pruebas: Academic Action 44628383775 SUCCESS (Node 22.23.4, sintaxis y suite de contratos); Exam Action 44628272688: contrato SACE específico y sintaxis PASS, suite global FAIL por Phase22 `configureSchoolDocumentTemplate` ausente. Department Scope 44628272394 falla por el mismo defecto. Accounting no fue modificado; la función está en rama base y falta en la rama work desde antes del commit 53b8b957. Actions de referencia, Task-Service, Accounting Import y Hierarchical Config SUCCESS.
- Commits de código/prueba: d616449b4e7f29d0c07bdca6d76711045e07cf80 y 8461857a96b95b3a1413428766c56e8ffed5b113. Evidencia y limitaciones detalladas en Checkpoints_Parte_0019.txt — C1.867.
- No se ejecutó Apps Script/Sheets real ni Node local por fallo DNS del checkout. CLI no aplica: no hay package.json/lockfile/CLI en el árbol. AUD-NG-167 sigue En progreso por dependencias beta y fuente SACE oficial; XLS permanece CANDIDATE.

### C1.868 — AUD-NG-167: integridad del directorio de identidad USER
- Se mantiene la autoridad separada: Academic valida matrícula única y contexto de roster bajo ScriptLock; USER verifica sesión/membresía y es dueño de Usuarios/Personas. No se duplica la matrícula en USER.
- Defecto reproducible corregido: identidad compuesta solo por separadores normalizaba a vacío y era aceptada para un solo estudiante. USER ahora falla con `SACE_IDENTITY_DOCUMENT_INVALID`; Academic además rechaza roster duplicado/vacío, respuesta incompleta, identidad no normalizable y documento duplicado normalizado.
- Pruebas: Identity mapping Action 44629634197 SUCCESS; Academic-Service Action 44629633982 SUCCESS con node --check y contratos SACE; Reference Consumers, Task-Service, Hierarchical Configuration, Accounting Import Preflight y UI Accessibility SUCCESS. Department Scope Action 44629633989 FAILURE únicamente en Phase22 por `configureSchoolDocumentTemplate` ausente, defecto preexistente documentado en C1.867.
- Commits: 2537af3b2429424691bcf706f006c8c951de7962 y 531d98b6759dc859c404b7c8886195e5d7c02d18. Detalle y limitaciones en Checkpoints_Parte_0019.txt — C1.868.
- BETA-EXAM-110 sigue pendiente de despliegues y credenciales reales; no se declaró prueba beta. No se ejecutó Node en contenedor local por DNS, pero sí en runners CI aislados.
- Siguiente: auditoría de propagación segura de errores interservicio, sin fallback local ni exposición de PII.

### C1.869 — AUD-NG-167: propagación segura de errores interservicio
- USER y Exam preservan códigos de error SACE con patrón estable y sustituyen texto libre por mensaje genérico solo en sus rutas SACE; se mantiene compatibilidad de otras acciones. Academic prueba propagación de error de USER y clasificación de fallo de red sin fallback local.
- Identity mapping Action 44630231769 SUCCESS; Academic Action 44630231995 SUCCESS; Exam Action 44630231886 FAILURE únicamente en el agregado de todos los tests por Phase22 `configureSchoolDocumentTemplate` ausente, mientras sintaxis y suite completa Exam-Service pasaron. Department Scope 44630231856 tiene la misma falla ajena. Task-Service, Accounting Import Preflight, Hierarchical Configuration y UI Accessibility SUCCESS.
- Commits: a439f9ca724545ba33efaacdd5fedd0970174a5d y 7ddb482be778da9b3864bc56c3c521c015257286. Evidencia en Checkpoints_Parte_0019.txt — C1.869.
- Siguiente: auditoría del DTO de gradebook (alumnos, resúmenes, recuperaciones, claves y notas pendientes).

### C1.870 — AUD-NG-167: integridad del DTO Exam→Academic
- Exam valida estados y valores numéricos de resúmenes, y recuperaciones del roster solicitado con identificador estable, unicidad y nota calculada nula o válida. Los datos fuera del subset de alumnos no se filtran al DTO.
- Academic valida de nuevo la correspondencia exacta del roster, nombres, claves y valores de resumen, además del alcance y unicidad de recuperaciones. Se conserva compatibilidad con el subset solicitado dentro de una clase mayor.
- Contrato Exam, suite específica Exam, sintaxis Exam/repo y aislamiento candidato PASS. Academic batch transport PASS; SACE template structure compatibility PASS.
- El agregado global registra tres fallos ajenos preexistentes: Phase22 configureSchoolDocumentTemplate, Accounting ensureSchoolDocumentIssuedSchema_ y session-token-expiry USER/valid. No se modificaron esos módulos por no pertenecer a AUD-NG-167.
- Commits: 7b3e222133fb66200577abaa30c0a11f6e129999, c83a87d0bf45ce1219c903585c26f18b2ac3b9bb, 33b30505db3a164e581d4a9e4b5badb05189a5c2, 004fa941fe1819169c66a749fec6e5e934b45d6f, ace5a719a3a819e3d92cc7adb2e48c24f5dbf254 y 0193b1a08682896e8f69a252a911e30f14f1f540. Evidencia en Checkpoints_Parte_0019.txt — C1.870.
- Siguiente: auditar prepareCandidateExportFromAcademicSnapshot y la transformación de recuperaciones/notas pendientes hacia columnas SACE; XLS sigue CANDIDATE y BETA-EXAM-110..113 pendientes.

### C1.871 — AUD-NG-167: bloqueo seguro de recuperaciones y notas pendientes
- El proveedor exige un arreglo recuperaciones explícito en ambos snapshots. Cualquier recuperación no vacía se rechaza porque el mapeo al campo SACE H y la regla oficial siguen sin confirmación; no se infiere la última recuperación ni se sobrescriben notas parciales.
- Los resúmenes solo pasan a candidato si ambos parciales están calculados y notaFinal es finita entre 0 y 100. Pending/provisional/no_grade siguen fail-closed.
- SACE template compatibility Action 44632958950 SUCCESS; Academic-Service 44632958918 SUCCESS.
- Commit fbbd653518c94484ccbd055666d8c179b7c07fa0. Evidencia en Checkpoints_Parte_0019.txt — C1.871.
- Siguiente: auditar la unión por userId y el orden determinista de filas; no habilitar exportación real sin equivalencias oficiales.

### C1.872 — AUD-NG-167: unión exacta de identidad y roster
- El proveedor ahora exige que identityRecords coincida exactamente con los userId del roster; faltantes conservan su error específico y registros extra se rechazan. Documentos vacíos o duplicados tras normalización fallan cerrado.
- Contrato reproducible demuestra que reordenar directorio, sesiones y registros de asistencia no altera el resultado. mapRowsToTemplate empareja por identidad normalizada y emite filas en el orden fijo del template, no en el orden de llegada de Exam.
- SACE template compatibility Action 44633503483 SUCCESS; Academic-Service 44633412787 SUCCESS.
- Commits 3c9c60a2d650db4334fffc6da6a110bedbb796b6, b5212d30cf8974d3c64f12ed4b856d3ec257750d y b13fd7e1c83ad661ed77568883bfc9d69af5d3da. Evidencia en Checkpoints_Parte_0019.txt — C1.872.
- Siguiente: auditar normalización documental y colisiones entre USER/Academic/proveedor/template; no inferir la validez oficial de identificadores sin fuente institucional.

