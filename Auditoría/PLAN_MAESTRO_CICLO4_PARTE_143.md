# Plan Maestro IMA — Ciclo 4, parte 143

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-OMNIBOX-E2E-001  
**Criterio matriz:** TASK-153 / criterio 3 y 6 — búsqueda global con permiso y ownership departamental  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 80dbc9603229634a47691bff78ed903356879147

## Objetivo y hallazgo

La búsqueda global `searchGlobalOmnibox` tenía contrato de función con datos departamentales, duplicados y ownership, pero no atravesaba el router USER `doPost`. Se añade suite E2E de router para probar autorización, claims del payload, alcance departamental e institucional.

## Investigación comparativa

- OWASP Authorization Cheat Sheet: autorización por solicitud, deny-by-default y pruebas positivas/negativas de reglas. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: enforcement en el recurso protegido y no confiar en atributos controlados por cliente. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Decisión IMA: usar router, handler y helper de ownership reales; inyectar identidad/scope confiables en el harness para aislar la lógica de búsqueda.

## Implementación

Archivo añadido: `tests/e2e/user-global-omnibox-departmental-isolation.e2e.test.js`.

La suite ejecuta `doPost`, `searchGlobalOmnibox` y `getDepartmentScopedUserIds_` reales. Cubre:
- búsqueda exacta de expediente ajeno a departamento;
- búsqueda de expediente permitido;
- búsqueda institucional con scope institucional explícito;
- denegación por permiso ausente antes de abrir Sheets;
- ownership duplicado que falla cerrado.

## Criterios de aceptación

1. El router despacha la búsqueda global real.
2. Claims falsificados en payload se eliminan antes de la autorización.
3. Usuario departamental no recibe expediente de otro departamento.
4. Scope institucional verificado permite búsqueda en la institución, no en otro tenant.
5. Sin permiso explícito, no se abre Spreadsheet.
6. Ownership duplicado no selecciona arbitrariamente un departamento.

## Revisión estática

- Sintaxis visible: inspección de fixture, VM, callbacks y serialización.
- Integridad: solo suite E2E; código productivo no cambia porque el handler ya aplica el gate y ownership.
- Lógica: exact match, scope departamental/institucional, claims falsificados, permiso y duplicados.
- Seguridad: actor/scope server-side, tenant y ownership únicos.
- Regresión: cotejo con `user-global-omnibox-search-scope.contract.test.js` y `user-directory-departmental-isolation.e2e.test.js`.

**STATIC_REVIEW_PASS** para la suite fuente.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA:** ejecución local/CI y Apps Script/Sheets real; no bloquea el cierre del contrato fuente.

## Cierre y continuidad

**TASK-153-USER-OMNIBOX-E2E-001: COMPLETADA** como suite E2E fuente. TASK-153 criterio 3 continúa por los routers restantes y criterion 6 por E2E real de roles globales. Continuar con el siguiente servicio.
