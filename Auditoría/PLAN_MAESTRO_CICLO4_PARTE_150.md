# Plan Maestro IMA — Ciclo 4, parte 150

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-SECURITY-DASHBOARD-COMPONENT-INTEGRITY-001  
**Criterio:** TASK-153 / criterio 6 — permiso explícito y scope institucional en panel de seguridad  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 57614e0f1b5394902431efaa6ff64632e18f9182
**Commit funcional:** e4d10e38fa385326ae92ced2f4234de56084d9b1

## Objetivo

Corregir la integridad de resultados parciales de `getSecurityAndComplianceDashboardData` sin ampliar permisos ni modificar los contratos de autorización de sus componentes.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: las decisiones de autorización deben ser explícitas, denegar por defecto y comprobarse por solicitud; los errores de autorización no deben dejar resultados ambiguos. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Patterns: los puntos de enforcement deben proteger el recurso y denegar cuando la decisión o dato necesario no está disponible. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Patterns_Cheat_Sheet.html
- Microsoft Entra RBAC best practices: el acceso privilegiado debe limitarse por permisos y scope; el monitoreo de auditoría debe permitir identificar el estado real de los datos consultados. https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices
- Microsoft Entra PIM: las asignaciones privilegiadas tienen alcance y duración definidos, con revisiones y auditoría de accesos. https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure
- Opiniones de usuarios: no se incorporaron reseñas comunitarias como evidencia técnica; no se encontró muestra verificable y específica de este flujo en la consulta.

**Decisión aplicable:** conservar la autorización por acción de cada componente. La indisponibilidad de una fuente debe representarse como parcial/no disponible y nunca como cero confirmado.

## Auditoría integrada

Archivo inspeccionado: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getSecurityAndComplianceDashboardData`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `getSecurityDelegations`, `getOperationalCapacityMetrics`.

Hallazgos:
1. La ruta principal ya exige permiso explícito y scope institucional antes de abrir Sheets.
2. La identidad verificada se obtiene del contexto firmado; se añade una comprobación defensiva de actor/rol antes de leer.
3. Si `getSecurityDelegations` devuelve `status:error`, el panel ignoraba el estado y convertía el componente en lista vacía/contador cero.
4. Si falta `BitacoraEventos`, el panel devolvía contadores cero indistinguibles de una fuente válida sin registros.
5. Las métricas de salud podían devolver error estructurado, pero el panel no exponía un estado uniforme de completitud.
6. Las llamadas a delegaciones y métricas conservan su autorización propia; no se sustituye por el permiso del panel.

## Implementación inmediata

Archivo: `backend/user-service/Code.gs`.

- Validar que el contexto autenticado contenga actor y rol.
- Mantener sin cambios el gate de permiso explícito y scope institucional.
- Detectar disponibilidad de `BitacoraEventos`.
- Propagar estados/códigos seguros de los componentes de delegaciones y salud.
- Añadir `components` y `completeness` al resultado sin cambiar el estado superior `success` ni eliminar campos históricos.
- Métricas de fuentes no disponibles se devuelven como `null`, no como ceros ficticios.
- Mantener `events`, `activeDelegations` y `healthReport` compatibles.

Suite nueva: `tests/e2e/user-security-dashboard-component-integrity.e2e.test.js`, con flujo por `doPost`.

## Criterios de aceptación

1. Sin permiso explícito, no se abre la hoja de eventos.
2. Con permiso pero sin scope institucional, no se abre la hoja.
3. Los datos de eventos disponibles conservan sus métricas.
4. Error/denegación en delegaciones queda identificado como componente no disponible; su contador es `null`.
5. Falta de hoja de eventos queda identificada y sus métricas son `null`.
6. Error de salud queda identificado sin conceder acceso adicional.
7. El estado superior y las claves históricas de respuesta permanecen presentes.

## Revisión estática

- Sintaxis visible: bloques, cierres, arrays, objetos, ternarios, callbacks, strings y assertions inspeccionados.
- Integridad del diff: cambio confinado al handler; no se reemplazan helpers compartidos ni otras rutas.
- Contratos: se conservan `status`, `service`, `metrics`, `events`, `activeDelegations`, `healthReport`, `timestamp`; los campos nuevos son aditivos.
- Lógica: éxito completo/parcial, fuentes ausentes, error secundario, permiso ausente y scope insuficiente.
- Concurrencia: operación de lectura; sin nuevos locks, escrituras ni estado compartido.
- Seguridad: permiso explícito y scope institucional siguen precediendo la lectura; autorización independiente de delegaciones y salud se mantiene.
- Regresión: los contadores desconocidos pasan a `null`; consumidores que asuman siempre número deben tratar disponibilidad mediante `components`.

**STATIC_REVIEW_PASS**: inspección local del cambio y la suite fuente.  
**RUNTIME_NOT_RUN**: no ejecutar Node.js/CLI/Actions conforme NDASC 1.15.  
**PENDIENTE_BETA**: comprobar renderizado y consumidores reales de métricas `null`.

## Cierre

**TASK-153-USER-SECURITY-DASHBOARD-COMPONENT-INTEGRITY-001: COMPLETADA** por revisión estática. El criterio global de TASK-153 continúa abierto para endpoints restantes.
