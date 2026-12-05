# Plan Maestro IMA — Ciclo 4, parte activa 009
**Fecha:** 2026-12-05 · **Fuente:** hallazgos migrados del registro histórico C1.282–C1.930 · **Norma:** NDASC 1.11.

Este registro normaliza tareas nuevas detectadas en el archivo de hallazgos. Sus estados históricos no constituyen cierre Ciclo 4. Antes de implementar cada tarea se debe entender el requisito original, investigar referencias funcionales/técnicas, ejecutar una única auditoría integrada del código actual, registrar plan aquí, implementar y verificar. No crear auditorías repetidas.

## TASK-683 — Desambiguar duplicación histórica de PLAN-IMA-004
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN · **Prioridad:** P2 · **Fase:** PM-00/PM-02 documental.
- **Origen:** AUD-NG-343 / C1.282. **Requisito original:** METODOLOGIA_DESARROLLO.md §3.2 y changueslogs.txt.
- **Objetivo:** desambiguar dos entradas históricas de PLAN-IMA-004 sin borrar ni sobrescribir historial.
- **Requisitos:** identificar ambas entradas, explicar si describen el mismo cambio, fijar una referencia canónica y agregar nota correctiva append-only; no reescribir entradas previas ni commits.
- **Aceptación:** nota al final; ambas entradas previas permanecen íntegras; referencia canónica identificada; diff/SHA verificados.

## TASK-684 — Corregir estado de publicación del checkpoint C1.286
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN · **Prioridad:** P2 · **Fase:** PM-00 documental.
- **Origen:** AUD-NG-349 / C1.287. **Requisito:** índice de checkpoints.
- **Histórico:** se reportó actualización de C1.286 a Publicado con SHA a77e9a6dc373a66e243d6287743139cea67e4c26 y alta de C1.287.
- **Objetivo:** verificar que el índice vigente conserva el estado real y la referencia exacta de ambos checkpoints; no asumir que el cambio histórico sigue siendo correcto en HEAD actual.
- **Aceptación:** C1.286/C1.287 comparados con Git y archivos; estado y SHA actuales correctos; historial previo conservado.

## TASK-685 — Proteger consultas y operaciones de evaluación por estudiante
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P1 · **Fase:** PM-01/PM-08.
- **Origen:** AUD-NG-356, AUD-NG-371, AUD-NG-372 y AUD-NG-373.
- **Archivos:** backend/exam-service/Code.gs, js/student.js, js/teacher.js y contratos EXAM.
- **Objetivo:** impedir consultas anónimas/IDOR y acceso o modificación de exámenes, entregas, notas, recuperaciones, comentarios y reportes fuera del ámbito efectivo.
- **Requisitos:** token/claims verificados; no aceptar userId/profesorId/authRole del cliente como autoridad; estudiante self-scope; tutor relación vigente; docente asignación vigente de grupo/asignatura/período; examen asociado a asignación; cierres/reaperturas/rectificaciones con permiso explícito; respuestas sin datos de terceros.
- **Aceptación:** pruebas positivas/negativas por rol y relación; IDs alterados o ámbitos omitidos se deniegan; lecturas y mutaciones protegidas; autorización y ownership antes de leer/escribir; concurrencia e integridad de calificaciones verificadas.

## TASK-686 — Proteger borradores del portal de admisión
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P1 · **Fase:** PM-01/PM-02.
- **Origen:** AUD-NG-357.
- **Archivos:** backend/academic-service/Code.gs, admision.html y BorradoresAdmision.
- **Objetivo:** impedir lectura, sobrescritura o suplantación de borradores por email/identificación.
- **Requisitos:** capacidad/secreto aleatorio de alta entropía vinculado al borrador y con expiración; firma/propiedad verificada en lectura/escritura; límites y auditoría; separar clave pública de seguimiento del ID interno.
- **Aceptación:** email/DNI/draftKey público no autorizan; capacidad inválida/revocada/expirada falla; solo titular autorizado recupera/actualiza; reintentos/concurrencia no pisan ni duplican borradores.

## TASK-687 — Reconciliar contratos API activos sin dispatcher
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-03.
- **Origen:** AUD-NG-358.
- **Archivos:** js/api.js, js/developer.js, USER/ACADEMIC y SERVICE_URLS.
- **Objetivo:** que cada wrapper usado por el panel llegue a acción/handler real y autorizado.
- **Requisitos:** reconciliar getBackupsList, restoreSpreadsheetBackup, runSystemMaintenance y exportSchoolYearArchive; implementar en el servicio propietario o retirar/reenrutar el wrapper según contrato vigente; actor derivado de sesión; permisos mínimos; errores reales sin mocks como éxito.
- **Aceptación:** inventario wrapper→dispatcher→handler→persistencia; cada acción autorizada; respuestas/errores documentados; pruebas por rol.

## TASK-688 — Completar o retirar handlers referenciados por dispatchers
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P1 · **Fase:** PM-03/PM-08.
- **Origen:** AUD-NG-359.
- **Archivos:** backend/user-service/Code.gs, academic-service/Code.gs y task-service/Code.gs.
- **Objetivo:** evitar ReferenceError y estados parcialmente persistidos.
- **Requisitos:** resolver purgeSecurityCaches, dispatchSecurityEvent, processSecurityEventQueue, getSecurityEventsQueue, generateInstitutionalReport, generateAcademicArchiveZip y manageAccountState; mutaciones y eventos atómicos o reanudables; no responder fallo total si el estado ya cambió sin compensación.
- **Aceptación:** ningún dispatcher referencia handler inexistente; autorización/persistencia definidas; fallos pre/post persistencia probados; eventos reintentables sin duplicados.

