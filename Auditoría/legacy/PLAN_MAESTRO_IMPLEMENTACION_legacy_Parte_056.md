<!-- Plan Maestro original; parte 056/071; offsets Unicode [899996,916192); contenido original contiguo. -->

#### Actualización C1.688 — estado de verificación (2026-11-13 12:30 UTC)
- HEAD actual: c04813a74d7a5435692542cf3ca671c834ece10b. Se corrigió y luego restauró la expectativa del caso de solicitudId para que refleje el retorno vacío real cuando no hay filas; commits aecf33a y c04813a.
- CI: el commit 2d25eef0087b49f3ad9c86dd459c26ffb9e05988 tiene estado `ima/department-scope-contract = failure`; los detalles de jobs/logs no están expuestos por las acciones disponibles. El HEAD más reciente no tiene estado visible al momento de esta actualización.
- Node local: NOT RUN porque el entorno no resuelve github.com y no fue posible clonar el repositorio. La prueba local sigue pendiente; no se cierra T153-S05 y no se inicia el siguiente consumidor antes de resolver esta verificación conforme a NDASC 1.4.


#### Corrección CI — 2026-11-13 12:32 UTC
Consulta posterior confirma `ima/department-scope-contract = failure` también en c04813a74d7a5435692542cf3ca671c834ece10b. No se dispone de URL/logs de job en el conector. El fallo no se atribuye a una causa no observada; aprobación local pendiente por Node NOT RUN y CI FAIL visible.


#### Actualización C1.689 — T153-S05 / consumidor ACADEMIC (2026-11-13 12:50 UTC)
- Se corrigió la expectativa del test de expediente normalizado: getStudentDocuments convierte EXP-1 a exp-1 antes de construir el payload HMAC; la prueba ahora valida el identificador efectivamente enviado.
- Revisión de USER confirmó que getUserContextScope exige activeDepartmentId para usuarios con varios departamentos, y valida su pertenencia a asignaciones vigentes. El consumidor ACADEMIC ahora transmite el valor opcional dentro del payload HMAC; no se relaja la validación central.
- El contrato se amplió de 17 a 20 escenarios y se ejecutó localmente con Node.js v22.16.0 sobre las funciones productivas exactas extraídas de la rama: 20 escenarios PASS. node --check PASS para las funciones extraídas y el test. No se declara parseo del Code.gs completo porque no se obtuvo checkout íntegro.
- Se corrigieron las pruebas que fallaban por la expectativa de mayúsculas; se verificó unicidad de requestId en solicitudes sucesivas con UUIDs distintos. No se encontraron fallos en los 20 escenarios.
- Se añadió workflow aislado de Node 24 para ejecutar el contrato y parsear el servicio completo en un runner con checkout explícito de la rama autorizada. Los commits nuevos no muestran status/check observable mediante el conector; CI queda sin evidencia observable, no se declara PASS.
- BETA-FUNC-063 permanece Pendiente beta y ahora incluye actor multi-departamento con activeDepartmentId válido, ausente y no asignado.
- **Estado histórico supersedido por C1.811:** el consumidor ACADEMIC pasa a **Revisión requerida** porque su fallback dependía de una autorización interservicio que el mandato C1.808 prohíbe para operaciones académicas ordinarias. Se conserva la evidencia de C1.689, pero no se acepta su cierre funcional bajo el modelo actualizado.
- Commits de código/pruebas: 7e168853, b77196d, 618a86e, 8822fd9, 55d6b6b. Workflow aislado: c964cb8, 9f76747.


#### Corrección C1.689 — canonicalización del expediente (2026-11-13 12:55 UTC)
- La expectativa original del test (EXP-1) era correcta: USER resuelve ResourceOwnership con comparación exacta de ResourceID. El defecto estaba en que ACADEMIC enviaba cleanExpId en minúsculas.
- La autorización ahora usa el ExpedienteID canónico obtenido de la única fila coincidente de ExpedientesEstudiantes, mientras cleanExpId se conserva para la comparación local insensible a mayúsculas. El test envía exp-1 y verifica que el sobre HMAC contiene EXP-1.
- Reejecución local: 20 escenarios PASS en Node.js v22.16.0; el archivo de test local coincide por SHA con el blob de la rama. node --check PASS sobre las funciones modificadas extraídas y el test. El checkout completo y CI continúan sin evidencia observable; no se declaran.
- Commits: 196d4865 y 559e8590. El incremento ACADEMIC se considera completado con evidencia local; TASK-153/T153-S05 global permanece En ejecución para el consumidor ACCOUNTING y la superficie administrativa/configurable.


