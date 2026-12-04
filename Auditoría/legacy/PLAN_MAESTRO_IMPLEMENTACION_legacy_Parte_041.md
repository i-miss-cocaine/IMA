<!-- Plan Maestro original; parte 041/071; offsets Unicode [657346,673279); contenido original contiguo. -->

- **Hallazgo:** reopenPeriodGradebook permitía reaperturas sin comprobar RBAC, identidad firmada ni scope institucional; confiaba en autorizadoPor/_verifiedUserId aportados o mutables desde payload, creaba CierresPeriodos si faltaba, seleccionaba la primera fila sin validar esquema/duplicidad/estado y ocultaba fallos de auditoría.
- **Corrección:** wrapper ScriptLock con timeout y liberación; RBAC, identidad firmada y allowlist institucional (Administrador, Desarrollador, Dirección, Director y Secretaría), scope institutionWide; Profesor deja de tener permiso estático. Director recibe permiso específico. Solo se reabre una fila única, íntegra y en estado Cerrado; CierresPeriodos debe existir.
- **Trazabilidad:** motivo obligatorio de 10–2.000 caracteres; HistorialRectificacionesNotas valida esquema y registra UUID, cierre, actor autenticado, acción, transición, motivo y fecha. Se ignora autorizadoPor del cliente. Si falla la escritura de auditoría, se intenta restaurar Cerrado y retirar cualquier fila parcial.
- **Pruebas locales:** harness V8 aislado 22/22 PASS; cubre roles, RBAC, identidad, scope, contexto, ausencia/duplicidad/esquema/estado, hoja de auditoría ausente/vacía/inválida, UUID, repetición, timeout, liberación, reentrada y rollback ante fallo de auditoría. Parseo V8 de las funciones extraídas PASS. La suite completa sobre el checkout y regresiones anteriores no se ejecutaron en esta sesión.
- **CI/beta:** run 43009948936: suite dedicada reopenPeriodGradebook PASS y security-contract PASS; workflow global FAIL en exam-service-departmental-access.test.js y read-endpoints queda skipped. Falla en suite preexistente documentada en C1.496; no atribuida a este cambio. Apps Script/Sheets real NOT RUN; BETA-EXAM-055 Pendiente beta.
- **Límite:** CierresPeriodos no almacena InstitutionID/DepartmentID; la protección institucional se apoya en el spreadsheet institucional y scope institutionWide verificado. No se atribuye ownership inexistente.
- **Estado:** Pendiente.
- **Siguiente:** auditar rectifyStudentGrade, incluida autorización, propiedad de la calificación, integridad de nota y trazabilidad.


### 10.155 TASK-153 / AUD-NG-386 — protección de rectifyStudentGrade (C1.503)
- **Hallazgo:** el endpoint rectificaba calificaciones sin RBAC/identidad/scope; aceptaba actor y alumno desde payload, buscaba primera coincidencia, creaba hojas faltantes, parseaba notas parcialmente y actualizaba la nota antes de escribir auditoría.
- **Corrección:** ScriptLock; RBAC, identidad firmada, allowlist institucional y scope institutionWide; Profesor excluido y Director habilitado explícitamente. Se exige calificación única, fila y esquema válidos, alumno canónico único y nota decimal estricta 0–100 con hasta dos decimales.
- **Trazabilidad/integridad:** motivo acotado 10–2.000; auditoría con UUID, evaluación/alumno canónicos, transición, actor autenticado y fecha. Se escribe auditoría antes de mutar; si falla la mutación se intenta restaurar la fila y retirar el evento parcial. Se ignoran autorizadoPor/_verifiedUserId del cliente.
- **Pruebas:** GitHub Actions run 43011012718: contrato dedicado 27/27 PASS; parseo completo Code.gs PASS; security-contract PASS. Workflow global FAIL en exam-service-departmental-access.test.js por ReferenceError preexistente withAuthorizedExamRead_ is not defined (read-endpoints skipped). La misma suite falló en run 43009948936. El test dedicado ejecuta Node + vm + fixtures sin despliegue; Apps Script/Sheets real NOT RUN; beta BETA-EXAM-056 Pendiente beta.
- **Estado:** Pendiente.
- **Siguiente:** continuar el inventario de endpoints mutadores EXAM de TASK-153 tras verificar contratos y dependencias.


