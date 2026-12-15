# Plan Maestro IMA — Ciclo 4, parte 141

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-ACADEMIC-ADMISSION-E2E-001  
**Criterio matriz:** TASK-153 / criterio 3 — búsquedas y listados no revelan recursos no autorizados  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 247000f44e6d6b87376a276c3471af675a98c779

## Objetivo y hallazgo

La lista de admisiones tenía contrato de dominio con datasets departamentales, ownership, IDs duplicados y auditoría, pero no atravesaba el router público `doPost`. Se añade cobertura E2E de USER/ACADEMIC por separado; esta unidad cubre ACADEMIC.

## Investigación comparativa

- OWASP Authorization Cheat Sheet: verificar permisos en cada solicitud y probar las reglas de autorización con casos positivos y negativos. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: mantener enforcement junto al recurso, con denegación por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Decisión IMA: reutilizar el handler y helpers de dominio existentes; añadir suite de router con actor de sesión confiable inyectado en el harness.

## Implementación

Archivo añadido: `tests/e2e/academic-admission-departmental-isolation.e2e.test.js`.

La suite ejecuta `doPost` real, `getAdmissionRequests`, filtro departamental, auditoría y ownership sobre dataset de dos departamentos. Casos:
- listados de Secretaría limitados al departamento;
- ID exacto ajeno no revela datos;
- scope institucional verificado permite lista del mismo tenant;
- ownership duplicado o de otro tenant falla cerrado;
- IDs de solicitud duplicados no eligen fila arbitraria.

El harness inyecta actor/alcance verificados para aislar la ruta y el dominio; no simula autenticación externa ni despliegue real.

## Criterios de aceptación

1. La ruta pública despacha a `getAdmissionRequests`.
2. El departamento del payload no altera el scope verificado.
3. Solo solicitudes con ownership único del tenant/departamento se revelan.
4. La exclusión se audita y el fallo de persistencia sigue fail-closed.
5. IDs de solicitud duplicados, ownership duplicado y ownership de otro tenant no revelan datos.
6. Scope institucional explícito no atraviesa el tenant.

## Revisión estática

- Sintaxis visible: inspección de fixture, VM, serialización y callbacks.
- Integridad: solo se añade suite; código productivo no cambia porque ya cubre los controles.
- Lógica: departamento, institución, IDOR, duplicados, auditoría y scope institucional.
- Seguridad: actor verificado, ownership server-side y no divulgación.
- Regresión: cotejo con `academic-admission-list-scope.contract.test.js` y router ACADEMIC.

**STATIC_REVIEW_PASS** para la suite fuente.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA:** ejecución local/CI y Apps Script/Sheets real; no bloquea el cierre del contrato fuente.

## Cierre y continuidad

**TASK-153-ACADEMIC-ADMISSION-E2E-001: COMPLETADA** como suite E2E fuente. TASK-153 criterio 3 permanece abierto para ACCOUNTING/TASK/EXAM y otros routers/datasets. Continuar con el siguiente servicio.
