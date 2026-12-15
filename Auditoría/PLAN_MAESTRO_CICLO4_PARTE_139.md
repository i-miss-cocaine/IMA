# Plan Maestro IMA — Ciclo 4, parte 139

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-RBAC-GLOBAL-MATRIX-001  
**Criterio matriz:** TASK-153 / criterio 6 — roles globales por permisos explícitos  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** f8c18e2e848b032fe506c46f69ada494e60345a6

## Objetivo y hallazgo

Completar la cobertura de contrato de la matriz explícita de permisos para operaciones globales. La implementación actual ya deniega `getGlobalTop` si `getDynamicPermissionsForRole(role, "getGlobalTop")` no devuelve exactamente true y realiza el gate antes de adquirir el lock o abrir Sheets. La función de matriz filtra por rol, módulo, acción, institución y ámbito; no concede por ausencia de regla.

El contrato de ranking existente prueba los ámbitos departamental/institucional, pero no contiene una matriz de casos positivos y negativos para la decisión explícita ni prueba la denegación del ámbito Global a roles distintos de Desarrollador.

## Investigación comparativa

- OWASP Authorization Cheat Sheet: recomienda mínimo privilegio, denegar por defecto, validar permisos en cada solicitud y crear pruebas para las reglas de autorización. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: recomienda aplicar enforcement cerca del recurso, denegar por defecto y no permitir la operación si la decisión de autorización no es válida. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Decisión IMA: no cambiar la implementación existente porque la revisión estática confirma el gate y el comportamiento fail-closed; completar la cobertura de contrato sin afirmar E2E.

## Implementación

No se modifica código productivo: el gate existente cubre los requisitos revisados.

Se añade `tests/contracts/user-global-explicit-permission-matrix.contract.test.js` para verificar:
- permiso explícito true en el tenant correcto;
- ausencia de regla (null) no concede acceso;
- regla false y scope de otro tenant deniegan;
- scope Global solo concede a Desarrollador;
- reglas duplicadas o scope vacío fallan cerradas;
- `getGlobalTop` evalúa el permiso antes del lock y de abrir Sheets.

La prueba automatizada queda como contrato fuente; no se ejecuta conforme NDASC 1.15.

## Criterios de aceptación

1. Toda operación global exige permiso explícito por rol/módulo/acción.
2. La ausencia de regla no se interpreta como permiso.
3. El permiso debe pertenecer al tenant solicitado, salvo Global autorizado para Desarrollador.
4. Duplicados, configuración incompleta y errores de configuración deniegan.
5. El gate precede a locks y lecturas de datos.
6. No se altera la matriz ni se amplía el acceso.

## Revisión estática

- Sintaxis visible: inspección de test, harness VM, fixtures y aserciones.
- Integridad: solo se añade un contrato y documentación; código productivo intacto porque ya cumple el gate.
- Lógica: positivos, negativos, scope, duplicados y ausencia de regla revisados.
- Seguridad: deny-by-default, least privilege y tenant isolation.
- Regresión: cotejo con `getDynamicPermissionsForRole`, `getGlobalTop` y el contrato existente de ranking.
- Runtime: RUNTIME_NOT_RUN; no se ejecutan Node.js, npm/npx, CLI, Codespaces ni GitHub Actions.

**STATIC_REVIEW_PASS** para el contrato fuente y la implementación existente.  
**RUNTIME_NOT_RUN:** pruebas no ejecutadas.  
**PENDIENTE_BETA/E2E:** la matriz positiva/negativa en los routers reales y Apps Script permanece pendiente; no se cierra el criterio 6 global.

## Cierre y continuidad

**TASK-153-RBAC-GLOBAL-MATRIX-001: COMPLETADA** como unidad de contrato estático. TASK-153 global permanece abierta porque la prueba E2E de matriz positiva/negativa por rutas reales aún no está acreditada. Continuar con el siguiente consumidor elegible.