#### Actualización C1.690 — T153-S05 / consumidor ACCOUNTING (2026-11-13 13:05 UTC)
- Se integró el endpoint existente getEmployeeDocuments con la autoridad central USER para referencias READ_REFERENCE de recurso EXPEDIENTE_LABORAL. El fallback se limita a consulta individual explícita, cuando el control ordinario devuelve exclusivamente RESOURCE_SCOPE_DENIED y el expediente/DocumentoID son únicos.
- Se excluyen los roles de autoservicio Empleado/Trabajador/Personal del fallback. Mismo departamento y autoservicio conservan sus respuestas originales; no hay acceso cross-department por listados.
- Allowlist de salida: DocumentoID, categoriaDoc, fechaCarga y estadoVisibilidad. No se exponen TituloDocumento, ArchivoUrl, CargadoPor, Observaciones, expedienteId ni contenido. El consumidor no descarga archivos.
- Transporte ACCOUNTING→USER: HMAC-SHA256, target/action fijos, URL HTTPS, secreto >=32, activeDepartmentId opcional firmado y validación estricta de respuesta; USER vuelve a validar sesión, permiso, institución, activeDepartmentId, ResourceOwnership, política, concesión y auditoría durable.
- Prueba local Node.js v22.16.0: 29 escenarios PASS; node --check PASS sobre las funciones exactas extraídas y test. SHA del test local coincide con blob de la rama. El test incluye new vm.Script sobre el Code.gs completo y se ejecutará así en el runner.
- Workflows general y aislado incluyen ambos consumidores y parseo Node 24. Los commits nuevos no exponen status/check observable; CI queda pendiente de evidencia, no se declara PASS.
- BETA-FUNC-064 Pendiente beta. No se desplegó, no se activó secreto, no se modificaron hojas productivas.
- **Estado histórico supersedido por C1.811:** el consumidor ACCOUNTING pasa a **Revisión requerida**. La inspección del código actual no encontró un callsite de autorización de referencias en ACCOUNTING; la evidencia histórica no justifica mantener T153-S05 completada ni extender el mecanismo a operaciones académicas.

#### Corrección C1.691 — T153-S05 / ACADEMIC — preservar denegación sin intención de referencia
- **Causa:** getStudentDocuments entraba al fallback de referencias interdepartamentales ante cualquier consulta individual con RESOURCE_SCOPE_DENIED, aunque el cliente no hubiera solicitado campos ni documentos de referencia. La validación posterior respondía DEPARTMENT_REFERENCE_REQUEST_INVALID y rompía el contrato ordinario.
- **Cambio:** el fallback solo se activa cuando el payload contiene explícitamente referenceRequestedFields o referenceDocumentIds. Sin esas propiedades se conserva RESOURCE_SCOPE_DENIED; con intención explícita incompleta o inválida se mantiene DEPARTMENT_REFERENCE_REQUEST_INVALID. No se amplían permisos ni se relajan ownership, identidad o HMAC.
- **Verificación:** tests/security/departmental-resource-access.test.js añadido al workflow aislado. Node 24.22.2: run 43429425878 SUCCESS (contratos ACADEMIC/ACCOUNTING, regresión y sintaxis); run 43429426602 Department Scope SUCCESS con todos los pasos ejecutables PASS. Checkout local de esta sesión NOT RUN por DNS; el runner CI aislado ejecutó el código de la rama sin despliegue.
- **Archivos:** backend/academic-service/Code.gs; .github/workflows/academic-reference-consumer.yml. El contrato interdepartamental aclara que la intención debe ser explícita.
- **Estado:** Pendiente.


