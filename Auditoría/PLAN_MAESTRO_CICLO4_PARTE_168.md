# Plan Maestro IMA — Ciclo 4, parte 168

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-SECURITY-COMPLIANCE-DASHBOARD-E2E-001  
**Criterio:** TASK-153 / criterio 6 — tablero institucional de seguridad y cumplimiento  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 7f7cd4a1d96bc57cb7bff42ca867f19d42505ce5
**Commit funcional:** 9bec5d30847e25245970246943d5df90b9368a94

## Objetivo

Verificar el dashboard de seguridad por el router real, incluyendo autorización de acciones internas, scope institucional, integridad de métricas y tolerancia a fechas corruptas en delegaciones.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: autorización por acción y mínimo privilegio. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: logs de auditoría deben poder consultarse sin que registros malformados rompan el servicio; mantener trazabilidad de la consulta. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Normas_Desarollo.md §17.4–17.5: autenticar una vez en doPost y reutilizar contexto verificado para acciones internas.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `getSecurityAndComplianceDashboardData`, `getSecurityDelegations`, `getOperationalCapacityMetrics`, `getVerifiedUserActionContext_`.

Hallazgos:
1. Dashboard consulta dos acciones internas con permisos distintos: delegaciones y capacidad operativa.
2. El helper central ahora reutiliza identidad de doPost y valida solo los permisos de acciones internas distintas, sin revalidar token.
3. `getSecurityDelegations` convertía fechaInicio/fechaFin/fechaCreacion con `toISOString()` sin validar, por lo que una fila histórica corrupta podía hacer fallar toda la consulta.
4. El dashboard maneja fallos parciales de delegaciones y salud, pero requiere cobertura E2E para demostrarlo.

## Implementación inmediata

- Serializar fechas de delegación solo si son válidas; devolver cadena vacía en campos corruptos.
- Añadir E2E que atraviesa doPost y los handlers reales.
- Verificar permisos de acciones internas distintas sin llamada adicional al verificador de sesión.
- Verificar respuesta parcial si falla permiso de delegaciones.
- Verificar scope departamental insuficiente antes de abrir hojas.

Suite fuente: `tests/e2e/user-security-compliance-dashboard.e2e.test.js`.

## Criterios de aceptación

1. Dashboard institucional completo agrega métricas de eventos, delegaciones y salud.
2. Acciones internas verifican su permiso usando identidad ya verificada.
3. Fechas corruptas de delegación no lanzan excepción.
4. Denegación de delegaciones produce respuesta parcial, no filtración de datos.
5. Scope departamental deniega antes de abrir Sheets.
6. No se revalida token dentro del dashboard.

## Revisión estática

- Sintaxis visible: mapeo de fechas, VM, mocks y assertions inspeccionados.
- Integridad: cambio productivo limitado a serialización de fechas en getSecurityDelegations.
- Lógica: dashboard completo, parcial, scope insuficiente y datos corruptos.
- Seguridad: permisos internos y scope institucional verificados; contexto route reutilizado.
- Concurrencia: lectura sin mutaciones en este flujo salvo expiración lazy preexistente.
- Regresión: contratos de métricas, componentes y delegaciones conservados.

**STATIC_REVIEW_PASS**: handler, dependencias y suite fuente inspeccionados.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: Apps Script/Sheets real.

## Cierre

**TASK-153-USER-SECURITY-COMPLIANCE-DASHBOARD-E2E-001: COMPLETADA** por revisión estática.
