# Auditoría — TASK-153 — Ciclo E2E de referencias compartidas

**Sesión:** IMA-ITER-20261205-001  
**Fecha:** 2026-12-05  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada C3.081:** `a8fe449d2e403dad37070713fba83449afd03326`  
**Checkpoint operativo previo:** C3.080 (revalidación administrativa local). La matriz y el smoke de dispatch se habían implementado en commits previos y quedaron consolidados en el índice; C3.081 continúa con el ciclo de dominio.

## Alcance y requisito original

Se continúa TASK-153, criterio 4: las referencias compartidas solo exponen metadata expresamente autorizada y la revocación debe surtir efecto inmediatamente. La secuencia pendiente identificada en `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md` es grant → read → revoke → read denegada dentro de ACADEMIC y ACCOUNTING, donde viven los consumidores y la ownership local.

## Evidencia inspeccionada

- `tests/e2e/departmental-isolation-dispatch.e2e.test.js` ejecuta los doPost públicos, pero solo verifica el rechazo del gate de USER/ACADEMIC/TASK/EXAM y la propagación de denegación en ACCOUNTING.
- `tests/contracts/department-reference-local-management.contract.test.js` prueba creación, listado y revocación local en ACADEMIC y ACCOUNTING invocando funciones directamente; no atraviesa doPost ni el consumidor documental.
- `tests/contracts/department-reference-local-authorization.contract.test.js` verifica directamente las decisiones locales de acceso, allowlists y aislamiento; no demuestra el ciclo completo desde la API pública.
- `tests/contracts/department-reference-authorization.contract.test.js` cubre el evaluador USER y parte de sus consumidores, pero no demuestra el ciclo completo de extremo a extremo.
- USER conserva un endpoint antiguo `authorizeDepartmentReferenceRead` y migración de ownership de `EXPEDIENTE_LABORAL`, pero ACADEMIC/ACCOUNTING no lo invocan. NDASC 1.8 §17.8 prohíbe usar autorización interservicio como dependencia del flujo local. No se repara ni se usa ese endpoint en C3.081; queda como legado aislado para evaluación de deprecación independiente.
- El workflow `Developer Service Registry Contract` ejecuta `tests/contracts/*.test.js` y `tests/e2e/*.test.js`.

## Hallazgos accionables

1. La evidencia actual separa gestión y autorización en harnesses distintos; no prueba revocación inmediata a través del límite de servicio.
2. La cobertura pública consolidada de C3.080 es una prueba de despacho, no de flujo de dominio.
3. El endpoint USER de referencias pertenece a un flujo de autorización interservicio heredado y no tiene consumidor interno activo en ACADEMIC/ACCOUNTING. Su constante de ownership ausente no se corrige aquí: reparar ese endpoint reactivaría una dependencia prohibida por NDASC 1.8 §17.8.
4. La ejecución de Actions debe evaluarse por SHA; los fallos de harness se corrigen antes del checkpoint y no se sustituyen por pruebas locales.

## Decisión

La brecha verificada es de integración y aceptación. Implementar una suite E2E que componga las funciones productivas de gestión y lectura de cada servicio con sus entradas públicas/consumidores reales y fixtures aislados. Si la suite descubre una falla de producción, corregir únicamente el comportamiento probado y añadir regresión específica. No afirmar pruebas Apps Script/Sheets/Drive desplegadas.


## Corrección normativa y ejecución C3.081
- El ciclo E2E queda limitado a ACADEMIC y ACCOUNTING. Ambos poseen su propio ownership, grants, helper de lectura y consumidor documental.
- USER queda excluido como autoridad interservicio conforme a NDASC 1.8 §17.8; los helpers locales no deben ejecutar `UrlFetchApp` ni depender de USER.
- La suite usa los `doPost` reales para policy/grant/revoke y los consumidores reales `getStudentDocuments` y `getEmployeeDocuments`. La decisión de ownership/grant/allowlist/revocación no está stubbeada.
- La denegación inicial de scope y el permiso documental estándar son fixtures de frontera; la decisión local de referencia permanece productiva.


## Resultado de ejecución C3.081

- PASS: `tests/e2e/department-reference-lifecycle.e2e.test.js` ejecuta el ciclo grant → metadata allowlisted → revoke → lectura denegada en ACADEMIC y ACCOUNTING mediante sus `doPost` reales y consumidores documentales reales.
- PASS: incluye denegación por política estricta predeterminada, campo fuera de allowlist, documento fuera de allowlist y lectura posterior a revocación.
- PASS: la lógica productiva local de ownership, concesión, vigencia, allowlist, permisos documentales, auditoría y revocación se ejecuta sin sustituirla por stubs.
- PASS: la suite comprueba ausencia de llamadas a USER y a Drive durante lectura de metadata, y ausencia de títulos, URLs/IDs de archivo y observaciones privadas en la respuesta.
- PASS: GitHub Actions `47458455608`, HEAD `e354b744b666f09eb8e7fcbccaf77b8b72bc0069`: 1,446 pruebas Node PASS / 0 FAIL; `node --check` y `git diff --check` PASS.
- NOT RUN: Node/CLI local; la ejecución se realizó en el runner de GitHub Actions. NOT RUN: beta desplegada Apps Script/Sheets/Drive.
- Sin cambios a la lógica productiva ACADEMIC/ACCOUNTING: el flujo local pasó con sus reglas actuales. USER como autoridad interservicio queda excluido conforme a NDASC 1.8 §17.8.

**Estado:** C3.081 CERRADO. TASK-153 global permanece ABIERTA.