#### Actualización C1.692 — T153-S05 / superficie administrativa configurable
- Se añadió a dashboard-direccion.html la consola institucional para consultar/actualizar la política y listar/crear/revocar concesiones. js/department-reference-admin.js utiliza exclusivamente los endpoints USER existentes; el navegador no envía InstitutionID ni OwnerDepartmentID y no concede permisos.
- Política por defecto y fallback UI: BLOQUEO_TOTAL_CROSS_DEPARTAMENTO. La opción permisiva solo habilita READ_REFERENCE respaldada por concesiones exactas. Campos/documentos son allowlists explícitas; se rechazan comodines, duplicados, IDs inválidos y fechas invertidas. La revocación conserva historial.
- La UI renderiza datos con textContent, evita HTML no confiable, protege refrescos concurrentes con secuencia de solicitud y deshabilita controles de mutación durante su ejecución. Informa cuando el evento de auditoría de finalización no pudo confirmarse.
- tests/security/department-reference-admin-ui.test.js: 17 aserciones. Node 24.22.2 run 43430108023 SUCCESS; pasos ACADEMIC, ACCOUNTING, regresión departmental-resource-access, contrato UI, node --check de UI y parseo de ambos servicios PASS. General Department Scope run 43429426602 SUCCESS.
- La UI requiere que MatrizPermisosRoles tenga los actions getDepartmentReferencePolicy, getDepartmentReferenceGrants, manageDepartmentReferencePolicy y manageDepartmentReferenceGrants para el rol pertinente; el servidor exige además alcance institucional. No se autoasignan permisos.
- Se registra BETA-FUNC-065 para verificación integrada en Apps Script/Sheets con datos sintéticos; Pendiente beta. No hubo despliegue ni modificación de datos reales.
- **Estado histórico (C1.692), supersedido por C1.811:** T153-S05 pasa a **Revisión requerida** bajo el mandato C1.808. El consumidor interservicio ACADEMIC fue retirado; en el HEAD actual no se encontró un consumidor interservicio activo en ACCOUNTING. La consola y los endpoints USER de concesiones quedan en revisión de alcance/retirada y no se aceptan como completados para los flujos académicos ordinarios. TASK-153/AUD-NG-386 continúa abierta.


