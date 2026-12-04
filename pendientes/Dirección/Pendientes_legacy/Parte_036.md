- Commits: `cb793afcdbc7bc18c1a8a141a9bffcb64f1caf19` (implementación y primera cobertura); `4fccf27774e7a04a4176579783c816132e9c7774` (detección robusta del esquema y regresión de filas rectangulares).
- GitHub Actions en `4fccf27774e7a04a4176579783c816132e9c7774`: Developer Service Registry Contract SUCCESS (1,359/1,359 Node, 17/17 node --check, git diff --check PASS); IMA Critical Data Operations Contracts SUCCESS. Node CLI local NOT RUN; no checkout local. Apps Script/Sheets/Drive reales y navegador quedan pendientes de beta.
- No se marca TASK-153 como completada ni se crea checkpoint formal: continúan pendientes los criterios globales de F41-08, incluyendo integridad documental, endpoints/callsites restantes, búsquedas/importaciones, referencias interdepartamentales y pruebas E2E reales.
- **Verificación adicional de búsqueda (posterior):** `tests/contracts/user-global-omnibox-search-scope.contract.test.js` incorpora caso negativo que consulta el código exacto de un expediente perteneciente a `DEP-B` desde un actor limitado a `DEP-A`; no devuelve el expediente ajeno. Developer Service Registry run 47430972783 SUCCESS: 1,360/1,360 Node PASS, node --check y diff-check PASS. Commit de cobertura: `ff82a8723ba3e5db92f6cd883f74b592820fe59b`.

### Avance C3.037 — TASK-153 / F41-08
- Cerrados en código/CI los subalcances de comunicados, notificaciones unificadas y búsqueda global interdepartamental. Los comunicados aplican identidad y audiencia por rol/departamento/grado/sección; anónimos y Desarrollador solo reciben generales; audiencia vacía falla cerrado; autoría se deriva de sesión y se conserva al editar; confirmaciones validan destinatario activo/audiencia, exigen motivo para actuación delegada, usan lock/idempotencia y dejan auditoría. La búsqueda exacta de un expediente DEP-B desde actor DEP-A no devuelve el expediente ajeno.
- getUnifiedNotifications distingue esquema multicanal por estado de entrega y no por longitud de fila; se cubre regresión de filas históricas rectangulares.
- Developer Service Registry run 47430972783 PASS: 1,360/1,360 Node, 17/17 node --check y diff-check. IMA Critical Data Operations run 47430621991 PASS: 134/134 contratos, 13/13 node --check y diff-check. Node.js 24.
- Node CLI local NOT RUN; no deployment Apps Script ni escrituras reales en Sheets/Drive. BETA-FUNC-172 pendiente. TASK-153 sigue En ejecución.
- Hallazgos siguientes: getNews duplicada y su declaración activa permite bypass de audiencia a Desarrollador/Secretaría y omite alias data requerido por búsqueda interna; getIdempotencyPayloadSignature duplicada; submitStudentAbsenceJustification activa omite revalidación de submitter bajo lock; seis helpers de ausencia duplicados.


### Avance C3.038 — 2026-12-04 (TASK-153 / F41-08)
- Se consolidó getNews con filtrado por audiencia y alias data para omnibox; se eliminó bypass de Desarrollador/Secretaría.
- Firma de idempotencia única, identidad verificada incluida; reserva PROCESSING con lock antes de mutaciones, resultado persistido y limpieza en error.
- Handler de justificaciones de ausencia único con revalidación bajo lock; cinco helpers duplicados eliminados.
- Firma avanzada: SIGN para iniciar, READ_HISTORY para estado/certificado; ownership, departamento y relación derivados del documento verificado. Certificado sin TDZ.
- DEVELOPER: plano de control clasificado como no departamental; auditor devuelve NOT_VERIFIED para backend/ACLs no inspeccionados, sin declarar conformidad ficticia.
- ACADEMIC: handlers duplicados de actividades consolidados; preserva cupo/tarifa, valida capacidad/transportes y limita la gestión del catálogo institucional a alcance institucional.
- TASK/EXAM y preflights de importación se revisaron contra contratos existentes; sin cambios duplicados.
- **CI:** 1402/1402 Node.js PASS; 17/17 node --check PASS; git diff --check PASS; IMA Critical Data Operations PASS.
- **Estado:** TASK-153 sigue En ejecución. No se declara completada.
- **Siguiente:** revisar ownership de ubicaciones de inventario, kardex, reportes de valoración, conteos y reposición. La ubicación no contiene DepartamentoID; no inferir ownership desde SedeCod.
