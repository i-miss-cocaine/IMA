# Matriz de aceptación — TASK-153 — C3.080

**Rama:** `NG_beta_0.0.0.1_work`  
**Fuente:** seis criterios originales de `pendientes/Dirección/Pendientes_legacy/Parte_005.md` y continuaciones del registro histórico.  
**Regla de cierre:** TASK-153 no se cierra por contratos aislados; cada criterio requiere evidencia de dominio y entrada pública. La prueba beta real queda separada.

| Criterio | Contratos de dominio existentes | E2E C3.080 | Estado |
|---|---|---|---|
| 1. Manipular IDs no permite leer recursos de otro departamento | ACADEMIC admission/document scope; ACCOUNTING employee ownership/document scope; TASK delegated student scope/task mutation integrity; EXAM resource ownership; USER signature ownership | La entrada pública se prueba por servicio; los guards de dominio siguen en contratos | Contrato PASS; E2E de dominio pendiente |
| 2. Endpoints directos aplican las restricciones de la UI | role-scope-consumers; session-context-reuse; guards específicos por servicio | USER, ACADEMIC, TASK y EXAM rechazan antes de dispatch; ACCOUNTING propaga RESOURCE_SCOPE_DENIED desde el handler | E2E endpoint PASS al validar CI |
| 3. Búsquedas/listados no revelan recursos no autorizados | academic-admission-list-scope; user-directory-department-scope; user-global-omnibox-search-scope; task-service-delegated-student-scope; exam-grade-distribution-student-ownership; accounting-operational-read-scope | No se simula todavía el dataset completo a través de todos los routers | Contrato PASS; E2E pendiente |
| 4. Referencias compartidas solo exponen metadata autorizada y revocación inmediata | department-reference-authorization; department-reference-local-authorization; department-reference-local-management | C3.080 prueba el límite público, no el ciclo completo grant→read→revoke→read | Contrato PASS; E2E de ciclo pendiente |
| 5. Descarga, firma y exportación respetan el ámbito | academic-student-document-secure-stream; accounting-employee-document-download; accounting-payroll-receipt-download; user-document-delivery-permission; user-signature-document-ownership; task141-document-access-hardening | Aún no hay recorrido E2E de bytes/firmas/exports por endpoint | Contrato PASS; E2E pendiente |
| 6. Roles globales funcionan solo por permisos explícitos | role-scope-consumers; exam-resource-ownership-scope; user-global-audit-scope; user-global-leaderboard-scope; user-global-omnibox-search-scope | C3.080 prueba el gate de rol, no la matriz positiva completa de roles globales | Contrato PASS; E2E positivo pendiente |

## Alcance E2E de C3.080
- Se crea una suite separada `tests/e2e/`.
- Se ejecutan los `doPost` reales desde JSON en los cinco servicios.
- USER/ACADEMIC/TASK/EXAM: rechazo del gate antes del handler.
- ACCOUNTING: propagación de denegación del handler de lectura documental.
- No se afirma E2E de navegador, Apps Script desplegado ni red entre proyectos.

## Próxima cobertura
1. ACADEMIC/ACCOUNTING: flujo local real de grant, lectura metadata, revocación y lectura posterior denegada. USER queda excluido como autoridad interservicio por NDASC 1.8 §17.8.
2. TASK/EXAM: IDs cruzados de estudiante/departamento a través del `doPost` y funciones de lectura/mutación.
3. USER/ACCOUNTING/ACADEMIC: descarga, firma, exportación y no filtrado de bytes.
4. Roles globales: casos positivos y negativos por permiso explícito.
