# Plan Maestro IMA — Ciclo 4, parte 140

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-DIRECTORY-E2E-001  
**Criterio matriz:** TASK-153 / criterio 3 — búsquedas y listados no revelan recursos no autorizados  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** ebca560be6cef9a5eaf5cbd437334c6d7e6f1cc0

## Objetivo y hallazgo

La cobertura de directorio USER probaba las funciones directamente, y la suite de dispatch probaba denegación temprana, pero no combinaba el router público `doPost`, los handlers reales de directorio y el dataset sintético completo con usuarios/expedientes/ownership de dos departamentos.

## Investigación comparativa

- OWASP Authorization Cheat Sheet: los permisos deben validarse en cada solicitud y las pruebas deben documentar y verificar las reglas de autorización. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: la aplicación debe denegar por defecto y aplicar enforcement junto al recurso protegido. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Decisión IMA: añadir una suite E2E local de router USER con fixtures de identidad verificada inyectados en el harness; no afirmar autenticación desplegada ni Apps Script real.

## Implementación

Archivo añadido: `tests/e2e/user-directory-departmental-isolation.e2e.test.js`.

La suite ejecuta el `doPost` real, los handlers `getStudents`, `getStudentsByGradoSeccion`, `getUserInfo` y el helper real `getDepartmentScopedUserIds_` con dataset de dos departamentos y ownership real simulado.

Casos:
- falsificación de identidad/departamento en payload;
- listado de estudiantes y filtro grado/sección;
- consulta directa por ID de otro departamento;
- permiso institucional explícito;
- ownership duplicado que debe fallar cerrado.

El harness inyecta una identidad de sesión confiable para aislar el dominio de directorio; no simula autenticación externa ni despliegue Apps Script.

## Criterios de aceptación

1. El router USER despacha las tres acciones al handler correcto.
2. El actor de la fixture, no los claims falsificados del payload, define el scope.
3. Personal departamental solo lista estudiantes con ownership único de su departamento.
4. Consultar por ID un estudiante de otro departamento no revela PII.
5. Scope institucional explícito permite la lista institucional dentro del mismo tenant.
6. Ownership duplicado excluye el recurso sin seleccionar un departamento arbitrario.

## Revisión estática

- Sintaxis visible: inspección de test, fixtures, VM y serialización JSON.
- Integridad: solo se añade suite E2E; código productivo no cambia porque los handlers ya aplican los controles.
- Lógica: department, institution-wide, IDOR, falsificación de claims y ownership duplicado.
- Seguridad: PII ajena no se devuelve; tenant y ownership se validan server-side.
- Regresión: cotejo con `user-directory-department-scope.contract.test.js` y `departmental-isolation-dispatch.e2e.test.js`.

**STATIC_REVIEW_PASS** para la suite fuente.  
**RUNTIME_NOT_RUN:** no se ejecutaron Node.js, npm/npx, CLI, Codespaces ni GitHub Actions conforme NDASC 1.15.  
**PENDIENTE_BETA:** ejecutar suite local/CI y validar con Apps Script/Sheets real; no bloquea el cierre del contrato fuente.

## Cierre y continuidad

**TASK-153-USER-DIRECTORY-E2E-001: COMPLETADA** como suite E2E fuente. TASK-153 criterio 3 permanece abierto para ACADEMIC/ACCOUNTING/TASK/EXAM y routers/datasets completos. Continuar con el siguiente servicio.
