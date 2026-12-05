<!-- Migración literal de Auditoría/legacy/tareas_auditoria_legacy_Parte_002.txt al Plan Maestro Ciclo 4. Contenido fuente preservado. -->

# Plan Maestro IMA — tareas migradas de hallazgos, parte 003

**Fuente:** Auditoría/legacy/tareas_auditoria_legacy_Parte_002.txt · **Estado:** histórico; tareas sujetas a revalidación Ciclo 4.

<!-- Registro tareas original; parte 002/007; offsets Unicode [16491,32549); contenido original contiguo. -->

===============================================================================
## TASK-688 — Completar handlers referenciados por dispatchers
- **Hallazgo:** AUD-NG-359, ALTO/P1.
- **Objetivo:** evitar ReferenceError y estados parcialmente persistidos en operaciones de seguridad/servicios.
- **Archivos:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/task-service/Code.gs.
- **Acción:** implementar o retirar coherentemente purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport y generateAcademicArchiveZip; para manageAccountState, asegurar que la actualización y el evento sean atómicos o que el fallo de evento quede encolado/reanudable sin reportar falsamente un fallo total.
- **Criterios:** ningún case apunta a handler inexistente; los handlers tienen autorización y persistencia definidas; los fallos no dejan estado cambiado con respuesta de error ambigua; eventos reintentables no se duplican; pruebas de error antes/después de persistencia.
- **Estado:** Pendiente.