### 10.156 TASK-153 / AUD-NG-386 — autorización y alcance de saveGradebookGrades (C1.504)
- **Hallazgo:** saveGradebookGrades aceptaba escritura masiva de notas sin RBAC, identidad verificada, ámbito, asignación docente ni propiedad del roster; confiaba en authRole/flags del cliente para períodos cerrados, creaba la hoja de calificaciones antes de validar y sobrescribía la primera coincidencia sin detectar duplicados.
- **Corrección:** wrapper ScriptLock; RBAC + identidad firmada + scope institucional; allowlist explícita Profesor/Administrador/Desarrollador/Dirección/Director/Secretaría. Director obtiene permiso específico. Profesor debe coincidir con profesorId autenticado y asignación exacta ConfiguracionAcademica. Se requiere contexto de grado/sección/asignatura/período y roster único de estudiantes; roles institucionales requieren scope institutionWide.
- **Integridad:** esquema exacto de CalificacionesEstudiantes y CierresPeriodos; períodos cerrados rechazan toda escritura; categorías CAT-1..4 o categorías activas con ownership verificable; IDs únicos por evaluación/alumno, sin duplicados en lote ni persistencia; notas estrictas 0–100 y hasta dos decimales; lote acotado a 500, escritura única y no creación implícita de hojas.
- **Compatibilidad UI:** teacher.js ahora transmite los filtros académicos activos; se conserva la respuesta histórica y el contrato de flags borrador/publicada.
- **Pruebas locales:** parseo Code.gs PASS; harness V8 sobre funciones reales 5/5 PASS en versión final. CI run 43012781628: suite dedicada 23/23 PASS y security-contract PASS. Workflow global FAIL en departmental-access por ReferenceError preexistente withAuthorizedExamRead_; read-endpoints skipped.
- **Beta:** BETA-EXAM-057 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Limitación:** CalificacionesEstudiantes no almacena período/asignatura. Se conserva el contrato heredado de CAT-1..CAT-4 y no se simula separación histórica por período; antes de cualquier evolución de ese modelo debe ampliarse el esquema y sus consumidores.
- **Estado:** Pendiente.
- **Límite de ámbito:** ConfiguracionAcademica no contiene DepartmentID: se comprueban scope departamental activo y asignación exacta actor/grado/sección/asignatura/período, pero no es posible correlacionar esa asignación con un departamento concreto. El spreadsheet es institucionalmente aislado; el aislamiento departamental por fila requiere evolución de esquema.
- **Siguiente:** auditar la siguiente mutación EXAM elegible; bulkApplyGradebookGrades permanece fuera de este alcance.


### 10.157 TASK-153 / AUD-NG-386 — protección de bulkApplyGradebookGrades (C1.505)
- **Hallazgo:** la mutación masiva permitía aplicar notas sin comprobar dentro de su flujo la identidad firmada, permiso específico, ámbito institucional/departamental, asignación docente ni pertenencia del estudiante al roster; aceptaba lotes no acotados, sobrescribía la primera coincidencia y podía crear la hoja implícitamente. El endpoint no estaba en PUBLIC_ACTIONS; la exposición observada era su permiso RBAC de Profesor sin controles contextuales propios del flujo.
- **Corrección:** reutiliza el contrato contextual del guardado del libro con permiso bulkApplyGradebookGrades, ScriptLock, identidad firmada, scope, asignación exacta, roster, esquema, período abierto, categoría/ownership y notas/lote validados. Se preserva el comportamiento de omitir notas positivas existentes salvo sobrescritura explícita; se rechazan IDs vacíos/duplicados, persistencia ambigua y lotes mayores de 500. Se conserva la respuesta histórica y el guardado en borrador/no publicado.
- **Pruebas locales:** suite dedicada exam-service-gradebook-bulk-apply-security.test.js con 24/24 PASS en Actions run 43015764891; parseo completo Code.gs PASS y security-contract PASS. Ejecución directa en checkout local NOT RUN; Apps Script/Sheets real NOT RUN.
- **CI/beta:** workflow run 43015764891 ejecutó la suite 24/24 PASS y security-contract PASS; workflow global FAIL por ReferenceError withAuthorizedExamRead_ no definido en departmental-access, con read-endpoints skipped. BETA-EXAM-058 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Límite:** se reutilizan las mismas limitaciones de modelo de saveGradebookGrades: CalificacionesEstudiantes no persiste asignatura/período por fila y ConfiguracionAcademica no contiene DepartmentID. No se infiere ownership departamental por registro.


