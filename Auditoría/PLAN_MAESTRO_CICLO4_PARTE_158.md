# Plan Maestro IMA — Ciclo 4, parte 158

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-NOTIFICATION-CHANNEL-WRITE-AUTH-001  
**Criterio:** TASK-153 / criterio 6 — escritura de configuración institucional de proveedores  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 8c06408b6a4a72ffb8e1cc824e3fd4c0f7684333
**Commit funcional:** 4fe3d9a0ec9a739c6fb8d2eaa780266b51b7abba

## Objetivo

Asegurar que la escritura de configuración de canales de notificación requiere permiso explícito y scope institucional, identifica al actor desde la sesión verificada y no sufre actualizaciones concurrentes perdidas ni sobrescritura ambigua.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: validar permisos por solicitud, mínimo privilegio y denegar por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Secrets Management Cheat Sheet: limitar acceso a secretos, no registrar ni devolver valores secretos y auditar las operaciones de administración. https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- Google Apps Script Lock Service: los locks permiten serializar secciones críticas compartidas por ejecuciones concurrentes. https://developers.google.com/apps-script/reference/lock
- Decisión IMA: el actor de auditoría debe ser `auth.userId`; los campos de identidad enviados por el cliente no son autoridad.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `configureNotificationChannel`, `getNotificationChannelConfigs`, `getOrCreateSheet`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgos:
1. La escritura no repetía autenticación ni scope institucional en el handler.
2. `actualizadoPor` era controlado por el cliente y podía falsificarse.
3. La búsqueda/actualización se realizaba sin lock; ejecuciones concurrentes podían duplicar canales o sobrescribir cambios.
4. Si había IDs duplicados, se actualizaba solo la primera coincidencia, ocultando corrupción de datos.
5. El JSON de configuración podía guardarse inválido y fallar después al leer.
6. El helper global `getOrCreateSheet` ya crea el encabezado esperado para esta hoja.

## Implementación inmediata

- Exigir permiso dinámico `configureNotificationChannel` y scope institucional completo antes de abrir Sheets.
- Normalizar/validar ID y nombre; validar que configuración sea objeto JSON y limitar su tamaño.
- Adquirir ScriptLock y volver a leer datos dentro del lock.
- Rechazar IDs duplicados; actualizar exactamente una fila o insertar si no existe.
- Persistir `auth.userId` como `ActualizadoPor`; ignorar `actualizadoPor` del cliente.
- Registrar evento sin incluir configuración ni credenciales.
- Liberar lock en finally y responder timeout como retryable.

Suite fuente: `tests/e2e/user-notification-channel-write-auth.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso no abre Sheets ni adquiere lock.
2. Scope departamental no modifica configuración institucional.
3. El actor registrado proviene de sesión verificada.
4. JSON inválido se rechaza antes de abrir Sheets.
5. IDs duplicados se rechazan sin escrituras.
6. La escritura única se realiza bajo lock y libera en finally.
7. Timeout de lock es retryable y no abre Sheets.

## Revisión estática

- Sintaxis visible: destructuring, JSON parse/stringify, allowlist de ID, try/finally y assertions inspeccionados.
- Integridad: cambio confinado al handler; lector y helper de redacción no se alteran.
- Contratos: respuesta de éxito conserva `status`, `canalId`, `estadoHabilitado`, `message`; errores estructurados.
- Lógica: insertar, actualizar, ID duplicado, JSON inválido, scope, permiso y timeout.
- Concurrencia: búsqueda y escritura bajo ScriptLock; liberación en finally.
- Seguridad: permiso/scope previos, identidad no falsificable, no log de secretos.
- Regresión: esquema y nombres de columnas existentes preservados.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar configuración real, credenciales y consumidores.

## Cierre

**TASK-153-USER-NOTIFICATION-CHANNEL-WRITE-AUTH-001: COMPLETADA** por revisión estática.