### C1.694 — TASK-153 / AUD-NG-386 — ACCOUNTING: vacaciones e incapacidades médicas
- Se protegieron submitLeaveVacationRequest/submitVacationRequest, getLeaveVacationRequests/getVacationRequests, reviewLeaveVacationRequest/reviewVacationRequest, calculateVacationBalances y recordMedicalLeave.
- Identidad/rol firmados; autoservicio por expediente único; personal de gestión por scope y ResourceOwnership; anti-enumeración, esquema exacto, IDs únicos y lecturas sin crear hojas.
- ScriptLock y revalidación dentro del lock en mutaciones; timeout fail-closed. El contrato determinista verifica reentrada sin duplicación.
- Department Scope CI 43446574257 SUCCESS (Node 24.22.2): 40 aserciones del nuevo contrato, contrato ACCOUNTING existente, contratos transversales y sintaxis Apps Script PASS.
- BETA-FUNC-067 Pendiente beta. Node CLI local y Apps Script/Sheets reales NOT RUN; no hubo despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.695 — TASK-153 / AUD-NG-386 — ACCOUNTING: incidencias laborales y medidas disciplinarias
- Se protegieron manageLaborIncident y manageDisciplinaryMeasure con sesión firmada, roles RecursosHumanos/Administrador, expediente único, scope y ResourceOwnership WRITE.
- ScriptLock y revalidación de ownership dentro del lock; UUID, colisiones/duplicados fail-closed, vínculo incidencia-medida al mismo empleado, validación de fecha/días, actor real en campos de auditoría, historial de aclaraciones y compensación de actualización.
- Contrato focalizado integrado en Department Scope workflow. Runs 43449143792, 43449143799 y 43449143801 SUCCESS con Node 24.22.2; todos los pasos focalizados y transversales PASS.
- BETA-FUNC-068 Pendiente beta. No se ejecutó CLI local ni Apps Script/Sheets real; no hubo despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.696 — TASK-153 / AUD-NG-386 — ACCOUNTING: capacitación y desarrollo profesional
- Se protegieron manageTrainingEnrollment, manageTrainingCourse, manageProfessionalDevelopmentPlan y getTrainingAnalyticsReport.
- Inscripciones y planes exigen identidad firmada y expediente único; HR/Admin requieren scope y ResourceOwnership WRITE; autoservicio solo sobre plan propio. El catálogo compartido requiere scope institucional completo. Analítica filtra empleados por ownership y scope y no crea hojas.
- IDs UUID/colisión, esquema, curso único, titularidad inmutable, validación de fechas/metas/nota/asistencia, ScriptLock, revalidación y compensación. Workflow actualizado para disparar CI al cambiar cualquiera de los nuevos contratos.
- Department Scope run 43451485260 SUCCESS (Node 24.22.2), contratos de capacitación/desarrollo y regresión ACCOUNTING PASS; Identity mapping 43451147241 y Department Reference Consumers 43451147225 SUCCESS.
- BETA-FUNC-069 Pendiente beta; no se ejecutó CLI local ni Apps Script/Sheets real; no hubo despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.697 — TASK-153 / AUD-NG-386 — ACCOUNTING: turnos y sustituciones
- manageWorkShiftAndSubstitution ahora exige sesión firmada, HR/Admin, expediente único y ResourceOwnership WRITE para cada participante. Las sustituciones requieren ownership de ambos empleados.
- Operation allowlist; ID UUID/colisión; titularidad inmutable; departamento derivado; fechas/horas validadas; ScriptLock, revalidación y compensación.
- getWorkShiftsAndSubstitutionsHistory se preservó/restauró y su contrato de regresión pasó.
- Department Scope 43452526608, Identity mapping 43452526528 y Department Reference Consumers 43452526505 SUCCESS (Node 24.22.2); contratos ACCOUNTING/ACADEMIC/USER/ABAC y syntax-check Apps Script PASS.
- BETA-FUNC-070 Pendiente beta; CLI local y Apps Script/Sheets real NOT RUN; no hubo despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.698 — TASK-153 / AUD-NG-386 — ACCOUNTING: planificación de necesidades de personal
- manageStaffingNeeds exige identidad firmada, RR. HH./Administrador y scope departamental/institucional; resuelve departamento canónico, impide transferencia de planes y valida vacante relacionada en el mismo ámbito.
- Escrituras con ID UUID, validación de cantidad/esquema, ScriptLock, revalidación, creador inmutable y compensación.
- getStaffingNeedsPlanning no crea hojas; filtra planes/vacantes por scope y empleados por ResourceOwnership único de la institución; corrige índices de estado laboral/vacante y filtra también personal/vacantes por departamento solicitado.
- Department Scope 43454938151, Identity Mapping 43454721673 y Department Reference Consumers 43454721709 SUCCESS (Node 24.22.2). BETA-FUNC-071 Pendiente beta; CLI local y Apps Script/Sheets real NOT RUN; no hubo despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.699 — TASK-153 / AUD-NG-386 — ACCOUNTING: marcajes e historial de asistencia
- recordStaffCheckIn exige identidad firmada, rol permitido, UserID firmado para autoservicio, expediente único/activo y, para gestión, scope y ResourceOwnership WRITE. Revalida acceso bajo ScriptLock antes de mutar.
- IDs UUID/colisión fail-closed; turnos vigentes validados; entrada/salida actualizan la fila con compensación y observaciones protegidas; recordStaffAttendance se mantiene como alias.
- getStaffAttendanceLogs exige scope cuando hay historial, filtra cada expediente por ownership y conserva colección vacía cuando la hoja no existe.
- Department Scope 43457958664, Identity Mapping 43457958668 y Department Reference Consumers 43457958703 SUCCESS (Node 24.22.2); contrato focalizado y regresión ACCOUNTING PASS. BETA-FUNC-072 Pendiente beta; CLI local y Apps Script/Sheets real NOT RUN; sin despliegue ni datos reales.
- **Estado:** Pendiente.


### C1.700 — TASK-153 / AUD-NG-386 — ACCOUNTING: aislamiento del portal de autoservicio laboral
- Allowlist de roles de autoservicio y gestión; autoservicio ligado al UserID firmado y targetUserId enviado por el cliente ignorado; prevalece UserID firmado; consultas de terceros requieren ownership/ámbito.
- Esquema canónico y relación UserID/ExpedienteID única; colecciones filtradas por ExpedienteID o UserID según su contrato, excluyendo IDs vacíos/duplicados y filas malformadas.
- La UI escapa valores dinámicos y limita certificados a HTTPS en dominios Drive permitidos, con rel=noopener noreferrer.
- Contrato Node para identidad, IDOR, roles, scope, colecciones, esquemas y XSS integrado al workflow Department Scope.
- Department Scope 43460979338, Identity Mapping 43460979306 y Department Reference Consumers 43460979304 SUCCESS (Node 24.22.2). BETA-FUNC-073 Pendiente beta; TASK-153/AUD-NG-386 permanece En ejecución.


