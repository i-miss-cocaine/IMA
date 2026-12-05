# Auditoría — TASK-153 / F41-08 — C3.077

**Fecha:** 2026-12-04
**Rama:** `NG_beta_0.0.0.1_work`
**HEAD de entrada:** `83a45c4ff63783351bb849d1fd40179ffeabf81e`
**Normativa:** `Normas_Desarollo.md` v1.8
**Tarea:** TASK-153 · P0 · PM-01 · orden 1
**Alcance de esta unidad:** getNews, firma idempotente y duplicados del flujo de justificaciones de ausencia.

## 1. Fuentes y archivos inspeccionados
- Requisito TASK-153 y criterios de aislamiento: `pendientes/Dirección/Pendientes_legacy/Parte_005.md`.
- Continuidad y siguiente subalcance: `Auditoría/legacy/PLAN_MAESTRO_IMPLEMENTACION_legacy_Parte_001.md`.
- `backend/user-service/Code.gs` (SHA `4be2be862b5801ffa3bebb70dfd9d30fc812f521`).
- `backend/academic-service/Code.gs` (SHA `c874ab1ecd9b30fc43fdbd274951b2ffd591eaee`).
- `tests/contracts/user-news-and-idempotency-scope.contract.test.js`.
- `tests/contracts/academic-teacher-justifications-abac.contract.test.js` y `academic-teacher-justifications-runtime.contract.test.js`.

La referencia histórica `AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md` citada por el backlog no aparece en el árbol de esta rama. Esta unidad se limita al subalcance explícito de continuidad del Plan Maestro y a los requisitos verificables existentes; no se infieren criterios adicionales de ese documento ausente.

## 2. Hallazgos

### H1 — getNews
La implementación USER deriva el rol verificado, exige identidad a usuarios autenticados, obtiene contexto de audiencia del servidor, falla cerrada si no puede resolverlo, restringe al anónimo a audiencia general y no crea hojas durante la lectura. El contrato existente cubre audiencia anónima, roles no privilegiados, acceso privilegiado explícito, fechas inválidas y ausencia de mutaciones. No se identifica una brecha verificable que justifique cambiar este código.

**Resultado de auditoría:** sin cambio de producción propuesto; conservar comportamiento y pruebas.

### H2 — getIdempotencyPayloadSignature
USER ya canonicaliza claves anidadas, preserva orden de arrays, excluye credenciales y tokens no confiables, conserva identidad verificada y versiona la firma como v2 con compatibilidad legacy. ACADEMIC mantiene una implementación anterior que solo ordena claves de primer nivel, acepta arrays y no excluye `authUserId` ni tokens de sesión. Los dos servicios, por tanto, generan firmas distintas ante objetos anidados reordenados o credenciales rotatorias.

**Hallazgo accionable:** alinear el contrato ACADEMIC con el esquema v2 de USER y aceptar caché legacy mediante comparación sanitizada, sin cambiar el espacio de claves ni invalidar resultados heredados compatibles.

### H3 — duplicados de justificaciones de ausencia
USER `submitStudentAbsenceJustification` busca solicitudes activas por estudiante/fechas/período, repite la búsqueda bajo ScriptLock y compara motivo/evidencia antes de reutilizar la solicitud. ACADEMIC `submitAttendanceJustification` genera un UUID nuevo en cada llamada; `createCanonicalAbsenceJustificationUnlocked_` solo reconoce idempotencia por el mismo ID. Dos entradas con IDs distintos para el mismo estudiante, fechas y período pueden pasar por el servicio canónico.

**Hallazgo accionable:** aplicar unicidad lógica por estudiante + conjunto exacto de fechas + período dentro del helper canónico, que ya se ejecuta bajo ScriptLock. Reutilizar un registro existente si el contenido coincide; devolver conflicto si cambia el contenido y error de ambigüedad si ya hay más de un registro activo.

## 3. Riesgos y límites
- No fusionar USER y ACADEMIC ni trasladar la propiedad de datos entre servicios.
- No modificar el acceso a noticias sin un defecto reproducible.
- No alterar el flujo de evidencias privadas, integridad SHA-256, sincronización o decisiones de Secretaría.
- Las solicitudes rechazadas o canceladas son terminales y no deben impedir una nueva solicitud.
- El registro histórico de F41-08 citado por TASK-153 no está presente; cualquier criterio no sustentado por el Plan Maestro/backlog permanece abierto.
- La beta real de Apps Script/Sheets/Drive no puede inferirse de contratos Node.

## 4. Estado de auditoría
**AUDITORÍA COMPLETADA para este subalcance.** H2 y H3 requieren implementación y contratos. H1 se conserva sin cambios. Pruebas de esta unidad todavía no ejecutadas en este HEAD.

### H4 — ámbito de la entrada directa ACADEMIC
La validación contextual de ACADEMIC comprueba el vínculo de tutores cuando se envía un estudiante explícito y limita a Estudiante/Alumno a su propio ID. No contiene una comprobación docente específica para `submitAttendanceJustification`; sin embargo, el handler permitía `Profesor` y aceptaba un `userId` arbitrario. Se requiere rechazar roles de personal no presentador y exigir al tutor un estudiante explícito; el control de vínculo familiar sigue siendo responsabilidad de `validateRolePermission`/`validateContextualAccess`.

**Decisión adicional:** la entrada directa solo admite Estudiante/Alumno sobre sí mismos y roles familiares autorizados con estudiante objetivo explícito. No se alteran los permisos docentes de consulta/revisión.
