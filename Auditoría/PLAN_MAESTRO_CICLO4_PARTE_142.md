# Plan Maestro IMA — Ciclo 4, parte 142

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-ACCOUNTING-DASHBOARD-E2E-001  
**Criterio matriz:** TASK-153 / criterio 3 — lecturas operativas no revelan recursos no autorizados  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** f5cc465106307675c2efd1810ba3024b127ac20d

## Objetivo y hallazgo

El contrato `accounting-operational-read-scope.contract.test.js` cubría el handler de métricas y sus filtros de ownership, pero no atravesaba el router público `doPost`. Se añade una suite de router para comprobar el comportamiento con un dataset de tres expedientes en dos departamentos y dos instituciones.

## Investigación comparativa

- OWASP Authorization Cheat Sheet: verificar autorización en cada solicitud, probar permisos positivos/negativos y aplicar mínimo privilegio. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: denegar por defecto y proteger el recurso en el punto de acceso. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Decisión IMA: usar `doPost` y handler reales; identidad y scope institucional se inyectan como fixtures confiables para aislar la lógica de ownership.

## Implementación

Archivo añadido: `tests/e2e/accounting-operational-read-departmental-isolation.e2e.test.js`.

La suite ejecuta el router `doPost`, `getAdvancedDashboardAnalytics` y `assertResourceOwnershipForScope_` reales. Cubre:
- métricas limitadas al departamento y tenant;
- denegación de permiso antes de abrir hojas;
- ausencia de ResourceOwnership;
- ownership duplicado y expediente ambiguo;
- ignorar tenant/departamento falsificados en payload.

## Criterios de aceptación

1. El router ACCOUNTING despacha la acción correcta.
2. El handler usa actor y scope verificados, no IDs del payload.
3. Métricas solo cuentan empleados con expediente y ownership únicos en el tenant/departamento.
4. Datos de otro departamento o tenant no afectan métricas.
5. Permiso denegado precede a lectura de hojas.
6. Ownership ausente/duplicado y expediente ambiguo fallan cerrados.

## Revisión estática

- Sintaxis visible: inspección de fixture, VM y assertions.
- Integridad: solo se añade suite E2E; producción no cambia porque los controles ya están implementados.
- Lógica: permiso, scope, tenant, departamento, ownership duplicado y expediente duplicado.
- Seguridad: no se confía en payload para scope; ownership se valida server-side.
- Regresión: cotejo con `accounting-operational-read-scope.contract.test.js`.

**STATIC_REVIEW_PASS** para la suite fuente.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA:** ejecución local/CI y Apps Script/Sheets real; no bloquea el cierre del contrato fuente.

## Cierre y continuidad

**TASK-153-ACCOUNTING-DASHBOARD-E2E-001: COMPLETADA** como suite E2E fuente. TASK-153 criterio 3 permanece abierto para TASK/EXAM y otros listados. Continuar con el siguiente servicio.