===============================================================================
## TASK-689 — Estabilizar identificadores y disponibilidad de bancos QuizPro
- **Hallazgo:** AUD-NG-360, MEDIO/P2.
- **Objetivo:** mantener identidad persistente de cada pregunta y evitar niveles sin contenido accidental.
- **Archivos:** js/config.js; js/quizpro.js; js/Banco_Preguntas/**; fuentes editoriales de preguntas.
- **Acción:** asignar identificador estable y único a las 791 preguntas sin ID; eliminar el fallback aleatorio para datos persistidos y rechazar/diagnosticar IDs ausentes; completar o marcar explícitamente como no habilitados los siete bancos vacíos; validar grado/asignatura/nivel y esquema antes de publicar.
- **Criterios:** una pregunta conserva el mismo ID entre cargas; seen_questions y reinforcement sobreviven reinicios; analytics referencia IDs estables; cada combinación habilitada contiene preguntas válidas; los bancos vacíos no aparecen como nivel seleccionable o presentan alternativa aprobada sin recarga en bucle.
- **Estado:** Pendiente.

===============================================================================
## TASK-690 — Eliminar secreto predecible en recuperación de contraseña
- **Hallazgo:** AUD-NG-361, CRÍTICO/P0 condicionado a ausencia de Script Property.
- **Objetivo:** impedir la fabricación de tokens de recuperación mediante una clave hardcodeada conocida.
- **Archivos:** backend/user-service/Code.gs; Script Properties; flujo requestPasswordRecovery/resetPassword.
- **Acción:** eliminar IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE como fallback; exigir secreto aleatorio de alta entropía provisionado fuera del repositorio; fallar cerrado si falta; rotar la clave y revocar tokens emitidos con la anterior; añadir uso único/JTI y registro de revocación.
- **Criterios:** secreto ausente impide emitir y aceptar tokens; no hay valor por defecto ni secreto en logs/frontend; token falsificado/alterado/reutilizado/expirado se rechaza; un token legítimo solo puede cambiar la contraseña una vez; pruebas de rotación y revocación.
- **Estado:** Pendiente.


## TASK-637 — Ampliación por AUD-NG-362 (C1.294; mismo ID)
- Estado: Reabierta / En ejecución.
- Origen: Auditoría/AUDITORIA_TASK-637_C1.294.md, AUD-NG-362.
- Evidencia: HEAD fd73830144a9822369e4402076685928171908d6, tree b8ab033fddd985c9397ab67e7d6c4bf48933385d; 1.018 blobs vs 1.013 rutas; cinco omisiones y once filas SHA/tamaño desactualizadas.
- Requisito: pendientes/Contabilidad/Pendientes.md, TASK-637.
- Acción: regenerar inventario desde tree final; incluir cinco informes C1.289-C1.293; corregir once filas; conciliar artefactos del commit correctivo; verificar SELF y SHA.
- Archivos: inventario, informe, backlog, Plan Maestro, Auditoria.txt, changueslogs, contexto e índice.
- Alcance: inventario documental; no modificar código ni renombrar index.html.
- Criterios: 100 % blobs, una fila por ruta, cero omisiones/obsoletos, SHA/tamaños exactos, SELF exacto, tree no truncado, index.html intacto, autoauditoría y Code Review.
- Estado/evidencia: corrección pendiente; AUD-NG-362 abierto.


## Cierre C1.295 — TASK-637 / AUD-NG-362 (mismo ID, sin duplicación)
- Estado: Completada; implementación documental y controles internos satisfechos.
- Informe: `Auditoría/AUDITORIA_TASK-637_C1.295.md`.
- Evidencia: HEAD de partida `00ffac159929fd65f1fc3a65e72509838df0cbde`; tree recursivo no truncado de 1.020 blobs; inventario final 1.021/1.021 rutas (incluye el nuevo informe C1.295), únicas, SHA/tamaños exactos, cero omisiones/obsoletos y SELF verificado externamente.
- `index.html` conserva SHA `cd742047cdc4948259dd721119429b04f78330ca`.
- Autoauditoría y Code Review documental: aprobados. No se ejecutaron pruebas runtime/beta.
- TASK-638: congelada hasta verificación del commit A; siguiente acción, auditoría preimplementación completa según metodología 19.3.


## TASK-678 — Ampliación por AUD-NG-363 / C1.296 (mismo ID)
- **Estado:** En ejecución; ampliar el alcance de la matriz existente, sin crear ID duplicado.
- **Origen:** `Auditoría/AUDITORIA_TASK-638_C1.296.md`, AUD-NG-363.
- **Requisito original:** `pendientes/Contabilidad/Pendientes.md`, TASK-638; relación con TASK-678 derivada de AUD-NG-350.
- **Evidencia:** C1.293 reportó 211 llamadas; reauditoría actual: 262 callsites JS en 24 archivos (21 bajo js/ y 3 auxiliares sin llamadas) y 25 llamadas inline en `dashboard-recursos-humanos.html` (al menos 287).
- **Objetivo:** matriz integral de consumidores API y dependencias por archivo, con servicio/acción/caller, dispatcher, handler, autorización/contexto, helpers, hoja/archivo/Drive, mutación, contrato de respuesta y estado de verificación.
- **Acción:** reconciliar todos los callsites; distinguir wrapper declarado de caller real; documentar 4 wrappers sin dispatcher y 6 dispatchers sin handler; ampliar la traza USER→TASK y endpoints placeholder.
- **Archivos:** `Auditoría/MapaDependencias.md`, informe TASK-638, `tareas_auditoria.txt`; referencias a Code.gs y JS por SHA.
- **Dependencias:** TASK-637 Completada; mantener referencias a AUD-NG-002/082/083/084/174/323/350/358/359/356..361 y TASK-685..690 sin duplicarlas.
- **Alcance/exclusiones:** auditoría y documentación; no cambiar rutas, endpoints, contratos, código ni datos durante TASK-638.
- **Criterios:** todos los callsites identificados con caller exacto; cobertura por servicio/acción; dispatcher/handler existente o ausencia explícita; permiso público/claims/contexto; persistencia/Drive y helpers; distinción caller real/wrapper huérfano; despliegue no marcado como verificado sin evidencia.
- **Estado/evidencia de cierre:** abierto; matriz parcial C1.296, no acredita cierre de TASK-638.


===============================================================================
## TASK-678 — Ampliación C1.297 / TASK-638
- **Origen:** AUD-NG-363, AUD-NG-364 y AUD-NG-365; informe `Auditoría/AUDITORIA_TASK-638_C1.297.md`.
- **Evidencia:** USER/auth.js:138-160 no conserva sessionToken; USER/api.js:39-58 no lo transmite; USER Code.gs:1253-1261 define bypass autenticado; tickets:400+,470+,603+; acciones públicas:922-924; getNews:3116-3152; getInstitutionalAnnouncements:3817-3845. ACADEMIC PUBLIC_ACTIONS:265 y handlers de admisión/diagnóstico.
- **Acción:** añadir a la matriz por callsite la fuente de identidad, presencia/ausencia de token, clasificación pública, bypass, filtros controlados por cliente, claims/contexto, handler, helpers y persistencia.
- **Alcance:** solo auditoría/documentación; no modificar código ni endpoints durante TASK-638.
- **Estado:** TASK-678 ampliada; TASK-638 sigue En ejecución.

===============================================================================
## Ampliación de TASK-636 (ID existente; backlog `pendientes/Otros/Pendientes.md`)
- **Hallazgos:** AUD-NG-364 y AUD-NG-365; relacionados con AUD-NG-001, AUD-NG-002 y AUD-NG-280.
- **Acciones añadidas:** proteger submitProblemTicket/getProblemTickets/replyProblemTicket con identidad derivada de claims y comprobación de propietario obligatoria; no permitir que userId ausente omita el control; restringir creación de tickets para que autor/rol sean claims verificados; revisar getNews/getInstitutionalAnnouncements para que audiencia, grado, sección, estado y vigencia no dependan de filtros arbitrarios del cliente.
- **Criterios:** ausencia o mismatch de userId produce denegación; un usuario solo lee/responde sus tickets; la atribución de autor no puede falsificarse; usuarios anónimos no consultan contenido restringido ni noticias inactivas; pruebas negativas y positivas por rol.
- **No se crea un ID nuevo:** la ampliación se integra en TASK-636, que ya cubre bypasses, claims y propiedad de recursos.


===============================================================================
## Ampliación de F9-TASK03 — AUD-NG-366/AUD-NG-367 (C1.298)
- **ID conservado:** F9-TASK03; no se crea un ID duplicado.
- **Informe/hallazgos de origen:** `Auditoría/AUDITORIA_TASK-638_C1.298.md`, AUD-NG-366 y AUD-NG-367.
- **Requisito original:** `pendientes/Docente/Pendientes.md`, F9-TASK03 — Consolidar la administración de escalas, ponderaciones y métodos de cálculo académico.
- **Severidad/prioridad:** MEDIO/P2 (integridad de configuración y consistencia de ámbito); la tarea madre conserva P0.
- **Objetivo:** garantizar que la inicialización y consulta de categorías académicas sean idempotentes, consistentes y respeten el ámbito configurado.
- **Acciones ejecutables:** (1) evitar que getOrCreateSheet y getEvaluationCategories inserten dos encabezados; (2) inicializar encabezado y valores predeterminados una sola vez, incluso ante llamadas concurrentes; (3) aplicar el filtro ambito o formalizar el contrato de categorías globales/específicas; (4) conservar compatibilidad de la configuración existente y evitar mutaciones por lecturas posteriores.
- **Archivos afectados:** `backend/exam-service/Code.gs`, `backend/academic-service/Code.gs`, `js/teacher.js` y pruebas de evaluación/configuración, según el contrato final.
- **Dependencias:** F9-TASK03 y sus dependencias originales; no bloquea TASK-638 ni altera el orden PM-00. Su ejecución corresponde a PM-05 cuando sus prerrequisitos sean elegibles.
- **Alcance/exclusiones:** corregir inicialización y consulta de categorías; no recalcular ni migrar calificaciones históricas en esta ampliación; no desplegar cambios productivos sin pruebas y respaldo.
- **Criterios de aceptación:** una hoja inexistente crea exactamente un encabezado y una sola serie de valores predeterminados; hoja solo con encabezado no duplica filas; llamadas repetidas/concurrentes no duplican categorías; ámbito específico devuelve solo categorías aplicables más globales permitidas por contrato; pruebas cubren hoja inexistente, vacía, solo encabezado, poblada y concurrencia; no hay regresión en libro de calificaciones.
- **Estado/evidencia:** ampliación registrada; Pendiente de ejecución dentro de F9-TASK03. No se ejecutaron pruebas runtime.
===============================================================================


===============================================================================
## Ampliación de TASK-636 — AUD-NG-368/369/370/371-TASK/373 (C1.299)
- **ID conservado:** TASK-636; no crear ID duplicado.
- **Backlog fuente:** `pendientes/Otros/Pendientes.md`; bloque original recuperado del blob SHA `e9637ecc6f88b2aa0aec75909538e072509bf507` (1.647.413 bytes). El archivo no está vacío ni corrupto; fetch_file devolvió vacío por limitación de lectura del archivo grande.
- **Hallazgos:** AUD-NG-368 (preview token contract); AUD-NG-369 (cierre global destructivo); AUD-NG-370 (deleteFile IDOR); AUD-NG-371 (getTeacherActivity); AUD-NG-373 (rol spoofing EXAM, coordinado con TASK-685).
- **Objetivo adicional:** vincular cada acción sensible TASK con identidad, propiedad de recursos y scope institucional verificados en servidor; impedir operaciones destructivas globales por un profesor.
- **Acciones ejecutables:** (1) getSubmissionDocumentPreviewUrl debe recibir/validar credencial institucional y comprobar propiedad/ámbito del fileId; alinear el contrato de verifySessionToken con su consumidor sin usar propiedades inexistentes; (2) closeAcademicYear debe separar cierre granular del docente de reset global administrativo, derivar el actor/scope de claims y no borrar Entregas ni Drive de terceros; (3) exigir copia de seguridad real, íntegra, restaurable y verificada antes de borrar; registrar/conciliar rollback; (4) deleteFile debe verificar propietario y relación con tarea/entrega; (5) getTeacherActivity debe derivar profesorId de claims y limitar grados/secciones a asignaciones vigentes; (6) ignorar requesterRole/authRole del cliente como fuente de privilegio.
- Seguimiento C1.311: se retira closeAcademicYear de Profesor y se deshabilita el botón docente; el reset global permanece exclusivo de Administrador/Desarrollador y fail-closed. El backup genérico ACADEMIC no cumple integridad/restauración/rollback; exigir protocolo dedicado de Task-Service antes de habilitar.
- **Archivos afectados:** `backend/task-service/Code.gs`, `js/api.js`, `js/teacher.js`, `js/student.js`, pruebas de seguridad/Drive/entregas.
- **Dependencias:** identidad y token institucional, RBAC/ABAC, ownership de archivos y backup/restore; PM-01. No ejecutar en PM-00.
- **Criterios verificables:** profesor A no elimina ni consulta recursos de profesor B; Estudiante A no puede mandar a papelera fileId de B; closeAcademicYear granular elimina únicamente entregas/archivos vinculados a tareas del actor; un reset global exige rol administrativo y backup restaurable verificado; fallo de backup bloquea el borrado; preview con token válido funciona y token ausente/revocado falla; las pruebas negativas y positivas usan Drive/Sheets aislados.
- **Estado/evidencia:** ampliación registrada; TASK-636 conserva su estado Pendiente. Sin cambios de código ni pruebas runtime en C1.299.

===============================================================================
## Ampliación de TASK-685 — AUD-NG-371-EXAM/372/373 (C1.299)
- **ID conservado:** TASK-685; no crear ID duplicado.
- **Hallazgos:** AUD-NG-371 en getTeacherExamActivity; AUD-NG-372 en getGradebookData, getStudentAcademicReport, getStudentRecoveries, saveStudentRecovery, saveGradebookGrades, closePeriodGradebook y getExamGradeDistributionAnalytics; AUD-NG-373 en saveGradebookGrades.
- **Objetivo adicional:** aplicar aislamiento contextual en todas las lecturas y mutaciones de notas/exámenes; no confiar en identificadores ni roles enviados por el cliente.
- **Acciones ejecutables:** derivar profesorId/actor de claims; comprobar asignación docente de grupo, asignatura y período; comprobar relación vigente de Padre/Tutor/Responsable con estudiante; forzar self-scope de Estudiante/Alumno; verificar pertenencia del examen a la asignación del profesor; proteger lecturas de recuperaciones/reportes y mutaciones de calificaciones, recuperaciones y cierres; usar rol verificado de claims en reglas de período cerrado y flujos explícitos de reapertura/rectificación.
- **Archivos afectados:** `backend/exam-service/Code.gs`, `js/teacher.js`, `js/student.js`, pruebas de RBAC/ABAC y contratos EXAM.
- **Dependencias:** sesión verificada, modelo de asignaciones docentes, relación tutor-estudiante y fuente de verdad de matrícula; PM-01/PM-02 según el grafo.
- **Criterios verificables:** profesor solo accede/muta sus grupos/asignaturas/períodos; tutor solo consulta estudiantes vinculados; estudiante solo su expediente; IDs alterados/ámbitos omitidos o falsificados se deniegan; authRole del payload no supera permisos firmados; cierres y rectificaciones requieren autorización de servidor; pruebas negativas/positivas por rol y relación.
- **Estado/evidencia:** ampliación registrada; TASK-685 conserva estado Pendiente. Sin cambios de código ni pruebas runtime en C1.299.
===============================================================================


