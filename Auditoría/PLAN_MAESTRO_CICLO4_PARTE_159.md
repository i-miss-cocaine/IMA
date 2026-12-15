# Plan Maestro IMA — Ciclo 4, parte 159

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-NOTIFICATION-CHANNEL-TEST-AUTH-001  
**Criterio:** TASK-153 / criterio 6 — operaciones de prueba de canales de notificación  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 01e65ce0dc961512c54e5312c2391e6aaf4920d4
**Commit funcional:** 0e2241e1a7d108b578bb92224840a102f392248f

## Objetivo

Proteger la operación de prueba simulada de canales, validar destinatarios, evitar IDs de prueba no únicos y registrar el actor verificado sin ejecutar envíos externos.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet exige autorización por solicitud y mínimo privilegio. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Logging Cheat Sheet recomienda registrar identidad/acción de forma consistente, proteger datos sensibles y evitar confiar en identidad suministrada por el cliente. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Google Apps Script Utilities documenta `getUuid()` para generar identificadores únicos. https://developers.google.com/apps-script/reference/utilities/utilities
- Decisión IMA: el test sigue siendo simulado; no se agrega envío real ni se afirma entrega externa.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `sendChannelNotificationTest`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`, `getOrCreateSheet`.

Hallazgos:
1. El handler no repetía autenticación ni scope institucional.
2. El destinatario no se validaba contra caracteres de control ni longitud.
3. El ID basado solo en `Date.now()` podía colisionar en ejecuciones concurrentes.
4. No se registraba actor verificado en el evento estructurado.
5. El endpoint es simulación y no debe dar a entender que el proveedor envió un mensaje real.

## Implementación inmediata

- Exigir permiso explícito y scope institucional antes de abrir Sheets.
- Validar ID de canal y destinatario; rechazar CR/LF, controles y más de 254 caracteres.
- Generar ID de prueba mediante `Utilities.getUuid()`.
- Registrar evento de auditoría con actor `auth.userId`, canal e ID; no incluir mensaje/destinatario en el log.
- Mantener el estado simulado `ACEPTADO_PROVEEDOR_SIMULADO` y devolver `simulated:true`.

Suite fuente: `tests/e2e/user-notification-channel-test-auth.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso no abre Sheets ni escribe.
2. Scope departamental/no verificable deniega.
3. ID de prueba usa UUID.
4. Destinatario con CR/LF, controles o longitud excesiva se rechaza.
5. Auditoría registra actor verificado, no claims del cliente.
6. Respuesta declara explícitamente que la prueba es simulada; no se realiza envío externo.

## Revisión estática

- Sintaxis visible: validación regex, UUID, appendRow, log estructurado y assertions inspeccionados.
- Integridad: cambio limitado al handler de prueba; no se modifica dispatcher real ni proveedores.
- Contratos: campos de respuesta históricos conservados; se añade `simulated`.
- Lógica: autorización, scope, destinatario, UUID y éxito simulado.
- Concurrencia: UUID reduce colisiones sin introducir lock innecesario para appendRow.
- Seguridad: permiso/scope antes de apertura; controles CR/LF; actor autenticado en auditoría.
- Regresión: no se envía correo ni se invoca adaptador externo.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: comprobar integración Apps Script y registro simulado.

## Cierre

**TASK-153-USER-NOTIFICATION-CHANNEL-TEST-AUTH-001: COMPLETADA** por revisión estática.
