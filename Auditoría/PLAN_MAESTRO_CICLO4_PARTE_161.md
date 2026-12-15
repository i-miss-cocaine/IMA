# Plan Maestro IMA — Ciclo 4, parte 161

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-RETENTION-POLICY-WRITE-AUTH-001  
**Criterio:** TASK-153 / criterio 6 — escritura institucional de políticas de retención  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** 4531ea8ce11f2c30ae231b793f6300bdafde90ff
**Commit funcional:** d3cb7a558846bbdc20910766ad85647f0fab67ea

## Objetivo

Proteger la edición de políticas de retención y garantizar que validación, detección de duplicados y escritura ocurran bajo autorización institucional y lock compartido.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Authorization Cheat Sheet: permiso por solicitud, mínimo privilegio y denegación por defecto. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Google Apps Script Lock Service: serializa secciones críticas entre ejecuciones concurrentes. https://developers.google.com/apps-script/reference/lock
- OWASP Logging Cheat Sheet: registrar quién ejecuta el cambio sin confiar en identificadores del cliente y sin incluir datos innecesarios. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- Decisión IMA: la identidad de auditoría proviene de `auth.userId`; el conjunto de categorías y acciones existente se mantiene.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `saveRetentionPolicy`, `getRetentionPoliciesData_`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgos:
1. `saveRetentionPolicy` solo obtenía un rol y no validaba permiso dinámico ni scope institucional.
2. No usaba ScriptLock; actualizaciones concurrentes podían insertar duplicados.
3. Aceptaba días negativos/fraccionarios y no acotaba el valor.
4. `callerRole` se usaba para auditoría, pero no se registraba actorUserId.
5. Categorías duplicadas se resolvían actualizando solo la primera coincidencia.

## Implementación inmediata

- Exigir permiso `saveRetentionPolicy` y scope institucional antes de lock/Sheets.
- Validar categoría, días enteros 1..36500, acción existente y descripción máxima 500.
- Adquirir ScriptLock y volver a leer la hoja dentro de la sección crítica.
- Inicializar encabezados si la hoja existente está vacía.
- Rechazar categorías duplicadas.
- Registrar actor verificado y metadatos mínimos en log.
- Liberar lock en finally; timeout retryable.

Suite fuente: `tests/e2e/user-retention-policy-write-auth.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso/scope no abre Sheets ni adquiere lock.
2. Valores de retención fuera de 1..36500 o no enteros se rechazan antes de abrir.
3. Acción debe pertenecer al enum existente.
4. Categoría duplicada no sobrescribe filas arbitrariamente.
5. Actualización/inserción ocurre bajo lock.
6. Log contiene actor autenticado, no identidad cliente.
7. Timeout es retryable y no abre Sheets.

## Revisión estática

- Sintaxis visible: auth, scope, normalización, parse, lock/finally, setValues y assertions inspeccionados.
- Integridad: cambio limitado al writer; helper de lectura separado no se altera.
- Contratos: respuesta de éxito conserva `status`, `categoria`, `message`; errores estructurados.
- Lógica: actualizar, insertar, categoría duplicada, JSON de campos, rango días, acción y timeout.
- Concurrencia: búsqueda/actualización/inserción dentro del mismo ScriptLock.
- Seguridad: permiso/scope previos; actor del servidor; no acepta `actualizadoPor`.
- Regresión: categorías y acciones válidas actuales preservadas.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: validar políticas reales y motor de mantenimiento.

## Cierre

**TASK-153-USER-RETENTION-POLICY-WRITE-AUTH-001: COMPLETADA** por revisión estática.