### 10.158 TASK-153 / AUD-NG-386 — protección de copyEvaluationSetupBetweenGroups (C1.506)
- **Hallazgo:** la copia legacy de categorías escribía con appendRow/IDs pseudoaleatorios sin identidad, asignación, scope ni ownership de origen; creaba hoja implícitamente.
- **Corrección:** wrapper ScriptLock con permiso específico, identidad firmada Profesor, scope institucional/departamental, asignaciones únicas de origen/destino, ownership activo único con ID de registro único y datos de categoría válidos, UUID y ResourceOwnership por copia, escritura por lote y compensación ante error.
- **Compatibilidad:** el contrato legacy espera ocho columnas por grupo. El esquema canónico actual de seis columnas de saveEvaluationCategory no contiene asignatura/grado/sección/período; se rechaza con EVALUATION_CATEGORY_COPY_SCHEMA_UNSUPPORTED. No se inventa migración ni se cambia el esquema.
- **Pruebas locales:** harness aislado 22 escenarios PASS; parseo completo Code.gs y contrato PASS. Suite Node/CI pendiente de observación. BETA-EXAM-059 Pendiente beta.
- **Limitación:** ConfiguracionAcademica carece de DepartmentID; se validan asignaciones exactas y scope activo, sin inferir correlación departamental por grupo. TASK-153 permanece En ejecución.


### 10.159 TASK-153 / AUD-NG-386 — autorización RBAC interna de createExam (C1.507)
- **Hallazgo:** createExam validaba token firmado y scope departamental, pero no ejecutaba validateRolePermission("createExam", payload) dentro de la propia función. La autorización del doPost no protege invocaciones directas de la función global desde otros puntos de entrada Apps Script.
- **Corrección:** validación RBAC dinámica/delegada al inicio del endpoint, antes de abrir el spreadsheet o adquirir el lock. Se conserva la verificación de identidad firmada, scope, departamento autorizado, ownership y rollback existente.
- **Pruebas locales:** contrato aislado 10/10 PASS (Node 22) sobre la función createExam: creación positiva, RBAC denegado antes de abrir Sheets, identidad/scope inválidos, departamento ajeno, lock, esquema ownership y fallos parciales de persistencia/rollback. Parseo completo del Code.gs no verificado localmente; estado del workflow de push no verificable con el resultado disponible.
- **Beta:** BETA-EXAM-060 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.

### 10.160 TASK-153 / AUD-NG-386 — autorización y revocación de sesiones en purgeSecurityCaches (C1.508)
- **Hallazgo:** purgeSecurityCaches no validaba RBAC ni identidad dentro de la función y confiaba en doPost; además, SESSION_REVOKED eliminaba el marcador revoked_session_<id> que verifySessionToken consulta para rechazar sesiones revocadas.
- **Corrección:** exige permiso efectivo purgeSecurityCaches e identidad firmada antes de CacheService. SESSION_REVOKED registra REVOKED con TTL 86400; GENERIC_PURGE conserva la eliminación explícita del marcador.
- **Pruebas locales:** contrato aislado 7/7 PASS sobre la función extraída; sintaxis de función PASS. Parseo completo de Code.gs y CI aún no observados; Apps Script/CacheService real NOT RUN.
- **Beta:** BETA-EXAM-061 Pendiente beta. TASK-153 y AUD-NG-386 continúan En ejecución por otras superficies EXAM.

### 10.161 TASK-153 / AUD-NG-386 — integridad de gradeExamSubmission (C1.509)
- **Hallazgo:** gradeExamSubmission ya exigía RBAC/identidad/ownership mediante el wrapper contextual, pero escribía calificación y metadatos sin validar tipo/rango/longitud.
- **Corrección:** calificación finita 0–100, máximo dos decimales con tolerancia IEEE-754 y normalización a dos decimales; estado requerido (1–50), comentario string (0–2.000), tema/asignatura string (0–120). Validación antes de setValues.
- **Pruebas locales:** parseo completo Code.gs PASS; contrato aislado V8 17/17 PASS; fuente del test Node parsea correctamente. CI aún no observado; Apps Script/Sheets real NOT RUN.
- **Beta:** BETA-EXAM-062 Pendiente beta. TASK-153 / AUD-NG-386 permanecen En ejecución por otras mutaciones EXAM.

