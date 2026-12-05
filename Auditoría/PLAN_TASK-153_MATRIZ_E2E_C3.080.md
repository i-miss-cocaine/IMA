# Plan — TASK-153 — Matriz de aceptación y primera capa E2E

**Auditoría:** `Auditoría/AUDITORIA_TASK-153_MATRIZ_E2E_C3.080.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Crear matriz de aceptación con los seis criterios originales y sus contratos actuales.
2. Añadir `tests/e2e/direct-endpoint-authorization.e2e.test.js`.
3. Ejecutar los `doPost` reales de USER, ACADEMIC, ACCOUNTING, TASK y EXAM con requests JSON.
4. En USER/ACADEMIC/TASK/EXAM, simular rechazo del gate de rol y comprobar que el handler no se ejecuta ni se abren recursos.
5. En ACCOUNTING, verificar que el router propaga la denegación de scope del handler documental y no ejecuta operaciones adicionales.
6. Modificar `.github/workflows/developer-service-registry.yml` para ejecutar `tests/e2e/*.test.js` junto con los contratos.
7. Ejecutar Node, sintaxis y GitHub Actions; actualizar matriz, checkpoint e índices.

## Criterios de aceptación
- Cinco servicios con una prueba de entrada pública.
- JSON real de `postData.contents` hasta la respuesta del `doPost`.
- Los cuatro gates rechazan antes de invocar handlers; ACCOUNTING conserva la denegación del handler.
- No hay acceso a Sheets/Drive/locks en caminos denegados.
- El workflow Node incluye el nuevo directorio E2E.
- La matriz distingue cobertura contractual, E2E de endpoint y pruebas beta reales.

## Límites
Esta primera capa no simula UI ni despliegue real de Apps Script. No sustituye los contratos de ownership ni afirma E2E de red entre proyectos. Los siguientes ciclos ampliarán la prueba de dominio hasta cubrir recursos reales de cada servicio.