## TASK-689 — Estabilizar IDs y disponibilidad de bancos QuizPro
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-05/PM-08.
- **Origen:** AUD-NG-360.
- **Archivos:** js/config.js, js/quizpro.js, js/Banco_Preguntas y fuentes editoriales.
- **Objetivo:** identidad persistente de preguntas y niveles sin contenido accidental.
- **Requisitos:** asignar ID estable/único a las 791 preguntas sin ID; retirar fallback aleatorio para datos persistidos; rechazar/diagnosticar ID ausente; resolver siete bancos vacíos; validar grado/asignatura/nivel y esquema antes de publicar.
- **Aceptación:** IDs estables entre cargas/reinicios; seen_questions/reinforcement y analytics conservan referencias; bancos vacíos no seleccionables salvo alternativa aprobada; sin bucles de recarga.

## TASK-690 — Eliminar secreto predecible en recuperación de contraseña
- **Estado Ciclo 4:** PENDIENTE DE VERIFICACIÓN DE CONDICIÓN · **Prioridad:** P0 · **Fase:** PM-01.
- **Origen:** AUD-NG-361; el hallazgo era condicionado a ausencia de Script Property.
- **Archivos:** backend/user-service/Code.gs, Script Properties, requestPasswordRecovery/resetPassword.
- **Objetivo:** impedir fabricar tokens con IMA-PORTAL-DEVELOPMENT-KEY-UNSECURE.
- **Requisitos:** verificar primero configuración real; eliminar fallback hardcodeado si existe; exigir secreto aleatorio externo; fallar cerrado si falta; rotación/revocación de tokens antiguos; uso único/JTI y registro de revocación.
- **Aceptación:** sin secreto no se emiten/aceptan tokens; no hay secretos en repo/logs/frontend; token falsificado/alterado/reutilizado/expirado se rechaza; token legítimo solo se usa una vez; rotación probada.

## TASK-691 — Consolidar redefiniciones globales en microservicios
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-02.
- **Origen:** AUD-NG-374. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** eliminar redefiniciones globales conflictivas en microservicios preservando validaciones vigentes.
- **Dependencias:** controles PM-01 relacionados con TASK-636/TASK-685.
- **Aceptación:** inventario de símbolos globales; una definición canónica por contrato; consumidores actualizados; pruebas de carga/orden y regresión.

## TASK-692 — Establecer propiedad única de handlers globales en dashboards
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-02/PM-07.
- **Origen:** AUD-NG-375. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** asignar propiedad única de handlers globales en dashboards sin cambiar el orden de carga como workaround.
- **Dependencias:** contratos y modularización UI.
- **Aceptación:** mapa handler→módulo propietario; sin duplicados/colisiones; consumidores explícitos; pruebas de carga y navegación.

## TASK-693 — Formalizar contratos de helpers compartidos y guardas estáticas
- **Estado Ciclo 4:** PENDIENTE · **Prioridad:** P2 · **Fase:** PM-02/PM-08.
- **Origen:** AUD-NG-376. **Requisito:** pendientes/Dirección/Pendientes.md.
- **Objetivo:** contratos explícitos para helpers compartidos y guardas estáticas.
- **Dependencias:** TASK-691, TASK-692 y contratos de identidad/sesión PM-01.
- **Aceptación:** entradas/salidas/errores/invariantes documentados; guards fail-closed; consumidores alineados; pruebas estáticas y contractuales.

## TASK-696 — Aislamiento multi-tenant transversal
- **Estado Ciclo 4:** BLOQUEADA; no elegible hasta resolver dependencias · **Prioridad:** P0 · **Fase:** PM-02.
- **Origen:** AUD-NG-384 / UNI-U01.
- **Objetivo:** asegurar aislamiento institucional multi-tenant en identidad, sesión, API, servicios, guardas y enrutamiento.
- **Requisitos:** registro de tenants, membresía verificada, tenant claim/session/API, guard transversal, enrutamiento fail-closed y pruebas con dos tenants sintéticos; no afirmar fuga real no demostrada.
- **Dependencias bloqueantes:** TASK-153/T153-S01, F29-TASK17 y F37-TASK10. TASK-694/TASK-695 son antecedentes de diseño, no se duplican.
- **Aceptación:** cada solicitud queda vinculada a tenant verificado; IDs de otro tenant denegados en todos los servicios/operaciones; sin fallback global; pruebas cruzadas de lectura/escritura/exportación y concurrencia.

## Reconciliación de IDs repetidos dentro del registro migrado
- TASK-637, TASK-636, TASK-638, TASK-678, TASK-153 y TASK-502 aparecen muchas veces como seguimientos/extensiones; se mantienen como una sola tarea por ID, con cronología y criterios acumulados, no como tareas nuevas.
- TASK-685 aparece como definición inicial y ampliaciones AUD-NG-371/372/373; se unifica en el único bloque TASK-685 anterior.
- TASK-683 y TASK-684 son IDs distintos y conservan objetivos separados.
- TASK-694/TASK-695 se mencionan como diseño completado dentro del hallazgo TASK-696, sin definición ejecutable independiente; no crear duplicados.
- La deduplicación semántica contra las siete listas departamentales y el Plan Maestro histórico continúa en C4-003; esta lista no declara cerrada esa conciliación.