### 10.162 TASK-153 / AUD-NG-386 — eliminación trazable de deleteExamSubmission (C1.510)
- **Hallazgo:** borrado físico de una entrega sin motivo ni registro de actor/resultado; el wrapper ya protegía RBAC, identidad, propiedad, scope y concurrencia.
- **Corrección:** motivo obligatorio 10–2.000; validación de fila/IDs; historial HistorialEliminacionesEntregasExamen con UUID, IDs, actor/rol firmado, motivo, fecha y estado. No se almacenan respuestas del estudiante. DELETE_REQUESTED antes del borrado; DELETED o DELETE_FAILED después.
- **Pruebas locales:** parseo completo Code.gs PASS; contrato aislado 17/17 PASS; fuente de test Node parsea. CI aún no observado; Apps Script/Sheets real NOT RUN.
- **Beta:** BETA-EXAM-063 Pendiente beta. TASK-153 / AUD-NG-386 continúan En ejecución por otras mutaciones EXAM.
- **Límite:** si falla la actualización de estado posterior a un borrado ya realizado, el historial conserva DELETE_REQUESTED y la operación devuelve EXAM_SUBMISSION_DELETION_AUDIT_FINALIZATION_FAILED; reconciliación requerida.


### 10.163 TASK-153 / AUD-NG-386 — autorización RBAC interna de submitExam (C1.511)
- **Hallazgo:** submitExam verificaba identidad firmada, rol Estudiante/Alumno, asignación académica, scope y ownership, pero confiaba en el chequeo RBAC previo de doPost. Una invocación directa de la función global podía omitir el permiso efectivo de la acción.
- **Corrección:** valida validateRolePermission("submitExam", payload) en la propia función antes de adquirir ScriptLock; la lógica existente de identidad, contexto del estudiante, propiedad del examen, límite de intentos y concurrencia se conserva.
- **Pruebas locales:** harness focalizado de autorización/orden de ejecución, 6 aserciones PASS. Se amplía exam-service-departmental-access.test.js para probar rol Tutor denegado sin adquisición del lock; el flujo positivo Estudiante conserva las pruebas de entrega, identidad firmada, aislamiento y concurrencia. Ejecución Node de la suite completa/CI pendiente de observación.
- **Beta:** BETA-EXAM-064 Pendiente beta; Apps Script/Sheets real NOT RUN.
- **Estado:** Pendiente.
- **Siguiente:** continuar inventario de handlers mutadores/dispatcher EXAM y seleccionar la siguiente función que dependa exclusivamente de doPost para RBAC o identidad.


### 10.164 TASK-153 / AUD-NG-386 — reparación de contratos automatizados EXAM (C1.512)
- **Hallazgo:** CI reveló fixtures desactualizados respecto de protecciones ya incorporadas: el harness de createExam no cargaba validateRolePermission/validateContextualAccess; departmental-access omitía el wrapper/workers de lectura, el permiso institucional Dirección y los requisitos vigentes de nota normalizada y auditoría de borrado.
- **Corrección:** fixtures de seguridad alineados con las funciones y contratos reales; se prueba denegación RBAC directa antes de Sheets/lock; se cargan wrapper/workers para lecturas; Dirección conserva permiso institucional; calificación espera formato persistido 95.00; borrado usa motivo válido y comprueba actor/estado DELETED en historial.
- **Alcance:** solo tests/fixtures; no se modificó código de producción ni esquema persistente.
- **Verificación local:** compilación sintáctica de ambos archivos Node mediante Function constructor PASS. La ejecución Node local completa no estuvo disponible en el entorno de edición.
- **CI:** workflow 43029272236 PASS, commit de código de pruebas f06fbe6773321cf5e674b0f8ce3c8b9bc8c957cf; los tres contratos Node (security-contract, departmental-access, read-endpoints-security) completaron correctamente y el job finalizó success.
- **Estado:** Pendiente.
- **Siguiente:** retomar el inventario de handlers mutadores EXAM y seleccionar la siguiente brecha de autorización/identidad verificable.


