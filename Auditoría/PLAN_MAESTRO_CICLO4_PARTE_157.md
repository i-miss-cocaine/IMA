# Plan Maestro IMA — Ciclo 4, parte 157

**Fecha:** 2026-12-15  
**Sesión:** IMA-ITER-20261215-001  
**Tarea atómica:** TASK-153-USER-NOTIFICATION-CONFIG-SECRET-REDACTION-001  
**Criterio:** TASK-153 / criterio 6 — acceso institucional a configuración de proveedores  
**Prioridad:** P0  
**Norma:** NDASC 1.15  
**Rama exclusiva:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** a537ad4630aea292a2b95faf6b0bf78872d4b5b2
**Commit funcional:** c12cf4cf1f05b8ea2620a73018675589cb5cfa79

## Objetivo

Impedir la exposición de credenciales de proveedores de notificación al consultar la configuración institucional y evitar que una operación de lectura cree la hoja de configuración.

## Investigación comparativa

Consulta: 2026-12-15.

- OWASP Secrets Management Cheat Sheet recomienda no exponer secretos en logs/respuestas, restringir el acceso y separar el material secreto de la configuración de aplicación. https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- OWASP Authorization Cheat Sheet exige validación por solicitud y mínimo privilegio. https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- Microsoft Entra RBAC best practices: scopes y permisos deben limitarse a la función y recurso requeridos. https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices
- Decisión IMA: mostrar estado/configuración no secreta a actores con permiso institucional, pero nunca devolver valores de API keys, tokens, contraseñas, secretos o credenciales.

## Auditoría integrada

Archivo: `backend/user-service/Code.gs`.

Símbolos: `doPost`, `getNotificationChannelConfigs`, `configureNotificationChannel`, `getVerifiedUserActionContext_`, `getInstitutionalDepartmentScope_`.

Hallazgos:
1. El handler no repetía autenticación ni comprobación de scope institucional.
2. Devolvía `configuracion` parseada directamente desde `ConfiguracionJSON`, sin redacción de credenciales.
3. La configuración puede almacenar API keys, access/refresh tokens, client secrets, passwords, authorization headers y otros secretos anidados.
4. Usaba `getOrCreateSheet` en lectura, creando una hoja vacía como efecto secundario.
5. La matriz dinámica sigue siendo la autoridad para permitir la acción; no se añade una allowlist de roles paralela.

## Implementación inmediata

- Exigir `getVerifiedUserActionContext_` para `getNotificationChannelConfigs`.
- Exigir scope institucional completo antes de abrir la hoja.
- Añadir sanitizador recursivo para nombres de claves sensibles, con profundidad máxima 12.
- Reemplazar `getOrCreateSheet` por `getSheetByName`; si falta la hoja, devolver defaults sin mutación.
- Conservar los metadatos no secretos, campos de configuración y contrato de respuesta.

Suite fuente: `tests/e2e/user-notification-config-secret-redaction.e2e.test.js`, vía `doPost`.

## Criterios de aceptación

1. Sin permiso explícito no abre Sheets.
2. Scope departamental no puede leer la configuración institucional.
3. Scope no verificable deniega.
4. Secretos de claves directas y anidadas se devuelven como `[REDACTED]`.
5. Endpoints, identificadores públicos y valores no secretos permanecen visibles.
6. Hoja ausente devuelve defaults sin crearla.
7. No se cambian los métodos de escritura ni el esquema.

## Revisión estática

- Sintaxis visible: helper recursivo, regex, arrays, handler, JSON y assertions inspeccionados.
- Integridad: se añade sanitizador y se limita el cambio al lector; `configureNotificationChannel` no cambia.
- Contratos: `status/data`, campos del canal y metadatos preservados; solo se redactan valores sensibles.
- Lógica: credenciales directas/anidadas, valores vacíos, profundidad, permiso, scope y hoja ausente.
- Concurrencia: lectura pura; no se añaden locks ni escrituras.
- Seguridad: autorización y scope antes de abrir; no se devuelve material secreto; no hay mutación en GET.
- Regresión: la configuración pública/operativa no secreta sigue disponible.

**STATIC_REVIEW_PASS**: inspección local del cambio y suite fuente.  
**RUNTIME_NOT_RUN**: Node.js/CLI/Actions no ejecutados conforme NDASC 1.15.  
**PENDIENTE_BETA**: verificar claves reales usadas por proveedores y compatibilidad visual.

## Cierre

**TASK-153-USER-NOTIFICATION-CONFIG-SECRET-REDACTION-001: COMPLETADA** por revisión estática.
