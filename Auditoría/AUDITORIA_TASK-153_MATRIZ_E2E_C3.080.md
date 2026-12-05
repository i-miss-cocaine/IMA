# Auditoría — TASK-153 — Matriz de aceptación y primera capa E2E

**Fecha:** 2026-12-04  
**Sesión:** IMA-ITER-20261204-073  
**Rama:** `NG_beta_0.0.0.1_work`  
**Checkpoint de entrada:** C3.079  
**HEAD de entrada:** `4d3a52f5e7cee8f3d86f01f429381c641eff0b07`

## 1. Criterios de aceptación originales
Se recuperaron del registro histórico de TASK-153 los seis criterios:
1. Manipular IDs en peticiones backend no permite a un usuario consultar registros de otro departamento.
2. Los endpoints directos aplican las mismas restricciones que la interfaz.
3. Búsquedas y listados no revelan información de departamentos no autorizados, ni mediante mensajes de error.
4. Las referencias compartidas solo exponen contenido autorizado y su revocación es inmediata.
5. Descarga, firma y exportación respetan el ámbito departamental asignado.
6. Los roles institucionales globales funcionan según permisos explícitos, sin falsos bloqueos.

## 2. Estado del repositorio de pruebas
- Hay 147 archivos bajo `tests/contracts/`.
- No existe directorio `tests/e2e/`, `tests/integration/` ni `tests/system/`.
- Los contratos actuales prueban guards y funciones de dominio con fixtures; no ejecutan la entrada pública `doPost` desde JSON hasta la respuesta.
- Los servicios con entrada pública examinados: USER, ACADEMIC, ACCOUNTING, TASK y EXAM. ACCOUNTING usa un router de acciones directas y los otros servicios tienen gates/dispatch propios.

## 3. Matriz de evidencia existente
- **Criterio 1 — IDs manipulados:** ACADEMIC `academic-admission-list-scope`, `academic-student-file-read-scope`, `academic-document-mutation-scope`; ACCOUNTING `accounting-employee-document-scope`, `accounting-employee-ownership-scope`; TASK `task-service-delegated-student-scope`, `task-service-task-mutation-integrity`; EXAM `exam-resource-ownership-scope`; USER `user-signature-document-ownership`.
- **Criterio 2 — endpoint directo:** `role-scope-consumers`, `session-context-reuse` y guards de cada servicio; falta una prueba E2E que invoque `doPost` con un cuerpo JSON real.
- **Criterio 3 — listados/búsquedas:** `academic-admission-list-scope`, `user-directory-department-scope`, `user-global-omnibox-search-scope`, `task-service-delegated-student-scope`, `exam-grade-distribution-student-ownership`, `accounting-operational-read-scope`.
- **Criterio 4 — referencias/revocación:** `department-reference-authorization`, `department-reference-local-authorization`, `department-reference-local-management`.
- **Criterio 5 — descarga/firma/exportación:** `academic-student-document-secure-stream`, `accounting-employee-document-download`, `accounting-payroll-receipt-download`, `user-document-delivery-permission`, `user-signature-document-ownership`, `task141-document-access-hardening`.
- **Criterio 6 — roles globales:** `role-scope-consumers`, `exam-resource-ownership-scope`, `user-global-audit-scope`, `user-global-leaderboard-scope`, `user-global-omnibox-search-scope`.

## 4. Gap real y decisión
La lógica de dominio tiene cobertura contractual amplia, pero no hay prueba que cruce el límite público del servicio. Se implementará una primera capa E2E de despacho directo:
- USER, ACADEMIC, TASK y EXAM: request JSON no autorizado debe terminar en `AUTH_PERMISSION_DENIED` sin ejecutar el handler ni tocar Sheets/Drive/locks.
- ACCOUNTING: su router no tiene gate global común; el endpoint debe propagar la denegación `RESOURCE_SCOPE_DENIED` del handler de lectura documental y no sustituirla por éxito.
- El E2E se limita explícitamente a entrada HTTP/JSON y despacho. No se presenta como prueba de navegador, despliegue Apps Script ni red entre proyectos. Los guards reales siguen cubiertos por los contratos citados.

## 5. Criterios de aceptación de esta unidad
- Crear `tests/e2e/` con cinco pruebas de entrada pública.
- Ejecutar el `doPost` real de cada servicio desde un `postData.contents` JSON.
- Comprobar denegación, no despacho o propagación de denegación, y ausencia de efectos laterales.
- Incorporar el directorio E2E al workflow Node de GitHub Actions.
- Crear matriz persistente de los seis criterios, evidencia contractual y estado E2E.
