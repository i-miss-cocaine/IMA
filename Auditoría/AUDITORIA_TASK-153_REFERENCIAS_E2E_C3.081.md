# Auditoría — TASK-153 — Ciclo E2E de referencias compartidas

**Sesión:** IMA-ITER-20261205-001  
**Fecha:** 2026-12-05  
**Rama:** `NG_beta_0.0.0.1_work`  
**HEAD de entrada:** `b2eea4f176ddc824baeecda09cf965f3e5390efe`  
**Checkpoint operativo previo:** C3.079; C3.080 contiene la matriz y la primera capa E2E, pero el índice de checkpoints no fue actualizado.

## Alcance y requisito original

Se continúa TASK-153, criterio 4: las referencias compartidas solo exponen metadata expresamente autorizada y la revocación debe surtir efecto inmediatamente. La secuencia pendiente identificada en `Auditoría/MATRIZ_ACEPTACION_TASK-153_C3.080.md` es grant → read → revoke → read denegada para USER, ACADEMIC y ACCOUNTING.

## Evidencia inspeccionada

- `tests/e2e/departmental-isolation-dispatch.e2e.test.js` ejecuta los doPost públicos, pero solo verifica el rechazo del gate de USER/ACADEMIC/TASK/EXAM y la propagación de denegación en ACCOUNTING.
- `tests/contracts/department-reference-local-management.contract.test.js` prueba creación, listado y revocación local en ACADEMIC y ACCOUNTING invocando funciones directamente; no atraviesa doPost ni el consumidor documental.
- `tests/contracts/department-reference-local-authorization.contract.test.js` verifica directamente las decisiones locales de acceso, allowlists y aislamiento; no demuestra el ciclo completo desde la API pública.
- `tests/contracts/department-reference-authorization.contract.test.js` cubre el evaluador USER y parte de sus consumidores, pero no demuestra el ciclo completo de extremo a extremo.
- USER expone acciones de gestión y autorización de referencias por doPost. ACADEMIC y ACCOUNTING exponen gestión local; sus decisiones de lectura se aplican dentro de los consumidores documentales.
- El workflow `Developer Service Registry Contract` ejecuta `tests/contracts/*.test.js` y `tests/e2e/*.test.js`.

## Hallazgos accionables

1. La evidencia actual separa gestión y autorización en harnesses distintos; no prueba revocación inmediata a través del límite de servicio.
2. La cobertura pública consolidada de C3.080 es una prueba de despacho, no de flujo de dominio.
3. Se confirma una brecha productiva en USER: falta la constante de encabezados de ownership usada por el flujo de referencias y migración. La corrección debe reutilizar exactamente el esquema que `registerResourceOwnership` ya persiste, sin alterar datos ni encabezados.
4. La ejecución de Actions de la cabeza previa debe considerarse por su SHA y no sustituirse por pruebas locales no ejecutadas.
5. En USER, `getDepartmentReferenceOwner_`, `registerMigratedResourceOwnership_` y `compensateMigratedResourceOwnership_` referencian `RESOURCE_OWNERSHIP_HEADERS_`, pero no existe declaración de esa constante en `backend/user-service/Code.gs` ni en los archivos `backend/shared`. La función `registerResourceOwnership` ya escribe el esquema canónico literal `OwnershipID, InstitutionID, ResourceType, ResourceID, DepartmentID, Status, RegisteredBy, CreatedAt, UpdatedAt`; ese esquema es la fuente de compatibilidad.

## Decisión

La brecha verificada es de integración y aceptación. Implementar una suite E2E que componga las funciones productivas de gestión y lectura de cada servicio con sus entradas públicas/consumidores reales y fixtures aislados. Si la suite descubre una falla de producción, corregir únicamente el comportamiento probado y añadir regresión específica. No afirmar pruebas Apps Script/Sheets/Drive desplegadas.
